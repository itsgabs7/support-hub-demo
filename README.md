# Support Hub Demo

**[Try the live demo](https://support-hub-demo.vercel.app)** · Opens in your browser as a guest, with no sign-in required.

An interactive portfolio project that shows how a support team can organize requests, track returns, and turn product information into shareable technical sheets. The interface is in Brazilian Portuguese and all example records are fictional.

[Leia em português](README.pt-BR.md) · [Architecture](docs/architecture.md) · [Validation](docs/validation.md)

![Returns dashboard in the dark theme, with fictional metrics and recent cases](docs/screenshots/desktop.png)

## What this project demonstrates

- **Clearer triage.** A returns dashboard brings status counts, trends and recent records into one view. Visitors can filter and update cases, then see the dashboard reflect their changes.
- **Consistent documentation.** A live preview helps visitors review product details before downloading a printable technical sheet.
- **Safe hands-on evaluation.** Visitors can create, edit, and delete sample records. Changes persist on reload in the same tab, and each independently opened tab starts with its own data.
- **Low-maintenance delivery.** The demo builds to four static files and has zero runtime dependencies. It runs without a backend, database, or service credentials.

The dashboard uses fictional figures. The project demonstrates workflows and technical decisions. It makes no claim about production outcomes.

## Try the workflow

1. Open **Devoluções** and create a fictional case. Change its status and check the dashboard.
2. Open **Gerador de fichas**, enter a fictional product, and download its technical sheet.
3. Try the simulated assistant, then select **Restaurar dados da demo** to reset your tab.

[Technical sheet on desktop](docs/screenshots/technical-sheet.png) · [Mobile view](docs/screenshots/mobile.png)

## Run locally

With Node.js 22 or later:

```sh
npm test
npm run dev
```

Open <http://127.0.0.1:4173>. Run `npm run build` to generate the deployable output in `dist/`.

[Security and data isolation](docs/security.md) · [Vercel configuration](vercel.json)
