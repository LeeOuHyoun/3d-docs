---
title: 콤보박스에 서버 목록 넣기
---

# 콤보박스에 서버 목록 넣기 <Badge type="tip" text="로컬 실행 확인" />

콤보박스(펼친 목록에서 값을 고르는 입력 컨트롤)의 목록을 서버(API)에서 받아 넣는 방법입니다. 경우마다 가장 간단한 방법을 하나씩 적었습니다. 단독 콤보박스(`DS/Controls/ComboBox`)와 DataGridView 셀의 콤보를 함께 다룹니다.

## 한눈에 보기

| | 화면을 열 때 한 번 받기 | 드롭다운을 열 때 받기 |
| --- | --- | --- |
| **단독 콤보박스** | `combo.elementsList = 목록` → `combo.value = 값` ([예제](#화면을-열-때-한-번-받기)) | `preDropdown` 이벤트에서 같은 대입 ([예제](#드롭다운을-열-때-받기)) |
| **그리드 셀 콤보** | 컬럼의 `semantics` 를 바꾸고 `grid.updateColumnView(...)` ([예제](#화면을-열-때-한-번-받기-1)) | `lazyComboColumn(request)` ([예제](#드롭다운을-열-때-받기-1)) |

아래 예제에서 `requestStatuses()`, `requestAllowedStatuses()`, `requestOwners()`, `requestItems()` 는 이미 만들어 둔 서버 호출 함수이고 Promise 를 반환한다고 가정합니다. 목록은 `[{ label: '작업중', value: 'WIP' }, ...]` 또는 `['BOLT', 'NUT']` 형태입니다.

## 꼭 알아 둘 세 가지

**1. 목록이 먼저, 값은 그 다음입니다.** 목록이 비어 있을 때 넣은 `value` 는 무시됩니다. 생성자에 `value` 만 넣어도 마찬가지입니다. 목록을 넣은 **뒤에** 값을 넣습니다. 하나만 고르는 콤보는 생성자에 `elementsList` 와 `value` 를 함께 넣어도 됩니다.

**2. 콤보박스는 "선택 없음" 을 허용해 두지 않으면 첫 항목을 선택한 것으로 처리합니다.** 그래서 목록을 넣는 순간 첫 항목이 선택되고 `change` 가 발생합니다. 그 뒤에 사용자가 첫 항목을 고르면 값이 바뀌지 않은 것으로 판단해 `change` 가 발생하지 않습니다.

| 대상 | "선택 없음" 을 허용하는 방법 |
| --- | --- |
| 단독 콤보박스 | 만들 때 `reachablePlaceholderFlag: true` 를 지정 (검색을 끈 콤보, 곧 `enableSearchFlag: false` 에서 꼭 필요) |
| 그리드 셀 콤보 | 빈 값을 `''` 가 아니라 `undefined` 로 넣음 (그리드는 셀 값이 `undefined` 일 때 위 옵션을 켬) |

**3. 단독 콤보박스의 목록을 바꾸면 선택은 값이 아니라 위치(몇 번째 항목인지)를 기준으로 유지됩니다.** 두 번째 항목을 골라 둔 콤보의 목록을 바꾸면, 새 목록의 두 번째 항목이 선택됩니다. 그래서 목록을 바꾼 뒤에는 값을 다시 넣습니다. 새 목록에 없는 값은 넣어도 무시되어 다른 항목이 선택된 채로 남으므로, 먼저 `undefined` 로 비우고 넣습니다.

## 단독 콤보박스

서버에서 받은 목록을 넣는 콤보박스는 아래 두 옵션을 함께 지정해 만듭니다.

| 옵션 | 지정하면 | 지정하지 않으면 |
| --- | --- | --- |
| `reachablePlaceholderFlag: true` | 목록을 넣어도 아무것도 선택되지 않음. `combo.value = undefined` 로 선택을 비울 수 있음 | `enableSearchFlag: false` 로 만든 콤보는 목록을 넣는 순간 첫 항목이 선택되고, 선택을 비울 수도 없음 |
| `fireOnlyFromUIInteractionFlag: true` | `change` 같은 이벤트가 **사용자가 조작했을 때만** 발생함 | 코드에서 목록이나 값을 넣을 때도 `change` 가 발생함 |

`enableSearchFlag` (입력해서 목록 거르기)는 기본값이 `true` 이고, 이때는 `reachablePlaceholderFlag` 가 자동으로 켜집니다. 검색을 끈(`enableSearchFlag: false`) 콤보에서만 꺼져 있어서 첫 항목이 선택됩니다. 어느 쪽이든 똑같이 동작하도록 항상 지정해 둡니다.

### 화면을 열 때 한 번 받기

```js
const status = new ComboBox({
  placeholder: '상태 선택',
  reachablePlaceholderFlag: true,
  fireOnlyFromUIInteractionFlag: true
}).inject(container);

status.addEventListener('change', function () {
  console.log(status.value);
});

requestStatuses().then(function (statuses) {
  status.elementsList = statuses;
  status.value = 'REVIEW';
});
```

- 응답이 오기 전에는 플레이스홀더(입력란 안내 문구, `placeholder`)만 보입니다. 그동안 사용자가 열면 빈 목록이 보이고, 응답이 오면 열린 채로 목록이 채워집니다.
- 저장된 값이 없으면 `status.value = ...` 줄을 뺍니다. 아무것도 선택되지 않은 채로 남습니다.
- 고른 값은 `status.value` (`'REVIEW'`), 화면에 보이는 라벨은 `status.label` (`'검토중'`) 입니다.

### 드롭다운을 열 때 받기

`preDropdown` 은 목록이 열리기 직전에 발생합니다. 그때 요청을 보내고, 응답이 오면 목록을 넣습니다.

```js
const owner = new ComboBox({
  elementsList: [{ label: '김철수', value: 'kcs' }],
  value: 'kcs',
  enableSearchFlag: false,
  reachablePlaceholderFlag: true,
  fireOnlyFromUIInteractionFlag: true
}).inject(container);

let ownersLoading = null;

owner.addEventListener('preDropdown', function () {
  if (ownersLoading) {
    return;
  }
  ownersLoading = requestOwners().then(function (owners) {
    const value = owner.value;
    owner.elementsList = owners;
    owner.value = undefined;
    owner.value = value;
  }).finally(function () {
    ownersLoading = null;
  });
});
```

- 열 때 받는 콤보는 검색을 끕니다(`enableSearchFlag: false`). 검색을 켜 두면 글자를 입력해도 목록이 열리는데, `fireOnlyFromUIInteractionFlag: true` 인 콤보는 이때 `preDropdown` 이 발생하지 않아 목록을 받지 못합니다.
- 목록을 받기 전에도 현재 값을 보여 주려면, 처음에 **현재 값 하나만 들어 있는 목록**을 넣어 둡니다 (위의 `elementsList`, `value`). 현재 값이 없으면 둘 다 빼고 `placeholder` 를 넣습니다.
- 목록은 바로 열리고, 응답이 오면 열린 채로 전체 목록으로 바뀝니다. 키보드(Enter, Space)로 열어도 같습니다.
- 목록을 넣은 뒤 선택을 비우고 `owner.value = value` 로 값을 다시 넣습니다 (꼭 알아 둘 세 가지의 3 번). 받은 목록에 현재 값이 없으면 아무것도 선택되지 않은 채로 남습니다. 현재 값을 계속 보여 주려면 받은 목록에 현재 값을 추가해서 넣습니다.
- `ownersLoading` 은 응답을 기다리는 동안 요청을 또 보내지 않게 하는 변수입니다. 사용자가 닫았다가 다시 열 수 있고, `fireOnlyFromUIInteractionFlag: true` 를 지정하지 않은 콤보는 열려 있을 때 목록을 넣으면 `preDropdown` 이 **한 번 더** 발생합니다.
- 이 예제는 열 때마다 새로 받습니다. 처음 열 때 한 번만 받으려면 `.finally` 를 `.catch` 로 바꿉니다. 요청이 실패했을 때만 다음에 열 때 다시 받습니다.
- 여러 개를 고르는 콤보(`multiSelFlag: true`)에는 이 방법을 쓰지 않습니다. 열린 채로 목록이 바뀐 뒤에 사용자가 Esc 로 닫으면 선택이 모두 지워집니다. 목록을 [화면을 열 때 한 번](#화면을-열-때-한-번-받기) 받습니다.

### 앞 콤보에 따라 목록 바꾸기

"분류" 를 고르면 "품목" 목록이 바뀌는 경우입니다.

```js
const category = new ComboBox({
  elementsList: ['BOLT', 'NUT', 'WASHER'],
  placeholder: '분류',
  reachablePlaceholderFlag: true,
  fireOnlyFromUIInteractionFlag: true
}).inject(container);

const item = new ComboBox({
  placeholder: '품목',
  reachablePlaceholderFlag: true,
  fireOnlyFromUIInteractionFlag: true
}).inject(container);

category.addEventListener('change', function () {
  const selected = category.value;
  requestItems(selected).then(function (items) {
    if (category.value !== selected) {
      return;
    }
    item.elementsList = items;
    item.value = undefined;
  });
});
```

- `item.value = undefined` 로 앞에서 골랐던 품목을 비웁니다. 이 줄이 없으면 새 목록에서 같은 위치에 있는 항목이 선택됩니다.
- `category.value !== selected` 조건은 분류를 연달아 바꿨을 때를 대비한 것입니다. 먼저 보낸 요청의 응답이 늦게 오면 무시합니다.

## 그리드 셀 콤보

그리드 셀의 콤보는 컬럼의 `typeRepresentation: 'customEnumMember'` 와 `semantics.possibleValues` 로 만듭니다 ([셀 타입](/datagridview/cell-types#콤보박스-하나-선택)).

### 화면을 열 때 한 번 받기

모든 행이 같은 목록을 쓰는 경우입니다. 빈 목록으로 그리드를 먼저 표시하고, 응답이 오면 컬럼의 목록을 바꾼 뒤 그 컬럼을 다시 그립니다.

```js
const grid = new DataGridView({
  treeDocument: treeDocument,
  columns: [
    { text: '번호', dataIndex: 'id' },
    {
      text: '상태',
      dataIndex: 'status',
      typeRepresentation: 'customEnumMember',
      editableFlag: true,
      editionPolicy: 'EditionOnClick',
      semantics: { possibleValues: [] }
    }
  ]
});

requestStatuses().then(function (statuses) {
  grid.getColumnOrGroup('status').semantics = { possibleValues: statuses };
  grid.updateColumnView(grid.layout.getColumnIndex('status'), { updateCellContent: true });
});
```

- 처음에 `possibleValues: []` 를 꼭 넣습니다. 빼면 셀에 값 대신 `Default` 가 보입니다.
- 응답이 오기 전에는 셀에 값(`WIP`)이 그대로 보이고, 온 뒤에 `작업중` 으로 바뀝니다.
- `updateColumnView` 는 그 컬럼만 다시 그립니다. 다른 컬럼에서 입력 중이던 내용은 그대로 남습니다.
- 목록을 다 받은 뒤에 그리드를 만들 수 있으면 그 방법이 더 간단합니다. 받은 목록을 처음부터 `semantics: { possibleValues: statuses }` 에 넣으면 됩니다.

### 드롭다운을 열 때 받기

행마다 목록이 다르거나, 열 때마다 최신 목록이 필요한 경우입니다. 보조 모듈 `lazyComboColumn` 이 반환하는 컬럼 옵션을 컬럼 정의에 합칩니다.

ENOVIA 에 들어 있는 모듈이 아니므로 [lazyComboColumn.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/lazyComboColumn/lazyComboColumn.js) 를 `<3DSpace>/webapps/Recipes/lazyComboColumn/` 에 두고 `DS/Recipes/lazyComboColumn/lazyComboColumn` 으로 불러옵니다. 이 모듈은 lodash 를 `DS/lodash-4.18.1/lodash` 로 불러옵니다. OOTB webapps 에는 없는 모듈이므로, 직접 넣어 둔 lodash 의 모듈 이름으로 바꿉니다.

```js
const grid = new DataGridView({
  treeDocument: treeDocument,
  columns: [
    { text: '번호', dataIndex: 'id' },
    Object.assign({ text: '상태', dataIndex: 'status' }, lazyComboColumn(function (row) {
      return requestAllowedStatuses(row.id);
    }, { labelIndex: 'statusName' }))
  ]
});
```

- 전달하는 함수는 그 행의 데이터(`row`)를 받아 목록을 반환합니다. 사용자가 그 셀의 드롭다운을 열 때마다 호출됩니다.
- `labelIndex` 는 행 데이터에서 현재 값의 라벨이 들어 있는 키입니다 (`{ status: 'WIP', statusName: '작업중' }`). 목록을 받기 전에도 셀에 `작업중` 이 보입니다. 값과 라벨이 같으면 뺍니다.
- 여러 개를 고르는 셀은 두 번째 인자에 `multiple: true` 를 넣습니다.
- 한 번 받은 목록을 다시 쓰는 방법, 직접 구현하는 방법(`preDropdown` 이벤트)은 [API 로 받아 넣기 › 패턴 5](/datagridview/async-values#패턴-5-드롭다운을-열-때-목록-받기) 에 있습니다.

### 앞 셀에 따라 목록 바꾸기

"분류" 셀의 값에 따라 "품목" 셀의 목록이 바뀌는 경우입니다. 같은 모듈로 처리합니다. 전달하는 함수가 그 행의 **현재** 값을 받으므로 앞 셀의 값으로 요청하면 됩니다. 앞 셀이 바뀌었을 때 뒤 셀의 값을 비우는 코드만 따로 추가합니다.

```js
const grid = new DataGridView({
  treeDocument: treeDocument,
  columns: [
    { text: '번호', dataIndex: 'id' },
    {
      text: '분류',
      dataIndex: 'category',
      typeRepresentation: 'customEnumMember',
      editableFlag: true,
      editionPolicy: 'EditionOnClick',
      semantics: { possibleValues: ['BOLT', 'NUT', 'WASHER'] }
    },
    Object.assign({ text: '품목', dataIndex: 'item' }, lazyComboColumn(function (row) {
      return requestItems(row.category);
    }))
  ]
});

treeDocument.onNodeModelUpdate(function (e) {
  const changed = e.data.attributes || {};
  if ('category' in changed && !('item' in changed)) {
    e.data.nodeModel.updateOptions({ grid: { item: undefined } });
  }
});
```

- 품목은 `''` 가 아니라 **`undefined`** 로 비웁니다. `lazyComboColumn` 은 둘을 똑같이 처리하지만, 일반 콤보 컬럼에서 `''` 로 비우면 새 목록의 첫 항목을 골라도 저장되지 않습니다 (꼭 알아 둘 세 가지의 2 번).

## 자주 겪는 문제

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 목록을 넣었더니 고르지도 않은 첫 항목이 선택되고 `change` 가 발생함 | "선택 없음" 을 허용하지 않은 콤보임 (`enableSearchFlag: false` 로 만든 경우) | `reachablePlaceholderFlag: true` 로 만들어야 함 |
| `combo.selectedIndex = -1` 이나 `combo.value = undefined` 로 비워지지 않음 | 위와 같음 | `reachablePlaceholderFlag: true` 로 만들어야 함 |
| `value` 를 넣었는데 선택되지 않음 | 목록보다 값을 먼저 넣었거나 목록에 없는 값을 넣음 | 목록을 넣은 뒤에 목록에 있는 값을 넣어야 함 |
| 목록을 바꿨더니 엉뚱한 항목이 선택됨 | 선택이 위치(몇 번째 항목인지)를 기준으로 유지됨 | 목록을 바꾼 뒤에 `combo.value = undefined` 로 비우고 값을 다시 넣어야 함 |
| 목록, 값을 넣을 때마다 `change` 처리 코드가 실행됨 | 코드에서 바꿔도 `change` 가 발생함 | `fireOnlyFromUIInteractionFlag: true` 로 만들어야 함 |
| 드롭다운을 열 때 요청을 두 번 보냄 | `fireOnlyFromUIInteractionFlag: true` 가 아닌 콤보는 열려 있을 때 목록을 넣으면 `preDropdown` 이 한 번 더 발생함 | 응답을 기다리는 중이면 무시해야 함 (위 예제의 `ownersLoading`) |
| 글자를 입력해서 드롭다운을 열면 요청을 보내지 않음 | `fireOnlyFromUIInteractionFlag: true` 인 콤보는 입력해서 열릴 때 `preDropdown` 이 발생하지 않음 | 열 때 받는 콤보는 `enableSearchFlag: false` 로 만들어야 함 |
| 그리드 콤보에서 첫 항목을 골라도 저장되지 않음 | 셀 값이 `''`, `null` 이거나 목록에 없는 값임 | 빈 값은 `undefined` 로 넣고, 현재 값은 목록에 넣어야 함 ([자세히](/datagridview/async-values#콤보-셀의-값이-비었거나-목록에-없을-때)) |
| 그리드 콤보 셀에 `Default` 가 보임 | 컬럼에 `possibleValues` 를 지정하지 않은 것이 원인 | 목록이 오기 전에는 `possibleValues: []` 를 넣어야 함 |
| 그리드에서 목록을 바꿨는데 셀이 바뀌지 않음 | 컬럼을 다시 그리지 않은 것이 원인 | `grid.updateColumnView(컬럼 번호, { updateCellContent: true })` 를 호출해야 함 |
| 셀에서 콤보 컨트롤을 꺼내 `elementsList` 를 직접 바꿨더니 고른 값이 행에 저장되지 않음 | 그리드를 거치지 않고 바꾼 것이 원인 | 컬럼의 `semantics` 를 바꾸고 `updateColumnView` 를 호출해야 함 |

## 확인 상태

2025, 2026 webapps 를 서버 없이 띄워 이 페이지의 예제를 실행했고, 두 버전의 결과가 같습니다. 아래는 아직 확인하지 않았습니다.

- ENOVIA 서버와 3DDashboard 위젯 안에서의 실행, 실제 3DSpace API
- 그리드 셀 콤보를 키보드로 여는 경우, 터치 모드

## 같이 보기

- 콤보박스 옵션과 이벤트 → [WebUX 컨트롤 › ComboBox](/controls/webux-controls#combobox), [API](/controls/api/webux-controls#combobox)
- 그리드에서 값, 목록, 권한을 나중에 넣는 모든 경우 → [API 로 받아 넣기 (비동기와 타이밍)](/datagridview/async-values)
- 사람처럼 대상이 너무 많아서 검색어를 입력해 찾아야 할 때 → [자동 완성 입력](/controls/autocomplete#서버에서-찾기)
- 서버 호출을 Promise 로 감싸기 → [서버 호출 (WAFData)](/uwa/request)
