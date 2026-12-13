/**
 * Shaders for the room. Colours arrive as linear uniforms; the sky ends
 * with <tonemapping_fragment> and <colorspace_fragment> so it matches the
 * lit materials around it.
 */

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

/** A hazy Lucknow afternoon: pale at the zenith, warm and thick at the horizon, a glow round the sun. */
export const skyFragment = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uGlow;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -0.2, 1.0);
  vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.55, h));
  // Dust and smoke sit low over the city.
  col = mix(col, uHorizon * 1.04, smoothstep(0.12, -0.05, h));
  float s = max(dot(d, normalize(uSunDir)), 0.0);
  col += uSunColor * (pow(s, 180.0) * 1.6 + pow(s, 12.0) * 0.35 + pow(s, 3.0) * 0.12) * uGlow;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const shaftVertex = /* glsl */ `
varying vec3 vLocal;
void main() {
  vLocal = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/**
 * A fake volumetric beam: brightest near the window, fading with distance
 * and at its edges, broken by slow noise so it reads as dusty air.
 */
export const shaftFragment = /* glsl */ `
uniform float uTime;
uniform float uStrength;
uniform vec3 uColor;
varying vec3 vLocal;
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash(i), n100 = hash(i + vec3(1,0,0)), n010 = hash(i + vec3(0,1,0)), n110 = hash(i + vec3(1,1,0));
  float n001 = hash(i + vec3(0,0,1)), n101 = hash(i + vec3(1,0,1)), n011 = hash(i + vec3(0,1,1)), n111 = hash(i + vec3(1,1,1));
  return mix(mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y), mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y), f.z);
}
void main() {
  float along = vLocal.z + 0.5;            // 0 at the window, 1 deep in the room
  vec2 across = abs(vLocal.xy) * 2.0;      // 0 at the beam's heart, 1 at its edge
  float edge = (1.0 - smoothstep(0.35, 1.0, across.x)) * (1.0 - smoothstep(0.35, 1.0, across.y));
  float fade = (1.0 - smoothstep(0.0, 1.0, along)) * smoothstep(0.0, 0.08, along);
  float air = 0.65 + 0.35 * noise(vLocal * 3.0 + vec3(0.0, uTime * 0.05, uTime * 0.03));
  float a = edge * fade * air * uStrength;
  gl_FragColor = vec4(uColor * a, a);
}
`;
