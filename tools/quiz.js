// 대화로 문제를 풀 때 쓰는 도구. state.json은 연습장 DB의 data/users/<id>/state 내용이다.
//   node tools/quiz.js show state.json                     현재 티어와 지금 문제
//   node tools/quiz.js next state.json                     다음 문제의 종류와 단계를 난수로 정함
//   node tools/quiz.js verify problem.json                 새 문제 검사(문제 하나 또는 배열)
//   node tools/quiz.js grade state.json answer.sql         채점
//   node tools/quiz.js apply state.json <ok|no> <원인> <점수> next.json   DB에 merge할 내용 출력
const fs = require('fs'), A = fs.existsSync(__dirname + '/../app/engine.js') ? __dirname + '/../app/' : __dirname + '/../', E = require(A + 'engine.js'), K = require(A + 'rank.js'), T = require(A + 'tier.json'), C = require(A + 'curriculum.json');
const [, , op, f, ...x] = process.argv, J = p => JSON.parse(fs.readFileSync(p, 'utf8')), cl = (v, a, b) => Math.min(b, Math.max(a, v));
const TN = ['아이언', '브론즈', '실버', '골드', '플래티넘', '에메랄드', '다이아몬드'], st = K.stage;
const tier = r => { const i = st(r), L = K.lp(r); return (i < 28 ? TN[i >> 2] + ' ' + (4 - i % 4) : L >= T.challenger ? '챌린저' : L >= T.grandmaster ? '그랜드마스터' : '마스터') + ' ' + L + '점'; };
require(A + 'sql-asm.js')().then(SQL => {
  const cq = p => p && p.kind === 'concept', check = p => cq(p) ? (p.ask && p.a && Array.isArray(p.keys) && p.keys.length ? '' : '개념 문제에는 ask, a, keys가 필요합니다.') : E.verify(SQL, p);
  if (op === 'verify') { for (const p of [].concat(J(f))) console.log(p.title + ': ' + (check(p) || '통과')); return; }
  const S = J(f); if (S.v !== T.v) Object.assign(S, { cur: null, weak: {}, stat: {}, 새교육과정: true });
  const p = S.cur, l = (S.last || '').slice(-20);
  if (op === 'next') { const k = K.pick(T, C, S.r || 0, [...(S.hist || []), ...(p ? [p] : [])]); console.log(JSON.stringify(k.kind === 'concept' ? k : { ...k, t: C[k.st].t, need: C[k.st].need, hard: C[k.st].hard })); return; }
  if (op === 'show') { console.log(JSON.stringify({ tier: tier(S.r || 0), st: st(S.r || 0), 단계: C[st(S.r || 0)], 설명: p && !cq(p) && ((((S.stat || {})[p.st] || {}).k || 0) < 3 || p.st < T.basicStages) ? { learn: C[p.st].learn, ex: C[p.st].ex } : null, 새교육과정: S.새교육과정, 최근정답률: l ? Math.round([...l].filter(c => c === '1').length / l.length * 100) : null, 약점: S.weak, 최근: (S.hist || []).slice(-10), 문제: p && { st: p.st, title: p.title, ask: p.ask, kind: p.kind || 'sql' }, 테이블: p && !cq(p) && E.tablesIn(p.a + ' ' + (p.c || '')).map(t => `${t}(${E.SCHEMA[t].ko}): ` + E.SCHEMA[t].cols.map(c => c[0] + ' ' + c[2]).join(', ')) }, null, 1)); return; }
  if (op === 'grade' && cq(p)) { console.log(JSON.stringify({ 유형: '개념', 문제: p.ask, 모범답안: p.a, 핵심: p.keys, 안내: 'feedback.md의 개념 문제 판정대로 직접 판정하세요.' })); return; }
  if (op === 'grade') {
    const sql = fs.readFileSync(x[0], 'utf8').replace(/[‘’]/g, "'").replace(/[“”]/g, '"'); let r;
    const one = q => { const d = E.open(SQL, 11); try { let v = E.run(d, q); if (p.c) v = E.run(d, p.c); return { columns: v.columns, values: v.values.slice(0, 6), total: v.values.length }; } finally { d.close(); } };
    try { r = { ...E.grade(SQL, p, sql), 내결과: one(sql) }; } catch (e) { r = { ok: false, msg: E.koError(e) }; }
    console.log(JSON.stringify({ ...r, 정답결과: one(p.a), 정답쿼리: p.a })); return;
  }
  if (op === 'apply') {
    const ok = x[0] === 'ok', mv = K.move(T, S.r || 0, S.guard, ok, +x[2]), next = J(x[3]), m = check(next); if (m) { console.error('다음 문제 검사 실패: ' + m); process.exit(1); }
    const r = mv.r, q = (S.stat || {})[p.st] || { n: 0, k: 0 }, w = (S.weak || {})[p.st] || 0;
    console.log(JSON.stringify({ 이전: tier(S.r || 0), 이후: tier(r), 변화: mv.up ? '승급' : mv.down ? '강등' : mv.held ? '승급 보호로 유지' : r - (S.r || 0) + '점', 강등위기: !ok && !mv.down && !mv.guard && st(r) > 0 && K.lp(r) === 0 }));
    console.log(JSON.stringify({ r, guard: mv.guard, n: (S.n || 0) + 1, ok: (S.ok || 0) + (ok ? 1 : 0), last: ((S.last || '') + (ok ? 1 : 0)).slice(-50), stat: { [p.st]: { n: q.n + 1, k: q.k + (ok ? 1 : 0) } }, hist: [...(S.hist || []), { title: p.title, st: p.st, concept: p.concept || '', kind: p.kind || 'sql', ok, cause: ok ? 'none' : x[1] }].slice(-30), weak: { [p.st]: cl(w + (ok ? -1 : x[1] === 'typo' ? 1 : 2), 0, 8) }, cur: { kind: 'sql', keys: [], ...next }, tier: tier(r), v: T.v, q: [], u: Date.now() }));
  }
});
