# 화면 컨트롤 개요 <Badge type="info" text="원본 분석" />

화면 컨트롤은 버튼, 입력란, 다이얼로그, 로딩 표시, 알림 메시지처럼 화면을 구성하는 UI 요소입니다. ENOVIA 에는 역할이 같은 컨트롤이 **두 계열** 있습니다.

| 계열 | 모듈 | 모양 | 만드는 방식 |
| --- | --- | --- | --- |
| WebUX | `DS/Controls/*`, `DS/Windows/*`, `DS/Notifications/*` | `wux-` 로 시작하는 클래스 | `new Button({ label })` 후 `btn.label = ...` 처럼 속성으로 다룸 |
| UIKIT | `DS/UIKIT/*` | Bootstrap 과 비슷한 클래스 (`btn`, `form-control`, `modal`) | `new Button({ value })` 후 `btn.setValue(...)` 처럼 메서드로 다룸 |

`DS/Controls` 안에도 예외가 있습니다. `Gauge`, `Timeline`, `TreeBase`, `Scroller` 같은 예전 컨트롤은 `UWA/Controls/Abstract` 를 상속해서 속성 대입으로 값을 바꿀 수 없고 메서드로 다룹니다. 이런 컨트롤은 각 설명에 따로 적었습니다.

샘플: [ControlsSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/ControlsSample)

## 쓸 컨트롤 고르기

| 하고 싶은 일 | 권장 | 대안 (UIKIT) | 문서 |
| --- | --- | --- | --- |
| 버튼 | `DS/Controls/Button` | `DS/UIKIT/Input/Button` | [WebUX 컨트롤](/controls/webux-controls#button) |
| 체크박스, 스위치, 라디오 | `DS/Controls/Toggle` | `DS/UIKIT/Input/Toggle` | [WebUX 컨트롤](/controls/webux-controls#toggle) |
| 한 줄 / 여러 줄 입력 | `DS/Controls/LineEditor`, `Editor` | `DS/UIKIT/Input/Text` | [WebUX 컨트롤](/controls/webux-controls#lineeditor-editor) |
| 선택 목록 | `DS/Controls/ComboBox` | `DS/UIKIT/Input/Select` | [WebUX 컨트롤](/controls/webux-controls#combobox) |
| 날짜, 날짜와 시간 | `DS/Controls/DatePicker`, `DS/Tweakers/TweakerDate` | `DS/UIKIT/Input/Date` (날짜만) | [WebUX 컨트롤](/controls/webux-controls#날짜-datepicker-tweakerdate) |
| 숫자 입력, 슬라이더 | `DS/Controls/SpinBox`, `Slider` | `DS/UIKIT/Input/Number` (숫자 입력만) | [입력 컨트롤](/controls/input-controls) |
| 칩 (태그) 입력, 찾기, 파일 선택 | `DS/Controls/SelectionChipsEditor`, `Find`, `FilePicker` | `DS/UIKIT/Input/File` (파일 선택만) | [입력 컨트롤](/controls/input-controls) |
| 펼침 목록, 탭, 툴바, 경로 표시 | `DS/Controls/Accordeon`, `Tab`, `Toolbar`, `Breadcrumb` | `DS/UIKIT/Accordion` (펼침 목록), `Iconbar` (툴바) | [레이아웃 컨트롤](/controls/layout) |
| 색상 선택 | `DS/Controls/ColorPicker`, `ColorChooser` | - | [색상, 표시 컨트롤](/controls/display-controls) |
| 게이지, 타임라인 | `DS/Controls/Gauge`, `Timeline` | - | [색상, 표시 컨트롤](/controls/display-controls) |
| 타일 / 썸네일 카드, 간단한 트리 | `DS/Controls/ResponsiveTileView`, `TreeBase` | - | [목록, 트리, 타일 뷰](/controls/collection-views) |
| 객체 카드, 로딩 패널, 코드 편집기 | `DS/ControlsEx/*` | - | [확장 컨트롤](/controls/controls-ex) |
| 단계별 입력 (마법사) | `DS/ControlsEx/Wizard`, 버튼이 있는 창은 `DS/WindowsEx/WizardDialog` <Badge type="warning" text="2026" /> | - | [Wizard](/controls/controls-ex#wizard), [WizardDialog](/controls/controls-ex#wizarddialog-로-감싸기) |
| 서식 있는 텍스트 편집 | `DS/CKEditor/CKEditor` (CKEditor 4), 2026 `DS/WUXRichText/CKEditor` (CKEditor 5) | - | [서식 있는 텍스트 편집기](/controls/rich-text) |
| 모달 다이얼로그 | `DS/Windows/Dialog` | `DS/UIKIT/Modal`, `SuperModal` | [다이얼로그](/controls/dialog) |
| 목록에서 행을 골라 받는 창 | `DS/Windows/Dialog` + `DS/DataGridView/DataGridView` (레시피) | - | [그리드 선택 창](/controls/grid-dialog) |
| 확인 / 취소 묻기 | `DS/Windows/Dialog` + 버튼 2개 | `SuperModal.confirm` | [다이얼로그](/controls/dialog#확인-취소-묻기) · [DialogUtils](/controls/dialog-utils#확인-취소-묻기) |
| 패널 탭 묶기, 가장자리에 붙이기, 창 위치 저장 | `DS/Windows/Panel`, `ImmersiveFrame` | - | [창 묶기, 붙이기, 위치 저장](/controls/window-layout) |
| 왼쪽 / 가운데 / 오른쪽 분할 화면 | `DS/Windows/DockingElement` | - | [분할 레이아웃](/controls/docking-element) |
| ENOVIA 앱과 같은 3단 화면, 떠 있는 패널, 빈 화면 안내 | `DS/ENOXTriptych/js/ENOXTriptych`, `DS/ENOFloatingPanel/ENOFloatingPanel` | - | [ENOVIA 공용 컴포넌트](/controls/enox-components) |
| 객체 속성 보기 / 편집 화면 (OOTB 정보 화면) | `DS/EditPropWidget/EditPropWidget` | - | [속성 패널](/controls/properties-panel) |
| 드롭다운 메뉴, 오른쪽 클릭 메뉴 | `DS/Menu/Menu`, `ContextualMenu` | `DS/UIKIT/DropdownMenu` | [메뉴](/controls/menu) |
| 입력하며 고르기 (사람, 객체 찾기) | `DS/WUXAutoComplete/AutoComplete` | `DS/UIKIT/Autocomplete` | [자동 완성 입력](/controls/autocomplete) |
| 다른 앱 화면을 창으로 열기 | `DS/TransientWidget/TransientWidget` | - | [TransientWidget](/widget/transient-widget) |
| 로딩 표시 (처리하는 동안 화면 덮기) | `DS/Controls/ModalLoader` | `DS/UIKIT/Mask` | [WebUX 컨트롤](/controls/webux-controls#loader-modalloader), [UIKIT](/controls/uikit#mask) |
| 저장 완료 같은 짧은 알림 | `DS/Notifications/*` | `DS/UIKIT/Alert` | [알림 메시지](/controls/notifications) |
| 툴팁 | 컨트롤의 `tooltipInfos` | `DS/UIKIT/Tooltip` | [WebUX 컨트롤](/controls/webux-controls#툴팁) |
| 값을 편집하는 입력란 (그리드와 같은 모양) | Tweakers | - | [편집기 단독 사용](/tweakers/standalone) |

정리하면 아래와 같습니다.

- **새로 만드는 화면은 WebUX 를 씁니다.** DataGridView, Tweakers, Dialog 가 모두 WebUX 컨트롤로 만들어져 있어 함께 써도 모양과 동작(포커스, 터치 모드, 툴팁)이 통일됩니다.
- UIKIT 은 UWA 컨트롤(`UWA/Controls/Abstract`)을 상속해 만든 계열입니다. 2026 에도 들어 있지만 새로 생긴 것은 `rounded` 옵션(`Input`, `Input/Button`, `Iconbar`), `Input/Button` 의 `lite` 모양, `Input/ButtonGroup` 에서 가로로 놓은 `lite` 버튼 2 개 사이의 구분선, 이미지 주소도 아이콘으로 받는 `Input/IconButton` 정도입니다. WebUX 쪽은 2026 에서 코드가 ES 클래스로 다시 빌드되었고 속성과 컨트롤(`Stepper`, `ModeChooser` 등)이 늘었습니다.
- UIKIT 의 `Mask` 와 `Alert` 는 코드 한두 줄로 띄울 수 있어서 OOTB 에서도 많이 씁니다. 기존 코드를 고칠 때는 그 화면이 쓰는 계열을 따릅니다.

::: tip Tweakers 와의 관계
Tweakers(`TweakerString` ...)는 `LineEditor`, `ComboBox`, `Toggle` 같은 WebUX 컨트롤을 감싸서 "값 타입별 편집기" 로 만든 것입니다. 값 타입(문자열, 숫자, 날짜, 목록)이 정해진 입력란이면 Tweakers 가 더 편합니다. 버튼, 다이얼로그, 자유로운 화면 조립에는 이 섹션의 컨트롤을 씁니다.
:::

## 두 계열의 차이

같은 "버튼" 이라도 옵션 이름과 사용법이 다릅니다. 두 계열을 함께 쓸 때 가장 많이 틀리는 부분입니다.

| | WebUX (`DS/Controls/Button`) | UIKIT (`DS/UIKIT/Input/Button`) |
| --- | --- | --- |
| 라벨 | `label: '저장'` | `value: '저장'` |
| 강조 | `emphasize: 'primary'` | `className: 'primary'` (`btn-primary` 로 바뀜) |
| 아이콘 | `icon: { iconName: 'floppy', fontIconFamily: WUXManagedFontIcons.Font3DS }` | `icon: 'floppy'` (`fonticon-floppy` 로 바뀜) |
| 클릭 | `onClick: fn` 또는 `addEventListener('buttonclick', fn)` | `events: { onClick: fn }` 또는 `addEvent('onClick', fn)` |
| 핸들러 인자 | 브라우저 이벤트. `e.dsModel` 이 버튼 | 브라우저 이벤트 |
| 값 바꾸기 | `btn.label = '수정'` | `btn.setValue('수정')` |
| 비활성 | `btn.disabled = true` | `btn.setDisabled(true)` / `btn.disable()` |
| 화면에 추가 / 정리 | `inject(el)` / `destroy()` | `inject(el)` / `destroy()` |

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
- WebUX: 생성자 옵션 중 `publishedProperties` 에 있는 키만 반영됩니다. 대소문자도 맞아야 합니다. `new ProgressBar({ statusflag: false })` 처럼 쓰면 `statusFlag` 로 읽지 않아 퍼센트 숫자가 그대로 표시됩니다.
- UIKIT: 옵션은 `this.options` 에 그대로 들어가므로 오타도 저장만 되고 아무 일도 일어나지 않습니다.

넣을 수 있는 키는 [WebUX 컨트롤 API](/controls/api/webux-controls), [UIKIT API](/controls/api/uikit) 에 있습니다.
:::

## 불러오기와 CSS

| 계열 | CSS |
| --- | --- |
| WebUX (`DS/Controls`, `DS/Windows`, `DS/Notifications`) | `DS/Core/Core`, `DS/Controls/ModalContainer` 가 `css!DS/Core/wux.css` 를 불러옵니다. 어떤 모듈을 불러왔는지에 따라 늦게 적용되거나 빠질 수 있으므로 단독 HTML 에서는 `Core/wux.css` 를 직접 연결합니다. Windows, Notifications 의 모양도 이 파일에 있습니다. |
| UIKIT | 스스로 CSS 를 불러오지 않습니다. 위젯 밖 단독 HTML 에서는 `UIKIT/UIKIT.css` 를 직접 연결합니다. |

```html
<link rel="stylesheet" type="text/css" href="../Core/wux.css" />
<link rel="stylesheet" type="text/css" href="../UIKIT/UIKIT.css" />
<script type="text/javascript" src="../AmdLoader/AmdLoader.js"></script>
```

## OOTB 가 많이 쓰는 모듈

2025 의 OOTB 소스(`webapps`)에서 많이 쓰는 순서입니다. 위에 있는 것부터 익히면 기존 코드를 읽기 쉽습니다.

| 순서 | WebUX | UIKIT |
| --- | --- | --- |
| 1 | `DS/Controls/Button` | `DS/UIKIT/Mask` |
| 2 | `DS/Windows/Dialog` | `DS/UIKIT/Input/Button` |
| 3 | `DS/Windows/ImmersiveFrame` | `DS/UIKIT/Tooltip` |
| 4 | `DS/Controls/Toggle` | `DS/UIKIT/Alert` |
| 5 | `DS/Controls/TooltipModel` | `DS/UIKIT/Modal` |
| 6 | `DS/Controls/ComboBox` | `DS/UIKIT/Input/Text` |
| 7 | `DS/Controls/LineEditor` | `DS/UIKIT/Input/Toggle` |
| 8 | `DS/Notifications/NotificationsManagerUXMessages` | `DS/UIKIT/Spinner` |
| 9 | `DS/Notifications/NotificationsManagerViewOnScreen` | `DS/UIKIT/Scroller` |
| 10 | `DS/Controls/Loader` | `DS/UIKIT/DropdownMenu` |
| 11 | `DS/Controls/Abstract` | `DS/UIKIT/SuperModal` |
| 12 | `DS/Controls/ButtonGroup` | `DS/UIKIT/Input/Select` |
| 13 | `DS/Windows/Panel` | `DS/UIKIT/Form` |
| 14 | `DS/Controls/ModalContainer` | `DS/UIKIT/Iconbar` |
| 15 | `DS/Controls/ProgressBar` | `DS/UIKIT/Popover` |
| 16 | `DS/Controls/Editor` | |
| 17 | `DS/Controls/Label`, `Popup`, `Expander` | |

::: warning DS/Controls/TooltipModel 은 쓰지 않습니다
`DS/Controls/TooltipModel` 을 불러오면 콘솔에 `'DS/Controls/TooltipModel' is deprecated, use 'DS/Core/TooltipModel' instead.` 오류가 출력되고 `DS/Core/TooltipModel` 이 그대로 반환됩니다 (2025, 2026 동일). 새 코드는 `DS/Core/TooltipModel` 을 쓰거나, 아예 `tooltipInfos: { shortHelp: '...' }` 처럼 일반 객체를 전달합니다.
:::

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [WebUX 컨트롤](/controls/webux-controls) | 공통 사용법, Button, Toggle, ButtonGroup, LineEditor, Editor, ComboBox, DatePicker, TweakerDate, Label, Expander, Popup, ProgressBar, Loader |
| [콤보박스에 서버 목록 넣기](/controls/combobox-list) | 콤보박스 목록을 API 에서 받아 넣는 가장 간단한 방법. 단독 콤보박스와 그리드 셀 콤보, 화면을 열 때 받기와 드롭다운을 열 때 받기, 꼭 알아 둘 세 가지 |
| [서식 있는 텍스트 편집기 (CKEditor)](/controls/rich-text) | 굵게, 목록, 링크, 표가 들어가는 텍스트 입력. OOTB 가 쓰는 CKEditor 4 를 함수 몇 개로 쓰는 레시피, 레시피 없이 CKEditor 를 직접 쓸 때 꼭 넣을 설정 |
| [입력 컨트롤](/controls/input-controls) | SpinBox, Slider, SelectionChips, SelectionChipsEditor, Find, FilePicker, 터치 키패드(Decorator), 예전 UWA 컨트롤 |
| [레이아웃 컨트롤](/controls/layout) | Accordeon, Tab, TabBar, Toolbar, Breadcrumb, GroupBox, Flyout, Scroller, Stack, LayerSet, Deck, Stepper, DropdownButton, ModeChooser |
| [색상, 표시 컨트롤](/controls/display-controls) | ColorPicker, ColorChooser, ColorPalette, Gauge, Timeline, Tooltip, 2026 툴팁 화면과 UserCard |
| [목록, 트리, 타일 뷰](/controls/collection-views) | Responsive 타일 / 썸네일 카드, TreeBase, Tree, Tile, 예전 ThumbnailView / TileView |
| [확장 컨트롤 (ControlsEx)](/controls/controls-ex) | Card, IDCard, LoadingPanel, CodeMirror, PathExplorer, Wizard, MagnitudeEditor |
| [다이얼로그](/controls/dialog) | 다이얼로그 띄우는 방법 고르기 (Dialog / UIKIT / TransientWidget / UWA), Dialog 열기 / 닫기, 표준 버튼, OOTB 패턴, ImmersiveFrame, Panel |
| [보조 함수 모음 (DialogUtils)](/controls/dialog-utils) | 다이얼로그를 한 줄로 띄우는 보조 함수 3개 (확인 묻기, 내용을 넣은 창, 목록에서 고르기). `ImmersiveFrame` 만들기, `확인` / `취소` 버튼, 닫힐 때 정리를 대신 처리 |
| [그리드 선택 창 (gridDialog)](/controls/grid-dialog) | 다이얼로그 안 그리드에서 행을 고르고 `확인` / `취소` 버튼 함수로 받는 레시피. OOTB 와 같은 크기와 정리 |
| [정보 표시 창 (infoDialog)](/controls/info-dialog) | 다이얼로그에 `라벨 : 값` 을 테두리 없는 두 열짜리 표로 보여 주는 레시피. `닫기` 버튼 하나 |
| [UIKIT](/controls/uikit) | Mask, Button, Text, Toggle, Select, Alert, Modal, SuperModal, Tooltip, Popover, Spinner, Scroller, DropdownMenu, Iconbar, Form |
| [알림 메시지](/controls/notifications) | 화면 오른쪽 위에 뜨는 알림 (Notifications) |
| [WebUX 컨트롤 API](/controls/api/webux-controls) | 컨트롤별 속성, 기본값, 이벤트 |
| [창 묶기, 붙이기, 위치 저장](/controls/window-layout) | Panel 탭 묶기 / 풀기, dockWindow, identifier 위치 저장, 2026 다시 묻지 않음, ImmersiveWindow, WindowManager |
| [분할 레이아웃 (DockingElement)](/controls/docking-element) | 3단 레이아웃, 접기 / 크기 / 숨기기, 접힘 상태 저장, 탭, 접기 막대 모양 |
| [속성 패널 (EditPropWidget)](/controls/properties-panel) | 생성 옵션, typeOfDisplay / selectionType, initDatas 모델, 이벤트, 저장 REST, 탭과 직접 만든 탭, 여러 객체, 정리, OOTB 정보 창 (ENOLCMT_AP), 팝업 / 도킹형, 2026 변경 |
| [ENOVIA 공용 컴포넌트 (ENOX)](/controls/enox-components) | ENOXTriptych 3단 화면, 시작 패널, ENOFloatingPanel, LinkManager / WidgetLink, ENOXIDCard, ENOXEmptyContent, W3DX Skeleton, LevelSelector |
| [메뉴 (DS/Menu)](/controls/menu) | Menu.show, 항목 형식, 체크 / 라디오, 하위 메뉴, 키보드, ContextualMenu, UIKIT DropdownMenu 와 비교 |
| [자동 완성 입력 (WUXAutoComplete)](/controls/autocomplete) | 하나 / 여러 개 고르기, 서버 검색, TreeDocument 후보, 자유 입력과 칩, 비슷한 컨트롤과 비교 |
| [아이콘 목록](/controls/icons) | 위젯에서 쓸 수 있는 글꼴 아이콘 전체. 글꼴별로 모양을 보고 이름으로 검색 |
| [Windows API](/controls/api/windows) | Window, Dialog, Panel, ImmersiveWindow, WindowGroup, ImmersiveFrame, DockingElement, WindowManager 속성, 메서드, 이벤트, 열거형, localStorage 키 |
| [UIKIT API](/controls/api/uikit) | UIKIT 모듈별 옵션, 메서드, 이벤트 |
| [입력](/controls/api/input-controls) · [레이아웃](/controls/api/layout) · [색상, 표시](/controls/api/display-controls) · [목록, 트리, 타일 뷰](/controls/api/collection-views) API | 그룹별 컨트롤 속성, 기본값, 이벤트, 메서드 |
