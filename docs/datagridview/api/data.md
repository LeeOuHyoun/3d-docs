---
title: 데이터 (TreeDocument)
---

# 데이터 (TreeDocument / TreeNodeModel) <Badge type="info" text="원본 분석" />

그리드에 표시할 데이터입니다. `TreeDocument` 가 그리드의 데이터 전체, `TreeNodeModel` 이 행 하나입니다.

```js
const treeDocument = new TreeDocument();
treeDocument.prepareUpdate();
treeDocument.addRoot(new TreeNodeModel({ label: 'PRT-0001', grid: { title: '브라켓' } }));
treeDocument.pushUpdate();
```

::: tip
서버 저장 후 행 값을 바꾸거나 변경 이력을 관리하는 함수는 [저장 후 화면 반영](/datagridview/save-and-reflect) 에 정리되어 있습니다.
:::

## 그리드의 TreeDocument 가져오기와 교체하기

이미 만든 그리드에서 데이터를 다시 얻을 때는 `getTreeDocument()` 를 씁니다.

```js
const treeDocument = grid.getTreeDocument();
treeDocument.getSelectedNodes();
```

| 상황 | 방법 | 비고 |
| --- | --- | --- |
| 그리드 객체가 있을 때 | <code>grid.getTreeDocument()</code> | 권장. TreeDocument 를 지정하기 전이면 `undefined` |
| 그리드 객체가 있을 때 | <code>grid.treeDocument</code> | 같은 객체. 지정하기 전이면 `null` |
| 행(TreeNodeModel)만 있을 때 | <code>nodeModel.getTreeDocument()</code> | 이벤트의 `cellInfos.nodeModel` 등 |
| 툴바 동작 모듈 안 | <code>e.context.executionContext.treeDocument</code> | [툴바](/datagridview/toolbar) 참고 |
| 데이터 전체를 교체할 때 | <code>grid.treeDocument = newTreeDocument</code> | 별도 `setTreeDocument` 함수는 없음 |
| <code>dataSource</code> 그리드일 때 | <code>grid.getTreeDocument()</code> | 그리드가 안에서 만든 TreeDocument. 불러온 행만 들어 있고 <code>grid.treeDocument</code> 는 <code>null</code> ([서버 사이드 데이터](/datagridview/server-side)) |

## new TreeNodeModel({ ... }) — 행

| 키 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- |
| <code>label</code> | <code>undefined</code> | 문자열 | 트리 컬럼(dataIndex 'tree') 값 |
| <code>grid</code> | <code>{}</code> | { dataIndex: 값, ... } | 나머지 컬럼 값. 컬럼이 없는 키(서버 ID 등)도 넣어 둘 수 있음 |
| <code>children</code> | <code>null</code> | TreeNodeModel 배열 &#124; <code>[]</code> &#124; 없음 | 하위 행. 없으면 하위 행이 없는 행(펼침 아이콘 없음), 빈 배열 <code>[]</code> 이면 "하위 행이 있지만 아직 안 불러옴" 으로 펼침 아이콘이 생김 ([트리 구조](/datagridview/tree)) |
| <code>icons</code> | <code>[]</code> | 아이콘 배열 | 트리 셀 텍스트 앞 아이콘. 아래 "아이콘과 배지" 참고 |
| <code>badges</code> | 네 모서리 모두 <code>null</code> | <code>{ topLeft, topRight, bottomLeft, bottomRight }</code> | 아이콘 모서리에 겹쳐 그리는 작은 아이콘 |
| <code>data</code> | <code>{}</code> | 객체 | 화면에 표시하지 않고 행과 함께 보관할 값. <code>node.options.data</code> 로 읽음 |

### 아이콘과 배지

```js
new TreeNodeModel({
  label: 'ASM-0001',
  icons: [{ iconName: 'folder', fontIconFamily: 1 }],
  badges: { bottomRight: 'lock' },
  grid: { title: '구동 어셈블리' }
});
```

| 형태 | 예 | 설명 |
| --- | --- | --- |
| 폰트 아이콘 | <code>{ iconName: 'folder', fontIconFamily: 1 }</code> | 3DS 폰트 아이콘. <code>fontIconFamily</code> 의 1 은 <code>WUXManagedFontIcons.Font3DS</code>(0 은 FontAwesome). <code>{ iconName: 'user' }</code> 처럼 이름만 넣어도 3DS 폰트로 그려짐 |
| 이미지 주소 | <code>'.../common/images/iconSmallPart.png'</code> | 타입 아이콘 이미지 주소 문자열. 실제 앱에서 가장 흔한 형태 |
| 행을 만든 뒤에 바꾸기 | <code>node.setIcons([...])</code>, <code>node.setBadges({ bottomRight: 'filter' })</code> | <code>setIcons</code> 는 <code>updateOptions({ icons })</code> 와 같음 |

## new TreeDocument({ ... }) — 그리드의 데이터 전체

| 키 | 값 | 설명 |
| --- | --- | --- |
| <code>useAsyncPreExpand</code> | <code>true &#124; false</code> | 펼칠 때 <code>node.preExpandDone()</code> 이 호출될 때까지 기다림. 하위 행 지연 로딩용 ([트리 구조](/datagridview/tree#펼칠-때-하위-행-불러오기)) |
| <code>shouldAcceptDrag</code> | <code>function (nodeModel) → boolean</code> | false 면 그 행은 끌리지 않음. 기본은 항상 true ([예제](/datagridview/drag-and-drop#예제-7-특정-행은-못-끌게-하기)) |
| <code>shouldAcceptDrop</code> | <code>function (info) → boolean</code> | 끌어 온 행을 그 자리에 놓아도 되는지. info = { dropNode, dropPosition, parentTreeNodeModel, draggedNodes, draggedTreeNodeModel }. 기본은 항상 true ([놓아도 되는 자리 정하기](/datagridview/drag-and-drop#놓아도-되는-자리-정하기-shouldacceptdrop)) |
| <code>nodeModelClass</code> | 클래스 | <code>addRoot</code>, <code>addChild</code> 에 TreeNodeModel 대신 옵션 객체를 그대로 전달했을 때 행을 만들 클래스. 기본은 TreeNodeModel 이고, 이를 상속한 클래스를 넣음 |

## 자주 쓰는 함수

### TreeDocument

| 함수 | 설명 |
| --- | --- |
| <code>prepareUpdate() / pushUpdate()</code> | 여러 변경을 묶어 한 번에 화면 반영 |
| <code>addRoot(node) / removeRoot(node)</code> | 최상위 행 추가 / 삭제 |
| <code>getRoots() / getAllDescendants()</code> | 최상위 행 / 하위까지 전체 행 |
| <code>getSelectedNodes()</code> | 선택된 행 |
| <code>getXSO()</code> | 선택된 행을 관리하는 객체. 선택이 바뀔 때 발생하는 이벤트는 [이벤트](/datagridview/api/events) 참고 |
| <code>setFilterModel({...})</code> | 컬럼 필터 지정 ([필터](/datagridview/api/filter)) |
| <code>expandAll() / collapseAll()</code> | 트리 전체 펼치기 / 접기 |
| <code>onPreExpand(fn)</code> | 행을 펼치기 직전에 호출할 함수를 등록. 다시 등록하면 이전 함수를 대체 |
| <code>empty()</code> | 모든 행 제거 |

### TreeNodeModel

| 함수 | 설명 |
| --- | --- |
| <code>addChild(node, index?)</code> | 하위 행 추가. index 를 주면 그 위치(0부터)에 넣음. 이미 다른 행의 하위 행이면 그 행에서 빠지고 이 행으로 옮겨짐 |
| <code>remove()</code> | 이 행 제거 (최상위 행에도 사용 가능) |
| <code>getChildren() / hasChildren() / getParent()</code> | 하위 행 배열 / 하위 행이 1개 이상인지 / 부모 행(최상위 행에서는 <code>null</code> 이 아니라 화면에 없는 내부 노드를 반환) |
| <code>isRoot() / getNodeDepth()</code> | 최상위 행인지 / 깊이(최상위 = 0) |
| <code>getNodeSource()</code> | <code>TreeNodeModel.NODE_SOURCE.MODEL</code>(0, 일반 행) / <code>GROUPING</code>(1, 그룹 행). 그룹 행을 걸러낼 때 사용 ([행 그룹핑](/datagridview/row-grouping#일반-행과-구분하기)) |
| <code>expand() / collapse() / expandAll() / isExpanded()</code> | 이 행 펼치기 / 접기 / 하위까지 모두 펼치기 / 펼쳐져 있는지 |
| <code>preExpandDone()</code> | 펼칠 때 하위 행을 불러오는 경우, 준비가 끝났다고 그리드에 알림. 호출해야 행이 펼쳐짐 |
| <code>getAttributeValue(dataIndex)</code> | 셀 값 읽기 (트리 컬럼 값은 <code>getLabel()</code>) |
| <code>getLabel() / setLabel(text)</code> | 트리 컬럼 값 읽기 / 바꾸기 |
| <code>updateOptions({ grid: {...} })</code> | 셀 값 바꾸기 (화면 자동 반영) |
| <code>getIcons() / setIcons(icons) / setBadges(badges)</code> | 아이콘, 배지 읽기 / 바꾸기 |
| <code>show() / hide()</code> | 행 보이기 / 숨기기 |
| <code>select() / unselect() / isSelected()</code> | 행 선택 / 선택 해제 / 선택되어 있는지 |
| <code>getTreeDocument()</code> | 이 행이 속한 TreeDocument. 제거된 행은 <code>undefined</code> (변경 트랜잭션 모드에서는 제거한 뒤에도 그대로 반환) |
