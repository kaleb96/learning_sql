// 풀이 기록을 records.md 끝에 한 줄씩 추가한다. 기존 줄은 고치지 않으므로 커밋에는 추가된 줄만 남는다.
//   node tools/export.js last            마지막 기록의 시각(ms). 없으면 0
//   node tools/export.js add logs.json   [{t, title, st, concept, ok, cause, delta, r, summary}]
const fs = require('fs'), F = __dirname + '/../records.md', T = require(__dirname + '/../app/tier.json');
const TN = ['아이언', '브론즈', '실버', '골드', '플래티넘', '에메랄드', '다이아몬드'], CA = { typo: '철자 실수', syntax: '문법', misread: '조건·열 누락', concept: '개념 이해', blank: '모름' };
const name = i => i >= 28 ? '마스터' : TN[i >> 2] + ' ' + (4 - i % 4), kst = t => new Date(t + 9 * 36e5).toISOString().slice(0, 19).replace('T', ' ');
const one = (s, n) => String(s ?? '').replace(/[\r\n|]+/g, ' ').trim().slice(0, n);
const tier = r => { const i = Math.max(0, Math.min(28, Math.floor(r / T.pointsPerStage))); return name(i) + ' ' + Math.round(r - i * T.pointsPerStage) + '점'; };
if (!fs.existsSync(F)) fs.writeFileSync(F, '# 풀이 기록\n\n| 시각 | 결과 | 문제 단계 | 문제 | 점수 | 현재 티어 | 틀린 이유 |\n|---|---|---|---|---|---|---|\n');
const seen = new Set((fs.readFileSync(F, 'utf8').match(/^\| \d{4}-\d\d-\d\d \d\d:\d\d:\d\d/gm) || []).map(l => l.slice(2))), [, , op, f] = process.argv;
if (op === 'last') { const a = [...seen].map(k => Date.parse(k.replace(' ', 'T') + '+09:00')); console.log(a.length ? Math.max(...a) + 999 : 0); process.exit(); }
const add = JSON.parse(fs.readFileSync(f, 'utf8')).filter(x => x.t && !seen.has(kst(x.t))).sort((a, b) => a.t - b.t);
fs.appendFileSync(F, add.map(x => { const d = Math.round(x.delta || 0); return `| ${kst(x.t)} | ${x.ok ? 'O' : 'X'} | ${name(x.st)} | ${one(x.title, 40)} | ${d > 0 ? '+' : ''}${d} | ${tier(x.r || 0)} | ${x.ok ? '' : one((CA[x.cause] ? CA[x.cause] + ': ' : '') + (x.summary || ''), 120)} |\n`; }).join(''));
console.log(`${add.length}줄 추가`);
