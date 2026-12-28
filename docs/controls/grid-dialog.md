---
title: 그리드 선택 창 (gridDialog)
---

# 그리드 선택 창 (gridDialog) <Badge type="tip" text="로컬 실행 확인" />

목록에서 행을 골라 받는 선택 창을 띄우는 레시피입니다. 다이얼로그 안에 DataGridView 를 넣고, 아래쪽 `확인` / `취소` 버튼을 누를 때 실행할 함수를 전달합니다.

- 레시피는 ENOVIA 에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/gridDialog/gridDialog.js` 파일 하나를 3DSpace 의 webapps 에 넣어서 씁니다. 내부에서는 OOTB 모듈 `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/Controls/Button`, `DS/DataGridView/DataGridView`, `DS/TreeModel/TreeDocument`, `DS/TreeModel/TreeNodeModel` 을 불러옵니다.
- 기능이 비슷한 [`DialogUtils.pickRows`](/controls/dialog-utils#목록에서-고르기) 는 `onCancel` 을 생략할 수 있고, 만든 Dialog 를 반환하며, 그 밖의 Dialog 옵션도 받습니다. `gridDialog` 는 파일 하나만 넣으면 됩니다.
- OOTB 모듈만으로 직접 만드는 방법(찾기 입력란 포함)은 [다이얼로그 안에 DataGridView 넣기](/controls/dialog#다이얼로그-안에-datagridview-넣기) 에 있습니다.

소스: [gridDialog.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.js) · [gridDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.html) (바로 열어 보는 위젯) · [전체 소스](#전체-소스)

## 쓰는 법

`require(['DS/Recipes/gridDialog/gridDialog'], function (gridDialog) { ... })` 로 불러와서 `gridDialog.open` 을 호출합니다. 아래는 데모 위젯에서 버튼을 누르면 실행되는 코드입니다.

<<< @/../Recipes/gridDialog/gridDialog.html#open{js}

## open(options)

`width`, `height`, `minWidth`, `minHeight` 를 뺀 다섯 개는 모두 필수입니다.

| 옵션 | 값 | 설명 |
| --- | --- | --- |
| `title` | 문자열 | 다이얼로그 제목 |
| `columns` | DataGridView 컬럼 배열 | `dataIndex` 는 행 객체의 키입니다 |
| `rows` | 행 객체 배열 (Promise 는 안 됨) | `{ name: 'PRT-0001', title: '브라켓' }` 처럼 키와 값만 있으면 됩니다. 화면에 보이지 않는 키(`id` 같은)도 넣어 두면 `picked` 에 그대로 들어 있습니다 |
| `onOk` | `function (picked, dialog)` | `확인` 버튼을 누를 때. `picked` 는 고른 행 객체 배열이고, 고르지 않았으면 `[]` 입니다. 창은 `dialog.close()` 로 닫습니다 |
| `onCancel` | `function (dialog)` | `취소` 버튼이나 Esc 를 누를 때. 창은 `dialog.close()` 로 닫습니다 |
| `width` | 숫자 (px) | 생략 가능. 다이얼로그 너비. 빼면 위젯 화면의 80% (810 이하) |
| `height` | 숫자 (px) | 생략 가능. 제목줄을 뺀 창 높이(버튼 줄 포함). 빼면 위젯 화면의 80% |
| `minWidth` | 숫자 (px) | 생략 가능. 드래그로 줄일 수 있는 최소 너비. 빼면 675 와 `width` 중 작은 값 |
| `minHeight` | 숫자 (px) | 생략 가능. 드래그로 줄일 수 있는 최소 바깥 높이(제목줄 포함). 빼면 500 과 `height` 중 작은 값 |

## 화면 동작

OOTB(ENOSubscriptionMgmt 의 구독 목록 다이얼로그)와 똑같이 동작하도록 맞췄습니다.

- 크기는 `width`, `height` 를 주지 않으면 위젯 화면의 80% 이고 너비는 810 을 넘지 않습니다. 최소 크기는 `minWidth`, `minHeight` 를 주지 않으면 675 × 500 이고, 그보다 작은 `width`, `height` 를 주면 그 값까지 줄어듭니다. 모서리를 드래그해 크기를 바꾸면 그리드도 따라 커집니다.
- 모달입니다. 열 때마다 `ImmersiveFrame` 을 `document.body` 에 붙이고, 닫히면 그리드와 함께 정리합니다.
- 행을 누르면 그 행이 선택되고, Ctrl / Shift 로 여러 행을 선택합니다. 셀이 아니라 행이 선택되도록 그리드에 `cellSelection: 'none'` 을 줍니다. 빼면 행을 눌러도 `picked` 가 `[]` 입니다.
- Esc 를 누르면 `취소` 버튼을 누른 것과 같아서 `onCancel` 이 호출됩니다. 제목줄 X 를 누르면 `onCancel` 을 호출하지 않고 바로 닫습니다.
- `onOk` 에서 `dialog.close()` 를 호출하지 않으면 창이 열린 채 남습니다. 고른 값이 잘못되었을 때 경고 메시지만 띄우고 창을 그대로 둘 수 있습니다.

## 바꿔 쓰기

| 하고 싶은 일 | 방법 |
| --- | --- |
| 서버에서 받은 행을 보여 주기 | 받은 뒤에 엽니다. `requestParts().then(function (rows) { gridDialog.open({ ..., rows: rows }); })` |
| 한 행만 고르게 하기 | `gridDialog.js` 의 DataGridView 옵션에 `rowSelection: 'single'` 을 더합니다 |
| 그리드 위에 찾기 입력란 두기 | [다이얼로그 안에 DataGridView 넣기](/controls/dialog#다이얼로그-안에-datagridview-넣기) 의 찾기 입력란 예제를 따릅니다 |
| 행을 고르기 전까지 `확인` 비활성화하기 | 위와 같은 절의 `getXSO().onPostAdd` / `onPostRemove` 를 따릅니다 |

## 확인 상태

2025, 2026 webapps 를 서버 없이 띄워 [gridDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/gridDialog/gridDialog.html) 을 실행했고, 두 버전의 결과가 같습니다. ENOVIA 서버와 3DDashboard 위젯 안에서의 실행은 아직 확인하지 않았습니다.

## 전체 소스

<<< @/../Recipes/gridDialog/gridDialog.js
