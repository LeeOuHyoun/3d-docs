---
title: 그리드 메서드
---

# 그리드 메서드 <Badge type="info" text="원본 분석" />

`new DataGridView({ ... })` 로 만든 그리드 객체에서 호출하는 함수입니다. DataGridView 자체 함수와 상속받은 CollectionView 함수를 함께 정리했습니다. 옵션(`grid.옵션 = 값`)은 [그리드 옵션](/datagridview/api/grid-options) 에 있습니다.

```js
const grid = new DataGridView({ treeDocument: treeDocument, columns: columns });

const doc = grid.getTreeDocument();
const info = grid.getCellInfosAt(grid.getActiveCellID());
grid.ensureNodeModelVisible(doc.getRoots()[10], false, true);
```

## 먼저 알아 둘 것: cellID 와 rowID

| 이름 | 뜻 | 얻는 방법 |
| --- | --- | --- |
| <code>cellID</code> | 셀 번호 (숫자). 대부분의 셀 함수가 받는 인자 | 이벤트의 `cellInfos.cellID`, `grid.getActiveCellID()`, `grid.layout.getCellIDFromCoordinates({ rowID, columnID })` |
| <code>rowID</code> | **지금 화면에 보이는 순서**의 행 번호. 0 부터. 헤더는 -1 (2단 헤더의 위쪽 행은 -2) | `cellInfos.rowID` |
| <code>columnID</code> | 컬럼 번호. 행 헤더는 -1 | `cellInfos.columnID` |

::: warning
`rowID` 는 펼침/접힘, 정렬, 필터에 따라 바뀝니다. 나중에 다시 쓸 행은 rowID 가 아니라 `nodeModel` 로 저장해 둡니다.
:::

## 데이터 (TreeDocument, 행)

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>getTreeDocument()</code> | <code>TreeDocument &#124; undefined</code> | 그리드에 연결된 데이터. TreeDocument 를 넣기 전이면 `undefined` |
| <code>treeDocument</code> (속성) | <code>TreeDocument &#124; null</code> | 위와 같은 객체. 대입하면 데이터 교체: `grid.treeDocument = newDoc` |
| <code>getNodeModelAtRowID(rowID)</code> | <code>TreeNodeModel</code> | 보이는 순서 rowID 의 행 |
| <code>getNodeModelAt(cellID)</code> | <code>TreeNodeModel</code> | 셀이 속한 행 |
| <code>getModelLength()</code> | <code>number</code> | 지금 화면에 표시되는 행 수 (접힌 하위 행, 필터로 빠진 행 제외. <code>paginationManager</code> 사용 시 현재 페이지 행 수만). <code>dataSource</code> 그리드에서는 뜻이 다름 ([서버 사이드 데이터](/datagridview/server-side#옵션과-함수)) |
| <code>getRowModelLength(depth?)</code> | <code>number</code> | 인자가 없으면 <code>getModelLength()</code> 와 같음. <code>depth</code> 를 주면 그 깊이의 표시 행 수 (최상위 = 0, 모든 깊이 = -1). 한 번 계산한 값을 행 수가 바뀔 때까지 그대로 반환하므로, <code>depth</code> 만 바꿔 다시 호출하면 앞의 값이 나옴. <code>dataSource</code> 그리드에서는 뜻이 다름 ([서버 사이드 데이터](/datagridview/server-side#옵션과-함수)) |
| <code>getNodesXSO()</code> | <code>XSO</code> | 행 선택 목록. `treeDocument.getXSO()` 와 같음 |

TreeDocument 자체의 함수(행 추가, 선택 목록 등)는 [데이터 (TreeDocument)](/datagridview/api/data) 에 있습니다.

## 셀 정보와 값

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>getCellInfosAt(cellID)</code> | <code>{ cellID, rowID, columnID, cellModel, nodeModel }</code> | 셀 정보. `cellModel` 은 화면에 표시되는 셀 값 |
| <code>getLightCellInfosAt(cellID)</code> | <code>{ cellID, rowID, columnID, nodeModel }</code> | 값(cellModel) 계산을 건너뛴 가벼운 버전 |
| <code>getCellInfosFromHtmlElement(el)</code> | <code>cellInfos &#124; undefined</code> | DOM 요소가 들어 있는 셀의 정보 (+ `cellView`). 셀 안 버튼 click 처리에 사용 |
| <code>getModelAt(cellID)</code> | 값 | 셀 값. 행 헤더 셀이면 `"1"` 같은 행 번호 문자열 |
| <code>setModelAt(cellID, value)</code> | - | 셀 값 바꾸기. 컬럼 `setCellValue` 가 있으면 그것을 거침 |
| <code>getCellEditableState(cellID)</code> | <code>boolean</code> | 이 셀이 지금 편집 가능한지 |
| <code>getCellDefaultTooltip(cellInfos)</code> | 툴팁 객체 | 그리드 기본 툴팁. `getCellTooltip` 함수 안에서 일부 셀만 직접 정하고 나머지는 기본 툴팁으로 반환할 때 사용 |
| <code>setCellInEdition(cellID)</code> | <code>boolean &#124; Promise</code> | 셀을 편집 상태로 전환 (활성 셀로 만들고 편집기를 엶). 편집할 수 없는 셀이면 `false` |
| <code>isCellInEdition(cellID)</code> | <code>boolean</code> | 이 셀이 지금 편집 중인지 |

::: tip
값을 바꿀 때는 보통 `nodeModel.updateOptions({ grid: { ... } })` 를 씁니다. `setModelAt` 은 cellID 만 알고 있을 때 편합니다. 자세한 방법은 [저장 후 화면 반영](/datagridview/save-and-reflect) 에 있습니다.
:::

## 활성 셀 (포커스)

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>getActiveCellID()</code> | <code>number</code> | 현재 활성 셀. 없으면 -1 |
| <code>setActiveCell(cellID, scroll?)</code> | <code>boolean</code> | 활성 셀 바꾸기. `scroll` 이 `false` 가 아니면 셀이 보이도록 스크롤. 반환값은 스크롤했는지 여부(이미 보이면 `false`). `activeCellChange` 이벤트 발생 |
| <code>getPreselectedCellID()</code> | <code>number</code> | 마우스를 올린 셀 |
| <code>setPreselectedCell(cellID)</code> | - | 마우스를 올린 것처럼 셀을 강조. `preselectedCellChange` 이벤트 발생. 터치 모드에서는 동작하지 않음 |
| <code>computeCellIDFromActiveCell(direction)</code> | <code>number</code> | 활성 셀에서 한 셀 이동한 위치의 cellID. `direction` 은 `'up'`, `'down'`, `'left'`, `'right'`, `'pageup'`, `'pagedown'`. 키보드 이동을 직접 만들 때 사용 |

## 선택

행 선택은 `rowSelection`, 셀 선택은 `cellSelection` 옵션이 `'single'` 또는 `'multiple'` 일 때 동작합니다.

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>selectNodeModel(node, add?, range?)</code> | - | 행 선택. `add: true` 면 기존 선택 유지 (multiple). `range: true` 면 활성 셀 행부터 node 까지 범위 선택 |
| <code>unselectNodeModel(node)</code> | - | 행 선택 해제 (`node.unselect()` 와 같음) |
| <code>selectCell(cellID)</code> | - | 셀 선택. 두 번째 인자로 `true` 를 주면 기존 선택 유지. `cellSelection` 이 `'none'` 이면 그 셀의 행을 선택하고, `rowSelection` 도 `'none'` 이면 활성 셀로만 만듦 |
| <code>selectAll(onlyVisible?)</code> | - | 전체 선택. `rowSelection` 이 `'multiple'` 이면 모든 행을, 아니고 `cellSelection` 이 `'multiple'` 이면 모든 셀을 선택. `true` 를 주면 펼쳐져 보이는 행만. <code>dataSource</code> 그리드에서는 불러온 행만 선택 |
| <code>selectAllVisibleNodes()</code> | - | `selectAll(true)` 와 같음 |
| <code>unselectAll()</code> | - | 행, 셀, 컬럼 선택 모두 해제 |
| <code>selectColumn(columnID)</code> / <code>unselectColumn(columnID)</code> | - | 컬럼 선택 (`columnSelection` 옵션 필요) |
| <code>isCellSelected(cellID)</code> / <code>isCellActive(cellID)</code> | <code>boolean</code> | 이 셀이 선택되어 있는지 / 활성 셀인지 |
| <code>getCellsXSO()</code> / <code>getColumnsXSO()</code> | <code>XSO</code> | 셀 선택 목록 / 컬럼 선택 목록. 행 선택 목록은 `getNodesXSO()` |

선택된 행 목록은 `grid.getTreeDocument().getSelectedNodes()` 로 읽습니다. 선택이 바뀔 때 실행할 함수는 `getXSO().onPostAdd` 같은 함수로 등록합니다 ([이벤트](/datagridview/api/events)).

## 스크롤과 강조

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>ensureNodeModelVisible(node, animate?, expandParents?, ratio?, flash?)</code> | <code>boolean</code> | 행이 보이도록 스크롤. `expandParents: true` 면 접힌 부모를 펼침. `ratio` 는 스크롤한 뒤 행이 놓일 높이 (0 = 맨 위, 0.5 = 가운데, 1 = 맨 아래). `flash: true` 면 행을 깜빡여 표시. 반환값은 스크롤했는지 여부(이미 보이면 `false`) |
| <code>ensureCellVisible(cellID, animate?, ratio?)</code> | <code>boolean</code> | 셀이 보이도록 스크롤. 이미 보이면 움직이지 않고 `false` 를 반환함 |
| <code>scrollToCellAt(cellID)</code> 또는 <code>scrollToCellAt({ cellID, animate })</code> | - | 셀이 왼쪽 위에 오도록 스크롤 |
| <code>getScrollerPosition()</code> / <code>setScrollerPosition({ x, y, animate })</code> | <code>{ x, y }</code> / - | 스크롤 위치 읽기 / 쓰기 (화면 복원용) |
| <code>flashEffectOnNodeModel('ui-modified', node)</code> | - | 행을 잠깐 깜빡여 변경을 알림 |

```js
const doc = grid.getTreeDocument();
const target = doc.getAllDescendants().find(function (n) { return n.getLabel() === 'PRT-0123'; });
grid.ensureNodeModelVisible(target, true, true, 0.5, true);
grid.selectNodeModel(target);
```

## 컬럼

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>getColumnOrGroup(key)</code> | 컬럼 정의 객체 | `key` 는 dataIndex 문자열, columnIndex 숫자, `{ dataIndex }`, `{ columnIndex }` 중 하나. 컬럼 그룹 안도 찾음 |
| <code>addColumnOrGroup(columnDef, index?)</code> | - | 컬럼 추가. 같은 dataIndex 가 있으면 추가하지 않음 (children 만 합침). `index` 가 없으면 맨 끝 |
| <code>removeColumnOrGroup(key)</code> | - | 컬럼 삭제. `key` 는 getColumnOrGroup 과 같음 |
| <code>sizeColumnToFit(columnID)</code> | <code>number</code> | 내용 길이에 맞게 컬럼 너비 조정. 계산된 너비 반환 |
| <code>sizeAllColumnsToFit(options?)</code> | - | 모든 컬럼 너비를 내용에 맞춤 (화면에 보이는 행 기준). `options` 는 아래 sizeColumnsToFit 과 같음 |
| <code>sizeColumnsToFit(columns, options?)</code> | <code>{ dataIndex: 너비 }</code> | 여러 컬럼 너비를 내용에 맞춤. `columns` 는 dataIndex, 컬럼 번호, 컬럼 정의 객체의 배열. `options` 는 `{ computeAllRows, minMax, computeColumnHeader, isUserInteraction }`. 기본은 화면에 보이는 행만 재고, `computeAllRows: true` 면 모든 행, `minMax: { minRowID, maxRowID }` 면 그 범위의 행을 잼. `computeColumnHeader: true` 면 헤더 텍스트 길이도 계산에 넣음 |
| <code>sizeColumnOrGroupToFit(columnID, rowID, options?)</code> | - | 컬럼 그룹 헤더 셀(`rowID` -2 등) 기준으로 하위 컬럼을 모두 내용에 맞춤 |
| <code>isColumnSelected(column)</code> | <code>boolean</code> | 컬럼이 선택되어 있는지 (`columnSelection` 옵션 필요) |
| <code>selectColumnOrGroup(columnDef, add?)</code> / <code>unselectColumnOrGroup(columnDef)</code> | - | 컬럼 그룹의 하위 컬럼을 한 번에 선택 / 해제. 인자는 컬럼 정의 객체 |

컬럼 숨기기, 너비, 고정, 순서를 코드로 바꾸는 함수는 그리드가 아니라 `grid.layout` 에 있습니다 → [레이아웃 메서드](/datagridview/api/layout-methods).

::: tip
컬럼 정의를 바꿀 때 `grid.columns` 배열을 직접 고치면 화면에 반영되지 않을 수 있습니다. 추가와 삭제는 위 함수를 쓰고, 전체를 바꿀 때는 `grid.columns = newColumns` 로 대입합니다.
:::

## 화면 갱신

데이터(`TreeDocument`, `TreeNodeModel`)를 바꾸면 그리드가 자동으로 다시 그리므로 **보통은 호출할 필요가 없습니다.** 컬럼 함수(`getCellValue` 등)가 외부 변수를 참조해서 데이터 변경 없이 표시만 바뀌어야 할 때 씁니다.

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>prepareUpdateView()</code> / <code>pushUpdateView()</code> | - | 여러 번의 화면 갱신을 하나로 묶음. 짝을 맞춰 호출하며, 마지막 `pushUpdateView()` 때 한 번만 다시 그림 |
| <code>updateView(options?)</code> | - | 보이는 영역을 다시 그림. 옵션을 빼면 셀 내용은 다시 읽지 않음 |
| <code>updateRowView(rowID, options?)</code> | - | 행 하나만 다시 그림 (`updateRenderedRow` 와 같음) |
| <code>updateColumnView(columnID, options?)</code> | - | 컬럼 하나의 보이는 셀만 다시 그림 (`updateRenderedColumn` 과 같음) |
| <code>updateCellView(cellID, options?)</code> | - | 셀 하나만 다시 그림 |
| <code>invalidateLayout(options?)</code> | - | 너비, 높이 계산을 다시 하고 그림 |
| <code>subscribeOnceToAllCellsRendered(fn)</code> | - | 다음 렌더링이 끝나면 한 번만 `fn` 실행 |

`options` 는 `{ updateCellContent, updateCellLayout, updateCellAttributes }` (각 `true | false`) 입니다.

| 키 | 다시 하는 일 |
| --- | --- |
| `updateCellContent` | 셀 내용. 컬럼 함수 `getCellValue`, `getCellSemantics`, `onCellRequest` 를 다시 호출해 값과 편집기를 다시 넣음 |
| `updateCellLayout` | 셀 위치와 크기, CSS 클래스 (`getCellClassName`) |
| `updateCellAttributes` | 선택, 활성, 편집 중 같은 셀 상태 표시 |

::: warning 내용을 바꾸려면 updateCellContent: true
`updateView()` 와 `invalidateLayout()` 은 옵션을 빼면 `updateCellContent` 가 `false` 라서 셀 내용을 다시 읽지 않습니다. `updateRowView`, `updateColumnView`, `updateCellView` 는 옵션을 빼면 아무것도 하지 않습니다. 컬럼 함수가 읽는 바깥 변수를 바꾼 뒤에는 `{ updateCellContent: true }` 를 전달합니다. 이때 그 범위 안에서 입력 중이던 셀의 텍스트는 원래 값으로 돌아가므로, 범위가 가장 좁은 함수를 씁니다 ([응답이 왔을 때 사용자가 입력 중이면](/datagridview/async-values#응답이-왔을-때-사용자가-입력-중이면)).
:::

## 준비 시점과 크기

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>onReady(fn)</code> | 구독 토큰 &#124; - | 그리드가 준비되면 `fn` 실행. 이미 준비됐으면 바로 실행. inject 직후에 스크롤, 선택, 너비 맞춤을 할 때 사용 |
| <code>isInitialized()</code> | <code>boolean</code> | 그리드 초기화가 끝났는지 |
| <code>onPostUpdateView(fn)</code> / <code>onPostUpdateViewOnce(fn)</code> | 구독 토큰 | 화면 갱신이 끝날 때마다 / 다음 한 번만 `fn` 실행 |
| <code>unsubscribe(token)</code> | - | 위 함수들이 반환한 구독 토큰으로 해제 |
| <code>getDimensions()</code> | <code>{ width, height }</code> | 그리드 전체 크기(px) |
| <code>getViewportDimensions()</code> | <code>{ width, height }</code> | 스크롤되는 영역의 보이는 크기(px) |
| <code>getUUID()</code> | <code>string</code> | 그리드마다 다른 내부 id. 끌어 온 데이터가 어느 그리드에서 왔는지 구별할 때 사용 |

```js
grid.inject(document.getElementById('grid'));
grid.onReady(function () {
  grid.sizeAllColumnsToFit();
});
```

## 로딩 표시

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>displayModalLoader(text?)</code> | - | 그리드 위에 로딩 표시를 덮음. `text` 를 빼면 번역된 기본 문구 (한국어 화면 `로드 중...`) |
| <code>removeModalLoader(text?)</code> | - | 로딩 표시 제거. `displayModalLoader` 에 준 것과 같은 문구를 전달해야 지워짐 |

```js
grid.displayModalLoader('불러오는 중...');
loadRows().then(function (rows) {
  const doc = grid.getTreeDocument();
  doc.prepareUpdate();
  rows.forEach(function (row) { doc.addRoot(new TreeNodeModel(row)); });
  doc.pushUpdate();
}).finally(function () {
  grid.removeModalLoader('불러오는 중...');
});
```

::: warning 띄울 때와 같은 문구로 지웁니다
`displayModalLoader('불러오는 중...')` 뒤에 `removeModalLoader()` 처럼 문구를 빼고 호출하면 로딩 표시가 지워지지 않고 남습니다. 문구를 양쪽 다 빼면 같은 기본 문구가 쓰여서 지워집니다 ([Loader, ModalLoader](/controls/webux-controls#loader-modalloader)). [보조 함수 모음](/datagridview/utils#로딩-표시-csv-내려받기) 의 `withLoader` 는 이 로딩 표시 대신 UIKIT `Mask` 모양을 씁니다.
:::

## 행을 나눠 불러오기

예제는 [서버 사이드 데이터](/datagridview/server-side) 에 있습니다.

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>onInfiniteScroll(fn, options?)</code> | - | 스크롤이 아래 / 오른쪽 끝에 닿으면 <code>fn({ reachBottom, reachRight, isVeryCloseFromBottom, isVeryCloseFromRight })</code> 호출. <code>options</code> 는 <code>{ verticalTolerance: 10, horizontalTolerance: 10 }</code> (px) |
| <code>infiniteScrollProcessDone()</code> | - | <code>onInfiniteScroll</code> 처리가 끝났음을 알림. 호출하지 않으면 <code>fn</code> 이 다시 호출되지 않음 |
| <code>requestDelayedModelData(context?, allRows?)</code> | - | 그리드 옵션 <code>onDelayedModelDataRequest</code> 콜백을 지금 호출하게 함. <code>allRows: true</code> 면 범위가 전체 행 (전체 컬럼). <code>context</code> 를 생략하면 콜백의 <code>info.context</code> 는 <code>undefined</code> |
| <code>onEndResizeOrOnReadyModelRequest(fn)</code> / <code>EndResizeOrOnReadyModelRequestDone()</code> | - | 그리드가 준비됐을 때와 크기가 바뀐 뒤 <code>fn({ RowMaxNumber, ColumnsMaxNumber, viewportDimensions, event })</code> 호출 / 처리가 끝났음을 알림 |
| <code>resetTreeDocument()</code> | - | <code>dataSource</code> 그리드의 행과 선택을 비우고 처음부터 다시 불러옴. <code>treeDocument</code> 그리드에서는 아무 일도 하지 않음 |
| <code>executePendingNotifications(callback?)</code> / <code>flushPendingNotifications()</code> | - | <code>syncClientModelOnDemand: true</code> 로 모아 둔 서버 변경을 반영 / 버림. <code>flushPendingNotifications</code> 는 2025 에만 있고 2026 그리드에는 없음 |

## 툴바, 그룹, 내보내기

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>setToolbar(json)</code> / <code>getToolbar()</code> | <code>GeneratedToolbar</code> | 툴바 만들기 / 읽기. [툴바](/datagridview/toolbar) 참고 |
| <code>groupRows({ dataIndexesToGroup: [...] })</code> | - | 행 묶기. 배열에 기준 컬럼의 dataIndex 를 순서대로 넣음. 빈 배열이면 해제. 비동기로 처리되며, 끝나면 TreeDocument 에서 `groupNodes` 이벤트가 발생함 ([행 그룹핑](/datagridview/row-grouping)) |
| <code>getGroupingOptions()</code> | 객체 &#124; <code>undefined</code> | 마지막으로 groupRows 에 전달한 객체. 한 번도 묶지 않았으면 undefined |
| <code>createGroupingUI()</code> | 칩 컨트롤 | 컬럼 헤더를 끌어 놓으면 그 컬럼으로 행을 묶어 주는 영역(`DS/Controls/SelectionChips`)을 만들어 반환함. 화면에는 `inject` 로 직접 넣어야 함 |
| <code>getAsCSV(options?)</code> | <code>string</code> | 그리드 내용을 CSV 문자열로 반환. 아래 옵션 표 참고. 행을 나눠 불러오는 그리드에서는 그 순간 불러온 행만 담김 |
| <code>setFindStr(text, matchCase?)</code> / <code>closeFind()</code> | - | 찾기 실행 / 닫기 ([찾기](/datagridview/find-and-print#찾기)) |
| <code>goToNextMatchingCell()</code> / <code>goToPreviousMatchingCell()</code> | - | 찾기 결과 이동 |
| <code>setUseClipboardFlag(flag)</code> / <code>getUseClipboardFlag()</code> | - / <code>boolean</code> | 기본 true. `false` 로 하면 Ctrl+C / Ctrl+X / Ctrl+V 때 그리드가 셀 값을 시스템 클립보드로 복사 / 붙여넣기 하지 않음 (앱이 복사 동작을 직접 처리할 때) |
| <code>onCopy()</code> / <code>onCut()</code> / <code>onPaste()</code> | - | Ctrl+C / Ctrl+X / Ctrl+V 때 그리드가 호출하는 함수. 그리드 인스턴스에 같은 이름의 함수를 넣으면 동작이 바뀜 (`grid.onCopy = function () { ... }`). 기본 동작은 `onCopyDefault()` / `onCutDefault()` / `onPasteDefault()` |
| <code>lockUI()</code> / <code>unlockUI()</code> | - | 셀의 마우스 입력을 막음 / 다시 받음. 스크롤 영역에 `wux-ui-locked` 클래스(CSS `pointer-events: none`)를 추가 / 제거하는 방식이라 키보드 입력은 막지 않음. 그리드도 스크롤하는 동안 스스로 사용함 |
| <code>getVisibleCellsInViewport()</code> | 객체 | 지금 화면에 그려진 셀의 cellID 를 키로 둔 객체 (`{ cellID: cellID }`). 배열이 아니므로 `Object.keys(...)` 로 순회함 |
| <code>cellShouldBeSelected(cellID)</code> | <code>boolean</code> | 그 셀이 선택할 수 있는 위치에 있는지. 컬럼 헤더와 행 헤더의 셀이면 `false`, 나머지는 `true` |
| <code>getFindableAttributes()</code> | 문자열 배열 | 지금 보이는 컬럼의 헤더 텍스트 목록 (화면 순서) |
| <code>destroy()</code> | - | 그리드 정리. 위젯이 닫힐 때 호출 |

`getAsCSV(options)` 옵션:

| 키 | 값 | 설명 |
| --- | --- | --- |
| <code>onlySelectedRows</code> | <code>true &#124; false</code> | 선택된 행만. 선택된 행이 없으면 `getAsCSV` 가 `undefined` 를 반환함 |
| <code>columnKeys</code> | dataIndex 배열 | 내보낼 컬럼 지정 |
| <code>allColumns</code> | <code>true &#124; false</code> | 숨긴 컬럼까지 모두 (기본은 보이는 컬럼, 화면 순서) |
| <code>columnSeparator</code> | 문자열 | 구분자. 기본 `,` |
| <code>forceQuotes</code> | <code>true &#124; false</code> | 모든 값을 큰따옴표로 감쌈 |
| <code>canNodeModelBeExported</code> | fn(node) → boolean | false 를 반환한 행은 내보내지 않음 (그룹 행을 뺄 때 사용) |
| <code>addLevelInformation</code> | <code>true &#124; false</code> | 맨 앞에 깊이(getNodeDepth) 열을 추가 |

반환 문자열은 엑셀에서 한글이 깨지지 않도록 맨 앞에 UTF-8 바이트 순서 표시(Byte Order Mark, `\ufeff`)가 붙어 있습니다(부품 구성표 BOM 과는 다른 말입니다). 컬럼별 값은 컬럼 옵션 `getCellValueForExport` 로 바꿀 수 있습니다.

## 우클릭 메뉴, 셀 직접 그리기, 상태바

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>buildDefaultContextualMenu(params, options?)</code> | 메뉴 항목 배열 | 그리드 기본 우클릭 메뉴. `onContextualEvent` 안에서 기본 메뉴에 항목을 더할 때 사용 ([우클릭 메뉴](/datagridview/context-menu#그리드-기본-메뉴-쓰기)) |
| <code>insertRowCallback(nodeModel, rowID, cellInfos)</code> | - | 기본 우클릭 메뉴의 "행 삽입" 으로 빈 행이 추가된 직후에 호출됨. `grid.insertRowCallback = fn` 으로 바꿔 넣음 |
| <code>registerReusableCellContent({ id, buildContent, cleanContent })</code> | - | 직접 그리는 셀의 내용 등록. 같은 id 로 다시 등록하면 대체 ([셀 직접 그리기](/datagridview/custom-cell)) |
| <code>isReusableCellContentRegistered(id)</code> | <code>boolean</code> | 그 id 가 등록되어 있는지 |
| <code>reuseCellContent(id)</code> | 등록한 내용 | 등록한 내용 하나를 가져옴. 컬럼 `onCellRequest` 안에서 사용 |
| <code>buildStatusBar(items)</code> | - | 그리드 아래 상태바 만들기. 만든 뒤 객체는 `grid.elements.statusBar` ([상태바](/datagridview/status-bar)) |
| <code>getTypeRepresentationFactory()</code> | <code>TypeRepresentationFactory</code> | 그리드가 쓰는 타입(`typeRepresentation`)을 등록하고 찾는 객체. [사용자 타입 등록](/tweakers/custom-type) 에 사용 |

## 사용자 뷰, 일괄 수정, 인쇄

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>getCustomViewsManager()</code> | 사용자 뷰 관리 객체 | 컬럼 구성과 정렬을 "뷰" 로 저장하고 바꾸는 관리 객체. 처음 호출할 때 만들어짐 |
| <code>loadCustomViews(views, current?)</code> | - | 사용자 뷰 목록을 통째로 바꾸고 `current` 뷰를 적용. `current` 는 순번 또는 identifier. 뷰의 형식은 [뷰 하나의 키](/datagridview/custom-views#뷰-하나의-키). `layoutDensity` 가 있는 뷰를 넣으면 그 밀도가 원래 밀도가 되어 기본 뷰로 돌아가지 않음 ([주의](/datagridview/custom-views#주의)) |
| <code>showCustomViewsDialog()</code> | 다이얼로그 | 사용자 뷰 다이얼로그 열기. 헤더 우클릭 기본 메뉴의 "테이블 보기 구성..." 과 같음 |
| <code>DataGridView.hasPreferences(identifier)</code> | <code>boolean</code> | (정적 함수) 그 identifier 로 저장된 화면 상태가 있는지 |
| <code>DataGridView.importJsonPreferences(identifier, json)</code> | - | (정적 함수) 그리드를 만들기 전에 화면 상태를 넣어 둠. 항상 localStorage 에 씀 ([예제](/datagridview/custom-views#예제-4-상태를-서버에-저장하고-복원하기)) |
| <code>showModelMassUpdateDialog()</code> | - | 여러 행 일괄 수정 다이얼로그 열기. `editableFlag` 와 `massUpdateAllowedFlag` 가 모두 true 인 컬럼이 대상 ([일괄 수정](/datagridview/find-and-print#일괄-수정)) |
| <code>generatePrintableViewHTML()</code> | <code>string</code> | 지금 보이는 행을 인쇄용 `table` HTML 문자열로 만들어 반환함 |
| <code>openPrintableViewWindow()</code> | - | 인쇄용 화면을 만들어 엶. 컬럼 옵션 `printableFlag: false` 인 컬럼은 제외. 인자로 `true` 를 주면 브라우저 인쇄 창까지 바로 엶 ([인쇄](/datagridview/find-and-print#인쇄)) |

## 끌어 놓기

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>getRowReorderEnabledState()</code> | <code>boolean</code> | 지금 행 순서 바꾸기가 되는 상태인지 (rowDragEnabledFlag, rowReorderEnabledFlag 가 모두 true 이고 꺼 둔 상태가 아닐 때 true) |
| <code>disableRowReordering()</code> / <code>enableRowReordering()</code> | - | 행 순서 바꾸기를 잠시 끄기 / 되돌리기. 횟수를 세므로 끈 만큼 켜야 함. 그룹핑 중에는 그리드가 스스로 끔 |
| <code>getDraggedRowData(event)</code> | <code>{ uuid, rowID, label, icons, grid, nodeModel, listOfDumpedNodes } &#124; undefined</code> | Drop 콜백에서 끌어 온 행 정보 읽기. nodeModel 은 행 객체가 아니라 내부 id |
| <code>getDraggedColumnData(event)</code> | <code>{ uuid, label, rowID, columnID } &#124; undefined</code> | Drop 콜백에서 끌어 온 컬럼 헤더 정보 읽기 |

예제는 [끌어 놓기](/datagridview/drag-and-drop) 에 있습니다.

## 정렬, 그룹 다시 적용

| 함수 | 반환값 | 설명 |
| --- | --- | --- |
| <code>reapplySortModel()</code> | - | 지금 `sortModel` 로 다시 정렬. 행을 추가하거나 값을 바꾼 뒤 순서를 다시 맞출 때 |
| <code>reapplyRowGrouping()</code> | - | 지금 그룹 설정으로 다시 묶음. 묶은 뒤 추가한 행은 자동으로 그룹에 들어가지 않으므로 이때 호출 ([행 그룹핑](/datagridview/row-grouping#예제-9-행을-추가한-뒤-다시-묶기)) |
| <code>getFilterViewManager()</code> | 필터 화면 관리 객체 | 사용자 정의 필터 화면 등록 (`registerFilterView`) 에 사용 ([필터](/datagridview/api/filter)) |
