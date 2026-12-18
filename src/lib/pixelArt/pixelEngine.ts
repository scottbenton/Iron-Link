/*!
 * Pixel planets and space backgrounds adapted from Deep-Fold's PixelPlanets
 * (Copyright (c) 2020 Deep-Fold) and PixelSpace (Copyright (c) 2021
 * Deep-Fold), both MIT licensed. The full notices are in
 * src/lib/pixelArt/LICENSE.
 */

// One shared WebGL2 canvas that every generated picture is drawn on, a layer
// at a time, then copied out. Browsers cap the number of live WebGL
// contexts, so nothing else in the app makes its own. In a worker the canvas
// is an OffscreenCanvas.

// Wide enough for the largest picture drawn on it, a space chunk.
export const ENGINE_SIZE = 512;

const VERTEX = `#version 300 es
in vec2 p; out vec2 vUV;
void main(){ vUV = vec2(p.x*0.5+0.5, 0.5-p.y*0.5); gl_Position = vec4(p,0.0,1.0); }`;

export type UniformValue = number | boolean | number[];
export type UniformParams = Record<string, UniformValue | undefined>;

interface Program {
  id: WebGLProgram;
  uniforms: {
    name: string;
    location: WebGLUniformLocation;
    type: number;
    // Values to set when params leave the uniform out.
    zero: number[];
  }[];
}

export interface PixelEngine {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  // Draws one shader into a rect of the shared canvas, measured from its top
  // left, blending over what is there.
  drawLayer: (
    source: string,
    params: UniformParams,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => void;
  // Clears the top left width by height of the shared canvas.
  clear: (width: number, height: number) => void;
  // Fills the 256 by 1 gradient texture that PixelSpace's shaders read their
  // colours from, spreading the stops evenly.
  setGradient: (stops: number[][]) => void;
}

let engine: PixelEngine | null | undefined;

// The engine, made on first use. Null when the browser has no WebGL2, or
// when a shader fails to compile, in which case callers show their fallback.
export function getPixelEngine(): PixelEngine | null {
  if (engine === undefined) {
    try {
      engine = createEngine();
    } catch {
      engine = null;
    }
  }
  return engine;
}

// How many floats each vector uniform type (FLOAT_VEC2 to 4) takes.
const COMPONENTS: Record<number, number> = {
  0x8b50: 2,
  0x8b51: 3,
  0x8b52: 4,
};

function createEngine(): PixelEngine | null {
  const canvas =
    typeof document === "undefined"
      ? new OffscreenCanvas(ENGINE_SIZE, ENGINE_SIZE)
      : document.createElement("canvas");
  canvas.width = ENGINE_SIZE;
  canvas.height = ENGINE_SIZE;
  const gl = (canvas as HTMLCanvasElement).getContext("webgl2", {
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
    antialias: false,
    alpha: true,
  });
  if (!gl) return null;

  // Every layer is the same quad, so it is bound once and stays bound.
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
  );

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Could not create a shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader did not compile");
    }
    return shader;
  };

  const programs = new Map<string, Program>();
  const getProgram = (source: string): Program => {
    const cached = programs.get(source);
    if (cached) return cached;
    const id = gl.createProgram();
    if (!id) throw new Error("Could not create a program");
    gl.attachShader(id, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(id, compile(gl.FRAGMENT_SHADER, source));
    gl.bindAttribLocation(id, 0, "p");
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(id) ?? "Program did not link");
    }
    const uniforms: Program["uniforms"] = [];
    const count = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(id, i);
      const location = info && gl.getUniformLocation(id, info.name);
      if (!info || !location) continue;
      const components = COMPONENTS[info.type] ?? 1;
      uniforms.push({
        name: info.name.replace(/\[0\]$/, ""),
        location,
        type: info.type,
        zero: new Array<number>(components * info.size).fill(0),
      });
    }
    const program = { id, uniforms };
    programs.set(source, program);
    return program;
  };

  const setUniforms = (program: Program, params: UniformParams) => {
    for (const { name, location, type, zero } of program.uniforms) {
      if (type === gl.SAMPLER_2D) {
        gl.uniform1i(location, 0);
        continue;
      }
      // A uniform keeps its value between draws, so one a layer leaves out
      // is reset rather than kept from the last layer drawn with it.
      const value = params[name] ?? (zero.length === 1 ? 0 : zero);
      const list = Array.isArray(value) ? value : null;
      switch (type) {
        case gl.FLOAT:
          if (list) gl.uniform1fv(location, list);
          else gl.uniform1f(location, Number(value));
          break;
        case gl.INT:
          gl.uniform1i(location, Math.round(Number(value)));
          break;
        case gl.BOOL:
          gl.uniform1i(location, value ? 1 : 0);
          break;
        case gl.FLOAT_VEC2:
          if (list) gl.uniform2fv(location, list);
          break;
        case gl.FLOAT_VEC3:
          if (list) gl.uniform3fv(location, list);
          break;
        case gl.FLOAT_VEC4:
          if (list) gl.uniform4fv(location, list);
          break;
      }
    }
  };

  const gradient = gl.createTexture();
  let current: Program | null = null;

  return {
    canvas,
    drawLayer: (source, params, x, y, width, height) => {
      const program = getProgram(source);
      if (program !== current) gl.useProgram(program.id);
      current = program;
      setUniforms(program, params);
      gl.viewport(x, ENGINE_SIZE - y - height, width, height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    clear: (width, height) => {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, ENGINE_SIZE - height, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.SCISSOR_TEST);
    },
    setGradient: (stops) => {
      const data = new Uint8Array(256 * 4);
      for (let i = 0; i < 256; i++) {
        const f = (i / 255) * (stops.length - 1);
        const a = Math.floor(f);
        const b = Math.min(stops.length - 1, a + 1);
        const m = f - a;
        for (let c = 0; c < 3; c++) {
          data[i * 4 + c] = Math.round(
            255 * (stops[a][c] * (1 - m) + stops[b][c] * m),
          );
        }
        data[i * 4 + 3] = 255;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, gradient);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        256,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        data,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    },
  };
}
