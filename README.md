# Warrick Smith · AI Orchestration Engineer

Auckland-based developer portfolio for [ws.wsapz.com](https://ws.wsapz.com). React 19, TypeScript, Tailwind CSS, Canvas and Webpack. A Node 24 server serves the build and sends contact messages and visitor reports through SMTP.

![Portfolio preview](public/og-image.png)

## Review locally

Use Node 24.2 or newer and npm. From the repository root, run the following commands.

```sh
npm ci
npm ci --prefix server
npm test
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000/#contact). The [contact form](docs/screens/contact.webp) is always visible. Visitors can write and send on the page or copy the address. Sending stays disabled until SMTP and reCAPTCHA are configured.

Copy [.env.example](.env.example) to `.env` in the repository root and follow the [mail setup and Portainer guide](docs/deployment-guide.md). Run `npm run mail:check` to check the SMTP login without sending a message. Restart the app after editing `.env`. With `npm run dev` you get hot reload and the same contact API. Use `npm start` to test visitor reports too.

The [design notes](docs/design.md) cover the research, case studies and performance trade-offs. Edit project content in `src/data/projects.ts`, profile and approach in `src/data/site.ts` and workplace copy in `src/components/work/Operations.tsx`.

## Before release

**Mail setup has changed.** This version removes EmailJS. Copy [.env.example](.env.example) to an ignored `.env` for local testing, or set the corresponding variables in Portainer. Keep passwords and the reCAPTCHA secret on the server.

- Set `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` and the provider’s port. Set `NOTIFY_FROM` and `NOTIFY_TO` if the login is not a mailbox.
- Set `ENABLE_VISITOR_TRACKING=true` for [unique visitor reports](docs/visitor-notifications.md).
- Set both `RECAPTCHA_SITE_KEY` and `RECAPTCHA_SECRET_KEY` for the v2 checkbox contact form. The server verifies the token before sending. Use `CONTACT_TO` for a separate enquiry inbox.
- Check [deployment and mail verification](docs/deployment-guide.md) before merging. The checked-in Compose file pulls the published image. For a branch review use the local build above.

Only pushes to `main` trigger the publishing workflow. See the [documentation index](docs/index.md).
