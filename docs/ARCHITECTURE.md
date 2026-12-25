# Architecture

How the site works and why. The rules for changes are in
[AGENTS.md](../AGENTS.md).

## Site

[Astro](https://astro.build) builds every page to a static file and
[Tailwind CSS v4](https://tailwindcss.com) styles it. There is no server code and
no UI framework: Vercel serves `dist/` with the headers and redirects from
`vercel.json`. Do not add the Vercel adapter for that, it is only for pages that
a server renders.

| Path              | What is there                                               |
| ----------------- | ----------------------------------------------------------- |
| `src/pages/`      | Addresses. The Czech ones here, the English ones in `en/`   |
| `src/views/`      | The pages themselves, once for both languages               |
| `src/components/` | Parts of the pages                                          |
| `src/content/`    | Articles in Markdown                                        |
| `src/data/`       | Facts about the association and its programs                |
| `src/i18n/`       | Texts and the addresses of the pages in both languages      |
| `src/scripts/`    | Code for the browser that more than one component uses      |
| `src/utils/`      | Code for the build: articles, structured data, Markdown, QR |
| `scripts/`        | `check-site.mjs`, the check of the finished pages           |

### Dialogs

The contact form, the donation window and the enlarged photo are native
`<dialog>` elements. The browser keeps the focus inside and gives it back, closes
them with Escape and blocks the page behind. `src/scripts/dialog.ts` adds the fade
and the click beside the window. Any script opens them with an event:
`open-contact-modal` or `open-donation-modal`. Values in `detail` fill them in.

## Languages

A small module without dependencies in `src/i18n/`. The build resolves
everything, so no dictionary reaches the browser.

- **Addresses:** Czech has no prefix, English is under `/en`. `routeMap` in
  `src/i18n/index.ts` lists the pages whose address is translated, such as
  `/kontakty` and `/en/contacts`.
- **Texts:** `cs.ts` defines the keys and `en.ts` has the type of `cs.ts`, so
  `npm run typecheck` fails on a missing or misspelt key.
- **Pages:** a component calls `useTranslations(getLangFromUrl(Astro.url))` and
  gets `t()`.
- **Articles:** each language has its own file and its own address. The English
  file names the Czech one in `translationOf`, and the language menu leads from
  one to the other. An unknown name stops the build.

## Search engines and AI agents

- **One address for each page.** The canonical link, the language links, the
  sitemap and all links on the site leave out the slash at the end. `vercel.json`
  redirects the other form.
- **Name of the site.** Google takes it from `WebSite.name` in the
  [structured data](https://developers.google.com/search/docs/appearance/site-names)
  of the home page (`src/utils/structured-data.ts`).
- **[`/llms.txt`](https://llmstxt.org)** and `/en/llms.txt` give AI agents an
  overview of the site. Every article also has a copy in Markdown (its address
  with `.md`). `src/utils/markdown.ts` makes them from the same texts and data as
  the pages. `vercel.json` keeps these copies out of search results.
- **[WebMCP](https://developer.chrome.com/docs/ai/webmcp)** in
  `src/scripts/webmcp.ts` gives tools to an AI agent in the visitor's browser: to
  read the site, open the contact form with values and show the donation window.
  It is an experiment of browsers. The others do not download the script.

`npm run check:site` checks all of this on every page of a build.

## Tests

| Command              | What it runs                                                     |
| -------------------- | ---------------------------------------------------------------- |
| `npm run test:unit`  | `tests/unit/*.test.ts`, code without a browser, with `node:test` |
| `npm run check:site` | `scripts/check-site.mjs` over every page in `dist/`              |
| `npm run test:e2e`   | `tests/*.spec.ts`, the site in five browsers, with Playwright    |
| `npm run test:look`  | `tests/look.spec.ts`, every page looks as before the change      |

Playwright builds the site and serves it with the headers from `vercel.json`.
The tests see what a visitor gets, including a script that the
`Content-Security-Policy` blocks.

## Automation

Everything below runs in GitHub Actions without a person.

1. **`ci.yml`** checks each pull request: format, lint, types, unit tests, build,
   `check:site`, new dependencies with a known vulnerability, and the browsers.
   An update from Dependabot must also leave the look of every page as it is.
   The last job, **`CI`**, passes only if all the others did.
2. **`dependabot.yml`** opens pull requests with updates every Monday, and with
   security updates at once. A weekly update must be a week old.
3. **`dependabot-auto-merge.yml`** queues each of them for a merge. GitHub merges
   when `CI` passes, major versions included.
4. **`claude-fix-dependabot.yml`** calls Claude when `CI` fails on an npm update.
   Claude adapts the code and pushes once. If that is not possible, it writes a
   comment and the pull request waits for a person.
5. **`weekly-check.yml`** runs all of CI on `main` every Wednesday and looks for
   what got stuck: updates, security alerts, a deployment. It keeps one issue
   about it and closes the issue when everything works.
6. **`typescript-7-readiness.yml`** opens an issue once the tools accept
   TypeScript 7, which `dependabot.yml` holds back until then.

Vercel deploys `main` and a preview of each pull request on its own.

### What it needs from the settings

- **Settings → General → Allow auto-merge.**
- A ruleset on `main` that requires the check **`CI`**. Without a required check
  there is nothing for auto-merge to wait for.
- The [Claude GitHub App](https://github.com/apps/claude) on the repository. Its
  push starts CI, a push with the token of a workflow would not.
- The secret `CLAUDE_CODE_OAUTH_TOKEN` for Actions. `claude setup-token` makes it,
  and it is valid for a year.

### What a person still does

- Merges a new major version of a GitHub Action. The token of a workflow may not
  change workflow files.
- Renews `CLAUDE_CODE_OAUTH_TOKEN` once a year.
- Solves what the issue of the weekly check says.
