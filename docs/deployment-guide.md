# Deployment and mail verification

## Review before publishing

The [workflow](../.github/workflows/ci.yml) publishes `registry.wsapz.com/ws-portfolio-new:latest` on pushes to `main`. The [Compose file](../docker-compose.yml) pulls that image. For an isolated review of a branch use the [local instructions](../README.md) or build a separate image.

```sh
docker build -t portfolio-review .
docker run --rm -p 127.0.0.1:3000:3000 --mount "type=bind,src=$PWD/.env,dst=/app/.env,readonly" portfolio-review node --env-file=.env server/server.mjs
```

The read-only mount lets Node parse the same local `.env` file during this optional Docker review. Docker's own `--env-file` option can retain surrounding quotes.

## Test in development

1. Install the root and server packages with `npm ci` and `npm ci --prefix server` on Node 24.2 or newer. Copy [`.env.example`](../.env.example) to `.env` alongside `package.json`. If you already have an old `.env`, update it in place. You can remove the `EMAILJS_*` entries.
2. Fill in `SMTP_HOST` with the outgoing server name from the mailbox provider and `SMTP_PASS` with its SMTP password or app password. Use the provider’s port and TLS mode. The template uses `warrick@baybox.co.nz` as the login and sender. Set `CONTACT_TO` and `NOTIFY_TO` to the preferred receiving alias in the private environment. The visitor’s address is used only for Reply-To and the message body.
3. Use a matching [Google reCAPTCHA v2 checkbox](https://www.google.com/recaptcha/admin) site key and secret. Allow `localhost` for the local test. The old public site key alone is insufficient because the Node server now verifies submissions itself.
4. Run `npm run mail:check`. A successful check confirms the SMTP connection, encryption and login. It checks only the presence of the reCAPTCHA keys. It sends no mail. For an authentication error, check the login, app password and whether your provider permits password-based SMTP.
5. Run `npm run dev` and open [the form](http://localhost:3000/#contact). Focus a field to load verification. Complete the form and confirm that the message arrives in `CONTACT_TO`. Restart after editing `.env`. To test visitor reports, stop the development server, set `ENABLE_VISITOR_TRACKING=true`, then run `npm run build` and `npm start`.

## Troubleshooting SMTP login

An `EAUTH 535` response means the server rejected the login. In the project's Node `.env` file, an unquoted `#` starts a comment. For example, `SMTP_PASS='example#only'` preserves the entire sample password. Use straight double quotes instead if the password contains a single quote and no double quotes. Keep the password private.

Run `npm run mail:config` for an offline check. It reports missing settings, duplicate SMTP entries, some quoting issues and differences between the file and the running environment. An exported shell variable takes precedence over the file. Then run `npm run mail:check` to verify the login. Use the contact form to test reCAPTCHA and delivery.

## Portainer settings

In **Stacks → portfolio stack → Editor → Environment variables**, use the same names as the [environment template](../.env.example). Paste the values into the individual fields or use **Load variables from .env file**. Keep secrets out of Git and the Compose editor. Use keys registered for `ws.wsapz.com` in production and set `ENABLE_VISITOR_TRACKING=true` to receive visitor emails. Keep `DEBUG_VISITOR_TRACKING=false`.

When entering `SMTP_PASS` in a Portainer value field, paste the password itself, without the wrapping quotes used in the Node file. After the reviewed image is available, update the stack to recreate the container with the new settings. From its console, `node server/server.mjs --check-mail` runs the same login check. A container restart alone keeps its old environment. The browser receives only the public site key and two boolean flags from `/config.js`.

| Setting | Purpose |
| --- | --- |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` | Outgoing mail host, login and password or app password |
| `SMTP_PORT`, `SMTP_SECURE` | Default 465 with implicit TLS. For STARTTLS use 587 and false. The transport requires encryption. |
| `NOTIFY_FROM` | Provider-authorised sender for both kinds of email. Defaults to the login address. |
| `NOTIFY_TO` | Visitor inbox. Defaults to the login address. |
| `CONTACT_TO` | Enquiry inbox. Defaults to the visitor inbox. |
| `RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` | Public and private keys from the same Google reCAPTCHA v2 checkbox registration. Allow the intended domain in Google’s console. Use a development key pair for localhost. |
| `ENABLE_VISITOR_TRACKING` | Set true to enable [visitor reports](visitor-notifications.md). Default false. |
| `NOTIFY_PER_IP_PER_HOUR`, `NOTIFY_DAILY_LIMIT` | Visitor email attempt limits. Defaults 4 and 250. |
| `DEBUG_VISITOR_TRACKING` | Browser decision logging. Default false. |

Keep SMTP and Google’s verification endpoint reachable from the container. Restrict direct access to port 3000 to the trusted proxy. Forward `ws.wsapz.com` over HTTPS to the container, including `/api/*` and `/config.js`. Have NGINX overwrite `X-Real-IP` with the actual client address. The server falls back to the last forwarded address or the socket address. Avoid caching the HTML and runtime config.

## Smoke checks

1. Confirm `GET /healthz` returns `ok`. Check the startup log for configured SMTP, contact and visitor flags. These report configuration presence. They do not validate credentials.
2. Fill in the name, email and message fields, complete reCAPTCHA and send a test to a mailbox you control. Confirm Reply addresses the visitor. The server fixes the sender, subject and recipient. It limits contact attempts to ten per IP per hour independently of visitor limits.
3. For `POST /api/contact`, expect 204 after SMTP accepts the message. Check 400 for invalid fields, 403 for invalid verification, 429 for throttling, 503 for missing settings or unavailable verification and 502 for SMTP failure. Without the required settings the form remains visible, explains the outage and disables submission.
4. From a separate browser with reports enabled, open a project and leave the tab. Check the report and revisit within 24 hours to check suppression. Use `?owner=on` on your regular browser.
5. After approval and merge, pull the published image in Portainer and redeploy with the updated variables. Retain the previous image and its settings for rollback.
