# Mojo website proposal

Extract the repository ZIP and open `index.html` in a browser. The artwork, fonts, game, and 3D hero are bundled. No build or portal server is needed to preview the site.

The interactive Revit example uses a sample floor plan. Sign-in and installer links open BIM Hive's hosted services and require an internet connection. When opened from disk, the download page skips live version checks.

## Editing the hero

The Three.js scene lives in `studio/`. With Node.js and npm installed, run the following from the repository root after changing the scene.

```sh
cd studio
npm ci
npm run build
```

Commit the updated `assets/studio.js` alongside the source changes. Browsers without WebGL show the illustrated fallback.
