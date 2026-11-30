---
title: 그리드 고르기 창 (gridDialog)
---

# 그리드 고르기 창 (gridDialog) <Badge type="tip" text="로컬 실행 확인" />

다이얼로그를 띄우고 그 안의 DataGridView 에서 행을 골라 돌려받는 레시피입니다. 부품 고르기, 담당자 고르기처럼 "목록에서 골라서 넣기" 화면을 함수 한 줄로 엽니다.

- 레시피는 ENOVIA 원본에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/gridDialog/gridDialog.js` 파일 하나를 프로젝트 webapps 에 넣어서 씁니다. 안에서는 원본 `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/DataGridView/DataGridView` 만 부릅니다.
- 원본만으로 직접 만드는 방법은 [다이얼로그 안에 DataGridView 넣기](/controls/dialog#다이얼로그-안에-datagridview-넣기) 에 있습니다.

소스: [gridDialog.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.js) · [gridDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.html) (바로 열어 보는 위젯) · [전체 소스](#전체-소스)

::: info 근거
Windows.js 의 Dialog (`height` 로 내용 영역 높이를 정함, 표준 버튼 `Ok` / `Cancel`, `close` 이벤트), ImmersiveFrame. DataGridView.js 의 `displayModalLoader` / `removeModalLoader`, TreeDocument 의 `getXSO().onPostAdd` / `onPostRemove`. OOTB 호출부: ENOSubscriptionMgmt 의 내 구독 목록 다이얼로그 (위젯 화면의 80% 크기, `minWidth: 675`, `minHeight: 500`, `resizableFlag: true`, 열 때마다 `new ImmersiveFrame()` 을 `document.body` 에 붙이고 `close` 에서 `destroy()`). 동작은 2025, 2026 원본 webapps 를 내 PC 에서 띄워 확인했습니다 ([확인 상태](#확인-상태)).
:::

## 한눈에 보기

| 하고 싶은 일 | 코드 |
| --- | --- |
| 하나 고르기 | `gridDialog.open({ title, columns, rows }).then((picked) => ...)` |
| 여러 개 고르기 | `gridDialog.open({ ..., multiSelect: true })` |
| 위에 찾기 칸 두기 | `gridDialog.open({ ..., filter: '품번, 품명' })` |
| 서버에서 받아 와서 보여 주기 | `gridDialog.open({ ..., rows: () => 조회함수() })` |
| 확인 / 취소를 누를 때 할 일 넣기 | `gridDialog.open({ ..., onOk: (picked, dialog) => { ...; dialog.close(); }, onCancel: (dialog) => { ...; dialog.close(); } })` |
| 확인 단추 글자 바꾸기 | `gridDialog.open({ ..., okLabel: '추가' })` |
| 취소했는지 알기 | `picked` 가 `undefined` |

## 불러오기

```js
require(['DS/Recipes/gridDialog/gridDialog'], function (gridDialog) {
  gridDialog.open({ title: '부품 선택', columns: columns, rows: rows }).then(function (picked) {
    // picked: 고른 행 배열, 취소하면 undefined
  });
});
```

## open(options)

다이얼로그를 열고 Promise 를 돌려줍니다. 사용자가 확인을 누르면 고른 행 배열로, 취소, Esc, 제목줄 X 로 닫으면 `undefined` 로 끝납니다.

| 옵션 | 값 | 설명 |
| --- | --- | --- |
| `title` | 문자열 | 다이얼로그 제목 |
| `columns` | DataGridView 컬럼 배열 | `dataIndex` 는 행 객체의 키입니다. 예: `{ text: '품번', dataIndex: 'name', width: 140 }` |
| `rows` | 행 객체 배열, Promise, 또는 Promise 를 돌려주는 함수 | 행 객체는 `{ name: 'PRT-0001', title: '브라켓' }` 처럼 키와 값만 있으면 됩니다. Promise 면 받는 동안 그리드에 로딩 표시가 덮입니다 |
| `multiSelect` | `true` / 없음 | `true` 면 여러 행을 고릅니다 (Ctrl, Shift). 없으면 한 행만 |
| `filter` | 문자열 / `true` / 없음 | 위에 찾기 칸을 둡니다. 문자열이면 찾기 칸의 안내 글자입니다. 입력한 글자가 컬럼 값 어디든 들어 있는 행만 남깁니다 (대소문자 무시) |
| `onOk` | `function (picked, dialog)` | 확인 단추를 누를 때 부릅니다. `picked` 는 고른 행 배열, `dialog` 는 이 다이얼로그. 창은 이 함수가 `dialog.close()` 로 닫습니다. 없으면 바로 닫힙니다 |
| `onCancel` | `function (dialog)` | 취소 단추를 누를 때 부릅니다. 창은 이 함수가 `dialog.close()` 로 닫습니다. 없으면 바로 닫힙니다. Esc 를 눌러도 불립니다 (다이얼로그가 취소 단추를 누름). 제목줄 X 로 닫을 때는 불리지 않습니다 |
| `okLabel` | 문자열 | 확인 단추 글자. 없으면 `확인` |
| `cancelLabel` | 문자열 | 취소 단추 글자. 없으면 `취소` |
| `width`, `height` | 숫자 (px) | 크기를 직접 정할 때. 없으면 OOTB 처럼 위젯 화면의 80% |

돌려받는 값은 `rows` 에 넣은 행 객체 그대로입니다. 화면에 보이지 않는 키(`id` 같은)도 행 객체에 넣어 두면 그대로 돌아옵니다.

```js
// 받은 값 (multiSelect: true 로 두 행을 골랐을 때)
[
  { id: 'p1', name: 'PRT-0001', title: '브라켓', state: 'IN_WORK', owner: '김철수' },
  { id: 'p6', name: 'PRT-0006', title: '볼트', state: 'IN_WORK', owner: '이영희' }
]
```

`rows` 의 Promise 가 실패하면 다이얼로그를 닫고, `open` 이 돌려준 Promise 도 같은 오류로 실패합니다.

## 예제

예제의 `PARTS` 와 `COLUMNS` 는 아래와 같습니다.

```js
const PARTS = [
  { id: 'p1', name: 'PRT-0001', title: '브라켓', state: 'IN_WORK', owner: '김철수' },
  { id: 'p2', name: 'PRT-0002', title: '샤프트', state: 'FROZEN', owner: '이영희' }
];
const COLUMNS = [
  { text: '품번', dataIndex: 'name', width: 140 },
  { text: '품명', dataIndex: 'title', width: 160 },
  { text: '상태', dataIndex: 'state', width: 110 },
  { text: '담당자', dataIndex: 'owner', width: 110 }
];
```

### 하나 고르기와 확인 / 취소 단추 함수

아래쪽 `확인`, `취소` 단추를 누를 때 할 일을 `onOk`, `onCancel` 에 넣습니다. 이 예제는 콘솔에 찍고 창을 닫습니다. OOTB 다이얼로그도 단추의 `onClick` 안에서 `dialog.close()` 를 직접 부릅니다.

<<< @/../Recipes/gridDialog/gridDialog.html#pickOne{js}

### 여러 개 고르기와 찾기 칸

<<< @/../Recipes/gridDialog/gridDialog.html#pickMany{js}

### 서버에서 받아 와서 보여 주기

`rows` 에 함수를 주면 다이얼로그를 띄운 뒤에 부릅니다. 받는 동안 그리드에 로딩 표시가 덮이고, 받으면 행이 채워집니다. 실제 화면에서는 `setTimeout` 자리에 [WAFData 호출](/uwa/request) 이 들어갑니다.

<<< @/../Recipes/gridDialog/gridDialog.html#pickServer{js}

## 화면 동작

OOTB(ENOSubscriptionMgmt 의 구독 목록 다이얼로그)와 같게 맞췄습니다.

- 크기는 위젯 화면의 80% 입니다. 너비가 800 을 넘으면 810 으로 고정하고, 최소 675 × 500 입니다. 모서리를 끌어 크기를 바꾸면 그리드도 따라 커집니다.
- 모달입니다. 열 때마다 `ImmersiveFrame` 을 `document.body` 에 붙이고, 닫을 때 그리드와 함께 정리합니다.
- 아래쪽에 `확인`, `취소` 단추가 있습니다. 확인 단추는 행을 하나 이상 고르기 전까지 꺼져 있습니다.
- `onOk` 에서 `dialog.close()` 를 부르지 않으면 창이 열린 채로 남습니다. 고른 값을 검사해서 잘못되었으면 알림만 띄우고 창을 두는 데 씁니다. 이때 `open` 의 Promise 는 아직 끝나지 않고, 나중에 취소하면 `undefined` 로 끝납니다.
- 찾기 칸은 그리드 위 40px 자리에 둡니다 (OOTB 도 그리드를 `top` 으로 내려 툴바 자리를 둠).

## 주의

- 위젯 안에서 씁니다. 크기를 `widget.getViewportDimensions()` 로 정합니다.
- 행 수가 아주 많으면(수천 행 이상) 서버에서 걸러 받아 넣습니다. 찾기 칸은 받아 둔 행만 거릅니다.
- 고른 뒤 할 일(서버에 연결 요청 등)은 `then` 안에서 합니다. 다이얼로그는 이미 닫혀 있습니다.

## 확인 상태

2025, 2026 원본 webapps 를 `npm run samples` 로 띄우고 [gridDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.html) 을 Edge 로 열어 확인했습니다. 두 버전 결과가 같았습니다. ENOVIA 서버에서는 아직 확인하지 않았습니다.

| 확인한 것 | 결과 |
| --- | --- |
| 1200 × 800 위젯에서 열기 | 다이얼로그 812 × 613, 그리드 높이 521px, 6행 모두 보임 |
| 700 × 500 위젯에서 열기 | 최소 크기 677 × 500 |
| 고르기 전 / 후 | 확인 단추 꺼짐 → 켜짐. 한 행만 고르는 창에서 다른 행을 누르면 고른 행이 바뀜 |
| 확인 | 고른 행 객체를 돌려받음. 다이얼로그와 ImmersiveFrame 이 모두 정리됨 |
| 취소, 제목줄 X | `undefined` 를 돌려받음. ImmersiveFrame 이 정리됨 |
| `onOk`, `onCancel` (데모의 하나 고르기) | 콘솔에 `확인 클릭 [고른 행]`, `취소 클릭` 이 찍히고 창이 닫힘. 단추 글자는 영어 화면에서도 `확인`, `취소` |
| Esc, 제목줄 X 와 `onCancel` | Esc 는 `onCancel` 을 부름. 제목줄 X 는 부르지 않고 바로 닫힘. 둘 다 `undefined` 를 돌려받음 |
| `onOk` 가 창을 닫지 않을 때 | 확인 뒤에도 창이 열려 있음. 이어서 취소하면 `undefined` 를 돌려받음 |
| 여러 개 (Ctrl + 누르기) | 두 행을 돌려받음. 확인 단추 글자 `추가` |
| 찾기 칸에 `김철` | 담당자가 김철수인 두 행만 남음, 지우면 다시 6행 |
| 서버 조회 (1초 뒤 응답) | 받는 동안 로딩 표시, 받은 뒤 6행 |
| 서버 조회 실패 | 다이얼로그가 닫히고 `open` 의 Promise 가 같은 오류로 실패 |

## 전체 소스

<<< @/../Recipes/gridDialog/gridDialog.js
