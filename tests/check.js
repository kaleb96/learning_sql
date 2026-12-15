// 실행: node tests/check.js  — 기본 문제 전부와 지침 파일의 형식을 검사한다
const A = '../app/', E = require(A + 'engine.js'), B = require(A + 'bank.js'), C = require(A + 'curriculum.json'), T = require(A + 'tier.json'), M = require(A + 'bank-map.json'), fs = require('fs');
require(A + 'sql-asm.js')().then(SQL => {
  let n = 0, bad = 0; const no = m => { bad++; console.log('✗', m); };
  B.forEach((s, i) => { if (!C[M[i]]) no('bank-map ' + i); s.q.forEach(q => { n++; const p = { a: q[2], ...(q[4] || {}) }, m = E.verify(SQL, p); if (m) no(q[0] + ': ' + m); else if (!E.grade(SQL, p, q[2]).ok) no(q[0] + ': 정답이 오답 처리됨'); }); });
  if (C.length !== 29 || C.some(x => !x.t || !x.need || !x.hard || !x.learn || !x.ex || !(x.know || []).length)) no('curriculum.json은 29단계여야 함');
  if (T.top.length !== 8) no('tier.json top');
  const K = require(A + 'rank.js'), eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) no('승급 규칙 ' + m + ': ' + JSON.stringify(a)); };
  eq(K.move(T, 290, 0, true, 999), { r: 315, guard: 3, up: 1 }, '승급'); eq(K.move(T, 305, 2, false, -18), { r: 300, guard: 1 }, '0점에서 멈춤'); eq(K.move(T, 300, 1, false, -10), { r: 300, guard: 0, held: 1 }, '보호'); eq(K.move(T, 300, 0, false, -10), { r: 275, guard: 0, down: 1 }, '강등'); eq(K.move(T, 0, 0, false, -10), { r: 0, guard: 0 }, '바닥');
  { let n = 0, run = 0, h = []; for (let i = 0; i < 20000; i++) { const k = K.pick(T, C, (i % 29) * 100, h); if (k.kind === 'concept') { n++; run++; if (!C[k.st].know.includes(k.know) || k.st > i % 29) no('개념 주제'); } else run = 0; if (run > 2) no('개념 문제 세 번 연속'); h = [...h, { kind: k.kind, concept: k.know }].slice(-30); } const r = n / 20000; console.log('개념 문제 비율 ' + (r * 100).toFixed(1) + '%'); if (Math.abs(r - T.conceptRate) > .06) no('개념 문제 비율 ' + r); }
  for (const f of ['generate', 'feedback']) if (!/## 출력/.test(fs.readFileSync(__dirname + '/../app/guidelines/' + f + '.md', 'utf8'))) no(f + '.md에 "## 출력"이 없음');
  console.log(`기본 문제 ${n}개 검사, 문제 ${bad}건`); process.exit(bad ? 1 : 0);
});
