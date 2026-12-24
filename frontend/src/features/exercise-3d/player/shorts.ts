/**
 * Material values for the restored body-following gym-shorts shell.
 *
 * The shell geometry itself is selected from the avatar's pelvis/thigh
 * triangles in index.ts and deformed from Skin's per-vertex shorts data.
 * Keeping these values here makes the restored male/female fit explicit and
 * testable without reviving the rejected lofted geometry.
 */
export const GYM_SHORTS = Object.freeze({
  style: 'body-shell',
  female: 0x7d848d,
  male: 0x767e87,
  band: 0x4b5158,
  bandStrength: 0.72,
  roughness: 0.9,
})
