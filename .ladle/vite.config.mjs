// Ladle ships its own Vite + React plugin; keep this config plugin-free.
// publicDir is off so `npm run catalog:embed` (outDir public/catalog) never copies public/ into itself.
export default { publicDir: false };
