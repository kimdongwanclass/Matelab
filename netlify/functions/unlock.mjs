/* 과목 잠금 풀기 — 비밀번호가 맞을 때만 잠긴 파일(locked/)을 내려 준다.
   비밀번호는 Netlify 환경변수에 둔다 (예: LAB_PW_MATH, 범위에 Functions 포함). 저장소에는 적지 않는다.
   환경변수가 아직 없으면 예전 비밀번호(해시)로 확인한다 — 환경변수를 넣는 순간 새 비밀번호만 통한다. */
import { readFile } from "node:fs/promises";
import { createHash, timingSafeEqual } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SUBJECTS = {
  math: {
    env: "LAB_PW_MATH",
    oldHash: "ccc08606b63826845cf339dec43c044151e3878d0854bc6ae497186b46e0cc76",
    files: ["locked/math/math-labs.js", "locked/math/math-labs2.js", "locked/math/math-notes.js"],
  },
};

const sha = (s) => createHash("sha256").update(s, "utf8").digest();
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

async function readLocked(rel) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const roots = [process.cwd(), path.resolve(here, "../.."), here, path.resolve(here, "..")];
  for (const r of roots) {
    try { return await readFile(path.join(r, rel), "utf8"); } catch (e) { /* 다음 위치 */ }
  }
  throw new Error("locked file not found: " + rel);
}

export default async (req) => {
  let body;
  try { body = await req.json(); } catch (e) { return json(400, { ok: false }); }
  const sub = SUBJECTS[body && body.s];
  const pw = body && typeof body.pw === "string" ? body.pw.trim() : "";
  if (!sub || !pw || pw.length > 64) return json(400, { ok: false });

  const want = Netlify.env.get(sub.env);
  const ok = want
    ? same(sha(pw), sha(want.trim()))
    : same(sha("MATELAB:" + pw), Buffer.from(sub.oldHash, "hex"));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 500));          /* 마구 넣어 보기를 늦춘다 */
    return json(401, { ok: false });
  }
  try {
    const parts = await Promise.all(sub.files.map(readLocked));
    return new Response(parts.join("\n;\n"), { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store" } });
  } catch (e) {
    console.error(e);
    return json(500, { ok: false });
  }
};

export const config = {
  path: "/api/unlock",
  method: "POST",
  /* 같은 곳에서 1분에 15번까지만 — 비밀번호를 기계로 맞혀 보는 것을 막는다 */
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
