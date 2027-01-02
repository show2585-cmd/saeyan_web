# 커미션 페이지를 DB에 연결하기

대상: 아트머그 커미션 페이지 `https://saeyan.heysaeyan.workers.dev/3d-avatar/`의 `index.html`을 고치는 분

아래 네 곳을 고쳐서 배포하면 보유 상품, 가격, 옵션, 할인을 Supabase에서 읽습니다.
DB를 못 읽으면 지금 페이지에 적혀 있는 값이 그대로 나오므로, 기존 데이터와 `owned-items.js`는 지우지 마세요.

## 1. 데이터 불러오기

`/* ───── 여기만 고치면 되는 데이터 ───── */`가 있는 `<script>` **바로 위**에 한 줄을 넣습니다.

```html
<script src="https://heysaeyan.shop/api/commission-data"></script>
```

## 2. 할인

두 줄을 이렇게 바꿉니다.

```js
const OPEN_DISCOUNT = window.SAEYAN_DB?.openDiscount ?? 10000;
const REVIEW_DISCOUNT = window.SAEYAN_DB?.reviewDiscount ?? 10000;
```

## 3. 가격과 옵션

`const GROUPS = [ ... ].filter(g => !g.hidden);` **바로 아래**에 한 줄을 넣습니다.

```js
window.SAEYAN_DB?.applyPrices(SETS, GROUPS);
```

## 4. 보유 상품

`<script src="owned-items.js"></script>` **바로 아래**에 한 줄을 넣습니다.

```html
<script>window.SAEYAN_DB?.applyItems();</script>
```

## 알아 둘 점

- DB에서 고친 내용은 1분쯤 뒤부터 나옵니다. 그 뒤 첫 방문자는 한 번 옛 값을 볼 수 있습니다.
- 세트와 단독 작업은 `artmug_price`, 추가 옵션은 `price`를 씁니다. 추가 옵션 가격은 두 사이트가 같습니다.
- `무료`, `상담 후 안내`처럼 금액이 아닌 줄과 묶음 설명 글은 페이지에 적힌 대로 나옵니다.
- 할인 금액을 바꾸면 `event-banner.js`의 문구와 후기 이벤트 설명 글은 직접 고쳐야 합니다.
