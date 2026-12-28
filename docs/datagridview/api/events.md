---
title: 이벤트
---

# 이벤트 <Badge type="tip" text="서버 확인" />

```js
grid.addEventListener('이벤트', function (event, cellInfos) { ... });
```

등록한 함수는 첫 번째 인자로 `event` 를 받습니다. 이벤트가 셀 안에서 발생했으면 **두 번째 인자로 그 셀의 `cellInfos`**(`cellID`, `rowID`, `columnID`, `cellModel`, `nodeModel`, `cellView`)도 받고, 셀 밖에서 발생했으면 `event` 만 받습니다.

- `event.dsModel` 은 그리드, `event.options` 에 추가 정보가 들어 있습니다.
- 그리드의 DOM 요소에 등록되므로 `click` 같은 일반 DOM 이벤트와 셀 편집기에서 버블링되는 이벤트도 받을 수 있습니다.
- [실시간 설정 샘플](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/05_options.html) 의 이벤트 로그에서 실제로 언제 발생하는지 확인할 수 있습니다.

## 그리드가 발생시키는 이벤트

| 이벤트 | 발생 시점 | event.options | 2번째 인자 cellInfos | 설명 / 사용 팁 |
| --- | --- | --- | --- | --- |
| <code>activeCellChange</code> | 활성 셀이 바뀔 때 (클릭, 키보드 이동) | - | 없음 | 현재 셀: grid.getCellInfosAt(grid.getActiveCellID()) |
| <code>preselectedCellChange</code> | 마우스를 올린 셀이 바뀔 때 | - | 없음 | 현재 셀: grid.getPreselectedCellID() |
| <code>allCellsRendered</code> | 화면에 보이는 셀 렌더링이 끝날 때마다 (초기, 스크롤, 데이터 변경 후) | - | 없음 | 화면이 그려진 뒤에 할 일을 넣을 때 OOTB 에서 많이 씀. 한 번만 받으려면 grid.subscribeOnceToAllCellsRendered(fn) |
| <code>sortModelChange</code> | 정렬이 바뀔 때 (헤더 클릭, grid.sortModel 대입) | - | 없음 | 현재 정렬: grid.sortModel |
| <code>columnOrderChange</code> | 컬럼 순서가 바뀔 때 (헤더를 끌어 옮기기, <code>grid.layout.moveColumn</code>) | - | 없음 | - |
| <code>columnVisibleStateChange</code> | 컬럼 표시/숨김이 바뀔 때 | <code>{ visibleState, columnID }</code> | 없음 | - |
| <code>columnWidthChange</code> | 컬럼 너비가 바뀔 때 | { columnID } 또는 { columnIDs } | 없음 | - |
| <code>columnGroupExpandedState</code> | 컬럼 그룹(children)을 펼치거나 접을 때 | <code>{ visibleState, rowID, columnID }</code> | 없음 | visibleState 는 펼쳤으면 true. rowID, columnID 는 그룹 헤더 셀의 위치 |
| <code>userPreferencesChange</code> | 그리드가 화면 상태(너비, 순서, 표시, 고정, 정렬, 행 그룹)를 저장할 때마다, 사용자 뷰를 적용할 때 | - | 없음 | event.options 는 빈 객체. 조작 한 번에 여러 번 발생하기도 하므로(예: 컬럼 하나를 끌어 옮기면 6번) 모아서 처리. 바뀐 내용은 grid.layout.exportPreferencesInJson() 으로 읽음 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views#이벤트와-콜백)) |

## 셀 편집기(Tweaker)에서 버블링되는 이벤트

| 이벤트 | 발생 시점 | event.options | 2번째 인자 cellInfos | 설명 / 사용 팁 |
| --- | --- | --- | --- | --- |
| <code>change</code> | 셀 편집 확정 (Enter, 포커스 이동, 콤보 선택, 체크 클릭). `event.dsModel` 은 편집기가 아니라 그리드 | - | 있음 | 그리드가 먼저 데이터에 반영하므로 리스너에서는 cellInfos.nodeModel 에 이미 새 값이 들어 있음. 행 헤더나 전체 선택 체크박스를 눌러 행을 선택할 때도 발생하므로, 편집만 처리하려면 `cellInfos.columnID` 가 -1 인 것은 건너뜀 |
| <code>liveChange</code> | 편집을 끝내기 전에 값이 바뀔 때마다 (텍스트 입력, 콤보 이동, 슬라이더 클릭 등) | { value } | 있음 | 데이터 반영은 컬럼 liveUpdateFlag:true 일 때만 |
| <code>preEdit</code> | 편집 중 처음으로 값이 바뀔 때 | - | 있음 | 포커스만 들어갈 때는 발생하지 않고 값이 처음 바뀔 때 발생 |
| <code>postEdit</code> | 값이 바뀐 편집이 끝날 때 | - | 있음 | preEdit 와 짝. 값이 바뀌지 않았으면 발생하지 않음 |
| <code>uncommittedChange</code> | 확정 전 입력 변화 (일부 편집기) | - | 있음 | - |
| <code>buttonclick</code> | function / functionIcon 타입 셀의 버튼 클릭 | { ctrlKey, shiftKey, altKey } | 있음 | 셀 안 버튼 동작 처리. 여러 개 선택 셀의 `...` 버튼이나 행 헤더(columnID -1)를 눌러도 발생하므로 `cellInfos.columnID` 로 컬럼을 확인 |

## 일반 DOM 이벤트 (그리드 영역)

| 이벤트 | 발생 시점 | event.options | 2번째 인자 cellInfos | 설명 / 사용 팁 |
| --- | --- | --- | --- | --- |
| <code>click / dblclick</code> | 클릭 / 더블클릭 | - | 셀이면 있음 | 클릭한 행: cellInfos.nodeModel. 컬럼 헤더면 rowID 가 음수 |
| <code>contextmenu</code> | 우클릭 | - | 셀이면 있음 | 우클릭 메뉴를 바꾸려면 이 이벤트가 아니라 그리드 옵션 onContextualEvent 를 씀 ([우클릭 메뉴](/datagridview/context-menu)) |
| <code>keydown / keyup</code> | 키 입력 | - | 셀 편집기 안이면 있음 | 편집 중이 아닐 때 그리드가 처리하는 키(방향키, Enter, Tab, Delete, 문자 키 등)는 keydown 이 오지 않으므로 keyup 으로 받음. 현재 셀은 grid.getActiveCellID() 로 확인 |
| <code>dragstart / drag / dragenter / dragover / dragleave / drop / dragend</code> | 끌어 놓기(드래그 앤 드롭) | - | 셀이면 있음 | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |
| <code>copy / paste</code> | Ctrl+C / Ctrl+V | - | 셀 편집기 안이면 있음 | 그리드의 기본 복사/붙여넣기와 함께 할 일을 넣을 때 |

## TreeDocument 이벤트 (행 선택, 값 변경)

행 선택과 값 변경은 `grid.addEventListener` 가 아니라 TreeDocument 의 등록 함수에 콜백을 전달해서 받습니다. 사용자가 화면에서 바꾼 것뿐 아니라 코드로 바꾼 것도 모두 받습니다.

| 등록 함수 | 발생 시점 | 콜백 인자 | 설명 / 사용 팁 |
| --- | --- | --- | --- |
| <code>treeDocument.getXSO().onPostAdd(fn) / onPostRemove(fn)</code> | 행 선택 / 선택 해제 후 | 추가된 행 배열 / 제거된 행 배열 | 선택 목록은 treeDocument.getSelectedNodes(). 기본 설정에서 셀을 클릭하면 행이 아니라 셀이 선택되므로 호출되지 않음. 예제: [우클릭 메뉴와 선택](/datagridview/context-menu#선택-변경-받기) |
| <code>treeDocument.getXSO().onEmpty(fn) / onChange(fn)</code> | 선택 전체 해제 / 선택 변경 (행마다 한 번씩) | <code>null</code> / 추가되거나 제거된 행 하나 | onPreAdd, onPreRemove, onPreEmpty (변경 전) 도 있음 |
| <code>treeDocument.onNodeModelUpdate(fn)</code> | 행 값이 바뀔 때 (편집, updateOptions) | <code>e.data.nodeModel</code>, <code>e.data.attributes</code> | 편집이든 코드든 값이 바뀌면 여기서 모두 받음. attributes 는 바뀐 값만 담은 객체(<code>{ dataIndex: 새 값 }</code>) |
| <code>treeDocument.onUpdate(fn)</code> | 행 추가·삭제·펼침·정렬·그룹·선택·필터를 적용할 때마다, <code>updateOptions</code> 나 <code>pushUpdate</code> 를 호출할 때마다. 마우스를 올린 행이 바뀔 때도 호출됨 | <code>e.options.updateType</code> | updateType 은 갱신 종류를 더한 값(추가 1, 삭제 2, 펼침 4, 정렬 8, 행 그룹 16, 선택 32, 마우스를 올린 행 64, 보이기/숨기기 256, 필터 512). 코드로 값만 바꾸면 0 이고, 사용자가 셀을 편집할 때는 호출되지 않으므로 값 변경은 <code>onNodeModelUpdate</code> 로 받음. 끌어서 행을 옮긴 뒤에도 호출되지만 이동을 뜻하는 값은 없음 ([순서가 바뀐 것을 알기](/datagridview/drag-and-drop#순서가-바뀐-것을-알기)) |
| <code>treeDocument.onPreExpand(fn)</code> | 행을 펼치기 직전 | <code>e.target</code> = 펼치는 행 | 펼칠 때 하위 행을 불러오는 데 씀. 다시 등록하면 이전 콜백을 대체. 예제: [트리 구조](/datagridview/tree#펼칠-때-하위-행-불러오기) |
| <code>treeDocument.onPostExpand / onPreCollapse / onPostCollapse(fn)</code> | 펼친 뒤 / 접기 전 / 접은 뒤 | <code>e.target</code> = 대상 행 | - |

## 등록 / 해제

| 호출 | 설명 |
| --- | --- |
| <code>const h = grid.addEventListener(이름, fn)</code> | 반환값 h 는 그리드가 fn 을 감싸서 실제로 등록한 함수. 해제할 때 필요하므로 변수에 저장 |
| <code>grid.removeEventListener(이름, h)</code> | ※ 원래 fn 이 아니라 addEventListener 의 반환값으로 해제해야 함 |
