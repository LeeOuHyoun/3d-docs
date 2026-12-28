---
title: GeneratedToolbar API
---

# GeneratedToolbar API <Badge type="info" text="원본 분석" />

툴바의 생성자 옵션, 메서드, 이벤트입니다. 엔트리(툴바 항목 하나를 정의한 JSON 객체)의 키는 [툴바 (setToolbar)](/datagridview/api/toolbar) 에, 사용법은 [GeneratedToolbar](/tweakers/generated-toolbar) 가이드에 있습니다.

```js
const toolbar = new GeneratedToolbar({
  items: GeneratedToolbar.prototype.createTreeDocument({
    entries: [{
      id: 'save',
      dataElements: {
        typeRepresentation: 'function',
        label: '저장',
        value: function (e) { e.context.executionContext.save(); }
      }
    }]
  }),
  executionContext: myView,
  overflowManagement: 'dropdown'
}).inject(el);
```

## 생성자 옵션

만든 뒤에도 `toolbar.키 = 값` 으로 바꿀 수 있습니다.

| 키 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- |
| <code>items</code> | <code>null</code> | TreeDocument | <code>createTreeDocument(json)</code> 으로 만든 항목 목록 |
| <code>executionContext</code> | - | 임의의 객체 | 콜백에서 <code>e.context.executionContext</code> 로 받을 객체 (예: 화면 객체) |
| <code>overflowManagement</code> | <code>'scroll'</code> | <code>'scroll' &#124; 'dropdown'</code> | 공간이 부족할 때의 처리. <code>'scroll'</code> 은 툴바를 스크롤해서 보고, <code>'dropdown'</code> 은 넘친 항목을 ⋮ 버튼 안에 모음 |
| <code>direction</code> | <code>'horizontal'</code> | <code>'horizontal' &#124; 'vertical'</code> | 항목을 늘어놓는 방향 (가로 / 세로) |
| <code>typeRepresentationFactory</code> | 새로 만듦 | TypeRepresentationFactory | 편집기를 만들 때 쓰는 Factory. 2025 에서는 undefined 를 넣으면 오류가 나므로, 전달할 Factory 가 없으면 키를 넣지 않음 |
| <code>popupDisplayStyle</code> | <code>'TreeListView'</code> (2026: <code>'DataGridView'</code>) | <code>'TreeListView' &#124; 'Basic'</code> (2026: <code>'DataGridView' &#124; 'Basic'</code>) | 넘친 항목을 보여 줄 팝업의 모양. 기본 팝업은 너비를 맞춰 한 줄에 하나씩 보여 주고, 라벨은 2025 에서는 항상, 2026 에서는 <code>displayLabel: true</code> 일 때만 보임. <code>'Basic'</code> 은 툴바에 있던 모양 그대로 세로로 늘어놓음 |
| <code>addTweakersIDs</code> | <code>false</code> | <code>boolean</code> | 항목의 편집기 요소에 <code>tweaker_id</code> 속성(값은 엔트리 id)을 넣을지 여부. 자동화 테스트에서 요소를 찾을 때 씀 |
| <code>disabled / visibleFlag / touchMode / domId</code> | <code>false / true / - / null</code> | <code>boolean / boolean / boolean / string</code> | 비활성화 여부(모든 항목에 적용) / 표시 여부 / 터치하기 쉽게 크게 그릴지 여부 / 툴바 요소의 id |
| <code>displayLabel</code> <Badge type="warning" text="2026" /> | <code>false</code> | <code>boolean</code> | 모든 항목에 라벨도 표시할지 여부 |
| <code>contextualMenu</code> <Badge type="warning" text="2026" /> | - | <code>{ displayLabel: true }</code> | 툴바를 우클릭하면 라벨 표시를 켜고 끄는 메뉴가 나오게 함 |

`overflowManagement: 'dropdown'` 일 때 모든 항목이 버튼(`function`, `functionIcon`, `functionMenu` 등)이면 넘친 항목은 메뉴로 나옵니다. 입력란, 콤보, 체크박스처럼 버튼이 아닌 항목이 하나라도 있거나 `popupDisplayStyle: 'Basic'` 이면 팝업으로 나옵니다.

## 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>createTreeDocument(json)</code> | <code>{ entries }</code> 객체나 JSON 문자열을 <code>items</code> 에 넣을 TreeDocument 로 변환해 반환함. 툴바를 만들기 전에 필요하므로 <code>GeneratedToolbar.prototype.createTreeDocument(...)</code> 로 호출함. <code>entries</code> 가 없으면 null. <code>enums</code>, <code>typeRepresentations</code> 는 등록하지 않음 |
| <code>updateModel(json)</code> | 항목 전체를 새 JSON 으로 바꿈. 사용자가 입력한 값과 바뀐 상태는 새 JSON 의 값으로 돌아감. 변환하면서 전달한 객체를 수정하므로 호출할 때마다 새 객체를 만듦 |
| <code>updateNodeModel(id, opts)</code> | 항목 하나의 상태나 값을 바꿈. 툴바 전체를 다시 그리지 않고 그 항목만 바뀜. 최상위에 없으면 하위 메뉴에서 찾음. 찾았는지를 true / false 로 반환함 (2025 는 최상위에서 찾았을 때만 true, 나머지는 undefined) |
| <code>getNodeModelByID(id)</code> | 최상위 항목의 노드(TreeNodeModel)를 반환함. 없는 id 이거나 하위 메뉴 항목이면 undefined |
| <code>prepareUpdateView() / pushUpdateView()</code> | <code>pushUpdateView</code> 를 호출하면 툴바 전체를 지우고 다시 그림 (<code>onReady</code> 도 다시 발생). 두 호출 사이의 <code>updateNodeModel</code> 은 모아 두지 않고 바로 적용됨. 라벨처럼 다시 그려야 보이는 것을 바꿀 때 씀 |
| <code>giveFocusTo(id)</code> | 그 항목으로 포커스를 옮김. 없는 id 면 오류(TypeError)가 남 |
| <code>isReady()</code> | 모든 항목의 편집기를 만들었는지 여부. 툴바를 만든 직후에는 false 이고, 한 번 true 가 되면 툴바를 다시 그리는 중에도 true |
| <code>showAllAndResize()</code> | 넘쳐서 숨긴 항목을 모두 되돌린 뒤 지금 크기에 맞춰 다시 배치함 |
| <code>inject(el) / getContent() / destroy()</code> | 툴바를 요소에 넣음 / 툴바의 DOM 요소를 반환함 / 툴바를 없앰 |

`addEntry`, `removeEntry` 처럼 항목 하나를 추가하거나 삭제하는 메서드는 없습니다. `updateModel` 로 전체를 바꾸거나 `toolbar.items`(TreeDocument)의 `addRoot` / `removeRoot` 를 씁니다.

## 이벤트

`toolbar.addEventListener(이름, fn)` 으로 등록합니다.

| 이벤트 | 시점 |
| --- | --- |
| <code>onReady</code> | 툴바 전체를 그릴 때마다. 처음 한 번, <code>pushUpdateView</code> 때마다, <code>updateModel</code> 때는 항목 수만큼 여러 번, <code>items.addRoot / removeRoot</code> 때 |
| <code>modelUpdated</code> | 항목 하나가 바뀔 때마다. 엔트리의 <code>onNodeUpdate</code> 바로 다음. <code>updateNodeModel</code> 로 상태(<code>disabled</code> 등)만 바꿔도 발생 |
| <code>dimensionsChanged</code> | <code>overflowManagement: 'dropdown'</code> 이면 툴바의 크기가 바뀔 때마다. 기본값 <code>'scroll'</code> 이면 툴바를 그린 직후에만 발생하고, 크기가 바뀔 때는 발생하지 않음. 항목의 편집기에서 발생한 같은 이름의 이벤트도 받음 |
| <code>displayLabelChange</code> <Badge type="warning" text="2026" /> | <code>displayLabel</code> 이 바뀔 때 |

## 엔트리 변환 규칙

`createTreeDocument` 는 엔트리의 키를 아래 위치로 옮겨 노드에 저장합니다. 그래서 값을 바꿀 때는 `updateNodeModel(id, { grid: { data: 값 } })`, 읽을 때는 `node.getAttributeValue('data')` 를 씁니다.

| 엔트리 | 저장 위치 |
| --- | --- |
| <code>dataElements.typeRepresentation</code> | <code>grid.typeRep</code> |
| <code>dataElements.value</code> | <code>grid.data</code>. 2025 는 null 이면 옮기지 않아 undefined 로 읽힘 |
| <code>dataElements.icon</code> | <code>grid.semantics.icon</code> |
| <code>dataElements.readOnly / disabled</code> | <code>grid.readOnly / grid.disabled</code> 와 항목 옵션 최상위 양쪽 |
| <code>dataElements.action</code> 안의 키 | <code>grid.data</code> 에 복사 |
| 그 밖의 <code>dataElements.*</code> | 항목 옵션 최상위 (<code>label</code>, <code>tooltip</code>, <code>visibleFlag</code> ...) |
| <code>children</code> | <code>grid.data.menu</code> (하위는 <code>submenu</code>). 각 항목의 <code>dataElements</code> 는 풀어서 넣고 <code>label</code> 은 <code>title</code>, <code>typeRepresentation</code> 은 <code>type</code> 으로 바꿈. <code>value</code> 를 함께 넣으면 <code>children</code> 은 쓰이지 않음 |

- `getAttributeValue(이름)` 은 `grid` 안의 값과 `label` 만 읽습니다. `tooltip`, `visibleFlag` 처럼 최상위에 저장된 값은 `node.options.tooltip` 으로 읽습니다.
- 지금 비활성 상태인지는 `node.options.disabled` 로 읽습니다. 2025 에서는 `updateNodeModel` 로 바꾼 뒤에도 `getAttributeValue('disabled')` 가 처음 값을 반환합니다.
- 엔트리에 `grid` 키를 직접 넣으면 `grid is a reserved keyword` 오류가 나고, `dataElements` 나 그 안의 `typeRepresentation` 이 없으면 `Missing dataElements` 로 시작하는 오류가 납니다.
- 변환은 전달한 엔트리 객체를 직접 수정합니다. 같은 객체로 다시 호출하면 `Missing dataElements` 오류가 나므로 호출할 때마다 엔트리를 새로 만듭니다.
