/* SQL 연습장 엔진: 연습 데이터 생성, SQL Server 문법 변환·검사, 채점 */
(function (root) {
const SCHEMA = {
  Dept: { ko: '부서', cols: [['DeptSeq', 'INT', '부서번호'], ['DeptName', 'NVARCHAR(50)', '부서명'], ['Region', 'NVARCHAR(20)', '지역']] },
  Emp: { ko: '직원', cols: [['EmpSeq', 'INT', '직원번호'], ['EmpName', 'NVARCHAR(50)', '이름'], ['DeptSeq', 'INT', '부서번호(없으면 NULL)'], ['MgrSeq', 'INT', '상사의 직원번호'], ['Position', 'NVARCHAR(20)', '직급'], ['Salary', 'INT', '연봉(만원)'], ['HireDate', 'DATE', '입사일'], ['Email', 'VARCHAR(100)', '이메일']] },
  Cust: { ko: '거래처', cols: [['CustSeq', 'INT', '거래처번호'], ['CustName', 'NVARCHAR(50)', '거래처명'], ['City', 'NVARCHAR(20)', '도시'], ['Grade', 'CHAR(1)', '등급 A~C(미정이면 NULL)'], ['EmployeeCount', 'INT', '종업원 수(모르면 NULL)'], ['ZipCode', 'VARCHAR(5)', '우편번호(앞자리 0이 빠진 값 있음)'], ['RegDate', 'DATE', '등록일']] },
  Item: { ko: '품목', cols: [['ItemSeq', 'INT', '품목번호'], ['ItemName', 'NVARCHAR(50)', '품목명'], ['Category', 'NVARCHAR(20)', '분류'], ['Price', 'INT', '정가(원)']] },
  Orders: { ko: '주문', cols: [['OrderSeq', 'INT', '주문번호'], ['CustSeq', 'INT', '거래처번호'], ['EmpSeq', 'INT', '담당 직원번호'], ['OrderDate', 'DATE', '주문일(2025년)'], ['Status', 'NVARCHAR(10)', '완료 / 대기 / 취소']] },
  OrderItem: { ko: '주문 상세', cols: [['OrderSeq', 'INT', '주문번호'], ['ItemSeq', 'INT', '품목번호'], ['Qty', 'INT', '수량'], ['UnitPrice', 'INT', '판매 단가(원)']] },
  LoginLog: { ko: '로그인 기록', cols: [['EmpSeq', 'INT', '직원번호'], ['LoginDate', 'DATE', '로그인한 날(하루 1행, 2025년 11월)']] },
  MailList: { ko: '메일 수신 목록', cols: [['MailSeq', 'INT', '등록번호'], ['Email', 'VARCHAR(100)', '이메일(중복 있음)'], ['RegDate', 'DATE', '등록일']] }
};
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const iso = t => new Date(t).toISOString().slice(0, 10);
const day = (s, n) => iso(Date.parse(s) + n * 864e5);

function makeData(seed) {
  const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = (set, f) => { let v; do v = f(); while (set.has(v)); set.add(v); return v; };
  const D = {};
  D.Dept = [[1, '영업1팀', '서울'], [2, '영업2팀', '부산'], [3, '개발팀', '서울'], [4, '인사팀', '서울'], [5, '고객지원팀', '대전'], [6, '마케팅팀', '서울'], [7, '신사업팀', '대전']];
  const fam = '김이박최정강조윤장임한오서신권황안송류홍전고문양'.split(''), giv = shuf(['민준', '서연', '도윤', '지우', '하준', '서윤', '은우', '수아', '시우', '지아', '주원', '하은', '지호', '예린', '현우', '채원', '준서', '유나', '건우', '다은', '우진', '소율', '선우', '가은']);
  const sal = new Set(), hd = new Set(), E = D.Emp = [];
  const add = (dept, mgr, pos, lo, hi, y0, y1) => { const i = E.length + 1; E.push([i, fam[i - 1] + giv[i - 1], dept, mgr, pos, uniq(sal, () => int(lo, hi) * 10), uniq(hd, () => day(y0 + '-01-01', int(0, (y1 - y0 + 1) * 365 - 1))), 'user' + String(i).padStart(2, '0') + (i % 3 ? '@sample.co.kr' : '@partner.com')]); return i; };
  add(null, null, '대표', 1400, 1600, 2008, 2010);
  const lead = {}; for (let d = 1; d <= 6; d++) lead[d] = add(d, 1, '팀장', 780, 960, 2011, 2016);
  const mid = {}; for (let d = 1; d <= 6; d++) mid[d] = add(d, lead[d], '과장', 540, 770, 2014, 2020);
  for (let k = 0; k < 11; k++) { const d = k < 6 ? k + 1 : pick([1, 1, 2, 3, 3, 5]); add(d, r() < .6 ? mid[d] : lead[d], '사원', 320, 530, 2019, 2025); }
  const pre = ['가온', '나래', '다솔', '라온', '마루', '바로', '새솔', '아라', '자람', '차오름', '하람', '해솔'], suf = ['전자', '식품', '물류', '건설', '바이오', '소프트'];
  const nm = shuf(pre.flatMap(a => suf.map(b => a + b))).slice(0, 30), ec = new Set(), rd = new Set();
  const city = ['서울', '서울', '서울', '부산', '대구', '인천', '광주', '대전', '수원'];
  D.Cust = nm.map((n, i) => { const z = String(int(1000, 62999)).padStart(5, '0'); return [i + 1, n, pick(city), r() < .2 ? null : pick(['A', 'B', 'B', 'C', 'C']), r() < .17 ? null : uniq(ec, () => r() < .3 ? int(1000, 4000) : int(10, 999)), z[0] === '0' ? z.slice(1) : z, uniq(rd, () => day('2021-01-01', int(0, 1825)))]; });
  if (!D.Cust.some(c => c[3] === null)) D.Cust[3][3] = null;
  const it = [['보급형 노트북', '노트북', 890000], ['고급형 노트북', '노트북', 2190000], ['게이밍 노트북', '노트북', 1790000], ['24인치 모니터', '모니터', 189000], ['27인치 모니터', '모니터', 329000], ['34인치 와이드 모니터', '모니터', 649000], ['무선 마우스', '주변기기', 29000], ['기계식 키보드', '주변기기', 119000], ['웹캠', '주변기기', 79000], ['USB 허브', '주변기기', 39000], ['사무용 의자', '가구', 259000], ['높이조절 책상', '가구', 459000], ['회의용 테이블', '가구', 720000], ['백업 소프트웨어', '소프트웨어', 99000], ['보안 소프트웨어', '소프트웨어', 149000]];
  D.Item = it.map((x, i) => [i + 1, ...x]);
  const unsold = new Set([int(1, 3), int(11, 13)]), sellable = D.Item.filter(x => !unsold.has(x[0]));
  const act = shuf(D.Cust.map(c => c[0])).slice(0, 25), sellers = E.filter(e => e[2] === 1 || e[2] === 2).map(e => e[0]);
  const ds = Array.from({ length: 190 }, () => day('2025-01-01', int(0, 364))).sort();
  D.Orders = []; D.OrderItem = [];
  ds.forEach((d, i) => {
    const c = r() < .35 ? act[int(0, 4)] : pick(act), x = r();
    D.Orders.push([i + 1, c, pick(sellers), d, x < .84 ? '완료' : x < .92 ? '취소' : '대기']);
    for (const m of shuf(sellable).slice(0, int(1, 4))) D.OrderItem.push([i + 1, m[0], int(1, 10), r() < .3 ? m[3] * .9 : m[3]]);
  });
  D.LoginLog = []; for (let e = 1; e <= 12; e++) for (let k = 0; k < 30; k++) if (r() < .76) D.LoginLog.push([e, day('2025-11-01', k)]);
  const mails = Array.from({ length: 22 }, (_, i) => 'reader' + String(i + 1).padStart(2, '0') + '@mail.com'), md = new Set();
  D.MailList = Array.from({ length: 36 }, (_, i) => [i + 1, i < 18 ? mails[i] : pick(mails), uniq(md, () => day('2024-01-01', int(0, 700)))]);
  return D;
}

/* ---------- 문법 변환 ---------- */
function tok(s) {
  const re = /(--[^\n]*|\/\*[\s\S]*?\*\/)|(N?'(?:[^']|'')*')|(\[[^\]]*\]|"[^"]*")|(@?@?[A-Za-z_ㄱ-힝#][\wㄱ-힝#$]*)|(\d+(?:\.\d+)?|\.\d+)|(\s+)|(<>|!=|<=|>=|\|\||[\s\S])/g;
  const T = ['c', 's', 'b', 'w', 'n', ' ', 'o'], out = []; let m;
  while ((m = re.exec(s))) { const k = m.slice(1).findIndex(x => x !== undefined); if (T[k] === 'c') out.push({ t: ' ', v: ' ' }); else out.push({ t: T[k], v: m[0], u: T[k] === 'w' ? m[0].toUpperCase() : m[0] }); }
  return out;
}
const err = m => { const e = new Error(m); e.ko = true; return e; };
function translate(sql) {
  let a = tok(sql);
  const nx = (i, d = 1) => { i += d; while (a[i] && a[i].t === ' ') i += d; return i; };
  const is = (i, u) => a[i] && a[i].u === u && a[i].t !== 's';
  // dbo. 생략, INSERT·DELETE의 INTO·FROM 생략, TRUNCATE, IDENTITY를 실행할 수 있는 모양으로
  for (let i = 0; i < a.length; i++) {
    const u = a[i].t === 'w' ? a[i].u : '';
    if (u === 'DBO' && a[i + 1] && a[i + 1].u === '.') a.splice(i, 2);
    else if ((u === 'INSERT' && !is(nx(i), 'INTO')) || (u === 'DELETE' && !is(nx(i), 'FROM'))) { const p = a[nx(i, -1)]; if (!p || p.u === ';' || p.u === ')' || p.u === 'TRAN') a.splice(i + 1, 0, { t: ' ', v: u === 'INSERT' ? ' INTO ' : ' FROM ' }); }
    else if (u === 'TRUNCATE' && is(nx(i), 'TABLE')) { a[i].v = 'DELETE'; a[nx(i)].v = 'FROM'; }
    else if (u === 'IDENTITY') { let j = i; if (is(nx(i), '(')) { j = nx(i); while (a[j] && a[j].u !== ')') j++; } a.splice(i, j - i + 1, { t: ' ', v: ' ' }); }
  }
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    if (x.t === 's' && x.v[0] === 'N') x.v = x.v.slice(1);
    if (x.t !== 'w') continue;
    if (x.u === 'LIMIT') throw err('LIMIT은 SQL Server에 없는 문법입니다. SELECT 바로 뒤에 TOP n을 쓰세요.');
    if (x.u === 'DECLARE' || x.u[0] === '@') throw err('이 연습장에서는 변수(DECLARE, @변수)를 쓸 수 없습니다. 값을 직접 쓰거나 서브쿼리를 사용하세요.');
    if (x.u === 'APPLY') throw err('이 연습장에서는 CROSS APPLY / OUTER APPLY를 실행할 수 없습니다. JOIN이나 윈도우 함수로 풀어 주세요.');
    if (x.u === 'PIVOT') throw err('이 연습장에서는 PIVOT을 실행할 수 없습니다. SUM(CASE WHEN …)으로 풀어 주세요.');
    if (x.u === 'GO' && !a.slice(nx(i, -1), i).some(y => y.t !== ' ') ) x.v = ';';
    if (x.u === 'TRAN') x.v = 'TRANSACTION';
    const p = nx(i);
    if (x.u === 'ISNULL' && is(p, '(')) x.v = 'IFNULL';
    if ((x.u === 'DATEDIFF' || x.u === 'DATEADD' || x.u === 'DATEPART') && is(p, '(')) { const q = nx(p); if (a[q] && a[q].t === 'w') a[q] = { t: 's', v: "'" + a[q].v.toLowerCase() + "'", u: '' }; }
    if (x.u === 'GETDATE' && is(p, '(')) { x.t = 's'; x.v = "'2025-12-31'"; x.u = ''; a[p].v = ''; a[p].u = ''; const q = nx(p); if (a[q]) { a[q].v = ''; a[q].u = ''; } }
    if ((x.u === 'CONVERT' || x.u === 'TRY_CONVERT') && is(p, '(')) {
      let d = 0, c = -1, e = -1; for (let j = p; j < a.length; j++) { if (a[j].u === '(') d++; else if (a[j].u === ')') { if (--d === 0) { e = j; break; } } else if (a[j].u === ',' && d === 1) { if (c < 0) c = j; else throw err('CONVERT의 스타일 번호는 이 연습장에서 쓸 수 없습니다.'); } }
      if (c > 0 && e > 0) { const ty = a.slice(p + 1, c), ex = a.slice(c + 1, e); a.splice(i, e - i + 1, { t: 'w', v: 'CAST', u: 'CAST' }, { t: 'o', v: '(', u: '(' }, ...ex, { t: ' ', v: ' ' }, { t: 'w', v: 'AS', u: 'AS' }, { t: ' ', v: ' ' }, ...ty, { t: 'o', v: ')', u: ')' }); }
    }
  }
  // CAST(x AS DATE) → 글자 날짜, CAST(x AS DECIMAL(p,s)) → 반올림
  for (let i = 0; i < a.length; i++) if (a[i].t === 'w' && (a[i].u === 'CAST' || a[i].u === 'TRY_CAST') && is(nx(i), '(')) {
    a[i].v = 'CAST'; const p = nx(i); let d = 0, as = -1, e = -1;
    for (let j = p; j < a.length; j++) { if (a[j].t !== 's' && a[j].u === '(') d++; else if (a[j].t !== 's' && a[j].u === ')') { if (--d === 0) { e = j; break; } } else if (d === 1 && is(j, 'AS')) as = j; }
    if (as < 0 || e < 0) continue; const ty = nx(as), w = a[ty].u;
    if (/^(DATE|DATETIME|DATETIME2)$/.test(w)) a[ty].v = 'TEXT';
    if (/^(DECIMAL|NUMERIC)$/.test(w)) { const m = a.slice(ty, e).map(x => x.v).join('').match(/,\s*(\d+)/); a[i].v = 'ROUND'; a.splice(as, e - as, { t: 'o', v: ',', u: ',' }, { t: 'n', v: m ? m[1] : '0', u: '' }); }
  }
  for (let i = 0; i < a.length; i++) if (a[i].u === '+' && a[i].t === 'o') { const l = a[nx(i, -1)], r = a[nx(i)]; if ((l && l.t === 's') || (r && r.t === 's')) a[i].v = '||'; }
  // 문자열 연결이 한 번이라도 있으면 같은 식의 나머지 +도 연결로 본다
  for (let i = 0; i < a.length; i++) if (a[i].v === '||') for (const dir of [1, -1]) { let d = 0; for (let j = i + dir; a[j]; j += dir) { const u = a[j].u, op = dir > 0 ? '(' : ')', cl = dir > 0 ? ')' : '('; if (a[j].t === 'o' && u === op) d++; else if (a[j].t === 'o' && u === cl) { if (!d--) break; } else if (!d && (u === ',' || u === ';' || ['FROM', 'SELECT', 'WHERE', 'AS', 'THEN', 'ELSE', 'WHEN', 'AND', 'OR', 'BY', 'ON', 'END', 'LIKE'].includes(u))) break; else if (!d && a[j].t === 'o' && u === '+') a[j].v = '||'; } }
  // TOP n → LIMIT
  for (let i = 0; i < a.length; i++) if (is(i, 'TOP') && a[i].t === 'w') {
    const b = nx(i, -1); if (!(is(b, 'SELECT') || is(b, 'DISTINCT'))) continue;
    let j = nx(i), n; if (is(j, '(')) { j = nx(j); n = a[j].v; j = nx(j); } else n = a[j] && a[j].v;
    if (!/^\d+$/.test(n || '')) throw err('TOP 뒤에는 숫자를 쓰세요. 예: SELECT TOP 5 …');
    const k = nx(j); if (is(k, 'PERCENT') || is(k, 'WITH')) throw err('이 연습장에서는 TOP … PERCENT와 WITH TIES를 쓸 수 없습니다.');
    for (let z = i; z <= j; z++) { a[z] = { t: ' ', v: ' ' }; }
    let d = 0, e = j + 1; for (; e < a.length; e++) { const u = a[e].u; if (a[e].t === 'o' && u === '(') d++; else if (a[e].t === 'o' && u === ')') { if (!d--) break; } else if (!d && (u === ';' && a[e].t === 'o' || u === 'UNION' || u === 'EXCEPT' || u === 'INTERSECT')) break; }
    a.splice(e, 0, { t: ' ', v: ' LIMIT ' + n + ' ' });
  }
  return a.map(x => x.v).join('').replace(/OFFSET\s+(\d+)\s+ROWS?(?:\s+FETCH\s+(?:NEXT|FIRST)\s+(\d+)\s+ROWS?\s+ONLY)?/gi, (m, o, f) => `LIMIT ${f || -1} OFFSET ${o}`);
}

/* ---------- SQL Server라면 오류가 나는 문장 검사 ---------- */
const REALCOL = new Set(Object.values(SCHEMA).flatMap(t => t.cols.map(c => c[0].toUpperCase())));
const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'STRING_AGG']);
function lint(sql) {
  const a = tok(sql).filter(x => x.t !== ' ').map(x => x.t === 'b' ? { t: 'w', v: x.v.slice(1, -1), u: x.v.slice(1, -1).toUpperCase() } : x);
  const defs = {}; a.forEach((x, i) => { if (x.u === 'AS' && a[i + 1] && a[i + 1].t === 'w') defs[a[i + 1].u] = (defs[a[i + 1].u] || 0) + 1; });
  const scan = (from, to) => {
    // 괄호 안쪽 먼저
    for (let i = from; i < to; i++) if (a[i].t === 'o' && a[i].u === '(') { let d = 1, j = i + 1; for (; j < to && d; j++) { if (a[j].t !== 'o') continue; if (a[j].u === '(') d++; if (a[j].u === ')') d--; } scan(i + 1, j - 1); i = j - 1; }
    const cl = {}; let d = 0, cur = null;
    const flush = () => { if (cl.SELECT) one(cl); for (const k in cl) delete cl[k]; cur = null; };
    for (let i = from; i < to; i++) {
      const x = a[i]; if (x.t === 'o' && x.u === '(') d++; if (x.t === 'o' && x.u === ')') d--;
      if (!d && x.t === 'w' && ['SELECT', 'FROM', 'WHERE', 'GROUP', 'HAVING', 'ORDER', 'UNION', 'EXCEPT', 'INTERSECT'].includes(x.u)) {
        if (['UNION', 'EXCEPT', 'INTERSECT'].includes(x.u)) { flush(); continue; }
        if (x.u === 'SELECT') flush(); cur = cl[x.u] = []; if (x.u === 'GROUP' || x.u === 'ORDER') i++; continue;
      }
      if (!d && x.t === 'o' && x.u === ';') { flush(); continue; }
      if (cur) cur.push(x);
    }
    flush();
  };
  const split = l => { const o = [[]]; let d = 0; for (const x of l) { if (x.t === 'o' && x.u === '(') d++; if (x.t === 'o' && x.u === ')') d--; if (!d && x.t === 'o' && x.u === ',') o.push([]); else o[o.length - 1].push(x); } return o; };
  const last = l => l.length && l[l.length - 1].u;
  const plain = l => (l.length === 1 && l[0].t === 'w') || (l.length === 3 && l[0].t === 'w' && l[1].u === '.' && l[2].t === 'w');
  const hasAgg = l => { let sub = 0; return l.some((x, i) => { if (x.u === 'SELECT') sub = 1; return !sub && x.t === 'w' && AGG.has(x.u) && l[i + 1] && l[i + 1].u === '(' && !overAfter(l, i + 1); }); };
  const overAfter = (l, i) => { let d = 0; for (; i < l.length; i++) { if (l[i].u === '(') d++; if (l[i].u === ')' && !--d) return l[i + 1] && l[i + 1].u === 'OVER'; } return false; };
  const one = c => {
    const items = split(c.SELECT.filter(x => !['DISTINCT', 'ALL'].includes(x.u))), al = [];
    const bare = items.map(l => { const i = l.map(x => x.u).lastIndexOf('AS'); if (i > 0 && i === l.length - 2) { al.push(l[l.length - 1]); return l.slice(0, i); } if (l.length > 1 && l[l.length - 1].t === 'w' && plain(l.slice(0, -1)) && l[l.length - 2].t === 'w') { al.push(l[l.length - 1]); return l.slice(0, -1); } return l; });
    const chk = (l, where) => l && l.forEach((x, i) => { if (x.t === 'w' && al.some(z => z.u === x.u) && !REALCOL.has(x.u) && defs[x.u] === 1 && !(l[i - 1] && l[i - 1].u === '.')) throw err(`별칭 '${x.v}'은(는) ${where} 절에서 쓸 수 없습니다. SQL Server는 SELECT보다 ${where}을(를) 먼저 처리하므로 원래 식을 그대로 써야 합니다.`); });
    chk(c.WHERE, 'WHERE'); chk(c.GROUP, 'GROUP BY'); chk(c.HAVING, 'HAVING');
    if (c.WHERE && hasAgg(c.WHERE)) throw err('집계 함수(COUNT, SUM 등)는 WHERE 절에 쓸 수 없습니다. 묶은 뒤의 조건은 HAVING에 쓰세요.');
    if (c.GROUP || bare.some(hasAgg)) {
      const g = c.GROUP ? split(c.GROUP) : [], gs = new Set(g.filter(plain).map(last));
      if (c.GROUP && g.some(l => l.length === 1 && l[0].t === 'n')) throw err('GROUP BY에 순번(1, 2…)은 쓸 수 없습니다. 컬럼 이름을 쓰세요.');
      for (const l of bare) if (plain(l) && l[0].u !== 'NULL' && !gs.has(last(l))) throw err(`'${l.map(x => x.v).join('')}' 열이 집계 함수나 GROUP BY 절에 없어 SELECT에 쓸 수 없습니다. GROUP BY에 추가하거나 집계 함수로 감싸세요.`);
    }
  };
  // CREATE TABLE: 형식을 빠뜨린 열
  for (let i = 0; i < a.length; i++) if (a[i].u === 'CREATE' && a[i + 1] && a[i + 1].u === 'TABLE') {
    const b = a.findIndex((x, j) => j > i && x.u === '(' && x.t === 'o'); if (b < 0) throw err('CREATE TABLE 이름 뒤에 괄호를 열고 열 이름과 형식을 쓰세요. 예: CREATE TABLE Book (BookNo INT);');
    let d = 1, e = b + 1; for (; e < a.length && d; e++) { if (a[e].u === '(') d++; if (a[e].u === ')') d--; }
    if (d) throw err('CREATE TABLE의 괄호를 닫지 않았습니다. 마지막 열 뒤에 ) 를 쓰세요.');
    for (const l of split(a.slice(b + 1, e - 1))) { if (!l.length) throw err('쉼표가 하나 더 있습니다. 마지막 열 뒤에는 쉼표를 쓰지 않습니다.'); if (l.length === 1 && l[0].t === 'w') throw err(`'${l[0].v}' 열에 데이터 형식이 없습니다. ${l[0].v} INT처럼 열 이름 뒤에 형식을 쓰세요.`); }
  }
  scan(0, a.length);
}

/* ---------- 실행 ---------- */
const D = s => { const t = Date.parse(String(s).slice(0, 10)); return isNaN(t) ? null : new Date(t); };
const FN = {
  LEFT: (s, n) => s == null ? null : String(s).slice(0, n), RIGHT: (s, n) => s == null ? null : n > 0 ? String(s).slice(-n) : '',
  LEN: s => s == null ? null : String(s).replace(/ +$/, '').length,
  YEAR: s => { const d = D(s); return d && d.getUTCFullYear(); }, MONTH: s => { const d = D(s); return d && d.getUTCMonth() + 1; }, DAY: s => { const d = D(s); return d && d.getUTCDate(); },
  CHARINDEX: (f, s) => s == null || f == null ? null : String(s).toLowerCase().indexOf(String(f).toLowerCase()) + 1,
  STUFF: (s, a, n, r) => s == null ? null : String(s).slice(0, a - 1) + (r == null ? '' : r) + String(s).slice(a - 1 + n),
  REPLICATE: (s, n) => s == null || n < 0 ? null : String(s).repeat(n),
  EOMONTH: s => { const d = D(s); return d && iso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)); },
  DATEPART: (p, s) => { const d = D(s); if (!d) return null; const m = d.getUTCMonth(); if (/^(year|yy|yyyy)$/.test(p)) return d.getUTCFullYear(); if (/^(quarter|qq|q)$/.test(p)) return Math.floor(m / 3) + 1; if (/^(month|mm|m)$/.test(p)) return m + 1; if (/^(day|dd|d)$/.test(p)) return d.getUTCDate(); if (/^(weekday|dw)$/.test(p)) return d.getUTCDay() + 1; throw new Error('DATEPART 단위를 확인하세요: ' + p); },
  DATEDIFF: (p, a, b) => { const x = D(a), y = D(b); if (!x || !y) return null; const M = d => d.getUTCFullYear() * 12 + d.getUTCMonth(); if (/^(day|dd|d)$/.test(p)) return Math.round((y - x) / 864e5); if (/^(month|mm|m)$/.test(p)) return M(y) - M(x); if (/^(quarter|qq|q)$/.test(p)) return Math.floor(M(y) / 3) - Math.floor(M(x) / 3); if (/^(year|yy|yyyy)$/.test(p)) return y.getUTCFullYear() - x.getUTCFullYear(); if (/^(week|wk|ww)$/.test(p)) { const w = d => Math.floor((d / 864e5 + 4) / 7); return w(y) - w(x); } throw new Error('DATEDIFF 단위를 확인하세요: ' + p); },
  DATEADD: (p, n, s) => { const d = D(s); if (!d) return null; if (/^(day|dd|d)$/.test(p)) return iso(+d + n * 864e5); if (/^(week|wk|ww)$/.test(p)) return iso(+d + n * 7 * 864e5); const k = /^(month|mm|m)$/.test(p) ? 1 : /^(quarter|qq|q)$/.test(p) ? 3 : /^(year|yy|yyyy)$/.test(p) ? 12 : 0; if (!k) throw new Error('DATEADD 단위를 확인하세요: ' + p); const y = d.getUTCFullYear(), m = d.getUTCMonth() + n * k, e = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return iso(Date.UTC(y, m, Math.min(d.getUTCDate(), e))); }
};
function open(SQL, seed, shuffle) {
  const db = new SQL.Database(), data = makeData(seed), r = rng(99);
  for (const t in SCHEMA) {
    db.run(`CREATE TABLE ${t} (${SCHEMA[t].cols.map(c => c[0] + ' ' + (c[1] === 'DATE' ? 'TEXT' : c[1])).join(', ')})`);
    const rows = shuffle ? data[t].map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : data[t];
    const st = db.prepare(`INSERT INTO ${t} VALUES (${SCHEMA[t].cols.map(() => '?').join(',')})`); rows.forEach(x => st.run(x)); st.free();
  }
  for (const k in FN) db.create_function(k, FN[k]);
  return db;
}
const lev = (a, b) => { const p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let q = i - 1; p[0] = i; for (let j = 1; j <= b.length; j++) { const t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, q + (a[i - 1] === b[j - 1] ? 0 : 1)); q = t; } } return p[b.length]; };
const near = (w, L) => { const c = L.map(x => [lev(w.toLowerCase(), x.toLowerCase()), x]).sort((a, b) => a[0] - b[0])[0]; return c && c[0] <= Math.max(2, w.length * .3) ? ` 혹시 '${c[1]}'인가요?` : ''; };
function koError(e) {
  if (e.ko) return e.message; const m = String(e.message || e); let x;
  if ((x = m.match(/no such column: (\S+)/))) { const w = x[1].split('.').pop(); return `열 이름 '${x[1]}'이(가) 잘못되었습니다.` + near(w, [...new Set(Object.values(SCHEMA).flatMap(t => t.cols.map(c => c[0])))]); }
  if ((x = m.match(/no such table: (\S+)/))) return `테이블 이름 '${x[1]}'이(가) 잘못되었습니다.` + near(x[1], Object.keys(SCHEMA));
  if ((x = m.match(/no such function: (\S+)/))) return `함수 '${x[1]}'은(는) 이 연습장에서 쓸 수 없거나 철자가 다릅니다.`;
  if ((x = m.match(/ambiguous column name: (\S+)/))) return `'${x[1]}' 열이 여러 테이블에 있어 어느 것인지 알 수 없습니다. 별칭을 붙여 O.${x[1]}처럼 쓰세요.`;
  if ((x = m.match(/near "([^"]*)": syntax error/))) return `'${x[1]}' 근처의 문법이 잘못되었습니다. 바로 앞의 쉼표, 괄호, 절 순서(SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY)를 확인하세요.`;
  if ((x = m.match(/table (\S+) already exists/))) return `'${x[1]}' 테이블은 이미 있습니다. 조회하려면 CREATE가 아니라 SELECT를 쓰세요.`;
  if ((x = m.match(/table (\S+) has (\d+) columns but (\d+) values/))) return `${x[1]} 테이블의 열은 ${x[2]}개인데 값은 ${x[3]}개입니다. 열과 값의 개수를 맞추세요.`;
  if ((x = m.match(/(\d+) values for (\d+) columns/))) return `열은 ${x[2]}개인데 값은 ${x[1]}개입니다. 개수를 맞추세요.`;
  if ((x = m.match(/table (\S+) has no column named (\S+)/))) return `${x[1]} 테이블에 '${x[2]}' 열이 없습니다. 철자를 확인하세요.`;
  if (/NOT NULL constraint|default value NULL/.test(m)) return '빈 값을 허용하지 않는 열에 값이 없습니다.';
  if (/UNIQUE constraint/.test(m)) return '이미 있는 번호라 넣을 수 없습니다. 기본 키는 중복될 수 없습니다.';
  if (/incomplete input/.test(m)) return '문장이 끝나지 않았습니다. 닫지 않은 괄호나 따옴표가 있는지 확인하세요.';
  if (/unrecognized token/.test(m)) return '알 수 없는 글자가 있습니다. 따옴표를 닫았는지 확인하세요.';
  if (/misuse of (aggregate|window)/.test(m)) return '집계 함수나 윈도우 함수를 쓸 수 없는 자리입니다. 조건이라면 HAVING이나 서브쿼리를 사용하세요.';
  if (/same number of result columns/.test(m)) return 'UNION 등으로 이은 SELECT들의 열 개수가 서로 다릅니다.';
  if (/returns? (\d+) columns/.test(m) || /sub-select returns/.test(m)) return '서브쿼리가 돌려주는 열 개수가 맞지 않습니다.';
  return '실행 오류: ' + m;
}
function run(db, sql) {
  if (!sql.trim()) throw err('쿼리를 입력하세요.');
  lint(sql); const r = db.exec(translate(sql));
  if (r.length) return r[r.length - 1];
  const st = /^\s*(WITH|SELECT)/i.test(sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, '')); return { columns: [], values: [], dml: !st, n: db.getRowsModified() };
}
const same = (a, b) => a === b || (a != null && b != null && a !== '' && b !== '' && !isNaN(a) && !isNaN(b) && typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < .011);
const cmpv = (a, b) => a === b ? 0 : a == null ? -1 : b == null ? 1 : typeof a === 'number' && typeof b === 'number' ? (Math.abs(a - b) < .011 ? 0 : a - b) : String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
const srt = v => v.slice().sort((x, y) => { for (let i = 0; i < x.length; i++) { const c = cmpv(x[i], y[i]); if (c) return c; } return 0; });
function diff(want, got, ord) {
  const w = want.values, g = got.values;
  if (!got.columns.length && want.columns.length && !g.length && w.length) return '결과가 한 행도 없습니다. 조건이 너무 좁지 않은지 확인하세요.';
  if (g.length && g[0].length !== w[0]?.length && w.length) return `열 개수가 다릅니다. 필요한 열은 ${w[0].length}개인데 ${g[0].length}개가 나왔습니다.`;
  if (g.length !== w.length) return `행 개수가 다릅니다. ${w.length}행이 나와야 하는데 ${g.length}행이 나왔습니다.`;
  const A = srt(w), B = srt(g);
  for (let i = 0; i < A.length; i++) for (let j = 0; j < A[i].length; j++) if (!same(A[i][j], B[i][j])) {
    const col = A[0].map((_, k) => k).filter(k => { const x = srt(w.map(r => [r[k]])), y = srt(g.map(r => [r[k]])); return x.some((v, n) => !same(v[0], y[n][0])); });
    return col.length ? `${col.map(k => k + 1 + '번째').join(', ')} 열의 값이 다릅니다. 열 순서와 계산식, 조건을 확인하세요.` : '값은 있지만 행끼리 짝이 맞지 않습니다. 연결 조건이나 묶는 기준을 확인하세요.';
  }
  if (ord) for (let i = 0; i < w.length; i++) for (const k of ord) if (!same(w[i][k], g[i][k])) return '내용은 맞지만 정렬 순서가 다릅니다. ORDER BY를 확인하세요.';
  return '';
}
/* 문제 p = {a:정답, o:[정렬 확인 열], c:데이터 변경 문제의 확인 쿼리} */
function grade(SQL, p, sql, seeds = [11, 2026]) {
  for (let i = 0; i < seeds.length; i++) {
    const d1 = open(SQL, seeds[i]), d2 = open(SQL, seeds[i]); let w, g;
    try {
      w = run(d1, p.a); g = run(d2, sql);
      if (p.c) { try { d1.run('COMMIT'); } catch (e) { } try { d2.run('COMMIT'); } catch (e) { } w = run(d1, p.c); try { g = run(d2, p.c); } catch (e) { return { ok: false, msg: '실행은 되었지만 문제에서 말한 테이블을 확인할 수 없습니다. 테이블과 열 이름을 확인하세요.' }; } }
      const m = diff(w, g, p.o);
      if (m) return { ok: false, msg: i ? '지금 보이는 데이터에서는 맞지만, 값이 다른 검증용 데이터에서는 틀립니다. 값을 직접 적지 않았는지, 조건이 빠지지 않았는지 확인하세요.' : /pragma_table_info/.test(p.c || '') ? '표의 구조가 문제와 다릅니다. 표 이름, 열 이름과 순서, 데이터 형식, 필수·기본 키 여부를 확인하세요.' : p.c ? '실행은 되었지만 테이블 상태가 정답과 다릅니다. ' + m : m };
    } finally { d1.close(); d2.close(); }
  }
  return { ok: true };
}
/* 생성된 문제가 쓸 만한지 검사: 두 데이터에서 실행되고, 행 순서를 섞어도 같은 답이며, 빈 결과가 아니어야 한다 */
function verify(SQL, p, seeds = [11, 2026]) {
  for (const s of seeds) {
    const a = open(SQL, s), b = open(SQL, s, true);
    try {
      let x = run(a, p.a), y = run(b, p.a);
      if (p.c) { const d = open(SQL, s); let before = { columns: [], values: [] }; try { before = run(d, p.c); } catch (e) { } d.close(); for (const q of [a, b]) try { q.run('COMMIT'); } catch (e) { } x = run(a, p.c); y = run(b, p.c); if (!diff(before, x)) return '데이터가 바뀌지 않습니다.'; }
      else if (x.dml) return 'SELECT가 아닌데 확인 쿼리 c가 없습니다.';
      if (!x.values.length) return '결과가 0행입니다.';
      if ((p.o || []).some(k => !(k >= 0 && k < x.columns.length))) return '정렬 확인 열 번호가 잘못되었습니다.';
      const m = diff(x, y, p.o); if (m) return '행 순서에 따라 답이 달라집니다(동점 처리 누락): ' + m;
    } catch (e) { return koError(e); } finally { a.close(); b.close(); }
  }
  return '';
}
const tablesIn = sql => { const u = new Set(tok(sql).map(x => x.t === 'b' ? x.v.slice(1, -1).toUpperCase() : x.u)); return Object.keys(SCHEMA).filter(t => u.has(t.toUpperCase())); };
const api = { SCHEMA, verify, tablesIn, open, run, grade, diff, koError, translate, lint };
if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
