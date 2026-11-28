import assert from "node:assert/strict";
import { test } from "node:test";
import { createToken, hashPassword, readToken, verifyPassword } from "./crypto.ts";
import { applyChange, getDailyHealth, getMargin, getPeriod, getStreak, isValidChange, parseAmount, parseEntry } from "./record.ts";

test("nominal", () => {
  assert.equal(parseAmount("350 ribu"), 350_000);
  assert.equal(parseAmount("1,5 juta"), 1_500_000);
  assert.equal(parseAmount("Rp1.500.000"), 1_500_000);
  assert.equal(parseAmount("20k"), 20_000);
  assert.equal(parseAmount("abc"), null);
});

test("kalimat", () => {
  assert.deepEqual(parseEntry("tadi dapet 350 ribu, belanja telur 80 ribu"), { income: 350_000, spending: 80_000, debt: 0 });
  assert.deepEqual(
    parseEntry("hari ini jualan 1 juta, beli bahan 250 ribu dan bayar listrik 200 ribu"),
    { income: 1_000_000, spending: 450_000, debt: 0 },
  );
  assert.deepEqual(
    parseEntry("pendapatan 500 ribu, bayar hutang 100 ribu"),
    { income: 500_000, spending: 0, debt: -100_000 },
  );
  assert.deepEqual(parseEntry("utang 300 ribu, bayar utang 100 ribu"), { income: 0, spending: 0, debt: 200_000 });
  assert.deepEqual(parseEntry("ada yang bayar utang 100 ribu"), { income: 0, spending: 0, debt: -100_000 });
  for (const phrase of ["melunasi utang", "menyelesaikan utang", "menutup tagihan", "menyicil utang"]) {
    assert.deepEqual(parseEntry(`${phrase} 50 ribu`), { income: 0, spending: 0, debt: -50_000 });
  }
  assert.deepEqual(parseEntry("melunasi 50 ribu"), { income: 0, spending: 0, debt: -50_000 });
  assert.deepEqual(parseEntry("bayar listrik 50 ribu"), { income: 0, spending: 50_000, debt: 0 });
  assert.ok("error" in parseEntry("350 ribu"));
  assert.ok("error" in parseEntry("belanja telur"));
});

test("kesehatan dan streak", () => {
  assert.equal(getDailyHealth(100, 60).label, "Sehat");
  assert.equal(getDailyHealth(100, 80).label, "Perlu perhatian");
  assert.equal(getDailyHealth(100, 40, 30).label, "Perlu perhatian");
  assert.equal(getDailyHealth(100, 60, 25).label, "Bahaya");
  assert.equal(getDailyHealth(0, 1).label, "Bahaya");
  const r = { income: 1, spending: 0, debt: 0, closed: false };
  assert.equal(getStreak({ "2026-02-28": r, "2026-03-01": r }, "2026-03-02"), 2);
  const debtRecord = { income: 0, spending: 0, debt: 100, closed: false };
  assert.equal(getStreak({ "2026-03-01": debtRecord }, "2026-03-02"), 1);
});

test("validasi input server", () => {
  assert.ok(isValidChange({ type: "add", income: 1, spending: 0, debt: 0 }));
  assert.ok(isValidChange({ type: "add", income: 0, spending: 0, debt: 100 }));
  assert.ok(isValidChange({ type: "add", income: 0, spending: 0, debt: -100 }));
  assert.ok(isValidChange({ type: "reopen" }));
  assert.ok(!isValidChange({ type: "add", income: -1, spending: 5, debt: 0 }));
  assert.ok(!isValidChange({ type: "add", income: 0, spending: 0, debt: 0 }));
  assert.ok(!isValidChange({ type: "add", income: "5", spending: 0, debt: 0 }));
  assert.ok(!isValidChange(null));
  assert.equal(applyChange({ income: 0, spending: 0, debt: 300, closed: false }, { type: "add", income: 0, spending: 0, debt: -100 }).debt, 200);
  assert.equal(applyChange({ income: 100, spending: 20, debt: 0, closed: true }, { type: "reopen" }).closed, false);
});

test("password dan sesi", () => {
  const hash = hashPassword("rahasia123");
  assert.ok(verifyPassword("rahasia123", hash));
  assert.ok(!verifyPassword("salah", hash));
  const secret = "x".repeat(32);
  const token = createToken("user1", Date.now() + 1000, secret);
  assert.equal(readToken(token, secret), "user1");
  assert.equal(readToken(token.replace("user1", "user2"), secret), null);
  assert.equal(readToken(createToken("user1", Date.now() - 1, secret), secret), null);
});

test("periode dan margin", () => {
  const day = (income, spending) => ({ income, spending, debt: 0, closed: false });
  const records = { "2024-01-05": day(7, 1), "2026-03-01": day(10, 4), "2026-03-09": day(100, 40), "2026-03-10": day(200, 50) };
  const get = (id) => getPeriod(records, "2026-03-10", id);
  assert.deepEqual(get("day").total, { income: 200, spending: 50, debt: 0 });
  assert.deepEqual(get("day").previous, { income: 100, spending: 40, debt: 0 });
  assert.equal(get("week").points.length, 7);
  assert.deepEqual(get("week").previous, { income: 10, spending: 4, debt: 0 });
  assert.equal(get("month").total.income, 310);
  assert.equal(get("year").monthly, true);
  assert.equal(get("all").total.income, 317);
  assert.equal(get("all").points.length, 27);
  assert.equal(get("all").previous, null);
  assert.equal(getPeriod({}, "2026-03-10", "all").points.length, 1);
  assert.equal(getMargin({ income: 200, spending: 50 }), 75);
  assert.equal(getMargin({ income: 200, spending: 50, debt: 30 }), 60);
  assert.equal(getMargin({ income: 0, spending: 5 }), null);
});