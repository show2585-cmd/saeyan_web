# 커미션 페이지와 DB 연결

아트머그 커미션 페이지(`https://saeyan.heysaeyan.workers.dev/3d-avatar/`)와 견적 계산기(`/calc/`)는 `https://heysaeyan.shop/api/commission-data`를 불러서 관리자 페이지에서 고친 값을 씁니다.

- 데이터 쪽: 이 저장소의 `api/commission-data.js`
- 페이지 쪽: `heysaeyan/commission` 저장소의 `character/3d-avatar/index.html`, `event-banner.js`, `character/calc/index.html`

## 관리자 페이지를 따라 바뀌는 것

- 보유 상품
- 세트와 단독 작업 가격 (아트머그 가격), 추가 옵션의 이름, 설명, 가격, 묶음 안 순서
- 숨기거나 준비중으로 바꾼 옵션 묶음은 빠짐
- 오픈 할인과 후기 할인: 가격 계산, 이벤트 배너, 후기 이벤트 안내 글
- 개인작의 판매중 / 예약중 / 판매완료
- 견적 계산기의 직거래 할인: 관리자 페이지의 아트머그 가격과 이 사이트 가격의 차이

## 커미션 저장소에서 직접 고쳐야 하는 것

- 새 작품, 작품 사진과 영상
- 새 옵션 묶음, 묶음 순서, 묶음 설명 글 (예: `첫 세팅 30,000원 별도`)
- `무료`, `상담 후 안내`처럼 금액이 아닌 줄
- Q&A

## 알아 둘 점

- 고친 내용은 1분쯤 뒤부터 나옵니다. 그 뒤 첫 방문자는 한 번 옛 값을 볼 수 있습니다.
- DB를 못 읽으면 커미션 페이지에 적혀 있는 값이 나옵니다. 그래서 기존 데이터와 `owned-items.js`는 지우지 마세요.
- 계산기는 `index.html`의 `const SETS = {`부터 `].filter(g => !g.hidden);`까지를 글자째 읽습니다. 이 두 줄은 바꾸지 마세요.
