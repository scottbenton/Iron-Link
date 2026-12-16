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

uniform float size;
uniform int OCTAVES;
uniform float seed;
uniform float pixels;
uniform sampler2D colorscheme;
uniform vec4 background_color;
uniform bool should_tile;
uniform bool reduce_background;
uniform vec2 uv_correct;
uniform vec2 world_offset;
// Fixed share of the plane the nebulae cover; 0 keeps the original's
// cutoff, which grows with distance from the centre of one tile.
uniform float cover;

float rand(vec2 coord, float tilesize) {
	if (false) {
		coord = mod(coord / uv_correct, tilesize);
	}

	return ihash(coord, seed);
}

float noise(vec2 coord, float tilesize){
	vec2 i = floor(coord);
	vec2 f = fract(coord);
		
	float a = rand(i, tilesize);
	float b = rand(i + vec2(1.0, 0.0), tilesize);
	float c = rand(i + vec2(0.0, 1.0), tilesize);
	float d = rand(i + vec2(1.0, 1.0), tilesize);

	vec2 cubic = f * f * (3.0 - 2.0 * f);

	return mix(a, b, cubic.x) + (c - a) * cubic.y * (1.0 - cubic.x) + (d - b) * cubic.x * cubic.y;
}

float fbm(vec2 coord, float tilesize){
	float value = 0.0;
	float scale = 0.5;

	for(int i = 0; i < OCTAVES ; i++){
		value += noise(coord, tilesize ) * scale;
		coord *= 2.0;
		scale *= 0.5;
	}
	return value;
}

bool dither(vec2 uv1, vec2 uv2) {
	return mod(uv1.y+uv2.x,2.0/pixels) <= 1.0 / pixels;
}

float circleNoise(vec2 uv, float tilesize) {
	if (false) {
		uv = mod(uv, tilesize / uv_correct);
	}
	
    float uv_y = floor(uv.y);
    uv.x += uv_y*.31;
    vec2 f = fract(uv);
	float h = rand(vec2(floor(uv.x),floor(uv_y)), tilesize);
    float m = (length(f-0.25-(h*0.5)));
    float r = h*0.25;
    return smoothstep(0.0, r, m*0.75);
}

vec2 rotate(vec2 vec, float angle) {
	vec -=vec2(0.5);
	vec *= mat2(vec2(cos(angle),-sin(angle)), vec2(sin(angle),cos(angle)));
	vec += vec2(0.5);
	return vec;
}

float cloud_alpha(vec2 uv, float tilesize) {
	float c_noise = 0.0;
	
	// more iterations for more turbulence
	int iters = 2;
	for (int i = 0; i < iters; i++) {
		c_noise += circleNoise(uv * 0.5 + (float(i+1)) + vec2(-0.3, 0.0), ceil(tilesize * 0.5));
	}
	float fbm = fbm(uv+c_noise, tilesize);
	
	return fbm;
}

void main() {
	// pixelizing and dithering
	vec2 uv = floor((vUV) * pixels) / pixels + world_offset;
	
	// distance from center
	float d =  distance(uv, vec2(0.5)) * 0.4;
	
	uv *= uv_correct;
	bool dith = dither(uv, vUV);
	
	// noise for the inside of the nebulae
	float n = cloud_alpha(uv * size, size);
	float n2 = fbm(uv * size + vec2(1, 1), size);
	float n_lerp = n2 * n;
	float n_dust = cloud_alpha(uv * size, size);
	float n_dust_lerp = n_dust * n_lerp;

	// apply dithering
	if (dith) {
		n_dust_lerp *= 0.95;
		n_lerp *= 0.95;
		d*= 0.98;
	}

	// slightly offset alpha values to create thin bands around the nebulae
	float cut = cover > 0.0 ? cover : 0.1 + d;
	float a = step(n2, cut);
	float a2 = step(n2, cut + 0.015);
	if (should_tile) {
		a = step(n2, 0.3);
		a2 = step(n2, 0.315);
	}

	// choose colors
	if (reduce_background) {
		n_dust_lerp = pow(n_dust_lerp, 1.2) * 0.7;
	}
	float col_value = 0.0;
	if (a2 > a) {
		col_value = floor(n_dust_lerp * 35.0) / 7.0;
	} else {
		col_value = floor(n_dust_lerp * 14.0) / 7.0;
	}
	
	// apply colors
	vec3 col = texture(colorscheme, vec2(col_value, 0.0)).rgb;
	if (col_value < 0.1) {
		col = background_color.rgb;
	}

	fragColor = vec4(col, a2);
}
