// 실행: node tests/check.js  — 기본 문제 전부와 지침 파일의 형식을 검사한다
const A = '../app/', E = require(A + 'engine.js'), B = require(A + 'bank.js'), C = require(A + 'curriculum.json'), T = require(A + 'tier.json'), M = require(A + 'bank-map.json'), fs = require('fs');
require(A + 'sql-asm.js')().then(SQL => {
  let n = 0, bad = 0; const no = m => { bad++; console.log('✗', m); };
  B.forEach((s, i) => { if (!C[M[i]]) no('bank-map ' + i); s.q.forEach(q => { n++; const p = { a: q[2], ...(q[4] || {}) }, m = E.verify(SQL, p); if (m) no(q[0] + ': ' + m); else if (!E.grade(SQL, p, q[2]).ok) no(q[0] + ': 정답이 오답 처리됨'); }); });
  if (C.length !== 29 || C.some(x => !x.t || !x.need || !x.hard || !x.learn || !x.ex)) no('curriculum.json은 29단계여야 함');
  if (T.top.length !== 8) no('tier.json top');
  for (const f of ['generate', 'feedback']) if (!/## 출력/.test(fs.readFileSync(__dirname + '/../app/guidelines/' + f + '.md', 'utf8'))) no(f + '.md에 "## 출력"이 없음');
  console.log(`기본 문제 ${n}개 검사, 문제 ${bad}건`); process.exit(bad ? 1 : 0);
});
