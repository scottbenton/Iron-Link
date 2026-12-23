#version 300 es
precision highp float;
in vec2 vUV; out vec4 fragColor;
uniform float pixels; uniform float time; uniform float seed;
uniform vec4 colors[6];
float h2(vec2 c){
  uvec2 q = uvec2(ivec2(c) + 4096);
  uint h = q.x*1664525u + q.y*22695477u + uint(seed*100.0)*2654435761u;
  h ^= h>>16; h *= 0x7feb352du; h ^= h>>15; h *= 0x846ca68bu; h ^= h>>16;
  return float(h>>8)/16777216.0;
}
// A panelled sphere with bright light shining through every seam. It is a
// light source, so it casts no shadow: the hull is brightest in the middle
// and dims toward the rim.
void main(){
  vec2 px = floor(vUV*pixels);
  vec2 uv = (px + 0.5)/pixels;
  vec2 c = (uv - 0.5)*2.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) { fragColor = vec4(0.0); return; }
  vec3 n = vec3(c.x, c.y, sqrt(1.0 - r2));
  float tilt = 0.38;
  vec3 m = vec3(n.x, n.y*cos(tilt) - n.z*sin(tilt), n.y*sin(tilt) + n.z*cos(tilt));
  float PI = 3.14159265;
  float lon = atan(m.x, m.z) + time*2.0*PI;
  float lat = asin(clamp(m.y, -1.0, 1.0));
  float bands = 6.0;
  float lv = (lat/PI + 0.5)*bands;
  float band = floor(lv), fl = fract(lv);
  float bandLat = ((band + 0.5)/bands - 0.5)*PI;
  float segs = max(4.0, floor(cos(bandLat)*14.0));
  float lu = fract(lon/(2.0*PI))*segs;
  float seg = floor(lu), fu = fract(lu);
  // Seams about one pixel wide wherever they sit on the disc.
  float pxLat = 2.0/(pixels*max(0.25, sqrt(1.0 - r2)))/PI*bands;
  float pxLon = 2.0/(pixels*max(0.2, cos(lat)*max(0.3, sqrt(1.0 - r2))))/(2.0*PI)*segs;
  bool seam = fl < pxLat || fu < pxLon;
  bool trench = abs(lat) < 0.07;
  float lam = 0.2 + 0.6*n.z;
  float dither = mod(px.x + px.y, 2.0) == 0.0 ? 0.06 : -0.06;
  float shade = lam + (h2(vec2(band, seg)) - 0.5)*0.25 + dither;
  vec4 col;
  if (trench) {
    col = colors[1];
  } else if (seam) {
    col = (fl < pxLat && fu < pxLon) ? colors[0] : colors[1];
  } else {
    float flick = h2(vec2(band*31.0 + seg, floor(time*4.0)));
    bool lit = h2(vec2(band, seg + 50.0)) > 0.86 && flick > 0.25 && abs(fl - 0.5) < 0.2 && abs(fu - 0.5) < 0.2;
    col = lit ? colors[0] : shade > 0.55 ? colors[2] : shade > 0.2 ? colors[3] : shade > -0.15 ? colors[4] : colors[5];
  }
  fragColor = col;
}
