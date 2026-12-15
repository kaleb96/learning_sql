importScripts('sql-asm.js', 'engine.js');
let SQL; const ready = initSqlJs().then(s => { SQL = s; });
const cut = (r, n) => r && { columns: r.columns, values: r.values.slice(0, n), total: r.values.length };
// 매번 새 데이터로 실행하므로 UPDATE·DELETE가 다음 문제에 남지 않는다
const one = (sql, c) => { const d = Engine.open(SQL, 11); try { let r = Engine.run(d, sql); if (c) { try { d.run('COMMIT'); } catch (x) { } r = Engine.run(d, c); } return cut(r, 8); } finally { d.close(); } };
onmessage = async e => {
  const { id, op, sql, p, tables } = e.data; await ready; let out;
  try {
    if (op === 'verify') out = { bad: Engine.verify(SQL, p) };
    else if (op === 'peek') out = { t: tables.map(t => one('SELECT TOP 3 * FROM ' + t)) };
    else { out = { want: one(p.a, p.c) }; try { Object.assign(out, Engine.grade(SQL, p, sql)); try { out.mine = one(sql, p.c); } catch (x) { } } catch (x) { out.ok = false; out.msg = Engine.koError(x); } }
  } catch (x) { out = { bad: Engine.koError(x), ok: false, msg: Engine.koError(x) }; }
  postMessage({ id, ...out });
};
