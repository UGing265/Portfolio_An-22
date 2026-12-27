# Brief step 3d: page to look around the scene

Use ck:cook to implement this task, after step 3c is finished. Same rules as `brief-step-03c.md` (no commit, no push, ports 3000 and 3200 are not yours, YAGNI/KISS/DRY).

The owner wants a separate page to explore the whole 3D scene freely, like looking around a map. View only, no editing.

## Task

1. New route `/xem-canh`: the same scene as the landing (same components, looks file and model, no copy), filling the whole window. No landing text, no footer.
2. Controls with drei `OrbitControls`: drag to orbit, wheel or pinch to zoom, right drag or two fingers to pan. Damping on. Limits: never below the ground, never outside the sky dome, target stays within the scenery.
3. Small bar in Vietnamese, real buttons, keyboard reachable:
   - Look: "Xanh đêm", "Viền cam", "Sương sáng". Switches without reloading.
   - View: "Toàn cảnh", "Máy bay", "Buồng lái", "Nhà ga", "Đường băng". The camera glides there; with reduced motion it jumps.
   - Link "Về trang chính".
   - One short hint line: "Kéo để xoay, lăn chuột để phóng to, chuột phải để di chuyển."
4. If the scenery looks broken from other angles (flat backs, floating parts, visible edges of the ground), fix what can be seen from the allowed camera range, or tighten the limits. Keep the landing picture unchanged.
5. Without WebGL: the static image and a short message. With reduced motion this page may still show 3D, since the visitor asked for it, but nothing moves by itself.
6. `robots: noindex` for this route. No link from the landing for now.

## Acceptance

- Screenshots of all five views in look B, plus "Toàn cảnh" in A and C, at 1440x900, and "Toàn cảnh" at 375x812. Look at each one yourself.
- Orbit, zoom, pan and all buttons tested. Limits hold. No console errors, no horizontal scroll.
- Landing unchanged: same screenshots as at the end of step 3c.
- `npm run lint` and `npm run build` exit 0. Remove your temporary files.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a 1-2 line summary.
