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
uniform vec2 light_origin;
uniform float time_speed;
uniform float disk_width;
uniform float ring_perspective;
uniform bool should_dither;
uniform vec4 colors[5];
uniform int n_colors;

uniform float size;
uniform int OCTAVES;
uniform float seed;
uniform float time;

float rand(vec2 coord) {
	coord = mod(coord, vec2(2.0,1.0)*round(size));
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
	float h = rand(vec2(floor(uv.x),floor(uv_y)));
    float m = (length(f-0.25-(h*0.5)));
    float r = h*0.25;
    return smoothstep(0.0, r, m*0.75);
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
	
	// we use this value later to dither between colors
	bool dith = dither(vUV, uv);
	
	uv = rotate(uv, rotation);
	
	// keep an undistored version of the current uvs
	vec2 uv2 = uv;
	
	// compress uv along the x axis, or the accretion disk will look to stretched out
	uv.x -= 0.5;
	uv.x *= 1.3;
	uv.x += 0.5;
	
	// add a bit of movement to the accretion disk by wobbling it, completely optional and can be disabled.
	uv = rotate(uv, sin(time * time_speed * 2.0) * 0.01);
	
	// l_origin will be used to determine how to color the pixels
	vec2 l_origin = vec2(0.5);
	// d_width will be the final width of the accretion disk
	float d_width = disk_width;
	
	// here we distort the uvs to achieve the shape of the accretion disk
	if (uv.y < 0.5) { 
		// if we are in the top half of the image, then add to the uv.y based on how close we are to the center
		uv.y += smoothstep(distance(vec2(0.5), uv), 0.5, 0.2);
		// and also the ring width has to be adjusted or it will look to stretched out
		d_width += smoothstep(distance(vec2(0.5), uv), 0.5, 0.3);
		
		// another optional thing that changes the color distribution, I like it, but can be disabled.
		l_origin.y -= smoothstep(distance(vec2(0.5), uv), 0.5, 0.2);
	} 
	// we don't check for exactly uv.y > 0.5 because we want a small area where the ring
	// is unaffected by stretching, the middle part that goes over the black hole.
	else if (uv.y > 0.53) {

		// same steps as before, but uv.y and light is stretched the other way, the disk width is slightly smaller here for visual effect.
		uv.y -= smoothstep(distance(vec2(0.5), uv), 0.4, 0.17);
		d_width += smoothstep(distance(vec2(0.5), uv), 0.5, 0.2);
		l_origin.y += smoothstep(distance(vec2(0.5), uv), 0.5, 0.2);
	}
	
	// get distance to light origin based on unaltered uv's we saved earlier, some math to account for perspective
	float light_d = distance(uv2 * vec2(1.0, ring_perspective), l_origin * vec2(1.0, ring_perspective)) * 0.3;

	// center is used to determine ring position
	vec2 uv_center = uv - vec2(0.0, 0.5);

	// tilt ring
	uv_center *= vec2(1.0, ring_perspective);
	float center_d = distance(uv_center,vec2(0.5, 0.0));
	
	// cut out 2 circles of different sizes and only intersection of the 2.
	// this actually makes the disk
	float disk = smoothstep(0.1-d_width*2.0, 0.5-d_width, center_d);
	disk *= smoothstep(center_d-d_width, center_d, 0.4);
	
	// rotate noise in the disk
	uv_center = rotate(uv_center+vec2(0, 0.5), time*time_speed*3.0);
	
	// some noise
	disk *= pow(fbm(uv_center*size), 0.5);
	
	// apply dithering
	if (dith || !should_dither) {
		disk *= 1.2;
	}
	
	// apply some colors based on final value
	float n_posterized = float(n_colors - 1);
	float posterized = floor((disk+light_d)*n_posterized);
	posterized = min(posterized, n_posterized);
	vec4 col = colors[int(posterized)];
	
	// this can be toggled on to achieve a more "realistic" black hole, with red and blue shifting. This was just me messing around so can probably be more optimized and done cleaner
	//col.rgb *= 1.0 - pow(uv.x, 1.0);
	//col.gb *= 1.0 - pow(uv.x, 2.0);
	//col.b *= 3.0 - pow(uv.x, 4.0);
	//col.gb *= 2.0 - pow(uv.x, 2.0);
	//col.rgb *= pow(uv.x, 0.15);
	
	float disk_a = step(0.15, disk);
	fragColor = vec4(col.rgb, disk_a * col.a);
}
