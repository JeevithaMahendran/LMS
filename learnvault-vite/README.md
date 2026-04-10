# LearnVault LMS — Vite Edition

Professional Learning Management System built with React + Vite.

## Getting Started

```bash
npm install
npm run dev
```

App runs at **http://localhost:3000**

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (hot reload) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |

## CRA → Vite Migration Changes

| What changed | CRA | Vite |
|---|---|---|
| Entry point | `src/index.js` | `src/main.jsx` |
| HTML template | `public/index.html` | `index.html` (root) |
| Script tag | auto-injected | `<script type="module" src="/src/main.jsx">` |
| Config | none / react-scripts | `vite.config.js` |
| Dev dependency | `react-scripts` | `vite` + `@vitejs/plugin-react` |
| Dev command | `npm start` | `npm run dev` |
