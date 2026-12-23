#version 300 es
precision highp float;
in vec2 vUV;
out vec4 fragColor;
// A solid banded ring, drawn on the planet's own pixel grid. Distances are in planet radii.
// Clumps of lighter and darker dust orbit the planet: inner bands go round twice per loop,
// outer bands once, so time running 0 to 1 is one seamless loop.
uniform float pixels;
uniform float rotation;
uniform float perspective;
uniform float planet_r;
uniform float ring_inner;
uniform float ring_outer;
uniform vec2 light_origin;
uniform vec4 colors[3];
uniform vec4 dark_colors[3];
uniform float seed;
uniform float time;

float hash(float n) {
  uint x = uint(n) * 747796405u + 2891336453u;
  x = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u;
  x = (x >> 22u) ^ x;
  return float(x) / 4294967295.0;
}

// Value noise around the ring, repeating every `segs` steps so it joins up all the way round.
float ringNoise(float u, float segs, float salt) {
  float p = u * segs;
  float i = floor(p);
  float f = fract(p);
  float s0 = floor(seed * 100.0) * 31.0 + salt * 977.0;
  float a = hash(mod(i, segs) + s0);
  float b = hash(mod(i + 1.0, segs) + s0);
  return mix(a, b, f * f * (3.0 - 2.0 * f));
}

void main() {
  vec2 uv = (floor(vUV * pixels) + 0.5) / pixels;
  vec2 c = uv - 0.5;
  float ca = cos(rotation), sa = sin(rotation);
  vec2 r = vec2(c.x * ca - c.y * sa, c.x * sa + c.y * ca);
  vec2 flat_r = vec2(r.x, r.y * perspective);
  float d = length(flat_r) / planet_r;
  if (d < ring_inner || d > ring_outer) discard;
  // The far half passes behind the planet.
  if (r.y < 0.0 && length(c) < planet_r) discard;
  float t = (d - ring_inner) / (ring_outer - ring_inner);

  // 0 light, 1 mid, 2 dark. The narrow band at 0.58 to 0.66 is a gap, drawn in the darkest shade.
  bool gap = t >= 0.58 && t < 0.66;
  int band = t < 0.22 ? 2 : (t < 0.58 ? 0 : 1);

  float ang = atan(flat_r.y, flat_r.x) / 6.2831853 + 0.5;
  float laps = t < 0.58 ? 2.0 : 1.0;
  float n = ringNoise(fract(ang - time * laps), 18.0, floor(t * 5.0));
  if (n > 0.72 && band < 2) band += 1;
  else if (n < 0.18 && band > 0) band -= 1;

  if (gap) band = 2;

  // Lit like the planet: a shade darker on the side away from its light.
  vec2 pu = c / (2.0 * planet_r) + 0.5;
  float ld = distance(pu, light_origin);
  if (ld > 1.25 && band < 2) band += 1;
  // The planet's shadow falls on the far half, behind it as seen from the light.
  vec2 ldir = normalize(vec2(0.5) - light_origin);
  vec2 rel = c / planet_r;
  float along = dot(rel, ldir);
  float across = abs(rel.x * ldir.y - rel.y * ldir.x);
  bool shadow = r.y < 0.0 && along > 0.0 && across < 1.0;
  vec4 col = shadow ? dark_colors[band == 2 ? 1 : 0] : colors[band];
  fragColor = vec4(col.rgb, 1.0);
}
