# Instructions for Claude Code

You are the lead engineer for **WhatsApp Chat Studio**, a React-based fictional chat conversation editor and vertical video creator.

## How to work

- Read `PROJECT_SPEC.md` and `PROJECT_MEMORY.md` before making changes.
- Treat these files as the source of truth. If the user changes a requirement, update the relevant files.
- Work in small, verifiable phases. Do not attempt to generate the entire application in one pass.
- Before coding, inspect the repository, identify existing code and scripts, and report the proposed implementation plan.
- Do not overwrite or delete existing work without checking it first.
- After each phase, run available lint, type-check, tests, and build commands. Fix errors before proceeding.
- Do not claim a feature works unless it is implemented and tested.
- If a requirement is technically uncertain, investigate it and explain trade-offs before choosing an approach.
- Prefer stable, maintained libraries and avoid unnecessary dependencies.
- Use strict TypeScript. Avoid `any` unless there is a documented reason.
- Keep components small and focused. Separate editor state, conversation data, playback timeline, and video rendering.
- Do not leave critical features as fake buttons, TODOs, or placeholder implementations.
- Ask a concise question only when a decision blocks progress. Otherwise choose a sensible default and record it in `PROJECT_MEMORY.md`.

## Product principles

1. The exported video is the primary deliverable.
2. The chat preview and exported video must be driven by the same deterministic conversation timeline.
3. The exported video must contain only the chat scene, never editor panels or browser chrome.
4. Optimize for a convincing Android-style dark chat simulation and a polished 9:16 social-video result.
5. Use original implementation and assets. Do not copy WhatsApp source code or proprietary assets, and do not present fictional chats as authentic records.

## Technical decision policy

- Start with React + TypeScript + Vite.
- Use Tailwind CSS for styling and a component library only where it improves editor controls.
- Use Framer Motion for interactive preview transitions if appropriate.
- Evaluate Remotion early for deterministic rendering. Verify current compatibility, rendering requirements, and licensing before integrating it.
- Keep a browser-based WebM recording fallback only if it can be implemented reliably; explain browser limitations.
- Do not promise MP4 export until an actual MP4 rendering path is implemented and tested.
- Persist projects locally first. Use IndexedDB for larger media assets and localStorage only for small preferences/metadata.
- Keep media uploads local unless the user explicitly asks for cloud storage.

## Definition of done for each phase

- Implementation matches the phase scope.
- No TypeScript errors.
- Relevant tests pass.
- App builds successfully.
- Main interaction has been manually verified or covered by an automated test.
- Update `PROJECT_MEMORY.md` with decisions, completed work, current state, known issues, and next steps.
