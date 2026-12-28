// Shaders of clouds.tsx. Colours are written as the screen shows them: no tone mapping.

/** A billboard per instance, in a group that faces the camera. `puff` is x, y, z and width. */
export const puffVertex = `
  attribute vec4 puff;
  uniform float time, progress, parallax;
  varying vec2 vUv;
  varying float vSeed;
  void main() {
    vSeed = fract(puff.x * 0.137 + puff.z * 0.071);
    // Comes past with the scroll, and drifts slowly on its own.
    vec3 centre = puff.xyz;
    centre.x += (progress - 2.0) * parallax + sin(time * 0.17 + vSeed * 6.28) * 5.0;
    centre.y += cos(time * 0.13 + vSeed * 6.28) * 1.5;
    vUv = uv;
    vec3 corner = centre + vec3(position.xy * vec2(puff.w, puff.w * 0.55), 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(corner, 1.0);
  }
`;

export const puffFragment = `
  uniform sampler2D noise;
  uniform vec3 lit, shade;
  uniform float opacity;
  varying vec2 vUv;
  varying float vSeed;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float n = texture2D(noise, vUv * vec2(0.9, 0.5) + vSeed).r;
    // A ragged round shape that is empty before it reaches the edge of its square.
    float body = smoothstep(1.0, 0.2, r + (0.5 - n) * 1.3) * (1.0 - smoothstep(0.75, 1.0, r));
    gl_FragColor = vec4(mix(shade, lit, clamp(vUv.y + n - 0.5, 0.0, 1.0)), body * opacity);
  }
`;

export const floorVertex = `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const floorFragment = `
  uniform sampler2D noise;
  uniform vec3 lit, shade;
  uniform float opacity, offset;
  varying vec3 vWorld;
  void main() {
    vec2 at = vec2(vWorld.x - offset, vWorld.z);
    float n = texture2D(noise, at / 620.0).r * 0.65 + texture2D(noise, at / 170.0 + 0.37).r * 0.35;
    float far = smoothstep(350.0, 900.0, distance(vWorld.xz, cameraPosition.xz));
    gl_FragColor = vec4(mix(shade, lit, smoothstep(0.38, 0.68, n)), opacity * (1.0 - far));
  }
`;

/** Thin strokes that run past, left to right. `streak` is x, y, z and length. */
export const streakVertex = `
  attribute vec4 streak;
  uniform float time;
  varying float vFade;
  varying float vAlong;
  void main() {
    vAlong = position.x * 2.0;
    float x = mod(streak.x + time * (35.0 + fract(streak.z * 0.37) * 30.0), 150.0) - 75.0;
    vFade = 1.0 - abs(x) / 75.0;
    vec3 corner = vec3(x + position.x * streak.w, streak.y + position.y * 0.09, streak.z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(corner, 1.0);
  }
`;

export const streakFragment = `
  uniform vec3 lit;
  uniform float opacity;
  varying float vFade;
  varying float vAlong;
  void main() {
    gl_FragColor = vec4(lit, vFade * opacity * (1.0 - vAlong * vAlong));
  }
`;

export const trailVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const trailFragment = `
  uniform vec3 lit;
  uniform float opacity;
  varying vec2 vUv;
  void main() {
    float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
    float along = smoothstep(0.0, 0.08, vUv.x) * (1.0 - vUv.x);
    gl_FragColor = vec4(lit, across * along * opacity);
  }
`;
