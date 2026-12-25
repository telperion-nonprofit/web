import { test, expect, type Page } from "@playwright/test";

const open = (page: Page, name: "contact" | "donation", detail?: object) =>
  page.evaluate(
    ([name, detail]) => {
      document.dispatchEvent(new CustomEvent(`open-${name}-modal`, { detail }));
    },
    [name, detail] as const,
  );

for (const { name, title } of [
  { name: "contact", title: "Napište nám" },
  { name: "donation", title: "Podpořte nás" },
] as const) {
  test.describe(`The ${name} dialog`, () => {
    test("takes the focus, blocks the page and closes with Escape", async ({
      page,
    }) => {
      await page.goto("/");
      const dialog = page.getByRole("dialog", { name: title });
      await expect(dialog).toBeHidden();

      const opener = page.getByRole("link", { name: "Programy pro školy" });
      await opener.focus();
      await open(page, name);

      await expect(dialog).toBeVisible();
      await expect(
        dialog.getByRole("button", { name: "Zavřít" }),
      ).toBeFocused();
      await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

      await page.keyboard.press("Escape");

      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
      await expect(page.locator("body")).toHaveCSS("overflow", "visible");
    });

    test("closes with its buttons and with a click beside it", async ({
      page,
    }) => {
      await page.goto("/");
      const dialog = page.getByRole("dialog", { name: title });

      for (const close of [
        () => dialog.getByRole("button", { name: "Zavřít" }).click(),
        () => dialog.getByRole("button", { name: "Zrušit" }).click(),
        () => page.mouse.click(5, 5),
      ]) {
        await open(page, name);
        await expect(dialog).toBeVisible();
        await close();
        await expect(dialog).toBeHidden();
      }
    });
  });
}

test.describe("The contact form", () => {
  test("sends what the visitor wrote", async ({ page }) => {
    // The test must not send a real message.
    await page.route("https://formspree.io/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Thank you" }),
    );
    await page.goto("/");
    await page.getByRole("button", { name: "Poptat program" }).click();

    const form = page.getByRole("dialog", { name: "Napište nám" });
    await form.getByLabel("Vaše jméno nebo název školy").fill("ZŠ Únětice");
    await form.getByLabel("E-mailová adresa").fill("skola@example.com");
    await form.getByLabel("Program").selectOption("Klima dny");
    await form.getByLabel("Vaše zpráva").fill("Dobrý den");

    const request = page.waitForRequest("https://formspree.io/**");
    await form.getByRole("button", { name: "Odeslat zprávu" }).click();

    const sent = new URLSearchParams((await request).postData() ?? "");
    expect(Object.fromEntries(sent)).toEqual({
      language: "cs",
      name: "ZŠ Únětice",
      email: "skola@example.com",
      phone: "",
      program: "klima-dny",
      message: "Dobrý den",
    });
  });

  test("does not send an empty form", async ({ page }) => {
    let sent = false;
    await page.route("https://formspree.io/**", (route) => {
      sent = true;
      return route.abort();
    });
    await page.goto("/");
    await open(page, "contact");

    const form = page.getByRole("dialog", { name: "Napište nám" });
    await form.getByRole("button", { name: "Odeslat zprávu" }).click();

    await expect(form.getByLabel("Vaše jméno nebo název školy")).toBeFocused();
    expect(sent).toBe(false);
  });

  test("goes from field to field with Tab", async ({ page }) => {
    await page.goto("/");
    await open(page, "contact");

    const form = page.getByRole("dialog", { name: "Napište nám" });
    await form.getByLabel("Vaše jméno nebo název školy").focus();
    await page.keyboard.press("Tab");

    await expect(form.getByLabel("E-mailová adresa")).toBeFocused();
  });

  test("tells us the language of the page", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("input[name=language]")).toHaveValue("en");
  });
});

test.describe("The donation window", () => {
  test("shows the account and a QR code for the chosen amount", async ({
    page,
  }) => {
    await page.goto("/");
    await open(page, "donation");

    const dialog = page.getByRole("dialog", { name: "Podpořte nás" });
    const qrCode = dialog.getByRole("img", { name: "QR Platba" });
    await expect(dialog.getByText("2102801318/2010")).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Zobrazit transparentní účet" }),
    ).toHaveAttribute("href", "https://ib.fio.cz/ib/transparent?a=2102801318");
    await expect(qrCode).toHaveAttribute("src", /^data:image\/png;base64,/);

    const withoutAmount = (await qrCode.getAttribute("src"))!;
    await dialog.getByRole("button", { name: "200 Kč" }).click();
    await expect(qrCode).not.toHaveAttribute("src", withoutAmount);
  });

  test("draws the QR code once for an amount typed quickly", async ({
    page,
  }) => {
    await page.goto("/");
    await open(page, "donation");

    const dialog = page.getByRole("dialog", { name: "Podpořte nás" });
    const qrCode = dialog.getByRole("img", { name: "QR Platba" });
    await expect(qrCode).toHaveAttribute("src", /^data:/);
    await dialog.getByRole("button", { name: "Jiné" }).click();

    const codes = await qrCode.evaluateHandle((image) => {
      const drawn: string[] = [];
      new MutationObserver(() =>
        drawn.push((image as HTMLImageElement).src),
      ).observe(image, { attributeFilter: ["src"] });
      return drawn;
    });
    const before = (await qrCode.getAttribute("src"))!;
    await dialog.getByRole("spinbutton").pressSequentially("12345");
    await expect(qrCode).not.toHaveAttribute("src", before);
    await page.waitForTimeout(500);

    const drawn = await codes.jsonValue();
    expect(drawn.filter((code) => code !== before)).toHaveLength(1);
  });

  test("copies the account number", async ({ page }) => {
    // Each browser guards the real clipboard in its own way.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text: string) => {
            document.documentElement.dataset.copied = text;
          },
        },
      });
    });
    await page.goto("/");
    await open(page, "donation");
    await page.getByRole("button", { name: "Zkopírovat číslo účtu" }).click();

    await expect(page.getByText("Zkopírováno!")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute(
      "data-copied",
      "2102801318/2010",
    );
  });
});
