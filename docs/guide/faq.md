# 자주 틀리는 점 (트러블슈팅)

각 페이지의 주의 상자에 흩어져 있는 "자주 틀리는 점"을 **증상별**로 모았습니다. 증상을 찾고, 자세한 내용은 오른쪽 링크의 원래 절에서 봅니다.

::: tip
ENOVIA 코드는 잘못 넣은 키나 이름을 **오류 없이 무시**하는 경우가 많습니다. 콘솔이 조용한데 동작하지 않으면 먼저 [설정이 무시될 때](#설정이-오류-없이-무시될-때)를 봅니다.
:::

"원인과 해결" 열에는 원인을 먼저, 해결 방법을 그다음에 적었습니다.

## 화면에 아무것도 나오지 않을 때

| 증상 | 원인과 해결 | 자세히 |
| --- | --- | --- |
| 그리드가 보이지 않음 | 그리드 높이 기본값이 `'inherit'` 라 부모 높이를 씀. 부모에 높이를 주거나 `maxVisibleRowCount` 사용 | [기본 그리드](/datagridview/getting-started#_1-화면-준비) |
| 그리드가 페이지 전체를 덮어 제목, 버튼이 가려짐 | 높이 기본값일 때 그리드는 `position: absolute` 로 놓임. 컨테이너 요소에 `position: relative` 를 줌 | [기본 그리드](/datagridview/getting-started#_1-화면-준비) |
| 다이얼로그 안 그리드가 안 보임 (높이 0) | Dialog 에 `height` 를 주지 않으면 창 높이를 내용에 맞추고, 그리드는 부모 높이를 따르므로 높이가 0 이 됨. Dialog 에 `height` 를 주고, 내용 요소에 `position: relative; height: 100%` 를 줌 | [다이얼로그 안에 DataGridView](/controls/dialog#다이얼로그-안에-datagridview-넣기) |
| `require` 콜백이 아예 호출되지 않음 | `css!` 로 불러온 CSS 가 404 면 그 `require` 전체가 실패. 네트워크 탭에서 `.css` 요청 확인 | [css!](/amd/plugins#css) |
| 불러온 모듈 값이 `undefined` | 파일 안 `define` 이름이 틀려도 오류 없이 `undefined` 가 들어옴 | [define / require](/amd/#define-require-쓰는-법) |
| 처음 열 때 AMD timeout | `waitSeconds` 제한은 아직 끝나지 않은 모든 모듈 요청에 함께 적용됨. `dsRequireWaitSeconds` 를 늘려 확인 | [오류 메시지](/amd/#오류-메시지) |
| `widget is not defined` | 전역 `widget` 은 AMD 모듈 실행 시점에 생김. `require([...], function () { widget... })` 안에서 사용 | [위젯 HTML 구조](/widget/#위젯-html-구조) |
| 알림(`addNotif`)이 화면에 안 나옴 | 앱 시작 때 `ViewOnScreen.setNotificationManager(UXMessages)` 를 한 번 호출해야 함 | [알림 메시지](/controls/notifications#기본-사용) |
| 로딩 표시(ModalLoader)가 사라지지 않음 | `removeModalLoader` 에는 `displayModalLoader` 에 준 것과 **같은 문자열**을 전달해야 지워짐 | [Loader, ModalLoader](/controls/webux-controls#loader-modalloader) |
| `The given container is not positionned...` 예외 | 로딩 표시를 붙일 요소의 `position` 이 `static` 인 것이 원인. `position: relative` 를 줌 | [Loader, ModalLoader](/controls/webux-controls#loader-modalloader) |
| 아이콘이 표시되지 않음 | 아이콘 이름이 글꼴마다 다름 (`floppy` 는 3DS 글꼴, FontAwesome 은 `floppy-o`) | [아이콘](/controls/webux-controls#아이콘) |
| 단독 실행에서 3DSearch 가 안 열림 | 받는 쪽(상단 3DSearch)이 3DDashboard 최상위 창에 있음. 대시보드 위젯에서만 동작 | [3DSearch 동작 방식](/widget/search#동작-방식) |
| 태그 창에 위젯 태그가 하나도 안 보임 | `object` 에 숫자나 빈 값이 섞이면 개수 계산에서 오류가 나 그 호출의 태그가 모두 빠짐. `String(n)` 으로 넣고 `sixw` 는 `ds6w:what/...` 처럼 6W 루트로 시작 | [6W 태그 연동](/widget/tagger#주의) |
| 위젯을 닫은 뒤에도 상단 바에 그 위젯의 항목이 남음 | 항목 함수(onExecute)는 위젯 안에서 실행되므로 남아도 동작하지 않음. 위젯을 끝낼 때 `die()` 로 지워야 함. 대시보드가 대신 지우는지는 확인하지 못함 <Badge type="danger" text="검증 필요" /> | [대시보드 상단 바](/widget/top-bar#주의) |
| 속성 패널에 ID 카드만 보이고 탭 내용이 안 보임 | 컨테이너 요소에 높이가 없음. 패널은 `height: 100%` 와 absolute 로 그림 | [패널 만들기](/controls/properties-panel#패널-만들기) |
| 속성 패널에 편집 버튼과 저장이 안 나옴 | `readOnly` 를 안 주면 읽기 전용. `readOnly: false` 를 줌 | [생성 옵션](/controls/properties-panel#생성-옵션) |
| 속성만 보이는 패널에서 저장 성공 / 오류 메시지가 안 보임 | `ALL` 이 아니면 메시지를 붙일 곳이 없음. `events.onNotification` 에서 직접 표시해야 함 | [typeOfDisplay](/controls/properties-panel#보이는-모양-typeofdisplay) |
| 작은 성숙도 표시(ChangeMaturityWidget)에 스타일이 적용되지 않음 | 이 모듈은 자기 CSS 를 불러오지 않음. `css!DS/ChangeMaturityWidget/ChangeMaturityWidget` 을 같이 불러와야 함 | [성숙도 변경, 개정](/rest-api/lifecycle#작은-성숙도-표시-changematuritywidget) |
| `DSpointer...` 이벤트가 오지 않음, 글꼴 아이콘이 안 보임 | `DS/Core/Core` 를 불러오지 않아 PointerEvents 가 초기화되지 않고 wux.css 도 없음. 의존성에 추가 | [공통 유틸리티](/amd/utilities#불러오기) |
| ENOXTriptych 패널이 300px 로 보이고 가운데 영역이 오른쪽 패널 밑으로 들어감 | `container` 없이 만들면 너비 0 에서 계산하고, inject 뒤에 다시 계산하지 않음. `container` 에 화면에 이미 붙은 요소를 주거나, 붙인 뒤 `triptych-set-size` 를 보냄 | [Triptych 주의](/controls/enox-components#triptych-주의) |
| ENOXIDCard 썸네일이 보이지 않음 | 너비가 868px 보다 좁거나, 화면에 붙기 전에 render 한 것이 원인. 화면에 붙은 요소에 `render().inject()` 한 뒤 `attachResizeSensor()` 를 호출 | [객체 헤더](/controls/enox-components#객체-헤더-enoxidcard) |
| 떠 있는 패널을 최대화하자 화면 밖으로 나가 닫기 버튼이 안 보임 | `limitParent` 가 기본값(false)이면 위치를 그대로 둔 채 키움. `limitParent: true` 를 줌 | [떠 있는 패널](/controls/enox-components#떠-있는-패널-enofloatingpanel) |
| 하위 메뉴가 안 열리고 콘솔에 `Invalid content, menu must contain at least one item.` | submenu 에 Promise 를 반환하는 일반 함수를 넣은 것이 원인. `async function` 으로 써야 함 | [하위 메뉴](/controls/menu#하위-메뉴) |
| 2026 으로 업그레이드한 뒤 `DS/ENO6WPlugins/jQuery` 등이 404 / scripterror | 2026 에는 ENO6WPlugins, VENENO6WPlugins, JSZipTools, SPYTempVenHC 폴더가 없음. CKEditor 는 같은 이름 안에서 4.18.0 → 4.25.1-lts 로 바뀜. OOTB 처럼 `DS/ENOjquery/ENOjquery` 로 바꾸거나 라이브러리를 내 폴더에 넣음 | [외부 라이브러리](/amd/libraries) |
| `Handlebars helper '...' has already been registered!` | Handlebars 객체는 한 창에 하나이고, `DS/Handlebars/Handlebars` 가 같은 이름의 재등록을 막음. 이름에 앱 접두어를 붙이고 한 번만 등록 | [Handlebars](/amd/libraries#템플릿-handlebars) |
| 3DPlay 미리 보기를 닫거나 바꿀 때 콘솔에 `Experience is not ready` | ExperienceReady 이벤트 전에 `dispose()` 하면 experience 를 정리하지 않고 스플래시 화면만 지움. 이벤트를 받은 뒤에 바꾸거나 닫아야 함 | [3DPlay](/widget/3dplay#다른-객체로-바꾸기와-닫기) |
| 새 타입의 상세 화면이 안 나옴 | 새로 만든 타입은 `type_새타입` menu 를 만들어 `Tree` menu 에 넣어야 함 | [객체 트리 menu](/ui-components/command-menu#객체-트리-menu-type-menu) |

## 설정이 오류 없이 무시될 때

### webapps

| 증상 | 원인과 해결 | 자세히 |
| --- | --- | --- |
| 행 높이(`cellHeight`)가 안 바뀜 | 그리드 최상위가 아니라 `layoutOptions: { ... }` 안에 넣어야 함 | [행 높이](/datagridview/row-height#주의) |
| 그리드 헤더 높이(`columnHeaderHeight`)가 안 바뀜 | `layoutOptions: { ... }` 안에 넣어야 함. 27 보다 작은 값을 넣으면 27 이 됨. `layoutDensity`, `cellHeight` 는 헤더 높이를 바꾸지 않음 | [헤더 높이](/datagridview/header#헤더-높이) |
| 그리드 컬럼이 `visibleFlag: false` 인데도 보임 | `alwaysVisibleFlag: true` 인 컬럼은 숨길 수 없음 | [컬럼 보이기와 숨기기](/datagridview/api/layout-methods#컬럼-보이기와-숨기기) |
| 컬럼 정의 객체를 고쳤는데 그리드가 그대로 | `grid.layout.setColumnOrGroupProperties(...)` 를 쓰거나, 고친 뒤 `grid.layout.applyColumns()` 를 호출 | [컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기) |
| 그리드 컬럼 너비, 순서가 새로 고침하면 원래대로 돌아감 | 그리드 옵션 `identifier` 가 없으면 화면 상태를 저장하지 않음. `useWidgetPreferencesFlag` 는 저장 위치만 바꿈 | [사용자 뷰와 화면 상태 저장](/datagridview/custom-views#주의) |
| 그리드 `columns` 의 `width`, `visibleFlag` 를 고쳐도 화면이 그대로 | 예전에 저장된 화면 상태가 컬럼 정의보다 우선. `grid.layout.deleteDataGridViewPreferences()` 나 localStorage 의 `wux-collectionView-dataGridView` 삭제 | [사용자 뷰와 화면 상태 저장](/datagridview/custom-views#주의) |
| 코드로 컬럼을 숨기거나 너비를 바꾼 것이 저장되지 않음 | `grid.layout.setColumn...` 은 화면만 바꿈. 저장까지 하려면 마지막 인자로 `{ isUserInteraction: true }` 를 전달 | [저장하고 복원하는 시점](/datagridview/custom-views#저장하고-복원하는-시점) |
| `rowGroupingOptions` 를 넣었는데 행이 안 묶임 | 옵션은 묶는 방법만 정함. `grid.groupRows({ dataIndexesToGroup: ['status'] })` 를 호출해야 묶임. 인자는 배열이 아니라 객체 | [행 그룹핑](/datagridview/row-grouping#주의) |
| `rowGroupingEnabledFlag: false` 인데 묶임 | 이 값은 화면 조작만 끔. 코드의 `groupRows` 는 그대로 동작 | [행 그룹핑](/datagridview/row-grouping#주의) |
| `rowReorderEnabledFlag: true` 인데 행 순서가 안 바뀜 | 기본값이 이미 true. `rowDragEnabledFlag: true` 를 켜야 함 | [옵션 네 개와 끌 때 잡는 곳](/datagridview/drag-and-drop#옵션-네-개와-끌-때-잡는-곳) |
| 그리드 행을 밖으로 끌어내는 것만 허용했는데 순서도 바뀜 | `rowDragEnabledFlag` 를 켜면 순서 바꾸기도 켜짐. `rowReorderEnabledFlag: false` 추가 | [끌어 놓기 주의](/datagridview/drag-and-drop#주의) |
| 그리드에서 여러 개 선택 콤보를 편집하면 값이 문자열 하나가 됨 | `customEnumMember` 는 하나만 고르는 콤보. 여러 개 선택은 `typeRepresentation: 'string'` + `possibleValues` + `allowMultipleValuesFlag` | [여러 개 선택](/datagridview/cell-types#여러-개-선택-칩) |
| 링크(`url`) 셀이 비어 있음 | 값은 문자열이 아니라 `{ label, url }` 객체 | [셀 타입](/datagridview/cell-types#한눈에-보기) |
| `functionIcon` 셀 아이콘이 안 보임 | `semantics.icon` 에 문자열만 주면 Font Awesome 이름으로 찾음. `{ iconName, fontIconFamily }` 로 줌 | [버튼, 링크, 색상](/tweakers/editors#버튼-링크-색상) |
| 숫자 편집기 `minValue: 0` 인데 음수가 들어감 | 경계값이 0 이면 코드로 넣는 값은 검사하지 않음. 넣기 전에 직접 검사함 | [범위를 벗어난 값](/tweakers/editors#범위를-벗어난-값) |
| 콤보에 값을 넣었더니 첫 항목이 됨 | `possibleValues` 의 `value` 가 아닌 값(`label` 포함)을 넣으면 첫 항목으로 바뀜 | [콤보](/tweakers/editors#콤보) |
| 툴바 라벨을 `updateNodeModel` 로 바꿔도 그대로 | 툴바를 다시 그려야 반영됨. `prepareUpdateView` / `pushUpdateView` 로 감쌈 | [prepareUpdateView / pushUpdateView](/tweakers/generated-toolbar#prepareupdateview-pushupdateview) |
| 직접 만든 편집기가 그리드 편집 모드에서 비어 있음 | 템플릿 `options.displayStyle` 이 화면 모듈(`VIEW_MODULES`) 키와 맞아야 함 | [편집기 직접 만들기](/tweakers/custom-tweaker#view-modules-키) |
| 트리 컬럼 필터가 안 생김 | `setFilterModel` 의 키는 `tree` 가 아니라 `label` | [필터](/datagridview/api/filter) |
| 그리드 컬럼의 `getCellTooltip` 이 호출되지 않음 | 그리드 옵션 `getCellTooltip` 을 넣으면 컬럼 쪽은 무시됨 | [조건부 모양과 툴팁](/datagridview/cell-functions#조건부-모양과-툴팁) |
| WebUX 컨트롤 옵션이 적용되지 않음 | `publishedProperties` 에 있는 키만 반영. 대소문자까지 맞아야 함 (`visibleflag` ✕). UIKIT 은 모르는 이름도 저장만 해 두고 쓰지 않음 | [두 계열의 차이](/controls/#두-계열의-차이) |
| 속성에 대입해도 그대로 | 읽기 전용(`readOnly`)으로 정의된 속성은 getter 만 있음. `'use strict'` 에서는 `TypeError`. 생성자 옵션으로 넣음 | [속성 읽기와 쓰기](/controls/webux-controls#속성-읽기와-쓰기) |
| Dialog `className` 이 적용되지 않음 | Dialog / Window 에 `className` 이 없음. `dlg.getContent().addClassName(...)` | [다이얼로그](/controls/dialog#자주-쓰는-옵션) |
| UIKIT 체크박스가 라디오로 나옴 | `type` 기본값이 `radio`. `type: 'checkbox'` 를 꼭 씀 | [Input/Toggle](/controls/uikit#input-toggle) |
| UIKIT Alert `closable: false` 가 안 됨 | 값을 읽기만 하고 닫기 아이콘을 항상 붙임 (2025) | [Alert](/controls/uikit#alert) |
| `createElement` 에 준 클래스, 스타일이 적용되지 않음 | `className` → `'class'`, `style` → `styles`, `innerHTML` → `html` | [옵션 키](/uwa/element#옵션-키) |
| `UWA.is(v, 'Boolean')` 이 항상 false | type 이름 오타(대문자 포함)는 검사 없이 항상 false | [is, typeOf](/uwa/core#is-typeof) |
| `tweaker.setOptions({...})` 가 적용 안 됨 | 옵션 저장만 함. `tweaker.requiredFlag = true` 또는 `setProperties` | [편집기 단독 사용](/tweakers/standalone#직접-만들기) |
| `semantics.readOnly: true` 가 false 가 됨 | `semantics` 안에서는 문자열 `'true'` 만 참으로 봄. boolean 은 `generateView(value, { readOnly: true })` 처럼 최상위에 줌 | [타입 이름으로 만들기](/tweakers/standalone#타입-이름으로-만들기) |
| 툴바 버튼 `action` 에 넣은 함수가 호출되지 않음 | `action` 은 `module`, `func`, `argument` 만 복사. 함수는 `dataElements.value` 에 넣음 | [버튼 콜백](/tweakers/generated-toolbar#버튼-콜백) |
| typeRepresentation 을 다시 등록해도 그대로 | 같은 이름은 처음 것이 남음. 등록된 객체를 직접 고침 | [사용자 타입 등록](/tweakers/custom-type#등록은-전역에-한-번) |
| 위젯 설정 항목이 안 생김 | 쓸 수 있는 type 은 7 가지. 그 밖의 type 은 오류 없이 무시됨 | [위젯 설정 type](/widget/preferences#type) |
| HTML 의 설정 `onchange` 가 안 됨 | 위젯 HTML 을 읽는 코드가 일부 속성만 가져옴. `addPreference` 로 정의해야 함 | [항목 키](/widget/preferences#항목-키) |
| Additional App 의 Type 을 못 바꿈 | 수정 창에서 Type 은 비활성. 지우고 다시 등록 | [입력 항목](/widget/dashboard-register#입력-항목) |
| Internal 로 등록한 위젯이 js, css 를 찾지 못함 | HTML 파일 하나만 업로드됨. `webapps/` 모듈을 쓰는 위젯은 External (주소) 로 등록 | [Internal 저장](/widget/dashboard-register#internal-저장) |
| `widget.mutate` 가 `do not support` 오류 | 프레임 안 `widget` 에는 `mutate` 가 없음. 부모 창의 위젯 인스턴스로 호출 | [Run Your App 동작](/widget/dashboard-register#동작) |
| `triptych-toggle-panel` 로 왼쪽을 열려 했는데 오른쪽이 움직임 | data 를 `{ side: 'left' }` 객체로 보낸 것이 원인. 문자열 `'left'` / `'right'` 로 보내야 함 | [Triptych 주의](/controls/enox-components#triptych-주의) |
| `Dom.createElement` 로 만든 요소에 class, 텍스트가 안 들어감 (2026 은 콘솔 경고) | 옵션 이름이 버전마다 다름 (`class` / `html` 과 `className` / `text`). `UWA.createElement` 사용 | [요소 만들기와 찾기](/amd/utilities#요소-만들기와-찾기) |
| `DS/PDFjs/PDFjs` 가 오래된 PDF.js 로 동작 | `window.PDFJS_VERSION` 이 없으면 1.9.426. 모듈을 처음 불러오기 전에 `'2.13.216'` 등을 넣음 (OOTB 방식) | [문서와 파일](/amd/libraries#문서와-파일) |
| 자동 완성이 칩으로 여러 개를 받고, 목록에 없는 문자열도 값이 됨 | `multiSearchMode`, `allowFreeInputFlag` 기본값이 true. false 를 줌 | [하나만 고르기](/controls/autocomplete#하나만-고르기) |
| 자동 완성 배열 후보에 넣은 id, type 이 고른 노드에 없음 | 배열 항목은 label, value, icon(s), tooltip, typeRepresentation, grid 만 남음. grid 에 넣음 | [하나만 고르기](/controls/autocomplete#하나만-고르기) |

### 3DSpace 서버 (settings, MQL)

| 증상 | 원인과 해결 | 자세히 |
| --- | --- | --- |
| command / table / webform 설정이 적용되지 않음 | settings 키는 대소문자까지 그대로 비교 (`Alternate TYPE expression` ✕) | [settings 레퍼런스](/ui-components/settings) |
| 툴바 command 의 선택 개수 검사가 안 됨 | `Row Select` 값은 `single` / `multiple` / `none` 소문자. command 에 `selection` 은 효과 없음 | [선택 행 전달하기](/ui-components/command-menu#툴바-command-선택-행-전달하기) |
| form 의 `On Change Handler` 가 무시됨 | form 은 `OnChange Handler` 가 있으면 그것만 읽음 | [편집 setting](/ui-components/webform#편집-setting) |
| attribute 열이 제대로 표시되지 않음 | `Column Type` 은 적지 않고, `Field Type` 에 `attribute`, `Admin Type` 에 속성의 심볼릭 이름(`attribute_Title`)을 적음 | [열 종류](/ui-components/table#열-종류-column-type-field-type) |
| 프레임 지정(Target Location)이 적용되지 않음 | 대소문자까지 똑같이 적음 (`content`, `listHidden` ...) | [Target Location](/ui-components/command-menu#여는-위치-target-location) |
| JPO 를 찾지 못함 | 설정에는 `_mxJPO` 를 뺀 이름 (`XX_MyPartUI`) | [이름 규칙](/jpo/#이름-규칙) |
| 채번기(generator)가 동작 안 함 | 규칙을 담은 설정 객체의 이름이 심볼릭 type 이름(`type_MyPart`)이어야 함. 실제 타입 이름으로 만들면 찾지 못함 | [채번기 만들기](/trigger/generator#만들기) |
| 코드에서 스키마의 실제 이름을 읽으면 빈 문자열이 옴 | 심볼릭 이름을 등록하지 않은 것이 원인. `add property ... on program eServiceSchemaVariableMapping.tcl` 로 등록 | [심볼릭 이름](/schema/#심볼릭-이름) |

## 이벤트나 콜백이 실행되지 않거나 두 번 실행될 때

| 증상 | 원인과 해결 | 자세히 |
| --- | --- | --- |
| 초기값을 넣을 때 저장 로직이 실행됨 | 코드로 값을 바꿔도 `change` 가 발생함. `fireOnlyFromUIInteractionFlag: true` 또는 `disableEvents()` | [WebUX 이벤트](/controls/webux-controls#이벤트), [Tweakers 이벤트](/tweakers/standalone#이벤트) |
| 부모 요소에 등록한 `change` 가 여러 컨트롤에서 발생함 | WebUX 이벤트는 버블링됨. `e.dsModel` 로 컨트롤 확인 | [WebUX 이벤트](/controls/webux-controls#이벤트) |
| `el.addEvent('onClick')` 이 호출되지 않음 | 요소는 `'click'`, UWA 클래스와 UIKIT 컨트롤은 `'onClick'` | [DOM 이벤트](/uwa/element#이벤트), [UIKIT](/controls/uikit#공통-사용법) |
| 다이얼로그 버튼을 눌러도 안 닫힘 | 버튼은 클릭 이벤트만 발생시킴. 핸들러에서 `e.dsModel.dialog.close()` 를 호출해야 닫힘 | [버튼](/controls/dialog#버튼-buttons) |
| 닫은 다이얼로그를 다시 열 수 없음 | 기본은 `close()` 때 `destroy()` 까지. 새로 만들거나 `autoCloseFlag: false` | [닫기와 다시 열기](/controls/dialog#닫기와-다시-열기) |
| 창에 identifier 를 줬는데 위치가 저장되지 않음 | 사용자가 창을 끌어 옮기거나 크기를 조절했을 때만 저장. 코드로 바꾼 값은 저장되지 않음. 숫자 identifier 는 쓰이지 않음 | [위치 저장](/controls/window-layout#위치-저장) |
| Panel 을 위아래로 붙여 묶을 수 없음 (attachToWindow 가 -1) | 위아래, 좌우로 붙이는 격자 묶음은 ENOVIA 코드에서 꺼져 있음. `InsideArea` (탭 묶음)만 됨. Dialog 는 묶이지 않음 | [탭으로 묶기](/controls/window-layout#탭으로-묶기) |
| 다이얼로그를 열 때마다 ImmersiveFrame 이 쌓임 | 열 때마다 ImmersiveFrame 을 만들고 정리하지 않는 OOTB 패턴을 따른 것이 원인. 하나만 만들어 함께 써야 함 | [OOTB 패턴](/controls/dialog#ootb-앱의-다이얼로그-패턴) |
| `showWidget` 을 호출해도 아무것도 안 열림 | 창은 3DDashboard 최상위 창이 그림. 단독 실행에서는 받는 곳이 없음 | [TransientWidget](/widget/transient-widget#동작-방식) |
| 다른 위젯이 `Events.publish` 를 받지 못함 | `Events`, `CSOManager` 는 같은 창(iframe) 안에서만 공유됨. 위젯 사이에는 PlatformAPI, InterCom, 끌어 놓기를 사용 | [쓸 방법 고르기](/events/#쓸-방법-고르기) |
| 구독 함수 일부만 호출됨 | 구독 함수에서 예외가 나면 나머지는 호출되지 않음. 기본 순서는 나중 구독이 먼저 | [PubSub 주의](/events/pubsub#주의) |
| CSOManager `onUpdate` 를 해제할 수 없음 | 토큰을 반환하지 않음. `onAdd`, `onRemove`, `onEmpty` 를 따로 등록 | [선택 이벤트](/events/selection#이벤트) |
| 끌어 놓기 `over` 에서 데이터가 비어 있음 | 브라우저가 dragover 중에는 빈 값을 줌. `drop` 에서 판단 | [droppable 옵션](/events/drag-and-drop#droppable-옵션) |
| `draggable(el)` 을 붙인 요소를 끌기 시작하면 오류가 남 | 둘째 인자로 옵션 객체를 꼭 전달 | [draggable 옵션](/events/drag-and-drop#draggable-옵션) |
| 새로고침할 때마다 이벤트, DOM 이 중복됨 | `onRefresh` 가 없으면 `onLoad` 가 다시 호출됨 | [onRefresh](/widget/widget-api#onrefresh) |
| 그리드 값 변경 알림이 끝없이 반복 | `onNodeModelUpdate` 안에서 저장 후 `updateOptions` 하면 다시 알림. `setCellValue` 방식 사용 | [이벤트 안에서 저장하지 않기](/datagridview/save-and-reflect#주의-이벤트-안에서-저장하지-않기) |
| 그리드 리스너가 해제되지 않음 | `removeEventListener` 에는 `addEventListener` 의 **반환값**을 전달 | [등록 / 해제](/datagridview/api/events#등록-해제) |
| 트리 행이 "펼치는 중" 에서 멈춤 | `useAsyncPreExpand` 일 때 `onPreExpand` 콜백이 모든 경우에 `node.preExpandDone()` 을 호출해야 함 | [펼칠 때 하위 행 불러오기](/datagridview/tree#펼칠-때-하위-행-불러오기) |
| 툴바 `onReady` 에서 상태를 바꾸면 무한 반복됨 | `onReady` 는 툴바를 다시 그릴 때마다 옴. 첫 상태는 JSON 에 넣음 | [툴바 이벤트](/tweakers/generated-toolbar#툴바-이벤트) |
| 직접 만든 편집기에서 값을 바꿨는데 그리드 데이터에 안 들어감 | 화면 모듈의 이벤트는 `Dom.addEventOnElement` 로 등록하고 `setTweakerValue` 로 값을 바꿈 | [값과 이벤트](/tweakers/custom-tweaker#값과-이벤트) |
| 그리드 `onPreExpand` 콜백이 하나만 동작 | 다시 등록하면 이전 콜백을 대체함 | [펼칠 때 하위 행 불러오기](/datagridview/tree#펼칠-때-하위-행-불러오기) |
| 그리드 `onInfiniteScroll` 콜백이 한 번만 옴 | 처리 끝에 `grid.infiniteScrollProcessDone()` 을 호출하지 않은 것이 원인. 실패했을 때와 더 불러올 행이 없을 때도 호출해야 함 | [스크롤이 끝에 닿으면 행 더하기](/datagridview/server-side#예제-5-대안-스크롤이-끝에-닿으면-행-더하기) |
| 행이 적으면 그리드 `onInfiniteScroll` 이 안 옴 | 첫 묶음이 화면을 못 채우면 스크롤 막대가 없어 호출되지 않음. 첫 묶음을 늘리거나 `onEndResizeOrOnReadyModelRequest` 사용 | [서버 사이드 데이터 주의](/datagridview/server-side#주의) |
| 그리드 드래그 콜백을 넣었더니 행 이동(컬럼 순서 바꾸기)이 안 됨 | 콜백이 `true` 를 반환해야 그리드 기본 동작이 이어짐. `return` 이 없으면 건너뜀 | [반환값](/datagridview/drag-and-drop#반환값) |
| 그리드에 밖에서 끌어 온 것을 놓을 수 없음 | `onDragOverCell` (빈 곳은 `onDragOverBlank`) 에서 `event.preventDefault()` 를 호출해야 함 | [밖에서 끌어 온 객체 받기](/datagridview/drag-and-drop#예제-5-밖에서-끌어-온-객체-받기) |
| 그리드 `onDropCell` 에서 읽은 순서가 옮기기 전 순서 | 콜백이 기본 이동보다 먼저 호출됨. `onDragEndCell` / `onDragEndRowHeader` 에서 읽음 | [순서가 바뀐 것을 알기](/datagridview/drag-and-drop#순서가-바뀐-것을-알기) |
| 그리드 `userPreferencesChange` 가 한 번 조작에 여러 번 옴 | 저장 키마다 발생. 타이머로 모아서 한 번만 처리 | [상태를 서버에 저장하고 복원하기](/datagridview/custom-views#예제-4-상태를-서버에-저장하고-복원하기) |
| 그리드 `onCustomViewsSave` 가 호출되지 않음 | 사용자 뷰 다이얼로그의 저장 버튼을 누를 때만 호출됨. 코드로 뷰를 바꾼 것은 대상 아님 | [이벤트와 콜백](/datagridview/custom-views#이벤트와-콜백) |
| WAFData 를 감싼 Promise 가 끝나지 않음 | 세션이 만료되면 `onFailure` 대신 `onPassportError` 가 호출되므로 둘 다 넣음. 라이선스 오류(403)는 둘 다 호출되지 않고 `DS/PubSub/PubSub` 의 `license:error` 이벤트로 옴 | [Promise 로 감싸기](/uwa/request#promise-로-감싸기) |
| `getServiceUrl` 응답이 오지 않음 | 대시보드 밖에서는 `onComplete`, `onFailure` 둘 다 호출되지 않음. 시간 제한과 대체값을 둠 | [서버 주소](/widget/space-url#서버-주소-3dspace) |
| 콜백에서 `this._parent()` 가 의도와 다르게 동작 | `_parent` 는 그 메서드가 실행되는 동안에만 유효. 콜백 밖에서 먼저 변수에 담아 두어야 함 | [상속과 _parent](/uwa/class#상속과-parent) |
| UWA 클래스에 정의한 `onXxx` 메서드가 자동으로 호출됨 | `dispatchEvent('onXxx')` 는 이름이 같은 메서드도 함께 호출함. 이벤트 이름을 일반 메서드 이름으로 쓰지 않음 | [클래스 Events](/uwa/class#events) |
| 제거한 View 의 `render` 가 계속 호출됨 | `destroy()` 는 `stopListening()` 을 호출하지 않음. 직접 호출해야 함 | [View](/uwa/mvc#view) |
| 3DSearch 에서 OK 를 눌러도 결과가 안 옴 | `app_socket_id` 가 소켓 id 와 다르거나, `mode` 가 `'furtive'` 가 아니거나, `RegisterContext` 없이 `InContextSearch` 만 보낸 것이 원인. 두 메시지를 같은 옵션으로 모두 보내야 함 | [3DSearch 옵션](/widget/search#옵션) |
| 다른 위젯의 Compass 응답을 내 것으로 처리함 / 다른 위젯의 Compass 구독이 사라짐 | top 창 MessageBus 하나를 대시보드 전체가 씀. 응답의 `widgetId` 를 확인하고, `unsubscribe(topic)` 은 남의 구독까지 지우므로 쓰지 않음 | [Compass 에 선택 객체 알리기](/widget/compass-pubsub#주의) |
| 속성 패널 내용이 다른 위젯의 선택으로 바뀜 | `selectionType` 기본값이 `ALL_SELECTION`. `NO_SELECTION` 을 줌 | [selectionType](/controls/properties-panel#선택-연동-방식-selectiontype) |
| 오른쪽 클릭 메뉴 callback 이 두 번 호출됨 (서버 요청 두 번) | 부모와 자식 요소(그리드를 감싼 요소 포함)에 ContextualMenu 를 따로 등록한 것이 원인. 바깥 요소 한 곳에만 등록하고 `e.info.target` 으로 구분해야 함 | [오른쪽 클릭 메뉴](/controls/menu#오른쪽-클릭-메뉴-contextualmenu) |
| 2025 에서 메뉴 항목을 누르면 콘솔에 `ReferenceError: item is not defined` | submenu 가 함수인 항목을 하위 메뉴가 만들어지기 전에 누름. 2025 의 버그이고 2026 에서 고쳐짐. 2025 에서는 그런 항목에 `action` 을 함께 넣지 않음 | [하위 메뉴](/controls/menu#하위-메뉴) |
| 2025 에서 Enter 로 메뉴 항목을 고르면 메뉴가 다시 열림 | 메뉴를 연 WebUX Button 에 포커스가 남아 같은 Enter 를 받음. 메뉴를 열기 전에 포커스를 뺌. 2026 에서는 생기지 않음 | [키보드](/controls/menu#키보드) |
| 서버 검색 결과가 자동 완성 목록에 안 보이고 "개체를 찾을 수 없음" | 기본 filterCB 가 결과를 label 로 다시 거름. `filterCB: function () {}` 와 `keepSearchResultsFlag: false` | [서버에서 찾기](/controls/autocomplete#서버에서-찾기) |
| 자동 완성에서 고를 때마다 그리드 선택이 바뀜 | 그리드의 TreeDocument 를 그대로 elementsTree 로 전달한 것이 원인. 후보용 TreeDocument 를 따로 만들어야 함 | [TreeDocument 후보](/controls/autocomplete#treedocument-후보) |
| ENOFloatingPanel 의 X / Esc 를 눌러도 닫히지 않음 | 옵션 `events.onClose` 가 있으면 자동 destroy 하지 않음. 그 안에서 `destroy()` 를 호출 | [떠 있는 패널](/controls/enox-components#떠-있는-패널-enofloatingpanel) |
| Esc 한 번에 떠 있는 패널이 모두 닫힘 | 패널마다 document 에 Esc 핸들러를 등록함. `escapeToClose: false` 로 만들고 직접 처리해야 함 | [떠 있는 패널](/controls/enox-components#떠-있는-패널-enofloatingpanel) |
| `LinkManager.subscribe` 가 아무것도 받지 못함 / `publish` 가 TypeError | `ENOWidgetLinkEvents.json` 에 등록된 토픽만 처리함. 직접 만든 토픽은 WidgetLink 나 PlatformAPI 로 | [위젯 사이 연결](/controls/enox-components#위젯-사이-연결-linkmanager) |
| 크기 리스너 하나를 지웠더니 다른 리스너가 멈춤 | `Dom.removeResizeObserver` 가 항상 첫 항목을 지움 (2026 도 같음). 요소마다 하나만 등록함 | [크기 변화 받기](/amd/utilities#크기-변화-받기) |
| 단독 실행에서 Me 설정을 읽은 뒤의 코드가 실행되지 않음 | 2025 `BetaOptions.getMePreference` 는 대시보드 최상위 창이 없으면 Promise 가 끝나지 않음 | [BetaOptions](/widget/i18n-preferences#betaoptions-getmepreference) |

## 값이 이상할 때

| 증상 | 원인과 해결 | 자세히 |
| --- | --- | --- |
| `widget.getValue('pageSize') + 10` 이 `'2010'` | 설정 값은 문자열. `widget.getInt` 사용 | [값의 형태](/widget/preferences#값의-형태) |
| `addPreference` 로 기본값을 바꿔도 이전 값 | `getValue` 가 기본값까지 캐시함. `setValue` 로 저장 | [getValue 순서](/widget/preferences#getvalue-가-값을-찾는-순서) |
| `UWA.merge` 가 값을 안 덮어씀 | merge 는 빈 키만 채움. 덮어쓰기는 `UWA.extend` (깊은 복사는 세 번째 인자 `true`) | [Core 유틸리티](/uwa/core#extend) |
| `allSettled` 결과에 `status` 가 없음 | UWA Promise 는 `state: 'fullfilled'` (철자 그대로) | [Promise 메서드](/uwa/promise#메서드) |
| Model 에 `null` 을 넣었는데 기본값이 됨 | UWA Model 은 만들 때 넣은 `null` 을 defaults 값으로 바꿈. 만든 뒤에 `set(키, null)` 로 넣으면 그대로 들어감 | [Model](/uwa/mvc#model) |
| 2026 에서 자동 완성 입력란에 일부만 입력하고 벗어났는데 후보가 선택됨 | 2026 은 목록에서 미리 선택된 후보를 고름. 2025 는 앞 값으로 되돌림 | [2026 변경](/controls/autocomplete#_2026-변경) |
| Model `sync` 로 보낸 본문을 서버가 읽지 못함 | `headers` 를 전달하면 기본 `Content-Type` 이 사라짐. 직접 넣음 | [서버 연동](/uwa/mvc#서버-연동) |
| WAFData 오류에서 상태 코드를 찾지 못함 | `onFailure(error, data, headers)`. 상태 코드는 `error.message` 안에만 | [서버 호출 주의](/uwa/request#주의) |
| REST 가 200 인데 처리가 안 됨 | 실패도 200 으로 오는 경우가 있음. `res.success` 를 먼저 확인 | [REST 오류](/rest-api/#오류) |
| REST 가 SecurityContext 로 거부함 | 컨텍스트 문자열에는 `title` 이 아니라 `name` | [SecurityContext 형식](/rest-api/security-context#형식) |
| `/resources/v1/modeler/dslc/...` 호출만 실패함 (lifecycle 호출은 됨) | dslc (CAA) 는 서버가 `ENO_CSRF_TOKEN` 헤더를 검사함. 토큰을 받아 헤더에 넣음 | [성숙도 변경, 개정](/rest-api/lifecycle#rest-묶음) |
| 트리거가 막은 이유 대신 "성숙도를 변경하는 데 필요한 허가가 없습니다" 가 보임 | OOTB 성숙도 창이 `1500168`, `all requirements not satisfied` 가 든 문구를 권한 문구로 바꿈. REST 를 직접 호출하고 `report[].error` 를 표시 | [서버에서 일어나는 일](/rest-api/lifecycle#서버에서-일어나는-일-트리거) |
| federated search 결과가 비었는데 오류가 없음 | 소스별 오류는 성공 응답의 `infos.sources[].error` 에 옴 (`FS_AUTHENTICATION_ERROR` 등) | [federated search 응답](/widget/search#응답) |
| 3DSearch 에서 받은 제목에 `&amp;` 가 보임 | 표시 값(`ds6w:label`)은 HTML 이스케이프됨. `ds6w:label_value` 처럼 `_value` 키를 씀 | [받는 데이터](/widget/search#받는-데이터) |
| getTypeInfo 의 하위 타입 목록에 기준 타입이 섞임 | 응답 키에 보낸 타입도 들어 있음. 하위 타입이 있는지는 키가 2 개 이상인지로 보고, 목록에서는 직접 뺌 | [타입, 속성 정보](/rest-api/dictionary#주의) |
| PersonSearchByName 에 다른 사람이 같이 옴 | 검색 대상 필드에 그 로그인 아이디가 들어 있는 다른 사람도 함께 조회됨. `dataelements.name` 이 찾는 로그인 아이디와 같은 것만 남겨야 함 | [e6w](/rest-api/e6w#사람-찾기-personsearch) |
| enorelnav 결과에 다른 화면의 관계 설정이 섞임 | 세션 방식은 `setPreferences` 를 `widgetId` 로 다시 찾음. 한 번에 호출할 때는 `widgetId` 에 시각을 붙여 새로 만들고, 세션이 끝나면 `clear` 를 호출 | [관계 탐색](/rest-api/navigate#주의) |
| v3 e6w 결과에서 `dataelements` 가 undefined | v3 결과는 OOTB 도 `data[i].name` 처럼 `dataelements` 없이 읽음. v2 와 읽는 위치가 다름 | [e6w 버전과 주소](/rest-api/e6w#버전과-주소) |
| OOTB 정보 창(ENOLCMT_AP)이 "아이템을 선택하지 않음" 으로 열림 | 최상위에 준 `objectId` 는 읽지 않음. `SelectedItem` 배열 안에 넣어 전달하거나 `EditPropCmdBase().launchProperties` 를 씀 | [OOTB 정보 창](/controls/properties-panel#ootb-정보-창으로-열기) |
| 3DSpace 주소에 포트가 빠짐 | `get3DSpaceUrl()` 대체값은 포트 없이 `/3DSpace`. Compass 응답이 없었다는 뜻 | [get3DSpaceUrlAsync](/widget/widget-services#get3dspaceurlasync) |
| 한국어 JSON 이 있는데 영어가 나옴 | `폴더_en.js` 묶음이 있으면 JSON 을 찾지 않음. 언어는 `widget.lang` 이 아니라 로더 설정으로 정해짐 | [언어를 찾는 순서](/amd/plugins#언어를-찾는-순서) |
| 그리드 행을 rowID 로 다시 찾으니 다른 행 | rowID 는 펼침, 정렬, 필터로 바뀜. `nodeModel` 을 보관 | [cellID 와 rowID](/datagridview/api/grid-methods#먼저-알아-둘-것-cellid-와-rowid) |
| 그리드 컬럼 함수에서 `nodeModel` 이 undefined | 컬럼 헤더 셀(rowID -1)에도 호출됨. `cellInfos.nodeModel` 을 먼저 확인 | [nodeModel 이 있는지 확인하기](/datagridview/cell-functions#먼저-nodemodel-이-있는지-확인하기) |
| 직접 그린 그리드 셀에 다른 행의 모양이 섞임 | 꺼낸 셀 내용에 이전 행 값이 남아 있음. 텍스트, 속성, 스타일을 매번 모두 다시 넣어야 함 | [onCellRequest](/datagridview/custom-cell#oncellrequest) |
| 콤보박스에 목록을 넣었더니 고르지 않은 첫 항목이 선택되고 `change` 가 남, `selectedIndex = -1` 로 비워지지 않음 | `enableSearchFlag: false` 콤보는 "선택 없음" 을 허용하지 않음. `reachablePlaceholderFlag: true` 를 같이 넣음 | [콤보박스에 서버 목록 넣기](/controls/combobox-list#꼭-알아-둘-세-가지) |
| 콤보박스에 `value` 를 넣었는데 선택되지 않음 | 목록(`elementsList`)보다 먼저 넣은 값은 버려짐. 목록을 넣은 뒤에 값을 넣음 | [콤보박스에 서버 목록 넣기](/controls/combobox-list#꼭-알아-둘-세-가지) |
| 콤보박스 목록을 바꿨더니 엉뚱한 항목이 선택됨 | 선택이 값이 아니라 "몇 번째" 로 남음. 바꾼 뒤에 `combo.value` 를 다시 넣음 | [콤보박스에 서버 목록 넣기](/controls/combobox-list#꼭-알아-둘-세-가지) |
| 변수를 바꾸고 `grid.updateView()` 를 호출해도 그리드 셀이 그대로 | 옵션 없이 호출하면 셀 내용을 다시 읽지 않음. `{ updateCellContent: true }` 를 전달하고, 범위가 좁은 `updateColumnView` 를 씀 | [화면 갱신](/datagridview/api/grid-methods#화면-갱신) |
| 그리드 셀에 `{}` 가 보임, 막은 셀이 항상 편집됨 | 컬럼 함수에 `async` 를 붙여 Promise 가 반환된 것이 원인. 컬럼 함수는 미리 받아 둔 값을 읽기만 해야 함 | [세 가지 규칙](/datagridview/async-values#세-가지-규칙) |
| 서버 응답이 올 때마다 그리드에 입력하던 내용이 지워짐 | 응답마다 `updateView({ updateCellContent: true })`, 행 추가, 정렬을 호출한 것이 원인. 값은 `updateOptions`, 목록은 그 컬럼의 `updateColumnView` 로 반영 | [응답이 왔을 때 사용자가 입력 중이면](/datagridview/async-values#응답이-왔을-때-사용자가-입력-중이면) |
| 그리드 콤보 셀에 값 대신 `Default` 가 보임 | `customEnumMember` 컬럼에 `possibleValues` 가 없음. 목록이 오기 전에는 빈 배열을 줌 | [컬럼 전체의 콤보 목록](/datagridview/async-values#패턴-1-컬럼-전체의-콤보-목록) |
| 그리드 콤보에서 첫 항목을 골라도 저장되지 않음, 고르지 않은 첫 항목이 셀에 보임 | 셀 값이 `''`, `null` 이거나 목록에 없음. 빈 값은 `undefined` 로, 지금 값은 목록에 넣음 | [콤보 셀의 값이 비었거나 목록에 없을 때](/datagridview/async-values#콤보-셀의-값이-비었거나-목록에-없을-때) |
| 그리드 드롭다운을 열 때 서버에서 받은 목록이 나타나지 않음 | 하나 선택은 `preDropdown` 이벤트에서 요청하고, 받은 뒤 그 컬럼을 다시 그림. 여러 개 선택은 `possibleValues` 에 함수를 넣음. 이 과정을 묶은 보조 함수는 `lazyComboColumn` | [드롭다운을 열 때 목록 받기](/datagridview/async-values#패턴-5-드롭다운을-열-때-목록-받기) |
| 조회를 연달아 하면 그리드에 이전 결과가 남음 | 느린 응답이 나중에 와서 덮어씀. 요청 번호를 비교하거나 `GridUtils.loadRows` 를 씀 | [조회를 다시 할 때](/datagridview/async-values#조회를-다시-할-때-늦게-온-응답) |
| 값을 나중에 채웠더니 사용자가 수정하지 않은 그리드 행이 "변경됨" 으로 표시됨 | 변경 트랜잭션 모드에서 이미 있는 키의 값을 바꾼 것이 원인. 키를 미리 넣지 않거나 채우는 동안 기록을 꺼야 함 | [변경 트랜잭션 모드와 같이 쓸 때](/datagridview/async-values#변경-트랜잭션-모드와-같이-쓸-때) |
| 2026 에서 툴바 layout 값의 `.value` 가 `undefined` | 2025 는 객체, 2026 은 문자열로 옴. <code>data.value &#124;&#124; data</code> 로 읽음 | [보기 전환](/tweakers/generated-toolbar#보기-전환-layout-typeenums) |
| 숫자 편집기 decimals 0 인데 값에 소수가 남음 | `decimals` 는 화면 자릿수일 뿐. 정수로 저장하려면 `integer` 타입을 씀 (`TweakerNumber` 를 직접 만들 때는 `valueType: 'integer'`) | [숫자](/tweakers/editors#숫자) |
| 그리드에서 `node.remove()` 해도 행이 남음 | 변경 트랜잭션 모드에서는 삭제 표시만 함. `acceptChanges()` 때 제거 | [행의 변경 상태](/datagridview/save-and-reflect#행의-변경-상태) |
| 행을 묶은 그리드에서 선택된 행, CSV 에 빈 행이 섞임 | 그룹 행(트리 컬럼에 `상태: 승인 (3)` 같은 제목만 있는 행)이 TreeDocument 에 실제로 들어감. 헤더 전체 선택 체크박스로도 선택됨. `getNodeSource()` 로 걸러냄. `getRoots()` 도 그룹 행을 반환함 | [그룹 행의 특징](/datagridview/row-grouping#그룹-행의-특징) |
| 행을 묶은 뒤 추가한 행이 그룹 밖에 나옴 | 자동으로 다시 묶지 않음. `grid.reapplyRowGrouping()` 호출 | [행을 추가한 뒤 다시 묶기](/datagridview/row-grouping#예제-9-행을-추가한-뒤-다시-묶기) |
| `dataSource` 그리드에 행이 안 들어옴 (2025) | `successCallback` 에 객체 하나를 전달한 것이 원인. `(rows, lastRow)` 처럼 인자를 나눠 전달해야 함 (세 번째 전체 행 수는 `virtuallyLoadAllModelItems: true` 일 때만). `dataSource` 는 일반 객체가 아니라 `new DataSourceBase()` | [서버 사이드 데이터 주의](/datagridview/server-side#주의) |
| `dataSource` 그리드에서 가운데로 건너뛰면 빈 행만 보임 | 기본 방식에서 `successCallback` 에 세 번째 인자(전체 행 수)를 전달한 것이 원인. 그 인자를 빼거나 `virtuallyLoadAllModelItems: true` 를 써야 함 | [서버 사이드 데이터 주의](/datagridview/server-side#주의) |
| `virtuallyLoadAllModelItems: true` 를 줘도 행을 다 넣어야 함 | `dataSource` 없이는 효과 없음 (상태바 행 수 계산만 바뀜) | [서버 사이드 데이터 주의](/datagridview/server-side#주의) |
| 그리드 CSV 에 일부 행만 나옴 | 나눠 불러오는 그리드의 `getAsCSV()` 는 그 순간 불러온 행만 담음. 전체 내보내기는 서버에서 | [정렬, 필터, 찾기](/datagridview/server-side#정렬-필터-찾기의-처리-방식) |
| 그리드 행을 끌어 옮겼더니 정렬이 풀림 | 기본 이동이 `sortModel` 을 `[]` 로 비움. 그룹핑 중에는 순서 바꾸기가 꺼짐 | [정렬, 그룹핑, 필터와 같이 쓸 때](/datagridview/drag-and-drop#정렬-그룹핑-필터와-같이-쓸-때) |
| 목록 그리드에서 끌어 놓은 행이 다른 행의 하위로 들어감 | 행 가운데에 놓으면 하위로 넣는 것이 기본. `shouldAcceptDrop` 에서 `dropPosition === 'middle'` 을 거부해야 함 | [행 순서 바꾸기](/datagridview/drag-and-drop#예제-1-행-순서-바꾸기) |
| 그리드 `cellInfos.droppedNodes` 가 undefined | 같은 그리드 안에서 옮길 때만 들어 있음. 다른 곳에서 온 것은 `event.dataTransfer` 로 읽음 | [콜백이 받는 인자](/datagridview/drag-and-drop#콜백이-받는-인자) |
| 체크 / 라디오 메뉴 항목을 눌러도 표시가 안 바뀜 | Menu 는 state 를 바꾸지 않음. 앱이 값을 갖고 열 때마다 항목을 새로 만들고, 열어 둔 채면 `Menu.updateModel` | [체크와 라디오 항목](/controls/menu#체크와-라디오-항목) |
| 자동 완성에서 Enter 를 누르면 목록 항목이 아니라 입력한 문자열이 들어감 | 자유 입력이 켜져 있으면 입력한 문자열이 목록 맨 위에 미리 선택됨. ↓ 키로 옮기거나 클릭 | [자유 입력과 칩](/controls/autocomplete#자유-입력과-칩) |
| 속성 패널 destroyComponent 에서 `reading 'destroy'` 오류 | `ALL` 이 아니면 탭 막대가 없음. try / catch 로 감싼 뒤 컨테이너 요소를 비움 | [정리](/controls/properties-panel#다시-읽기-읽기-전용-크기-정리) |
| ENOXEmptyContent 문구에 넣은 HTML 태그가 그대로 해석됨 | `text` 를 innerHTML 로 넣음. 사용자 입력은 이스케이프 | [빈 화면 안내](/controls/enox-components#빈-화면-안내-enoxemptycontent) |
| `Utils.clamp` 결과가 이상함 | 인자 순서가 (최소, 최대, 값) | [Utils](/amd/utilities#utils) |
| 언어를 바꿨더니 위젯만 새로 고쳐지고 계정 언어는 그대로 | `I18n.setCurrentLanguage` 는 Me 설정 창이 쓰는 함수로 쿠키만 바꿈 (2025 는 호출한 창도 새로 고침). 계정 언어는 바꾸지 않으므로 위젯에서 호출하지 않음 | [I18n](/widget/i18n-preferences#ds-uwpclientcode-i18n) |
| 2026 에서 `WUX.currentFormatsLanguage` (날짜와 숫자를 쓰는 언어)가 `undefined`, 값을 넣어도 반영 안 됨 | 이 속성이 없어지고 `LanguageUtils.regionalFormatLanguage` 로 바뀜 | [2026](/widget/i18n-preferences#_2026) |
| 꺼진 Me 설정이 켜진 것처럼 동작 | `readPreferences` 값은 `'false'` 같은 문자열 | [Me 환경설정 읽기](/widget/i18n-preferences#me-환경설정-읽기) |
| select 결과의 타입이 String 일 때도 있고 StringList 일 때도 있음, 값이 여러 개인데 하나만 옴 | 읽는 메서드마다 다름. `getInfo` 는 첫 값만, 여러 객체 `getInfo` 와 `findObjects` 는 `\u0007` 로 이은 문자열, `getRelatedObjects` 는 여럿일 때만 StringList. 전부 받으려면 `getInfoList` 나 `multiSelects` | [값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select) |
| attribute 값이 계속 비어 있음 | 이름이 틀려도 예외 없이 빈 값이 오는 것으로 보임 <Badge type="danger" text="검증 필요" />. MQL `print bus ... select ... dump` 로 이름을 확인 | [관계](/jpo/domain-object#관계) |
| 저장 함수에서 이전 값이 `null` | 이전 값 (`Old value`) 은 편집 폼만 전달. 표 셀 저장과 생성 폼은 저장 전에 직접 읽음 | [저장](/jpo/args#저장-update-function) |
| 표 / 폼의 range 표시 이름이 안 나옴 | 폼은 `RangeDisplayValues`, 표는 `RangeDisplayValue` | [표 (Structure Browser)](/jpo/args#표-structure-browser) |
| 날짜 속성을 읽을 때 ParseException, 오전 / 오후가 틀림 | `SimpleDateFormat` 을 `Locale.US` 로 만듦 (`a` 는 `AM` / `PM`) | [날짜](/jpo/utils#날짜) |
| 로그인 사용자 정보 (`PersonUtil`) 가 User Agent 로 나옴 | `pushContext` 안에서 호출한 것이 원인. push 전에 구해 두어야 함 | [현재 사용자](/jpo/utils#현재-사용자) |
| 다른 사용자의 값이 보임 | `CacheUtil` 은 서버 전체가 공유함. 사용자별 값을 넣으면 안 됨 | [서버 전체 캐시](/jpo/utils#서버-전체-캐시-cacheutil) |
| 화면에 문자열 키가 그대로 보임 | 키를 못 찾으면 예외 없이 키를 그대로 반환함. 키 오타와 파일 배포를 확인함. 파일을 고친 뒤라면 서버를 재시작해야 함 (Reload Cache 로는 반영되지 않음) | [문자열 리소스 Java](/properties/string-resource#java) |
| `_ko` 파일 한글이 깨짐 | `\uXXXX` 로 적음 | [파일 규칙](/properties/string-resource#파일-규칙) |
| 어떤 policy 에서는 state 이름이 맞지 않음 | `In Work` / `InWork` 가 섞임. 심볼릭 이름 `state_InWork` 로 찾음 | [state 이름](/schema/policy#state-이름과-심볼릭-이름) |

## 서버 (JPO, MQL, 트리거)

| 증상 | 원인과 해결 | 자세히 |
| --- | --- | --- |
| 폼에서 경고만 보여 주려 했는데 저장이 취소됨 | `postProcessJPO` 가 `Message` 만 반환하면 취소로 처리함. `Action: "continue"` 를 함께 반환 | [postProcessJPO](/jpo/args#postprocessjpo) |
| 생성 후처리에서 엉뚱한 객체를 수정 | `paramMap.objectId` 는 새 객체, `requestMap.objectId` 는 부모 | [postProcessJPO](/jpo/args#postprocessjpo) |
| "JPO Access Program Returns NULL" 오류 | 접근 함수(`Access Function`)가 `null` 을 반환한 것이 원인. `true` 나 `false` 를 반환해야 함 | [검사 순서](/jpo/args#검사-순서) |
| 표 열이 느림 | 행마다 `getInfo` 하지 말고 id 배열로 `DomainObject.getInfo` 한 번 | [표 열 function](/jpo/args#표-열-function) |
| `FrameworkUtil.split` 결과에 구분자의 일부가 섞여 나옴 | 구분자로 넣은 문자열의 문자 하나하나를 구분자로 처리함. 구분자는 문자 하나만 써야 함 | [문자열, 목록](/jpo/api/util/string-list) |
| 관계가 반대 방향으로 연결됨 | `DomainRelationship.connect(context, obj, rel, true, ids)` 는 `obj` 가 from, `obj.connect(context, rel, other, true)` 와 `createAndConnect(..., other, true)` 는 `other` 가 from | [연결](/jpo/api/write#연결) |
| 내보내기 / 인쇄에 HTML 이 섞임 | `reportFormat`, `exportFormat` 이 있으면 HTML 없이 텍스트만 반환해야 함 | [표 열 function](/jpo/args#표-열-function) |
| 이름에 `<` 나 따옴표가 든 객체에서 표가 깨짐 | HTML 열 값은 `XSSUtil.encodeForHTML` 로 감쌈 | [HTML 이스케이프](/jpo/utils#html-이스케이프) |
| commit 에서 원인과 상관없어 보이는 오류가 남 | 앞에서 예외를 잡고 다시 던지지 않아 트랜잭션이 이미 aborting 상태임. 로그를 남기더라도 예외를 다시 던져야 함 | [예외](/jpo/i18n-exception#많이-쓰는-형태), [트랜잭션](/jpo/transaction-context#중첩-호출은-참조-카운트로-처리) |
| 안쪽에서 abort 했는데 변경이 남음 | 안쪽 abort 는 카운트만 줄임. 예외를 다시 던져 바깥도 abort | [트랜잭션](/jpo/transaction-context#중첩-호출은-참조-카운트로-처리) |
| 이후 처리가 슈퍼유저로 실행됨 | `popContext` 를 호출하지 않고 빠져나간 것이 원인. finally 에서 호출함 | [pushContext](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) |
| 소유자가 User Agent 로 들어감 | `pushContext` 중에는 `context.getUser()` 가 바뀜. push 전에 담아 둠 | [pushContext](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) |
| 권한이 없는 사용자도 데이터를 고칠 수 있음 | `mqlCommand(context, cmd, true, ...)` 의 `true` 는 슈퍼유저로 실행한다는 뜻. 사용자 권한으로 실행하려면 `false` | [boolean 인자](/jpo/mql-util#boolean-인자) |
| 이름에 공백이 있으면 MQL 이 깨짐 | 문자열을 이어 붙이지 말고 `$1` 사용 (인젝션 방지) | [기본 형태](/jpo/mql-util#기본-형태) |
| 다른 객체의 트리거도 실행되지 않음 | `trigger off` 는 세션 전체에 적용됨. finally 에서 다시 켜야 함 | [트리거 / 이력 끄기](/jpo/mql-util#트리거-이력-끄기) |
| policy filter 의 select 조건에서 `#1500175` 오류 | filter 에서는 <code>[관계&#124;조건]</code> 안에 `attribute[...]` 를 못 씀. print, temp query 에서는 됨 | [값이 여러 개인 select](/schema/api/where#값이-여러-개인-select) |
| 구조 브라우저에서 저장할 때 `undefined` 나 `true` 라는 알림 창이 뜨고 저장이 안 됨 | `ValidateOnApply` 함수는 오류 메시지를 반환해야 함. 통과면 `''` 를 반환 | [값 확인하기](/ui-components/structure-browser/edit#값-확인하기) |
| 구조 브라우저에서 `postProcessJPO` 로 안내 메시지만 띄웠는데 저장이 취소됨 | `Message` 만 넣고 `Action` 을 넣지 않은 것이 원인. `Action` 에 `continue` 를 함께 넣어야 함 | [postProcessJPO](/ui-components/structure-browser/edit#저장-뒤-postprocessjpo) |
| 연결했는데 구조 브라우저에 새 행이 안 보임 | `refreshStructureWithOutSort` 는 있는 행의 값만 다시 읽음. 새 행은 `addToSelected` 로 추가하거나 화면을 다시 엶 | [새로 고침 고르기](/ui-components/structure-browser/js-api#새로-고침-고르기) |
| `setCellValueByRowId` 를 호출해도 셀이 안 바뀜 | 편집 화면에서만 동작. 보기 화면이면 `null` 을 반환함 | [셀 값 읽고 바꾸기](/ui-components/structure-browser/js-api#셀-값-읽고-바꾸기) |
| JPO 로 파일을 다시 체크인했는데 버전이 늘지 않음 | 잠그지 않고 체크인하면 오류 없이 파일만 바뀜. 먼저 잠가야 함 | [문서에 체크인하기](/jpo/files#문서에-체크인하기) |
| 체크인한 파일이 문서 화면에 안 보임 | `checkinFromServer` 로 바로 넣으면 버전 객체가 생기지 않음. `checkinBus` 를 써야 함 | [문서에 체크인하기](/jpo/files#문서에-체크인하기) |
| Create 트리거에서 입력한 속성이 비어 있음 | 속성 값은 객체를 만든 뒤에 따로 저장됨. 입력값이 필요한 처리는 생성 화면의 JPO(`createJPO`, `postProcessJPO`)에서 함 | [만들 때 기본값 채우기](/trigger/scenarios#만들-때-기본값-채우기) |
| Action 트리거가 실패했는데 앞의 변경은 남음 | Action 은 이벤트의 트랜잭션이 끝난 뒤 실행됨. 호출하는 쪽에서 트랜잭션으로 감쌈 | [연결된 문서 승급하기](/trigger/scenarios#promote-뒤-연결된-문서-승급하기) |
| 생성 화면에서 타입을 바꾸면 입력하던 값이 사라짐 | 타입을 바꾸면 화면을 새로 엶. 타입을 맨 위에서 먼저 고르게 함 | [이름, 타입, policy](/ui-components/form-recipes#이름-타입-policy) |
| 필드를 연동했는데 이전 목록이 그대로 남음 | `RangeValues` 가 비어 있음. 빈 문자열 하나를 넣어 반환함 | [필드끼리 연동하기](/ui-components/form-recipes#필드끼리-연동하기) |
| 표에서 쓰던 JS 함수를 폼에 걸었더니 값이 이상함 | 폼과 표는 받는 인자가 다름. 함수를 따로 만듦 | [호출되는 때](/ui-components/form-js#호출되는-때) |
| 폼 필드를 숨겼는데 그대로 보임 | slidein 화면에서는 라벨과 입력란이 서로 다른 행에 있음. 둘 다 숨겨야 함 | [필드 숨기기](/ui-components/form-js#필드-숨기기) |
| 표의 계산 열이 `NaN` | 식의 열 이름 뒤에 `[CURRENT]` 를 붙임 | [다른 열로 계산하기](/ui-components/table-recipes#다른-열로-계산하기) |
| 표의 합계가 실제보다 작음 | 화면에 불러온 행만 더함. 전체 합계는 JPO 에서 계산함 | [합계와 계산](/ui-components/table-recipes#합계와-계산) |
| 내 트리거를 추가했더니 OOTB 트리거가 빠짐 | `input` 에 적은 목록이 기존 목록을 대신하는 것으로 보임 <Badge type="danger" text="검증 필요" />. 기존 이름까지 모두 적어야 함 | [타입, 정책에 트리거 연결하기](/trigger/register#_2-타입-관계-속성-정책에-트리거-연결하기) |
| 화면에서 막았는데 다른 화면이나 API 로는 처리됨 | 상태 규칙은 화면이 아니라 Check 트리거에 두어야 함 | [화면에 보이는 것](/trigger/jpo-args#화면에-보이는-것) |
| `mod type ... add attribute` 실패 | 아직 없는 attribute 를 더한 것이 원인. attribute 를 먼저 만듦 | [나중에 수정하기](/schema/admin#나중에-수정하기) |
| 고친 properties 가 업그레이드 뒤 사라짐 | OOTB 파일 대신 Custom 파일, 내 앱 문자열 파일에 둠 | [고친 뒤 반영](/properties/#고친-뒤-반영) |
| 화면의 상태 이름으로 찾았는데 결과가 없음 | 화면에 보이는 상태 이름과 실제 상태 이름이 다름. 화면의 "작업 중" 이 부품에서는 `Preliminary` | [화면의 상태와 실제 상태](/data-model/#화면의-상태와-실제-상태) |
| 화면에는 대상이 보이는데 `expand bus` 로 안 나옴 | 이슈와 변경은 대상을 관계가 아니라 경로로 가리킴. `query path` 나 `paths` select 로 조회 | [경로](/data-model/path) |
| 변경(CA)을 승인했는데 부품이 릴리스되지 않음 | 릴리스는 승인할 때가 아니라 완료할 때 함. CO 에 속한 CA 는 CO 와 함께 완료됨 | [부품이 릴리스되지 않을 때](/data-model/change-queries#승인했는데-부품이-릴리스되지-않을-때) |
| 결재가 끝났는데 대상의 상태가 그대로임 | 완료 동작, 대상에 적힌 상태, 대상의 승급 검사를 차례로 봄 | [원인 찾기](/data-model/route-queries#결재가-끝났는데-대상이-승급되지-않은-원인-찾기) |
| 문서 목록에 파일 이름을 제목으로 한 객체가 섞임 | 파일의 버전 객체도 타입이 문서와 같음. `policy != 'Version'` 으로 거름 | [문서만 찾기](/data-model/document-queries#문서만-찾기) |
| 문서를 개정했더니 파일이 없음 | "개정" 과 "파일로 개정" 은 다른 버튼이고, "개정" 은 파일을 가져오지 않음. 코드로 개정하면 버전 객체가 빠질 수 있음 | [파일이 안 보일 때](/data-model/document-queries#개정한-뒤-파일이-보이지-않을-때) |
| command, table 을 MQL 로 고쳤는데 화면이 그대로 | 서버가 UI 정의를 캐시에 저장해 둠. Reload Cache 실행 | [Reload Cache](/deploy/#reload-cache) |
| 커스텀 설정 파일 값을 고쳤는데 그대로 | `static` 블록에서 한 번만 읽는 값은 재시작해야 바뀜 | [설정 로더](/server-java/#설정-로더) |
| 커스텀 REST 가 실패했는데 `onFailure` 가 호출되지 않음 | 이 문서의 REST 예제는 예외가 나도 HTTP 200 으로 응답함. 응답의 `result` 값을 확인 | [응답 형식](/server-java/rest-service#응답-형식) |
