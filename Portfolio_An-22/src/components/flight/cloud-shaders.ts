// Shaders of clouds.tsx. Colours are written as the screen shows them: no tone mapping.

/** A billboard per instance, in a group that faces the camera. `puff` is x, y, z and width. */
export const puffVertex = `
  attribute vec4 puff;
  uniform float time, progress, parallax;
  varying vec2 vUv;
  varying float vSeed, vWhole;
  void main() {
    vSeed = fract(puff.x * 0.137 + puff.z * 0.071);
    // Comes past with the scroll, and flows on by itself: it always flies.
    vec3 centre = puff.xyz;
    centre.x = mod(puff.x + (progress - 2.0) * parallax + time * (5.0 + vSeed * 4.0) + 130.0, 260.0) - 130.0;
    vWhole = 1.0 - smoothstep(90.0, 130.0, abs(centre.x));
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
  varying float vSeed, vWhole;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float n = texture2D(noise, vUv * vec2(0.9, 0.5) + vSeed).r;
    // A ragged round shape that is empty before it reaches the edge of its square.
    float body = smoothstep(1.0, 0.2, r + (0.5 - n) * 1.3) * (1.0 - smoothstep(0.75, 1.0, r));
    gl_FragColor = vec4(mix(shade, lit, clamp(vUv.y + n - 0.5, 0.0, 1.0)), body * opacity * vWhole);
  }
`;

/**
 * Cloud banks standing on the floor, fixed in the world and turned to the camera: the dolly zoom and the
 * orbit show their size against the aircraft. They drift with the floor. `puff` is x, y, z and width.
 */
export const bankVertex = `
  attribute vec4 puff;
  uniform float offset;
  varying vec2 vUv;
  varying float vSeed, vWhole;
  void main() {
    vWhole = 1.0;
    vSeed = fract(puff.x * 0.137 + puff.z * 0.071);
    vec3 centre = puff.xyz;
    centre.x = mod(centre.x + offset * 0.25 + 700.0, 1400.0) - 700.0;
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(centre, 1.0);
    view.xy += position.xy * vec2(puff.w, puff.w * 0.4);
    gl_Position = projectionMatrix * view;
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
  uniform float opacity, offset, poster, sea;
  uniform vec3 sun;
  varying vec3 vWorld;
  float relief(vec2 at) {
    return texture2D(noise, at / 620.0).r * 0.65 + texture2D(noise, at / 170.0 + 0.37).r * 0.35;
  }
  void main() {
    vec2 at = vec2(vWorld.x - offset, vWorld.z);
    float n = relief(at);
    vec3 color = mix(shade, lit, smoothstep(0.38, 0.68, n));
    vec2 to = vWorld.xz - cameraPosition.xz;
    float reach = length(to);
    if (poster > 0.0) {
      // The sun is down the +x axis: slopes facing it catch its light, and it lays a path across the sea.
      float facing = clamp((n - relief(at + vec2(34.0, 0.0))) * 3.5, -0.3, 1.0);
      float path = pow(max(to.x / reach, 0.0), 24.0) * smoothstep(80.0, 900.0, reach);
      vec3 closing = mix(color, sun, max(facing, 0.0) * 0.35) + min(facing, 0.0) * 0.12;
      color = mix(color, mix(closing * sea, sun, path * 0.35), poster);
    }
    float far = smoothstep(mix(350.0, 1100.0, poster), mix(900.0, 1950.0, poster), reach);
    gl_FragColor = vec4(color, opacity * (1.0 - far));
  }
`;

/**
 * Thin cloud that streams from nose to tail, over the wings and past the camera: near ones are large and fast
 * by perspective. `puff` is x, y, z and width. It shrinks away before it could fill the lens.
 */
export const wispVertex = `
  attribute vec4 puff;
  uniform float time, offset;
  varying vec2 vUv;
  varying float vSeed, vWhole;
  void main() {
    vWhole = 1.0;
    vSeed = fract(puff.x * 0.137 + puff.z * 0.071);
    vec3 centre = puff.xyz;
    centre.x = mod(puff.x + offset + time * (14.0 + vSeed * 16.0), 260.0) - 130.0;
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(centre, 1.0);
    view.xy += position.xy * vec2(puff.w, puff.w * 0.4) * smoothstep(8.0, 45.0, -view.z);
    gl_Position = projectionMatrix * view;
  }
`;

/** The bank across the whole picture, rushing outwards as it arrives. */
export const veilVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

export const veilFragment = `
  uniform sampler2D noise;
  uniform vec3 lit;
  uniform float opacity, progress, time;
  varying vec2 vUv;
  void main() {
    vec2 at = (vUv - 0.5) * (1.0 - fract(progress * 0.9) * 0.45);
    float n = texture2D(noise, at * 0.9 + vec2(time * 0.012, 0.3)).r;
    // Ragged while thin, whole at its thickest.
    float alpha = clamp(opacity * 1.7 + (n - 0.62) * 2.2 * (1.0 - opacity), 0.0, 1.0) * smoothstep(0.0, 0.2, opacity);
    gl_FragColor = vec4(lit * (0.96 + 0.08 * n), alpha * 0.96);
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

/**
 * The wingtip vapour: a thin ribbon along the aircraft's axis, turned to face the camera so that it shows from
 * every side. Its far end lags and waves like something left in moving air.
 */
export const vapourVertex = `
  uniform float time;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 at = vec3(position.x, sin(time * 0.9 - uv.x * 4.0) * uv.x * uv.x * 1.2, 0.0);
    vec4 view = modelViewMatrix * vec4(at, 1.0);
    vec3 side = normalize(cross((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz, view.xyz));
    view.xyz += side * position.y;
    gl_Position = projectionMatrix * view;
  }
`;

export const vapourFragment = `
  uniform vec3 lit;
  uniform float opacity, time;
  varying vec2 vUv;
  void main() {
    float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
    float along = smoothstep(0.0, 0.08, vUv.x) * (1.0 - vUv.x);
    float flow = 0.86 + 0.14 * sin(vUv.x * 31.0 - time * 7.0) * sin(vUv.x * 13.0 - time * 3.1);
    gl_FragColor = vec4(lit, across * along * flow * opacity);
  }
`;
