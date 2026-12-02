# Support Hub Demo

An interactive support-operations portfolio demo. Open the workspace as a visitor and explore a synthetic team’s tickets, technical sheets, returns, schedule and operational activity. The interface is in Brazilian Portuguese.

[Leia em português](README.pt-BR.md) · [Architecture and deployment](docs/architecture.md) · [Security and publication checklist](docs/security.md)

## What you can try

- Create and edit records in the technical sheets, requests, support, returns and scheduling views.
- Review return metrics and team activity for a fictional workspace.
- Download a printable technical sheet, browse message drafts and try the simulated assistant.

## Run locally

Node.js 22 or later is required. The project has no runtime or development packages to install.

```sh
npm test
npm run dev
```

Open <http://127.0.0.1:4173> to enter as a visitor, then choose a module from the navigation. Use **Restaurar dados da demo** to return to the initial scenario. Your changes stay in the current browser tab and survive a reload. An independently opened tab starts with fresh data.

## Build

```sh
npm run build
```

The build delivers the reviewed manifest to `dist/`. The demo generates local documents and simulated AI output. It uses synthetic records, so enter fictional data while exploring it.

Deployment configuration is included for static Vercel hosting. Publication of the repository and deployment depend on approval and confirmation of rights to publish the derived code and materials.
