# GeneratedToolbar <Badge type="tip" text="로컬 실행 확인" />

JSON 으로 툴바를 만드는 모듈로, OOTB 앱이 Tweakers 모듈 가운데 가장 많이 씁니다. `grid.setToolbar` 도 내부에서 이 모듈을 씁니다. 여기서는 그리드와 상관없이 직접 만드는 방법과, 만든 뒤 항목을 바꾸는 방법을 다룹니다.

샘플: [03_generatedToolbar.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/TweakersSample/03_generatedToolbar.html), [ToolbarActions.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/TweakersSample/ToolbarActions.js)

## 만들기

엔트리(툴바 항목 하나를 적은 JSON 객체) 목록을 그대로 전달하지 않고, `createTreeDocument` 로 TreeDocument 를 만들어 `items` 에 전달합니다.

<<< @/../TweakersSample/03_generatedToolbar.html#create{js}

- `createTreeDocument` 는 툴바 인스턴스를 만들기 전에 필요하므로 `GeneratedToolbar.prototype` 에서 바로 호출합니다. JSON 문자열도 받습니다.
- 엔트리 키(`id`, `position`, `dataElements` ...)는 [툴바 (setToolbar)](/datagridview/api/toolbar) 와 같습니다.
- `executionContext` 에 넣은 객체가 모든 콜백의 `e.context.executionContext` 로 전달됩니다. `grid.setToolbar` 는 여기에 그리드를 넣습니다.
- 생성자 옵션은 [GeneratedToolbar API](/tweakers/api/generated-toolbar#생성자-옵션) 에 있습니다. 목록에 없는 키(`context`, `minHeight`, `className` 등)는 무시됩니다.

::: warning 전달한 JSON 은 변환되면서 바뀝니다
`createTreeDocument` 는 전달한 엔트리 객체를 직접 수정합니다 (`dataElements` 를 지우고 `grid` 를 추가). 같은 객체로 다시 호출하면 `Missing dataElements` 오류가 납니다. 다시 만들 때(`updateModel` 포함)는 샘플의 `buildEntries()` 처럼 매번 새 객체를 만듭니다.
:::

## 버튼 콜백

버튼을 눌렀을 때 실행할 함수는 두 가지 방식으로 연결합니다.

| 방식 | 넣는 위치 | 인자 |
| --- | --- | --- |
| 함수 | `dataElements.value: function (e) {}` | `e.context`, `e.dsModel` (버튼 편집기) |
| 모듈 + 함수 이름 | `dataElements.action: { module, func, argument }` | `argument` 의 키 + `e.context`, `e.dsModel` |

`e.context` 는 두 방식 모두 같습니다.

| 키 | 내용 |
| --- | --- |
| `e.context.executionContext` | 생성자의 `executionContext` |
| `e.context.toolbar` | 툴바 |
| `e.context.nodeModel` | 클릭된 항목 |
| `e.context.value` | 항목을 처음 그릴 때의 값. 그 뒤에 값이 바뀌어도 갱신되지 않음 ([경고](/datagridview/toolbar#함수-인자-e)). 함수 버튼이면 `value` 에 넣은 함수 자신 |

### 함수 버튼

<<< @/../TweakersSample/03_generatedToolbar.html#function-buttons{js}

### 모듈 버튼

<<< @/../TweakersSample/03_generatedToolbar.html#action-buttons{js}

`action.module` 의 모듈은 클릭할 때 불러옵니다. `argument` 의 키는 함수 인자 `e` 에 그대로 들어 있습니다 (`e.step`).

<<< @/../TweakersSample/ToolbarActions.js#zoom{js}

::: warning argument 는 객체로 전달합니다
함수를 호출하기 전에 `argument` 의 복사본에 `context` 와 `dsModel` 을 추가합니다. 그래서 `argument` 가 문자열(객체 id 등)이면 함수가 호출되지 않고 콘솔에 `Uncaught (in promise) TypeError: Cannot create property 'context' on string '...'` (2026 은 `'dsModel'`) 이 남습니다. `argument: { id: '...' }` 처럼 객체로 감싸고 함수에서 `e.id` 로 읽습니다.

- 버튼을 눌러도 아무 일도 일어나지 않으면 브라우저 콘솔을 확인합니다. 모듈 경로가 틀리면 404 와 `Script error for: 모듈 경로` 가, 모듈에 `func` 이름의 함수가 없으면 `Uncaught (in promise) undefined` 가 남습니다.
- 함수는 모듈 객체의 메서드로 호출되지 않으므로, 함수 안에서 `this` 로 같은 모듈의 다른 함수를 호출할 수 없습니다.
:::

::: warning action 에 함수를 넣으면 동작하지 않습니다
`action` 은 안의 키(`module`, `func`, `argument`)만 복사해서 쓰므로 `action: function () {}` 처럼 넣은 함수는 연결되지 않고 오류도 나지 않습니다. 함수는 `value` 에 넣습니다.
:::

## 메뉴형 버튼과 보기 전환

<<< @/../TweakersSample/03_generatedToolbar.html#menu{js}

### 메뉴형 버튼

`typeRepresentation: 'functionMenuIcon'` 에 `value: { menu: [...] }` 를 넣으면 누를 때 목록이 펼쳐집니다. OOTB 앱에서 많이 쓰는 형태입니다 (ENOXCollectionToolBar, DocumentFiles 정렬 메뉴 등).

| 메뉴 항목 키 | 내용 |
| --- | --- |
| `type` | `'PushItem'` (누르는 항목), `'RadioItem'` (하나만 고르는 항목) 등 |
| `title` | 라벨 텍스트 |
| `icon` | `{ iconName, fontIconFamily: 1 }` |
| `action.callback` | 누르면 호출 |

- 메뉴 항목을 눌러도 엔트리의 `onNodeUpdate` 는 호출되지 않습니다. 동작은 각 항목의 `action.callback` 에 넣습니다.
- 엔트리에 `children: [{ id, dataElements: { typeRepresentation: 'PushItem', label, action } }]` 로 넣어도 같은 메뉴가 됩니다. 변환할 때 `label` 은 `title`, `typeRepresentation` 은 `type` 으로 바뀌어 `grid.data.menu` 에 들어갑니다.
- 메뉴 목록 전체를 바꿀 때는 `toolbar.updateNodeModel(id, { grid: { data: { menu: newMenu } } })` 를 씁니다 (ENOXCollectionToolBar 방식).
- 하위 항목 하나는 `toolbar.updateNodeModel('하위 id', { title: '새 텍스트' })` 처럼 메뉴 항목 키로 바꿉니다. 바뀐 내용은 다음에 메뉴를 열 때 보입니다.

### 보기 전환 (layout, TypeEnums)

`typeRepresentation: 'layout'` 은 목록 / 타일 같은 보기 전환 버튼입니다. `value` 에는 `{ value, label, icon }` 객체 하나를, `possibleValues` 에는 이런 객체의 배열을 넣습니다. 보기마다 쓸 객체가 `DS/Tweakers/TypeEnums` 의 `Layout` 에 미리 만들어져 있습니다.

| `TypeEnums.Layout` 키 | `value` | 아이콘 |
| --- | --- | --- |
| `DataGridView` | `'datagridview'` | `view-list` |
| `SmallTile` / `BigTile` | `'smalltile'` / `'bigtile'` | `view-small-tile` / `view-big-tile` |
| `SmallThumbnail` / `BigThumbnail` | `'smallthumbnail'` / `'bigthumbnail'` | `view-small-thb` / `view-big-thb` |
| 그 밖 | 키를 소문자로 쓴 문자열(`TagCloud` 는 `'tagcloud'`). 키는 `TagCloud`, `ImageWallThumbnail`, `TextualTile`, `Mixed`, `Large`, `GraphList`, `List`, `Kanban`, `Graph`, `Gantt`, `Map` | 키마다 다름 |

- `label` 은 화면 언어에 맞춰 나옵니다 (한국어 화면에서는 `테이블`, `타일`, `큰 타일`).
- 버튼에는 지금 값의 아이콘이 보이고, 누르면 `possibleValues` 가 메뉴로 펼쳐집니다. 고르면 `onNodeUpdate` 가 호출됩니다.
- 이 객체들은 `Object.freeze` 되어 있어 내용을 바꿀 수 없으므로 그대로 넣습니다.

::: warning 고른 뒤의 값 형태가 2025 / 2026 에서 다릅니다
2025 는 고른 뒤에도 `getAttributeValue('data')` 가 `{ value, label, icon }` 객체이지만, 2026 은 `'bigtile'` 같은 `value` 문자열이 됩니다. 그래서 2025 에서 `getAttributeValue('data').value` 로 읽던 코드는 2026 에서 `undefined` 를 받습니다. 샘플처럼 `data.value || data` 로 읽으면 두 버전 모두 동작합니다.
:::

## 값이 바뀔 때

<<< @/../TweakersSample/03_generatedToolbar.html#search{js}

| 엔트리 키 | 시점 | 함수일 때 인자 |
| --- | --- | --- |
| `onNodeUpdate` | 값이 확정될 때(Enter, 콤보 선택), `updateNodeModel` 로 항목을 바꿀 때마다(값이 아닌 `visibleFlag`, `possibleValues` 등을 바꿔도) | `(nodeModel, 바뀐 속성)`, `this` 는 툴바 |
| `onNodeLiveUpdate` | 타이핑할 때마다 | `(nodeModel, 입력값)` |
| `onViewFocus` / `onViewBlur` | 항목이 포커스를 받을 때 / 잃을 때 | `(nodeModel)` |

값은 `nodeModel.getAttributeValue('data')` 로 읽습니다. 모듈 형태(`{ module, func }`)로 넣으면 버튼 콜백과 같은 `e.context` 를 받고, 값은 `e.context.value` 가 아니라 `e.context.nodeModel.getAttributeValue('data')` 로 읽습니다.

::: warning onNodeUpdate 는 값이 그대로여도 호출됩니다
샘플에서 검색창을 숨기면(`visibleFlag: false`) 값은 그대로인데 `onNodeUpdate` 가 다시 호출됩니다. `onNodeUpdate` 에서 검색을 실행한다면 이전 값과 비교해서 같으면 건너뜁니다.
:::

::: warning onNodeLiveUpdate 에는 함수를 넣습니다
2025 는 `onNodeLiveUpdate` 를 모듈 형태로 넣으면 입력할 때마다 `ReferenceError` 가 나고 함수가 호출되지 않습니다. 2026 은 호출되지만 입력 중인 값을 인자로 받지 못합니다 (`nodeModel` 의 값은 확정된 뒤에 바뀜).
:::

### 툴바 이벤트

`toolbar.addEventListener(이름, fn)` 으로 등록합니다.

| 이벤트 | 시점 |
| --- | --- |
| `modelUpdated` | 항목 하나가 바뀔 때마다. `onNodeUpdate` 바로 다음. `updateNodeModel` 로 상태(`disabled`, `label`)만 바꿔도 발생 |
| `onReady` | 툴바 전체를 그릴 때마다. 처음 한 번, `pushUpdateView()` 때마다, `updateModel` 때는 항목 수만큼 여러 번, `items.addRoot` / `removeRoot` 때 |

`onReady` 는 처음 한 번으로 끝나지 않고 툴바를 다시 그릴 때마다 발생합니다. 여기서 `updateNodeModel` 을 `prepareUpdateView` / `pushUpdateView` 로 감싸 호출하면 `onReady` 가 다시 발생해 무한 반복됩니다. 첫 상태는 엔트리 JSON 에 넣고(샘플의 `disabled: !view.dirty`), `onReady` 에서는 상태를 바꾸지 않습니다. 모든 항목이 만들어졌는지만 알고 싶으면 `toolbar.isReady()` 를 씁니다.

## 항목 바꾸기

### 상태와 값

`updateNodeModel(id, 바꿀 옵션)` 하나로 바꿉니다. OOTB 앱도 툴바를 바꿀 때 이 메서드를 가장 많이 씁니다. 그 항목만 바로 바뀌고 툴바 전체를 다시 그리지 않습니다.

<<< @/../TweakersSample/03_generatedToolbar.html#update{js}

```js
toolbar.updateNodeModel('save', { disabled: true });
toolbar.updateNodeModel('save', { visibleFlag: false });
toolbar.updateNodeModel('save', { tooltip: '저장 중입니다' });
toolbar.updateNodeModel('save', { icon: { iconName: 'check', fontIconFamily: 1 } });
toolbar.updateNodeModel('viewMode', { possibleValues: ['목록', '썸네일', '상세', '표'] });
toolbar.updateNodeModel('keyword', { grid: { data: 'PRT-0001' } });
```

| 바꿀 것 | 옵션 | 바로 보이는지 |
| --- | --- | --- |
| 비활성 / 숨김 | `{ disabled: true }` / `{ visibleFlag: false }` | 예 |
| 툴팁 / 콤보 목록 | `{ tooltip }` / `{ possibleValues }` | 예 |
| 아이콘 | `{ icon }` 또는 `{ grid: { semantics: { icon } } }` | 예 |
| 값 | `{ grid: { data: 값 } }` | 예 |
| 라벨 텍스트 (`displayLabel: true`) | `{ label }` | 아니요. 툴바를 다시 그릴 때 반영 |

- `grid` 안은 키 단위로 합쳐지므로 `{ grid: { data } }` 만 전달해도 타입이 유지됩니다.
- 엔트리에 `dataElements.value` 로 넣은 값은 `grid.data` 에 저장됩니다. 그래서 2025 에서는 `{ value: 값 }` 으로 바꿔도 반영되지 않습니다. 2026 부터는 `{ value }` 도 `grid.data` 로 옮겨져 반영됩니다.
- `{ icon }` 은 2025 에서도 버튼 아이콘에 바로 반영됩니다. ENOXCollectionToolBar 는 선택 표시를 위해 `{ grid: { semantics: { icon: { iconName, fontIconFamily, className } } } }` 로 `className` 을 바꿉니다.
- `displayLabel: true` 로 보이는 라벨은 처음 그릴 때 만든 텍스트가 남습니다. 라벨을 바꿀 때는 샘플의 `setDirty` 처럼 `prepareUpdateView()` / `pushUpdateView()` 로 감싸 툴바를 다시 그립니다. (2026 도 같음)

### prepareUpdateView / pushUpdateView

```js
toolbar.prepareUpdateView();
toolbar.updateNodeModel('save', { disabled: !dirty });
toolbar.updateNodeModel('edit', { label: dirty ? '편집 중' : '편집' });
toolbar.pushUpdateView();
```

- 두 호출 사이의 `updateNodeModel` 도 각 항목에 바로 적용되고, `onNodeUpdate` 와 `modelUpdated` 도 그때마다 발생합니다. 모아 두었다가 한 번에 적용하는 것이 아닙니다.
- `pushUpdateView()` 는 **툴바 전체를 지우고 모든 항목 편집기를 다시 만듭니다** (`onReady` 도 다시 발생). 상태와 값만 바꿀 때는 감싸지 않는 편이 가볍습니다. 라벨 텍스트처럼 다시 그려야 보이는 것을 바꿀 때 씁니다.

### 읽기

<<< @/../TweakersSample/03_generatedToolbar.html#read{js}

```js
const node = toolbar.getNodeModelByID('keyword');
node.getAttributeValue('data');       // 값
node._associatedView;                 // 항목의 편집기 (onReady 뒤)
```

- `getNodeModelByID` 는 최상위 항목만 찾고, 없으면 `undefined` 입니다. 하위 메뉴(`children`) 항목은 찾지 못합니다. `updateModel` 로 뺀 항목을 찾아 바로 `.getAttributeValue` 를 호출하면 오류가 나므로, 샘플처럼 항목이 있는지 먼저 확인합니다.
- `updateNodeModel` 은 최상위에 없으면 하위 메뉴에서 같은 `id` 를 찾아 바꿉니다. 2025 는 최상위에서 찾았을 때만 `true` 를 반환하고 나머지는 `undefined` 입니다.

### 추가와 삭제

`addEntry` 같은 메서드는 없습니다. `updateModel` 로 전체를 다시 만들거나 `items` 에 항목을 추가하고 삭제합니다. 어느 쪽이든 툴바가 자동으로 다시 그려집니다.

<<< @/../TweakersSample/03_generatedToolbar.html#replace{js}

```js
toolbar.items.removeRoot(toolbar.getNodeModelByID('save'));
```

- `updateModel` 은 모든 항목을 새로 만들므로 사용자가 입력한 값, `updateNodeModel` 로 바꾼 상태는 사라지고 JSON 의 값으로 돌아갑니다.
- `items.removeRoot` 는 그 항목만 빠지고 툴바를 한 번 다시 그립니다.

## 사용자 타입 쓰기

툴바 JSON 의 최상위 `enums`, `typeRepresentations` 는 `GeneratedToolbar` 를 직접 만들 때 **무시됩니다**. 이 둘을 등록하는 것은 `grid.setToolbar` 이기 때문입니다. 직접 만들 때는 Factory 로 먼저 등록하고, 그 Factory 를 생성자의 `typeRepresentationFactory` 로 전달합니다 (위 "만들기" 예제).

<<< @/../TweakersSample/03_generatedToolbar.html#register{js}

등록 방법은 [사용자 타입 등록](/tweakers/custom-type) 에 있습니다.

## 2026 버전 차이

- 넘친 항목을 보여 주는 팝업의 모양(`popupDisplayStyle`) 기본값이 `'TreeListView'` 에서 `'DataGridView'` 로 바뀌었습니다. 이 팝업에는 라벨이 보이지 않으므로, 라벨도 보여 주려면 `displayLabel: true` 를 줍니다.
- 생성자 옵션 `displayLabel` (툴바 전체 라벨 표시), `contextualMenu` (`{ displayLabel: true }` 면 우클릭으로 라벨 보이기/숨기기) 가 추가되었습니다.
- 엔트리 키 `alwaysInOverflow: true` 로 항상 넘침 팝업에만 두는 항목을 만들 수 있습니다. `overflowManagement: 'dropdown'` 일 때만 씁니다. 기본값 `'scroll'` 에는 넘침 팝업이 없어 항목이 어디에도 보이지 않습니다.
- `updateNodeModel` 이 찾았는지 여부(`true` / `false`)를 반환합니다. 하위 메뉴 항목을 찾았을 때도 `true` 입니다.
- `updateNodeModel(id, { value })` 가 값에 반영됩니다.
- `layout` 항목에서 고른 뒤의 값이 객체가 아니라 `value` 문자열입니다 (위 경고).
