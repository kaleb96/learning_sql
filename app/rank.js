/* 승급·강등 규칙. 연습장 화면과 tools/quiz.js가 함께 쓴다. r = 단계 × 100 + 점수(0~99), 마스터는 점수 상한이 없다 */
(function (root) {
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), M = 28;
const stage = r => clamp(Math.floor((r || 0) / 100), 0, M), lp = r => Math.round((r || 0) - stage(r) * 100);
// 한 문제의 결과를 반영한다. 승급은 한 번에 한 단계, 강등은 0점에서 또 틀렸을 때만, 승급 직후에는 보호 기간이 있다
function move(T, r, guard, ok, d) {
  const k = ok ? T.correct : T.wrong, v = Number.isFinite(d) ? clamp(Math.round(d), k.min, k.max) : k.default, i = stage(r), p = lp(r); guard = guard || 0;
  if (ok) { if (i < M && p + v >= 100) return { r: (i + 1) * 100 + (p + v - 100), guard: T.guard, up: 1 }; return { r: i * 100 + p + v, guard: Math.max(0, guard - 1) }; }
  if (p > 0) return { r: i * 100 + Math.max(0, p + v), guard: Math.max(0, guard - 1) };
  if (guard > 0) return { r: i * 100, guard: guard - 1, held: 1 };
  return i === 0 ? { r: 0, guard: 0 } : { r: (i - 1) * 100 + T.demoteTo, guard: 0, down: 1 };
}
// 다음 문제의 종류를 난수로 정한다. conceptRate 확률로 개념 문제, 세 번 연속은 나오지 않는다.
// 주제는 현재 단계에서 70%, 이미 지난 단계에서 30%로 고르고 최근에 낸 주제는 피한다
function pick(T, C, r, recent, rnd = Math.random) {
  const k = recent || [], g = stage(r), two = k.slice(-2).length === 2 && k.slice(-2).every(x => x.kind === 'concept');
  if (two || rnd() >= T.conceptRate) return { kind: 'sql', st: g };
  const st = g > 0 && rnd() < .3 ? Math.floor(rnd() * g) : g, used = new Set(k.map(x => x.concept)), L = C[st].know.filter(x => !used.has(x)), P = L.length ? L : C[st].know;
  return { kind: 'concept', st, know: P[Math.floor(rnd() * P.length)] };
}
const api = { M, stage, lp, move, pick }; if (typeof module !== 'undefined') module.exports = api; else root.Rank = api;
})(this);
