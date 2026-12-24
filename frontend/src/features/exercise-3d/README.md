# Exercise 3D execution view

This feature vendors the four web player files from
`cihataykas/talktofit-3d-exercises` at commit
`80680b74a694138bb78b3e05ccd2ad7b6cb7c073`, under the MIT License. See
`THIRD_PARTY_LICENSES.md` at the repository root and the in-app
`/licencas-terceiros` page. The TalktoFit name and logo are not used.

Scope of this rollout:

- The 3D avatar replaces only the animation inside workout execution, and
  only for the 126 current sprite exercises mapped in `catalog.js`
  (101 exact, 22 close and 3 ambiguous-but-accepted after checking the FPP
  sprite/instructions against the clip). The other 30 current sprite
  exercises stay on the sprite for now; `EXERCISE_3D_SPRITE_ONLY` records why
  each candidate would change equipment, grip, position, load or movement, or
  has no equivalent. No new catalogue exercises were added in this rollout.
- Catalogue, detail, picker, configuration, plans, editor, history, sharing,
  professional screens and periodization keep the current sprite/BodyMap.
- The rest of the execution screen and its controls are unchanged. The only
  added control is a discreet icon-only rotation lock button at the very
  bottom-left of the media, beside the existing muscles button, with no
  visible outline, circle or filled box.
- Both avatars wear very short grey gym shorts: tight on the female body and
  with a slightly roomier leg opening on the male body.
- Manual rotation starts locked, so dragging scrolls the page as before. The
  camera performs a gentle automatic orbit while the exercise is playing;
  unlocking pauses that orbit and enables drag/pinch, and locking resumes the
  automatic orbit from the current angle. `prefers-reduced-motion` disables
  the automatic orbit.
- Normal loading keeps the media stage continuous black with a discreet
  spinner; the legacy sprite never flashes before the avatar. Only a real
  network/asset error, load timeout or unavailable WebGL falls back to the
  current guide animation/sprite, without blocking the workout.
- While an exercise is executing, only the next mapped exercise's clip and
  the lazy player chunk may be warmed during idle time. No other exercise or
  library subset is preloaded, and nothing preloads outside execution.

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
  replacement, which deformed badly in execution.

Binary clips, rigs, equipment and skins are not committed. The root
`scripts/fetch-exercise-3d.mjs` downloads only the mapped subset from the
pinned commit, verifies SHA-256 hashes and writes it to
`frontend/public/exercise-3d/80680b74/` for same-origin serving and immutable
caching. three.js/player code is lazy-loaded only when a mapped exercise
reaches workout execution and is excluded from the PWA shell precache.
