# Exercise 3D pilot

This feature vendors the four web player files from
`cihataykas/talktofit-3d-exercises` at commit
`80680b74a694138bb78b3e05ccd2ad7b6cb7c073`, under the MIT License. See
`THIRD_PARTY_LICENSES.md` at the repository root. The TalktoFit name and logo
are not used.

Pilot patches to the vendored player:

- named pointer handlers so they can be removed on dispose;
- idempotent dispose, animation-frame cleanup and WebGL context loss;
- `resetView()` and `setAutoRotate(enabled)`;
- playback speed clamped to 0.25–2 in the render tick;
- wake guard after dispose;
- white avatar material on an absolute-black scene/media block in both app
  themes, with graphite/teal equipment and visible muscle/form highlights;
- black “FFP” lettering, derived from the letterforms in the project's real
  `brand-logo.png`, projected in rest-pose coordinates onto the avatar's
  anatomical left chest for both bodies so it follows chest deformation.

Binary clips, rigs, equipment and skins are not committed. The root
`scripts/fetch-exercise-3d-pilot.mjs` downloads the pinned subset, verifies
SHA-256 hashes and writes it to `frontend/public/exercise-3d/80680b74/` for
same-origin serving and immutable caching.
