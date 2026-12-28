---
title: 확장 컨트롤 (ControlsEx)
---

# 확장 컨트롤 (ControlsEx) <Badge type="info" text="원본 분석" />

`DS/ControlsEx/*` 는 `DS/Controls/*` 의 기본 컨트롤을 조합해 만든 컨트롤입니다. 카드, 객체 헤더(IDCard), 진행 표시 패널, 코드 편집기, 트리 경로 탐색기가 있고 2026 에는 단계 마법사(Wizard)와 단위 입력란(MagnitudeEditor)이 추가되었습니다. 모두 `Abstract` 를 상속하므로 만들기, 속성 읽기와 쓰기, 이벤트 받기는 [WebUX 컨트롤 공통 사용법](/controls/webux-controls#공통-사용법) 과 같습니다.

## 한눈에 보기

| 모듈 | 용도 | 부모 | OOTB 에서 쓰는 모듈 |
| --- | --- | --- | --- |
| `DS/ControlsEx/Card` | 그림, 제목, 배지, 명령 버튼을 담은 카드 | 2025 `Abstract`, 2026 `DS/Controls/BaseCard` | TweakersEx (링크 값을 카드로 보여 줄 때) |
| `DS/ControlsEx/IDCard` | 객체 헤더 (배너, 그림, 제목, 상태 콤보, 명령, 접기) | `Abstract` | ENOProjectMgmtCommonComponents. ENONextGenFilterUX 는 불러오기만 함. 2026 에 DELReactControls 추가 |
| `DS/ControlsEx/LoadingPanel` | 진행 막대, 문구, 일시정지 / 중지 버튼이 있는 패널 | `Abstract` | ENOCollabRouteTask, VCXWebKernel, WebInfraUI, DELWebUXControls, ModelLoader_3dwb. 2026 에 IssueManagement, CfgEffectivityCommands, DELReactControls 추가 |
| `DS/ControlsEx/CodeMirror` | CodeMirror 5.47 코드 편집기 | `Abstract` | TweakersEx (TweakerCode) |
| `DS/ControlsEx/PathExplorer` | TreeDocument 노드 경로 (Breadcrumb + 트리 팝업) | `Abstract` | TweakersEx (TweakerPath) |
| `DS/ControlsEx/Wizard` <Badge type="warning" text="2026" /> | 단계 표시(Stepper)와 단계별 내용 | `Abstract` | WindowsEx (WizardDialog) |
| `DS/ControlsEx/MagnitudeEditor` <Badge type="warning" text="2026" /> | 단위가 붙은 숫자 입력란 (`12 mm`) | `Abstract` | 쓰지 않음 |

이 페이지의 이벤트 표에서는 크기가 바뀔 때 내부용으로 발생하는 `dimensionsChanged` 를 뺐습니다.

## 불러오기와 CSS

ControlsEx 폴더에는 CSS 파일이 없습니다. 스타일은 모두 `Core/wux.css` 에 들어 있습니다 (`.wux-controls-card`, `.wux-controls-idcard`, `.wux-idcard-*`, `.wux-controls-loading-panel-*`, `.wux-controls-pathexplorer-*`, `.wux-controls-codemirror`, 2026 의 `.wux-controls-wizard-*`, `.wux-controls-magnitudeEditor`).

| 필요한 것 | 불러오는 방법 |
| --- | --- |
| `Core/wux.css` | 각 모듈이 `DS/Controls/Abstract` 를 불러오고, 그 안의 `DS/Core/Core` 가 `css!DS/Core/wux.css` 를 불러옵니다. 단독 HTML 에서는 [다른 WebUX 컨트롤](/controls/#불러오기와-css) 처럼 직접 불러옵니다 |
| `ControlsEx/assets/nls/translation_*.json` | IDCard (정보, 홈, 펼치기, 접기 툴팁), Wizard, MagnitudeEditor 가 `i18n!` 으로 불러옵니다. 따로 할 일은 없습니다 |
| `CodeMirrorV5.47/` | CodeMirror 컨트롤이 만들어질 때 `WebappsUtils.getWebappsBaseUrl()` 아래의 js, css 를 자동으로 불러옵니다 |

## Card

`DS/ControlsEx/Card` 는 항목 하나를 그림, 제목, 부제, 설명, 배지, 명령 아이콘으로 요약해 보여 주는 카드입니다. 값을 준 부분만 화면에 표시되고, `undefined` 로 되돌리면 그 부분이 사라집니다. 배지는 `DS/Controls/BadgesContainer`, 명령은 [GeneratedToolbar](/tweakers/generated-toolbar) 로 그립니다.

```js
require(['DS/ControlsEx/Card'], function (Card) {
  const card = new Card({
    picture: '../assets/images/part.png',
    titleIcon: { iconName: 'folder', fontIconFamily: WUXManagedFontIcons.Font3DS },
    titleText: 'PRT-0001',
    subtitle: '브라켓',
    description: '알루미늄 브라켓. 고정 구멍 2개',
    descriptionHeight: 2,
    badges: [{ text: 'RELEASED', emphasize: 'success' }],
    actions: [
      { label: '수정', icon: { iconName: 'pencil', fontIconFamily: WUXManagedFontIcons.Font3DS }, value: function () { console.log('수정'); } },
      { label: '삭제', icon: { iconName: 'trash', fontIconFamily: WUXManagedFontIcons.Font3DS }, value: function () { console.log('삭제'); } }
    ],
    mainAction: { url: 'https://example.com/part/PRT-0001', target: '_blank' }
  }).inject(document.getElementById('cards'));

  card.addEventListener('onActionsReady', function () { console.log('명령 툴바 준비'); });
  card.description = '설명 변경';
});
```

### 제목 누르기 (mainAction)

`mainAction` 은 **제목 줄을 누를 때만** 실행됩니다. 제목 줄은 `titleText` 나 `titleIcon` 이 있을 때 생깁니다. 실행되면 제목에 `visited` 속성이 붙어 방문한 링크처럼 색이 진해집니다.

| 형태 | 동작 |
| --- | --- |
| `function () {}` | 인자 없이 호출 |
| `{ func: fn, argument: {...} }` | `fn(argument 복사본)` |
| `{ module: 'DS/앱/모듈', func: '함수이름', argument: {...} }` | 모듈을 `require` 해서 그 함수를 호출 |
| `'https://...'` | 새 창(`_blank`)으로 열기 |
| `{ url, target, parameters }` | `url` 뒤에 `parameters` 문자열(`?id=1` 등)을 그대로 붙여 `target` 에 열기. `target` 은 `_blank` (기본), `_self`, `_parent`, `_top`, 프레임 이름 |

그리드와 편집기가 링크 값을 카드로 보여 줄 때도 이 Card 를 씁니다 ([타입 표](/datagridview/api/type-representation#링크-사용자-기타)의 `card`, `urlAsCard`). 이때 링크 값에 넣은 `func` / `module` / `argument` 또는 `url` / `target` / `parameters` 가 `mainAction` 이 됩니다.

### 배지와 명령 형식

`badges` 항목 (BadgesContainer 의 `value` 로 그대로 전달):

| 키 | 설명 |
| --- | --- |
| `text` | 배지에 표시할 텍스트. `null` 이면 아이콘만 |
| `icon` | 아이콘 |
| `emphasize` | 색 ([Label](/controls/webux-controls#label) 과 같은 값) |
| `tooltip` | 툴팁 객체 ([키 목록](/controls/webux-controls#툴팁)) |
| `callback(info)` | 누를 때 호출. `info` 는 `{ index, icon, text }` |

`actions` 항목 (`Utils.createToolbarItemsModelFromCommands` 가 툴바 항목으로 바꿈):

| 키 | 설명 |
| --- | --- |
| `label` | 툴팁 문구 |
| `icon` | 아이콘 |
| `value` | 누를 때 호출할 함수 (또는 GeneratedToolbar 의 [버튼 콜백](/tweakers/generated-toolbar#버튼-콜백) 값) |
| `disabled` | 비활성 |
| `children` | 하위 명령 배열. 있으면 메뉴 버튼이 되고, 하위 명령의 `label` 은 메뉴 항목의 문구가 됨 |

### 선택 표시

| | 2025 | 2026 |
| --- | --- | --- |
| 선택 표시를 켜는 속성 | `selectableFlag` | `selectionFeedbackFlag` |
| 체크 아이콘이 보이는 조건 | `picture` 가 있고 `selectableFlag` 가 `true` | `picture` 가 있고 `selectionFeedbackFlag` 가 `true` |
| 카드를 눌렀을 때 | `selectedFlag` 가 반대로 바뀜 | `selectFromUserInteractionFlag` 가 `true` (기본) 면 `selectedFlag` 가 반대로 바뀜 |
| 선택된 모양(요소의 `selected` 속성)이 되는 조건 | `selectableFlag` 와 `selectedFlag` 가 모두 `true` | `selectedFlag` 가 `true` |

::: warning 선택이 바뀌어도 이벤트가 없습니다
카드를 눌러 `selectedFlag` 가 바뀌어도 Card 는 아무 이벤트도 발생시키지 않습니다 (Card 가 발생시키는 이벤트는 `onActionsReady` 하나뿐). 선택 상태는 `card.selectedFlag` 로 읽습니다. 선택이 바뀔 때 할 일이 있으면 `card.getContent()` 의 `click` 이벤트에서 이 값을 읽습니다. 제목이나 명령 아이콘을 눌러도 `selectedFlag` 는 함께 바뀝니다.

2025 에서는 `selectableFlag: false` 인 카드도 누르면 `selectedFlag` 가 `true` 가 됩니다. 화면에는 아무 표시가 없으므로, 이런 카드에서는 `selectedFlag` 로 선택 여부를 판단하지 않습니다.
:::

::: warning 2026 에서 selectableFlag 가 없어졌습니다
2026 의 Card 는 `selectableFlag` 를 `selectionFeedbackFlag` 로 바꿨습니다. 2025 코드의 `selectableFlag: true` 는 2026 에서 무시됩니다. 또 2026 은 선택 표시를 켜지 않아도 누를 때마다 `selectedFlag` 가 바뀌고 테두리가 파랗게 변하므로, 선택이 필요 없는 카드는 `selectFromUserInteractionFlag: false` 를 지정합니다.
:::

선택과 상관없는 표시 규칙은 다음과 같습니다.

- `subtitle` 은 2025 에서는 제목(`titleText` 또는 `titleIcon`)이 있을 때만 보이고, 2026 에서는 제목이 없어도 보입니다.
- `descriptionHeight` 는 설명 영역의 높이를 줄 수로 정합니다 (CSS 변수 `--description-lines`). 넘치는 설명은 `...` 로 줄여 표시합니다. 0 ~ 10 이 아닌 값은 무시하고 이전 값을 유지합니다.
- `picture` 는 배경 이미지(`background-image: url(...)`)로 그립니다. 그림 영역을 꽉 채우므로 비율이 다르면 가장자리가 잘립니다.

### 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>activeFlag</code> | <code>boolean</code> | <code>false</code> | 왼쪽 위 모서리에 파란 삼각형을 표시해 강조 (요소에 <code>active</code> 속성이 붙음) |
| <code>selectableFlag</code> | <code>boolean</code> | <code>false</code> | 2025 만. 선택할 수 있는 카드로 표시 (체크 아이콘, 누르는 동안 테두리 강조) |
| <code>selectionFeedbackFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | 그림 위에 선택 체크 아이콘을 표시 |
| <code>selectedFlag</code> | <code>boolean</code> | <code>false</code> | 선택 상태 |
| <code>selectFromUserInteractionFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>true</code> | 눌러서 <code>selectedFlag</code> 를 바꿀지 |
| <code>orientation</code> | <code>string</code> | <code>'portrait'</code> | <code>portrait</code> (그림이 위), <code>landscape</code> (그림이 왼쪽). 다른 값은 <code>portrait</code> 로 처리 |
| <code>picture</code> | <code>string</code> | - | 그림 주소 |
| <code>titleIcon</code> | <code>object</code> | - | 제목 앞 아이콘 (<code>Dom.generateIcon</code> 형식) |
| <code>titleText</code> | <code>string</code> | - | 제목 |
| <code>subtitle</code> | <code>string</code> | - | 부제 |
| <code>description</code> | <code>string</code> | - | 설명 |
| <code>descriptionHeight</code> | <code>integer</code> | <code>1</code> | 설명 영역의 줄 수 0 ~ 10 |
| <code>badges</code> | <code>object[]</code> | - | 배지 목록 |
| <code>actions</code> | <code>Array&lt;WUX.CommandDefinitionModel&gt;</code> | - | 명령 아이콘 목록 |
| <code>mainAction</code> | <code>WUX.LinkDefinition &#124; WUX.FunctionDefinition</code> | - | 제목을 누를 때의 동작. 2026 에서는 부모 <code>BaseCard</code> 의 속성 |
| <code>highlightModel</code> <Badge type="warning" text="2026" /> | <code>object</code> | - | 제목, 부제, 설명에서 찾는 말을 강조 표시. 값은 <code>{ label: '찾는 말' }</code>. 카드를 만든 뒤에 바꾸면 부제에만 바로 반영됨. 부모 <code>BaseCard</code> 의 속성 |

### 이벤트

| 이벤트 | 시점 |
| --- | --- |
| <code>onActionsReady</code> | 명령 툴바(<code>actions</code>)가 처음 그려졌을 때 |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>addBadge(badge, index?)</code> | 배지 추가. <code>index</code> 를 생략하면 맨 뒤에 추가. <code>badges</code> 가 없으면 빈 배열을 먼저 만듦 |
| <code>refreshBadge(badge)</code> | 같은 객체를 찾아 다시 그림 (내용을 고친 뒤 호출) |
| <code>removeBadge(badge)</code> | 같은 객체를 찾아 지움 |
| <code>show()</code> / <code>hide()</code> | 표시 / 숨김. 2026 은 명령 툴바도 함께 처리 |

## IDCard

`DS/ControlsEx/IDCard` 는 객체 화면 맨 위에서 그 객체의 이름과 상태를 보여 주는 객체 헤더입니다. 배너, 그림, 제목, 부제, 설명, 배지, 그리고 오른쪽 툴바(상태 콤보, 사용자 명령, 정보 / 접기 / 홈 버튼)로 되어 있습니다. 툴바는 [GeneratedToolbar](/tweakers/generated-toolbar) 입니다. ENX 앱이 3단 화면과 함께 쓰는 객체 헤더는 `DS/ENOXIDCard/js/IDCard` 입니다 ([비교](/controls/enox-components#controlsex-idcard-와-비교)).

```js
require(['DS/ControlsEx/IDCard'], function (IDCard) {
  const idCard = new IDCard({
    identifier: 'partHeader',
    titleIcon: { iconName: 'folder', fontIconFamily: WUXManagedFontIcons.Font3DS },
    titleText: 'PRT-0001 브라켓',
    subTitle: 'Rev A',
    description: '알루미늄 브라켓',
    pictureSrc: '../assets/images/part.png',
    status: [
      { label: '작업중', value: 'IN_WORK', isSelected: true },
      { label: '검토중', value: 'REVIEW' }
    ],
    toolbarCommands: [
      { label: '수정', icon: { iconName: 'pencil', fontIconFamily: WUXManagedFontIcons.Font3DS }, value: function () { console.log('수정'); } }
    ],
    homeVisibleFlag: true
  }).inject(document.getElementById('header'));

  idCard.addEventListener('statusChange', function (e) { console.log('상태', e.options.value); });
  idCard.addEventListener('infoClicked', function (e) { console.log('정보 패널', e.dsModel.infoActivatedFlag); });
  idCard.addEventListener('foldClicked', function (e) { console.log('접힘', e.dsModel.isFoldedFlag); });
  idCard.addEventListener('homeClicked', function () { console.log('홈'); });
});
```

OOTB 의 프로젝트 관리 앱(ENOProjectMgmtCommonComponents)은 `new IDCard({ isFoldedFlag: true, infoVisibleFlag: true, identifier: '...' })` 로 빈 헤더를 먼저 만들고, 데이터를 받으면 `titleText`, `titleIcon`, `pictureSrc`, `subTitle` 을 채웁니다. `infoClicked` 이벤트에서 오른쪽 속성 패널을 엽니다. 객체 헤더와 탭을 모두 갖춘 OOTB 속성 화면이 필요하면 [속성 패널 (EditPropWidget)](/controls/properties-panel) 을 씁니다.

### 툴바 버튼과 접기

| 버튼 | 보이는 조건 | 누를 때 동작 |
| --- | --- | --- |
| 상태 콤보 | `status` 가 비어 있지 않을 때 | 고른 값으로 `setSelectedStatus(value)` 를 호출한 뒤 `statusChange` 발생 |
| 사용자 명령 | `toolbarCommands` 항목마다 | 항목의 `value` 함수 호출 |
| 정보 (`info`) | `infoVisibleFlag` (기본 `true`) | `infoActivatedFlag` 를 반대로 바꾸고 `infoClicked` 발생 |
| 접기 (`up-down-reduced` / `up-down-constrained`) | `isFoldableFlag` (기본 `true`) | `isFoldedFlag` 를 반대로 바꾸고 `foldClicked` 발생 |
| 홈 (`home`) | `homeVisibleFlag` (기본 `false`) | `homeClicked` 발생 |

- 접으면(`isFoldedFlag: true`) 배너, 설명, 배지가 숨겨지고, 제목은 한 줄로 줄며 부제가 그 바로 아래로 옮겨집니다. 요소에 `folded` 속성이 붙습니다.
- `status` 항목은 `{ label, value, isSelected }` 입니다. 콤보는 [TweakerString 콤보](/tweakers/editors#콤보) 로 그려집니다. `isSelected` 가 없으면 첫 항목이 선택된 것으로 표시됩니다.
- `toolbarCommands` 항목 형식은 Card 의 [`actions`](#배지와-명령-형식) 와 같습니다.
- 객체 헤더의 너비가 529px 이하면 그림을 숨기고 툴바를 점 세 개 아이콘 하나로 줄입니다. 이 아이콘을 누르면 나머지 버튼이 아래로 펼쳐집니다.
- 그보다 넓어도 툴바 전체 너비가 제목 줄(제목과 툴바가 놓인 줄)의 절반보다 크면 사용자 명령을 메뉴(chevron) 하나로 묶습니다.
- 제목이 세 줄 이상이 되거나 부제 / 설명이 잘리면 전체 내용을 툴팁으로 보여 줍니다.
- `titleIcon` 은 크기를 16px 로 지정해 `Dom.generateIcon` 으로 그립니다. 아이콘 주소는 `{ iconPath: '주소' }` 객체로 넣어야 하고, 문자열로 넣으면 아이콘이 보이지 않습니다.

::: warning setSelectedStatus 는 isSelected 가 있는 항목이 있어야 동작합니다
`setSelectedStatus(value)` 는 현재 `isSelected` 인 항목과 새로 선택할 항목을 둘 다 찾았을 때만 표시를 바꿉니다. 처음 `status` 에 `isSelected: true` 인 항목이 하나도 없으면 코드로 호출해도 아무 일도 일어나지 않고, `getSelectedStatus()` 는 계속 첫 항목을 반환합니다. 처음부터 한 항목에 `isSelected: true` 를 지정합니다.
:::

::: warning identifier 를 주면 접힘 / 정보 상태가 저장됩니다
`identifier` 가 빈 문자열이 아니면, 사용자가 접기 / 정보 버튼을 누를 때 그 상태를 `localStorage` 키 `wux-controlsex-idcard` 에 저장합니다. 다음에 같은 `identifier` 로 만들면 저장된 값이 생성 옵션의 `isFoldedFlag`, `infoActivatedFlag` 를 덮어씁니다. 매번 같은 상태로 열려야 하면 `identifier` 를 넣지 않거나 만든 뒤에 값을 다시 넣습니다. 코드로 바꾼 값은 저장하지 않습니다.
:::

### 끌어 놓기

`draggableFlag: true` 면 객체 헤더를 드래그해 다른 곳에 놓을 수 있습니다 (툴바에서 시작한 드래그는 막음). 드래그 이벤트마다 `onDragStart` / `onDrag` / `onDragEnd` 를 먼저 호출하고, 그 함수가 **참 값을 반환할 때만** 기본 동작 `onDragStartDefault` 등을 이어서 호출합니다. 함수를 넣지 않으면 기본 동작이 실행됩니다.

기본 `onDragStartDefault(e)` 는 세 가지를 합니다. `dataTransfer` 의 `Text` 에 아래 JSON 을 넣고(이미 `Text` 에 JSON 이 있으면 그 키가 우선), `effectAllowed` 를 `copyMove` 로 지정하고, `DragAndDropManager.storeGlobalData({ sourceIDCardUUID, titleText, subTitle, timestamp })` 를 호출합니다.

```js
{
  source: { uuid: idCard.identifier, amd: 'DS/ControlsEx/IDCard' },
  data: {
    'dswebux/x-controlsex.idcard.title+json': idCard.titleText,
    'dswebux/x-controlsex.idcard.subtitle+json': idCard.subTitle
  }
}
```

::: warning onDragStart 가 아무것도 반환하지 않으면 기본 동작이 실행되지 않습니다
`onDragStart: function (e) { ... }` 처럼 값을 반환하지 않으면 `undefined` 라서 `onDragStartDefault` 가 호출되지 않고 `dataTransfer` 가 비어 있게 됩니다. 기본 데이터도 넣으려면 `return true;` 를 씁니다.
:::

### 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>titleIcon</code> | <code>object</code> | <code>null</code> | 제목 앞 아이콘 (16px). 비우면 숨김 |
| <code>titleText</code> | <code>string</code> | <code>''</code> | 제목 |
| <code>bannerSrc</code> | <code>string</code> | <code>''</code> | 맨 위 배너 그림 주소. 접으면 숨김 |
| <code>pictureSrc</code> | <code>string</code> | <code>''</code> | 왼쪽 그림 주소 (4:3) |
| <code>subTitle</code> | <code>string</code> | <code>''</code> | 부제 (Card 와 달리 대문자 T) |
| <code>description</code> | <code>string</code> | <code>''</code> | 설명. 접으면 숨김 |
| <code>badges</code> | <code>object[]</code> | <code>[]</code> | 배지 ([Card 배지 형식](#배지와-명령-형식)). 접으면 숨김 |
| <code>status</code> | <code>object[]</code> | <code>[]</code> | 상태 콤보 항목 <code>{ label, value, isSelected }</code> |
| <code>toolbarCommands</code> | <code>object[]</code> | <code>[]</code> | 사용자 명령 |
| <code>isFoldedFlag</code> | <code>boolean</code> | <code>false</code> | 접힘 |
| <code>isFoldableFlag</code> | <code>boolean</code> | <code>true</code> | 접기 버튼 표시 |
| <code>identifier</code> | <code>string</code> | <code>''</code> | 읽기 전용 (생성 옵션으로만). 상태 저장 키, 드래그 데이터의 <code>uuid</code> |
| <code>infoVisibleFlag</code> | <code>boolean</code> | <code>true</code> | 정보 버튼 표시 |
| <code>homeVisibleFlag</code> | <code>boolean</code> | <code>false</code> | 홈 버튼 표시 |
| <code>infoActivatedFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 정보 버튼을 파란색(켜진 상태)으로 표시 (<code>highlightInfo</code> 클래스) |
| <code>draggableFlag</code> | <code>boolean</code> | <code>false</code> | 드래그 허용 |
| <code>onDragStart</code> / <code>onDrag</code> / <code>onDragEnd</code> | <code>function</code> | - | 드래그 콜백. 참 값을 반환하면 기본 동작도 실행 |
| <code>allowUnsafeHTML</code> <Badge type="warning" text="2026" /> | <code>object</code> | - | <code>{ title, subTitle, description }</code> 중 <code>true</code> 인 항목은 HTML 로 넣음 (기본은 <code>innerText</code>) |

### 이벤트

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>onReady</code> | 툴바가 그려지고 크기 맞춤이 끝났을 때. <code>toolbarCommands</code> 를 바꾼 뒤에도 다시 발생 | - |
| <code>statusChange</code> | 사용자가 상태 콤보에서 값을 골랐을 때 | <code>{ value }</code> |
| <code>infoClicked</code> | 정보 버튼을 눌렀을 때 (<code>infoActivatedFlag</code> 는 이미 바뀐 뒤) | - |
| <code>foldClicked</code> | 접기 버튼을 눌렀을 때 (<code>isFoldedFlag</code> 는 이미 바뀐 뒤) | - |
| <code>homeClicked</code> | 홈 버튼을 눌렀을 때 | - |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>getSelectedStatus()</code> | <code>isSelected</code> 항목의 <code>value</code>. 없으면 첫 항목의 <code>value</code> |
| <code>setSelectedStatus(value)</code> | 선택 항목 변경 (위 주의 참고). 이벤트는 발생하지 않음 |
| <code>onDragStartDefault(e)</code> | 기본 드래그 시작 동작 (위 JSON). <code>onDragDefault</code>, <code>onDragEndDefault</code> 는 빈 함수 |
| <code>show()</code> / <code>hide()</code> | 표시 / 숨김. 2026 은 툴바도 함께 처리 |
| <code>destroy()</code> | 크기 감시 해제 후 정리 |

## LoadingPanel

`DS/ControlsEx/LoadingPanel` 은 시간이 걸리는 작업의 진행 상황을 보여 주는 패널입니다. 진행 막대([ProgressBar](/controls/webux-controls#progressbar)), 안내 문구, 일시정지 / 재생 / 중지 버튼으로 되어 있습니다. ControlsEx 모듈 중에서 OOTB 가 가장 많이 쓰는 것입니다. 처음에는 숨겨져 있다가 `on()` 을 호출하면 1초에 걸쳐 나타나고 `off()` 를 호출하면 1초에 걸쳐 사라집니다 (`UWA/Fx` 투명도 애니메이션).

```js
require(['DS/ControlsEx/LoadingPanel'], function (LoadingPanel) {
  const panel = new LoadingPanel({
    shape: 'linear',
    width: '300px',
    info: '부품 목록을 불러오는 중...',
    showButtonsFlag: 'closeButtonOnly',
    modalFlag: true
  }).inject(widget.body);

  panel.on();
  panel.addEventListener('stop', function () { console.log('사용자가 중지'); });

  loadParts().then(function () {
    panel.value = 100;
  }).finally(function () {
    panel.off();
  });
});
```

요청이 실패해도 `off()` 를 호출해야 패널이 사라집니다. 그래서 위 예제는 `finally` 에서 호출합니다.

위 옵션은 2026 의 IssueManagement 가 목록을 불러올 때 쓰는 것과 같은 조합입니다. ENOCollabRouteTask 는 `shape: 'circular'`, `modalFlag: true` 로 만들고, `value = undefined` (계속 움직이는 막대. 진행률을 알 수 없을 때)를 넣은 뒤 `on()` 을 호출합니다.

### 켜고 끄기

| 호출 | 동작 |
| --- | --- |
| `on()` | 호출 횟수 +1. 처음(0 → 1)일 때만 나타나기 시작. 다 나타나면 `loadingPanelOn` 발생 |
| `off()` | 호출 횟수 -1 (0 보다 작아지지 않음). 0 이 되면 사라지기 시작. 다 사라진 뒤에도 0 이면 숨기고 `loadingPanelOff` 발생 |
| 중지 버튼 | 호출 횟수를 1 로 만들고 `stop` 발생. `autoCloseFlag` (기본 `true`) 면 이어서 `off()` 를 호출함 |

`on()` 을 두 번 호출했으면 `off()` 도 두 번 호출해야 사라집니다. 중지 버튼은 `autoCloseFlag` 가 `true` 면 호출 횟수와 상관없이 한 번에 닫습니다.

중지 버튼을 누른 패널은 다시 켜도 멈춘 모양(회색 막대와 재생 버튼)으로 남습니다. 중지 버튼이 있는 패널은 하나를 다시 쓰지 말고 작업마다 새로 만듭니다. IssueManagement 도 요청할 때마다 새로 만듭니다.

### 진행률과 문구

| 값 | 화면 |
| --- | --- |
| `value` 가 0 ~ 100 숫자 | 그 비율만큼 찬 막대와 퍼센트 |
| `value` 가 `undefined` 나 범위 밖 | 계속 움직이는 막대(진행률을 알 수 없을 때, `infiniteFlag`). 퍼센트는 숨김 |
| `info` 문자열 | 막대 아래에 문구로 표시. `shape: 'spinner'` 면 문구 뒤에 `(40%)` 를 붙임 |
| `info` 에 TreeDocument | 막대 아래에 트리(DataGridView, 헤더 없음)로 여러 줄 표시. `shape: 'linear'` 에서만 보임 |

`shape` 는 `linear`(가로 막대), `circular`(원), `spinner`(작은 움직이는 아이콘)입니다. `width` 는 `linear` 일 때만 패널 너비로 적용됩니다. `circular` 는 패널이 원만큼 좁아서 긴 문구가 `...` 로 잘립니다.

### 버튼

`showButtonsFlag` 는 타입이 `boolean` 이지만 문자열 `'closeButtonOnly'` 도 받습니다.

| 값 | 버튼 |
| --- | --- |
| `false` (기본) | 없음 |
| `true` | 일시정지(재생) + 중지 |
| `'closeButtonOnly'` | 중지만 |

일시정지를 누르면 막대 색이 `pause` 로 바뀌고 `playPause` (`isPaused: true`), 재생을 누르면 원래 `emphasize` 로 돌아오고 `playPause` (`isPaused: false`) 가 발생합니다. 패널은 모양만 바꿉니다. 실제 작업을 멈추고 다시 시작하고 취소하는 처리는 `playPause` 와 `stop` 이벤트를 받아 직접 구현해야 합니다.

::: warning 버튼의 buttonclick 은 패널 밖으로 전파되지 않습니다
패널은 내부 버튼의 `buttonclick` 전파를 막고, 대신 `playPause` / `stop` 을 발생시킵니다. 부모 요소에서 `buttonclick` 을 기다리지 말고 패널의 `stop` 이벤트를 받습니다. OOTB 의 WebInfraUI 는 `panel.elements._stopButton` 에 직접 리스너를 등록하지만, 내부 이름이라 버전이 바뀌면 동작하지 않을 수 있으므로 따라 하지 않습니다.
:::

::: warning 없는 옵션은 무시됩니다
퍼센트를 숨기려고 ProgressBar 의 `statusFlag: false` 를 전달해도 LoadingPanel 의 속성이 아니라서 아무 효과가 없습니다 (OOTB 의 VCXWebKernel 에도 이런 코드가 있음). 퍼센트 표시는 `value` 로만 정해집니다 (위 표).
:::

### 상속해서 쓰기

DELWebUXControls 의 DELProgressBar 는 `LoadingPanel.inherit({ publishedProperties: { steps, stepValue, ... } })` 로 단계 진행 막대를 만듭니다. `stepValue` 가 바뀔 때마다 `info` 에 `'2 / 5 | 단계 이름'` 형식의 문구를, `value` 에 앞 단계들의 가중치(`weight`) 합을 넣습니다. 상속해서 만드는 방법은 [컨트롤 직접 만들기](/controls/webux-controls#컨트롤-직접-만들기) 와 같습니다.

### 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>shape</code> | <code>string</code> | <code>'linear'</code> | <code>linear</code>, <code>circular</code>, <code>spinner</code> |
| <code>displayStyle</code> | <code>string</code> | <code>'normal'</code> | 막대 모양. <code>normal</code>, <code>lite</code> (얇은 막대, 퍼센트 없음) |
| <code>width</code> | <code>string</code> | <code>'100%'</code> | 패널 너비 (<code>linear</code> 만) |
| <code>emphasize</code> | <code>string</code> | <code>'info'</code> | 막대 색 (ProgressBar 와 같은 값) |
| <code>value</code> | <code>number</code> | - | 0 ~ 100. 그 밖의 값이면 계속 움직이는 막대 |
| <code>info</code> | <code>object</code> | <code>''</code> | 문자열 또는 TreeDocument |
| <code>showButtonsFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code>, <code>false</code>, <code>'closeButtonOnly'</code> |
| <code>modalFlag</code> | <code>boolean</code> | <code>false</code> | LoadingPanel 요소를 부모 크기(100%)로 늘리고, 부모를 덮는 오버레이(<code>ModalContainer.createModal</code>) 위에 패널을 표시 |
| <code>autoCloseFlag</code> | <code>boolean</code> | <code>true</code> | 중지 버튼을 누르면 <code>off()</code> 를 호출해 닫음 |

### 이벤트

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>loadingPanelOn</code> | <code>on()</code> 후 다 나타났을 때 (1초 뒤) | - |
| <code>loadingPanelOff</code> | 마지막 <code>off()</code> 후 다 사라졌을 때 (1초 뒤) | - |
| <code>playPause</code> | 일시정지 / 재생 버튼을 눌렀을 때 | <code>{ isPaused }</code> |
| <code>stop</code> | 중지 버튼을 눌렀을 때 | - |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>on()</code> | 켜기 (호출 횟수 +1) |
| <code>off()</code> | 끄기 (호출 횟수 -1, 0 이 되면 사라짐) |

## CodeMirror

`DS/ControlsEx/CodeMirror` 는 webapps 의 `CodeMirrorV5.47` 을 감싼 코드 편집기입니다. 만들 때 `mode` 에 맞는 CodeMirror 스크립트(`CodeMirrorV5.47/mode/<mode>/<mode>.js`)와 기본 addon(괄호 닫기, 찾기, 주석, 자동 완성), CSS 를 **비동기로** 불러온 뒤 편집기를 만듭니다. TweakersEx 의 TweakerCode 가 이 컨트롤을 씁니다. webapps 에는 CodeMirror 5.47.0(`CodeMirrorV5.47/`, 이 컨트롤이 씀)과 5.15.2(`CodeMirror/`, EPSSchematicsUI 가 씀)가 함께 있습니다 ([편집기](/amd/libraries#편집기)).

```js
require(['DS/ControlsEx/CodeMirror'], function (CodeMirror) {
  const editor = new CodeMirror({
    mode: 'javascript',
    value: 'const a = 1;',
    CMOptions: { theme: 'eclipse', lineNumbers: true },
    resizableFlag: true
  }).inject(document.getElementById('code'));

  editor.setHeight(300);
  editor.addEventListener('ready', function () { console.log('편집기 준비'); });
  editor.addEventListener('change', function (e) { console.log(e.dsModel.value.length); });
});
```

- `mode` 는 `CodeMirrorV5.47/mode/` 아래 폴더 이름입니다 (`javascript`, `xml`, `css`, `sql`, `python` 등). `{ name: 'javascript', json: true }` 처럼 객체도 되며 이때 파일은 `name` 으로 찾습니다. `mode` 가 없으면 콘솔에 `You must provide a value for mode property` 를 출력하고 편집기를 만들지 않습니다.
- `htmlmixed` 처럼 다른 모드를 함께 쓰는 모드는 필요한 모드 파일(`xml`, `javascript`, `css`)까지 불러오지는 않아 구문에 색이 입혀지지 않습니다. HTML 은 `{ name: 'xml', htmlMode: true }` 로 넣습니다.
- 너비는 CSS 에 300px 로 정해져 있습니다. 부모 너비에 맞추려면 `editor.getContent().style.width = '100%'` 를 지정합니다. 높이는 `setHeight` 로 정합니다.
- `CMOptions` 는 아래 기본값 위에 덮어써서 `CodeMirror.fromTextArea` 에 전달합니다. 만든 뒤 바꾸면 키마다 `setOption` 을 호출합니다. `theme` 을 바꾸면 `CodeMirrorV5.47/theme/<이름>.css` 를 불러옵니다.
- `disabled: true` 면 편집기가 읽기 전용(CodeMirror 의 `readOnly`)이 됩니다.

| CodeMirror 기본 옵션 | 값 |
| --- | --- |
| `lineNumbers` | `true` |
| `theme` | `'monokai'` |
| `autoCloseBrackets` | `true` |
| `tabSize` / `indentUnit` | `2` |
| `indentWithTabs` | `true` |
| `matchBrackets` | `true` |
| `matchTags` | `{ bothTags: true }` |

::: warning ready 전에는 편집기가 없습니다
스크립트를 불러오는 동안은 내부 CodeMirror 객체가 없습니다. 이때 `value` 를 바꾸면 값만 저장되고(편집기를 만들 때 반영) `change` 는 발생하지 않습니다. 2026 의 `getSelectedText()` 는 이때 호출하면 `TypeError` 가 발생합니다. 편집기를 직접 다루는 코드는 `ready` 이벤트 뒤에 실행합니다.
:::

::: warning change 는 글자를 하나 입력할 때마다, 코드로 바꿀 때도 발생합니다
사용자가 입력할 때마다 `value` 가 바뀌고 `change` 가 발생합니다. 편집기가 만들어진 뒤에는 코드로 `editor.value = '...'` 를 넣어도 `change` 가 발생합니다. 코드로 바꿀 때는 받지 않으려면 생성 옵션에 `fireOnlyFromUIInteractionFlag: true` 를 넣습니다. 저장처럼 무거운 처리는 버튼을 누를 때나 포커스가 빠질 때 실행합니다.
:::

### 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>mode</code> | <code>string</code> | - | 언어 모드. 필수. 읽기 전용 (생성 옵션으로만) |
| <code>value</code> | <code>string</code> | - | 편집 내용 |
| <code>CMOptions</code> | <code>object</code> | - | CodeMirror 옵션 (위 기본값 위에 덮어씀) |
| <code>resizableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 오른쪽 아래 모서리를 드래그해 크기를 조절. <code>'vertical'</code>, <code>'horizontal'</code> 을 넣으면 그 방향으로만 조절 |

### 이벤트

| 이벤트 | 시점 |
| --- | --- |
| <code>ready</code> | 편집기가 만들어지고 처음 화면에 그려졌을 때 (한 번) |
| <code>change</code> | <code>value</code> 가 바뀔 때 (입력, 코드 모두) |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>setHeight(h)</code> | 편집기 높이 (<code>setSize(null, h)</code>). 편집기가 만들어지기 전에 호출하면 저장해 두었다가 적용 |
| <code>refresh()</code> | CodeMirror <code>refresh()</code>. 숨겨져 있다가 보일 때 호출 |
| <code>setCMOption(key, value)</code> | 옵션 하나 변경 |
| <code>getSelectedText()</code> <Badge type="warning" text="2026" /> | 선택한 텍스트를 반환함 |

## PathExplorer

`DS/ControlsEx/PathExplorer` 는 TreeDocument 안 노드 하나를 `홈 아이콘 > 상위 > ... > 노드` 경로로 보여 주고, 그 경로에서 다른 노드를 고르게 하는 컨트롤입니다. 내부에서 `DS/Controls/Breadcrumb`, [Popup](/controls/webux-controls#popup), `DS/Menu/Menu`, DataGridView 를 씁니다. TweakersEx 의 TweakerPath 가 이 컨트롤을 씁니다.

| 누르는 곳 | 동작 |
| --- | --- |
| 경로의 항목 | 그 노드가 `value` 가 됨 |
| 항목 뒤의 구분자(`>`) | 그 항목의 자식 목록을 메뉴로 표시. 고른 자식이 `value` 가 됨 |
| 왼쪽 홈 아이콘 | `onBurgerClick` 실행. 기본은 모델 전체 트리를 팝업으로 엶 |

```js
require(['DS/ControlsEx/PathExplorer', 'DS/TreeModel/TreeDocument', 'DS/TreeModel/TreeNodeModel'], function (PathExplorer, TreeDocument, TreeNodeModel) {
  const doc = new TreeDocument();
  const root = new TreeNodeModel({ label: '제품' });
  const asm = new TreeNodeModel({ label: '조립품 A' });
  const part = new TreeNodeModel({ label: '브라켓' });
  asm.addChild(part);
  root.addChild(asm);
  doc.addRoot(root);

  const path = new PathExplorer({ model: doc, value: part }).inject(document.getElementById('path'));
  path.addEventListener('change', function (e) {
    console.log(path.computeStringsFromValue(e.dsModel.value));
  });

  path.value = path.computeValueFromStrings(['제품', '조립품 A']);
});
```

TreeDocument, TreeNodeModel 만들기는 [데이터 (TreeDocument)](/datagridview/api/data) 에 있습니다.

::: warning value 는 model 안의 노드여야 합니다
`value` 에 `model` 에 없는 노드를 넣거나 `model` 없이 노드를 넣으면 `value` 가 `null` 이 됩니다. 모델에서 그 노드가 지워져도 `null` 이 됩니다. `model` 과 `value` 를 함께 지정하거나 `model` 을 먼저 넣습니다.
:::

::: warning useModelSelectionFlag 가 true 면 경로와 모델의 선택이 연동됩니다
기본값 `true` 면 `value` 를 바꿀 때 그 노드를 모델의 선택 목록([XSO](/datagridview/api/data#treedocument))에서도 선택하고, 모델의 선택이 바뀌면 `value` 도 따라 바꿉니다. 같은 TreeDocument 를 그리드에도 쓰면 그리드의 선택과 경로가 함께 바뀝니다.

`false` 면 연동하지 않으므로 홈 팝업 트리에서 행을 골라도 `value` 가 바뀌지 않습니다 (TweakerPath 는 `false` 로 만듦). 이 값은 생성 옵션으로 지정합니다. 만든 뒤에 `false` 로 바꾸면 모델의 선택을 따라 `value` 가 바뀌는 동작은 그대로 남습니다.
:::

::: warning change 핸들러에서 value 가 null 일 수 있습니다
홈 팝업의 트리에서 고르거나 모델의 선택이 다른 노드로 바뀔 때는 `change` 가 두 번 발생합니다. 앞의 선택이 해제되면서 `value` 가 `null` 인 `change` 가 먼저 오고, 이어서 새 노드가 옵니다. 핸들러에서 `e.dsModel.value` 가 있는지 먼저 확인합니다.
:::

- 기본 홈 동작(`defaultOnBurgerClick`)은 팝업을 열기 전에 **모델 전체를 접고**(`collapseAll`) `value` 의 상위만 펼칩니다. 같은 모델을 쓰는 그리드의 펼침 상태도 바뀝니다. 바꾸고 싶지 않으면 `onBurgerClick` 에 다른 함수를 지정합니다.
- `change` 는 `value` 가 이전과 다른 값으로 바뀔 때만 발생합니다. 코드로 바꿔도 발생합니다.
- `computeValueFromStrings` 는 루트부터 label 이 같은 노드를 따라 내려가다 **마지막으로 찾은 노드** 를 반환합니다. 중간 이름이 틀리면 `null` 이 아니라 그 바로 위 노드를 반환합니다. 첫 이름부터 없을 때만 `null` 입니다.
- 자식이 없는 노드를 가리키면 요소에 `is-displaying-leaf` 속성이 붙습니다.
- 2026 은 TreeDocument 옵션 `shouldBeSelected(node)` 가 `false` 인 노드를 경로에서 비활성으로 그립니다.

### 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>model</code> | <code>DS/TreeModel/TreeDocument</code> | <code>null</code> | 경로를 찾을 트리 |
| <code>value</code> | <code>DS/TreeModel/TreeNodeModel</code> | <code>null</code> | 현재 노드 |
| <code>useModelSelectionFlag</code> | <code>boolean</code> | <code>true</code> | 모델의 선택과 <code>value</code> 를 연동할지 (위 주의 참고) |
| <code>onBurgerClick</code> | <code>function</code> | <code>defaultOnBurgerClick()</code> 호출 | 홈 아이콘을 누를 때 호출할 함수. 함수 안의 <code>this</code> 는 컨트롤 |

### 이벤트

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (경로, 메뉴, 팝업, 코드). <code>null</code> 로 바뀔 때도 발생 |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>computeValueFromStrings(labels)</code> | label 배열 → 노드 (<code>model.computeNodeFromLabels</code>) |
| <code>computeStringsFromValue(node)</code> | 노드 → 루트부터의 label 배열. 노드가 없으면 <code>[]</code> |
| <code>defaultOnBurgerClick()</code> | 기본 홈 동작 (모델을 접고 <code>value</code> 의 상위만 펼친 뒤 트리 팝업을 준비) |
| <code>displayHierarchicalModel()</code> | 트리 팝업을 바로 엶 |
| <code>destroy()</code> | 팝업 그리드, 모델 / 노드 리스너 정리 |

## Wizard

<Badge type="warning" text="2026" /> 2026 에만 있습니다. `DS/ControlsEx/Wizard` 는 여러 단계로 나눈 입력 과정을 한 단계씩 보여 주는 단계 마법사입니다. 단계 표시줄(`DS/Controls/Stepper`)과 현재 단계의 설명 / 내용 영역을 `DS/Windows/DockingElement` 로 나눠 배치합니다. 다음 / 이전 버튼은 없습니다. 버튼이 있는 다이얼로그가 필요하면 아래 [WizardDialog](#wizarddialog-로-감싸기) 를 씁니다.

```js
require(['UWA/Core', 'DS/ControlsEx/Wizard'], function (UWA, Wizard) {
  const pages = [
    UWA.createElement('div', { text: '기본 정보 입력' }),
    UWA.createElement('div', { text: '첨부 파일 선택' }),
    UWA.createElement('div', { text: '확인' })
  ];

  const wizard = new Wizard({
    steps: [
      { title: '기본 정보', description: '이름, 설명' },
      { title: '첨부' },
      { title: '확인' }
    ],
    activeStep: 0,
    getStepContentAndDescription: function (index) {
      return { description: (index + 1) + ' / 3 단계', content: pages[index] };
    }
  }).inject(document.getElementById('wizard'));

  wizard.addEventListener('activeStepChange', function (e) {
    if (e.dsModel === wizard) console.log('단계', wizard.activeStep);
  });

  wizard.updateStep(0, { status: 'done' });
  wizard.activeStep = 1;
});
```

마지막 두 줄은 첫 단계를 완료로 표시하고 두 번째 단계로 넘어가는 코드입니다. 실제 화면에서는 직접 만든 다음 버튼의 핸들러처럼 단계를 바꾸는 곳에서 실행합니다.

### 단계 (steps)

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| `title` | `''` | 단계 이름 |
| `description` | `''` | 이름 아래에 작게 표시되는 설명 |
| `status` | `'default'` | `default`(기본), `done`(완료), `error`(오류). 번호 아이콘의 색이 바뀌고, `error` 는 경고 표시도 붙음 |
| `tooltipInfos` | - | 툴팁. 없으면 `title` |

- `activeStep` 은 0 부터 셉니다. 단계를 바꾸면 `getStepContentAndDescription(activeStep)` 을 호출하고, 반환한 객체의 `description` 과 `content` 로 설명 영역과 내용 영역을 채웁니다. 두 값은 문자열이나 요소입니다. 문자열에 HTML 을 넣으면 태그가 그대로 보이므로 HTML 은 요소로 만들어 넣습니다.
- `disableStepsAfterActive` 가 `true` (기본)면 현재 단계보다 뒤에 있는 단계는 누를 수 없습니다. `status` 가 `done` 이나 `error` 인 단계만 뒤에 있어도 누를 수 있습니다. 누를 수 있는지는 `activeStep` 이 바뀔 때 다시 정해지므로, 뒤 단계의 `status` 를 `done` 으로 바꿔도 `activeStep` 이 바뀌기 전에는 누를 수 없습니다.
- `orientation: 'vertical'` 이면 단계 표시줄이 왼쪽에 세로로 표시되고(너비 300px) 접기 버튼이 생깁니다. 접으면 너비가 100px 로 줄어 번호만 보입니다.

::: warning 빈 설명 / 내용을 반환하면 이전 것이 남습니다
`getStepContentAndDescription` 이 반환한 객체의 `description` 이나 `content` 가 `''` 나 `undefined` 면 그 영역을 바꾸지 않습니다. 이전 단계의 텍스트나 요소가 그대로 보입니다. 비우려면 그 키에 빈 요소(`document.createElement('div')`)를 넣습니다.
:::

::: warning activeStepChange 는 단계를 눌렀을 때만 발생합니다
`wizard.activeStep = 2` 처럼 코드로 바꾸면 화면은 바뀌지만 `activeStepChange` 는 발생하지 않습니다. 사용자가 단계 표시줄의 단계를 누를 때만 발생합니다 (`clickableSteps` 가 `true` 이고 그 단계가 비활성이 아닐 때).

이때 `wizard` 에 등록한 핸들러는 두 번 호출됩니다. 안에 있는 단계 표시줄(Stepper)의 같은 이름 이벤트도 `wizard` 까지 전달되기 때문입니다. 위 예제처럼 `e.dsModel === wizard` 일 때만 처리합니다. `stepStatusChange` 도 같습니다.
:::

::: warning stepStatusChange 는 상태가 아닌 값이 바뀌어도 발생합니다
`steps` 는 내부에서 Proxy 로 감싸져 있어 단계 객체의 어떤 키든 바뀌면 `stepStatusChange` 가 발생합니다. `updateStep(0, { title: '새 이름' })` 을 호출해도 `{ stepIndex: 0, statusOldValue: '이전 이름', statusNewValue: '새 이름' }` 이 전달됩니다. 상태 변경만 처리하려면 `wizard.getStep(e.options.stepIndex).status` 가 `e.options.statusNewValue` 와 같은지 확인합니다.
:::

### WizardDialog 로 감싸기

2026 WindowsEx 의 `DS/WindowsEx/WizardDialog` 는 [Dialog](/controls/dialog) 를 상속하고, `content` 에 넣은 Wizard 의 현재 단계에 맞춰 다이얼로그 아래쪽 버튼을 만듭니다. 첫 단계에는 다음과 취소, 중간 단계에는 이전, 다음, 취소, 마지막 단계에는 이전, 검증(Validate), 취소 버튼이 표시됩니다. 아래 예제의 `wizard` 는 앞 예제에서 만든 객체입니다.

```js
require(['DS/WindowsEx/WizardDialog'], function (WizardDialog) {
  const dlg = new WizardDialog({
    title: '부품 등록',
    content: wizard,
    modalFlag: true,
    getFooterButtonsLabel: function () { return { next: '다음', previous: '이전', validate: '등록', cancel: '취소' }; }
  });
  dlg.addEventListener('validate', function () { console.log('등록'); dlg.close(); });
});
```

| 항목 | 설명 |
| --- | --- |
| `content` | **Wizard 객체 자체**. `wizard.getContent()` 나 다른 요소는 받지 않음. 이미 화면에 넣은 Wizard 는 다이얼로그 안으로 옮겨짐 |
| `getFooterButtonsLabel()` | 버튼 라벨 `{ next, previous, validate, cancel }` 을 반환하는 함수. 생략한 키에는 언어에 맞는 기본 라벨이 표시됨 (한글은 다음, 이전, 검증, 취소) |
| `getFooterButtonsDisabledState()` | `{ isNextDisabled, isValidateDisabled }` 를 반환하는 함수. 단계가 바뀌어 버튼을 다시 만들 때마다 호출됨 |
| `minDimensionToFitStepper` | 기본 `true`. 단계 수에 맞춰 다이얼로그의 최소 크기를 지정함 |
| `enableNextButton(flag)` / `enableValidateButton(flag)` | 지금 표시된 다음 / 검증 버튼을 활성화하거나 비활성화 |
| 이벤트 | `goToNextStep`, `goToPreviousStep` (`activeStep` 이 바뀌기 전에 발생), `validate` (다이얼로그는 닫히지 않음), `close` (취소 버튼으로 닫으면 두 번 발생) |

다음 버튼을 누르면 입력값을 검사하지 않고 다음 단계로 넘어갑니다. 입력값을 검사하려면 `getFooterButtonsDisabledState` 에서 입력이 끝나지 않은 단계일 때 `isNextDisabled: true` 를 반환해 버튼을 비활성화해 두고, 조건이 맞을 때 `enableNextButton(true)` 로 활성화합니다. 사용자가 단계를 옮길 때마다 버튼이 새로 만들어지므로 `enableNextButton(false)` 의 효과는 다음 단계까지 이어지지 않습니다.

::: warning 코드로 activeStep 을 바꾸면 버튼은 그대로입니다
버튼은 사용자가 단계나 다음 / 이전 버튼을 누를 때만 다시 만들어집니다. 마지막 단계에서 `wizard.activeStep = 0` 을 실행하면 첫 단계인데도 이전, 검증 버튼이 남고, 이때 이전 버튼을 누르면 `activeStep` 이 `-1` 이 됩니다. 코드로 단계를 바꾼 뒤에는 `wizard.fire('activeStepChange')` 를 호출해 버튼을 다시 만듭니다. 이때 직접 등록한 `activeStepChange` 핸들러도 실행됩니다.
:::

### 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>steps</code> | <code>WUX.Step[]</code> | <code>[]</code> | 단계 목록 (위 표) |
| <code>activeStep</code> | <code>number</code> | <code>0</code> | 현재 단계 (0 부터) |
| <code>clickableSteps</code> | <code>boolean</code> | <code>true</code> | 단계를 눌러 이동할 수 있게 함 |
| <code>orientation</code> | <code>string</code> | <code>'horizontal'</code> | <code>horizontal</code>, <code>vertical</code> |
| <code>disableStepsAfterActive</code> | <code>boolean</code> | <code>true</code> | 현재 단계보다 뒤에 있고 상태가 <code>default</code> 인 단계를 누를 수 없게 함 |
| <code>getStepContentAndDescription</code> | <code>function</code> | <code>{ description: '', content: '' }</code> 반환 | <code>(index)</code> → <code>{ description, content }</code>. 문자열 또는 요소 |

### 이벤트

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>activeStepChange</code> | 사용자가 단계를 눌렀을 때 | - |
| <code>stepStatusChange</code> | 단계 객체의 값이 바뀌었을 때 (<code>updateStep</code> 포함) | <code>{ stepIndex, statusOldValue, statusNewValue }</code> |
| <code>orientationChange</code> | <code>orientation</code> 이 바뀌었을 때 | - |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>getStep(index)</code> | 단계 객체의 복사본을 반환. 복사본의 값을 바꿔도 화면은 그대로임. 없는 번호면 <code>undefined</code> |
| <code>isStepDisabled(index)</code> | 그 단계가 비활성이면 <code>true</code> |
| <code>updateStep(index, { title, description, status, tooltipInfos })</code> | 전달한 키만 바꿔 다시 그림 |

## MagnitudeEditor

<Badge type="warning" text="2026" /> 2026 에만 있습니다. `DS/ControlsEx/MagnitudeEditor` 는 `12 mm`, `3.5 in` 처럼 단위를 붙여 입력하는 숫자 입력란입니다. 내부에서 `DS/Controls/SpinBox` 를 쓰고, 단위 목록과 환산은 `DS/KnowledgeWebCore/KnowledgeMagnitudeServices` (`KnowledgeWebCore/assets/catrsc/KnowledgeMagnitudes.json`, 물리량 414 개)를 씁니다. 길이, 질량 같은 물리량과 단위의 이름은 이 JSON 파일의 `Name` 에서 찾습니다.

```js
require(['DS/ControlsEx/MagnitudeEditor'], function (MagnitudeEditor) {
  const len = new MagnitudeEditor({
    magnitudeID: 'LENGTH',
    displayUnit: 'MM',
    value: 0.012,
    minValue: 0,
    requiredFlag: true
  }).inject(document.getElementById('length'));

  len.addEventListener('change', function (e) {
    console.log('미터', e.dsModel.value, '화면', e.dsModel.formatValueAsString(e.dsModel.value));
  });
});
```

### 값과 단위

| 항목 | 내용 |
| --- | --- |
| `value` | **MKS 단위**(미터, 킬로그램, 초를 기준으로 한 단위)로 나타낸 숫자. `LENGTH` 는 미터, `ANGLE` 은 라디안, `MASS` 는 킬로그램, `TIME` 은 초 |
| 화면 입력 | `숫자 [단위]`. 단위는 `mm` 같은 기호(`label`)로 입력함. 단위 목록에 `in/ft (in_ft)` 처럼 표시되면 앞이 NLS 이름(`NLSName`, 언어별로 번역해 두는 표시 이름), 괄호 안이 기호이며 둘 다 쓸 수 있음. 단위를 빼면 `displayUnit` 의 단위로 처리함 |
| 모르는 단위, 숫자가 아닌 입력 | 받지 않고 이전 값으로 되돌림 |
| 입력란 비우기 | 사용자가 모두 지워도 이전 값으로 되돌림. 값을 없애려면 코드에서 `value` 에 `undefined` 를 넣음 |
| 포커스가 없을 때 표시 | 표시 단위로 환산한 숫자와 단위. 소수는 기본 6자리까지 표시함. 자릿수를 바꾸려면 위젯에서는 환경설정 `displayPrecision` 을 두고, 위젯이 아닌 화면에서는 `KnowledgeMagnitudeServices.setDisplayPrecision(magnitudeID, 자릿수)` 를 호출함 |
| 단위 목록 | 단위를 입력하기 시작하거나 `Ctrl+Space` 를 누르면 입력한 글자가 든 단위만 팝업에 표시됨. 마우스로 고르거나, 위아래 화살표 키로 고르고 Enter / Tab 으로 확정 |
| 증감 | 위 / 아래 화살표는 `stepValue`, PageUp / PageDown 은 `pageStepValue` 만큼. **입력한 단위 기준** (`12 mm` 에서 위 → `12.1 mm`) |
| `minValue` / `maxValue` | MKS 값으로 지정함. 범위를 벗어난 값을 넣으면 가까운 한계값으로 바뀜 |

`LENGTH` 의 단위 이름(`displayUnit` 에 넣는 값)은 `MM`, `METER`, `CM`, `KM`, `INCH`, `FOOT` 등입니다. 대소문자를 구분합니다. `mm` 처럼 없는 이름을 넣으면 `undefined` 가 되어 MKS 단위(`METER`)로 보입니다. 없는 `magnitudeID` 는 받지 않고 이전 값을 유지합니다.

::: warning displayUnit 은 같은 물리량 전체의 표시 단위를 바꿉니다
`displayUnit` 을 지정하면 `KnowledgeMagnitudeServices.setUnitToDisplay` 가 `localStorage` 의 `KnowledgeMagnitude_<magnitudeID>` 에 저장하고 `unitChanged` 이벤트로 알립니다. `displayUnit` 없이 만들면 MKS 단위가 저장됩니다. 같은 브라우저의 다른 MagnitudeEditor 와 다른 화면의 같은 물리량 표시도 마지막에 저장된 단위를 따릅니다. `displayUnit: 'MM'` 으로 만든 입력란도 나중에 `displayUnit` 없는 입력란이 생기면 포커스를 잃을 때 미터로 보입니다. 같은 물리량의 입력란에는 모두 같은 `displayUnit` 을 지정합니다.

위젯 안에서는 `widget.getPreference('LengthUnit')` 같은 환경설정 값이 있으면 그 값이 `localStorage` 보다 우선합니다. 이때도 단위를 빼고 입력한 숫자는 `displayUnit` 의 단위로 처리하므로, `displayUnit` 에도 환경설정과 같은 단위를 지정합니다.
:::

::: warning 코드로 value 를 넣어도 change 가 발생합니다
처음 만들 때 넣은 `value` 는 리스너를 등록하기 전이라 받지 못하지만, 나중에 코드로 값을 넣으면 그 자리에서 바로 `change` 가 발생합니다. 이때 저장 로직이 실행되지 않게 하려면 코드로 값을 넣는 동안만 변수 하나를 `true` 로 두고, 핸들러에서 그 변수가 `true` 이면 처리하지 않습니다.

[공통 규칙](/controls/webux-controls#이벤트)의 `fireOnlyFromUIInteractionFlag: true` 는 MagnitudeEditor 에 쓰지 않습니다. 사용자가 Enter, Tab, 화살표 키로 확정한 값에서도 `change` 가 발생하지 않아 입력을 놓칩니다.
:::

::: warning 입력란을 눌렀다가 나오기만 해도 값이 바뀔 수 있습니다
포커스를 잃을 때 화면에 보이는 텍스트를 다시 읽어 `value` 에 넣습니다. 그래서 보이는 자릿수보다 긴 값은 반올림되고 `change` 가 발생합니다. 예를 들어 `displayUnit: 'INCH'` 에서 `value` 가 `0.01` 이면 `0.393701 in` 으로 보이고, 눌렀다가 나오면 `value` 가 `0.0100000054` 로 바뀝니다. 위 표의 방법으로 자릿수를 늘리면 줄일 수 있습니다.

섭씨(`CELSIUS`), 화씨(`FAHRENT`), 게이지 압력(`barg`, `PSI_GAUGE`)처럼 0 의 기준이 다른 단위는 입력을 읽을 때 기준 차이를 반영하지 않으므로 값이 완전히 달라집니다. 섭씨로 표시한 `293.15` K(20 ℃)는 눌렀다가 나오기만 해도 `20` K 이 됩니다. 이런 단위에는 MagnitudeEditor 를 쓰지 않습니다.
:::

### 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>magnitudeID</code> | <code>string</code> | <code>'LENGTH'</code> | 물리량 이름 (<code>LENGTH</code>, <code>ANGLE</code>, <code>MASS</code>, <code>TIME</code> ...) |
| <code>value</code> | <code>number</code> | - | MKS 값. 값이 없으면 <code>undefined</code> |
| <code>displayUnit</code> | <code>string</code> | - | 표시 단위 이름 (<code>MM</code> 등). 비우면 MKS 단위 |
| <code>autoFormatFlag</code> | <code>boolean</code> | <code>true</code> | 만들 때만 지정할 수 있음. <code>true</code> 이면 포커스를 잃을 때 표시 단위로 환산해 보여 줌. <code>false</code> 이면 입력한 단위를 그대로 보여 주고, 그 단위를 같은 물리량의 표시 단위로 저장함 |
| <code>minValue</code> / <code>maxValue</code> | <code>number</code> | - | 최솟값 / 최댓값 (MKS) |
| <code>stepValue</code> | <code>number</code> | <code>0.1</code> | 화살표 키 증감량 (입력한 단위 기준) |
| <code>pageStepValue</code> | <code>number</code> | <code>10</code> | PageUp / PageDown 증감량 (입력한 단위 기준) |
| <code>invalidFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 이면 테두리를 주황색으로 바꿔 잘못된 값임을 표시. 값이 맞는지는 직접 검사해 지정함 |
| <code>requiredFlag</code> | <code>boolean</code> | <code>false</code> | 필수 입력란. 값이 없으면 테두리를 주황색으로 표시 |

읽기 전용 getter: `invalidState` (`invalidFlag` 가 `true` 이거나, `requiredFlag` 인데 값이 없으면 `true`), `currentUnit` (입력 중이면 입력한 단위, 아니면 `displayUnit` 의 단위 객체 `{ Name, label, NLSName, value, offset }`).

### 이벤트

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (입력, 코드 모두) |
| <code>displayUnitChange</code> | <code>displayUnit</code> 이 바뀔 때 |
| <code>magnitudeChange</code> | <code>magnitudeID</code> 가 바뀔 때. <code>value</code> 의 숫자는 그대로이고 <code>displayUnit</code> 은 비워짐 |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>increment(n?)</code> / <code>decrement(n?)</code> | 표시 단위로 <code>n</code> 만큼 더하거나 뺌. 생략하면 <code>stepValue</code> 만큼 |
| <code>inputText(text)</code> | 사용자가 입력한 것처럼 <code>'25 mm'</code> 를 해석해 <code>value</code> 에 넣음. 넣은 값을 반환하는 Promise |
| <code>formatValueAsString(value)</code> | MKS 값 → 표시 문자열 (<code>'12 mm'</code>) |
| <code>focus()</code> | 입력란 포커스 |
| <code>hide()</code> | 단위 팝업도 닫고 숨김 |
| <code>destroy()</code> | 팝업, 그리드, 내부 SpinBox 정리 |

## 2026 버전 차이

| 모듈 | 차이 |
| --- | --- |
| Card | 부모가 `DS/Controls/BaseCard` 로 바뀜 (`mainAction` 은 BaseCard 의 속성이 되었지만 사용법은 같음). `selectableFlag` 가 없어지고 `selectionFeedbackFlag`, `selectFromUserInteractionFlag`, `highlightModel` 이 추가됨. 선택 표시를 켜지 않아도 누르면 선택되어 테두리가 파랗게 변함. 제목이 없어도 부제를 표시함. `show()` / `hide()` 가 명령 툴바도 함께 처리함 |
| IDCard | `allowUnsafeHTML` 이 추가됨. `show()` / `hide()` 가 툴바도 함께 처리함 |
| CodeMirror | `getSelectedText()` 가 추가됨 |
| PathExplorer | TreeDocument 의 `shouldBeSelected` 가 `false` 인 노드를 경로에서 비활성으로 표시함 |
| LoadingPanel | 동작은 같음 (내부 코드만 ES 클래스 문법으로 바뀜) |
| Wizard, MagnitudeEditor | 새로 추가된 모듈. Wizard 는 WindowsEx 의 WizardDialog 에서 씀 |
