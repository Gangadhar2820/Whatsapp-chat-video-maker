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

- Status: Phase 1 implementation exists; later MVP phases are not complete.
- Repository: `Gangadhar2820/Whatsapp-chat-video-maker`, using npm and a custom esbuild build script.
- Rendering approach: Remotion is preferred for evaluation, not yet selected or integrated.
- Known blockers: video export, editor interactions, and persistence remain unfinished.

## Session handoff template

Update this section after implementation work:

### Latest completed phase
- Not started.

### Key decisions
- No implementation decisions yet.

### Files/components created or changed
- None yet.

### Tests and verification
- Not run.

### Known issues
- None identified.

### Next action
- Continue with Phase 2: participant editor, message CRUD, sender selection, reorder, delay, and timestamp fields.

## GitHub Pages setup (2026-12-08)

### Completed
- Added `.github/workflows/deploy-pages.yml` to run project checks and deploy the `dist/` artifact on pushes to `main` or manual dispatch.
- Added `package-lock.json` for repeatable CI installs and `.gitignore` entries for generated files.
- Added the missing `@types/node` dev dependency required by the existing TypeScript check.
- Updated the README with local build and Pages deployment instructions.

### Deployment state
- The public Pages URL is `https://gangadhar2820.github.io/Whatsapp-chat-video-maker/`.
- The workflow is on `main`; its build and deploy jobs completed successfully. The live page HTML matches `dist/index.html`, and its JS/CSS assets return HTTP 200.
- GitHub's Pages API still reports the configured source as `legacy`. Switching it through the API returned HTTP 403 for this session's token.
- Added a `workflow_run` follow-up so the Actions deployment runs after GitHub's legacy Pages build and prevents it from replacing the app.
- A repository admin should still select **GitHub Actions** in **Settings → Pages → Build and deployment → Source** for the canonical Pages configuration; until then the follow-up deployment protects the live site.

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
