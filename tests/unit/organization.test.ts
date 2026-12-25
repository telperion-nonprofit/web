import test from "node:test";
import assert from "node:assert";
import { organization } from "../../src/data/organization.ts";

const { iban, number, statementUrl } = organization.account;

// A donation goes to this account, so a typing error must not get through.
test("the IBAN has a valid checksum", () => {
  // The remainder after division by 97, with letters as numbers (A = 10).
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (char) =>
    String(char.charCodeAt(0) - 55),
  );
  assert.strictEqual(BigInt(digits) % 97n, 1n);
});

test("the IBAN, the account number and the statement are one account", () => {
  const [account, bank] = number.split("/");
  assert.strictEqual(iban.slice(4), `${bank}${account.padStart(16, "0")}`);
  assert.strictEqual(new URL(statementUrl).searchParams.get("a"), account);
});
