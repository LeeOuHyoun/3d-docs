---
title: 그리드 옵션
---

# 그리드 옵션 <Badge type="info" text="원본 분석" />

`new DataGridView({ ... })` 에 전달하는 설정 객체 최상위 키입니다. DataGridView 자체 옵션과 상속받은 CollectionView, Controls/Abstract 옵션을 함께 정리했습니다.

생성 후에도 `grid.옵션 = 값` 으로 바꿀 수 있습니다 (readOnly 표시 제외). 그리드 객체에서 호출하는 함수는 [그리드 메서드](/datagridview/api/grid-methods) 에 있습니다.

"사용" 열은 enovia2025 webapps 에서 DataGridView 를 쓰는 앱 파일 119개 가운데 그 이름이 나오는 파일 수입니다. `height`, `disabled` 처럼 그리드가 아닌 곳에도 흔히 쓰이는 이름은 셀 수 없어서 `-` 로 두었습니다.

```js
const grid = new DataGridView({
  treeDocument: treeDocument,
  columns: columns,
  rowSelection: 'single',
  showRowIndexFlag: false
});
grid.showColumnBorderFlag = true;
```

## 데이터

| 키 | 사용 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>treeDocument</code> | - | <code>TreeDocument</code> | <code>null</code> | <code>new TreeDocument()</code> | 표시할 데이터. 행 = TreeNodeModel |
| <code>columns</code> | - | <code>array</code> | <code>[]</code> | 컬럼 정의 배열 | [컬럼 옵션](/datagridview/api/column-options) 참고 |
| <code>defaultColumnDef</code> | 72 | <code>object</code> | [컬럼 옵션](/datagridview/api/column-options)의 기본값 | 컬럼 옵션 객체 | 모든 컬럼 공통 기본값. 빠진 키는 원래 기본값으로 채워짐 |
| <code>layoutOptions</code> | 36 | <code>object (readOnly)</code> | <code>null</code> | [layoutOptions](/datagridview/api/layout-options) 참고 | 레이아웃 옵션. 생성할 때만 지정 가능 |
| <code>dataSource</code> | 1 | <code>object</code> | <code>null</code> | <code>new DataSourceBase()</code> | 행을 필요한 만큼만 서버에서 불러오는 방식. <code>treeDocument</code> 대신 넣음 ([서버 사이드 데이터](/datagridview/server-side)) |
| <code>virtuallyLoadAllModelItems</code> | 5 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | <code>dataSource</code> 와 같이 쓸 때, 스크롤 막대를 처음부터 전체 길이로 설정하고 보이는 위치의 행만 불러옴. <code>treeDocument</code> 그리드에서는 상태바 행 수 계산만 바뀜 ([불러오는 방식 두 가지](/datagridview/server-side#불러오는-방식-두-가지)) |
| <code>syncClientModelOnDemand</code> | 0 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | <code>dataSource.pushUpdatesNotifications</code> 로 받은 변경을 바로 반영하지 않고 모아 둠. <code>grid.executePendingNotifications()</code> 를 호출할 때 반영 ([서버가 먼저 알려 주는 변경](/datagridview/server-side#서버가-먼저-알려-주는-변경)) |
| <code>documentClassForServerSide</code> | 1 | <code>function</code> | TreeDocument | 클래스 | <code>dataSource</code> 그리드가 안에서 만드는 TreeDocument 의 클래스 |
| <code>onDelayedModelDataRequest</code> | 14 | <code>function</code> | <code>null</code> | <code>function (info)</code> | 화면에 보이는 행 범위(<code>startNodeIndex</code>, <code>endNodeIndex</code>)를 알려 주는 콜백. 느린 컬럼 값을 보이는 행만 채울 때 ([보이는 행의 값만 나중에 채우기](/datagridview/server-side#예제-6-대안-보이는-행의-값만-나중에-채우기)) |
| <code>pageScrollValueTriggeringInfiniteScroll</code> | 2 | <code>number&#124;object</code> | <code>undefined</code> | 0 과 1 사이 숫자 &#124; <code>{ x, y }</code> | <code>onInfiniteScroll</code> 콜백을 바닥에 닿기 전에 호출함. 0.5 면 스크롤할 수 있는 거리의 절반 지점 ([스크롤이 끝에 닿으면 행 더하기](/datagridview/server-side#예제-5-대안-스크롤이-끝에-닿으면-행-더하기)) |
| <code>paginationManager</code> | 2 | <code>object</code> | <code>undefined</code> | <code>new DataGridViewPaginationManager({ pageSize, currentPage, nodeDepth })</code> | 행을 페이지로 나눠 표시. pageSize 기본 100, currentPage 기본 1, nodeDepth 기본 0 (-1 이면 모든 깊이의 행을 셈). 모듈 <code>DS/DataGridView/DataGridViewPaginationManager</code> ([페이지 나누기](/datagridview/find-and-print#페이지-나누기)) |
| <code>maxVisibleRowCount</code> | 8 | <code>number</code> | <code>undefined</code> | 숫자 | 그리드 높이를 행 N개와 헤더의 높이에 맞춰 자동 계산 (행이 적으면 그만큼만) |
| <code>height</code> | - | <code>integer&#124;string</code> | <code>'inherit'</code> | 'inherit' &#124; 숫자 | 그리드 높이 |
| <code>placeholder</code> | - | <code>string</code> | 번역된 기본 문구 (한국어 화면 <code>개체를 찾을 수 없음</code>) | 문자열 | 행이 없을 때 표시할 문구 |
| <code>shouldNodeBeRepresented</code> | 1 | <code>function</code> | - | <code>function (nodeModel) → boolean</code> | false 를 반환하는 행은 그리드에 표시하지 않음 |

## 선택

| 키 | 사용 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>rowSelection</code> | 89 | <code>string</code> | <code>'multiple'</code> | <code>'none' &#124; 'single' &#124; 'multiple'</code> | 행 선택 방식 |
| <code>cellSelection</code> | 85 | <code>string</code> | <code>'multiple'</code> | <code>'none' &#124; 'single' &#124; 'multiple'</code> | 셀 선택 방식 |
| <code>columnSelection</code> | 20 | <code>string</code> | <code>'none'</code> | <code>'none' &#124; 'single' &#124; 'multiple'</code> | 컬럼 전체 선택 방식. 헤더에 마우스를 올리면 나오는 체크박스로 선택함 (헤더를 클릭하면 정렬만 바뀜) |
| <code>showSelectionCheckBoxesFlag</code> | 40 | <code>string&#124;boolean</code> | <code>'OnOver'</code> | <code>'OnOver' &#124; true &#124; false</code> | 행 헤더, 컬럼 헤더, 모서리 셀(전체 선택)의 선택 체크박스. 'OnOver' = 행 헤더와 컬럼 헤더는 마우스를 올렸을 때만 표시, true = 항상 표시, false = 모두 숨김 |
| <code>selectionStyle</code> | 5 | <code>string</code> | <code>''</code> | <code>'' &#124; 'lightSelectionEdging'</code> | 선택 표시 방식. lightSelectionEdging 이면 배경을 칠하지 않고, 선택한 셀은 테두리로, 선택한 행은 왼쪽의 파란 막대로 표시 |
| <code>cellActivationFeedback</code> | 14 | <code>string</code> | <code>'cell'</code> | <code>'cell' &#124; 'row' &#124; 'none'</code> | 활성 셀(키보드 포커스가 놓인 셀)을 강조하는 범위. 'row' 면 행 전체를 강조하고, ← / → 키가 셀 이동 대신 행 접기 / 펼치기로 동작함 |
| <code>cellPreselectionFeedback</code> | 11 | <code>string</code> | <code>'cell'</code> | <code>'cell' &#124; 'none'</code> | 마우스를 올린 셀을 강조할지 |
| <code>selectionBehavior</code> | 43 | <code>object</code> | [하위 옵션 객체](/datagridview/api/sub-options) 참고 | <code>{ toggle, unselectAllOnEmptyArea, ... }</code> | 선택 동작 세부 설정 |
| <code>columnHeadersLayout</code> | 0 | <code>enum</code> | <code>0</code> | <code>0 (DEFAULT) &#124; 1 (SELECTION_FIRST)</code> | 1 이면 컬럼 헤더의 선택 체크박스를 헤더 텍스트 왼쪽에 놓음 (기본은 오른쪽) |

## 표시

| 키 | 사용 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>showRowIndexFlag</code> | 42 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 행 번호 |
| <code>showRowBorderFlag</code> | 39 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 행 가로 구분선 |
| <code>showColumnBorderFlag</code> | 9 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 컬럼 세로 구분선 |
| <code>showAlternateBackgroundFlag</code> | 32 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 줄무늬 배경 |
| <code>showRowHeaderBackgroundFlag</code> | 15 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 행 헤더(번호 영역) 배경 |
| <code>showOutlineFlag</code> | 22 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 그리드 외곽선 |
| <code>showBackgroundFlag</code> | 8 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 그리드 배경 |
| <code>showScrollbarsOnHover</code> | 2 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 마우스를 올렸을 때만 스크롤바 표시 |
| <code>showEditableFeedbackFlag</code> | 4 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 편집 가능한 셀을 선택하거나 그 위에 마우스를 올리면 셀 왼쪽 위에 파란 삼각형을 표시 |
| <code>showRequiredFeedbackFlag</code> | 0 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 필수 값 셀의 왼쪽 위에 빨간 삼각형을 표시. 필수인지는 그리드 함수 <code>getCellRequiredState(cellID)</code> 가 정하는데, 기본 함수는 항상 false 를 반환하므로 <code>grid.getCellRequiredState = fn</code> 으로 바꿔 넣어야 표시됨 |
| <code>showModelChangesFlag</code> | 16 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 편집한 셀에 새 값과 함께 원래 값을 취소선으로 표시. 컬럼 함수 <code>setCellValue</code> 가 있는 컬럼만 해당 ([저장 후 화면 반영](/datagridview/save-and-reflect)) |
| <code>showNodeKPIColorFlag</code> | 19 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 행 헤더 왼쪽에 행의 색(TreeNodeModel 의 <code>color</code> 옵션)을 세로 막대로 표시. 셀에 색 막대를 표시하는 컬럼 함수 getCellKPIColor 와는 관계없음 |
| <code>showContextualMenuColumnFlag</code> | 35 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 오른쪽 끝에 메뉴 버튼 컬럼 추가. 버튼을 누르면 onContextualEvent 가 호출됨 |
| <code>showMatchingCellBackgroundFlag</code> | 1 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 찾기(find) 결과 셀 배경 강조 |
| <code>treeNodeCellOptions</code> | 13 | <code>object</code> | [하위 옵션 객체](/datagridview/api/sub-options) 참고 | <code>{ expanderStyle, showIconsFlag, ... }</code> | 트리 컬럼(dataIndex tree) 표시 방식 |
| <code>getCellTooltip</code> | - | <code>function</code> | <code>null</code> | function (cellInfos) → 툴팁 | 그리드 전체 셀 툴팁. ※ 이 옵션을 넣으면 컬럼의 getCellTooltip 은 호출되지 않음 |

## 편집 / 키보드

| 키 | 사용 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>editOnKeyPressFlag</code> | 2 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 셀 선택 후 키보드로 입력하면 바로 편집 시작 |
| <code>focusNextEditableCellOnTabFlag</code> | 5 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | Tab 키로 다음 편집 가능 셀로 이동 |
| <code>selectNextCellOnEnterFlag</code> | 4 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | Enter 로 편집 완료 후 아래 셀 선택 |
| <code>deleteOptions</code> | 0 | <code>object</code> | <code>undefined</code> | <code>{ deleteSelectionOnKeyPress, showConfirmationDialog }</code> | Delete 키로 선택 행 삭제 |

## 정렬 / 필터 / 찾기

| 키 | 사용 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>sortModel</code> | 43 | <code>array</code> | <code>null</code> | [{ dataIndex: '키', sort: 'asc' &#124; 'desc' }, ...] | 정렬 상태. 배열 순서 = 우선순위. [] = 정렬 해제 |
| <code>sortOptions</code> | 2 | <code>object</code> | <code>undefined</code> | <code>{ maxSortedColumnsCount, onOutOfBoundSortRequest }</code> | 다중 정렬 제한 |
| <code>filterViewOptions</code> | 5 | <code>object</code> | <code>undefined</code> | <code>{ maxAppliedFilterCount, ignoreGroupingNodes }</code> | 필터 팝업 옵션 (필터 자체는 [필터](/datagridview/api/filter)) |
| <code>findNavigationMode</code> | 2 | <code>string</code> | <code>'substring'</code> | <code>'substring' &#124; 'cell' &#124; 'row'</code> | 찾기(setFindStr) 결과 이동 단위 |
| <code>customViewsOptions</code> | 0 | <code>object</code> | <code>undefined</code> | <code>{ dialogMaximizedFlag }</code> | 사용자 뷰 다이얼로그 옵션. 키는 하나뿐 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views)) |
| <code>useWidgetPreferencesFlag</code> | 13 | <code>boolean (readOnly)</code> | <code>false</code> | <code>true &#124; false</code> | 화면 상태를 저장하는 곳. false = 브라우저 localStorage, true = 위젯 설정. 저장 자체는 `identifier` 가 있어야 동작 ([저장 위치](/datagridview/custom-views#저장-위치)) |

## 끌어 놓기 / 그룹

| 키 | 사용 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>columnDragEnabledFlag</code> | 14 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 컬럼 헤더를 끌어 컬럼 순서를 바꿀 수 있게 함 |
| <code>rowReorderEnabledFlag</code> | 9 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 끌어 온 행을 그리드가 옮겨 주는 기본 동작 허용. rowDragEnabledFlag 도 true 여야 동작 ([끌어 놓기](/datagridview/drag-and-drop#옵션-네-개와-끌-때-잡는-곳)) |
| <code>rowDragEnabledFlag</code> | 30 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 행 헤더에 손잡이를 보이고 행을 끌 수 있게 함. 켜면 행 순서 바꾸기도 같이 켜짐 (막으려면 rowReorderEnabledFlag: false) |
| <code>cellDragEnabledFlag</code> | 42 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 데이터 셀을 끌어 옮길 수 있게 함 (편집 중인 셀 제외). 전달할 데이터는 onDragStartCell 에서 넣음. 그리드를 만들 때 정해야 함. 만든 뒤 false 로 바꿔도 이미 그려진 셀은 계속 끌림 |
| <code>onDragStart/Drag/DragEnter/DragOver/DragLeave/Drop/DragEnd + ColumnHeader &#124; RowHeader &#124; Cell &#124; Blank</code> | - | <code>function</code> | <code>undefined</code> | <code>function (event, cellInfos) → boolean</code> | 끌어 놓기(드래그 앤 드롭) 콜백 28개. 예: onDropCell, onDragOverRowHeader, onDropBlank. true 를 반환해야 그리드 기본 동작이 이어서 실행됨. 이름 전체는 아래 "끌어 놓기 콜백 이름" 표, 인자와 기본 동작은 [끌어 놓기](/datagridview/drag-and-drop#콜백) |
| <code>rowGroupingEnabledFlag</code> | 14 | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 사용자가 화면에서 행을 묶는 기능 허용. 코드로 호출하는 groupRows 는 막지 않음 ([행 그룹핑](/datagridview/row-grouping)) |
| <code>rowGroupingOptions</code> | 10 | <code>object</code> | [하위 옵션 객체](/datagridview/api/sub-options#rowgroupingoptions) 참고 | <code>{ depth, maxDepth, hideGroupedColumns, ... }</code> | 행을 묶는 방법. 이것만으로는 묶이지 않고 groupRows 를 호출해야 함 ([행 그룹핑](/datagridview/row-grouping)) |
| <code>onContextualEvent</code> | 78 | <code>function</code> | 기본 메뉴 | <code>function (params) → 메뉴 항목 배열</code> | 우클릭 메뉴 직접 구성. params.cellInfos = 우클릭한 셀, params.collectionView = 그리드 ([우클릭 메뉴](/datagridview/context-menu)) |
| <code>useAsyncPreExpand</code> | 45 | <code>boolean</code> | <code>undefined</code> | <code>true &#124; false</code> | 행을 펼칠 때 <code>node.preExpandDone()</code> 이 호출될 때까지 기다림. 지정하면 연결된 TreeDocument 의 useAsyncPreExpand 옵션에 반영됨 (TreeDocument 생성 시 직접 지정 가능, [트리 구조](/datagridview/tree#펼칠-때-하위-행-불러오기)) |

### 끌어 놓기 콜백 이름

콜백 이름은 `on` + 단계 + 대상입니다. 모두 `function (event, cellInfos)` 형태입니다. 콜백이 `true` 를 반환하지 않으면 그리드의 기본 동작(행 이동, 컬럼 순서 바꾸기, 위치 표시)이 실행되지 않습니다.

| 대상 | 콜백 |
| --- | --- |
| 셀 | <code>onDragStartCell</code>, <code>onDragCell</code>, <code>onDragEnterCell</code>, <code>onDragOverCell</code>, <code>onDragLeaveCell</code>, <code>onDropCell</code>, <code>onDragEndCell</code> |
| 행 헤더 | <code>onDragStartRowHeader</code>, <code>onDragRowHeader</code>, <code>onDragEnterRowHeader</code>, <code>onDragOverRowHeader</code>, <code>onDragLeaveRowHeader</code>, <code>onDropRowHeader</code>, <code>onDragEndRowHeader</code> |
| 컬럼 헤더 | <code>onDragStartColumnHeader</code>, <code>onDragColumnHeader</code>, <code>onDragEnterColumnHeader</code>, <code>onDragOverColumnHeader</code>, <code>onDragLeaveColumnHeader</code>, <code>onDropColumnHeader</code>, <code>onDragEndColumnHeader</code> |
| 빈 영역 | <code>onDragStartBlank</code>, <code>onDragBlank</code>, <code>onDragEnterBlank</code>, <code>onDragOverBlank</code>, <code>onDragLeaveBlank</code>, <code>onDropBlank</code>, <code>onDragEndBlank</code> |

단계는 브라우저의 드래그 이벤트와 같습니다 (`DragStart` 끌기 시작할 때, `Drag` 끌고 있는 동안, `DragEnter` / `DragOver` / `DragLeave` 끌어 온 것이 대상 위에 들어올 때 / 있는 동안 / 벗어날 때, `Drop` 놓을 때, `DragEnd` 끌기가 끝날 때). 인자, 반환값, 예제는 [그리드 끌어 놓기](/datagridview/drag-and-drop), 그리드 밖과 주고받는 데이터 형식은 [위젯 간 끌어 놓기](/events/drag-and-drop) 를 보세요.

## 공통 (Controls/Abstract, CollectionView)

| 키 | 사용 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>identifier</code> | - | <code>string (readOnly)</code> | <code>undefined</code> | 문자열 | 그리드 이름. 화면 상태(너비, 순서, 표시, 정렬)를 이 이름으로 저장하므로 없으면 저장되지 않음. 화면마다 겹치지 않게 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views)) |
| <code>domId</code> | - | <code>string</code> | <code>null</code> | 문자열 | 그리드 최상위 요소의 id |
| <code>visibleFlag</code> | - | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 표시 여부 |
| <code>disabled</code> | - | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 그리드를 반투명하게 표시. 클릭, 편집, 정렬은 막지 않으므로 편집을 막으려면 컬럼 옵션 <code>editableFlag: false</code> 를 함께 씀 |
| <code>touchMode</code> | - | <code>boolean</code> | <code>undefined</code> | <code>true &#124; false</code> | 터치하기 쉽게 크게 표시 (행 높이 40px 등). 비우면 페이지의 터치 모드를 따름 |
| <code>tooltipInfos</code> | - | <code>object</code> | <code>undefined</code> | <code>{ shortHelp, ... }</code> | 그리드 전체에 지정하는 툴팁 (셀마다 다른 툴팁은 getCellTooltip) |
| <code>fireOnlyFromUIInteractionFlag</code> | 13 | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | true 면 사용자가 조작해서 바뀐 때만 이벤트 발생. 코드로 정렬, 활성 셀, 컬럼 너비를 바꾸면 이벤트가 발생하지 않음 |
| <code>cellClass / layout / model / nodeModelClass</code> | - | - | - | - | 내부 확장용. 일반적으로 지정하지 않음 |
