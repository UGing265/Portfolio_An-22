// Shaders of pass-smoke.tsx. Colours are written as the screen shows them: no tone mapping.

/** A billboard per puff, fixed where the aircraft dropped it, `passed` seconds into the pass. */
export const smokeVertex = `
  attribute vec4 born;
  attribute float passed;
  uniform float seconds;
  varying vec2 vUv;
  varying float vSeed, vAge, vFade, vCloud;
  void main() {
    vUv = uv;
    vSeed = born.z;
    vCloud = born.w;
    float age = max(seconds - passed, 0.0);
    float turn = vSeed * 6.283;
    vec3 centre;
    float size, stretch = 1.0;
    if (born.w < 0.5) {
      // Behind an engine: born small, growing, rolling and drifting apart.
      centre = vec3(born.x, 22.0 + 12.0 * smoothstep(100.0, 700.0, born.x), born.y);
      float loose = 0.3 * sqrt(age) + 0.05 * age;
      centre.yz += vec2(sin(turn + age * 0.6), cos(turn * 1.7 + age * 0.45)) * loose;
      size = 3.2 + (0.6 + 1.6 * fract(vSeed * 7.0)) * sqrt(age);
      vFade = smoothstep(0.0, 0.12, age) * exp(-age / (4.0 + 6.0 * fract(vSeed * 13.0))) * mix(1.0, 0.45, smoothstep(1.0, 5.0, age));
      turn += age * (vSeed - 0.5) * 0.7;
    } else {
      // Loose cloud near the line: the wake pulls it along and swirls it, stretched while it is fast.
      float pulled = 1.0 - exp(-age * 1.3);
      float swirl = (born.y > 0.0 ? 2.2 : -2.2) * pulled;
      vec2 from = vec2(born.y, 8.0 + 30.0 * fract(vSeed * 3.0));
      centre = vec3(born.x + 60.0 * pulled + age * 2.0, 0.0, 0.0);
      centre.zy = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * (from - vec2(0.0, 24.0)) + vec2(0.0, 24.0);
      size = 9.0 + 12.0 * fract(vSeed * 11.0);
      stretch = 1.0 + 3.0 * exp(-age * 1.5);
      vFade = 0.45 * smoothstep(0.0, 0.15, seconds) * exp(-age / 6.0);
    }
    vAge = age;
    // Nothing exists before the aircraft has been there, save the cloud that was already there.
    if (born.w < 0.5 && age <= 0.0) size = 0.0;
    vec4 view = modelViewMatrix * vec4(centre, 1.0);
    vec2 corner = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy;
    if (stretch > 1.0) {
      // Along the direction of flight, which on screen runs out from the middle.
      vec2 along = normalize(view.xy + vec2(1e-4));
      corner = position.xy;
      view.xy += (along * corner.x * stretch + vec2(-along.y, along.x) * corner.y) * size;
    } else {
      view.xy += corner * size;
    }
    // Never a puff across the lens.
    vFade *= smoothstep(12.0, 40.0, -view.z);
    gl_Position = projectionMatrix * view;
  }
`;

export const smokeFragment = `
  uniform sampler2D noise;
  uniform vec3 lit, sun, shade;
  varying vec2 vUv;
  varying float vSeed, vAge, vFade, vCloud;
  void main() {
    vec2 at = vUv - 0.5;
    float big = texture2D(noise, vUv * 0.55 + vec2(vSeed * 7.0, vSeed * 3.0) + vAge * 0.008).r;
    float small = texture2D(noise, vUv * 1.3 + vec2(vSeed * 11.0, vSeed * 5.0) - vAge * 0.012).r;
    // A ragged lump, empty well before the edge of its square; it breaks into holes as it ages.
    float reach = length(at) * 2.0 + (0.5 - big) * 1.3 + (0.5 - small) * 0.6;
    float body = smoothstep(0.95, 0.1, reach) * (1.0 - smoothstep(0.7, 1.0, length(at) * 2.0));
    body *= mix(1.0, smoothstep(0.3, 0.7, small), smoothstep(0.5, 8.0, vAge));
    // Lit from the low sun below and ahead, cooler on the far side.
    float light = clamp(0.62 - (vUv.y - 0.5) * 1.1 + (big - 0.5) * 1.4, 0.0, 1.0);
    vec3 color = mix(mix(shade, lit, 0.55), mix(lit, sun, 0.45), light);
    gl_FragColor = vec4(color, body * vFade * mix(0.36, 0.12, vCloud));
  }
`;
