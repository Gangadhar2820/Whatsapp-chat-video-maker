# WhatsApp Chat Studio

A browser-based editor for creating fictional chat conversations and turning them into vertical videos. This is an original WhatsApp-inspired simulation, not an official WhatsApp product.

## Local development

```sh
npm ci
npm run build
```

The static site is generated in `dist/`. Serve that directory with any static file server to preview the built app.

## GitHub Pages deployment

The `Deploy to GitHub Pages` workflow builds the app and deploys `dist/` whenever a commit is pushed to `main`. It can also be started manually from the repository's **Actions** tab.

The site URL is <https://gangadhar2820.github.io/Whatsapp-chat-video-maker/>.

Set the repository's Pages source to **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. The workflow deployment is currently publishing the app, but GitHub still reports the old legacy source; switching it prevents the legacy branch builder from competing with future Actions deployments. The workflow uses `npm ci`; commit the generated `package-lock.json` whenever dependencies change.
