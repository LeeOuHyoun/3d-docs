---
title: 그리드 고르기 창 (gridDialog)
---

# 그리드 고르기 창 (gridDialog) <Badge type="tip" text="로컬 실행 확인" />

다이얼로그를 띄워 그 안의 DataGridView 에서 행을 고르고, 아래쪽 `확인` / `취소` 단추를 누를 때 할 일을 함수로 넣는 레시피입니다.

- 레시피는 ENOVIA 원본에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/gridDialog/gridDialog.js` 파일 하나를 프로젝트 webapps 에 넣어서 씁니다. 안에서는 원본 `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/Controls/Button`, `DS/DataGridView/DataGridView` 만 부릅니다.
- 원본만으로 직접 만드는 방법(찾기 칸 포함)은 [다이얼로그 안에 DataGridView 넣기](/controls/dialog#다이얼로그-안에-datagridview-넣기) 에 있습니다.

소스: [gridDialog.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.js) · [gridDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.html) (바로 열어 보는 위젯) · [전체 소스](#전체-소스)

::: info 근거
Windows.js 의 Dialog (`height` 로 내용 영역 높이를 정함, 표준 버튼 `Ok` / `Cancel`, Esc 를 누르면 `Cancel` 단추를 누름, `close` 이벤트), ImmersiveFrame. TreeDocument 의 `getSelectedNodes`. OOTB 호출부: ENOSubscriptionMgmt 의 내 구독 목록 다이얼로그 (위젯 화면의 80% 크기, `minWidth: 675`, `minHeight: 500`, `resizableFlag: true`, 열 때마다 `new ImmersiveFrame()` 을 `document.body` 에 붙이고 `close` 에서 `destroy()`, 단추 `onClick` 안에서 `dialog.close()`). 동작은 2025, 2026 원본 webapps 를 내 PC 에서 띄워 확인했습니다 ([확인 상태](#확인-상태)).
:::

## 쓰는 법

`require(['DS/Recipes/gridDialog/gridDialog'], function (gridDialog) { ... })` 로 불러와서 `gridDialog.open` 을 부릅니다. 데모 위젯의 단추 처리 그대로입니다.

<<< @/../Recipes/gridDialog/gridDialog.html#open{js}

## open(options)

`width`, `height`, `minWidth`, `minHeight` 를 뺀 다섯 개는 모두 넣습니다.

| 옵션 | 값 | 설명 |
| --- | --- | --- |
| `title` | 문자열 | 다이얼로그 제목 |
| `columns` | DataGridView 컬럼 배열 | `dataIndex` 는 행 객체의 키입니다 |
| `rows` | 행 객체 배열 | `{ name: 'PRT-0001', title: '브라켓' }` 처럼 키와 값만 있으면 됩니다. 화면에 보이지 않는 키(`id` 같은)도 넣어 두면 그대로 돌아옵니다 |
| `onOk` | `function (picked, dialog)` | `확인` 단추를 누를 때. `picked` 는 고른 행 객체 배열이고, 고르지 않았으면 `[]` 입니다. 창은 `dialog.close()` 로 닫습니다 |
| `onCancel` | `function (dialog)` | `취소` 단추나 Esc 를 누를 때. 창은 `dialog.close()` 로 닫습니다 |
| `width` | 숫자 (px) | 생략 가능. 다이얼로그 너비. 빼면 위젯 화면의 80% (810 이하) |
| `height` | 숫자 (px) | 생략 가능. 내용 영역 높이(제목줄 제외). 빼면 위젯 화면의 80% |
| `minWidth` | 숫자 (px) | 생략 가능. 끌어서 줄일 수 있는 최소 너비. 빼면 675 와 `width` 중 작은 값 |
| `minHeight` | 숫자 (px) | 생략 가능. 끌어서 줄일 수 있는 최소 바깥 높이(제목줄 포함). 빼면 500 과 `height` 중 작은 값 |

## 화면 동작

OOTB(ENOSubscriptionMgmt 의 구독 목록 다이얼로그)와 같게 맞췄습니다.

- 크기는 `width`, `height` 를 주지 않으면 위젯 화면의 80% 이고 너비는 810 을 넘지 않습니다. 최소 크기는 `minWidth`, `minHeight` 를 주지 않으면 675 × 500 이고, 그보다 작은 `width`, `height` 를 주면 그 값까지 줄어듭니다. 모서리를 끌어 크기를 바꾸면 그리드도 따라 커집니다.
- 모달입니다. 열 때마다 `ImmersiveFrame` 을 `document.body` 에 붙이고, 닫히면 그리드와 함께 정리합니다.
- 행을 누르면 그 행이 골라지고, Ctrl / Shift 로 여러 행을 고릅니다. 셀이 아니라 행이 골라지도록 그리드에 `cellSelection: 'none'` 을 줍니다. 빼면 행을 눌러도 `picked` 가 `[]` 입니다.
- Esc 는 다이얼로그가 `취소` 단추를 누르므로 `onCancel` 이 불립니다. 제목줄 X 는 `onCancel` 없이 바로 닫힙니다.
- `onOk` 에서 `dialog.close()` 를 부르지 않으면 창이 열린 채 남습니다. 고른 값을 검사해서 잘못되었으면 알림만 띄우고 창을 둘 때 씁니다.

## 바꿔 쓰기

| 하고 싶은 일 | 방법 |
| --- | --- |
| 서버에서 받은 행을 보여 주기 | 받은 뒤에 엽니다. `requestParts().then(function (rows) { gridDialog.open({ ..., rows: rows }); })` |
| 한 행만 고르게 하기 | `gridDialog.js` 의 DataGridView 옵션에 `rowSelection: 'single'` 을 더합니다 |
| 그리드 위에 찾기 칸 두기 | [다이얼로그 안에 DataGridView 넣기](/controls/dialog#다이얼로그-안에-datagridview-넣기) 의 찾기 칸 예제를 따릅니다 |
| 행을 고르기 전까지 `확인` 끄기 | 같은 절의 `getXSO().onPostAdd` / `onPostRemove` 를 따릅니다 |

## 확인 상태

2025, 2026 원본 webapps 를 `npm run samples` 로 띄우고 [gridDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.html) 을 Edge 로 열어 확인했습니다. 두 버전 결과가 같았습니다. ENOVIA 서버에서는 아직 확인하지 않았습니다.

| 확인한 것 | 결과 |
| --- | --- |
| 1200 × 800 위젯에서 열기 | 다이얼로그 812 × 613, 그리드 높이 521px, 6행 모두 보임, 아래쪽에 `확인`, `취소` |
| 모서리를 끌어 키우기 | 932 × 707, 그리드 높이 615px 로 따라 커짐 |
| 700 × 500 위젯에서 열기 | 677 × 500 (최소 크기) |
| PRT-0003 을 누르고 Ctrl + PRT-0005 → `확인` | 콘솔에 `확인 클릭` 과 두 행 객체(`id` 포함). 창과 ImmersiveFrame 이 모두 정리됨 |
| PRT-0002 를 누른 뒤 PRT-0006 을 누름 → `확인` | PRT-0006 한 행만 넘어옴 |
| 아무것도 고르지 않고 `확인` | `확인 클릭 []` |
| `취소`, Esc | `취소 클릭`, 창 닫힘 |
| 제목줄 X | `onCancel` 없이 닫힘, ImmersiveFrame 정리됨 |
| `cellSelection: 'none'` 을 뺐을 때 | 행을 눌러도 `확인` 에서 `[]` |

## 전체 소스

<<< @/../Recipes/gridDialog/gridDialog.js
