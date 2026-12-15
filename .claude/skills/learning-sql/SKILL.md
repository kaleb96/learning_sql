---
name: learning-sql
description: SQL 티어 연습장을 실행·점검·보정할 때 사용한다. 예약 작업 "SQL 티어 연습" 실행, 지침 변경 반영, 최근 답안 분석과 티어 조정에 쓴다.
---

# SQL 티어 연습장 운영

연습장 아티팩트 slug: `1469232e-65be-4b5a-8659-5029d32e4282`
주소: https://claude.ai/artifact/3XBdAgi8ysUyZEmfQETThB

기록은 연습장 DB에 있고, 대화와 연습장 화면이 같은 기록과 같은 "지금 문제"를 쓴다. 문제 수 제한은 없다.

## 실행하면 바로 할 일
1. `db_whoami`로 id를 얻고 `db_get`으로 `data/users/<id>/state`를 읽어 `state.json`으로 저장한다. version을 기억한다. 없으면 아직 시작 전이므로 `{"r":0,"n":0,"ok":0,"last":"","stat":{},"weak":{},"cur":null}`에서 시작한다.
2. `node tools/quiz.js show state.json`으로 티어와 지금 문제를 본다. `cur`가 없으면 `app/guidelines/generate.md`와 `app/curriculum.json`대로 현재 단계 문제를 하나 만들어 `verify`를 통과시키고, state에 `cur`와 `u`(현재 시각 ms)를 저장한다.
   - 첫 줄의 티어, 점수, 정답률은 항상 방금 읽은 state의 값이다. 이전 대화의 값을 쓰지 않는다.
   - state를 두 번 시도해도 읽지 못하면 `records.md` 마지막 줄의 현재 티어를 불러와 "(마지막 저장 기준)"을 붙인다. 그것도 없으면 티어를 확인하지 못했다고 쓴다.
3. 답변은 아래 모양으로만 보내고 멈춘다. 인사, 설명, 진행 과정은 쓰지 않는다.

> **아이언 3 · 40점** · 최근 20문제 정답률 65%
>
> **문제 제목**
> 문제 문장
>
> Emp(직원): EmpName 이름, Salary 연봉(만원), …
>
> 여기에 쿼리로 답하거나 [연습장](https://claude.ai/artifact/3XBdAgi8ysUyZEmfQETThB)에서 풀 수 있습니다.

## 사용자가 쿼리로 답하면
1. 최신 state를 다시 읽는다. 연습장에서 이미 풀어 `cur`가 바뀌었으면 새 문제를 보여 준다.
2. 답을 `answer.sql`에 그대로 저장하고 `grade`로 채점한다. 눈으로만 판단하지 않는다. "모름"이나 빈 답은 blank로 본다.
3. `app/guidelines/feedback.md`대로 원인과 점수를 정한다. 올릴지 내릴지는 답의 수준을 보고 직접 판단한다.
4. 다음 문제를 만든다. 약한 개념이 있으면 세 문제 중 하나는 그 개념으로 낸다. 최근 제목과 겹치지 않게 하고 `verify`를 통과시킨다.
5. `apply` 결과의 둘째 줄을 state에 `merge`한다(ifVersion 포함). 같은 호출에서 `data/users/<id>/a-<시각ms>`에 `{t: 현재 시각 ms, title, st, concept, ok, cause, delta: 점수 변화, d:'YYYY-MM-DD', ask, a, sql, summary, r}`를 `set`한다.
6. 한 번에 답한다.
   - **맞으면** `O`와 점수 변화만 쓰고 바로 다음 문제를 보여 준다.
   - **틀리면** 맞은 부분 한 문장 → 고칠 곳 표(구분, 쓴 내용, 고칠 내용) → 왜 틀렸는지 원리 → 고친 쿼리 → 점수 변화 → 다음 문제 순서로 쓴다.
   - 티어가 바뀌면 이유를 한 문장 덧붙인다.
7. 질문을 하면 문제를 넘기지 말고 질문에 답한다. 힌트를 먼저 주고, 정답은 요청할 때 준다.

## 풀이 기록을 GitHub에 남기기
저장소가 비공개일 때만 올린다. 이번 실행에서 처음 올리기 전에 `list_repos`로 visibility를 확인하고, public이면 올리지 않은 채 "저장소가 공개 상태라 기록을 올리지 않았습니다"라고 한 줄만 알린다. 사용자가 공개로 올려도 된다고 직접 말했으면 올린다.

`records.md` 한 파일의 끝에 한 문제당 한 줄만 추가한다. 기존 줄은 고치거나 다시 쓰지 않는다. 제출한 쿼리 전문, 문제 문장, 정답은 올리지 않는다. 이 대화에서 푼 문제는 **답할 때마다 바로** 올린다. PC와 휴대폰 모두 같다.

**답할 때마다** (점수를 DB에 저장한 뒤, 답변을 보내기 전에 한 명령으로)
1. 방금 푼 한 건을 `[{t, title, st, concept, ok, cause, delta, r, summary}]`로 `logs.json`(저장소 밖)에 적는다. `t`는 DB의 `a-` 문서와 같은 값을 쓴다.
2. `git pull --ff-only && node tools/export.js add <파일> && git add records.md && git commit -m "기록: YYYY-MM-DD <제목> O|X" && git push`
3. 실패하면 한 번만 다시 시도한다. 그래도 안 되면 답변 끝에 "기록 업로드 실패, 다음 문제 때 다시 올립니다"를 붙이고 다음 답 때 함께 올린다. 성공했으면 말하지 않는다.

**연습장 화면에서 푼 문제 가져오기** (첫 답을 처리할 때 한 번, 그리고 state의 `n`이 이 대화에서 센 것보다 클 때)
위 1번보다 먼저 `node tools/export.js last`의 값보다 `t`가 큰 문서를 `db_query`로 컬렉션 `data/users/<id>`에서 `t` 순서로 읽어 같은 파일에 함께 적는다. 나중에 하면 시각이 앞선 기록이 빠진다.

## 지침 변경 반영
문제를 먼저 보여 준 뒤, 사용자를 기다리게 하지 않는 범위에서 첫 실행 때 한 번만 한다.
1. 저장소 `app/`의 글자 파일(sql-asm.js 제외)과 `tools/quiz.js`를 연습장의 같은 파일과 비교한다. 이 문서는 연습장에 `ops.md`로 올라가 있다.
2. 저장소 쪽이 바뀌었으면 `node tests/check.js`를 실행하고, 통과하면 바뀐 파일만 `publish_files`로 게시한다(slug, base_version, mode patch). 공개 범위와 capabilities는 건드리지 않는다. 실패하면 게시하지 않고 알린다.

## "점검"이나 "내 레벨"이라고 하면
`data/users/<id>`의 `a-` 문서를 읽고 티어별 정답률, 자주 틀린 이유, 보완할 개념을 표로 보여 준다. 점수가 실력과 어긋나 보이면 `coach` 문서에 `{focus:[개념 최대 3개], adj:-100~100, note, at:현재 시각 ms}`를 저장한다. 연습장이 다음에 열릴 때 한 번 반영한다. 상위 %는 추정치라고 밝힌다.

## 지침을 고칠 때
- 출력 형식(JSON의 이름과 모양)은 `app/index.html`과 `tools/quiz.js`가 그대로 읽으므로 함께 고친다.
- `curriculum.json`은 29개 단계를 유지한다. 순서를 바꾸면 기존 기록이 어긋난다.
- 사용자가 요청하지 않은 보정은 제안만 한다.
