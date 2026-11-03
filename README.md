# 3D T-Shirt Customizer

**Design a shirt in the browser, on a real-time 3D model.**

Pick a color, upload a logo or a full print, and preview it on the shirt as you work. The customizer runs in the browser. The AI panel stays in the interface for a later provider, and image generation is not connected.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-46E3B7?style=flat-square)](https://ai-customize-t-shirts-frontend.onrender.com/)
![React](https://img.shields.io/badge/React-18-149ECA?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square)
![Three.js](https://img.shields.io/badge/Three.js-r164-000000?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-38BDF8?style=flat-square)

**Live site:** [ai-customize-t-shirts-frontend.onrender.com](https://ai-customize-t-shirts-frontend.onrender.com/)

**API:** [AI Customize T-Shirts Backend](https://github.com/maornetzer9/AI-Customize-T-Shirts-Backend)

The live site is built from this repository. Customization runs on its own. A production build posts AI prompts to the existing API.

<p align="center">
  <img src="docs/assets/intro.png" alt="Intro screen with the shirt and the continue button" width="100%">
</p>

## Overview

The app opens on an intro screen, then moves into a 3D editor. A baked shirt model is rendered with React Three Fiber. Color, a chest logo, and a full-shirt print are stored in a small Valtio state object and applied to the material while the model stays mounted.

The optional API is a separate repository. It is not required to use the customizer.

## Features

- Intro screen and a 3D customizer with a pointer-driven camera
- Color picker, with the shirt color easing to the selected value
- Image upload for a chest logo or a full print
- Independent visibility toggles for the logo and the full print
- Editor panels that open, switch, and close with a short animation
- Reduced-motion support that keeps the panel change to a fade
- AI Logo and AI Full controls kept in the interface for a future provider

## Screenshots

| Customizer | Color | Logo |
| --- | --- | --- |
| ![Main 3D customizer](docs/assets/customizer.png) | ![Color picker applied to the shirt](docs/assets/color.png) | ![Uploaded logo on the shirt](docs/assets/logo.png) |

## Tech Stack

| Area | Choice |
| --- | --- |
| UI | React 18, Tailwind CSS 3 |
| 3D | Three.js 0.164, React Three Fiber 8, Drei 9 |
| Motion | Framer Motion 11, Maath |
| State | Valtio |
| Build | Vite 6 |
| API | Express 4, in a separate repository |

## Architecture

The interface is one screen. `Home` is the intro. `Customizer` is the editor. Both sit over a canvas that stays mounted, so leaving and returning does not rebuild the shirt.

`src/store` holds the intro flag, the shirt color, the logo and full-print visibility, and the decal images. `Shirt` reads that state and updates the material in place. `CameraRig` eases the camera from the pointer. `BackDrop` draws the studio background.

Editor tabs share one active panel. Opening another tab waits for the current panel to leave. A click outside the tabs, Escape, Go Back, and a successful upload close the panel. Go Back waits for that exit before returning to the intro. Color, uploaded images, and visibility are left as they are.

In development, the AI actions post the prompt to `http://localhost:8080/api/v1/images/generate`. A production build posts to `https://ai-customize-t-shirts-backend.onrender.com/api/v1/images/generate`. The panel shows “Image generation is unavailable right now.” when that API is not configured.

## Project Structure

```text
├── public
│   ├── shirt_baked.glb
│   ├── threejs.png
│   └── vite.svg
├── src
│   ├── assets
│   ├── canvas
│   ├── components
│   ├── config
│   ├── pages
│   └── store
├── docs
│   └── assets
├── index.html
└── package.json
```

## Available Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `dist` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint with zero warnings allowed |

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The frontend does not need environment variables. Customization works when the API is stopped.

To exercise the local AI request, clone and start [the API](https://github.com/maornetzer9/AI-Customize-T-Shirts-Backend). Without the Cloudflare variables, a valid prompt receives `503` with `image_generation_unavailable`. The panel reports that generation is unavailable.

## Image Generation

AI Logo and AI Full post the prompt to the existing API. AI Logo asks for a transparent PNG. AI Full keeps the generated artwork. The browser never receives Cloudflare credentials.

Until those variables are set, the API declines generation after it validates the prompt. The published site uses this path only after the API host has those variables.

A push to `main` publishes a new build automatically.

## Deployment

This repository is the frontend:

[github.com/maornetzer9/AI-Customize-T-Shirts-Frontend](https://github.com/maornetzer9/AI-Customize-T-Shirts-Frontend)

The published site is [ai-customize-t-shirts-frontend.onrender.com](https://ai-customize-t-shirts-frontend.onrender.com/). Its current files were produced by a build on the host. The committed `dist` directory from earlier revisions is not the source of that site, so `dist` is no longer tracked.

| Setting | Value |
| --- | --- |
| Install | `npm install` |
| Build | `npm run build` |
| Publish directory | `dist` |

The API is [AI-Customize-T-Shirts-Backend](https://github.com/maornetzer9/AI-Customize-T-Shirts-Backend), published at [ai-customize-t-shirts-backend.onrender.com](https://ai-customize-t-shirts-backend.onrender.com/). Its health check returns `{"message":"Server is running"}`. The customizer remains usable when that service is unavailable.

A push to `main` deploys automatically. The host runs `npm install; npm run build` and publishes `dist`. The service name and public URL stay as they are.

## Technical Highlights

- The shirt stays mounted while its color changes, so an uploaded print is not dropped
- One editor panel is open at a time, and its exit finishes before the next panel or the intro appears
- Panel motion is a 250ms fade, slide, and scale, or a 200ms fade when reduced motion is requested
- The production bundle contains no image-API host
- The API validates prompt length, limits JSON bodies to 100 KB, and rate-limits POST requests

## License

All rights reserved.
