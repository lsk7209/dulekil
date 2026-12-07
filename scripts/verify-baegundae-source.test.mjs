import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const page = readFileSync(new URL("../app/mountains/[slug]/page.tsx", import.meta.url), "utf8");

test("verified source block keeps schedule and eligibility claims scoped", () => {
  assert.ok(page.includes("mountain.name === '북한산'"));
  assert.ok(page.includes("id=\"baegundae-official-route\""));
  assert.ok(page.includes("백운대탐방지원센터에서 정상까지 편도 1.9km, 약 1시간 30분"));
  assert.ok(page.includes("하산하는 시간은 포함되지 않습니다"));
  assert.ok(page.includes("통제 여부는 바뀔 수"));
  assert.ok(page.includes("acsCtrDtl.do?menuNo=8000340&amp;parkId=121500"));
});
