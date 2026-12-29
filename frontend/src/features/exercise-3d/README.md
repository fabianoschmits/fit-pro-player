# Exercise 3D avatar

This feature vendors the four web player files from
`cihataykas/talktofit-3d-exercises` at commit
`80680b74a694136bb76b3e05ccd2ad7b6cb7c073`, under the MIT License. See
`THIRD_PARTY_LICENSES.md` at the repository root and the in-app
`/licencas-terceiros` page. The TalktoFit name and logo are not used.

Scope of this rollout:

- The 3D avatar replaces the exercise animation for the 126 current sprite
  exercises mapped in `catalog.js` (101 exact, 22 close and 3
  ambiguous-but-accepted after checking the FPP sprite/instructions against
  the clip). The other 30 current sprite exercises stay on the sprite for
  now; `EXERCISE_3D_SPRITE_ONLY` records why each candidate would change
  equipment, grip, position, load or movement, or has no equivalent. No new
  catalogue exercises were added in this rollout.
- Workout execution keeps the gentle automatic orbit and the discreet
  icon-only rotation lock button at the very bottom-left of the media, beside
  the existing muscles button, with no visible outline, circle or filled box.
  Manual rotation starts locked; unlocking pauses the orbit and enables
  drag/pinch, and locking resumes the orbit from the current angle.
  `prefers-reduced-motion` disables the automatic orbit.
- Collapsed rows/cards keep exactly their previous thumbnails: BodyMap/muscle
  thumbnails where they existed (including history rows) and sprite/guide
  thumbnails or previews in catalogue/library, pickers, routine/plan/model/
  student/professional cards, workout queue and Flex lists. The fixed-camera
  3D avatar is reserved for principal/expanded exercise media with no orbit,
  drag, pinch, zoom or rotation control: exercise detail after opening it,
  personal/professional picker expanded previews, exercise configuration,
  expanded routine/plan/model/student/professional cards, expanded history
  animation, landing workout preview and workout-player experiment demos.
  Pointer events pass through fixed media to the surrounding surface.
- BodyMap muscle views remain BodyMap. Workout sharing remains a static
  image/poster and is not turned into an animated canvas. The admin sprite
  console remains a sprite-management surface.
- Both avatars wear very short grey gym shorts: tight on the female body and
  with a slightly roomier leg opening on the male body.
- Normal loading keeps the media stage continuous black with a discreet
  spinner; the legacy sprite never flashes before the avatar. Transient
  network/service-worker failures, load timeouts, lost WebGL contexts and
  first black renders retry with backoff, reusing a healthy pooled context
  and replacing only a lost/black one. Clip, rig, equipment and texture
  downloads have bounded timeouts; a stalled shared rig/equipment promise is
  evicted instead of poisoning every later exercise that needs it. Only a failure
  that survives the attempt budget shows the current guide animation/sprite,
  and even that state recovers automatically on revisit/visibility, focus,
  pageshow, coming back online, or a bounded periodic retry. A failed WebGL
  probe is not cached for the session, because it may only mean the phone
  temporarily had too many live contexts.
- Performance is bounded because collapsed lists create no 3D players.
  Player/three.js and clips load lazily only for principal/expanded mapped
  media; at most 4 simultaneous players on coarse-pointer/narrow devices and
  6 on desktop, and the newest expanded media preempts older equal-priority
  media behind sheets. Sequential exercises reuse a pool of at most 2
  retained players/contexts on coarse-pointer/narrow devices (3 on desktop)
  instead of creating and force-losing a WebGL context for every opened
  exercise, which left later exercises spinning on iOS. Queued loads are
  cancellable and newest-visible-first, off-screen surfaces release their
  slot/context, animation pauses when the document is hidden, and shared
  rigs/equipment are parsed once per page session. The service worker returns
  3D assets without waiting for Cache Storage LRU writes/pruning. Expanded media is an explicit request to see
  the movement, so it keeps executing under `prefers-reduced-motion` (only
  the execution camera orbit is disabled). While an exercise is executing,
  only the next mapped exercise's clip and the lazy player chunk may
  additionally be warmed during idle time.

Player patches:

- named pointer handlers so they can be removed on dispose;
- idempotent dispose, animation-frame cleanup and WebGL context loss;
- locked manual rotation with gentle automatic orbit and `setAutoOrbit()`;
- playback speed clamped to 0.25–2 in the render tick;
- wake guard after dispose;
- white avatar material on an absolute-black scene/media block in both app
  themes, with graphite/teal equipment and no worked-muscle paint or
  highlight on the body (worked muscles stay in Media's existing popup);
- black “FFP” lettering, derived from the letterforms in the project's real
  brand logo, projected in rest-pose coordinates onto the avatar's anatomical
  left chest for both bodies so it follows chest deformation;
- a deformable grey gym-shorts shell derived from the pelvis/thigh triangles
  and offset along the posed normals, with waistband, side-seam and leg-hem
  shading. The female shell is tight; the male shell opens a little more at
  the leg. This restored shell is the fit approved over the later lofted
  replacement, which deformed badly in execution;
- a procedural, side-specific armpit corrective deformation in `skin.ts`.
  The source weights tie the lateral ribcage/lat insertion too strongly to
  the humerus and form a round ball under raised arms. A mesh-smoothed
  rest-pose axilla mask is therefore blended back toward the ribcage in
  proportion to each arm's elevation above shoulder height, preserving the
  front pectoral/tattoo and leaving low-arm poses unchanged. The correction
  also fades by torso uprightness: an incline bench press has a similar
  torso-local humerus direction to an overhead pose, but its original
  deformation is natural and the correction would spread the upper arm/lat
  into broad wings, so lying/reclined presses keep the original skinning
  while seated/standing overhead work keeps the armpit correction. This
  covers every rig variant and both bodies without editing binary assets;
- a female-only nipple smoothing in `skin.ts` plus the body material in
  `index.ts`. The source female mesh comes to a pointed cone at each breast
  apex and the bump relief draws a small raised disc there. A narrow
  rest-pose mask around each apex is Taubin-smoothed along the mesh and
  eased inward by 2 mm, and a tighter mask fades the bump relief out at
  the apex in the shader. The breast volume, FFP tattoo, shorts and male
  avatar are unchanged, and the displacement follows the torso transform
  so standing, lying and overhead poses all stay smooth.

Binary clips, rigs, equipment and skins are not committed. The root
`scripts/fetch-exercise-3d.mjs` downloads only the mapped subset from the
pinned commit, verifies SHA-256 hashes and writes it to
`frontend/public/exercise-3d/80680b74/` for same-origin serving and immutable
caching. three.js/player code is lazy-loaded only when a mapped exercise
animation is principal/expanded and is excluded from the PWA shell precache.
