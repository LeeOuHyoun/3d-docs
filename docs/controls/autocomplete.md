# 자동 완성 입력 (WUXAutoComplete) <Badge type="tip" text="로컬 실행 확인" />

`DS/WUXAutoComplete/AutoComplete` 는 텍스트를 입력하면 그에 맞는 후보 목록을 보여 주고, 그중에서 값을 고르게 하는 입력란입니다. 하나만 고르기, 여러 개 고르기(칩), 목록에 없는 값 받기(자유 입력), 서버 검색을 한 컨트롤로 처리합니다. WebUX 컨트롤(`DS/Controls/Abstract` 상속)이라 만들기, 속성 읽고 쓰기, 이벤트 받기는 [WebUX 컨트롤 공통 사용법](/controls/webux-controls#공통-사용법) 과 같습니다.

샘플: [09_autocomplete.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/09_autocomplete.html) (배열로 하나 고르기, 서버 검색으로 여러 명 고르기, TreeDocument 후보, 자유 입력 태그, 코드로 값 넣고 읽기, 이벤트)

## 하나만 고르기

<<< @/../ControlsSample/09_autocomplete.html#single{js}

::: warning 기본값은 "여러 개 + 자유 입력" 입니다
`multiSearchMode` 와 `allowFreeInputFlag` 의 기본값이 모두 `true` 입니다. 옵션 없이 만들면 칩으로 여러 개를 받고, 목록에 없는 텍스트도 값이 됩니다. 하나만 고르려면 `multiSearchMode: false`, 목록에 있는 값만 받으려면 `allowFreeInputFlag: false` 를 지정합니다. OOTB 도 대부분 `allowFreeInputFlag: false` 를 지정합니다.
:::

| 읽는 속성 | 단일 선택 (`multiSearchMode: false`) | 다중 선택 (기본) |
| --- | --- | --- |
| `value` | 고른 후보의 value. 후보의 value 가 `{ value: ... }` 객체면 그 안의 `value` | value 배열. 객체 value 는 객체 그대로 |
| `selectedItems` | TreeNodeModel **하나** (배열 아님) | TreeNodeModel 배열 |
| 고른 것이 없을 때 | `undefined` | `[]` (한 번도 고르지 않았으면 `undefined`) |

- 고른 항목의 라벨은 노드의 `options.label`, 함께 전달한 데이터는 `options.grid` 에 있습니다. 단일 선택 모드에서는 `selectedItems.options.label`, 다중 선택 모드에서는 `selectedItems[0].options.label` 처럼 읽습니다.
- `allowFreeInputFlag: false` 일 때 목록에 없는 텍스트를 입력하고 Tab 을 누르거나 다른 곳을 클릭하면, 입력란이 앞에서 고른 값으로 되돌아가고 `change` 는 발생하지 않습니다. 텍스트가 후보의 라벨이나 value 와 같으면(대소문자 무시) 그 후보를 고릅니다. 일부만 입력한 경우는 2025 와 2026 이 다릅니다 ([2026 변경](#_2026-변경)).
- 단일 선택 모드에서 오른쪽 X 버튼을 누르거나, 텍스트를 모두 지우고 Enter 나 Tab 을 누르거나 다른 곳을 클릭하면 `value` 가 `undefined` 가 되고 `change` 가 발생합니다. 값을 비우지 못하게 하려면 `allowResetToUndefinedByUIFlag: false` 를 지정합니다. X 버튼이 없어지고, 텍스트를 지워도 앞에서 고른 값으로 되돌아갑니다.
- 목록은 `body` 끝에 붙는 팝업(`div.wux-controls-autoComplete-popup`) 안의 DataGridView 입니다. 10 행이 넘으면 스크롤이 생깁니다.

배열로 준 후보는 내부에서 TreeNodeModel 로 바뀝니다. 이때 유지되는 키는 아래뿐입니다.

| 배열 항목 | TreeNodeModel `options` |
| --- | --- |
| `'작업 중'` (문자열, 숫자) | `label` 과 `value` 모두 그 값. 숫자 `10` 은 문자열 `'10'` 으로 바뀌므로 `value` 도 `'10'` 으로 넣고 읽음 |
| `label` | `label`. 없으면 `value` (객체면 `value.label`) |
| `value` | `value`. 없으면 `label` |
| `icon`, `icons` | `icons` 배열 |
| `tooltip`, `typeRepresentation` | 그대로 |
| `grid` | 그대로. 고른 뒤 `node.options.grid` 로 읽음 |

::: warning 배열 항목의 다른 키는 무시됩니다
`{ label, value, id: 'x', type: 'Part' }` 처럼 전달하면 `id` 와 `type` 은 노드에 남지 않습니다. `subLabel` 도 마찬가지입니다 ([두 줄로 보여 줄 때](#서버에서-찾기)는 예외). 고른 뒤에 읽을 데이터는 `grid` 에 넣거나 `value` 를 객체로 주거나, TreeNodeModel 을 직접 만들어 TreeDocument 로 전달합니다.
:::

샘플에서 입력란을 누르면 세 후보가 모두 보이고, "검" 을 입력하면 "검토 중" 만 남습니다. Enter 로 고르면 `value` 는 `'IN_REVIEW'` 가 됩니다. 목록에 없는 텍스트를 입력하면 "개체를 찾을 수 없음" 이 보이고, Tab 을 누르면 입력란이 "검토 중" 으로 되돌아갑니다.

## 생성 옵션

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `elementsTree` | - | 후보. 배열, TreeDocument, 함수, Promise ([후보를 주는 방법](#후보를-주는-방법)) |
| `multiSearchMode` | `true` | 다중 선택(칩). `false` 면 단일 선택 |
| `allowFreeInputFlag` | `true` | 목록에 없는 텍스트도 값으로 받음 |
| `placeholder` | "검색" (언어별) | 플레이스홀더(빈 입력란에 보이는 안내 문구) |
| `minLengthBeforeSearch` | `0` | 이 글자 수보다 짧으면 목록을 열지 않음. OOTB 는 주로 `3` |
| `typeDelayBeforeSearch` | `0` | 입력이 멈추고 이 시간(ms)이 지나야 검색함. OOTB 는 300 ~ 500 |
| `keepSearchResultsFlag` | `true` | 함수 후보에서 앞 결과를 다시 씀. `false` 면 검색어가 바뀔 때마다 함수를 호출함 ([다시 호출되는 시점](#후보를-주는-방법)). 서버에서 검색하는 OOTB 앱은 `false` |
| `filterCB` | `label` 에 입력한 텍스트가 들어 있는 것만 남김 | `function (text)`. 목록을 거르는 함수. 미리 선택해 둘 행의 번호(cellID)를 반환할 수 있음 |
| `defaultFilterOptions` | `{ property: 'label', type: 'contains' }` | 기본 `filterCB` 의 조건. `type` 은 `contains`, `startsWith`, `endsWith`, `equal`, `notContain`, `notEqual` (대소문자 무시) |
| `customFilterMessage` | "개체를 찾을 수 없음" (언어별) | 맞는 후보가 없을 때 목록에 보이는 문구 |
| `allowResetToUndefinedByUIFlag` | `true` | 단일 선택 모드에서 값을 비울 수 있음 (X 버튼, 텍스트를 모두 지우고 확정) |
| `displayCustomNodeInDropDown` | `true` | 자유 입력일 때 입력한 텍스트를 목록 맨 위 행(연필 아이콘)으로 보여 줌 |
| `getChipInfo` | `getDefaultChipInfo` | `function (node)`. 칩에 보일 `{ label, icon, tooltip }` |
| `columnOptions` | - | 목록 DataGridView 의 컬럼 정의에 합칠 객체. 예: `{ typeRepresentation: 'detailedUser', autoRowHeightFlag: true }`. `style` 은 트리를 펼치는 표시의 모양 (`'classic'` 기본, `'triangle'`, `'none'`) |
| `popupSizeAdjustPolicy` | `AdjustToVisibleContents` | 목록 너비. `Popup.SizeAdjustPolicyEnum` 의 `NoAdjust` (입력란 너비), `AdjustToVisibleContents` (보이는 행 내용), `AdjustToAllContents` (모든 행 내용) |
| `popupConstraint` | `'screen'` | 목록이 벗어나지 않게 할 영역 |
| `displayLoader` | `false` | 목록에 로딩 막대를 보여 줌. 숫자를 주면 진행률(%)로 보임 |
| `value`, `selectedItems` | - | 처음 값 ([코드로 값 넣고 읽기](#코드로-값-넣고-읽기)) |

OOTB 앱은 주로 `elementsTree`, `placeholder`, `multiSearchMode`, `allowFreeInputFlag`, `minLengthBeforeSearch`, `keepSearchResultsFlag` 와 처음 값을 지정합니다. `disabled`, `visibleFlag`, `fireOnlyFromUIInteractionFlag`, `touchMode`, `tooltipInfos` 는 WebUX 공통입니다. 2026 에 생긴 옵션은 [2026 변경](#_2026-변경) 에 있습니다.

## 후보를 주는 방법

| `elementsTree` | 동작 |
| --- | --- |
| 배열 | 내부에서 TreeDocument 를 만들어 씀 (위 변환 표) |
| TreeDocument | 그대로 씀. 그 TreeDocument 의 선택 목록(XSO)이 곧 고른 값 ([TreeDocument 후보](#treedocument-후보)) |
| 함수 `(text)` | 입력한 텍스트를 인자로 받음. 배열, TreeDocument, Promise 가운데 하나를 반환함. 함수 안의 `this` 는 컨트롤 |
| Promise | 결과(배열 또는 TreeDocument)가 올 때까지 목록에 "로드 중..." 을 보여 줌. 저장된 값을 처음부터 보여 줘야 하면 쓰지 않음 ([이유](#코드로-값-넣고-읽기)) |

함수는 목록이 열릴 때(입력란 클릭, ↓ 키, 텍스트 입력) 호출됩니다. 입력한 글자 수가 `minLengthBeforeSearch` 보다 적으면 호출하지 않습니다. 그 뒤 검색어가 바뀔 때 다시 호출할지는 `keepSearchResultsFlag` 로 정합니다.

| 검색어 변화 | `keepSearchResultsFlag: true` (기본) | `false` |
| --- | --- | --- |
| 처음 열 때 (입력란이 비어 있으면 `''`) | 호출 | 호출 |
| 앞 검색어를 포함하는 검색어 (김 → 김철) | 호출하지 않고 앞 결과 안에서 거름 | 호출 |
| 앞 검색어를 포함하지 않는 검색어 (김 → 이) | 호출 (모두 지워 비었을 때는 호출하지 않음) | 호출 |
| 앞 Promise 의 응답을 기다리는 중 | 검색어가 바뀔 때마다 호출 | 호출 |

- 여러 번 호출해도 마지막에 호출한 Promise 의 결과만 씁니다. 늦게 온 앞 결과는 무시합니다.
- Promise 가 실패(reject)하면 목록이 비고 `customFilterMessage` 가 보입니다.
- Promise 인지는 `instanceof Promise` 로 판단하므로 네이티브 Promise 를 반환해야 합니다. `then` 만 있는 다른 객체를 반환하면 응답이 와도 후보가 나오지 않습니다.

예를 들어 배열을 바로 반환하는 함수를 기본값으로 쓰면, 입력란을 누른 뒤 "김", "김철" 을 차례로 입력하고 모두 지운 다음 "이" 를 입력할 때 함수는 `''`, `'김'`, `'이'` 로 세 번 호출됩니다. "김철" 은 앞 결과 안에서 거르므로 호출하지 않습니다.

## 서버에서 찾기

<<< @/../ControlsSample/09_autocomplete.html#search{js}

::: warning 서버가 찾은 후보가 목록에 보이지 않을 수 있습니다
기본 `filterCB` 는 서버에서 받은 결과도 `label` 에 입력한 텍스트가 들어 있는 것만 남깁니다. 서버가 아이디나 다른 속성으로 찾은 사람(label 은 "김철수", 입력한 텍스트는 "kcs")은 목록에서 숨겨지고 "개체를 찾을 수 없음" 이 보입니다. 서버가 이미 걸러서 보내면 `filterCB: function () {}` 로 이 필터를 끄고, `keepSearchResultsFlag: false` 로 검색어가 바뀔 때마다 다시 검색합니다. 앞 결과 안에서도 거르려면 OOTB 처럼 이름과 label 을 함께 검사하는 필터를 만들어, `filterCB` 에서 TreeDocument 에 적용합니다.
:::

OOTB 의 사람 찾기 (ENOUserGroupMgmt, 그룹에 구성원 추가)는 아래처럼 만들어져 있습니다.

| 단계 | 내용 |
| --- | --- |
| 옵션 | `multiSearchMode: true`, `allowFreeInputFlag: false`, `keepSearchResultsFlag: false`, `minLengthBeforeSearch: 3` |
| 검색 | `elementsTree` 함수가 Promise 를 반환하고, 그 안에서 연합 검색(`/search`, POST, `isfederated`)을 호출. 조건은 `([ds6w:label]:(*검색어*) OR [ds6w:identifier]:(*검색어*)) AND (flattenedtaxonomies:"types/Person" AND current:"active")` |
| 결과 | `results[].attributes` 의 `resourceid`, `ds6w:label`, `ds6w:identifier` 로 TreeNodeModel 을 만들고 `options.grid = { physicalId, label, identifier }` 를 넣어 TreeDocument 로 resolve. 이미 고른 사람은 제외함 (제외하지 않으면 2025 에서 같은 사람을 한 번 더 고를 수 있음) |
| 거르기 | 이름(`ds6w:identifier`)이나 label 에 입력한 텍스트가 있으면 남기는 필터(`DS/TreeModel/BaseFilter` 상속)를 `filterCB` 에서 TreeDocument 에 적용함 |
| 읽기 | 추가 버튼에서 `selectedItems` 의 `item.options.grid.physicalId` 를 모아 서버로 보냄 |
| 옆의 검색 버튼 | 누르면 3DSearch 를 열고, 고른 결과로 TreeNodeModel 을 만들어 `selectedItems` 에 추가함 |

검색 서비스의 요청과 결과 형식은 [사람 찾기 (e6w)](/rest-api/e6w#사람-찾기-personsearch), 3DSearch 에서 골라 오기는 [3DSearch 에서 골라 오기](/widget/search) 에 있습니다.

사람을 두 줄(이름, 아이디)로 보여 주려면 OOTB 처럼 `columnOptions: { typeRepresentation: 'detailedUser', autoRowHeightFlag: true }` 를 지정하고, 배열 항목에 둘째 줄에 보일 `subLabel` 을 넣습니다 ([타입 표현](/datagridview/api/type-representation)). 이때는 항목 객체 전체가 노드의 `value` 로 들어갑니다. 그래서 고른 사람의 아이디와 데이터는 `node.options.value.value`, `node.options.value.grid` 로 읽고, 다중 선택 모드의 `value` 는 항목 객체의 배열이 됩니다. 2026 에서는 `options.grid` 가 `{ value: 항목 }` 으로 바뀌므로 `options.grid` 로 읽지 않습니다.

샘플은 두 글자부터 검색합니다. 입력이 멈추고 300ms 가 지나면 검색 함수를 호출하고, 결과가 올 때까지 목록에 "로드 중..." 이 보입니다. Enter 로 고르면 칩이 생기고 `value` 는 `['kcs01']` 처럼 배열이 됩니다. 샘플에서 `filterCB` 를 빼면 "kcs" 로 찾은 "김철수 (설계1팀)" 이 목록에 나오지 않습니다.

## TreeDocument 후보

<<< @/../ControlsSample/09_autocomplete.html#tree{js}

- 목록이 트리로 보입니다. 텍스트를 입력하면 일치하는 노드와 그 부모만 남습니다.
- 만들 때 TreeDocument 에 이미 선택된 노드가 있으면 그 노드가 처음 값이 됩니다.

::: warning TreeDocument 를 전달하면 선택 상태를 공유합니다
TreeDocument 를 전달하면 AutoComplete 가 그 TreeDocument 의 노드를 `select()` / `unselect()` 해서 값을 정합니다. 그리드에 보여 주는 TreeDocument 를 그대로 전달하면 자동 완성 입력란에서 고를 때마다 그리드의 선택도 바뀝니다. 후보용 TreeDocument 를 따로 만들어야 합니다.
:::

샘플에서 "샤" 를 입력하면 "샤프트" 와 그 부모 "기구" 만 남습니다. "샤프트" 를 고르면 `value` 는 `'기구/샤프트'` 가 되고, `categoryDoc.getSelectedNodes()` 도 같은 노드를 반환합니다.

## 자유 입력과 칩

<<< @/../ControlsSample/09_autocomplete.html#free{js}

- 다중 선택 모드에서는 고른 항목이 입력란 안에 칩([SelectionChips](/controls/input-controls#selectionchips))으로 표시되고, 칩의 X 를 누르면 빠집니다. 오른쪽 `⋮` 버튼은 SelectionChips 메뉴입니다.
- 칩의 라벨과 아이콘은 `getChipInfo(node)` 가 정합니다. OOTB 의 ENOChgGovernanceUX 는 이 함수로 칩을 `label (아이디)` 로 표시합니다.
- 다중 선택 모드에서 ↓ 로 원하는 행까지 이동한 뒤 Space 를 누르면 그 행을 선택하거나 선택을 해제합니다. 이미 고른 행을 클릭해도 선택이 해제됩니다.

::: warning 자유 입력이 켜져 있으면 Enter 를 눌렀을 때 입력한 텍스트가 값이 됩니다
`allowFreeInputFlag: true` 이고 `displayCustomNodeInDropDown: true` (둘 다 기본값)면 입력한 텍스트가 목록 맨 위 행으로 들어가고 그 행이 미리 선택됩니다. "긴" 을 입력하고 Enter 를 누르면 목록의 "긴급" 이 아니라 "긴" 이 값이 됩니다. 목록의 항목을 고르려면 ↓ 로 그 항목까지 이동한 뒤 Enter 를 누르거나, 항목을 클릭합니다.
:::

샘플에서 "도면" 을 입력하고 Enter 를 누르면 후보에 없던 "도면" 이 칩으로 추가됩니다. 이렇게 추가된 노드는 `options.customNode` 가 `true` 입니다.

## 코드로 값 넣고 읽기

<<< @/../ControlsSample/09_autocomplete.html#api{js}

| 할 일 | 코드 | 결과 |
| --- | --- | --- |
| 값으로 고르기 | `ac.value = 'IN_REVIEW'` (다중 선택 모드는 배열) | value 또는 label 이 같은 후보(대소문자 무시)를 찾아 고름. 고른 뒤 `value` 는 후보의 value 로 바뀜 (`'릴리스됨'` → `'RELEASED'`) |
| 없는 값 (자유 입력도 함수 후보도 아님) | `ac.value = 'UNKNOWN'` | 단일 선택 모드는 무시하고 앞 값을 유지함. 다중 선택 모드는 배열에서 그 값만 빠짐. 2026 은 label 일부가 같은 후보를 고를 수 있음 ([2026 변경](#_2026-변경)) |
| 없는 값 (자유 입력 또는 함수 후보) | `tags.value = ['도면 변경']` | `customNode: true` 인 노드로 추가됨 |
| 노드로 고르기 | `ac.selectedItems = [new TreeNodeModel({ ... })]` | 후보에 없어도 추가됨 (`customNode: true`). 콘솔에 "You tried to select a treeNode which is not attached to a tree document" 경고 |
| 비우기 | `ac.value = undefined`, `ac.selectedItems = []` | `change` 발생 |
| 입력 중인 텍스트 읽기 | `ac.getValueToCommit()` | 입력란의 현재 텍스트 (확정 전 포함) |

- 코드로 바꿔도 `change` 가 발생합니다. 사용자가 바꿨을 때만 받으려면 `fireOnlyFromUIInteractionFlag: true` 를 지정합니다.
- 저장할 때는 `value` 보다 `selectedItems` 의 `options.value` 나 `options.grid` 를 읽는 편이 안전합니다. 후보에 없는 값을 코드로 넣으면 `value` 와 실제로 고른 항목이 다를 수 있습니다.
- 자유 입력 칩은 `options.customNode` 로 구분합니다. 서버 검색에서는 다른 검색어로 다시 찾을 때 앞에서 고른 항목도 `true` 가 되므로 이 방법으로 구분할 수 없습니다.

::: warning 저장된 값을 처음에 보여 주는 방법은 후보에 따라 다릅니다
배열과 TreeDocument 후보는 `value` 만 넣으면 됩니다. 함수와 Promise 후보는 목록을 열기 전에는 후보가 없어서 AutoComplete 가 값의 라벨을 알 수 없습니다.

- **함수 후보(서버 검색)**: `value: 'kcs01'` 로 만들면 입력란에 "kcs01" 이 그대로 보입니다. `value: { label: '김철수 (설계1팀)', value: 'kcs01' }` 로 넣습니다 (다중 선택 모드는 이 객체의 배열). `label` 과 `icon` 이 검색 결과와 같아야 같은 항목으로 봅니다. 다르면 다중 선택 모드에서 같은 사람을 한 번 더 고를 수 있습니다.
- **함수 후보에 `grid` 도 필요할 때**: `value` 로 넣은 객체의 `grid` 는 남지 않으므로 `selectedItems` 에 TreeNodeModel 을 넣습니다. 이 노드는 검색 결과와 같은 항목으로 보지 않으므로, 다중 선택 모드에서는 검색 함수가 이미 고른 사람을 빼고 반환해야 합니다.
- **Promise 후보**: 자유 입력이 아니면 저장된 값이 선택되지 않고, 단일 선택 모드에서 생성자에 `value` 를 넣으면 `TypeError` 가 발생합니다. 응답을 받은 뒤 그 배열을 `elementsTree` 에 넣고 `value` 를 넣습니다.
:::

샘플의 "코드로 값 넣기" 를 누르면 상태는 "검토 중", 태그는 후보에 있던 "긴급" 과 후보에 없던 "도면 변경", 담당자는 "외부 사용자 (협력사)" 로 바뀌고, 입력란마다 `change` 가 발생합니다.

## 이벤트

<<< @/../ControlsSample/09_autocomplete.html#events{js}

| 이벤트 | 발생 시점 | `e.options` |
| --- | --- | --- |
| `change` | 고른 항목이 바뀜 (사용자, 코드 모두) | `oldValue`: 앞 value 배열. 2025 의 단일 선택 모드는 항상 `[]` |
| `uncommittedChange` | 텍스트를 입력할 때마다 (확정 전). 다중 선택 모드는 항목을 고른 뒤 입력란이 비워질 때 한 번 더 | - |
| `show` / `hide` | 후보 목록이 열림 / 닫힘 | - |
| `popupVisibilityChange` | 목록 크기를 맞춘 뒤 실제로 보일 때 | - |

`fireOnlyFromUIInteractionFlag: true` 를 지정하면 `show` 와 `popupVisibilityChange` 는 발생하지 않습니다. 목록이 열릴 때 처리할 것이 있으면 이 옵션을 쓰지 않습니다.

## 키보드와 목록 열기

| 키 | 동작 |
| --- | --- |
| ↓ ↑ PageDown PageUp Home End | 목록이 닫혀 있으면 엶. 열려 있으면 행 이동 |
| Enter | 미리 선택된 행을 확정. 행이 없으면 입력한 텍스트를 확정 |
| Space | 다중 선택 모드에서 화살표 키로 이동한 행을 선택하거나 선택 해제 |
| Esc | 목록을 닫음. 단일 선택 모드는 입력란을 앞에서 고른 값으로 되돌림 |
| Tab | 목록을 닫고 입력한 텍스트를 확정 (다른 곳을 클릭해도 같음). 자유 입력이 아니면 라벨이나 value 가 같은 후보를 고르고, 없으면 되돌림. 2026 은 일부만 입력해도 고름 ([2026 변경](#_2026-변경)) |

- 포커스를 받자마자 후보를 보여 주는 옵션은 없습니다. 입력란을 클릭하거나 ↓ 를 누르면 열립니다. 코드로 열고 닫으려면 `showPopup()` / `hidePopup()` 을 호출합니다.
- 목록이 열린 상태에서 입력란을 다시 클릭하면 닫힙니다. 고른 값이 있으면 닫히지 않으므로 Esc 를 누르거나 다른 곳을 클릭합니다.
- `focus` 이벤트에서 `showPopup()` 을 호출하면 Tab 으로 들어올 때는 목록이 열립니다. 값이 없는 입력란을 클릭해서 들어올 때는 이어지는 클릭 때문에 바로 닫힙니다.

## 메서드

| 메서드 | 하는 일 |
| --- | --- |
| `showPopup()` / `hidePopup()` | 목록 열기 / 닫기. 입력한 글자 수가 `minLengthBeforeSearch` 보다 적으면 열리지 않음 |
| `filterItems(text, options?)` | 후보를 거름. `options` 는 `defaultFilterOptions` 와 같은 형식. 직접 만든 `filterCB` 안에서 호출 |
| `getValueToCommit()` | 입력란의 현재 텍스트 (확정 전 포함) |
| `getDefaultChipInfo(node)` | 기본 칩 정보. `getChipInfo` 에서 일부만 바꿀 때 사용 |
| `getTypeRepresentation(node)` | 행의 표현 타입 (노드 → `columnOptions` → `'string'` 순서로 찾음) |
| `hide()` | 컨트롤을 숨김 (열린 목록과 메뉴도 닫음) |
| `destroy()` | 내부의 DataGridView, LineEditor, SelectionChips 까지 정리 |

## 비슷한 컨트롤과 비교

| | WUXAutoComplete | Tweakers `string` + `possibleValues` | UIKIT `Autocomplete` | SelectionChips(Editor) |
| --- | --- | --- | --- | --- |
| 모듈 | `DS/WUXAutoComplete/AutoComplete` | TweakerString (내부에서 이 컨트롤을 씀) | `DS/UIKIT/Autocomplete` | `DS/Controls/SelectionChips`, `SelectionChipsEditor` |
| 후보 | 배열, TreeDocument, 함수, Promise | `possibleValues` 배열 (`elementsTree` 로 전달) | `datasets` (`items`, `searchEngine`, `remoteSearchEngine`, `searchUrl`) | 없음 |
| 값 | `value`, `selectedItems` (TreeNodeModel) | `value` (문자열 / 문자열 배열) | `getSelection()`, `getValue()` (`;` 로 이은 문자열) | 메서드로 다룸 / `value` (문자열 배열) |
| 기본값 | 다중 선택, 자유 입력, 최소 글자 수 0 | 단일 선택, 자유 입력 아님 | 단일 선택, 자유 입력 아님, 최소 글자 수 1, 지연 500ms | - |
| 포커스를 받으면 목록 열기 | 지원하지 않음 (클릭하거나 ↓) | 같음 | `showSuggestsOnFocus` | - |
| 이벤트 | `change`, `uncommittedChange` | Tweakers `change` / `liveChange` | `onSelect`, `onUnselect` | `change`, `onPostRemove` 등 |

- **새로 만드는 WebUX 화면**에서 서버 검색, 고른 객체의 id(`grid`)가 필요하면 WUXAutoComplete 를 씁니다.
- **Tweakers 폼이나 그리드 셀**의 값이면 [`string` + `possibleValues`](/tweakers/editors#자동-완성-검색-여러-개-선택-자유-입력) 를 씁니다. 내부에서 이 컨트롤을 만들고 `allowMultipleValuesFlag` → `multiSearchMode`, `allowFreeInputFlag`, `minLengthBeforeSearch`, `typeDelayBeforeSearch`, `keepSearchResultsFlag` 를 전달합니다. `viewOptions` 에 이 페이지의 옵션을 더 넣을 수 있습니다.
- **UIKIT 으로 만든 화면**은 UIKIT `Autocomplete` 를 씁니다. 원격 검색은 `datasets: { configuration: { remoteSearchEngine: function (dataset, text) { ... } } }` 로 넣고, `{ matchingItems, dataset }` 으로 resolve 하는 Promise 를 반환합니다. 결과는 검색어별로 캐시에 저장합니다. UIKIT 컨트롤 전체 목록은 [UIKIT](/controls/uikit) 에 있습니다.
- **후보 없이 입력한 텍스트를 칩으로만** 받으려면 [SelectionChipsEditor](/controls/input-controls#selectionchipseditor), 칩을 코드로만 추가하고 빼려면 [SelectionChips](/controls/input-controls#selectionchips) 를 씁니다.

## 2026 변경

::: warning 2026 은 일부만 입력하고 입력란을 벗어나도 후보가 선택됩니다
자유 입력이 아닌 입력란에 "검" 만 입력하고 Tab 을 누르거나 다른 곳을 클릭하면, 2025 는 앞 값으로 되돌리고(다중 선택 모드는 텍스트를 지움) 2026 은 목록에서 미리 선택된 "검토 중" 을 고릅니다. 서버의 응답을 기다리는 동안 Enter 를 누르거나 벗어나도, 2026 은 응답이 오면 label 에 그 텍스트가 들어 있는 후보를 고릅니다. 고르지 않으려면 Esc 를 누른 뒤 벗어납니다.
:::

| 항목 | 2025 | 2026 |
| --- | --- | --- |
| 정의 방식 | `Abstract.inherit` | ES `class` (사용법 같음) |
| 새 옵션 | - | `customValidator(text)`: 확정할 텍스트를 값 배열로 바꿈 (Promise 가능). `getValueForFiltering(text)`: 목록을 거를 때 쓸 텍스트를 반환함. `acceptDrop(info)`, `onDrop(event, dndInfos)`: 칩이나 입력란에 끌어 놓기(드래그 앤 드롭) |
| 새 함수 | - | `AutoComplete.configureCustomSeparator(options, ';')`: 생성 옵션 객체에 `customValidator`, `getValueForFiltering` 을 넣어 줌. `;` 로 구분해 여러 값을 한 번에 입력할 수 있음. `retrieveMatchingPossibleValue(text)`: label 이나 value 가 같은 후보의 value (자유 입력이 아니면 label 일부만 같아도 찾음) |
| 후보에 없는 값을 코드로 넣기 (자유 입력 아님) | 무시함 | label 에 그 텍스트가 들어 있는 후보가 있으면 그것을 고름 (`ac.value = '검'` → "검토 중") |
| 단일 선택 모드에서 이미 고른 행을 클릭 | 값이 그대로임 | 값이 비워지고 `change` 발생 (`allowResetToUndefinedByUIFlag: false` 면 그대로임) |
| 칩 라벨 | `label` | 노드나 `value` 객체에 `subLabel` 이 있으면 `label(subLabel)` |
| 칩 아이콘 | `icons` → `icon` → `value.icon` | `icons` → `value.icon` (`options.icon` 은 쓰지 않음) |
| 미리 선택하는 행 | 보이는 첫 행 | 입력한 텍스트와 같은 행 → 그 텍스트로 시작하는 행 → 단어 첫머리가 일치하는 행 → 첫 행 |
| 단일 선택 모드 `change` 의 `oldValue` | 항상 `[]` | 앞 값 `[v]` |

`configureCustomSeparator(options, ';')` 를 적용한 옵션으로 태그 입력란을 만들면, "도면;고객" 을 입력하고 Enter 를 눌렀을 때 "도면", "고객" 두 칩이 생깁니다. 샘플의 상태 입력란에서 `retrieveMatchingPossibleValue('릴리스됨')` 은 `'RELEASED'` 를, 후보에 없는 값은 `undefined` 를 반환합니다.
