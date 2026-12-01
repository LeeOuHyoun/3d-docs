# 화면 컨트롤 개요 <Badge type="info" text="원본 분석" />

버튼, 입력칸, 다이얼로그, 로딩 표시, 알림 메시지처럼 화면을 이루는 부품입니다. ENOVIA 에는 같은 일을 하는 부품이 **두 계열** 있습니다.

| 계열 | 모듈 | 모양 | 만드는 방식 |
| --- | --- | --- | --- |
| WebUX | `DS/Controls/*`, `DS/Windows/*`, `DS/Notifications/*` | `wux-` 로 시작하는 클래스 | `new Button({ label })` 후 `btn.label = ...` 처럼 속성으로 다룸 |
| UIKIT | `DS/UIKIT/*` | Bootstrap 과 비슷한 클래스 (`btn`, `form-control`, `modal`) | `new Button({ value })` 후 `btn.setValue(...)` 처럼 메서드로 다룸 |

샘플: [ControlsSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/ControlsSample)

::: info 근거
Controls.js (Abstract, Button ...), Windows.js (Window, Dialog), UIKIT.js (Input, Modal, Mask ...), Notifications.js, Core.js 의 BaseComponent, UWA2/js/Controls/Abstract.js. 참조 파일 수: `DS/Controls/` 469, `DS/UIKIT/` 400, `DS/Windows/` 207, `DS/Notifications/` 119 (두 계열을 함께 쓰는 파일 175). DataGridView.js, Tweakers.js 는 `DS/Controls/*` 만 씁니다.
:::

## 무엇을 쓸까

| 하고 싶은 일 | 권장 | 대안 (UIKIT) | 문서 |
| --- | --- | --- | --- |
| 버튼 | `DS/Controls/Button` | `DS/UIKIT/Input/Button` | [WebUX 컨트롤](/controls/webux-controls#button) |
| 체크박스, 스위치, 라디오 | `DS/Controls/Toggle` | `DS/UIKIT/Input/Toggle` | [WebUX 컨트롤](/controls/webux-controls#toggle) |
| 한 줄 / 여러 줄 입력 | `DS/Controls/LineEditor`, `Editor` | `DS/UIKIT/Input/Text` | [WebUX 컨트롤](/controls/webux-controls#lineeditor-editor) |
| 선택 목록 | `DS/Controls/ComboBox` | `DS/UIKIT/Input/Select` | [WebUX 컨트롤](/controls/webux-controls#combobox) |
| 날짜, 날짜와 시간 | `DS/Controls/DatePicker`, `DS/Tweakers/TweakerDate` | - | [WebUX 컨트롤](/controls/webux-controls#날짜-datepicker-tweakerdate) |
| 숫자 입력, 슬라이더 | `DS/Controls/SpinBox`, `Slider` | - | [입력 컨트롤](/controls/input-controls) |
| 칩 (태그) 입력, 찾기, 파일 선택 | `DS/Controls/SelectionChipsEditor`, `Find`, `FilePicker` | - | [입력 컨트롤](/controls/input-controls) |
| 펼침 목록, 탭, 툴바, 경로 표시 | `DS/Controls/Accordeon`, `Tab`, `Toolbar`, `Breadcrumb` | - | [레이아웃 컨트롤](/controls/layout) |
| 색상 선택 | `DS/Controls/ColorPicker`, `ColorChooser` | - | [색상, 표시 컨트롤](/controls/display-controls) |
| 게이지, 타임라인 | `DS/Controls/Gauge`, `Timeline` | - | [색상, 표시 컨트롤](/controls/display-controls) |
| 타일 / 썸네일 카드, 간단한 트리 | `DS/Controls/ResponsiveTileView`, `TreeBase` | - | [목록, 트리, 타일 뷰](/controls/collection-views) |
| 객체 카드, 로딩 패널, 코드 편집기 | `DS/ControlsEx/*` | - | [확장 컨트롤](/controls/controls-ex) |
| 단계별 입력 (마법사) | `DS/ControlsEx/Wizard`, 버튼이 있는 창은 `DS/WindowsEx/WizardDialog` <Badge type="warning" text="2026" /> | - | [Wizard](/controls/controls-ex#wizard), [WizardDialog](/controls/controls-ex#wizarddialog-로-감싸기) |
| 서식 있는 글 편집 | `DS/CKEditor/CKEditor` (CKEditor 4), 2026 `DS/WUXRichText/CKEditor` (CKEditor 5) | - | [서식 있는 글 편집기](/controls/rich-text) |
| 모달 다이얼로그 | `DS/Windows/Dialog` | `DS/UIKIT/Modal`, `SuperModal` | [다이얼로그](/controls/dialog) |
| 목록에서 행을 골라 받는 창 | `DS/Windows/Dialog` + `DS/DataGridView/DataGridView` (레시피) | - | [그리드 고르기 창](/controls/grid-dialog) |
| 확인 / 취소 묻기 | `DS/Windows/Dialog` + 버튼 2개 | `SuperModal.confirm` | [다이얼로그](/controls/dialog#확인-취소-묻기) · [DialogUtils](/controls/dialog-utils#확인-묻기) |
| 패널 탭 묶기, 가장자리 붙이기, 창 위치 저장 | `DS/Windows/Panel`, `ImmersiveFrame` | - | [창 묶기, 붙이기, 위치 저장](/controls/window-layout) |
| 왼쪽 / 가운데 / 오른쪽 분할 화면 | `DS/Windows/DockingElement` | - | [분할 레이아웃](/controls/docking-element) |
| ENOVIA 앱과 같은 3단 화면, 떠 있는 패널, 빈 화면 안내 | `DS/ENOXTriptych/js/ENOXTriptych`, `DS/ENOFloatingPanel/ENOFloatingPanel` | - | [ENOVIA 공용 화면 틀](/controls/enox-components) |
| 객체 속성 보기 / 편집 화면 (OOTB 정보 화면) | `DS/EditPropWidget/EditPropWidget` | - | [속성 패널](/controls/properties-panel) |
| 드롭다운 메뉴, 오른쪽 클릭 메뉴 | `DS/Menu/Menu`, `ContextualMenu` | `DS/UIKIT/DropdownMenu` | [메뉴](/controls/menu) |
| 입력하며 고르기 (사람, 객체 찾기) | `DS/WUXAutoComplete/AutoComplete` | `DS/UIKIT/Autocomplete` | [자동완성 입력](/controls/autocomplete) |
| 다른 앱 화면을 창으로 열기 | `DS/TransientWidget/TransientWidget` | - | [TransientWidget](/widget/transient-widget) |
| 로딩 가리개 | `DS/Controls/ModalLoader` | `DS/UIKIT/Mask` | [WebUX 컨트롤](/controls/webux-controls#loader-modalloader), [UIKIT](/controls/uikit#mask) |
| 저장 완료 같은 짧은 알림 | `DS/Notifications/*` | `DS/UIKIT/Alert` | [알림 메시지](/controls/notifications) |
| 툴팁 | 컨트롤의 `tooltipInfos` | `DS/UIKIT/Tooltip` | [WebUX 컨트롤](/controls/webux-controls#툴팁) |
| 값을 편집하는 입력칸 (그리드와 같은 모양) | Tweakers | - | [편집기 단독 사용](/tweakers/standalone) |

정리하면 아래와 같습니다.

- **새로 만드는 화면은 WebUX 를 씁니다.** DataGridView, Tweakers, Dialog 가 모두 WebUX 컨트롤로 만들어져 있어 모양과 동작(포커스, 터치 모드, 툴팁)이 맞습니다.
- UIKIT 은 UWA 컨트롤(`UWA/Controls/Abstract`) 위에 만든 예전 계열로 보입니다. <Badge type="danger" text="검증 필요" /> 2026 에서도 남아 있지만 바뀐 것은 `rounded` 옵션(`Input`, `Input/Button`, `Iconbar`), `Input/Button` 의 `lite` 모양, `Input/ButtonGroup` 의 구분선(`lite` 버튼 2 개를 가로로 놓으면 `buildLiteSeparator` 가 사이에 넣음), 이미지 주소도 아이콘으로 받는 `Input/IconButton` 추가 정도입니다. WebUX 쪽은 2026 에서 코드가 ES 클래스로 다시 빌드되었고 속성도 늘었습니다.
- UIKIT 의 `Mask` 와 `Alert` 는 한 줄로 끝나서 지금도 많이 쓰입니다 (`Mask` 참조 668). 기존 코드를 고칠 때는 그 화면이 쓰는 계열을 따릅니다.

::: tip Tweakers 와의 관계
Tweakers(`TweakerString` ...)는 `LineEditor`, `ComboBox`, `Toggle` 같은 WebUX 컨트롤을 감싸서 "값 타입별 편집기" 로 만든 것입니다. 값 타입(문자열, 숫자, 날짜, 목록)이 정해진 입력칸이면 Tweakers 가 더 편합니다. 버튼, 다이얼로그, 자유로운 화면 조립은 이 문서의 컨트롤을 씁니다.
:::

## 두 계열의 차이

같은 "버튼" 이라도 쓰는 법이 다릅니다. 섞어 쓰면 가장 많이 틀리는 부분입니다.

| | WebUX (`DS/Controls/Button`) | UIKIT (`DS/UIKIT/Input/Button`) |
| --- | --- | --- |
| 글자 | `label: '저장'` | `value: '저장'` |
| 강조 | `emphasize: 'primary'` | `className: 'primary'` (`btn-primary` 로 바뀜) |
| 아이콘 | `icon: { iconName: 'floppy', fontIconFamily: WUXManagedFontIcons.Font3DS }` | `icon: 'floppy'` (`fonticon-floppy` 로 바뀜) |
| 클릭 | `onClick: fn` 또는 `addEventListener('buttonclick', fn)` | `events: { onClick: fn }` 또는 `addEvent('onClick', fn)` |
| 핸들러 인자 | 브라우저 이벤트. `e.dsModel` 이 버튼 | 브라우저 이벤트 |
| 값 바꾸기 | `btn.label = '수정'` | `btn.setValue('수정')` |
| 비활성 | `btn.disabled = true` | `btn.setDisabled(true)` / `btn.disable()` |
| 붙이기 / 정리 | `inject(el)` / `destroy()` | `inject(el)` / `destroy()` |

```js
require(['DS/Controls/Button', 'DS/UIKIT/Input/Button'], function (WUXButton, UIKITButton) {
  /* WebUX */
  new WUXButton({ label: '저장', emphasize: 'primary', onClick: function (e) { console.log(e.dsModel.label); } })
    .inject(document.getElementById('a'));

  /* UIKIT */
  new UIKITButton({ value: '저장', className: 'primary', events: { onClick: function () { console.log('click'); } } })
    .inject(document.getElementById('b'));
});
```

::: warning 모르는 키는 오류 없이 무시됩니다
- WebUX: 생성자 옵션 중 `publishedProperties` 에 있는 키만 반영됩니다. 대소문자도 맞아야 합니다. 실제 코드에도 `new ProgressBar({ visibleflag: true, statusflag: true })` 처럼 소문자로 써서 효과가 없는 사례가 있습니다.
- UIKIT: 옵션은 `this.options` 에 그대로 들어가므로 오타도 저장만 되고 아무 일도 일어나지 않습니다.

넣을 수 있는 키는 [WebUX 컨트롤 API](/controls/api/webux-controls), [UIKIT API](/controls/api/uikit) 에 있습니다.
:::

## 불러오기와 CSS

| 계열 | CSS |
| --- | --- |
| WebUX (`DS/Controls`, `DS/Windows`, `DS/Notifications`) | `DS/Core/Core`, `DS/Controls/ModalContainer` 가 `css!DS/Core/wux.css` 를 불러옵니다. 어떤 모듈을 불렀는지에 따라 늦게 붙거나 빠질 수 있으므로 단독 HTML 에서는 `Core/wux.css` 를 직접 겁니다. Windows, Notifications 의 모양도 이 파일에 있습니다. |
| UIKIT | 스스로 CSS 를 불러오지 않습니다. 위젯 밖 단독 HTML 에서는 `UIKIT/UIKIT.css` 를 직접 겁니다. |

```html
<link rel="stylesheet" type="text/css" href="../Core/wux.css" />
<link rel="stylesheet" type="text/css" href="../UIKIT/UIKIT.css" />
<script type="text/javascript" src="../AmdLoader/AmdLoader.js"></script>
```

## 모듈별 참조 수

webapps 2025 전체에서 모듈 이름이 나오는 횟수입니다. 많이 쓰는 것부터 익히면 기존 코드를 읽기 쉽습니다.

| WebUX | 참조 | UIKIT | 참조 |
| --- | --- | --- | --- |
| `DS/Controls/Button` | 706 | `DS/UIKIT/Mask` | 668 |
| `DS/Windows/Dialog` | 347 | `DS/UIKIT/Input/Button` | 566 |
| `DS/Windows/ImmersiveFrame` | 294 | `DS/UIKIT/Tooltip` | 358 |
| `DS/Controls/Toggle` | 281 | `DS/UIKIT/Alert` | 273 |
| `DS/Controls/TooltipModel` | 281 | `DS/UIKIT/Modal` | 217 |
| `DS/Controls/ComboBox` | 226 | `DS/UIKIT/Input/Text` | 207 |
| `DS/Controls/LineEditor` | 202 | `DS/UIKIT/Input/Toggle` | 196 |
| `DS/Notifications/NotificationsManagerUXMessages` | 163 | `DS/UIKIT/Spinner` | 193 |
| `DS/Notifications/NotificationsManagerViewOnScreen` | 160 | `DS/UIKIT/Scroller` | 180 |
| `DS/Controls/Loader` | 152 | `DS/UIKIT/DropdownMenu` | 165 |
| `DS/Controls/Abstract` | 150 | `DS/UIKIT/SuperModal` | 145 |
| `DS/Controls/ButtonGroup` | 112 | `DS/UIKIT/Input/Select` | 125 |
| `DS/Windows/Panel` | 85 | `DS/UIKIT/Form` | 89 |
| `DS/Controls/ModalContainer` | 80 | `DS/UIKIT/Iconbar` | 77 |
| `DS/Controls/ProgressBar` | 76 | `DS/UIKIT/Popover` | 74 |
| `DS/Controls/Editor` | 75 | | |
| `DS/Controls/Label`, `Popup`, `Expander` | 69, 68, 66 | | |

::: warning DS/Controls/TooltipModel 은 쓰지 않습니다
`DS/Controls/TooltipModel` 은 불러올 때마다 콘솔에 `'DS/Controls/TooltipModel' is deprecated, use 'DS/Core/TooltipModel' instead.` 오류를 찍고 `DS/Core/TooltipModel` 을 그대로 돌려줍니다 (2025, 2026 동일). 새 코드는 `DS/Core/TooltipModel` 을 쓰거나, 아예 `tooltipInfos: { shortHelp: '...' }` 처럼 일반 객체를 넘깁니다.
:::

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [WebUX 컨트롤](/controls/webux-controls) | 공통 사용법, Button, Toggle, ButtonGroup, LineEditor, Editor, ComboBox, DatePicker, TweakerDate, Label, Expander, Popup, ProgressBar, Loader |
| [콤보박스에 서버 목록 넣기](/controls/combobox-list) | 콤보박스 목록을 API 에서 받아 넣는 가장 간단한 방법. 단독 콤보박스와 그리드 셀 콤보, 화면을 열 때 받기와 드롭다운을 열 때 받기, 꼭 알아 둘 세 가지 |
| [서식 있는 글 편집기 (CKEditor)](/controls/rich-text) | 굵게, 목록, 링크, 표가 들어가는 글 입력. OOTB 가 쓰는 CKEditor 4 를 함수 몇 개로 쓰는 레시피, 원본만으로 쓸 때 꼭 넣을 설정 |
| [입력 컨트롤](/controls/input-controls) | SpinBox, Slider, SelectionChips, SelectionChipsEditor, Find, FilePicker, 터치 키패드(Decorator), 예전 UWA 컨트롤 |
| [레이아웃 컨트롤](/controls/layout) | Accordeon, Tab, TabBar, Toolbar, Breadcrumb, GroupBox, Flyout, Scroller, Stack, LayerSet, Deck, Stepper, DropdownButton, ModeChooser |
| [색상, 표시 컨트롤](/controls/display-controls) | ColorPicker, ColorChooser, ColorPalette, Gauge, Timeline, Tooltip, 2026 툴팁 화면과 UserCard |
| [목록, 트리, 타일 뷰](/controls/collection-views) | Responsive 타일 / 썸네일 카드, TreeBase, Tree, Tile, 옛 ThumbnailView / TileView |
| [확장 컨트롤 (ControlsEx)](/controls/controls-ex) | Card, IDCard, LoadingPanel, CodeMirror, PathExplorer, Wizard, MagnitudeEditor |
| [다이얼로그](/controls/dialog) | 무엇으로 띄울까 (Dialog / UIKIT / TransientWidget / UWA), Dialog 열기 / 닫기, 표준 버튼, OOTB 패턴, ImmersiveFrame, Panel |
| [보조 함수 모음 (DialogUtils)](/controls/dialog-utils) | 다이얼로그를 한 줄로 띄우는 보조 함수 3개 (확인 묻기, 내용을 넣은 창, 목록에서 고르기). 틀, `확인` / `취소` 단추, 닫힐 때 정리를 알아서 처리 |
| [그리드 고르기 창 (gridDialog)](/controls/grid-dialog) | 다이얼로그 안 그리드에서 행을 고르고 `확인` / `취소` 단추 함수로 받는 레시피. OOTB 와 같은 크기와 정리 |
| [정보 보기 창 (infoDialog)](/controls/info-dialog) | 다이얼로그에 `라벨 : 값` 을 테두리 없는 두 칸 표로 보여 주는 레시피. `닫기` 단추 하나 |
| [UIKIT](/controls/uikit) | Mask, Button, Text, Toggle, Select, Alert, Modal, SuperModal, Tooltip, Popover, Spinner, Scroller, DropdownMenu, Iconbar, Form |
| [알림 메시지](/controls/notifications) | 화면 오른쪽 위에 뜨는 알림 (Notifications) |
| [WebUX 컨트롤 API](/controls/api/webux-controls) | 컨트롤별 속성, 기본값, 이벤트 |
| [창 묶기, 붙이기, 위치 저장](/controls/window-layout) | Panel 탭 묶기 / 풀기, dockWindow, identifier 위치 저장, 2026 다시 묻지 않음, ImmersiveWindow, WindowManager |
| [분할 레이아웃 (DockingElement)](/controls/docking-element) | 3단 레이아웃, 접기 / 크기 / 숨기기, 접힘 상태 저장, 탭, 접기 막대 모양 |
| [속성 패널 (EditPropWidget)](/controls/properties-panel) | 생성 옵션, typeOfDisplay / selectionType, initDatas 모델, 이벤트, 저장 REST, 탭과 직접 만든 탭, 여러 객체, 정리, OOTB 정보 창 (ENOLCMT_AP), 팝업 / 도킹형, 2026 변경 |
| [ENOVIA 공용 화면 틀 (ENOX)](/controls/enox-components) | ENOXTriptych 3단 화면, 시작 패널, ENOFloatingPanel, LinkManager / WidgetLink, ENOXIDCard, ENOXEmptyContent, W3DX Skeleton, LevelSelector |
| [메뉴 (DS/Menu)](/controls/menu) | Menu.show, 항목 형식, 체크 / 라디오, 하위 메뉴, 키보드, ContextualMenu, UIKIT DropdownMenu 와 고르기 |
| [자동완성 입력 (WUXAutoComplete)](/controls/autocomplete) | 하나 / 여러 개 고르기, 서버 검색, TreeDocument 후보, 자유 입력과 칩, 비슷한 것과 고르기 |
| [Windows API](/controls/api/windows) | Window, Dialog, Panel, ImmersiveWindow, WindowGroup, ImmersiveFrame, DockingElement, WindowManager 속성, 메서드, 이벤트, 열거형, localStorage 키 |
| [UIKIT API](/controls/api/uikit) | UIKIT 모듈별 옵션, 메서드, 이벤트 |
| [입력](/controls/api/input-controls) · [레이아웃](/controls/api/layout) · [색상, 표시](/controls/api/display-controls) · [목록, 트리, 타일 뷰](/controls/api/collection-views) API | 그룹별 컨트롤 속성, 기본값, 이벤트, 메서드 |
