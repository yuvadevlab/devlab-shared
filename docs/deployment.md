# DevLab Shared — Release, Publishing & Showcase Deployment

**Maintainer:** Yuva DevLab ([yuva.devlab@gmail.com](mailto:yuva.devlab@gmail.com))  
**Related:** [`../README.md`](../README.md) · [`architecture.md`](architecture.md)

---

## 1. Package Publishing (Changesets + PyPI)

- **npm Packages (`@yuva-devlab/*`):** Never bump `package.json` versions manually in feature PRs. Create a changeset (`pnpm changeset`) and let the release workflow on `main` version and publish to npm.
- **Python Auth SDK (`devlab-auth` / `packages/auth-py`):** Managed in lockstep via Changesets (`"@yuva-devlab/auth-py"`) and published to PyPI (`uv build` + twine/trusted publisher).
- **Ignored Showcase Apps:** `@yuva-devlab/ui-docs` and `@yuva-devlab/ui-storybook` are listed in `.changeset/config.json` `ignore` and deployed to Vercel instead of npm.

---

## 2. Live Showcase Deployments (Vercel)

| App                                    | Local Port | Dev (`dev` branch)                             | Production (`main` branch)                 |
| -------------------------------------- | ---------- | ---------------------------------------------- | ------------------------------------------ |
| **UI Docs (`apps/ui-docs`)**           | `:3030`    | https://ui-docs-dev-yuvadevlab.vercel.app      | https://ui-docs-yuvadevlab.vercel.app      |
| **UI Storybook (`apps/ui-storybook`)** | `:6005`    | https://ui-storybook-dev-yuvadevlab.vercel.app | https://ui-storybook-yuvadevlab.vercel.app |

### UI Docs Environment Variables

| Variable                         | `Preview` (`dev` branch)                                       | `Production` (`main` branch)                               |
| -------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | `https://ui-docs-dev-yuvadevlab.vercel.app`                    | `https://ui-docs-yuvadevlab.vercel.app`                    |
| `NEXT_PUBLIC_STORYBOOK_URL`      | `https://ui-storybook-dev-yuvadevlab.vercel.app`               | `https://ui-storybook-yuvadevlab.vercel.app`               |
| `NEXT_PUBLIC_STUDIO_GATEWAY_URL` | `https://devlab-ai-studio-gateway-dev-3vk6wlo5vq-as.a.run.app` | `https://devlab-ai-studio-gateway-3vk6wlo5vq-as.a.run.app` |
