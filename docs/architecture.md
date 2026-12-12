# Architecture

Webpack builds a client-rendered React single page into `dist/`. The HTML restores the selected colour theme before paint, preloads Geist and loads the public configuration. The contact fields render with the page. Google reCAPTCHA loads only when a visitor interacts with a configured form. Webpack development and the deployed server share the same contact and configuration routes.

## Runtime

Node 24 serves static assets with a single-page fallback, answers `GET /healthz` and generates `/config.js` from a fixed allowlist. SMTP settings and the verification secret stay in the Node process. Deployment requires no build-time secrets.

| Endpoint | Input and result |
| --- | --- |
| `POST /api/contact` | Name, email, message and verification token. The server validates fields, checks the token with Google, then sends plain text with a fixed recipient and a visitor reply address. |
| `POST /api/visit` | Browser and engagement summary. The server deduplicates requests, looks up approximate location and sends an escaped HTML and plain-text report. |

Both accept JSON up to 16 KiB, use separate in-memory rate counters and share the Nodemailer transport. Neither route accepts a destination address from the client. The server relies on trusted reverse-proxy headers. See [deployment](deployment-guide.md).

## Browser state

Theme, opt-out and visit history use local storage when available. Layout, project selection, gallery position, approach section and form draft stay in React state. The native dialog handles background isolation and keyboard focus. A resize observer paints the static trefoil and an intersection observer suspends animation when it leaves the viewport.
