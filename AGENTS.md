# Rules for people and AI agents

This is the only home of the rules for this repository, `CLAUDE.md` just points
here. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the parts work.

Nobody watches this repository day by day. Updates merge on their own once CI is
green, so a fault that CI does not see reaches the visitors.

## Work

1. **Keep the look.** A larger change of the design needs the owner's approval
   first. An update of a dependency never changes how the site looks, CI
   compares pictures of every page.
2. **Test what you add or repair.** The test must fail without your change.
3. **Do not weaken a gate to pass it.** Do not skip or delete a test, loosen a
   lint or type rule, or use `--force`. Repair the cause.
4. **Remove before you add.** Add a package only for a job that a few lines
   cannot do. Every package brings updates and security alerts: in December 2026,
   23 of the 31 open alerts came from one adapter that the site did not need.

## Content

5. **Give each fact one home.** Contacts, the account and the public profiles are
   in `src/data/organization.ts`, the programs in `src/data/programs.ts`, the
   texts in `src/i18n/`. Pages, structured data and `llms.txt` read them there.
6. **Write no text into a component.** Add a key to `src/i18n/cs.ts` and
   `src/i18n/en.ts` in the same place and render it with `t()`. The type check
   fails if a key is missing in one language. Do not load the dictionaries in a
   script for the browser.
7. **Write each page once,** in `src/views/`. The files in `src/pages/` only render
   it. A page with a translated address belongs to `routeMap` in
   `src/i18n/index.ts`.
8. **Link without a slash at the end** (`/kontakty`, `/en`). Every page has one
   address, a search engine takes the other form for a copy.
9. **Keep the name short.** Google shows the site under `WebSite.name` from
   `src/utils/structured-data.ts`. It is "Telperion", without "z.s.".

## Visitors

10. **Keep the promises of the privacy page.** The site sets no cookies and loads
    the map only after a click. A new service, embed or tracker changes both
    privacy pages, `docs/PRIVACY_COOKIE_REPORT.md` and the
    `Content-Security-Policy` in `vercel.json`.
11. **Show the page without JavaScript.** The HTML from the build is complete and
    visible at once. Do not hide it until a script runs.
12. **Send nothing for the visitor.** The visitor sends the form and pays the
    donation, also when an AI agent fills them in.

## Before you finish

```bash
npm run format && npm run lint && npm run typecheck && npm run test:unit
npm run build && npm run check:site
npm run test:e2e -- --project=chromium --project="Mobile Chrome"
```

After a change of a page, look at a screenshot of it on a computer and on a
phone, in both languages. After a cleanup that nobody should see, run
`npm run test:look`, the top of `tests/look.spec.ts` says how.
