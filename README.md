# Telperion, z.s.

anna.zezulka@proton.me

[![Built with Astro](https://astro.badg.es/v2/built-with-astro/tiny.svg)](https://astro.build)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat&logo=playwright&logoColor=white)](https://playwright.dev/)

Welcome to the web repository for **Telperion, z.s.** We inform about the environment and teach sustainable living to the young generation. Young people teach about climate through educational programs for schools and the public.

## 📚 Documentation

- [Architecture](docs/ARCHITECTURE.md): how the site and its automation work
- [Design manual](docs/DESIGN_MANUAL.md): colours, fonts and the glass effect
- [Rules for people and AI agents](AGENTS.md): read them before you change something

## 🚀 Local development

You need Node.js 24 (see `.nvmrc`).

```bash
npm install
npm run dev
```

The site is then at `http://localhost:4321`.

## ✍️ Common changes

| What                              | Where                                                                            |
| --------------------------------- | -------------------------------------------------------------------------------- |
| Text on a page                    | `src/i18n/cs.ts` and `src/i18n/en.ts`                                            |
| Address, account, social networks | `src/data/organization.ts`                                                       |
| Programs in the contact form      | `src/data/programs.ts`                                                           |
| Team                              | `src/data/team.ts`                                                               |
| Privacy policy                    | `src/pages/ochrana-osobnich-udaju.astro` and `src/pages/en/privacy-policy.astro` |

**New article:** add a Markdown file to `src/content/clanky/`. The name of the file becomes its address.

```markdown
---
title: "Voda a sucho"
description: "One or two sentences for the list of articles and for Google."
pubDate: 2026-12-25
lang: "cs"
---
```

The English version is another file with `lang: "en"` and `translationOf: "voda-a-sucho"`, the name of the Czech file without `.md`. The list of articles, the language menu, the sitemap and `llms.txt` then update themselves.

## 🧪 Checks

```bash
npm run test:unit
npm run build && npm run check:site
npx playwright install && npm run test:e2e
```

CI runs all of them on every pull request.

---

_Developed for a sustainable future._
