import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const migrationUrl = new URL("../../supabase/migrations/20260909045144_circle_relative_loves_and_multiple_ownership.sql", import.meta.url);
const sql = await readFile(migrationUrl, "utf8");

test("Circle ownership remains one-to-many", () => {
  assert.match(sql, /One profile may create and own any number of Circles/);
  assert.doesNotMatch(sql, /unique\s*\(\s*owner_id\s*\)/i);
});

test("feed loves are unique-user and viewer-Circle relative", () => {
  assert.match(sql, /count\(distinct l\.user_id\)::int love_count/i);
  assert.match(sql, /viewer_circles vc on vc\.group_id=scs\.group_id/i);
  assert.match(sql, /liker_membership\.user_id=l\.user_id/i);
  assert.match(sql, /join visible v on v\.id=l\.session_id/i);
});

test("liker details use the same current-membership intersection", () => {
  const detailFunction = sql.slice(sql.indexOf("create or replace function public.get_session_likers"), sql.indexOf("create or replace function public.get_activity_feed"));
  assert.match(detailFunction, /viewer_membership\.user_id=u/i);
  assert.match(detailFunction, /liker_membership\.user_id=l\.user_id/i);
  assert.match(detailFunction, /scs\.session_id=p_session_id/i);
});
