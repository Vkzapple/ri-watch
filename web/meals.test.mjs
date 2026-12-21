import assert from "node:assert/strict";
import test from "node:test";
import { spending } from "./lib/meals.ts";

test("Published MBG totals reconcile through 30 November 2026", () => {
  const rows = spending.slice(0, 11);
  assert.equal(rows.length, 11);
  assert.equal(rows[9].total, 173210);
  assert.equal(rows[10].total, 194300);
  assert.equal(rows[10].monthly, 21090);
  const days = rows.reduce((n, r) => n + r.days, 0);
  assert.equal(days, 334);
  assert.equal((rows[10].total / days).toFixed(1), "581.7");
});
test("Daily averages use calendar days and monthly spending reconciles", () => {
  let balance = 0;
  for (const [index, row] of spending.entries()) {
    assert.equal(
      row.days,
      [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][index],
    );
    assert.equal(Math.round(row.daily * row.days), row.monthly);
    balance += row.monthly;
    assert.equal(balance, row.total);
  }
});
