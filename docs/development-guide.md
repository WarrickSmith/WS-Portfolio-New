# Development

Start with the [local setup](../README.md). The root and server each have a lockfile. Use Node 24.2 or newer.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Webpack live design preview on port 3000, direct email links, no server credentials |
| `npm run build` | Type-check and build production assets |
| `npm start` | Serve the build and email routes on port 3000, optionally reading local `.env` |
| `npm test` | Exercise both mail endpoints with mocked SMTP and verification using Node’s built-in test runner |
| `docker compose config --quiet` | Check the stack configuration without displaying settings |

Use only one server at a time on port 3000. Rebuild after editing frontend files when using the Node runtime. The Docker Compose service pulls a published image.

## Review checklist

1. Check dark first load, light theme persistence, narrow navigation and keyboard focus.
2. Switch layouts, open all cases, navigate screenshots with arrow keys and close with Escape. Check focus returns to the trigger.
3. Enable reduced motion. Check that the illustration is still until Play is pressed.
4. Confirm the direct email path without server settings. With the [mail configuration](deployment-guide.md), test validation, reCAPTCHA and submission in a development environment.
5. Check that one visitor report covers project opens and clicks, with no second notification on a quick repeat visit.
