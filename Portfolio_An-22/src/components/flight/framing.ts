/** Same condition as the `wide` variant in globals.css. */
export const WIDE_QUERY = "(orientation: landscape) and (min-width: 35rem)";

export const CAMERA_POSITION: [number, number, number] = [-108, 9, 110];

/**
 * A view is a reference frame that the screen crops like object-fit: cover, keeping `anchor`
 * (where the aircraft sits) at the same fraction of the screen. The static images are renders of
 * these frames, placed with the same object-position (static-flight.tsx).
 */
export const VIEWS = {
  wide: { anchor: [0.69, 0.56], aspect: 4 / 3, halfWidthTan: 0.31 },
  portrait: { anchor: [0.5, 0.3], aspect: 375 / 812, halfWidthTan: 0.18 },
};
