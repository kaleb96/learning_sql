// 풀이 기록을 저장소용으로 가볍게 남긴다.
//   node tools/export.js last            마지막으로 내보낸 기록의 시각(ms). 없으면 0
//   node tools/export.js add logs.json   logs.json = [{t, title, st, concept, ok, cause, delta, r, summary}] 를 추가
// records/YYYY-MM.csv  한 문제에 한 줄 / records/오답노트.md  틀린 문제 최근 50개 / records/README.md  현재 레벨 요약
const fs = require('fs'), R = __dirname + '/../records/', T = require(__dirname + '/../app/tier.json');
const TN = ['아이언', '브론즈', '실버', '골드', '플래티넘', '에메랄드', '다이아몬드'], CA = { typo: '철자 실수', syntax: '문법', misread: '조건·열 누락', concept: '개념 이해', blank: '모름' };
const name = i => i >= 28 ? '마스터' : TN[i >> 2] + ' ' + (4 - i % 4), kst = t => new Date(t + 9 * 36e5).toISOString().slice(0, 19).replace('T', ' ');
const one = (s, n) => String(s ?? '').replace(/[\r\n,|"]+/g, ' ').trim().slice(0, n), HEAD = '시각,문제 단계,개념,제목,결과,틀린 이유,점수 변화,누적 점수';
fs.mkdirSync(R, { recursive: true });
const load = () => fs.readdirSync(R).filter(f => /^\d{4}-\d\d\.csv$/.test(f)).sort().flatMap(f => fs.readFileSync(R + f, 'utf8').trim().split('\n').slice(1)).filter(Boolean);
const [, , op, f] = process.argv, old = load(), ms = l => Date.parse(l.slice(0, 19).replace(' ', 'T') + '+09:00');
if (op === 'last') { console.log(old.length ? Math.max(...old.map(ms)) + 999 : 0); process.exit(); }
const seen = new Set(old.map(l => l.slice(0, 19))), add = JSON.parse(fs.readFileSync(f, 'utf8')).filter(x => x.t && !seen.has(kst(x.t))).sort((a, b) => a.t - b.t);
if (!add.length) { console.log('새 기록 없음'); process.exit(); }
for (const x of add) {
  const k = kst(x.t), p = R + k.slice(0, 7) + '.csv'; if (!fs.existsSync(p)) fs.writeFileSync(p, HEAD + '\n');
  fs.appendFileSync(p, [k, name(x.st), one(x.concept, 20), one(x.title, 40), x.ok ? 'O' : 'X', x.ok ? '' : CA[x.cause] || '', Math.round(x.delta || 0), Math.round(x.r || 0)].join(',') + '\n');
}
const np = R + '오답노트.md', rows = fs.existsSync(np) ? fs.readFileSync(np, 'utf8').split('\n').filter(l => /^\| \d{4}-/.test(l)) : [];
const note = add.filter(x => !x.ok).reverse().map(x => `| ${kst(x.t).slice(0, 10)} | ${name(x.st)} | ${one(x.title, 40)} | ${CA[x.cause] || ''} | ${one(x.summary, 120)} |`);
fs.writeFileSync(np, '# 오답 노트\n\n최근 틀린 문제 50개입니다.\n\n| 날짜 | 단계 | 문제 | 이유 | 내용 |\n|---|---|---|---|---|\n' + [...note, ...rows].slice(0, 50).join('\n') + '\n');
const all = load().map(l => l.split(',')), last = all[all.length - 1], r = +last[7], i = Math.min(28, Math.floor(r / T.pointsPerStage)), L20 = all.slice(-20), pc = a => Math.round(a.filter(x => x[4] === 'O').length / a.length * 100);
const G = {}; for (const x of all) (G[x[1].split(' ')[0]] = G[x[1].split(' ')[0]] || []).push(x);
fs.writeFileSync(R + 'README.md', `# 현재 레벨\n\n**${name(i)} · ${r - i * T.pointsPerStage}점** (${last[0].slice(0, 10)} 기준)\n\n- 최근 ${L20.length}문제 정답률: ${pc(L20)}%\n- 지금까지 푼 문제: ${all.length}개\n\n| 문제 난이도 | 푼 문제 | 정답률 |\n|---|---|---|\n${[...TN, '마스터'].filter(t => G[t]).map(t => `| ${t} | ${G[t].length} | ${pc(G[t])}% |`).join('\n')}\n`);
console.log(`기록 ${add.length}건 추가`);
