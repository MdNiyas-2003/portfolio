# Realistic GLB Character Integration

## What changed

This project uses imperative Three.js managed by React (`StudioEngine`), not React Three Fiber. The integration therefore keeps the existing renderer and scene architecture instead of introducing a second rendering stack.

### Changed files

- `src/three/StudioEngine.ts`
  - Loads `/models/character.glb` when the studio engine is created.
  - Passes the GLB scene and embedded animation clips to the existing avatar controller.
  - Advances the character's animation mixer once per frame.
  - Disposes the avatar's imported GLB resources when the engine is disposed.
  - Keeps the existing custom-file import feature and now passes its animation clips too.
- `src/three/character/NiyasAvatar.ts`
  - Adds a wrapper transform for centering, ground alignment and uniform 1.74 m height normalization without rewriting the GLB Armature transform.
  - Retains the embedded scene, skinned mesh, PBR materials and animation clips.
  - Adds one `THREE.AnimationMixer` and crossfaded actions.
  - Maps `Walk` to walking, `Type` to seated typing, `SitIdle` to sit/stand transition states, and `Idle` to standing/inspection states.
  - Cleans up the mixer, geometry, materials and textures when replacing or disposing the imported model.
- `public/models/character.glb`
  - Exact supplied `characterss_animated.glb` copied to the requested deployment path and renamed `character.glb`.

## Animation note

The supplied GLB contains `Idle`, `Walk`, `SitIdle` and `Type`; it does not contain a dedicated stand-up or sit-down transition clip. The existing state machine still moves the character between its standing and chair anchor positions. During those transitions the supplied `SitIdle` clip is used, then it crossfades to `Idle` or `Type`. This avoids inventing or downloading animation data, but a fully animated stand-up motion cannot be guaranteed from these four clips alone.

## Local run

1. Extract this ZIP.
2. Open a terminal in the project root (the folder containing `package.json`).
3. Run `npm ci`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite. The GLB is served from `/models/character.glb`.

## Vercel deployment

1. Push the project root to your Git repository, including `public/models/character.glb`.
2. Import the repository into Vercel.
3. Use the Vite defaults: Build Command `npm run build`, Output Directory `dist`.
4. Deploy. No separate model hosting is required because Vite copies the GLB from `public` into the build output.

## Verification boundary

The GLB file was inspected as a binary glTF 2.0 asset and the embedded clip names and structure were verified. A production build and browser-based visual check were not completed in this environment: dependency installation (`npm ci`) timed out, leaving Vite unavailable. Consequently, the exact facing direction, chair/desk hand alignment, floor contact and mobile rendering still need visual confirmation in a browser after dependencies are installed. No claim is made that those visual checks passed.
