# Prompt to paste into Claude Code

You are taking ownership of a project called **WhatsApp Chat Studio**.

First, read these repository files completely:
- `CLAUDE.md`
- `PROJECT_SPEC.md`
- `PROJECT_MEMORY.md`

The product is a React application that lets users author a fictional conversation between participants, preview it in a realistic WhatsApp-inspired Android dark-mode chat interface, and export the animated chat as a vertical social-media video.

## Your first task

Do not immediately generate the whole application.

1. Inspect the current repository and identify the framework, package manager, scripts, existing components, and current implementation.
2. Do not overwrite existing files or remove working code without explaining why.
3. Compare the repository against `PROJECT_SPEC.md`.
4. Propose a practical architecture and phased implementation plan.
5. Investigate the most reliable way to produce a real video export. Evaluate Remotion and explain any local rendering/server requirements, codec limitations, and licensing considerations.
6. Identify risks that could cause the preview and exported video to differ.
7. Present the findings and the exact Phase 1 files you intend to create or modify.

## Implementation instructions

After the initial inspection and plan, begin with Phase 1 unless a blocking decision requires my input.

Build a polished, production-minded desktop editor with:
- Left conversation/participant panel.
- Center phone-sized WhatsApp-inspired chat preview.
- Right video settings panel.
- A bottom playback/timeline area.

Use React, TypeScript, Vite, and Tailwind where compatible with the existing repository. Use clean component boundaries and a consistent design system.

The chat preview must look like a convincing Android dark-mode conversation. Pay close attention to bubble colors, alignment, spacing, typography, header, status, timestamps, ticks, wallpaper, and composer.

Do not implement fake controls. If a control is visible, it must work or be clearly marked as not yet available.

## Non-negotiable engineering requirements

- Strong TypeScript types.
- Reusable, maintainable components.
- Conversation data separated from presentation.
- Deterministic, seekable timeline engine.
- Preview and export powered by the same timeline.
- Local-first project persistence.
- Real video export, not a screenshot or GIF.
- No unlicensed WhatsApp assets or copied source code.
- Do not claim success without running the relevant checks.

## Working rhythm

Work one phase at a time. At the end of each phase:
- Run type-check, lint, tests, and build where scripts exist.
- Fix errors.
- Summarize files changed and functionality delivered.
- List known limitations.
- Update `PROJECT_MEMORY.md` with the current state and next action.

Start now with repository inspection and the Phase 0 plan. Do not skip the inspection step.
