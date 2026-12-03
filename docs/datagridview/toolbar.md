# 툴바 <Badge type="tip" text="서버 확인" />

그리드 위에 검색창, 콤보, 버튼을 놓는 툴바입니다. DataGridView 에는 툴바용 생성자 옵션이 없고 `grid.setToolbar(JSON)` 으로만 만듭니다.

샘플: [03_toolbar.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/03_toolbar.html), [ToolbarActions.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/ToolbarActions.js)

::: info 근거
DataGridView.js 의 setToolbar, Tweakers.js 의 GeneratedToolbar. 호출부: ENOChgGovernanceUX, CfgBaseUX, ParameterizationSkeleton, IssueComponents.
:::

## 툴바 만들기

`setToolbar` 가 툴바 객체를 돌려주면, 그 화면 요소(`getContent()`)를 원하는 위치에 붙입니다.

```html
<div id="toolbar"></div>
<div id="grid"></div>
```

<<< @/../DataGridViewSample/03_toolbar.html#toolbar{js}

## entries 항목

항목 하나가 툴바 칸 하나입니다.

| 키 | 설명 |
| --- | --- |
| `id` | 항목 고유 id |
| `position` | `'near'` (왼쪽, 기본) / `'far'` (오른쪽) |
| `dataElements.typeRepresentation` | `'functionIcon'` (아이콘 버튼), `'string'` (입력칸), `'customEnumMember'` (콤보) 등 |
| `dataElements.label` / `tooltip` | 글자 / 툴팁 |
| `dataElements.displayLabel` | 라벨 글자를 같이 보일지 |
| `dataElements.icon` | `{ iconName: 'plus', fontIconFamily: 1 }` (1 = 3DS 폰트 아이콘) |
| `dataElements.value` | 입력칸, 콤보의 초기값 |
| `dataElements.possibleValues` | 콤보 목록 |
| `dataElements.action` | 버튼 클릭 시 호출 `{ module, func }` |
| `onNodeUpdate` | 입력칸, 콤보 값이 바뀔 때 호출 `{ module, func }` |

전체 키는 [툴바 (setToolbar)](/datagridview/api/toolbar) 에 있습니다. 만든 뒤 버튼을 비활성화하거나 값을 바꾸는 방법(`toolbar.updateNodeModel`)은 [GeneratedToolbar](/tweakers/generated-toolbar#항목-바꾸기) 에 있습니다.

## 동작 모듈 만들기

`action` 과 `onNodeUpdate` 는 함수를 직접 받지 않고 **AMD 모듈 이름 + 함수 이름** 으로 연결합니다. 툴바가 `require` 로 모듈을 불러서 함수를 호출합니다.

모듈은 함수들을 객체로 돌려주는 AMD 모듈입니다. 샘플은 `define('DS/DataGridViewSample/ToolbarActions', ['DS/TreeModel/TreeNodeModel'], function (TreeNodeModel) { return { ... }; })` 안에 함수를 둡니다. 버튼(`action`)은 누를 때 불립니다.

<<< @/../DataGridViewSample/ToolbarActions.js#addRow{js}

입력칸과 콤보(`onNodeUpdate`)는 값이 확정되면(Enter, 포커스 이동, 콤보 선택) 불립니다. 샘플은 검색어와 상태 두 조건으로 행을 보이기 / 숨기기 합니다.

<<< @/../DataGridViewSample/ToolbarActions.js#search{js}

<<< @/../DataGridViewSample/ToolbarActions.js#rowVisibility{js}

- `DS/DataGridViewSample/ToolbarActions` 는 AmdLoader 규칙상 `webapps/DataGridViewSample/ToolbarActions.js` 로 찾습니다. 앱에서는 자기 모듈 경로로 바꿉니다.
- 로더가 먼저 묶음 파일(`DataGridViewSample/DataGridViewSample.js`)을 찾고, 없으면 콘솔에 `Concatenated module ... not found` info 를 남긴 뒤 개별 파일을 로드합니다. 정상 동작입니다.

### 함수 인자 e

| 키 | 내용 |
| --- | --- |
| `e.context.executionContext` | 툴바를 만든 DataGridView (`grid.setToolbar` 를 호출한 객체) |
| `e.context.toolbar` | 툴바 |
| `e.context.nodeModel` | 클릭되거나 값이 바뀐 툴바 항목 |
| `e.context.value` | 툴바 항목을 처음 그릴 때의 값 (아래 경고) |

::: warning 바뀐 값은 e.context.value 가 아니라 nodeModel 에서 읽습니다
모듈 형태(`{ module, func }`)의 `onNodeUpdate` 에서 `e.context.value` 는 값이 바뀌어도 처음 값에 머뭅니다. 샘플 콤보를 `승인`, `작업중` 으로 바꿔도 `전체` 가 옵니다. 바뀐 값은 `e.context.nodeModel.getAttributeValue('data')` 로 읽습니다. (2025, 2026 동일. Tweakers.js 의 GeneratedToolbar 가 `e.context` 를 만들 때 값이 다르면 처음 만든 `e.context` 를 그대로 돌려줌)
:::

## 콤보 값 읽기와 초기화

툴바 항목을 `id` 로 찾아 `getAttributeValue('data')` 로 읽고, `updateNodeModel` 로 값을 넣습니다. 검색창(입력칸)도 같습니다.

```js
const toolbar = grid.getToolbar();
const status = toolbar.getNodeModelByID('statusFilter').getAttributeValue('data'); // '승인'
toolbar.updateNodeModel('statusFilter', { grid: { data: '전체' } });                // 처음 값으로
```

- `id` 는 `entries` 에 적은 `id` 입니다. 모르면 콘솔에서 `grid.getToolbar().items.getRoots().map(n => n._ID)` 로 봅니다.
- 읽은 값은 콤보 목록(`possibleValues`)의 값 그대로입니다. `value` 없이 만든 콤보는 고르기 전까지 `undefined` 입니다.
- `updateNodeModel` 은 화면의 콤보 글자도 바로 바꾸고, 그 항목의 `onNodeUpdate` 를 부릅니다.
- 값은 `{ grid: { data } }` 로 넘깁니다. `{ value }` 는 2025 에서 반영되지 않습니다 (2026 은 반영).

샘플의 새로고침 버튼은 검색창과 콤보를 처음 값으로 되돌립니다. 행 표시는 두 항목의 `onNodeUpdate`(`searchByPartNo`, `filterByStatus`)가 다시 적용합니다.

<<< @/../DataGridViewSample/ToolbarActions.js#resetView{js}

툴바 항목 전체를 처음 JSON 으로 다시 만들려면 [updateModel](/tweakers/generated-toolbar#추가와-삭제) 을 씁니다.

## 선택된 행 다루기

선택 정보는 TreeDocument 가 가지고 있습니다.

<<< @/../DataGridViewSample/ToolbarActions.js#deleteSelected{js}
