<p align="center">
  <img src="public/favicon.svg" alt="WEARFORM mark" width="64" height="64">
</p>

<h1 align="center">WEARFORM</h1>

<p align="center">
  <strong>Imagine It. Wear It.</strong><br>
  AI-Powered 3D Apparel Studio
</p>

A 3D apparel studio for designing a shirt in the browser. The intro opens on the garment in a lit studio. Start Designing keeps that same shirt mounted and updates its color, chest logo, and full print while you work.

![React](https://img.shields.io/badge/React-18-149ECA?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square)
![Three.js](https://img.shields.io/badge/Three.js-r164-000000?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-38BDF8?style=flat-square)

[Live Demo](https://wearform-studio.onrender.com/) · [API](https://ai-customize-t-shirts-backend.onrender.com/)

<p align="center">
  <img src="docs/assets/intro.jpg" alt="WEARFORM homepage with the gold shirt and the Start Designing button" width="100%">
</p>

`public/og.jpg` is the 1200×630 social preview. `public/favicon.svg` is the tab icon. `public/wearform-mark.png` is the default chest mark.

## Features

- Intro and editor that share one mounted shirt
- Coordinated entrance for the copy and the shirt, with an immediate presentation when reduced motion is requested
- Pointer-driven camera after the opening frame
- Color picker, with the shirt color easing to the selected value
- WEARFORM sample mark on the chest, replaced by an upload or an AI logo
- Image upload for a chest logo or a full print
- Independent toggles for the logo and the full print
- One editor panel at a time, including rapid open, close, and tab changes
- AI Logo and AI Full, with one in-flight request, a loading state, and a cleared prompt after success
- Rejection of a file that is not an image, before it can reach the shirt

Color, image upload, and the sample mark work when the API is unavailable.

## Screenshots

<table>
  <tr>
    <td align="center" valign="top" width="33%">
      <strong>Color Customization</strong><br><br>
      <img src="docs/assets/color.jpg" alt="WEARFORM editor with the color picker open on a blue shirt" width="100%">
    </td>
    <td align="center" valign="top" width="33%">
      <strong>Image Upload</strong><br><br>
      <img src="docs/assets/upload.jpg" alt="WEARFORM editor with an uploaded diamond on a green shirt and the upload panel open" width="100%">
    </td>
    <td align="center" valign="top" width="33%">
      <strong>AI Generation</strong><br><br>
      <img src="docs/assets/ai-generation.jpg" alt="WEARFORM editor with an AI-generated dragon emblem on a burgundy shirt and the AI panel open" width="100%">
    </td>
  </tr>
</table>

The upload screenshot uses a local geometric sample. It is not an AI-generated design. The AI screenshot is the logo returned by one AI Logo request.

## Tech stack

| Area | Choice |
| --- | --- |
| Interface | React 18, Vite 6, Tailwind CSS 3 |
| 3D | Three.js 0.164, React Three Fiber 8, Drei 9 |
| Motion | Framer Motion 11, Maath |
| State | Valtio |
| API | Express 4, in a separate repository |
| Image generation | Cloudflare Workers AI, called only by the API |

## Architecture

```text
src/pages        Intro and editor
src/canvas       Shirt, camera, studio shadow, and shader warmup
src/components   Color, upload, AI, and editor controls
src/store        Intro flag, color, decal visibility, and decal images
public           Shirt model, sample mark, favicon, and social preview
```

`Home`, the editor, and the canvas are mounted together. Leaving the editor does not rebuild the shirt. Editor tabs share one panel. Opening another tab waits for the current panel to leave. A click outside the tabs, Escape, Go Back, and a successful upload close the panel. Go Back waits for that exit before returning to the intro.

## AI workflow

Both actions post JSON to `/api/v1/images/generate`.

| Action | `mode` | Artwork on the shirt |
| --- | --- | --- |
| AI Logo | `logo` | PNG on the chest, after the API removes the background |
| AI Full | `full` | JPEG across the shirt, with no background removal |

```json
{ "prompt": "a small red star", "mode": "logo" }
```

The prompt must contain 1 to 1,000 characters after trimming. The field stays locked while a request is running. Success clears the prompt and closes the panel. Failure keeps the prompt and leaves the current prints in place. A second click, Enter, or a tab change does not send another request. The browser does not retry.

In development the post goes to `http://localhost:8080/api/v1/images/generate`. A production build posts to `https://ai-customize-t-shirts-backend.onrender.com/api/v1/images/generate`.

The browser never calls Cloudflare. Logo mode receives a transparent PNG from the API. Full mode receives the generated JPEG unchanged.

## Local development

Requirements: Node.js 18 or newer, and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `dist` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint with zero warnings allowed |

The studio does not read environment variables. To try AI locally, clone and start the [WEARFORM API](https://github.com/maornetzer9/wearform-backend). Until its Cloudflare settings are present, a valid prompt receives `503` and `image_generation_unavailable`. The panel says image generation is unavailable.

The API variable names are `PORT`, `ORIGIN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_BACKGROUND_WORKER_URL`, and `CLOUDFLARE_BACKGROUND_WORKER_TOKEN`. Values stay in that repository’s untracked `.env`.

## Testing

```bash
node --test src/config/*.test.js src/canvas/*.test.js
npm run lint
npm run build
```

`npm run lint` allows zero warnings. `npm run build` writes the static site to `dist/`. `dist/` is not tracked.

## Deployment

This repository is a Render static site.

| Setting | Value |
| --- | --- |
| Install and build | `npm install; npm run build` |
| Publish directory | `dist` |

The live studio is [wearform-studio.onrender.com](https://wearform-studio.onrender.com/). The previous studio remains at [ai-customize-t-shirts-frontend.onrender.com](https://ai-customize-t-shirts-frontend.onrender.com/) as a rollback. The live API is [ai-customize-t-shirts-backend.onrender.com](https://ai-customize-t-shirts-backend.onrender.com/). Its Render service is named `wearform-api`; renaming it kept the existing public address. `wearform.onrender.com` belongs to another service and is not this studio. A push to `main` deploys the API automatically. The editor remains usable when the API is unavailable.

| | Repository |
| --- | --- |
| This studio | [wearform-frontend](https://github.com/maornetzer9/wearform-frontend) |
| WEARFORM API | [wearform-backend](https://github.com/maornetzer9/wearform-backend) |

## Security

- The client bundle does not contain Cloudflare credentials.
- This repository does not read environment variables.
- Prompts are trimmed and limited to 1,000 characters before they are sent.
- One generation can be in flight. A newer edit of the same decal drops the older response.
- A non-image file is rejected before it is applied to the shirt.
- The API rate-limits posts, allows two generations at a time, and does not return provider secrets.

## License

All rights reserved. No public license has been granted.
