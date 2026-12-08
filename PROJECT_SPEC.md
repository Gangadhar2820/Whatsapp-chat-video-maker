# Product Specification — WhatsApp Chat Studio

## 1. Product vision

Create a web app where a user authors a fictional conversation between two or more participants, previews it in a realistic WhatsApp-inspired Android chat interface, and exports the animated conversation as a vertical social-media video.

This is a **chat video creator**, not merely a static messaging UI.

## 2. Primary user journey

1. Create a project.
2. Configure chat participants.
3. Add and arrange messages from either participant.
4. Set timestamps, typing delays, read receipts, and optional media.
5. Preview the conversation as an animated chat.
6. Adjust video dimensions, playback speed, and sound.
7. Export a vertical video.
8. Save the project and reopen it later.

## 3. MVP scope

### Required for MVP

- Create/edit/delete a project.
- Configure two participants: display name, avatar, optional status.
- Add, edit, delete, and reorder messages.
- Choose sender for each message.
- Support text and emoji messages.
- Configure message timestamp and delay.
- Preview incoming/outgoing bubbles in a WhatsApp-inspired dark theme.
- Sequential playback with play, pause, resume, restart, previous, and next.
- Typing indicator.
- Message timestamps and delivery/read receipt states.
- Automatic scroll to the newest visible message.
- 9:16 output composition.
- A real export path with documented format and limitations.
- Save/load project locally.
- Include a demo project.

### Post-MVP

- Image and video attachments.
- Voice-note bubble with waveform and duration.
- Reply-to-message styling.
- Deleted-message styling.
- System messages and day separators.
- Multiple chat participants.
- Custom wallpaper and themes.
- Sound effects and optional background audio.
- Intro/outro cards.
- Reusable templates.
- Import/export project JSON.
- Additional resolutions and 60 FPS.

Do not let post-MVP features delay a working end-to-end MVP.

## 4. Visual direction

### Chat scene

- Android-inspired WhatsApp dark-mode visual language.
- Dark app bar with avatar, contact name, status, and call/action icons.
- Dark patterned or subtle neutral wallpaper.
- Incoming bubbles aligned left in charcoal/dark grey.
- Outgoing bubbles aligned right in muted WhatsApp green.
- Small timestamps and configurable tick/read states.
- Bottom composer row with attachment, text field, emoji, and microphone affordances.
- Day separators such as Today or Yesterday.
- Natural bubble widths, padding, line-height, and vertical spacing.
- Responsive chat scene that retains the selected video aspect ratio.

Use original icons, CSS, and assets. Avoid using WhatsApp's proprietary source code or unlicensed assets. The app may be described as WhatsApp-inspired, not an official WhatsApp product.

### Editor scene

Desktop-first three-column workspace:

- Left: participants and message list/editor.
- Center: phone/chat preview.
- Right: video and playback settings.

Include a timeline/playback strip below or integrated into the editor. On narrow screens, stack or tab the editor panels without changing the exported composition.

## 5. Message data model

Create strongly typed domain models. A suggested starting point:

```ts
type Participant = {
  id: string;
  name: string;
  avatarUrl?: string;
  statusText?: string;
};

type ReceiptState = "sending" | "sent" | "delivered" | "read";

type MessageKind =
  | "text"
  | "image"
  | "video"
  | "voice"
  | "system"
  | "deleted";

type ChatMessage = {
  id: string;
  senderId: string;
  kind: MessageKind;
  text?: string;
  mediaAssetId?: string;
  timestampLabel: string;
  delayBeforeMs: number;
  typingDurationMs?: number;
  receiptState?: ReceiptState;
  replyToMessageId?: string;
};

type ChatProject = {
  id: string;
  title: string;
  participants: Participant[];
  messages: ChatMessage[];
  settings: VideoSettings;
  createdAt: string;
  updatedAt: string;
};

type VideoSettings = {
  width: number;
  height: number;
  fps: 30 | 60;
  playbackRate: number;
  showDeviceFrame: boolean;
  showStatusBar: boolean;
  soundEnabled: boolean;
};
```

Adapt this model as implementation needs become clear. Keep the schema versioned so saved projects can be migrated.

## 6. Timeline and playback requirements

The timeline must be deterministic. The same project must produce the same message states at the same elapsed time.

For each message, model explicit events such as:

- typing indicator begins;
- typing indicator ends;
- message appears;
- receipt state changes;
- optional sound event plays.

Avoid relying on arbitrary chained `setTimeout` calls as the source of truth. Compute event times from project data and elapsed playback time. The preview should render the current timeline state. The video renderer should consume the same timeline.

Playback controls:

- Play / pause / resume.
- Restart.
- Previous / next message.
- Timeline scrubber.
- Current time and total duration.

Ensure seeking backwards and forwards produces the correct state, not duplicate messages or stale animations.

## 7. Video rendering

This is a core feature, not an optional mockup.

Target:
- 9:16 portrait.
- Default 1080 × 1920.
- 30 FPS default; optional 60 FPS if practical.
- MP4 preferred, with a clearly stated fallback if unavailable.
- Only the chat composition appears in the exported file.
- Audio, if enabled, remains synchronized.
- The preview and render use the same data and timeline.

Evaluate Remotion as the preferred deterministic rendering option. Before implementation, verify its current setup, browser/server rendering requirements, and deployment/licensing implications. If MP4 requires a server-side renderer or local CLI, explain that to the user and provide a practical local development workflow.

Do not label a file MP4 unless it is genuinely encoded as MP4. Do not use a screenshot or GIF as a substitute for video export.

## 8. Persistence and media

- Save project metadata and message data locally.
- Use IndexedDB for uploaded image/audio/video assets.
- Handle missing or deleted assets gracefully.
- Add project schema version and migration strategy.
- Do not upload private user media to a server by default.

## 9. Suggested architecture

```text
src/
  app/
  components/
    editor/
    chat-scene/
    message-editor/
    participant-editor/
    timeline/
    video-settings/
  features/
    projects/
    conversations/
    playback/
    export/
  domain/
    models/
    timeline/
  services/
    persistence/
    media/
    renderer/
  stores/
  hooks/
  utils/
  styles/
  tests/
```

Keep the timeline engine framework-independent where possible. The React preview and renderer should consume domain-level timeline output rather than each implementing separate timing logic.

## 10. Suggested development phases

### Phase 0 — Repository inspection and architecture
Inspect repository, confirm package manager, document architecture and export approach. Do not overwrite existing files.

### Phase 1 — App shell and visual foundation
Set up layout, theme, responsive panels, and static chat-scene composition.

### Phase 2 — Conversation builder
Participants, message CRUD, sender selection, ordering, timestamps, demo project.

### Phase 3 — Deterministic playback
Timeline engine, typing indicator, message reveal, receipts, auto-scroll, playback controls, seeking.

### Phase 4 — Persistence
Save/load projects and persist uploaded media locally.

### Phase 5 — Video export
Implement and test actual video rendering, 9:16 composition, supported codecs, and audio synchronization.

### Phase 6 — Polish and post-MVP features
Media message types, sound effects, templates, import/export, responsive refinements.

At the end of every phase, run type-check, lint, tests, and build. Update `PROJECT_MEMORY.md`.

## 11. Acceptance tests

The MVP is accepted only if:

1. A user can create a project with two participants.
2. A user can add messages from either participant and reorder them.
3. Messages appear in the correct order with configured delays.
4. Typing indicators appear and disappear at the correct times.
5. Timestamps and receipt states render correctly.
6. Playback can pause, resume, restart, and seek.
7. Seeking does not create duplicate or stale messages.
8. The chat scrolls to the latest message without exposing editor UI.
9. The exported video is a valid playable video file in the stated format.
10. The export has the chosen dimensions and frame rate.
11. The exported video matches the preview's timing and visual state.
12. Projects survive a browser refresh and can be reopened.
13. The app builds without TypeScript or build errors.

## 12. Non-goals

- Connecting to real WhatsApp accounts.
- Reading, importing, or sending actual WhatsApp messages.
- Impersonating real people or fabricating evidence.
- Copying WhatsApp's proprietary application source code or assets.
- Building a full general-purpose video editor in the MVP.
