# JORGE.DEV — Engineering Command Center

An Angular 17 portfolio with a responsive, eight-section engineering dashboard. English is the default language; the English/Español selector updates interface copy and metadata without reloading the page.

## Run locally

Use a Node.js version compatible with Angular 17 and npm. From the project root:

```sh
npm ci
npm start
```

Open the local address printed by Angular CLI. To build the production bundle or run the Angular tests:

```sh
npm run build
npm test -- --watch=false
```

The Angular test runner uses Karma and requires an available Chromium-compatible browser. For an existing WSL setup with Windows Edge, `scripts/edge-karma-launcher.sh` is an optional, environment-specific isolated launcher; it is not needed to build or serve the app. The repository also includes standalone Node regression tests:

```sh
node --test scripts/maqueta2.test.mjs scripts/command-center.test.mjs scripts/command-center-motion.test.cjs scripts/portfolio-contact.test.cjs scripts/browser-audit-safety.test.cjs scripts/browser-harness-safety.test.mjs scripts/edge-karma-process.test.mjs
```

## Portfolio behavior

The dashboard provides profile, experience, projects, education, technologies, capabilities and contact sections with desktop sidebar and mobile navigation. Personal projects feature Homelab Infrastructure first, followed by Project Shell and HabitFlow. The English/Spanish Homelab presentation describes the operational personal Dell OptiPlex 3050 (Intel Core i5-7500T, 4 cores / 4 threads, 16 GB RAM, 256 GB NVMe SSD and 1 TB HGST HDD), implemented services, hardware and energy observability, automated encrypted backups and separately labeled pending validation; its architecture diagram is conceptual, with no live connection or private endpoints. Technical Skills and Engineering Capabilities distinguish personal-project practice from professional experience. Project and skill details can be expanded. Motion respects reduced-motion preferences; content remains accessible without entrance animations.

The selected language determines which local PDF is offered from `src/assets/cv/`. Contact opens the visitor's email client through `mailto:`; there is no backend, stored submission or delivery confirmation. Project illustrations are conceptual rather than live product telemetry.

Portfolio content lives in `src/app/services/portfolio.service.ts`, translations in `src/app/i18n/`, and global styles in `src/styles.scss`. Local icon assets and their attribution files are in `src/assets/icons/`.
