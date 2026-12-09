# RAFIQUE Fabrication Engineering Works

Company website and project portfolio for RAFIQUE Fabrication Engineering Works, an industrial fabrication and engineering services company in Pakistan.

The site presents the company, its capabilities and leadership, and a visual portfolio of completed industrial work. It is a client-side React application built with Vite and deployed as a static site.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Routes](#routes)
- [Project structure](#project-structure)
- [Updating site content](#updating-site-content)
- [Deploying to Vercel](#deploying-to-vercel)
- [Deployment headers](#deployment-headers)

## Features

- Company landing page with information about the business, services, leadership, project references, and contact section.
- Dedicated projects page with project descriptions, scope summaries, and project photography.
- Direct routes for the main site sections, including `/about`, `/services`, `/leadership`, and `/contact`.
- Responsive layouts for desktop and mobile screens.
- Motion and scroll effects with support for the visitor's reduced-motion preference.
- Search and social sharing metadata, favicon, robots file, and a custom not-found page.
- Vercel configuration for production builds, client-side routes, and HTTP security headers.

## Technology

- React 19
- React Router 7
- Vite 8
- Lenis for smooth scrolling
- Lucide React icons
- npm for dependency management

## Getting started

### Requirements

- Node.js `^20.19.0` or `>=22.12.0` (as required by the locked Vite toolchain)
- npm, included with Node.js

### Install and run locally

```bash
npm ci
npm run dev
```

Vite prints the local development URL in the terminal, usually `http://localhost:5173`. The development server supports hot module replacement as source files change.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the optimized static production site in `dist/`. |
| `npm run preview` | Serve the production build locally for a manual preview. Run `npm run build` first. |

## Routes

| Path | Page |
| --- | --- |
| `/` | Company landing page. |
| `/about` | Landing page positioned at the company overview section. |
| `/services` | Landing page positioned at the services section. |
| `/projects` | Project portfolio and project details. |
| `/leadership` | Landing page positioned at the leadership section. |
| `/contact` | Landing page positioned at the contact section. |
| Any other path | Not-found page with a link back to the home page. |

The section routes render the landing page and scroll to the corresponding section. Vercel rewrites these paths to `index.html` so React Router can handle direct visits and page refreshes.

## Project structure

```text
.
|-- public/                 # Static files copied to the site root
|   |-- assets/             # Publicly served site imagery
|   |-- 404.html            # Static hosting fallback page
|   |-- favicon.svg
|   `-- robots.txt
|-- src/
|   |-- App.jsx             # Application routes and section navigation behavior
|   |-- main.jsx            # React application entry point
|   |-- assets/             # Images imported and bundled by Vite
|   |-- components/         # Landing page, projects page, and component styles
|   |-- data/               # Project, landing page, and hero-slide content
|   `-- styles/             # Global landing page styles
|-- index.html              # Document metadata and application mount point
|-- package.json            # Scripts and dependency declarations
|-- package-lock.json       # Reproducible npm dependency versions
|-- vercel.json             # Vercel build, rewrite, and header configuration
`-- vite.config.js          # Vite and React plugin configuration
```

Generated dependencies and build output are excluded from version control: `node_modules/`, `dist/`, and `.vercel/`.

## Updating site content

- **Services, navigation, project references, and leadership:** edit the corresponding arrays in `src/data/landing.js`.
- **Hero carousel:** edit the slide entries in `src/data/heroSlides.js` and add or update the referenced image files in `src/assets/Hero image/`.
- **Portfolio projects:** edit the project records in `src/data/projects.js`. Each record points to image files in a matching folder under `src/assets/Projects/`. Keep the folder and file names in the data in sync with the actual names on disk; image paths are resolved at build time.
- **Page layout and interactions:** update `src/components/PublicLanding.jsx` for the company page and `src/components/ProjectPortfolio.jsx` for the projects page.
- **Styles:** update `src/styles/public-landing.css` for the company site and `src/components/projects.css` for the portfolio page.
- **Public static assets:** files in `public/` are served from the site root. For example, `public/favicon.svg` is available at `/favicon.svg`.

After changing content or assets, run `npm run dev` to review locally. When ready to publish, commit and push the changes to `main`.

## Deploying to Vercel

This repository is configured for Vercel static-site deployment in `vercel.json`.

1. Import the GitHub repository `rafiquefabricationwork-commits/portfolio` into Vercel.
2. Select **Vite** as the framework preset if Vercel does not detect it automatically.
3. Use the repository root as the project root.
4. Use the following build settings (they are also declared in `vercel.json`):

   | Setting | Value |
   | --- | --- |
   | Install command | Vercel detects npm from `package-lock.json`; `npm ci` is also suitable. |
   | Build command | `npm run build` (set in `vercel.json`) |
   | Output directory | `dist` (set in `vercel.json`) |

5. Deploy. When Git integration is enabled, pushes to the production branch (`main`) trigger production deployments; other branches can be used for preview deployments.

No environment variables are currently required by the application. If that changes, add the variable names and safe example values to this documentation and configure secret values in Vercel's project settings. Do not commit real credentials.

For a local production preview:

```bash
npm run build
npm run preview
```

## Deployment headers

`vercel.json` applies security-related response headers to all paths, including a Content Security Policy, MIME sniffing protection, referrer policy, permissions policy, and frame restriction. The Content Security Policy currently allows scripts and network requests from the same origin, inline styles, and local/data/blob images. If the site later adds third-party scripts, remote fonts, image hosts, or API calls, review and update the policy to allow only the required sources.
