import { useFrame } from "@react-three/fiber";
import { useMemo, useState } from "react";
import { Color, Fog, PerspectiveCamera, type Group, type Mesh, type Points, type PointLight, type PointsMaterial, type ShaderMaterial } from "three";
import { lampsInSight, VIEWS, WIDE_QUERY, type Shot } from "./framing";
import { FLIGHT_SKY, STAR_OPACITY, type Look } from "./looks";
import { GROUND_Y } from "./scene-constants";

/**
 * Moves everything but the aircraft and the lamps to where the scroll says, each frame.
 * Mounted before the scene, so its frame runs first and the others read the same shot.
 */
export function FlightRig({ advance, look }: { advance: (delta: number) => Shot; look: Look }) {
  const [wideScreen] = useState(() => window.matchMedia(WIDE_QUERY));
  const colors = useMemo(() => {
    const sky = { top: new Color(look.sky.top), horizon: new Color(look.sky.horizon) };
    const cruise = { top: sky.top.clone().multiplyScalar(FLIGHT_SKY.dim), horizon: sky.horizon.clone().multiplyScalar(FLIGHT_SKY.dim) };
    const above = look.above ? { top: new Color(look.above.top), horizon: new Color(look.above.horizon) } : cruise;
    return { fog: new Color(look.fog.color), ...sky, cruise, above };
  }, [look]);

  useFrame(({ camera, scene, size }, delta) => {
    const shot = advance(delta);
    if (!(camera instanceof PerspectiveCamera) || !size.height) return;

    // Crops the current view to the canvas like object-fit: cover (framing.ts).
    const { width, height } = size;
    const wide = wideScreen.matches;
    const { aspect, halfWidthTan } = wide ? VIEWS.wide : VIEWS.portrait;
    const [ax, ay] = wide ? shot.wideAnchor : shot.portraitAnchor;
    const halfWidth = halfWidthTan * shot.zoom * Math.min(1, width / height / aspect);
    camera.position.fromArray(shot.camera);
    camera.fov = (Math.atan((halfWidth * height) / width) * 360) / Math.PI;
    camera.lookAt(0, 0, 0);
    // Shifts the projection so the aircraft sits at the anchor instead of the centre.
    camera.setViewOffset(width, height, (0.5 - ax) * width, (0.5 - ay) * height, width, height);

    const forward = { x: -shot.camera[0], z: -shot.camera[2] };
    const length = Math.hypot(forward.x, forward.z);
    forward.x /= length;
    forward.z /= length;

    const world = scene.getObjectByName("world");
    if (world) {
      world.position.y = -shot.altitude;
      // Out of frame below by now.
      world.visible = shot.altitude < 320;
    }
    const buildings = scene.getObjectByName("buildings");
    if (buildings) buildings.position.x = shot.travel;
    const ground = scene.getObjectByName("ground") as Mesh<Mesh["geometry"], ShaderMaterial> | undefined;
    if (ground) {
      // Seen from height, the edge of the plane would come into view.
      ground.scale.setScalar(shot.altitude > 0 ? 4 : 1);
      // How far off the ground: the far ground clears. All of it has gone before `world` is hidden.
      ground.material.uniforms.air.value = Math.min(1, shot.altitude / 40);
      ground.material.uniforms.fade.value = Math.min(1, Math.max(0, (320 - shot.altitude) / 120));
      ground.material.uniforms.travel.value = shot.travel;
      ground.material.uniforms.forward.value.set(forward.x, forward.z);
    }
    const lamps = scene.getObjectByName("lamps");
    if (lamps) lamps.visible = lampsInSight(shot);

    const sky = scene.getObjectByName("sky") as Mesh<Mesh["geometry"], ShaderMaterial> | undefined;
    if (sky) {
      const { uniforms } = sky.material;
      // A look's own sky above the cloud starts there, not on the way up.
      uniforms.top.value.lerpColors(colors.top, colors.cruise.top, shot.high).lerp(colors.above.top, shot.above);
      uniforms.horizon.value.lerpColors(colors.horizon, colors.cruise.horizon, shot.high).lerp(colors.above.horizon, shot.above);
      uniforms.glowFall.value = FLIGHT_SKY.glowFall[0] + (FLIGHT_SKY.glowFall[1] - FLIGHT_SKY.glowFall[0]) * shot.high;
      uniforms.below.value = Math.min(1, shot.altitude / 40);
      uniforms.cloud.value = shot.cloud;
      // The glow keeps its place on the screen as the camera swings, then draws in towards the aircraft.
      const heading = Math.atan2(forward.z, forward.x) + FLIGHT_SKY.glowSide[0] * (1 - shot.high) + FLIGHT_SKY.glowSide[1] * shot.high;
      uniforms.sunward.value.set(Math.cos(heading), Math.sin(heading));
    }
    for (const [name, opacity] of [["stars", 1], ["high-stars", shot.high]] as const) {
      const stars = scene.getObjectByName(name) as Points<Points["geometry"], PointsMaterial> | undefined;
      if (!stars) continue;
      stars.material.opacity = look.stars && STAR_OPACITY * opacity * (name === "stars" ? look.stars : 1) * (1 - shot.cloud);
      stars.visible = stars.material.opacity > 0;
    }

    if (scene.fog instanceof Fog) {
      scene.fog.near = look.fog.near + (FLIGHT_SKY.cloud.near - look.fog.near) * shot.cloud;
      scene.fog.far = look.fog.far + (FLIGHT_SKY.cloud.far - look.fog.far) * shot.cloud;
      scene.fog.color.lerpColors(colors.fog, colors.horizon, shot.high * (1 - shot.cloud));
      // The ground paints its own haze: it thickens with the same cloud.
      if (ground) {
        ground.material.uniforms.fogNear.value = scene.fog.near;
        ground.material.uniforms.fogFar.value = scene.fog.far;
        ground.material.uniforms.haze.value.copy(scene.fog.color);
      }
    }
    const warm = scene.getObjectByName("warm") as PointLight | undefined;
    // The warm light is the ground's: it stays down there.
    if (warm) warm.position.y = GROUND_Y + 2 - shot.altitude;
    const hills = scene.getObjectByName("hills") as Group | undefined;
    if (hills) hills.visible = shot.cloud < 0.5;
  });

  return null;
}
