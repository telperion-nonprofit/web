import { test, expect, type Page } from "@playwright/test";

declare global {
  interface Window {
    agentTools: Record<string, { execute: (input: object) => Promise<string> }>;
  }
}

test.describe("Text for AI agents", () => {
  for (const { path, heading } of [
    { path: "/llms.txt", heading: "## Programy" },
    { path: "/en/llms.txt", heading: "## Workshops" },
  ]) {
    test(`${path} gives an overview of the site`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/plain");

      const text = await response.text();
      expect(text).toMatch(/^# Telperion\n\n> /);
      expect(text).toContain(heading);
      expect(text).toContain("info@telperion.cz");
    });
  }

  test("an article offers its text as Markdown", async ({ page, request }) => {
    await page.goto("/clanky/voda-a-sucho");
    await expect(
      page.locator('link[rel="alternate"][type="text/markdown"]'),
    ).toHaveAttribute(
      "href",
      "https://www.telperion.cz/clanky/voda-a-sucho.md",
    );

    const text = await (await request.get("/clanky/voda-a-sucho.md")).text();
    expect(text).toMatch(/^# Voda a sucho\n\n> /);
    expect(text).toContain("## Zadržování vody v krajině");
  });
});

// No test browser has WebMCP yet, so this stands in for it. The first name of
// the interface is what Chrome has, the second is what the specification has.
for (const name of ["modelContext", "toolManager"] as const) {
  test.describe(`Tools for an agent in the browser (${name})`, () => {
    const visit = async (page: Page, path: string) => {
      await page.addInitScript((name) => {
        window.agentTools = {};
        Object.defineProperty(
          name === "toolManager" ? window : document,
          name,
          {
            value: {
              registerTool: async (tool: { name: string; execute: never }) => {
                window.agentTools[tool.name] = tool;
              },
            },
          },
        );
      }, name);
      await page.goto(path);
      await expect
        .poll(() => page.evaluate(() => Object.keys(window.agentTools)))
        .toEqual([
          "get_overview",
          "read_article",
          "open_contact_form",
          "open_donation",
        ]);
    };
    const call = (page: Page, tool: string, input: object = {}) =>
      page.evaluate(([tool, input]) => window.agentTools[tool].execute(input), [
        tool,
        input,
      ] as const);

    test("read the site", async ({ page }) => {
      await visit(page, "/en");

      expect(await call(page, "get_overview")).toContain("## Workshops");
      expect(
        await call(page, "read_article", {
          url: "https://www.telperion.cz/en/articles/water-and-dryness",
        }),
      ).toContain("# Water and drought");
      expect(await call(page, "read_article", { url: "/nic" })).toBe(
        "There is nothing at /nic.md.",
      );
    });

    test("fill in the contact form and leave the sending to the visitor", async ({
      page,
    }) => {
      let sent = false;
      await page.route("https://formspree.io/**", (route) => {
        sent = true;
        return route.abort();
      });
      await visit(page, "/");
      await call(page, "open_contact_form", {
        name: "ZŠ Únětice",
        program: "klima-dny",
      });

      const form = page.getByRole("dialog", { name: "Napište nám" });
      await expect(form.getByLabel("Vaše jméno nebo název školy")).toHaveValue(
        "ZŠ Únětice",
      );
      await expect(form.getByLabel("Program")).toHaveValue("klima-dny");
      expect(sent).toBe(false);
    });

    test("prepare a donation", async ({ page }) => {
      await visit(page, "/");
      await call(page, "open_donation", { amount: 300 });

      const dialog = page.getByRole("dialog", { name: "Podpořte nás" });
      await expect(dialog.getByRole("spinbutton")).toHaveValue("300");
      await expect(
        dialog.getByRole("img", { name: "QR Platba" }),
      ).toHaveAttribute("src", /^data:/);
    });
  });
}
