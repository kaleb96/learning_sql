# learning_sql

SQL Server 쿼리를 문답으로 연습하며 티어를 올리는 연습장입니다. 화면에는 티어, 문제, 답안 칸만 있습니다. 제출하면 실제로 실행해 채점하고, Claude가 틀린 이유를 설명한 뒤 실력에 맞는 다음 문제를 냅니다.

- 연습장: https://claude.ai/artifact/3XBdAgi8ysUyZEmfQETThB (비공개)
- 시작: Claude의 예약 작업 "SQL 티어 연습"에서 지금 실행. 그 대화에서 바로 답하거나 연습장에서 푼다.

## 고치고 싶을 때

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 문제 난이도, 문장, 형식 | `app/guidelines/generate.md` |
| 해설 방식, 원인 분류, 점수 기준 | `app/guidelines/feedback.md` |
| 단계별 개념과 요구 수준(29단계) | `app/curriculum.json` |
| 승급 점수, 점수 범위, 마스터 이후 기준 | `app/tier.json` |
| 화면 | `app/index.html` |
| 대화에서 풀 때의 진행 방식 | `.claude/skills/learning-sql/SKILL.md`, `tools/quiz.js` |
| 연습 데이터, 실행·채점 | `app/engine.js`, `app/worker.js` |
| Claude를 쓸 수 없을 때의 기본 문제 | `app/bank.js`, `app/bank-map.json` |

고친 뒤 `node tests/check.js`가 통과하는지 확인하고 main에 올리면, 다음 예약 작업 실행 때 연습장에 반영됩니다.

## 풀이 기록

저장소가 비공개일 때 `records/`에 자동으로 쌓입니다. 예약 작업 대화에서 푼 문제는 답할 때마다 바로 올라가고, 연습장 화면에서 푼 문제는 다음에 그 대화에서 답할 때 함께 올라갑니다.

- `records/README.md`: 현재 티어와 난이도별 정답률
- `records/오답노트.md`: 최근 틀린 문제 50개와 이유
- `records/YYYY-MM.csv`: 한 문제에 한 줄

## 동작 순서

1. 현재 단계, 약한 개념, 한 단계 위의 문제를 한 번에 세 개 만든다.
2. 정답 쿼리를 서로 다른 데이터 두 벌에서 실행해 오류, 빈 결과, 동점 처리 누락이 없는 문제만 낸다.
3. 제출한 쿼리의 결과를 정답 결과와 비교한다. 다른 방식으로 써도 결과가 같으면 정답이다.
4. Claude가 해설을 쓰고, 답에 드러난 실력에 따라 점수를 정한다. 맞으면 O만 표시한다. 문제 수 제한은 없다.

상위 %는 리그 오브 레전드 랭크 분포를 빌린 추정치이며 DB 사용자 통계가 아닙니다. `app/sql-asm.js`는 sql.js 1.10.3(MIT)입니다.
