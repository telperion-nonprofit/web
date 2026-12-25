import { test, mock, describe, afterEach } from "node:test";
import assert from "node:assert";
import QRCode from "qrcode";
import { generateQRDataURI, generateSPDString } from "../../src/utils/qr";

const iban = "CZ9620100000002102801318";
const basic = `SPD*1.0*ACC:${iban}*CC:CZK`;

// Czech banking apps read this string from the QR code.
describe("generateSPDString", () => {
  test("needs only the IBAN", () => {
    assert.strictEqual(generateSPDString({ iban }), basic);
  });

  test("writes the amount with two decimal places", () => {
    assert.strictEqual(
      generateSPDString({ iban, amount: 1500 }),
      `${basic}*AM:1500.00`,
    );
    assert.strictEqual(
      generateSPDString({ iban, amount: 1500.5 }),
      `${basic}*AM:1500.50`,
    );
  });

  test("leaves out an amount that is not positive", () => {
    for (const amount of [0, -500, Number.NaN]) {
      assert.strictEqual(generateSPDString({ iban, amount }), basic);
    }
  });

  test("puts the amount before the message", () => {
    assert.strictEqual(
      generateSPDString({ iban, amount: 1000, message: "Dar - Telperion" }),
      `${basic}*AM:1000.00*MSG:Dar - Telperion`,
    );
  });

  test("cuts the message at 60 characters", () => {
    assert.strictEqual(
      generateSPDString({ iban, message: "a".repeat(100) }),
      `${basic}*MSG:${"a".repeat(60)}`,
    );
  });

  test("does not let the message start a new field", () => {
    // `*` separates the fields, so the message could change the account.
    assert.strictEqual(
      generateSPDString({ iban, message: "hello*ACC:CZ9999*AM:1.00" }),
      `${basic}*MSG:hello ACC:CZ9999 AM:1.00`,
    );
  });

  test("leaves out an empty message", () => {
    for (const message of ["", "***"]) {
      assert.strictEqual(generateSPDString({ iban, message }), basic);
    }
  });
});

describe("generateQRDataURI", () => {
  afterEach(() => mock.restoreAll());

  test("gives a picture", async () => {
    assert.match(
      await generateQRDataURI({ iban, amount: 100 }),
      /^data:image\/png;base64,/,
    );
  });

  test("gives an empty string and logs an error if the picture fails", async () => {
    const failure = new Error("QR");
    mock.method(QRCode, "toDataURL", async () => {
      throw failure;
    });
    const log = mock.method(console, "error", () => {});

    assert.strictEqual(await generateQRDataURI({ iban }), "");
    assert.strictEqual(log.mock.calls[0].arguments[1], failure);
  });
});
