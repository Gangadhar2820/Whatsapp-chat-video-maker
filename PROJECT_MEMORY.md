# Project Memory — WhatsApp Chat Studio

This file is the durable handoff memory for future Claude sessions. Update it whenever a meaningful project decision or implementation milestone occurs.

## Project identity

- Working name: **WhatsApp Chat Studio**
- Product: browser-based fictional chat conversation editor and vertical video creator.
- Main output: realistic WhatsApp-inspired Android dark-mode chat animation exported as a social-media video.
- Primary target formats: Instagram Reels, YouTube Shorts, TikTok.
- Default composition: 9:16 portrait, 1080 × 1920, 30 FPS.

## User's intended experience

The user wants to enter a conversation between two sides, control who sends each message, and have the app animate it like a realistic chat unfolding on a phone. The final result should resemble a phone screen recording, not a generic messaging UI or an editor screen.

Important visual/behavioral details:
- Incoming and outgoing message bubbles.
- Realistic chat header and composer.
- Profile photos and participant names.
- Typing indicator.
- Timestamps.
- Single/double/blue read ticks.
- Natural message timing and automatic scrolling.
- Optional sound effects.
- Clean vertical video export with no editor controls visible.

## Technology direction

Preferred starting stack:
- React + TypeScript + Vite.
- Tailwind CSS.
- Framer Motion for interactive UI animation where useful.
- Zustand or an equivalent lightweight store.
- IndexedDB for project media and local persistence.
- Evaluate Remotion for deterministic video rendering.

These are preferences, not permission to add dependencies without checking compatibility and need. Confirm the repository's existing stack before changing it.

## Critical architecture decision

The live preview and exported video must use the **same conversation data and deterministic timeline engine**. Do not build one animation implementation for preview and a separate, inconsistent one for export.

The timeline should be seekable and deterministic. Avoid using chained timeouts as the authoritative playback model.

## Scope priority

MVP first:
1. Editor shell.
2. Two participants.
3. Text/emoji message builder.
4. Message ordering and timing.
5. Realistic chat preview.
6. Typing, timestamps, receipts, scrolling.
7. Playback controls and seeking.
8. Local project save/load.
9. Actual vertical video export.

Post-MVP:
- Image/video/voice messages.
- Sound effects and background audio.
- Reply, deleted, system messages.
- Templates and custom wallpaper.
- Multiple participants.
- Intro/outro and advanced export options.

## Product boundaries

- This is an original WhatsApp-inspired simulator, not an official WhatsApp product.
- Do not use private WhatsApp source code or unlicensed proprietary assets.
- Make clear that generated conversations are fictional simulations; do not design the app to pass fabricated chats off as authentic records.
- Do not claim MP4 export until a valid MP4 renderer is implemented and tested.

## Current project status

- Status: Phases 1–3 are implemented; persistence and video export remain unfinished.
- Repository: `Gangadhar2820/Whatsapp-chat-video-maker`, using npm and a custom esbuild build script.
- Rendering approach: Remotion is selected for the Phase 5 export path but is not yet integrated.
- Known blockers: project persistence, real video export, and full component type-checking remain unfinished.

## Current handoff

### Latest completed phase
- Phase 3: deterministic timeline, playback controls, message reveal, typing indicator, receipt progression, and seekable preview.

### Key decisions
- Keep project edits in pure immutable domain operations; the editor updates React state.
- `buildTimeline(project)` precomputes message and receipt timing; `stateAt(timeline, elapsedMs)` derives every preview frame without chained timers.
- The chat scene consumes a derived frame and bottom-anchors messages so preview scrolling remains deterministic.
- Empty and non-text messages are skipped by the timeline.

### Files/components created or changed
- Phase 2: `src/domain/projectOps.ts`, `src/domain/validation.ts`, their tests, and participant/message editor components.
- Phase 3: `src/domain/timeline.ts`, `src/domain/playbackClock.ts`, their tests, `src/hooks/usePlayback.ts`, and updated preview/playback components.

### Tests and verification
- `npm run check`: pass; TypeScript check, 37 tests, and production build.

### Known issues
- React component files are bundled but not covered by the current domain-only TypeScript configuration.
- Changes are not persisted yet; video export is not implemented.

### Next action
- Phase 4: local project persistence, then continue to Phase 5 video export.

## GitHub Pages setup (2026-12-08)

### Completed
- Added `.github/workflows/deploy-pages.yml` to run project checks and deploy the `dist/` artifact on pushes to `main` or manual dispatch.
- Added `package-lock.json` for repeatable CI installs and `.gitignore` entries for generated files.
- Added the missing `@types/node` dev dependency required by the existing TypeScript check.
- Updated the README with local build and Pages deployment instructions.

### Deployment state
- The public Pages URL is `https://gangadhar2820.github.io/Whatsapp-chat-video-maker/`.
- The workflow is on `main`; its build and deploy jobs complete successfully.
- GitHub's Pages API still reports the configured source as `legacy`. Switching it through the API returned HTTP 403 for this session's token.
- The generated legacy Pages workflow runs after some Actions deployments and can overwrite the app, leaving its assets missing.
- A repository admin must select **GitHub Actions** in **Settings → Pages → Build and deployment → Source**. The session token cannot change this setting (HTTP 403); rerun `Deploy to GitHub Pages` after the source is changed.

---

## Phase 1 status (completed)

### Latest completed phase
- Phase 1: app shell, three-column editor layout, static WhatsApp-inspired dark chat scene, demo project.

### Key decisions
- Remotion chosen for the Phase 5 export path (confirmed by the user). Its license terms and system requirements must be re-checked before installing.
- Sandbox had no npm registry access. Vite, Tailwind, Zustand, Vitest, and ESLint could not be installed. Used locally available React 19.2.8, TypeScript 6.0.3, and esbuild 0.28.2 (linked via `node_modules` to `/opt/npm-tools/node_modules`), with plain CSS instead of Tailwind. Revisit when a normal install is possible.
- `tsconfig` type-checks `src/domain` only. Without `@types/react`, component files are bundled but not type-checked. Add `@types/react` and include `src` once installs work.
- Demo data is fictional and labelled as such in the UI.

### Files/components created
- `src/domain/{models,selectors,demoProject}.ts`, `src/domain/demoProject.test.ts`
- `src/components/chat-scene/{ChatScene,ChatHeader,MessageBubble,Composer,icons}.tsx`
- `src/components/editor/{EditorPanels,VideoSettingsPanel,TimelineBar}.tsx`
- `src/App.tsx`, `src/main.tsx`, `src/styles.css`, `index.html`, `build.mjs`

### Tests and verification
- `npm run typecheck`: pass (domain only).
- `npm test`: 4/4 pass.
- `npm run build`: pass.
- Headless Chromium screenshot at 1440×900: layout renders, zero console errors.

### Known issues
- Playback, timeline, and editing controls are disabled placeholders (Phases 2–3).
- Only text messages are rendered; other kinds are not yet supported.

### Next action
- Phase 2: participant editor, message CRUD, sender selection, reorder, delay and timestamp fields.

---

## Phase 2 status (completed)

### Latest completed phase
- Participant editing, message add/edit/delete, sender selection, reordering, timing fields, receipt state, and live validation.

### Key decisions
- Editing logic is implemented as pure functions in `src/domain/projectOps.ts`.
- Exactly two participants are supported in the MVP; avatar images remain post-MVP.
- Validation is displayed inline and in the header; export should be blocked while issues exist.

### Files/components created
- `src/domain/projectOps.ts`, `src/domain/validation.ts`, their focused tests, `src/components/editor/ParticipantEditor.tsx`, and `src/components/editor/MessageEditor.tsx`.

### Tests and verification
- Covered by the current `npm run check` run above.

### Known issues
- Edits are not persisted yet.

### Next action
- Phase 3: deterministic timeline and playback.

---

## Phase 3 status (completed)

### Latest completed phase
- Deterministic timeline, typing indicator, receipt progression, playback controls, scrubber, and timecode.

### Key decisions
- `buildTimeline(project)` calculates event times from project data; `stateAt(timeline, elapsedMs)` is a pure function, so seeking is deterministic.
- Typing is shown for incoming messages. Empty or non-text messages are skipped.
- Playback uses a requestAnimationFrame-driven clock; timeline state remains derived from elapsed time.
- Previous and next navigate between message starts; playback holds briefly after the final event.

### Files/components created or changed
- `src/domain/timeline.ts`, `src/domain/playbackClock.ts`, `src/hooks/usePlayback.ts`, their tests, `src/App.tsx`, `src/styles.css`, and the playback/chat-scene components.

### Tests and verification
- `npm run check`: type-check passes, all 37 tests pass, and the production build succeeds.

### Known issues
- UI components are not currently type-checked by `tsconfig.json`.
- No project persistence or video renderer yet.

### Next action
- Phase 4: local project persistence.

---

## MVP completion status (2026-12-08)

### Completed
- Added local project creation, switching, deletion, title editing, and localStorage autosave.
- Added editable 9:16 output dimensions, 30/60 FPS, playback speed, status bar, preview frame, and optional sound settings.
- Added a real browser WebM export path using canvas capture and MediaRecorder.
- Export rendering consumes the same buildTimeline/stateAt timeline engine as the live preview.
- Tightened TypeScript configuration to type-check all application source files.
- Added React DOM type packages and a CSS module declaration.

### Export format and limits
- `exportWebM()` emits a genuine VP9/VP8 `.webm` Blob and download.
- Default: 1080 × 1920 at 30 FPS.
- Export is unavailable or reports an error in browsers without canvas capture/MediaRecorder support.
- MP4 is not claimed or offered because browser codec support varies.
- Optional sound adds short generated message tones to the exported WebM audio track.

### Verification
- `npm run check` passes: strict source type-check, 37 domain tests, and production build.

### Remaining post-MVP
- IndexedDB media assets and image/video/voice message rendering.
- Replies, deleted/system messages, custom wallpapers, templates, and project JSON import/export.
