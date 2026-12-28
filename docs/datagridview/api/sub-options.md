---
title: 하위 옵션 객체
---

# 하위 옵션 객체 <Badge type="info" text="원본 분석" />

그리드 옵션 가운데 값을 객체로 넣는 것의 하위 키를 모았습니다.

```js
new DataGridView({
  treeDocument: treeDocument,
  columns: columns,
  sortOptions: { maxSortedColumnsCount: 3 }
});
```

## selectionBehavior

| 옵션.키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>toggle</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 클릭할 때마다 선택과 해제를 번갈아 함 (Ctrl 없이 여러 개 선택) |
| <code>unselectAllOnEmptyArea</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 빈 영역 클릭 시 선택 해제 |
| <code>unselectAllOnEscapeKey</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | Esc 로 선택 해제 |
| <code>selectNodeModelOnCellSelection</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 셀 선택이 꺼져 있을 때(cellSelection: 'none') 셀 클릭으로 행을 선택할지 여부. 기본값(cellSelection: 'multiple')에서는 셀만 선택됨 |
| <code>selectOnContextualEvent</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 우클릭 시 선택 여부. 기본값(cellSelection: 'multiple')에서는 셀만 선택되고, cellSelection: 'none' 일 때 행이 선택됨 |
| <code>selectOnPointerUp</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 마우스 버튼을 누를 때가 아니라 뗄 때 선택 |
| <code>showMixedStateOnParents</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 트리에서 하위 행이 하나라도 선택되면 상위 행의 체크박스를 중간 상태로 표시. 상위 행 자체는 선택되지 않음 |

## sortOptions

| 옵션.키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>maxSortedColumnsCount</code> | <code>number</code> | - | 숫자 | 동시에 정렬할 수 있는 최대 컬럼 수. 넘는 컬럼은 정렬에서 빠짐 |
| <code>onOutOfBoundSortRequest</code> | <code>function</code> | - | <code>fn({ currentSortModel, rejectedSortModel })</code> | 사용자가 최대 개수를 넘겨 정렬하려고 할 때 호출. 코드에서 sortModel 을 바꿀 때는 호출되지 않음 |

## deleteOptions

| 옵션.키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>deleteSelectionOnKeyPress</code> | <code>boolean</code> | - | <code>true &#124; false</code> | Delete 키를 누르면 선택한 행을 그리드에서 삭제 |
| <code>showConfirmationDialog</code> | <code>boolean</code> | - | <code>true &#124; false</code> | 삭제하기 전에 확인 다이얼로그 표시. deleteSelectionOnKeyPress 가 true 일 때만 쓰임 |

## filterViewOptions

| 옵션.키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>maxAppliedFilterCount</code> | <code>number</code> | - | 숫자 | 사용자가 동시에 걸 수 있는 필터 수. 최대 개수가 되면 다른 컬럼의 "열 필터링" 메뉴가 비활성으로 바뀜. 2025 에서는 여기에 넣으면 적용되지 않으므로, 그리드를 만든 뒤 <code>grid.filterOptions = { maxAppliedFilterCount: 3 }</code> 처럼 넣음 |
| <code>ignoreGroupingNodes</code> | <code>boolean</code> | - | <code>true &#124; false</code> | 필터 팝업의 값 목록을 만들 때 그룹 행을 건너뜀. 그룹 행 자체는 이 값과 상관없이 필터 조건으로 걸러지지 않음 ([행 그룹핑](/datagridview/row-grouping#기능별-취급)) |

## customViewsOptions

| 옵션.키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>dialogMaximizedFlag</code> | <code>boolean</code> | - | <code>true &#124; false</code> | 사용자 뷰 다이얼로그를 최대화한 상태로 엶 |

뷰의 형식과 저장 방법은 [사용자 뷰와 화면 상태 저장](/datagridview/custom-views) 에 있습니다.

## rowGroupingOptions

| 옵션.키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>depth</code> | <code>number &#124; array &#124; function</code> | <code>0</code> | 숫자 &#124; 숫자 배열 &#124; fn(깊이) | 묶을 행의 깊이. 0 = 최상위 행, -1 = 모든 깊이. 함수는 깊이를 받아 boolean 을 반환함 (this = TreeDocument) |
| <code>maxDepth</code> | <code>number</code> | <code>undefined</code> | 숫자 | depth 가 함수일 때만 쓰임. 이 깊이까지만 탐색해 묶음 |
| <code>hideGroupedColumns</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 묶은 기준 컬럼 숨김 (tree 컬럼 제외). 그룹에서 빠지면 다시 보이게 함 |
| <code>canNodeBeGrouped</code> | <code>function</code> | <code>null</code> | fn(node) → boolean | false 를 반환한 행은 묶지 않음 |
| <code>getNodeGroupingKey</code> | <code>function</code> | <code>null</code> | fn(node, dataIndex) → 키 | 행이 들어갈 그룹의 키. 컬럼 getCellGroupingKey 가 있으면 컬럼 쪽이 우선 |
| <code>mapGroupingKeys</code> | <code>function</code> | <code>null</code> | fn(keys) → 객체 &#124; Promise | 키를 한꺼번에 다른 키로 바꿈 |
| <code>getGroupingNodeLabel</code> | <code>function</code> | <code>null</code> | fn(groupingNode) → 문자열, this=그리드 | 그룹 행 제목. 키가 `undefined` 이거나 빈 문자열인 그룹의 `groupingNode.getIdentifier()` 는 `'NA'` (`null` 은 그대로 `null`) |
| <code>getGroupingNodeIcons</code> | <code>function</code> | <code>null</code> | fn(groupingNode) → 아이콘 배열, this=그리드 | 그룹 행 아이콘 |
| <code>getGroupingNodeOptions</code> | <code>function</code> | <code>null</code> | fn(groupingNode, rows) → { dataIndex: 값 }, this=그리드 | 그룹 행의 컬럼 값 |

사용법과 예제는 [행 그룹핑](/datagridview/row-grouping) 에 있습니다.

## treeNodeCellOptions

| 옵션.키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>expanderStyle</code> | <code>string</code> | <code>'classic'</code> | <code>'classic' &#124; 'triangle' &#124; 'none'</code> | 트리 펼침 아이콘 모양 |
| <code>showIconsFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 트리 셀 아이콘 표시 |
| <code>buildLinks</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 트리 연결선 표시 |
| <code>depthIncrement</code> | <code>number</code> | <code>22</code> | 숫자(px) | 한 단계 내려갈 때마다 들여쓰는 너비 |
| <code>rootMargin</code> | <code>object</code> | <code>{ mouse: 18, touch: 25 }</code> | <code>{ mouse, touch }</code> | 최상위 행의 왼쪽 여백(px). 터치 모드면 touch, 아니면 mouse 값을 씀 |
