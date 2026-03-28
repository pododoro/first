# Coffee Advisor MVP

PRD 기준으로 만든 Next.js MVP입니다.

## Run

```bash
npm install
npm run dev
```

## Core Flows

- 원두 카드 생성 및 기준 레시피 저장
- 기준 레시피 기준으로 추출 기록 남기기
- 규칙 기반 다음 액션 1개 추천
- 원두별 기록 보기
- 만족도 높은 레시피 다시 내리기

## Storage

- 브라우저 `localStorage`
- 첫 실행 시 샘플 원두 3개 자동 시드
- 홈에서 `내 원두로 시작`을 누르면 샘플을 비우고 실제 데이터로 시작 가능
- 홈에서 `샘플 다시 불러오기`와 `로컬 데이터 비우기` 가능
