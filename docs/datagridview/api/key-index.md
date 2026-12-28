---
title: 이름 색인 (A-Z)
---

# 이름 색인 (A-Z)

DataGridView 레퍼런스에 나오는 옵션, 함수, 이벤트 이름 486개를 알파벳 순으로 모았습니다. 이름은 아는데 어느 페이지에 있는지 모를 때 씁니다.

- "있는 곳" 은 그 이름이 설명된 페이지와 절입니다. 넣는 자리(그리드 옵션, `layoutOptions`, 컬럼 옵션)도 여기서 알 수 있습니다.
- 이름의 일부만 기억나면 상단 검색(<kbd>Ctrl</kbd> + <kbd>K</kbd>)에 `HeaderHeight` 처럼 넣습니다.
- 하고 싶은 일로 찾으려면 [개요의 "하고 싶은 일로 찾기"](/datagridview/#하고-싶은-일로-찾기) 를 봅니다.
- 이 페이지는 `npm run docs:key-index` 로 다시 만듭니다. 직접 고치지 않습니다.

## A

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>action</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 버튼 클릭 시 호출. 인자 e.context.executionContext = 그리드. <code>argument</code> 는 객체 (문자열이면 오류가 나고 호출되지 않음). 함수를 넣으면 동작하지 않으므로 함수는 <code>dataElements.value</code> 에 넣음 |
| <code>activeCellChange</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | 현재 셀: grid.getCellInfosAt(grid.getActiveCellID()) |
| <code>addCellCoordinates</code> | [layoutOptions › 그 밖](/datagridview/api/layout-options#그-밖) | 셀 요소에 `row-id`, `column-id` 속성을 추가 (화면 자동 테스트용) |
| <code>addChild</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 하위 행 추가. index 를 주면 그 위치(0부터)에 넣음. 이미 다른 행의 하위 행이면 그 행에서 빠지고 이 행으로 옮겨짐 |
| <code>addColumnOrGroup</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 컬럼 추가. 같은 dataIndex 가 있으면 추가하지 않음 (children 만 합침). `index` 가 없으면 맨 끝 |
| <code>addEventListener</code> | [이벤트 › 등록 / 해제](/datagridview/api/events#등록-해제) | 반환값 h 는 그리드가 fn 을 감싸서 실제로 등록한 함수. 해제할 때 필요하므로 변수에 저장 |
| <code>addLevelInformation</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 맨 앞에 깊이(getNodeDepth) 열을 추가 |
| <code>addRoot</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 최상위 행 추가 / 삭제 |
| <code>alignment</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 셀 정렬 |
| <code>alignment</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 셀 정렬 (왼쪽 / 가운데 / 오른쪽) |
| <code>allCellsRendered</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | 화면이 그려진 뒤에 할 일을 넣을 때 OOTB 에서 많이 씀. 한 번만 받으려면 grid.subscribeOnceToAllCellsRendered(fn) |
| <code>allColumns</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 숨긴 컬럼까지 모두 (기본은 보이는 컬럼, 화면 순서) |
| <code>allowResetToUndefinedByUIFlag</code> | [컬럼 옵션 › 편집](/datagridview/api/column-options#편집) | 편집할 때 값을 비울 수 있게 함(값은 <code>undefined</code>). 문자열 편집기에는 지우기(×) 버튼이 생기고, 숫자 편집기는 입력란을 비우면 됨. false 면 숫자는 비워도 이전 값으로 돌아감 |
| <code>allowUnsafeHTMLContent</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 셀 값을 HTML 로 그림. 사용자가 입력한 값에는 스크립트가 들어 있을 수 있으므로 HTML 에 넣기 전에 이스케이프함 (예: [링크를 줄마다 하나씩](/datagridview/cell-types#줄마다-하나씩-html-로-그리기)) |
| <code>alwaysVisibleFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 숨길 수 없는 컬럼. true 면 `visibleFlag: false` 나 `setColumnVisibleFlag(…, false)` 로도 숨겨지지 않음. `visibleFlag: false` 와 같이 쓰면 컬럼은 보이고 `getColumnVisibleFlag` 는 false, `getColumnVisibleState` 는 true |
| <code>applyColumns</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 컬럼 정의 객체를 직접 고친 뒤 그리드 전체에 다시 반영 |
| <code>autoRowHeightFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 셀 타입, 행 높이 자동 |
| <code>autoRowHeightFlag</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 셀에 그려진 내용 높이에 맞춰 행 높이를 자동 조절. 셀이 텍스트를 한 줄로 그리면 커지지 않음 (<code>multilineString</code> 도 그리드에서는 한 줄). 긴 문자열은 CSS 나 <code>useWrappedView</code>(2026) 로 여러 줄로 그려야 함 ([행 높이 예제 6](/datagridview/row-height#예제-6-긴-텍스트에-맞춰-자동으로-늘리기)) |
| <code>autoSizePadding</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 내용에 맞춰 너비를 계산할 때 더할 여백 (px) |

## B

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>badges</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeNodeModel({ ... }) — 행](/datagridview/api/data#new-treenodemodel-—-행) | 아이콘 모서리에 겹쳐 그리는 작은 아이콘 |
| <code>buildDefaultContextualMenu</code> | [그리드 메서드 › 우클릭 메뉴, 셀 직접 그리기, 상태바](/datagridview/api/grid-methods#우클릭-메뉴-셀-직접-그리기-상태바) | 그리드 기본 우클릭 메뉴. `onContextualEvent` 안에서 기본 메뉴에 항목을 더할 때 사용 ([우클릭 메뉴](/datagridview/context-menu#그리드-기본-메뉴-쓰기)) |
| <code>buildLinks</code> | [하위 옵션 객체 › treeNodeCellOptions](/datagridview/api/sub-options#treenodecelloptions) | 트리 연결선 표시 |
| <code>buildStatusBar</code> | [그리드 메서드 › 우클릭 메뉴, 셀 직접 그리기, 상태바](/datagridview/api/grid-methods#우클릭-메뉴-셀-직접-그리기-상태바) | 그리드 아래 상태바 만들기. 만든 뒤 객체는 `grid.elements.statusBar` ([상태바](/datagridview/status-bar)) |
| <code>buttonclick</code> | [이벤트 › 셀 편집기(Tweaker)에서 버블링되는 이벤트](/datagridview/api/events#셀-편집기-tweaker-에서-버블링되는-이벤트) | 셀 안 버튼 동작 처리. 여러 개 선택 셀의 `...` 버튼이나 행 헤더(columnID -1)를 눌러도 발생하므로 `cellInfos.columnID` 로 컬럼을 확인 |

## C

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>canNodeBeGrouped</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | false 를 반환한 행은 묶지 않음 |
| <code>canNodeModelBeExported</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | false 를 반환한 행은 내보내지 않음 (그룹 행을 뺄 때 사용) |
| <code>category</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | `category` 가 같은 항목끼리 모으고 묶음 사이에 구분선을 넣음. 공간이 부족하면 `priority` 가 작은 항목부터 드롭다운으로 옮김. `overflowPriority` 는 OOTB 앱에서 쓰지만 툴바가 읽지 않아 효과가 없음 |
| <code>cellActivationFeedback</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 활성 셀(키보드 포커스가 놓인 셀)을 강조하는 범위. 'row' 면 행 전체를 강조하고, ← / → 키가 셀 이동 대신 행 접기 / 펼치기로 동작함 |
| <code>cellClass</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 내부 확장용. 일반적으로 지정하지 않음 |
| <code>cellDragEnabledFlag</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 데이터 셀을 끌어 옮길 수 있게 함 (편집 중인 셀 제외). 전달할 데이터는 onDragStartCell 에서 넣음. 그리드를 만들 때 정해야 함. 만든 뒤 false 로 바꿔도 이미 그려진 셀은 계속 끌림 |
| <code>cellHeight</code> | [layoutOptions › 행 높이](/datagridview/api/layout-options#행-높이) | 행 기본 높이(px) |
| <code>cellID</code> | [그리드 메서드 › 먼저 알아 둘 것: cellID 와 rowID](/datagridview/api/grid-methods#먼저-알아-둘-것-cellid-와-rowid) | 이벤트의 `cellInfos.cellID`, `grid.getActiveCellID()`, `grid.layout.getCellIDFromCoordinates({ rowID, columnID })` |
| <code>cellID</code> | [컬럼 함수 › cellInfos 구조 (위 함수들의 인자)](/datagridview/api/column-functions#cellinfos-구조-위-함수들의-인자) | rowID -1 = 컬럼 헤더 행, columnID -1 = 행 헤더(번호) 셀 |
| <code>cellModel</code> | [컬럼 함수 › cellInfos 구조 (위 함수들의 인자)](/datagridview/api/column-functions#cellinfos-구조-위-함수들의-인자) | 현재 셀 값. <code>getCellValue</code>, <code>hasCellValue</code>, <code>getCellEditableState</code>, <code>getCellActivableState</code>, <code>getCellGroupingKey</code> 에는 없을 수 있으므로 <code>nodeModel</code> 에서 읽음 |
| <code>cellPreselectionFeedback</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 마우스를 올린 셀을 강조할지 |
| <code>cellSelection</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 셀 선택 방식 |
| <code>cellShouldBeSelected</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 그 셀이 선택할 수 있는 위치에 있는지. 컬럼 헤더와 행 헤더의 셀이면 `false`, 나머지는 `true` |
| <code>cellView</code> | [컬럼 함수 › cellInfos 구조 (위 함수들의 인자)](/datagridview/api/column-functions#cellinfos-구조-위-함수들의-인자) | 셀의 화면 요소를 다루는 객체. <code>onCellRequest</code> 와 이벤트 리스너에서 사용 |
| <code>cellWidth</code> | [layoutOptions › 컬럼 너비](/datagridview/api/layout-options#컬럼-너비) | 너비가 `'auto'`(기본값)인 컬럼의 최소 너비(px). `'auto'` 컬럼은 남은 너비를 똑같이 나눠 갖지만 이 값보다 좁아지지는 않음 |
| <code>change</code> | [이벤트 › 셀 편집기(Tweaker)에서 버블링되는 이벤트](/datagridview/api/events#셀-편집기-tweaker-에서-버블링되는-이벤트) | 그리드가 먼저 데이터에 반영하므로 리스너에서는 cellInfos.nodeModel 에 이미 새 값이 들어 있음. 행 헤더나 전체 선택 체크박스를 눌러 행을 선택할 때도 발생하므로, 편집만 처리하려면 `cellInfos.columnID` 가 -1 인 것은 건너뜀 |
| <code>checkPresenceOfDataGridViewPreferences</code> | [레이아웃 메서드 (grid.layout) › 화면 상태 저장 (preferences)](/datagridview/api/layout-methods#화면-상태-저장-preferences) | 저장된 화면 상태가 있는지 |
| <code>children</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeNodeModel({ ... }) — 행](/datagridview/api/data#new-treenodemodel-—-행) | 하위 행. 없으면 하위 행이 없는 행(펼침 아이콘 없음), 빈 배열 <code>[]</code> 이면 "하위 행이 있지만 아직 안 불러옴" 으로 펼침 아이콘이 생김 ([트리 구조](/datagridview/tree)) |
| <code>children</code> | [컬럼 옵션 › 컬럼 그룹 (2단 헤더)](/datagridview/api/column-options#컬럼-그룹-2단-헤더) | 컬럼 그룹. { text: '그룹명', dataIndex: '그룹키', children: [컬럼, 컬럼] } 형태로 헤더를 2단으로 묶음. children 안에 다시 children 을 넣으면 3단 이상이 됨 |
| <code>children</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 하위 메뉴 (메뉴형 버튼). `children` 의 `label` 은 `title` 로 바뀜. `dataElements.value: { menu: [{ type: 'PushItem', title, icon, action: { callback } }] }` 도 같은 메뉴이고 OOTB 앱에서는 이 방법을 더 많이 씀 ([메뉴형 버튼](/tweakers/generated-toolbar#메뉴형-버튼)) |
| <code>className</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 이 컬럼의 데이터 셀에 붙일 CSS 클래스. 헤더 셀에는 붙지 않음. 컬럼 함수 `getCellClassName` 을 넣으면 쓰이지 않음 ([헤더 셀에 CSS 클래스 주기](/datagridview/header#헤더-셀에-css-클래스-주기)) |
| <code>click</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 클릭한 행: cellInfos.nodeModel. 컬럼 헤더면 rowID 가 음수 |
| <code>closeFind</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 찾기 실행 / 닫기 ([찾기](/datagridview/find-and-print#찾기)) |
| <code>collapse</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 이 행 펼치기 / 접기 / 하위까지 모두 펼치기 / 펼쳐져 있는지 |
| <code>collapseAll</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 트리 전체 펼치기 / 접기 |
| <code>columnDragEnabledFlag</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 컬럼 헤더를 끌어 컬럼 순서를 바꿀 수 있게 함 |
| <code>columnGroupExpandedState</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | visibleState 는 펼쳤으면 true. rowID, columnID 는 그룹 헤더 셀의 위치 |
| <code>columnGroupShow</code> | [컬럼 옵션 › 컬럼 그룹 (2단 헤더)](/datagridview/api/column-options#컬럼-그룹-2단-헤더) | 그룹의 하위 컬럼에 넣음. 'open' = 그룹을 펼쳤을 때만 보임, 'closed' = 접었을 때만 보임. 넣지 않으면 항상 보임 |
| <code>columnHeaderHeight</code> | [layoutOptions › 헤더 (컬럼 헤더, 행 헤더)](/datagridview/api/layout-options#헤더-컬럼-헤더-행-헤더) | 컬럼 헤더 행 높이(px). 27 보다 작게 주면 27 로 되돌림. 2단 헤더면 행마다 이 높이 |
| <code>columnHeadersLayout</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 1 이면 컬럼 헤더의 선택 체크박스를 헤더 텍스트 왼쪽에 놓음 (기본은 오른쪽) |
| <code>columnID</code> | [그리드 메서드 › 먼저 알아 둘 것: cellID 와 rowID](/datagridview/api/grid-methods#먼저-알아-둘-것-cellid-와-rowid) | `cellInfos.columnID` |
| <code>columnID</code> | [컬럼 함수 › cellInfos 구조 (위 함수들의 인자)](/datagridview/api/column-functions#cellinfos-구조-위-함수들의-인자) | rowID -1 = 컬럼 헤더 행, columnID -1 = 행 헤더(번호) 셀 |
| <code>columnIndex</code> | [레이아웃 메서드 (grid.layout) › 먼저 알아 둘 것: 컬럼을 가리키는 방법](/datagridview/api/layout-methods#먼저-알아-둘-것-컬럼을-가리키는-방법) | `columns` 배열에 정의한 순서. 0 부터. 사용자가 헤더를 끌어 순서를 바꿔도 **변하지 않습니다**. 이벤트의 `cellInfos.columnID` 가 이 번호입니다 |
| <code>columnKeys</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 내보낼 컬럼 지정 |
| <code>columnOrderChange</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | - |
| <code>columns</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | [컬럼 옵션](/datagridview/api/column-options) 참고 |
| <code>columnSelection</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 컬럼 전체 선택 방식. 헤더에 마우스를 올리면 나오는 체크박스로 선택함 (헤더를 클릭하면 정렬만 바뀜) |
| <code>columnSeparator</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 구분자. 기본 `,` |
| <code>columnsHeader</code> | [layoutOptions › 헤더 (컬럼 헤더, 행 헤더)](/datagridview/api/layout-options#헤더-컬럼-헤더-행-헤더) | 컬럼 헤더 행 표시. false 면 헤더 행 전체를 숨김 |
| <code>columnVisibleStateChange</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | - |
| <code>columnWidthChange</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | - |
| <code>compareFunction</code> | [컬럼 옵션 › 정렬](/datagridview/api/column-options#정렬) | 정렬할 때 두 값을 비교하는 방법을 직접 정함. 내림차순은 그리드가 결과에 -1 을 곱해 처리함 |
| <code>compareFunction</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | 정렬할 때 두 값 a, b 를 비교하는 방법을 직접 정함. 오름차순 기준으로만 작성함(내림차순은 그리드가 결과에 -1 을 곱해 처리함) |
| <code>computeCellIDFromActiveCell</code> | [그리드 메서드 › 활성 셀 (포커스)](/datagridview/api/grid-methods#활성-셀-포커스) | 활성 셀에서 한 셀 이동한 위치의 cellID. `direction` 은 `'up'`, `'down'`, `'left'`, `'right'`, `'pageup'`, `'pagedown'`. 키보드 이동을 직접 만들 때 사용 |
| <code>contextmenu</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 우클릭 메뉴를 바꾸려면 이 이벤트가 아니라 그리드 옵션 onContextualEvent 를 씀 ([우클릭 메뉴](/datagridview/context-menu)) |
| <code>copy</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 그리드의 기본 복사/붙여넣기와 함께 할 일을 넣을 때 |
| <code>createGroupingUI</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 컬럼 헤더를 끌어 놓으면 그 컬럼으로 행을 묶어 주는 영역(`DS/Controls/SelectionChips`)을 만들어 반환함. 화면에는 `inject` 로 직접 넣어야 함 |
| <code>customHeader</code> | [컬럼 옵션 › 기본](/datagridview/api/column-options#기본) | 헤더 셀을 직접 만든 DOM 으로 그림 ([헤더를 직접 그리기](/datagridview/header#헤더를-직접-그리기-customheader)) |
| <code>customViewsOptions</code> | [그리드 옵션 › 정렬 / 필터 / 찾기](/datagridview/api/grid-options#정렬-필터-찾기) | 사용자 뷰 다이얼로그 옵션. 키는 하나뿐 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views)) |

## D

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>data</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeNodeModel({ ... }) — 행](/datagridview/api/data#new-treenodemodel-—-행) | 화면에 표시하지 않고 행과 함께 보관할 값. <code>node.options.data</code> 로 읽음 |
| <code>dataIndex</code> | [레이아웃 메서드 (grid.layout) › 먼저 알아 둘 것: 컬럼을 가리키는 방법](/datagridview/api/layout-methods#먼저-알아-둘-것-컬럼을-가리키는-방법) | 컬럼 정의에 넣은 키 (`'tree'`, `'title'`) |
| <code>dataIndex</code> | [컬럼 옵션 › 기본](/datagridview/api/column-options#기본) | 값을 읽을 키. 'tree' 를 넣으면 행의 label 과 트리 펼침 버튼을 보여 주는 컬럼이 됨. 행 그룹핑의 그룹 행 제목과 접기/펼치기 버튼도 이 컬럼에 그려지므로, [행 그룹핑](/datagridview/row-grouping)을 쓰려면 보이는 tree 컬럼이 하나 필요 |
| <code>dataSource</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 행을 필요한 만큼만 서버에서 불러오는 방식. <code>treeDocument</code> 대신 넣음 ([서버 사이드 데이터](/datagridview/server-side)) |
| <code>dataSource</code> | [데이터 (TreeDocument / TreeNodeModel) › 그리드의 TreeDocument 가져오기와 교체하기](/datagridview/api/data#그리드의-treedocument-가져오기와-교체하기) | 그리드가 안에서 만든 TreeDocument. 불러온 행만 들어 있고 <code>grid.treeDocument</code> 는 <code>null</code> ([서버 사이드 데이터](/datagridview/server-side)) |
| <code>dblclick</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 클릭한 행: cellInfos.nodeModel. 컬럼 헤더면 rowID 가 음수 |
| <code>defaultColumnDef</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 모든 컬럼 공통 기본값. 빠진 키는 원래 기본값으로 채워짐 |
| <code>deleteDataGridViewPreferences</code> | [레이아웃 메서드 (grid.layout) › 화면 상태 저장 (preferences)](/datagridview/api/layout-methods#화면-상태-저장-preferences) | 저장된 화면 상태 지우기. 2025 에서 `useWidgetPreferencesFlag: true` 면 지워지지 않음 ([주의](/datagridview/custom-views#주의)) |
| <code>deleteOptions</code> | [그리드 옵션 › 편집 / 키보드](/datagridview/api/grid-options#편집-키보드) | Delete 키로 선택 행 삭제 |
| <code>deleteSelectionOnKeyPress</code> | [하위 옵션 객체 › deleteOptions](/datagridview/api/sub-options#deleteoptions) | Delete 키를 누르면 선택한 행을 그리드에서 삭제 |
| <code>depth</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | 묶을 행의 깊이. 0 = 최상위 행, -1 = 모든 깊이. 함수는 깊이를 받아 boolean 을 반환함 (this = TreeDocument) |
| <code>depthIncrement</code> | [하위 옵션 객체 › treeNodeCellOptions](/datagridview/api/sub-options#treenodecelloptions) | 한 단계 내려갈 때마다 들여쓰는 너비 |
| <code>description</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 헤더 툴팁 |
| <code>description</code> | [컬럼 옵션 › 기본](/datagridview/api/column-options#기본) | 헤더 설명(툴팁) |
| <code>destroy</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 그리드 정리. 위젯이 닫힐 때 호출 |
| <code>dialogMaximizedFlag</code> | [하위 옵션 객체 › customViewsOptions](/datagridview/api/sub-options#customviewsoptions) | 사용자 뷰 다이얼로그를 최대화한 상태로 엶 |
| <code>disabled</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 그리드를 반투명하게 표시. 클릭, 편집, 정렬은 막지 않으므로 편집을 막으려면 컬럼 옵션 <code>editableFlag: false</code> 를 함께 씀 |
| <code>disabled</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 편집 가능, 비활성 |
| <code>disabled</code> | [컬럼 옵션 › 편집](/datagridview/api/column-options#편집) | 셀 컨트롤에 비활성 표시를 전달. 날짜 편집기만 막히고 문자열·숫자·콤보·체크박스는 그대로 편집되므로, 편집을 막으려면 editableFlag: false 를 사용 |
| <code>disabled</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 표시 / 비활성화 / 읽기 전용 |
| <code>disableRowReordering</code> | [그리드 메서드 › 끌어 놓기](/datagridview/api/grid-methods#끌어-놓기) | 행 순서 바꾸기를 잠시 끄기 / 되돌리기. 횟수를 세므로 끈 만큼 켜야 함. 그룹핑 중에는 그리드가 스스로 끔 |
| <code>displayLabel</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 라벨 텍스트 / 툴팁 / 라벨 표시 여부 |
| <code>displayModalLoader</code> | [그리드 메서드 › 로딩 표시](/datagridview/api/grid-methods#로딩-표시) | 그리드 위에 로딩 표시를 덮음. `text` 를 빼면 번역된 기본 문구 (한국어 화면 `로드 중...`) |
| <code>documentClassForServerSide</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | <code>dataSource</code> 그리드가 안에서 만드는 TreeDocument 의 클래스 |
| <code>domId</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 그리드 최상위 요소의 id |
| <code>drag</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |
| <code>dragend</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |
| <code>dragenter</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |
| <code>dragleave</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |
| <code>dragover</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |
| <code>dragstart</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |
| <code>drop</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 보통은 리스너 대신 onDropCell 같은 옵션 콜백을 씀 (콜백의 cellInfos 에만 draggedNodes, dropPosition, droppedNodes 가 붙음). [끌어 놓기](/datagridview/drag-and-drop) |

## E

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>editableFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 편집 가능, 비활성 |
| <code>editableFlag</code> | [컬럼 옵션 › 편집](/datagridview/api/column-options#편집) | 편집 가능 여부. 컬럼 함수 getCellEditableState 를 넣으면 그 반환값이 우선 |
| <code>editionPolicy</code> | [컬럼 옵션 › 편집](/datagridview/api/column-options#편집) | 편집 시작 방식 ([편집](/datagridview/editing)) |
| <code>editOnKeyPressFlag</code> | [그리드 옵션 › 편집 / 키보드](/datagridview/api/grid-options#편집-키보드) | 셀 선택 후 키보드로 입력하면 바로 편집 시작 |
| <code>empty</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 모든 행 제거 |
| <code>enableRowReordering</code> | [그리드 메서드 › 끌어 놓기](/datagridview/api/grid-methods#끌어-놓기) | 행 순서 바꾸기를 잠시 끄기 / 되돌리기. 횟수를 세므로 끈 만큼 켜야 함. 그룹핑 중에는 그리드가 스스로 끔 |
| <code>EndResizeOrOnReadyModelRequestDone</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | 그리드가 준비됐을 때와 크기가 바뀐 뒤 <code>fn({ RowMaxNumber, ColumnsMaxNumber, viewportDimensions, event })</code> 호출 / 처리가 끝났음을 알림 |
| <code>ensureCellVisible</code> | [그리드 메서드 › 스크롤과 강조](/datagridview/api/grid-methods#스크롤과-강조) | 셀이 보이도록 스크롤. 이미 보이면 움직이지 않고 `false` 를 반환함 |
| <code>ensureNodeModelVisible</code> | [그리드 메서드 › 스크롤과 강조](/datagridview/api/grid-methods#스크롤과-강조) | 행이 보이도록 스크롤. `expandParents: true` 면 접힌 부모를 펼침. `ratio` 는 스크롤한 뒤 행이 놓일 높이 (0 = 맨 위, 0.5 = 가운데, 1 = 맨 아래). `flash: true` 면 행을 깜빡여 표시. 반환값은 스크롤했는지 여부(이미 보이면 `false`) |
| <code>entries</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 툴바 항목 목록 |
| <code>enums</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 툴바에서 쓸 사용자 enum / 타입 등록 |
| <code>executePendingNotifications</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | <code>syncClientModelOnDemand: true</code> 로 모아 둔 서버 변경을 반영 / 버림. <code>flushPendingNotifications</code> 는 2025 에만 있고 2026 그리드에는 없음 |
| <code>expand</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 이 행 펼치기 / 접기 / 하위까지 모두 펼치기 / 펼쳐져 있는지 |
| <code>expandAll</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 트리 전체 펼치기 / 접기 |
| <code>expandAll</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 이 행 펼치기 / 접기 / 하위까지 모두 펼치기 / 펼쳐져 있는지 |
| <code>expandedFlag</code> | [컬럼 옵션 › 컬럼 그룹 (2단 헤더)](/datagridview/api/column-options#컬럼-그룹-2단-헤더) | 그룹에 넣음. 처음에 펼쳐 둘지. 그룹 헤더의 펼침 버튼은 하위 컬럼의 columnGroupShow 가 서로 다를 때만 생김 (모두 'open' 인데 false 로 두면 그룹 헤더까지 보이지 않음) |
| <code>expanderStyle</code> | [하위 옵션 객체 › treeNodeCellOptions](/datagridview/api/sub-options#treenodecelloptions) | 트리 펼침 아이콘 모양 |
| <code>exportPreferencesInJson</code> | [레이아웃 메서드 (grid.layout) › 화면 상태 저장 (preferences)](/datagridview/api/layout-methods#화면-상태-저장-preferences) | 화면 상태(너비, 순서, 표시, 고정 등)를 JSON 문자열로 내보내기 / 그 문자열을 그리드에 적용하기. <code>options</code> 는 내보낼 때 <code>{ onlyCustomViewsFlag }</code>, 적용할 때 <code>{ importOnlyCustomViews, importCurrentCustomViewId }</code> |

## F

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>filterViewOptions</code> | [그리드 옵션 › 정렬 / 필터 / 찾기](/datagridview/api/grid-options#정렬-필터-찾기) | 필터 팝업 옵션 (필터 자체는 [필터](/datagridview/api/filter)) |
| <code>findableFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 찾기(<code>setFindStr</code>) 대상에 넣을지 |
| <code>findNavigationMode</code> | [그리드 옵션 › 정렬 / 필터 / 찾기](/datagridview/api/grid-options#정렬-필터-찾기) | 찾기(setFindStr) 결과 이동 단위 |
| <code>fireOnlyFromUIInteractionFlag</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | true 면 사용자가 조작해서 바뀐 때만 이벤트 발생. 코드로 정렬, 활성 셀, 컬럼 너비를 바꾸면 이벤트가 발생하지 않음 |
| <code>flashEffectOnNodeModel</code> | [그리드 메서드 › 스크롤과 강조](/datagridview/api/grid-methods#스크롤과-강조) | 행을 잠깐 깜빡여 변경을 알림 |
| <code>flushPendingNotifications</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | <code>syncClientModelOnDemand: true</code> 로 모아 둔 서버 변경을 반영 / 버림. <code>flushPendingNotifications</code> 는 2025 에만 있고 2026 그리드에는 없음 |
| <code>focusNextEditableCellOnTabFlag</code> | [그리드 옵션 › 편집 / 키보드](/datagridview/api/grid-options#편집-키보드) | Tab 키로 다음 편집 가능 셀로 이동 |
| <code>forceQuotes</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 모든 값을 큰따옴표로 감쌈 |

## G

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>generatePrintableViewHTML</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | 지금 보이는 행을 인쇄용 `table` HTML 문자열로 만들어 반환함 |
| <code>getActiveCellID</code> | [그리드 메서드 › 활성 셀 (포커스)](/datagridview/api/grid-methods#활성-셀-포커스) | 현재 활성 셀. 없으면 -1 |
| <code>getAllDescendants</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 최상위 행 / 하위까지 전체 행 |
| <code>getAsCSV</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 그리드 내용을 CSV 문자열로 반환. 아래 옵션 표 참고. 행을 나눠 불러오는 그리드에서는 그 순간 불러온 행만 담김 |
| <code>getAttributeValue</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 셀 값 읽기 (트리 컬럼 값은 <code>getLabel()</code>) |
| <code>getCellActivableState</code> | [컬럼 함수 › 셀 타입 / 편집](/datagridview/api/column-functions#셀-타입-편집) | false 면 클릭하거나 키보드로 이동해도 활성 셀이 되지 않음. 클릭하면 선택은 됨 |
| <code>getCellAttributes</code> | [컬럼 함수 › 모양](/datagridview/api/column-functions#모양) | 셀 DOM 에 속성 추가 (CSS 선택자, 테스트용) |
| <code>getCellClassName</code> | [컬럼 함수 › 모양](/datagridview/api/column-functions#모양) | 조건부 셀 스타일 (CSS 는 페이지에 직접 정의). 헤더 셀(rowID 음수)에서도 호출되어 헤더에 클래스를 줄 때도 씀 ([헤더 셀에 CSS 클래스 주기](/datagridview/header#헤더-셀에-css-클래스-주기)). 넣으면 컬럼 옵션 `className` 은 쓰이지 않음 |
| <code>getCellCoordinatesAt</code> | [레이아웃 메서드 (grid.layout) › 셀 번호와 위치](/datagridview/api/layout-methods#셀-번호와-위치) | cellID → 행 번호, 컬럼 번호 |
| <code>getCellDefaultTooltip</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 그리드 기본 툴팁. `getCellTooltip` 함수 안에서 일부 셀만 직접 정하고 나머지는 기본 툴팁으로 반환할 때 사용 |
| <code>getCellEditableState</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 이 셀이 지금 편집 가능한지 |
| <code>getCellEditableState</code> | [컬럼 함수 › 셀 타입 / 편집](/datagridview/api/column-functions#셀-타입-편집) | 행마다 편집 가능 여부. 지정하면 editableFlag 대신 이 함수의 반환값을 사용하므로, editableFlag: false 인 컬럼이어도 true 를 반환하면 편집됨 |
| <code>getCellGroupingKey</code> | [컬럼 함수 › 그룹핑 / 찾기](/datagridview/api/column-functions#그룹핑-찾기) | 행을 묶을 때 기준으로 쓸 값 (예: 날짜를 월 단위로) ([행 그룹핑](/datagridview/row-grouping#예제-5-날짜를-월-단위로-묶기)) |
| <code>getCellIcons</code> | [컬럼 함수 › 모양](/datagridview/api/column-functions#모양) | 트리 컬럼(<code>dataIndex: 'tree'</code>) 셀의 라벨 앞에 표시할 아이콘. 다른 컬럼에서는 호출되지 않음. 이 함수가 없으면 행의 아이콘(<code>nodeModel.getIcons()</code>)을 표시 |
| <code>getCellIDFromCoordinates</code> | [레이아웃 메서드 (grid.layout) › 셀 번호와 위치](/datagridview/api/layout-methods#셀-번호와-위치) | 행 번호와 컬럼 → cellID. `columnID` 에 dataIndex 문자열도 쓸 수 있음. 헤더 셀은 `rowID` -1 |
| <code>getCellInfosAt</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 셀 정보. `cellModel` 은 화면에 표시되는 셀 값 |
| <code>getCellInfosFromHtmlElement</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | DOM 요소가 들어 있는 셀의 정보 (+ `cellView`). 셀 안 버튼 click 처리에 사용 |
| <code>getCellKPIColor</code> | [컬럼 함수 › 모양](/datagridview/api/column-functions#모양) | 셀 왼쪽 가장자리에 세로로 표시할 색 막대(KPI 색). 값을 반환하지 않은 셀에는 표시하지 않음. 그리드 옵션 <code>showNodeKPIColorFlag</code> 와는 관계없음 |
| <code>getCellSelectableState</code> | [컬럼 함수 › 셀 타입 / 편집](/datagridview/api/column-functions#셀-타입-편집) | false 면 클릭해도 선택되지 않고 활성 셀(키보드 포커스가 놓인 셀)만 됨 |
| <code>getCellSemantics</code> | [컬럼 함수 › 셀 타입 / 편집](/datagridview/api/column-functions#셀-타입-편집) | 행마다 다른 콤보 목록, 최소/최대값 등. 지정하면 컬럼 semantics 대신 사용 |
| <code>getCellsFromNodeModel</code> | [레이아웃 메서드 (grid.layout) › 셀 번호와 위치](/datagridview/api/layout-methods#셀-번호와-위치) | 그 행의 모든 셀. `onlyVisible: true` 면 보이는 컬럼만, 화면 순서대로 |
| <code>getCellsXSO</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 셀 선택 목록 / 컬럼 선택 목록. 행 선택 목록은 `getNodesXSO()` |
| <code>getCellTooltip</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 그리드 전체 셀 툴팁. ※ 이 옵션을 넣으면 컬럼의 getCellTooltip 은 호출되지 않음 |
| <code>getCellTooltip</code> | [컬럼 함수 › 모양](/datagridview/api/column-functions#모양) | 셀 툴팁. 이 함수가 없으면 그리드 기본 툴팁. ※ 그리드 옵션 <code>getCellTooltip</code> 을 넣으면 그리드 쪽만 호출되고 컬럼 쪽은 무시됨 |
| <code>getCellTypeRepresentation</code> | [컬럼 함수 › 셀 타입 / 편집](/datagridview/api/column-functions#셀-타입-편집) | 행마다 다른 셀 타입 ([typeRepresentation](/datagridview/api/type-representation) 값) |
| <code>getCellValue</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | grid[dataIndex] 대신 계산한 값을 표시. 화면, 찾기, 내보내기에 모두 쓰임 |
| <code>getCellValueAsStringForFind</code> | [컬럼 함수 › 그룹핑 / 찾기](/datagridview/api/column-functions#그룹핑-찾기) | 찾기에 쓸 셀 문자열. 없으면 셀에 보이는 텍스트로 찾음 |
| <code>getCellValueForCopy</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | 셀을 복사(Ctrl+C)할 때 클립보드에 넣을 값 |
| <code>getCellValueForExport</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | <code>grid.getAsCSV()</code> 로 내보낼 때 쓸 값. 컬럼 헤더에도 호출되며, 그때 문자열을 반환하지 않으면 컬럼의 text 가 나감 |
| <code>getCellValueForSort</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | 정렬할 때 비교할 값을 따로 정함. getCellValue 로 계산해 보여주는 컬럼은 이 함수가 있어야 정렬할 값이 생김. ※ 인자가 cellInfos 가 아님 |
| <code>getChildren</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 하위 행 배열 / 하위 행이 1개 이상인지 / 부모 행(최상위 행에서는 <code>null</code> 이 아니라 화면에 없는 내부 노드를 반환) |
| <code>getColumnAlwaysVisibleFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 보이기와 숨기기](/datagridview/api/layout-methods#컬럼-보이기와-숨기기) | 컬럼 옵션 `alwaysVisibleFlag` 값 |
| <code>getColumnComputedWidth</code> | [레이아웃 메서드 (grid.layout) › 컬럼 너비](/datagridview/api/layout-methods#컬럼-너비) | 지금 화면에 그려진 실제 너비(px). `'auto'` 컬럼의 계산된 너비를 읽을 때 사용 |
| <code>getColumnHeaderHeight</code> | [레이아웃 메서드 (grid.layout) › 높이](/datagridview/api/layout-methods#높이) | 컬럼 헤더 한 행의 높이 ([헤더 높이](/datagridview/header#헤더-높이)) |
| <code>getColumnIdentifiers</code> | [레이아웃 메서드 (grid.layout) › 먼저 알아 둘 것: 컬럼을 가리키는 방법](/datagridview/api/layout-methods#먼저-알아-둘-것-컬럼을-가리키는-방법) | `key` 는 dataIndex, 컬럼 번호, `{ dataIndex }`, `{ columnIndex }` 중 하나 |
| <code>getColumnIndex</code> | [레이아웃 메서드 (grid.layout) › 먼저 알아 둘 것: 컬럼을 가리키는 방법](/datagridview/api/layout-methods#먼저-알아-둘-것-컬럼을-가리키는-방법) | dataIndex → 컬럼 번호. 숫자를 주면 그대로 반환함. 없는 dataIndex 면 `undefined` |
| <code>getColumnMinWidth</code> | [레이아웃 메서드 (grid.layout) › 컬럼 너비](/datagridview/api/layout-methods#컬럼-너비) | 컬럼 옵션 `minWidth` 값 |
| <code>getColumnOptionValue</code> | [레이아웃 메서드 (grid.layout) › 컬럼 목록 읽기](/datagridview/api/layout-methods#컬럼-목록-읽기) | 컬럼 옵션 값. 컬럼에 없으면 `defaultColumnDef` 의 값 |
| <code>getColumnOrGroup</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | `key` 는 dataIndex 문자열, columnIndex 숫자, `{ dataIndex }`, `{ columnIndex }` 중 하나. 컬럼 그룹 안도 찾음 |
| <code>getColumnOrGroup</code> | [레이아웃 메서드 (grid.layout) › 컬럼 목록 읽기](/datagridview/api/layout-methods#컬럼-목록-읽기) | 컬럼 또는 그룹 하나. `grid.getColumnOrGroup(key)` 와 같음 |
| <code>getColumnOrGroupCellCoordinates</code> | [레이아웃 메서드 (grid.layout) › 컬럼 그룹](/datagridview/api/layout-methods#컬럼-그룹) | 컬럼(또는 그룹) 헤더 셀의 위치 |
| <code>getColumnOrGroupFromCoordinates</code> | [레이아웃 메서드 (grid.layout) › 컬럼 그룹](/datagridview/api/layout-methods#컬럼-그룹) | 헤더 셀 위치 → 컬럼(또는 그룹) |
| <code>getColumnOrGroupPinned</code> | [레이아웃 메서드 (grid.layout) › 컬럼 그룹](/datagridview/api/layout-methods#컬럼-그룹) | 그룹의 고정 위치. 하위 컬럼의 고정 위치가 서로 다르면 `undefined` |
| <code>getColumnOrGroupVisibleState</code> | [레이아웃 메서드 (grid.layout) › 컬럼 보이기와 숨기기](/datagridview/api/layout-methods#컬럼-보이기와-숨기기) | 컬럼 또는 그룹이 지금 보이는지. 그룹은 하위 컬럼 중 하나라도 보이면 true. 인자는 컬럼 정의 객체 |
| <code>getColumnPinned</code> | [레이아웃 메서드 (grid.layout) › 컬럼 고정과 순서](/datagridview/api/layout-methods#컬럼-고정과-순서) | 지금 고정 위치 |
| <code>getColumnPosition</code> | [레이아웃 메서드 (grid.layout) › 컬럼 고정과 순서](/datagridview/api/layout-methods#컬럼-고정과-순서) | 컬럼의 가로 위치(px) |
| <code>getColumnsXSO</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 셀 선택 목록 / 컬럼 선택 목록. 행 선택 목록은 `getNodesXSO()` |
| <code>getColumnVisibleFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 보이기와 숨기기](/datagridview/api/layout-methods#컬럼-보이기와-숨기기) | 컬럼 옵션 `visibleFlag` 값 |
| <code>getColumnVisibleState</code> | [레이아웃 메서드 (grid.layout) › 컬럼 보이기와 숨기기](/datagridview/api/layout-methods#컬럼-보이기와-숨기기) | 지금 실제로 보이는지. `visibleFlag` 가 true 여도 접힌 컬럼 그룹 안에 있으면 false |
| <code>getColumnWidth</code> | [레이아웃 메서드 (grid.layout) › 컬럼 너비](/datagridview/api/layout-methods#컬럼-너비) | 컬럼 옵션 `width` 값 (설정값) |
| <code>getCustomViewsManager</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | 컬럼 구성과 정렬을 "뷰" 로 저장하고 바꾸는 관리 객체. 처음 호출할 때 만들어짐 |
| <code>getDataIndexFromColumnIndex</code> | [레이아웃 메서드 (grid.layout) › 먼저 알아 둘 것: 컬럼을 가리키는 방법](/datagridview/api/layout-methods#먼저-알아-둘-것-컬럼을-가리키는-방법) | 컬럼 번호 → dataIndex. 행 헤더(-1)이거나 없는 번호면 `'rowHeader'` |
| <code>getDefaultCellHeight</code> | [레이아웃 메서드 (grid.layout) › 높이](/datagridview/api/layout-methods#높이) | 밀도에 따른 행 기본 높이. compact 26, comfortable 또는 터치 모드 40 |
| <code>getDimensions</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 그리드 전체 크기(px) |
| <code>getDisplayedColumnsIndexes</code> | [레이아웃 메서드 (grid.layout) › 컬럼 목록 읽기](/datagridview/api/layout-methods#컬럼-목록-읽기) | 지금 스크롤 위치에서 화면 안에 들어와 있는 컬럼 |
| <code>getDraggedColumnData</code> | [그리드 메서드 › 끌어 놓기](/datagridview/api/grid-methods#끌어-놓기) | Drop 콜백에서 끌어 온 컬럼 헤더 정보 읽기 |
| <code>getDraggedRowData</code> | [그리드 메서드 › 끌어 놓기](/datagridview/api/grid-methods#끌어-놓기) | Drop 콜백에서 끌어 온 행 정보 읽기. nodeModel 은 행 객체가 아니라 내부 id |
| <code>getFilterViewManager</code> | [그리드 메서드 › 정렬, 그룹 다시 적용](/datagridview/api/grid-methods#정렬-그룹-다시-적용) | 사용자 정의 필터 화면 등록 (`registerFilterView`) 에 사용 ([필터](/datagridview/api/filter)) |
| <code>getFindableAttributes</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 지금 보이는 컬럼의 헤더 텍스트 목록 (화면 순서) |
| <code>getFindPositionsInCellString</code> | [컬럼 함수 › 그룹핑 / 찾기](/datagridview/api/column-functions#그룹핑-찾기) | 찾은 문자열을 강조할 위치를 직접 지정. 셀 문자열 text 에서 강조할 시작 위치(숫자)를 result 배열에 넣으면, 찾을 문자열 find 의 길이만큼 강조됨 |
| <code>getGroupingNodeIcons</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | 그룹 행 아이콘 |
| <code>getGroupingNodeLabel</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | 그룹 행 제목. 키가 `undefined` 이거나 빈 문자열인 그룹의 `groupingNode.getIdentifier()` 는 `'NA'` (`null` 은 그대로 `null`) |
| <code>getGroupingNodeOptions</code> | [컬럼 함수 › 그룹핑 / 찾기](/datagridview/api/column-functions#그룹핑-찾기) | 그룹 행의 이 컬럼 셀에 넣을 값 (합계 등). values 는 그룹에 속한 행들의 값 배열(중복 포함). 'sum' 과 'avg' 는 소수점 아래를 버리고 더하며, 값이 빈 행이 하나라도 있으면 NaN. rowGroupingOptions.getGroupingNodeOptions 가 있으면 쓰이지 않음 |
| <code>getGroupingNodeOptions</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | 그룹 행의 컬럼 값 |
| <code>getGroupingOptions</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 마지막으로 groupRows 에 전달한 객체. 한 번도 묶지 않았으면 undefined |
| <code>getHeaderContainerHeight</code> | [레이아웃 메서드 (grid.layout) › 높이](/datagridview/api/layout-methods#높이) | 컬럼 헤더 전체 높이 (2단이면 두 행 합계). 헤더를 숨겼으면 0 |
| <code>getIcons</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 아이콘, 배지 읽기 / 바꾸기 |
| <code>getLabel</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 트리 컬럼 값 읽기 / 바꾸기 |
| <code>getLeafColumns</code> | [레이아웃 메서드 (grid.layout) › 컬럼 목록 읽기](/datagridview/api/layout-methods#컬럼-목록-읽기) | 값을 보여 주는 컬럼 전체 (그룹 헤더 제외). 배열 순번 = 컬럼 번호. 숨긴 컬럼도 포함 |
| <code>getLightCellInfosAt</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 값(cellModel) 계산을 건너뛴 가벼운 버전 |
| <code>getModelAt</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 셀 값. 행 헤더 셀이면 `"1"` 같은 행 번호 문자열 |
| <code>getModelLength</code> | [그리드 메서드 › 데이터 (TreeDocument, 행)](/datagridview/api/grid-methods#데이터-treedocument-행) | 지금 화면에 표시되는 행 수 (접힌 하위 행, 필터로 빠진 행 제외. <code>paginationManager</code> 사용 시 현재 페이지 행 수만). <code>dataSource</code> 그리드에서는 뜻이 다름 ([서버 사이드 데이터](/datagridview/server-side#옵션과-함수)) |
| <code>getNodeDepth</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 최상위 행인지 / 깊이(최상위 = 0) |
| <code>getNodeGroupingKey</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | 행이 들어갈 그룹의 키. 컬럼 getCellGroupingKey 가 있으면 컬럼 쪽이 우선 |
| <code>getNodeModelAt</code> | [그리드 메서드 › 데이터 (TreeDocument, 행)](/datagridview/api/grid-methods#데이터-treedocument-행) | 셀이 속한 행 |
| <code>getNodeModelAtRowID</code> | [그리드 메서드 › 데이터 (TreeDocument, 행)](/datagridview/api/grid-methods#데이터-treedocument-행) | 보이는 순서 rowID 의 행 |
| <code>getNodeSource</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | <code>TreeNodeModel.NODE_SOURCE.MODEL</code>(0, 일반 행) / <code>GROUPING</code>(1, 그룹 행). 그룹 행을 걸러낼 때 사용 ([행 그룹핑](/datagridview/row-grouping#일반-행과-구분하기)) |
| <code>getNodesXSO</code> | [그리드 메서드 › 데이터 (TreeDocument, 행)](/datagridview/api/grid-methods#데이터-treedocument-행) | 행 선택 목록. `treeDocument.getXSO()` 와 같음 |
| <code>getOrderedColumnsIndexes</code> | [레이아웃 메서드 (grid.layout) › 컬럼 목록 읽기](/datagridview/api/layout-methods#컬럼-목록-읽기) | 화면 순서대로 놓은 컬럼 번호 (숨긴 컬럼 포함) |
| <code>getParent</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 하위 행 배열 / 하위 행이 1개 이상인지 / 부모 행(최상위 행에서는 <code>null</code> 이 아니라 화면에 없는 내부 노드를 반환) |
| <code>getPreselectedCellID</code> | [그리드 메서드 › 활성 셀 (포커스)](/datagridview/api/grid-methods#활성-셀-포커스) | 마우스를 올린 셀 |
| <code>getRoots</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 최상위 행 / 하위까지 전체 행 |
| <code>getRowHeight</code> | [레이아웃 메서드 (grid.layout) › 높이](/datagridview/api/layout-methods#높이) | 그 행의 지금 높이(px) |
| <code>getRowHeightFunction</code> | [layoutOptions › 행 높이](/datagridview/api/layout-options#행-높이) | 행마다 다른 높이를 반환하는 함수. undefined 를 반환한 행은 기본 높이 |
| <code>getRowModelLength</code> | [그리드 메서드 › 데이터 (TreeDocument, 행)](/datagridview/api/grid-methods#데이터-treedocument-행) | 인자가 없으면 <code>getModelLength()</code> 와 같음. <code>depth</code> 를 주면 그 깊이의 표시 행 수 (최상위 = 0, 모든 깊이 = -1). 한 번 계산한 값을 행 수가 바뀔 때까지 그대로 반환하므로, <code>depth</code> 만 바꿔 다시 호출하면 앞의 값이 나옴. <code>dataSource</code> 그리드에서는 뜻이 다름 ([서버 사이드 데이터](/datagridview/server-side#옵션과-함수)) |
| <code>getRowPosition</code> | [레이아웃 메서드 (grid.layout) › 셀 번호와 위치](/datagridview/api/layout-methods#셀-번호와-위치) | 행의 세로 위치(px) |
| <code>getRowReorderEnabledState</code> | [그리드 메서드 › 끌어 놓기](/datagridview/api/grid-methods#끌어-놓기) | 지금 행 순서 바꾸기가 되는 상태인지 (rowDragEnabledFlag, rowReorderEnabledFlag 가 모두 true 이고 꺼 둔 상태가 아닐 때 true) |
| <code>getScrollerPosition</code> | [그리드 메서드 › 스크롤과 강조](/datagridview/api/grid-methods#스크롤과-강조) | 스크롤 위치 읽기 / 쓰기 (화면 복원용) |
| <code>getSelectedNodes</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 선택된 행 |
| <code>getToolbar</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 툴바 만들기 / 읽기. [툴바](/datagridview/toolbar) 참고 |
| <code>getTreeDocument</code> | [그리드 메서드 › 데이터 (TreeDocument, 행)](/datagridview/api/grid-methods#데이터-treedocument-행) | 그리드에 연결된 데이터. TreeDocument 를 넣기 전이면 `undefined` |
| <code>getTreeDocument</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 이 행이 속한 TreeDocument. 제거된 행은 <code>undefined</code> (변경 트랜잭션 모드에서는 제거한 뒤에도 그대로 반환) |
| <code>getTypeRepresentationFactory</code> | [그리드 메서드 › 우클릭 메뉴, 셀 직접 그리기, 상태바](/datagridview/api/grid-methods#우클릭-메뉴-셀-직접-그리기-상태바) | 그리드가 쓰는 타입(`typeRepresentation`)을 등록하고 찾는 객체. [사용자 타입 등록](/tweakers/custom-type) 에 사용 |
| <code>getUseClipboardFlag</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 기본 true. `false` 로 하면 Ctrl+C / Ctrl+X / Ctrl+V 때 그리드가 셀 값을 시스템 클립보드로 복사 / 붙여넣기 하지 않음 (앱이 복사 동작을 직접 처리할 때) |
| <code>getUUID</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 그리드마다 다른 내부 id. 끌어 온 데이터가 어느 그리드에서 왔는지 구별할 때 사용 |
| <code>getViewportDimensions</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 스크롤되는 영역의 보이는 크기(px) |
| <code>getVisibleCellsInViewport</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 지금 화면에 그려진 셀의 cellID 를 키로 둔 객체 (`{ cellID: cellID }`). 배열이 아니므로 `Object.keys(...)` 로 순회함 |
| <code>getVisibleOrderedColumnsIndexes</code> | [레이아웃 메서드 (grid.layout) › 컬럼 목록 읽기](/datagridview/api/layout-methods#컬럼-목록-읽기) | 보이는 컬럼만, 화면 순서대로 |
| <code>getVisibleOrderedLeafColumns</code> | [레이아웃 메서드 (grid.layout) › 컬럼 목록 읽기](/datagridview/api/layout-methods#컬럼-목록-읽기) | 지금 보이는 컬럼만, 화면 순서대로 |
| <code>getXSO</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 선택된 행을 관리하는 객체. 선택이 바뀔 때 발생하는 이벤트는 [이벤트](/datagridview/api/events) 참고 |
| <code>goToNextMatchingCell</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 찾기 결과 이동 |
| <code>goToPreviousMatchingCell</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 찾기 결과 이동 |
| <code>grid</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeNodeModel({ ... }) — 행](/datagridview/api/data#new-treenodemodel-—-행) | 나머지 컬럼 값. 컬럼이 없는 키(서버 ID 등)도 넣어 둘 수 있음 |
| <code>groupableFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 행 그룹핑 기준으로 사용 가능. false 인 컬럼은 groupRows 에 전달해도 오류 없이 빠지고, 그룹 영역에 끌어 놓아도 받지 않음 ([행 그룹핑](/datagridview/row-grouping)) |
| <code>groupRows</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 행 묶기. 배열에 기준 컬럼의 dataIndex 를 순서대로 넣음. 빈 배열이면 해제. 비동기로 처리되며, 끝나면 TreeDocument 에서 `groupNodes` 이벤트가 발생함 ([행 그룹핑](/datagridview/row-grouping)) |

## H

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>hasCellValue</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | false 를 반환하면 화면에서 셀을 비워 둠. 이때 getCellValue 는 호출되지 않음. 2025 에서는 CSV 에 행 데이터의 값이 그대로 나감 |
| <code>hasChildren</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 하위 행 배열 / 하위 행이 1개 이상인지 / 부모 행(최상위 행에서는 <code>null</code> 이 아니라 화면에 없는 내부 노드를 반환) |
| <code>hasPreferences</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | (정적 함수) 그 identifier 로 저장된 화면 상태가 있는지 |
| <code>height</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 그리드 높이 |
| <code>hide</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 행 보이기 / 숨기기 |
| <code>hideGroupedColumns</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | 묶은 기준 컬럼 숨김 (tree 컬럼 제외). 그룹에서 빠지면 다시 보이게 함 |
| <code>hyperlinkTarget</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | url 타입 링크 열기 대상. 생략하면 2025 는 매번 새 창('_blank'), 2026 은 처음 연 새 창 하나를 계속 씀 (매번 새 창은 '_blank' 명시). 단일 링크에서는 링크 값의 <code>target</code> 이 우선하지만 2025 의 링크 배열에서는 무시됨 |

## I

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>icon</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 헤더 텍스트, 아이콘 (2025 에서 `showTextFlag` 는 `text` 나 `icon` 과 같이 넣을 때만 반영) |
| <code>icon</code> | [컬럼 옵션 › 기본](/datagridview/api/column-options#기본) | 헤더 아이콘 |
| <code>icon</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 아이콘 (1 = 3DS 폰트) |
| <code>icons</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeNodeModel({ ... }) — 행](/datagridview/api/data#new-treenodemodel-—-행) | 트리 셀 텍스트 앞 아이콘. 아래 "아이콘과 배지" 참고 |
| <code>id</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 항목 고유 id |
| <code>identifier</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 그리드 이름. 화면 상태(너비, 순서, 표시, 정렬)를 이 이름으로 저장하므로 없으면 저장되지 않음. 화면마다 겹치지 않게 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views)) |
| <code>ignoreGroupingNodes</code> | [하위 옵션 객체 › filterViewOptions](/datagridview/api/sub-options#filterviewoptions) | 필터 팝업의 값 목록을 만들 때 그룹 행을 건너뜀. 그룹 행 자체는 이 값과 상관없이 필터 조건으로 걸러지지 않음 ([행 그룹핑](/datagridview/row-grouping#기능별-취급)) |
| <code>importJsonPreferences</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | (정적 함수) 그리드를 만들기 전에 화면 상태를 넣어 둠. 항상 localStorage 에 씀 ([예제](/datagridview/custom-views#예제-4-상태를-서버에-저장하고-복원하기)) |
| <code>importJsonPreferences</code> | [레이아웃 메서드 (grid.layout) › 화면 상태 저장 (preferences)](/datagridview/api/layout-methods#화면-상태-저장-preferences) | 화면 상태(너비, 순서, 표시, 고정 등)를 JSON 문자열로 내보내기 / 그 문자열을 그리드에 적용하기. <code>options</code> 는 내보낼 때 <code>{ onlyCustomViewsFlag }</code>, 적용할 때 <code>{ importOnlyCustomViews, importCurrentCustomViewId }</code> |
| <code>infiniteScrollProcessDone</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | <code>onInfiniteScroll</code> 처리가 끝났음을 알림. 호출하지 않으면 <code>fn</code> 이 다시 호출되지 않음 |
| <code>insertRowCallback</code> | [그리드 메서드 › 우클릭 메뉴, 셀 직접 그리기, 상태바](/datagridview/api/grid-methods#우클릭-메뉴-셀-직접-그리기-상태바) | 기본 우클릭 메뉴의 "행 삽입" 으로 빈 행이 추가된 직후에 호출됨. `grid.insertRowCallback = fn` 으로 바꿔 넣음 |
| <code>invalidateLayout</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 너비, 높이 계산을 다시 하고 그림 |
| <code>isCellActive</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 이 셀이 선택되어 있는지 / 활성 셀인지 |
| <code>isCellInEdition</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 이 셀이 지금 편집 중인지 |
| <code>isCellMatchingFind</code> | [컬럼 함수 › 그룹핑 / 찾기](/datagridview/api/column-functions#그룹핑-찾기) | 찾기(setFindStr)에서 셀이 일치하는지 직접 판단. 대소문자 구분을 끄면 찾을 문자열은 소문자로 옴 ([찾기](/datagridview/find-and-print#찾는-대상)) |
| <code>isCellSelected</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 이 셀이 선택되어 있는지 / 활성 셀인지 |
| <code>isColumnSelected</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 컬럼이 선택되어 있는지 (`columnSelection` 옵션 필요) |
| <code>isExpanded</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 이 행 펼치기 / 접기 / 하위까지 모두 펼치기 / 펼쳐져 있는지 |
| <code>isInitialized</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 그리드 초기화가 끝났는지 |
| <code>isReusableCellContentRegistered</code> | [그리드 메서드 › 우클릭 메뉴, 셀 직접 그리기, 상태바](/datagridview/api/grid-methods#우클릭-메뉴-셀-직접-그리기-상태바) | 그 id 가 등록되어 있는지 |
| <code>isRoot</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 최상위 행인지 / 깊이(최상위 = 0) |
| <code>isSelected</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 행 선택 / 선택 해제 / 선택되어 있는지 |

## K

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>keydown</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 편집 중이 아닐 때 그리드가 처리하는 키(방향키, Enter, Tab, Delete, 문자 키 등)는 keydown 이 오지 않으므로 keyup 으로 받음. 현재 셀은 grid.getActiveCellID() 로 확인 |
| <code>keyup</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 편집 중이 아닐 때 그리드가 처리하는 키(방향키, Enter, Tab, Delete, 문자 키 등)는 keydown 이 오지 않으므로 keyup 으로 받음. 현재 셀은 grid.getActiveCellID() 로 확인 |

## L

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>label</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeNodeModel({ ... }) — 행](/datagridview/api/data#new-treenodemodel-—-행) | 트리 컬럼(dataIndex 'tree') 값 |
| <code>label</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 라벨 텍스트 / 툴팁 / 라벨 표시 여부 |
| <code>layout</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 내부 확장용. 일반적으로 지정하지 않음 |
| <code>layoutDensity</code> | [layoutOptions › 행 높이](/datagridview/api/layout-options#행-높이) | 행 밀도. compact 는 행 기본 높이 26px, comfortable 은 40px |
| <code>layoutOptions</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 레이아웃 옵션. 생성할 때만 지정 가능 |
| <code>liveChange</code> | [이벤트 › 셀 편집기(Tweaker)에서 버블링되는 이벤트](/datagridview/api/events#셀-편집기-tweaker-에서-버블링되는-이벤트) | 데이터 반영은 컬럼 liveUpdateFlag:true 일 때만 |
| <code>liveUpdateFlag</code> | [컬럼 옵션 › 편집](/datagridview/api/column-options#편집) | true 면 편집을 끝내기 전에도 입력할 때마다 행 데이터에 반영. Esc 로 취소하면 이전 값으로 돌아감 |
| <code>loadCustomViews</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | 사용자 뷰 목록을 통째로 바꾸고 `current` 뷰를 적용. `current` 는 순번 또는 identifier. 뷰의 형식은 [뷰 하나의 키](/datagridview/custom-views#뷰-하나의-키). `layoutDensity` 가 있는 뷰를 넣으면 그 밀도가 원래 밀도가 되어 기본 뷰로 돌아가지 않음 ([주의](/datagridview/custom-views#주의)) |
| <code>lockUI</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 셀의 마우스 입력을 막음 / 다시 받음. 스크롤 영역에 `wux-ui-locked` 클래스(CSS `pointer-events: none`)를 추가 / 제거하는 방식이라 키보드 입력은 막지 않음. 그리드도 스크롤하는 동안 스스로 사용함 |

## M

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>mapGroupingKeys</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | 키를 한꺼번에 다른 키로 바꿈 |
| <code>massUpdateAllowedFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 일괄 수정 다이얼로그(<code>showModelMassUpdateDialog</code>)에 이 컬럼을 넣을지 |
| <code>maxAppliedFilterCount</code> | [하위 옵션 객체 › filterViewOptions](/datagridview/api/sub-options#filterviewoptions) | 사용자가 동시에 걸 수 있는 필터 수. 최대 개수가 되면 다른 컬럼의 "열 필터링" 메뉴가 비활성으로 바뀜. 2025 에서는 여기에 넣으면 적용되지 않으므로, 그리드를 만든 뒤 <code>grid.filterOptions = { maxAppliedFilterCount: 3 }</code> 처럼 넣음 |
| <code>maxDepth</code> | [하위 옵션 객체 › rowGroupingOptions](/datagridview/api/sub-options#rowgroupingoptions) | depth 가 함수일 때만 쓰임. 이 깊이까지만 탐색해 묶음 |
| <code>maxSortedColumnsCount</code> | [하위 옵션 객체 › sortOptions](/datagridview/api/sub-options#sortoptions) | 동시에 정렬할 수 있는 최대 컬럼 수. 넘는 컬럼은 정렬에서 빠짐 |
| <code>maxVisibleRowCount</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 그리드 높이를 행 N개와 헤더의 높이에 맞춰 자동 계산 (행이 적으면 그만큼만) |
| <code>minWidth</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 너비 (`setColumnWidth` 를 거침) |
| <code>minWidth</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 컬럼 최소 너비 (px) |
| <code>model</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 내부 확장용. 일반적으로 지정하지 않음 |
| <code>moveColumn</code> | [레이아웃 메서드 (grid.layout) › 컬럼 고정과 순서](/datagridview/api/layout-methods#컬럼-고정과-순서) | `column` 을 `targetColumn` 자리로 옮김. 옮겼으면 true. `columnOrderChange` 이벤트 발생 |

## N

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>nodeModel</code> | [컬럼 함수 › cellInfos 구조 (위 함수들의 인자)](/datagridview/api/column-functions#cellinfos-구조-위-함수들의-인자) | 행 데이터. 값은 <code>nodeModel.options.grid.키</code>, <code>nodeModel.options.label</code> 로 읽음 |
| <code>nodeModelClass</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 내부 확장용. 일반적으로 지정하지 않음 |
| <code>nodeModelClass</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeDocument({ ... }) — 그리드의 데이터 전체](/datagridview/api/data#new-treedocument-—-그리드의-데이터-전체) | <code>addRoot</code>, <code>addChild</code> 에 TreeNodeModel 대신 옵션 객체를 그대로 전달했을 때 행을 만들 클래스. 기본은 TreeNodeModel 이고, 이를 상속한 클래스를 넣음 |

## O

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>onCellRequest</code> | [컬럼 함수 › 모양](/datagridview/api/column-functions#모양) | 셀 DOM 을 직접 그림. 지정하면 기본 렌더링(defaultOnCellRequest) 대신 호출. 데이터 행의 셀에서만 호출 ([셀 직접 그리기](/datagridview/custom-cell)) |
| <code>onChange</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | onPreAdd, onPreRemove, onPreEmpty (변경 전) 도 있음 |
| <code>onContextualEvent</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 우클릭 메뉴 직접 구성. params.cellInfos = 우클릭한 셀, params.collectionView = 그리드 ([우클릭 메뉴](/datagridview/context-menu)) |
| <code>onCopy</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | Ctrl+C / Ctrl+X / Ctrl+V 때 그리드가 호출하는 함수. 그리드 인스턴스에 같은 이름의 함수를 넣으면 동작이 바뀜 (`grid.onCopy = function () { ... }`). 기본 동작은 `onCopyDefault()` / `onCutDefault()` / `onPasteDefault()` |
| <code>onCut</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | Ctrl+C / Ctrl+X / Ctrl+V 때 그리드가 호출하는 함수. 그리드 인스턴스에 같은 이름의 함수를 넣으면 동작이 바뀜 (`grid.onCopy = function () { ... }`). 기본 동작은 `onCopyDefault()` / `onCutDefault()` / `onPasteDefault()` |
| <code>onDelayedModelDataRequest</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 화면에 보이는 행 범위(<code>startNodeIndex</code>, <code>endNodeIndex</code>)를 알려 주는 콜백. 느린 컬럼 값을 보이는 행만 채울 때 ([보이는 행의 값만 나중에 채우기](/datagridview/server-side#예제-6-대안-보이는-행의-값만-나중에-채우기)) |
| <code>onEmpty</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | onPreAdd, onPreRemove, onPreEmpty (변경 전) 도 있음 |
| <code>onEndResizeOrOnReadyModelRequest</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | 그리드가 준비됐을 때와 크기가 바뀐 뒤 <code>fn({ RowMaxNumber, ColumnsMaxNumber, viewportDimensions, event })</code> 호출 / 처리가 끝났음을 알림 |
| <code>onInfiniteScroll</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | 스크롤이 아래 / 오른쪽 끝에 닿으면 <code>fn({ reachBottom, reachRight, isVeryCloseFromBottom, isVeryCloseFromRight })</code> 호출. <code>options</code> 는 <code>{ verticalTolerance: 10, horizontalTolerance: 10 }</code> (px) |
| <code>onlySelectedRows</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 선택된 행만. 선택된 행이 없으면 `getAsCSV` 가 `undefined` 를 반환함 |
| <code>onNodeLiveUpdate</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 입력할 때마다 호출. 인자는 (항목의 `TreeNodeModel`, 입력 중인 값). `{ module, func }` 로 넣으면 2025 는 호출되지 않고(`ReferenceError`), 2026 은 호출되지만 입력 중인 값을 받지 못함 |
| <code>onNodeModelUpdate</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | 편집이든 코드든 값이 바뀌면 여기서 모두 받음. attributes 는 바뀐 값만 담은 객체(<code>{ dataIndex: 새 값 }</code>) |
| <code>onNodeUpdate</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 값이 확정되면 호출 (입력란에서 Enter 나 포커스 이동, 콤보 선택). `updateNodeModel` 로 항목을 바꿀 때도 매번 호출. 함수로 넣으면 인자는 (항목의 `TreeNodeModel`, 바뀐 속성) |
| <code>onOutOfBoundSortRequest</code> | [하위 옵션 객체 › sortOptions](/datagridview/api/sub-options#sortoptions) | 사용자가 최대 개수를 넘겨 정렬하려고 할 때 호출. 코드에서 sortModel 을 바꿀 때는 호출되지 않음 |
| <code>onPaste</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | Ctrl+C / Ctrl+X / Ctrl+V 때 그리드가 호출하는 함수. 그리드 인스턴스에 같은 이름의 함수를 넣으면 동작이 바뀜 (`grid.onCopy = function () { ... }`). 기본 동작은 `onCopyDefault()` / `onCutDefault()` / `onPasteDefault()` |
| <code>onPostAdd</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | 선택 목록은 treeDocument.getSelectedNodes(). 기본 설정에서 셀을 클릭하면 행이 아니라 셀이 선택되므로 호출되지 않음. 예제: [우클릭 메뉴와 선택](/datagridview/context-menu#선택-변경-받기) |
| <code>onPostCollapse</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | - |
| <code>onPostExpand</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | - |
| <code>onPostRemove</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | 선택 목록은 treeDocument.getSelectedNodes(). 기본 설정에서 셀을 클릭하면 행이 아니라 셀이 선택되므로 호출되지 않음. 예제: [우클릭 메뉴와 선택](/datagridview/context-menu#선택-변경-받기) |
| <code>onPostUpdateView</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 화면 갱신이 끝날 때마다 / 다음 한 번만 `fn` 실행 |
| <code>onPostUpdateViewOnce</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 화면 갱신이 끝날 때마다 / 다음 한 번만 `fn` 실행 |
| <code>onPreCollapse</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | - |
| <code>onPreExpand</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 행을 펼치기 직전에 호출할 함수를 등록. 다시 등록하면 이전 함수를 대체 |
| <code>onPreExpand</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | 펼칠 때 하위 행을 불러오는 데 씀. 다시 등록하면 이전 콜백을 대체. 예제: [트리 구조](/datagridview/tree#펼칠-때-하위-행-불러오기) |
| <code>onReady</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 그리드가 준비되면 `fn` 실행. 이미 준비됐으면 바로 실행. inject 직후에 스크롤, 선택, 너비 맞춤을 할 때 사용 |
| <code>onUpdate</code> | [이벤트 › TreeDocument 이벤트 (행 선택, 값 변경)](/datagridview/api/events#treedocument-이벤트-행-선택-값-변경) | updateType 은 갱신 종류를 더한 값(추가 1, 삭제 2, 펼침 4, 정렬 8, 행 그룹 16, 선택 32, 마우스를 올린 행 64, 보이기/숨기기 256, 필터 512). 코드로 값만 바꾸면 0 이고, 사용자가 셀을 편집할 때는 호출되지 않으므로 값 변경은 <code>onNodeModelUpdate</code> 로 받음. 끌어서 행을 옮긴 뒤에도 호출되지만 이동을 뜻하는 값은 없음 ([순서가 바뀐 것을 알기](/datagridview/drag-and-drop#순서가-바뀐-것을-알기)) |
| <code>openPrintableViewWindow</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | 인쇄용 화면을 만들어 엶. 컬럼 옵션 `printableFlag: false` 인 컬럼은 제외. 인자로 `true` 를 주면 브라우저 인쇄 창까지 바로 엶 ([인쇄](/datagridview/find-and-print#인쇄)) |
| <code>overflowPriority</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | `category` 가 같은 항목끼리 모으고 묶음 사이에 구분선을 넣음. 공간이 부족하면 `priority` 가 작은 항목부터 드롭다운으로 옮김. `overflowPriority` 는 OOTB 앱에서 쓰지만 툴바가 읽지 않아 효과가 없음 |

## P

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>pageScrollValueTriggeringInfiniteScroll</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | <code>onInfiniteScroll</code> 콜백을 바닥에 닿기 전에 호출함. 0.5 면 스크롤할 수 있는 거리의 절반 지점 ([스크롤이 끝에 닿으면 행 더하기](/datagridview/server-side#예제-5-대안-스크롤이-끝에-닿으면-행-더하기)) |
| <code>paginationManager</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 행을 페이지로 나눠 표시. pageSize 기본 100, currentPage 기본 1, nodeDepth 기본 0 (-1 이면 모든 깊이의 행을 셈). 모듈 <code>DS/DataGridView/DataGridViewPaginationManager</code> ([페이지 나누기](/datagridview/find-and-print#페이지-나누기)) |
| <code>paste</code> | [이벤트 › 일반 DOM 이벤트 (그리드 영역)](/datagridview/api/events#일반-dom-이벤트-그리드-영역) | 그리드의 기본 복사/붙여넣기와 함께 할 일을 넣을 때 |
| <code>pinned</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 고정 (`setColumnPinned` 를 거침) |
| <code>pinned</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 좌/우 고정 |
| <code>placeholder</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 행이 없을 때 표시할 문구 |
| <code>placeholder</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 초기값, 콤보 목록, 플레이스홀더(입력란 안내 문구) |
| <code>position</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 왼쪽 / 가운데 / 오른쪽 |
| <code>possibleValues</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 초기값, 콤보 목록, 플레이스홀더(입력란 안내 문구) |
| <code>postEdit</code> | [이벤트 › 셀 편집기(Tweaker)에서 버블링되는 이벤트](/datagridview/api/events#셀-편집기-tweaker-에서-버블링되는-이벤트) | preEdit 와 짝. 값이 바뀌지 않았으면 발생하지 않음 |
| <code>preEdit</code> | [이벤트 › 셀 편집기(Tweaker)에서 버블링되는 이벤트](/datagridview/api/events#셀-편집기-tweaker-에서-버블링되는-이벤트) | 포커스만 들어갈 때는 발생하지 않고 값이 처음 바뀔 때 발생 |
| <code>preExpandDone</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 펼칠 때 하위 행을 불러오는 경우, 준비가 끝났다고 그리드에 알림. 호출해야 행이 펼쳐짐 |
| <code>preferencesToApply</code> | [layoutOptions › 그 밖](/datagridview/api/layout-options#그-밖) | 만들 때 한 번 적용할 화면 상태. `grid.layout.exportPreferencesInJson()` 결과와 같은 형식. 그리드 `identifier` 가 있어야 적용되고, 없으면 무시됨 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views#옵션)) |
| <code>prepareUpdate</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 여러 변경을 묶어 한 번에 화면 반영 |
| <code>prepareUpdateView</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 여러 번의 화면 갱신을 하나로 묶음. 짝을 맞춰 호출하며, 마지막 `pushUpdateView()` 때 한 번만 다시 그림 |
| <code>preselectedCellChange</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | 현재 셀: grid.getPreselectedCellID() |
| <code>printableFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 인쇄할 때 포함할지 (CSV 내보내기에는 적용되지 않음) |
| <code>priority</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | `category` 가 같은 항목끼리 모으고 묶음 사이에 구분선을 넣음. 공간이 부족하면 `priority` 가 작은 항목부터 드롭다운으로 옮김. `overflowPriority` 는 OOTB 앱에서 쓰지만 툴바가 읽지 않아 효과가 없음 |
| <code>processCellValueFromPaste</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | 붙여넣기(Ctrl+V)한 문자열 text 를 셀 값으로 바꿈. 반환한 값이 편집 가능한 셀에 들어감. 이 함수가 없으면 숫자 셀에도 문자열이 그대로 들어감 |
| <code>pushUpdate</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 여러 변경을 묶어 한 번에 화면 반영 |
| <code>pushUpdateView</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 여러 번의 화면 갱신을 하나로 묶음. 짝을 맞춰 호출하며, 마지막 `pushUpdateView()` 때 한 번만 다시 그림 |

## R

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>readOnly</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 표시 / 비활성화 / 읽기 전용 |
| <code>reapplyRowGrouping</code> | [그리드 메서드 › 정렬, 그룹 다시 적용](/datagridview/api/grid-methods#정렬-그룹-다시-적용) | 지금 그룹 설정으로 다시 묶음. 묶은 뒤 추가한 행은 자동으로 그룹에 들어가지 않으므로 이때 호출 ([행 그룹핑](/datagridview/row-grouping#예제-9-행을-추가한-뒤-다시-묶기)) |
| <code>reapplySortModel</code> | [그리드 메서드 › 정렬, 그룹 다시 적용](/datagridview/api/grid-methods#정렬-그룹-다시-적용) | 지금 `sortModel` 로 다시 정렬. 행을 추가하거나 값을 바꾼 뒤 순서를 다시 맞출 때 |
| <code>registerReusableCellContent</code> | [그리드 메서드 › 우클릭 메뉴, 셀 직접 그리기, 상태바](/datagridview/api/grid-methods#우클릭-메뉴-셀-직접-그리기-상태바) | 직접 그리는 셀의 내용 등록. 같은 id 로 다시 등록하면 대체 ([셀 직접 그리기](/datagridview/custom-cell)) |
| <code>remove</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 이 행 제거 (최상위 행에도 사용 가능) |
| <code>removeColumnOrGroup</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 컬럼 삭제. `key` 는 getColumnOrGroup 과 같음 |
| <code>removeEventListener</code> | [이벤트 › 등록 / 해제](/datagridview/api/events#등록-해제) | ※ 원래 fn 이 아니라 addEventListener 의 반환값으로 해제해야 함 |
| <code>removeModalLoader</code> | [그리드 메서드 › 로딩 표시](/datagridview/api/grid-methods#로딩-표시) | 로딩 표시 제거. `displayModalLoader` 에 준 것과 같은 문구를 전달해야 지워짐 |
| <code>removeRoot</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 최상위 행 추가 / 삭제 |
| <code>requestDelayedModelData</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | 그리드 옵션 <code>onDelayedModelDataRequest</code> 콜백을 지금 호출하게 함. <code>allRows: true</code> 면 범위가 전체 행 (전체 컬럼). <code>context</code> 를 생략하면 콜백의 <code>info.context</code> 는 <code>undefined</code> |
| <code>resetRowHeight</code> | [레이아웃 메서드 (grid.layout) › 높이](/datagridview/api/layout-methods#높이) | 행 하나만 다시 계산. 음수를 주면 헤더 행 |
| <code>resetRowHeights</code> | [레이아웃 메서드 (grid.layout) › 높이](/datagridview/api/layout-methods#높이) | 저장해 둔 행 높이를 모두 버리고 다시 계산. `getRowHeightFunction` 을 새로 넣거나 행 값을 바꿀 때는 자동으로 다시 계산되고, 그 함수가 참조하는 바깥 변수를 바꿨을 때만 직접 호출함 |
| <code>resetTreeDocument</code> | [그리드 메서드 › 행을 나눠 불러오기](/datagridview/api/grid-methods#행을-나눠-불러오기) | <code>dataSource</code> 그리드의 행과 선택을 비우고 처음부터 다시 불러옴. <code>treeDocument</code> 그리드에서는 아무 일도 하지 않음 |
| <code>resizableFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 헤더 경계를 끌어 너비 조절 가능 여부 |
| <code>reuseCellContent</code> | [그리드 메서드 › 우클릭 메뉴, 셀 직접 그리기, 상태바](/datagridview/api/grid-methods#우클릭-메뉴-셀-직접-그리기-상태바) | 등록한 내용 하나를 가져옴. 컬럼 `onCellRequest` 안에서 사용 |
| <code>rootMargin</code> | [하위 옵션 객체 › treeNodeCellOptions](/datagridview/api/sub-options#treenodecelloptions) | 최상위 행의 왼쪽 여백(px). 터치 모드면 touch, 아니면 mouse 값을 씀 |
| <code>rowDragEnabledFlag</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 행 헤더에 손잡이를 보이고 행을 끌 수 있게 함. 켜면 행 순서 바꾸기도 같이 켜짐 (막으려면 rowReorderEnabledFlag: false) |
| <code>rowGroupingEnabledFlag</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 사용자가 화면에서 행을 묶는 기능 허용. 코드로 호출하는 groupRows 는 막지 않음 ([행 그룹핑](/datagridview/row-grouping)) |
| <code>rowGroupingOptions</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 행을 묶는 방법. 이것만으로는 묶이지 않고 groupRows 를 호출해야 함 ([행 그룹핑](/datagridview/row-grouping)) |
| <code>rowID</code> | [그리드 메서드 › 먼저 알아 둘 것: cellID 와 rowID](/datagridview/api/grid-methods#먼저-알아-둘-것-cellid-와-rowid) | `cellInfos.rowID` |
| <code>rowID</code> | [컬럼 함수 › cellInfos 구조 (위 함수들의 인자)](/datagridview/api/column-functions#cellinfos-구조-위-함수들의-인자) | rowID -1 = 컬럼 헤더 행, columnID -1 = 행 헤더(번호) 셀 |
| <code>rowMaxHeight</code> | [layoutOptions › 행 높이](/datagridview/api/layout-options#행-높이) | 행 최대 높이(px). 내용에 맞춘 자동 높이와 `getRowHeightFunction` 이 반환한 높이에 모두 적용됨 |
| <code>rowReorderEnabledFlag</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 끌어 온 행을 그리드가 옮겨 주는 기본 동작 허용. rowDragEnabledFlag 도 true 여야 동작 ([끌어 놓기](/datagridview/drag-and-drop#옵션-네-개와-끌-때-잡는-곳)) |
| <code>rowSelection</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 행 선택 방식 |
| <code>rowsHeader</code> | [layoutOptions › 헤더 (컬럼 헤더, 행 헤더)](/datagridview/api/layout-options#헤더-컬럼-헤더-행-헤더) | 행 헤더(번호, 체크박스 영역) 표시 |
| <code>rowSpacing</code> | [layoutOptions › 행 높이](/datagridview/api/layout-options#행-높이) | 행과 행 사이 간격(px) |

## S

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>saveColumnSortModelInPreferences</code> | [레이아웃 메서드 (grid.layout) › 화면 상태 저장 (preferences)](/datagridview/api/layout-methods#화면-상태-저장-preferences) | 지금 정렬 상태를 화면 상태에 저장 |
| <code>scrollToCellAt</code> | [그리드 메서드 › 스크롤과 강조](/datagridview/api/grid-methods#스크롤과-강조) | 셀이 왼쪽 위에 오도록 스크롤 |
| <code>scrollToCellAt</code> | [그리드 메서드 › 스크롤과 강조](/datagridview/api/grid-methods#스크롤과-강조) | 셀이 왼쪽 위에 오도록 스크롤 |
| <code>select</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 행 선택 / 선택 해제 / 선택되어 있는지 |
| <code>selectableFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 컬럼 전체를 선택할 수 있는지 (그리드 옵션 <code>columnSelection</code> 을 쓸 때). false 면 컬럼 헤더에 선택 체크박스가 나오지 않음. 셀은 그대로 선택되므로, 셀 선택을 막으려면 컬럼 함수 <code>getCellSelectableState</code> 를 사용 |
| <code>selectAll</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 전체 선택. `rowSelection` 이 `'multiple'` 이면 모든 행을, 아니고 `cellSelection` 이 `'multiple'` 이면 모든 셀을 선택. `true` 를 주면 펼쳐져 보이는 행만. <code>dataSource</code> 그리드에서는 불러온 행만 선택 |
| <code>selectAllVisibleNodes</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | `selectAll(true)` 와 같음 |
| <code>selectCell</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 셀 선택. 두 번째 인자로 `true` 를 주면 기존 선택 유지. `cellSelection` 이 `'none'` 이면 그 셀의 행을 선택하고, `rowSelection` 도 `'none'` 이면 활성 셀로만 만듦 |
| <code>selectColumn</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 컬럼 선택 (`columnSelection` 옵션 필요) |
| <code>selectColumnOrGroup</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 컬럼 그룹의 하위 컬럼을 한 번에 선택 / 해제. 인자는 컬럼 정의 객체 |
| <code>selectionBehavior</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 선택 동작 세부 설정 |
| <code>selectionStyle</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 선택 표시 방식. lightSelectionEdging 이면 배경을 칠하지 않고, 선택한 셀은 테두리로, 선택한 행은 왼쪽의 파란 막대로 표시 |
| <code>selectNextCellOnEnterFlag</code> | [그리드 옵션 › 편집 / 키보드](/datagridview/api/grid-options#편집-키보드) | Enter 로 편집 완료 후 아래 셀 선택 |
| <code>selectNodeModel</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 행 선택. `add: true` 면 기존 선택 유지 (multiple). `range: true` 면 활성 셀 행부터 node 까지 범위 선택 |
| <code>selectNodeModelOnCellSelection</code> | [하위 옵션 객체 › selectionBehavior](/datagridview/api/sub-options#selectionbehavior) | 셀 선택이 꺼져 있을 때(cellSelection: 'none') 셀 클릭으로 행을 선택할지 여부. 기본값(cellSelection: 'multiple')에서는 셀만 선택됨 |
| <code>selectOnContextualEvent</code> | [하위 옵션 객체 › selectionBehavior](/datagridview/api/sub-options#selectionbehavior) | 우클릭 시 선택 여부. 기본값(cellSelection: 'multiple')에서는 셀만 선택되고, cellSelection: 'none' 일 때 행이 선택됨 |
| <code>selectOnPointerUp</code> | [하위 옵션 객체 › selectionBehavior](/datagridview/api/sub-options#selectionbehavior) | 마우스 버튼을 누를 때가 아니라 뗄 때 선택 |
| <code>semantics</code> | [컬럼 옵션 › 기본](/datagridview/api/column-options#기본) | 편집기 세부 옵션 (콤보 목록, 최소/최대값 등) |
| <code>setActiveCell</code> | [그리드 메서드 › 활성 셀 (포커스)](/datagridview/api/grid-methods#활성-셀-포커스) | 활성 셀 바꾸기. `scroll` 이 `false` 가 아니면 셀이 보이도록 스크롤. 반환값은 스크롤했는지 여부(이미 보이면 `false`). `activeCellChange` 이벤트 발생 |
| <code>setBadges</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 아이콘, 배지 읽기 / 바꾸기 |
| <code>setCellInEdition</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 셀을 편집 상태로 전환 (활성 셀로 만들고 편집기를 엶). 편집할 수 없는 셀이면 `false` |
| <code>setCellValue</code> | [컬럼 함수 › 값 (표시 / 저장 / 정렬)](/datagridview/api/column-functions#값-표시-저장-정렬) | 편집 결과 저장 방법을 직접 지정. cellInfos.cellModel = 바뀌기 전 값 |
| <code>setColumnAutoRowHeightFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 내용에 맞춘 행 높이 자동 켜기 / 끄기 ([행 높이](/datagridview/row-height)) |
| <code>setColumnGroupExpandedFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 그룹](/datagridview/api/layout-methods#컬럼-그룹) | 컬럼 그룹 접기 / 펼치기. `columnGroupExpandedState` 이벤트 발생 |
| <code>setColumnOrGroupPinned</code> | [레이아웃 메서드 (grid.layout) › 컬럼 그룹](/datagridview/api/layout-methods#컬럼-그룹) | 그룹 전체의 고정 위치 바꾸기. 바꿨으면 1, 이미 그 위치면 0, 그리드에 없는 객체면 -1. 고정 위치를 바꾸면 그룹 객체가 새로 만들어지므로, `columnDef` 는 호출할 때마다 `getColumnOrGroup(key)` 로 다시 가져옴 |
| <code>setColumnOrGroupProperties</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 컬럼(또는 그룹)의 여러 설정을 한 번에 바꾸고 그 컬럼만 다시 그림 |
| <code>setColumnPinned</code> | [레이아웃 메서드 (grid.layout) › 컬럼 고정과 순서](/datagridview/api/layout-methods#컬럼-고정과-순서) | 고정 위치 바꾸기. `pinned` 는 `'left'`, `'right'`, `'unpinned'` |
| <code>setColumnsWidth</code> | [레이아웃 메서드 (grid.layout) › 컬럼 너비](/datagridview/api/layout-methods#컬럼-너비) | 여러 컬럼 너비를 한 번에 바꾸기. `columnWidthChange` 이벤트는 한 번만 발생하고, 바뀐 컬럼은 `event.options.columnIDs` 에 들어 있음 |
| <code>setColumnTypeRepresentation</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 셀 타입 바꾸기 |
| <code>setColumnVisibleFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 보이기와 숨기기](/datagridview/api/layout-methods#컬럼-보이기와-숨기기) | 컬럼 표시 / 숨김. `columnVisibleStateChange` 이벤트 발생. `alwaysVisibleFlag: true` 인 컬럼은 숨길 수 없음 |
| <code>setColumnWidth</code> | [레이아웃 메서드 (grid.layout) › 컬럼 너비](/datagridview/api/layout-methods#컬럼-너비) | 너비 바꾸기. `width` 는 숫자(px) 또는 `'auto'`. `minWidth` 보다 작게 주면 `minWidth` 너비로 표시됨. `columnWidthChange` 이벤트 발생 |
| <code>setFilterModel</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeDocument](/datagridview/api/data#treedocument) | 컬럼 필터 지정 ([필터](/datagridview/api/filter)) |
| <code>setFindStr</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 찾기 실행 / 닫기 ([찾기](/datagridview/find-and-print#찾기)) |
| <code>setIcons</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 아이콘, 배지 읽기 / 바꾸기 |
| <code>setLabel</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 트리 컬럼 값 읽기 / 바꾸기 |
| <code>setModelAt</code> | [그리드 메서드 › 셀 정보와 값](/datagridview/api/grid-methods#셀-정보와-값) | 셀 값 바꾸기. 컬럼 `setCellValue` 가 있으면 그것을 거침 |
| <code>setPreselectedCell</code> | [그리드 메서드 › 활성 셀 (포커스)](/datagridview/api/grid-methods#활성-셀-포커스) | 마우스를 올린 것처럼 셀을 강조. `preselectedCellChange` 이벤트 발생. 터치 모드에서는 동작하지 않음 |
| <code>setScrollerPosition</code> | [그리드 메서드 › 스크롤과 강조](/datagridview/api/grid-methods#스크롤과-강조) | 스크롤 위치 읽기 / 쓰기 (화면 복원용) |
| <code>setToolbar</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 툴바 만들기 / 읽기. [툴바](/datagridview/toolbar) 참고 |
| <code>setUseClipboardFlag</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 기본 true. `false` 로 하면 Ctrl+C / Ctrl+X / Ctrl+V 때 그리드가 셀 값을 시스템 클립보드로 복사 / 붙여넣기 하지 않음 (앱이 복사 동작을 직접 처리할 때) |
| <code>shouldAcceptDrag</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeDocument({ ... }) — 그리드의 데이터 전체](/datagridview/api/data#new-treedocument-—-그리드의-데이터-전체) | false 면 그 행은 끌리지 않음. 기본은 항상 true ([예제](/datagridview/drag-and-drop#예제-7-특정-행은-못-끌게-하기)) |
| <code>shouldAcceptDrop</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeDocument({ ... }) — 그리드의 데이터 전체](/datagridview/api/data#new-treedocument-—-그리드의-데이터-전체) | 끌어 온 행을 그 자리에 놓아도 되는지. info = { dropNode, dropPosition, parentTreeNodeModel, draggedNodes, draggedTreeNodeModel }. 기본은 항상 true ([놓아도 되는 자리 정하기](/datagridview/drag-and-drop#놓아도-되는-자리-정하기-shouldacceptdrop)) |
| <code>shouldCellAllowUnsafeHTMLContentAt</code> | [컬럼 함수 › 모양](/datagridview/api/column-functions#모양) | 셀 단위로 HTML 렌더링 허용 (allowUnsafeHTMLContent 의 셀 버전) |
| <code>shouldNodeBeRepresented</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | false 를 반환하는 행은 그리드에 표시하지 않음 |
| <code>show</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 행 보이기 / 숨기기 |
| <code>showAlternateBackgroundFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 줄무늬 배경 |
| <code>showBackgroundFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 그리드 배경 |
| <code>showColumnBorderFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 컬럼 세로 구분선 |
| <code>showConfirmationDialog</code> | [하위 옵션 객체 › deleteOptions](/datagridview/api/sub-options#deleteoptions) | 삭제하기 전에 확인 다이얼로그 표시. deleteSelectionOnKeyPress 가 true 일 때만 쓰임 |
| <code>showContextualMenuColumnFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 오른쪽 끝에 메뉴 버튼 컬럼 추가. 버튼을 누르면 onContextualEvent 가 호출됨 |
| <code>showCustomViewsDialog</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | 사용자 뷰 다이얼로그 열기. 헤더 우클릭 기본 메뉴의 "테이블 보기 구성..." 과 같음 |
| <code>showEditableFeedbackFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 편집 가능한 셀을 선택하거나 그 위에 마우스를 올리면 셀 왼쪽 위에 파란 삼각형을 표시 |
| <code>showIconsFlag</code> | [하위 옵션 객체 › treeNodeCellOptions](/datagridview/api/sub-options#treenodecelloptions) | 트리 셀 아이콘 표시 |
| <code>showMatchingCellBackgroundFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 찾기(find) 결과 셀 배경 강조 |
| <code>showMixedStateOnParents</code> | [하위 옵션 객체 › selectionBehavior](/datagridview/api/sub-options#selectionbehavior) | 트리에서 하위 행이 하나라도 선택되면 상위 행의 체크박스를 중간 상태로 표시. 상위 행 자체는 선택되지 않음 |
| <code>showModelChangesFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 편집한 셀에 새 값과 함께 원래 값을 취소선으로 표시. 컬럼 함수 <code>setCellValue</code> 가 있는 컬럼만 해당 ([저장 후 화면 반영](/datagridview/save-and-reflect)) |
| <code>showModelMassUpdateDialog</code> | [그리드 메서드 › 사용자 뷰, 일괄 수정, 인쇄](/datagridview/api/grid-methods#사용자-뷰-일괄-수정-인쇄) | 여러 행 일괄 수정 다이얼로그 열기. `editableFlag` 와 `massUpdateAllowedFlag` 가 모두 true 인 컬럼이 대상 ([일괄 수정](/datagridview/find-and-print#일괄-수정)) |
| <code>showNodeKPIColorFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 행 헤더 왼쪽에 행의 색(TreeNodeModel 의 <code>color</code> 옵션)을 세로 막대로 표시. 셀에 색 막대를 표시하는 컬럼 함수 getCellKPIColor 와는 관계없음 |
| <code>showOutlineFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 그리드 외곽선 |
| <code>showRequiredFeedbackFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 필수 값 셀의 왼쪽 위에 빨간 삼각형을 표시. 필수인지는 그리드 함수 <code>getCellRequiredState(cellID)</code> 가 정하는데, 기본 함수는 항상 false 를 반환하므로 <code>grid.getCellRequiredState = fn</code> 으로 바꿔 넣어야 표시됨 |
| <code>showRowBorderFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 행 가로 구분선 |
| <code>showRowHeaderBackgroundFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 행 헤더(번호 영역) 배경 |
| <code>showRowIndexFlag</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 행 번호 |
| <code>showScrollbarsOnHover</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 마우스를 올렸을 때만 스크롤바 표시 |
| <code>showSelectionCheckBoxesFlag</code> | [그리드 옵션 › 선택](/datagridview/api/grid-options#선택) | 행 헤더, 컬럼 헤더, 모서리 셀(전체 선택)의 선택 체크박스. 'OnOver' = 행 헤더와 컬럼 헤더는 마우스를 올렸을 때만 표시, true = 항상 표시, false = 모두 숨김 |
| <code>showTextFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 헤더 텍스트, 아이콘 (2025 에서 `showTextFlag` 는 `text` 나 `icon` 과 같이 넣을 때만 반영) |
| <code>showTextFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 헤더 텍스트 표시 (icon 이 있을 때 false 면 헤더에 아이콘만 표시) |
| <code>sizeAllColumnsToFit</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 모든 컬럼 너비를 내용에 맞춤 (화면에 보이는 행 기준). `options` 는 아래 sizeColumnsToFit 과 같음 |
| <code>sizeColumnOrGroupToFit</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 컬럼 그룹 헤더 셀(`rowID` -2 등) 기준으로 하위 컬럼을 모두 내용에 맞춤 |
| <code>sizeColumnsToFit</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 여러 컬럼 너비를 내용에 맞춤. `columns` 는 dataIndex, 컬럼 번호, 컬럼 정의 객체의 배열. `options` 는 `{ computeAllRows, minMax, computeColumnHeader, isUserInteraction }`. 기본은 화면에 보이는 행만 재고, `computeAllRows: true` 면 모든 행, `minMax: { minRowID, maxRowID }` 면 그 범위의 행을 잼. `computeColumnHeader: true` 면 헤더 텍스트 길이도 계산에 넣음 |
| <code>sizeColumnToFit</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 내용 길이에 맞게 컬럼 너비 조정. 계산된 너비 반환 |
| <code>sortableFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 정렬 가능 |
| <code>sortModel</code> | [그리드 옵션 › 정렬 / 필터 / 찾기](/datagridview/api/grid-options#정렬-필터-찾기) | 정렬 상태. 배열 순서 = 우선순위. [] = 정렬 해제 |
| <code>sortModelChange</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | 현재 정렬: grid.sortModel |
| <code>sortOptions</code> | [그리드 옵션 › 정렬 / 필터 / 찾기](/datagridview/api/grid-options#정렬-필터-찾기) | 다중 정렬 제한 |
| <code>splittableFlag</code> | [컬럼 옵션 › 컬럼 그룹 (2단 헤더)](/datagridview/api/column-options#컬럼-그룹-2단-헤더) | 그룹에 넣음. false 면 헤더를 끌어 컬럼 순서를 바꿀 때 그룹 밖의 컬럼이 그룹 사이로 끼어들거나 하위 컬럼이 그룹 밖으로 나갈 수 없음 |
| <code>subscribeOnceToAllCellsRendered</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 다음 렌더링이 끝나면 한 번만 `fn` 실행 |
| <code>syncClientModelOnDemand</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | <code>dataSource.pushUpdatesNotifications</code> 로 받은 변경을 바로 반영하지 않고 모아 둠. <code>grid.executePendingNotifications()</code> 를 호출할 때 반영 ([서버가 먼저 알려 주는 변경](/datagridview/server-side#서버가-먼저-알려-주는-변경)) |

## T

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>text</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 헤더 텍스트, 아이콘 (2025 에서 `showTextFlag` 는 `text` 나 `icon` 과 같이 넣을 때만 반영) |
| <code>text</code> | [컬럼 옵션 › 기본](/datagridview/api/column-options#기본) | 헤더 텍스트 |
| <code>toggle</code> | [하위 옵션 객체 › selectionBehavior](/datagridview/api/sub-options#selectionbehavior) | 클릭할 때마다 선택과 해제를 번갈아 함 (Ctrl 없이 여러 개 선택) |
| <code>tooltip</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 라벨 텍스트 / 툴팁 / 라벨 표시 여부 |
| <code>tooltipInfos</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 그리드 전체에 지정하는 툴팁 (셀마다 다른 툴팁은 getCellTooltip) |
| <code>touchMode</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 터치하기 쉽게 크게 표시 (행 높이 40px 등). 비우면 페이지의 터치 모드를 따름 |
| <code>treeDocument</code> | [그리드 메서드 › 데이터 (TreeDocument, 행)](/datagridview/api/grid-methods#데이터-treedocument-행) | 위와 같은 객체. 대입하면 데이터 교체: `grid.treeDocument = newDoc` |
| <code>treeDocument</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | 표시할 데이터. 행 = TreeNodeModel |
| <code>treeNodeCellOptions</code> | [그리드 옵션 › 표시](/datagridview/api/grid-options#표시) | 트리 컬럼(dataIndex tree) 표시 방식 |
| <code>typeRepresentation</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 셀 타입, 행 높이 자동 |
| <code>typeRepresentation</code> | [컬럼 옵션 › 기본](/datagridview/api/column-options#기본) | 셀 모양/편집기 종류 |
| <code>typeRepresentation</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 항목 종류 |
| <code>typeRepresentations</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 툴바에서 쓸 사용자 enum / 타입 등록 |

## U

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>uncommittedChange</code> | [이벤트 › 셀 편집기(Tweaker)에서 버블링되는 이벤트](/datagridview/api/events#셀-편집기-tweaker-에서-버블링되는-이벤트) | - |
| <code>unlockUI</code> | [그리드 메서드 › 툴바, 그룹, 내보내기](/datagridview/api/grid-methods#툴바-그룹-내보내기) | 셀의 마우스 입력을 막음 / 다시 받음. 스크롤 영역에 `wux-ui-locked` 클래스(CSS `pointer-events: none`)를 추가 / 제거하는 방식이라 키보드 입력은 막지 않음. 그리드도 스크롤하는 동안 스스로 사용함 |
| <code>unselect</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 행 선택 / 선택 해제 / 선택되어 있는지 |
| <code>unselectAll</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 행, 셀, 컬럼 선택 모두 해제 |
| <code>unselectAllOnEmptyArea</code> | [하위 옵션 객체 › selectionBehavior](/datagridview/api/sub-options#selectionbehavior) | 빈 영역 클릭 시 선택 해제 |
| <code>unselectAllOnEscapeKey</code> | [하위 옵션 객체 › selectionBehavior](/datagridview/api/sub-options#selectionbehavior) | Esc 로 선택 해제 |
| <code>unselectColumn</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 컬럼 선택 (`columnSelection` 옵션 필요) |
| <code>unselectColumnOrGroup</code> | [그리드 메서드 › 컬럼](/datagridview/api/grid-methods#컬럼) | 컬럼 그룹의 하위 컬럼을 한 번에 선택 / 해제. 인자는 컬럼 정의 객체 |
| <code>unselectNodeModel</code> | [그리드 메서드 › 선택](/datagridview/api/grid-methods#선택) | 행 선택 해제 (`node.unselect()` 와 같음) |
| <code>unsubscribe</code> | [그리드 메서드 › 준비 시점과 크기](/datagridview/api/grid-methods#준비-시점과-크기) | 위 함수들이 반환한 구독 토큰으로 해제 |
| <code>updateCellView</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 셀 하나만 다시 그림 |
| <code>updateColumnView</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 컬럼 하나의 보이는 셀만 다시 그림 (`updateRenderedColumn` 과 같음) |
| <code>updateOptions</code> | [데이터 (TreeDocument / TreeNodeModel) › TreeNodeModel](/datagridview/api/data#treenodemodel) | 셀 값 바꾸기 (화면 자동 반영) |
| <code>updateRowView</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 행 하나만 다시 그림 (`updateRenderedRow` 와 같음) |
| <code>updateView</code> | [그리드 메서드 › 화면 갱신](/datagridview/api/grid-methods#화면-갱신) | 보이는 영역을 다시 그림. 옵션을 빼면 셀 내용은 다시 읽지 않음 |
| <code>useAsyncPreExpand</code> | [그리드 옵션 › 끌어 놓기 / 그룹](/datagridview/api/grid-options#끌어-놓기-그룹) | 행을 펼칠 때 <code>node.preExpandDone()</code> 이 호출될 때까지 기다림. 지정하면 연결된 TreeDocument 의 useAsyncPreExpand 옵션에 반영됨 (TreeDocument 생성 시 직접 지정 가능, [트리 구조](/datagridview/tree#펼칠-때-하위-행-불러오기)) |
| <code>useAsyncPreExpand</code> | [데이터 (TreeDocument / TreeNodeModel) › new TreeDocument({ ... }) — 그리드의 데이터 전체](/datagridview/api/data#new-treedocument-—-그리드의-데이터-전체) | 펼칠 때 <code>node.preExpandDone()</code> 이 호출될 때까지 기다림. 하위 행 지연 로딩용 ([트리 구조](/datagridview/tree#펼칠-때-하위-행-불러오기)) |
| <code>useLastColumnWidthAutoFlag</code> | [layoutOptions › 컬럼 너비](/datagridview/api/layout-options#컬럼-너비) | 마지막 컬럼이 남은 너비를 채움 |
| <code>userPreferencesChange</code> | [이벤트 › 그리드가 발생시키는 이벤트](/datagridview/api/events#그리드가-발생시키는-이벤트) | event.options 는 빈 객체. 조작 한 번에 여러 번 발생하기도 하므로(예: 컬럼 하나를 끌어 옮기면 6번) 모아서 처리. 바뀐 내용은 grid.layout.exportPreferencesInJson() 으로 읽음 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views#이벤트와-콜백)) |
| <code>useWidgetPreferencesFlag</code> | [그리드 옵션 › 정렬 / 필터 / 찾기](/datagridview/api/grid-options#정렬-필터-찾기) | 화면 상태를 저장하는 곳. false = 브라우저 localStorage, true = 위젯 설정. 저장 자체는 `identifier` 가 있어야 동작 ([저장 위치](/datagridview/custom-views#저장-위치)) |
| <code>useWrappedView</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 셀 텍스트를 줄바꿈해서 그림. <code>setColumnWrap</code> 을 호출하면 이 값이 바뀌고, 처음부터 true 로 줄 수도 있음. 행을 키우려면 <code>autoRowHeightFlag</code> 도 같이 줘야 함 (없으면 아래 행과 겹침) |

## V

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>value</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 초기값, 콤보 목록, 플레이스홀더(입력란 안내 문구) |
| <code>value</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 버튼 타입에서는 초기값이 아니라 클릭 시 호출하는 함수. 인자 e.context 는 action 과 같음 |
| <code>virtuallyLoadAllModelItems</code> | [그리드 옵션 › 데이터](/datagridview/api/grid-options#데이터) | <code>dataSource</code> 와 같이 쓸 때, 스크롤 막대를 처음부터 전체 길이로 설정하고 보이는 위치의 행만 불러옴. <code>treeDocument</code> 그리드에서는 상태바 행 수 계산만 바뀜 ([불러오는 방식 두 가지](/datagridview/server-side#불러오는-방식-두-가지)) |
| <code>visibleFlag</code> | [그리드 옵션 › 공통 (Controls/Abstract, CollectionView)](/datagridview/api/grid-options#공통-controls-abstract-collectionview) | 표시 여부 |
| <code>visibleFlag</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 표시 (`setColumnVisibleFlag` 를 거침) |
| <code>visibleFlag</code> | [컬럼 옵션 › 표시 여부와 기능 켜고 끄기](/datagridview/api/column-options#표시-여부와-기능-켜고-끄기) | 컬럼 표시 여부 |
| <code>visibleFlag</code> | [툴바 (setToolbar)](/datagridview/api/toolbar) | 표시 / 비활성화 / 읽기 전용 |

## W

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>width</code> | [레이아웃 메서드 (grid.layout) › 컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) | 너비 (`setColumnWidth` 를 거침) |
| <code>width</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 컬럼 너비 |
| <code>wrappableFlag</code> | [컬럼 옵션 › 크기 / 위치](/datagridview/api/column-options#크기-위치) | 줄바꿈 허용. 켜고 끄기는 <code>layout.setColumnWrap(컬럼, 'wrap' &#124; 'no-wrap')</code>, 상태는 <code>getColumnWrap</code> ([행 높이](/datagridview/row-height)). 이름이 비슷한 <code>allowWrapFlag</code> 는 넣어도 효과가 없음 |
