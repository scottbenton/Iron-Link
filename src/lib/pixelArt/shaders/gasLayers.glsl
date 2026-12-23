#version 300 es
precision highp float;
precision highp int;
in vec2 vUV;
out vec4 fragColor;

float ihash(vec2 c, float s){
  uvec2 q = uvec2(ivec2(round(c*64.0)) + 1048576);
  uint h = q.x*1664525u + q.y*22695477u + uint(round(s*1000.0))*2654435761u;
  h ^= h>>16; h *= 0x7feb352du; h ^= h>>15; h *= 0x846ca68bu; h ^= h>>16;
  return float(h>>8)/16777216.0;
}

uniform float pixels;
uniform float rotation;
uniform float cloud_cover;
uniform vec2 light_origin;
uniform float time_speed;
uniform float stretch;
uniform float cloud_curve;
uniform float light_border_1;
uniform float light_border_2;
uniform float bands;
uniform bool should_dither;

uniform int n_colors;
uniform vec4 colors[3];
uniform vec4 dark_colors[3];

uniform float size;
uniform int OCTAVES;
uniform float seed;
uniform float time;

float rand(vec2 coord) {
	coord = mod(coord, vec2(1.0,1.0)*round(size));
	return ihash(coord, seed);
}

float rand_swirl(vec2 coord) {
	coord = mod(coord, vec2(round(0.3*round(size)), round(size)));
	return ihash(coord, seed);
}

float noise(vec2 coord){
	vec2 i = floor(coord);
	vec2 f = fract(coord);
	
	float a = rand(i);
	float b = rand(i + vec2(1.0, 0.0));
	float c = rand(i + vec2(0.0, 1.0));
	float d = rand(i + vec2(1.0, 1.0));

	vec2 cubic = f * f * (3.0 - 2.0 * f);

	return mix(a, b, cubic.x) + (c - a) * cubic.y * (1.0 - cubic.x) + (d - b) * cubic.x * cubic.y;
}

float fbm(vec2 coord){
	float value = 0.0;
	float scale = 0.5;

	for(int i = 0; i < OCTAVES ; i++){
		value += noise(coord) * scale;
		coord *= 2.0;
		scale *= 0.5;
	}
	return value;
}

// by Leukbaars from https://www.shadertoy.com/view/4tK3zR
float circleNoise(vec2 uv) {
    float uv_y = floor(uv.y);
    uv.x += uv_y*.31;
    vec2 f = fract(uv);
	float h = rand_swirl(vec2(floor(uv.x),floor(uv_y)));
    float m = (length(f-0.25-(h*0.5)));
    float r = h*0.25;
    return smoothstep(0.0, r, m*0.75);
}

float turbulence(vec2 uv) {
	float c_noise = 0.0;
	
	
	// more iterations for more turbulence
	for (int i = 0; i < 10; i++) {
		c_noise += circleNoise((uv * size *0.3) + (float(i+1)+10.) + (vec2(-time * time_speed * 0.3, 0.0)));
	}
	return c_noise;
}

bool dither(vec2 uv_pixel, vec2 uv_real) {
	return mod(uv_pixel.x+uv_real.y,2.0/pixels) <= 1.0 / pixels;
}

vec2 spherify(vec2 uv) {
	vec2 centered= uv *2.0-1.0;
	float z = sqrt(1.0 - dot(centered.xy, centered.xy));
	vec2 sphere = centered/(z + 1.0);
	return sphere * 0.5+0.5;
}

vec2 rotate(vec2 coord, float angle){
	coord -= 0.5;
	coord *= mat2(vec2(cos(angle),-sin(angle)),vec2(sin(angle),cos(angle)));
	return coord + 0.5;
}

void main() {
	// pixelize uv
	vec2 uv = floor(vUV*pixels)/pixels;
	float light_d = distance(uv, light_origin);
	
	// we use this value later to dither between colors
	bool dith = dither(uv, vUV);
	
	// stepping over 0.5 instead of 0.49999 makes some pixels a little buggy
	float a = step(length(uv-vec2(0.5)), 0.49999);
	
	// rotate planet
	uv = rotate(uv, rotation);
	
	// map to sphere
	uv = spherify(uv);

	// a band is just one dimensional noise
	float band = fbm(vec2(0.0, uv.y*size*bands));
	
	// turbulence value is circles on top of each other
	float turb = turbulence(uv);

	// by layering multiple noise values & combining with turbulence and bands
	// we get some dynamic looking shape	
	float fbm1 = fbm(uv*size);
	float fbm2 = fbm(uv*vec2(1.0, 2.0)*size+fbm1+vec2(-time*time_speed,0.0)+turb);
	
	// all of this is just increasing some contrast & applying light
	fbm2 *= pow(band,2.0)*7.0;
	float light = fbm2 + light_d*1.8;
	fbm2 += pow(light_d, 1.0)-0.3;
	fbm2 = smoothstep(-0.2, 4.0-fbm2, light);
	
	// apply the dither value
	if (dith && should_dither) {
		fbm2 *= 1.1;
	}
	
	// finally add colors
	float posterized = floor(fbm2*4.0)/2.0;
	vec4 col = vec4(vec3(0.0), 1.0);
	if (fbm2 < 0.625) {
		col = colors[int(posterized * float(n_colors - 1))];
	} else {
		col = dark_colors[int((posterized-1.0) * float(n_colors - 1))];
	}
		
	fragColor = vec4(col.rgb, a * col.a);
}
