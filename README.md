# WhatsApp Chat Studio

A browser-based editor for creating fictional chat conversations and turning them into vertical videos. This is an original WhatsApp-inspired simulation, not an official WhatsApp product.

## Local development

```sh
npm ci
npm run check
npm run build
```

The static site is generated in `dist/`. Serve that directory with any static file server to preview the built app.

## MVP features

- Local project creation, switching, deletion, and browser-refresh persistence
- Two-participant fictional chat editing
- Text-message ordering, sender, timing, typing, receipts, and timestamps
- Deterministic seekable preview timeline
- 9:16 video settings at 1080p, 720p, or 540p with 30/60 FPS
- Real browser-generated WebM export using `canvas.captureStream()` and `MediaRecorder`

WebM export is available in Chromium-based browsers with MediaRecorder support. MP4 is deliberately not offered unless the browser exposes a genuinely supported MP4 encoder. Export contains only the chat scene and is not a screenshot or GIF.

## GitHub Pages deployment

The `Deploy to GitHub Pages` workflow builds the app and deploys `dist/` whenever a commit is pushed to `main`. It can also be started manually from the repository's **Actions** tab.

The site URL is <https://gangadhar2820.github.io/Whatsapp-chat-video-maker/>.

Set the repository's Pages source to **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. This session could not change that setting because GitHub denied the API request. The legacy branch build can overwrite the Actions deployment until an admin switches the source. The workflow uses `npm ci`; commit the generated `package-lock.json` whenever dependencies change.
