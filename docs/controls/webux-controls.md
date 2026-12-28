# WebUX 컨트롤 <Badge type="info" text="원본 분석" />

`DS/Controls/*` 컨트롤을 만들고, 값을 읽고 쓰고, 이벤트를 받는 방법입니다. 대부분의 컨트롤이 같은 규칙(`DS/Controls/Abstract` 상속)을 따르므로 공통 사용법을 먼저 익히면 나머지는 속성 이름만 다릅니다. `Gauge`, `TreeBase`, `Scroller` 처럼 `UWA/Controls/Abstract` 를 상속한 예전 컨트롤은 이 규칙을 따르지 않으며, 각 설명에 따로 적었습니다.

샘플: [01_webux_form.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/01_webux_form.html)

## 공통 사용법

```js
require(['DS/Controls/Button', 'DS/Controls/LineEditor'], function (Button, LineEditor) {
  const partNo = new LineEditor({ placeholder: 'PRT-0000', requiredFlag: true })
    .inject(document.getElementById('partNo'));

  const save = new Button({ label: '저장', emphasize: 'primary' })
    .inject(document.getElementById('buttons'));

  save.addEventListener('buttonclick', function (e) {
    console.log('품번', partNo.value);
  });
});
```

### 만들기, 화면에 추가, 정리

| 할 일 | 코드 | 설명 |
| --- | --- | --- |
| 만들기 | `new Button({ ... })` | 옵션은 그 컨트롤의 `publishedProperties` 키만 반영. 나머지는 무시 |
| 화면에 추가 | `ctrl.inject(parent, where?)` | `parent` 에 넣고 컨트롤 자신을 반환. `where`: `'bottom'` (기본), `'top'`, `'before'`, `'after'` |
| 화면 요소 | `ctrl.getContent()` | `div.wux-controls-...`. 요소의 `dsModel` 이 컨트롤 |
| 화면에서 제거 | `ctrl.remove()` | 화면에서만 빠지고 컨트롤은 그대로 남음. 다시 `inject` 할 수 있음 |
| 정리 | `ctrl.destroy()` | 이벤트 리스너, 단축키, 크기 감시를 해제하고 컨트롤을 없앰 |

`parent` 는 DOM 요소입니다. UWA 요소(`widget.body`, `UWA.createElement` 결과)도 그대로 전달하면 됩니다. 일반 DOM 요소에는 `appendChild(ctrl.getContent())` 로 추가해도 됩니다.

### 속성 읽기와 쓰기

생성자 옵션과 같은 이름의 속성으로 읽고 씁니다. `getLabel()` / `setLabel()` 처럼 속성마다 따로 둔 메서드는 없습니다.

```js
console.log(save.label);                       // 읽기
save.label = '수정';                            // 쓰기 (바로 화면에 반영)
save.setProperties({ label: '수정', disabled: true });  // 여러 개
```

모든 컨트롤에 있는 속성입니다 (`Abstract`).

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>disabled</code> | <code>false</code> | 비활성. 요소에 <code>disabled</code> 속성이 붙음 |
| <code>visibleFlag</code> | <code>true</code> | 표시 여부. <code>show()</code> / <code>hide()</code> 도 이 값을 바꿈 |
| <code>tooltipInfos</code> | - | 툴팁. 아래 [툴팁](#툴팁) |
| <code>domId</code> | <code>null</code> | 화면 요소의 <code>id</code> |
| <code>touchMode</code> | - | 터치하기 쉽게 크게 표시. 비우면 페이지 전체의 터치 모드를 따름 (휴대폰과 태블릿이면 켜짐) |
| <code>fireOnlyFromUIInteractionFlag</code> | <code>false</code> | <code>true</code> 면 사용자 조작으로 생긴 이벤트만 발생 (<code>dimensionsChanged</code> 는 예외). <code>change</code> 만이 아니라 모든 이벤트에 적용되고, 타이머나 서버 응답 뒤에 생기는 이벤트는 발생하지 않음 |
| <code>animation</code> | <code>null</code> | <code>{ show: '이름', hide: '이름' }</code>. <code>wux-ui-animation-이름-in/out</code> 클래스를 붙임 |

::: warning 읽기 전용 속성에는 대입하지 않습니다
`readOnly` 로 표시된 속성(`LineEditor.validFlag`, `ComboBox.label` 등)은 getter 만 있습니다. 대입하면 오류 없이 무시되고, `'use strict'` 코드에서는 `TypeError` 가 발생합니다. 생성자 옵션으로는 넣을 수 있습니다.
:::

### 이벤트

`addEventListener(이름, fn)` 으로 받습니다. 컨트롤의 화면 요소에서 발생하는 **브라우저 DOM 이벤트** 입니다.

| 값 | 내용 |
| --- | --- |
| `e.dsModel` | 이벤트가 발생한 컨트롤 |
| `e.options` | 추가 정보 (이벤트마다 다름) |
| `e.target` | 이벤트가 발생한 컨트롤의 화면 요소 |

```js
save.addEventListener('buttonclick', function (e) {
  console.log(e.dsModel.label, e.options.ctrlKey);
});
```

::: warning 이벤트는 부모 요소로 전파됩니다
WebUX 이벤트는 `bubbles: true` 로 만들어집니다. 부모 요소(다이얼로그 내용, 폼 영역)에 `change` 리스너를 등록하면 **안에 있는 모든 컨트롤의 change** 를 받습니다. 부모에서 받을 때는 `e.dsModel` 로 어떤 컨트롤인지 확인합니다.
:::

::: warning 코드로 값을 바꿔도 change 가 발생합니다
`toggle.checkFlag = true`, `editor.value = 'A'`, `group.value = ['x']` 처럼 코드에서 바꿔도 `change` 가 발생합니다. 초기값을 넣을 때 저장 로직이 실행되지 않게 하려면 생성 옵션에 `fireOnlyFromUIInteractionFlag: true` 를 줍니다. Tweakers 와 같은 규칙입니다 ([편집기 단독 사용](/tweakers/standalone#이벤트)).
:::

이 페이지의 컨트롤 중 `onClick` 옵션이 있는 것은 Button 뿐입니다 (다이얼로그의 버튼도 Button 입니다). 다른 컨트롤은 `addEventListener` 를 씁니다. 이벤트 이름에 `on` 을 붙이지 않습니다 (`'onChange'` 가 아니라 `'change'`).

### 툴팁

모든 컨트롤의 `tooltipInfos` 에 일반 객체를 전달하면 `DS/Core/TooltipModel` 로 바뀝니다 (2025 `Abstract._preEditTooltipInfos`). <Badge type="warning" text="2026" /> 2026 은 속성 타입이 `Object` 이고 바꾸지 않아 전달한 일반 객체가 그대로 남습니다. 전달하는 쪽 코드는 같습니다. 툴팁이 화면에 뜨는 과정은 [Tooltip](/controls/display-controls#tooltip) 에 있습니다.

```js
new Button({
  label: '저장',
  tooltipInfos: { title: '저장', shortHelp: '변경 내용을 저장합니다' }
}).inject(el);
```

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>title</code> | <code>''</code> | 굵은 제목 |
| <code>shortHelp</code> | <code>''</code> | 먼저 보이는 짧은 설명 |
| <code>longHelp</code> | <code>''</code> | 마우스를 계속 올려 두면 이어서 보이는 긴 설명 |
| <code>position</code> | <code>'bottom'</code> | 요소를 기준으로 툴팁을 띄울 위치. <code>mouseRelativePosition: false</code> 를 함께 넣어야 적용됨. 넣지 않으면 마우스 포인터 옆에 표시 |
| <code>initialDelay</code> | <code>1000</code> | 표시까지 대기 (ms) |
| <code>shortToLongDelay</code> | <code>2000</code> | 짧은 설명에서 긴 설명까지 (ms) |

나머지 키는 [API](/controls/api/webux-controls#tooltipmodel) 에 있습니다. `DS/Controls/TooltipModel` 은 폐기 예정이므로 불러오지 않습니다 ([개요](/controls/#ootb-가-많이-쓰는-모듈)).

### 아이콘

`Button.icon` 에 문자열을 주면 **FontAwesome** 글꼴로 해석됩니다. 3DEXPERIENCE 아이콘(`wux-ui-3ds-*`)은 객체로 줍니다. OOTB 도 대부분 `Font3DS` 를 씁니다 (`fontIconFamily: WUXManagedFontIcons.Font3DS`).

```js
new Button({ icon: { iconName: 'floppy', fontIconFamily: WUXManagedFontIcons.Font3DS }, label: '저장' });
new Button({ icon: 'check', label: '확인' });                // FontAwesome 의 check
new Button({ icon: '../assets/icons/part.png', label: '부품' });  // 이미지 경로
```

| 형태 | 결과 |
| --- | --- |
| `'check'` | `wux-ui-fa-check` (FontAwesome) |
| `{ iconName: 'check', fontIconFamily: WUXManagedFontIcons.Font3DS }` | `wux-ui-3ds-check` |
| `{ iconName: 'check' }` | `wux-ui-fa-check`. Button 은 글꼴을 생략하면 FontAwesome 을 씀 |
| `{ iconName: 'check', fontIconSize: '2x' }` | 2배 크기로 표시 (`wux-ui-fa-2x`) |
| 점(`.`)이 들어간 문자열 (`part.png`, `data:image...`) | 이미지 |

::: warning 아이콘 이름은 글꼴마다 다릅니다
`'floppy'` 는 3DS 글꼴에만 있고 FontAwesome 에는 `'floppy-o'` 로 있습니다. 문자열로 `icon: 'floppy'` 를 주면 빈 아이콘이 됩니다. 이름은 [아이콘 목록](/controls/icons) 에서 글꼴별로 확인합니다.
:::

`WUXManagedFontIcons` 는 `DS/Controls/*` 를 불러오면 전역(`window`)에 생깁니다.

## Button

누르면 지정한 함수(`onClick`)를 실행하는 버튼입니다. 누를 때마다 켜지고 꺼지는 버튼으로도 만들 수 있습니다.

```js
const del = new Button({
  label: '삭제',
  emphasize: 'error',
  icon: { iconName: 'trash', fontIconFamily: WUXManagedFontIcons.Font3DS },
  onClick: function (e) { console.log('삭제', e.dsModel.value); },
  value: 'DELETE'
}).inject(el);
```

| 키 | 기본값 | 값 |
| --- | --- | --- |
| <code>label</code> | <code>''</code> | 버튼에 표시할 텍스트 |
| <code>emphasize</code> | <code>'secondary'</code> | <code>primary</code>, <code>secondary</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>error</code>, <code>medium-attention</code>, <code>high-attention</code> |
| <code>displayStyle</code> | <code>'normal'</code> | <code>normal</code>, <code>lite</code> (테두리 없음), <code>icon</code>, <code>lite-borders</code>, <code>flyout</code> |
| <code>type</code> | <code>'standard'</code> | <code>standard</code>, <code>check</code> (누를 때마다 <code>checkFlag</code> 토글), <code>radio</code> (같은 부모 안에서 하나만) |
| <code>checkFlag</code> | <code>false</code> | <code>check</code> / <code>radio</code> 의 눌림 상태 |
| <code>onClick</code> | - | 클릭 핸들러. 내부적으로 <code>buttonclick</code> 리스너로 등록 |
| <code>value</code> | - | 임의의 값. 어떤 버튼인지 구분할 때 씀 |
| <code>showLabelFlag</code> | <code>true</code> | <code>false</code> 면 라벨을 숨기고 아이콘만 표시 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>buttonclick</code> | 클릭, Enter, Space | <code>{ ctrlKey, shiftKey, altKey }</code> |
| <code>buttonDblClick</code> | 더블 클릭 | - |
| <code>change</code> | <code>checkFlag</code> 가 바뀜 (<code>check</code>, <code>radio</code>) | - |

`click` 이 아니라 **`buttonclick`** 입니다. `disabled` 일 때는 발생하지 않습니다. 브라우저의 `click` 을 직접 등록하면 비활성 상태에서도 호출됩니다.

OOTB 는 툴바처럼 테두리 없는 버튼에 `displayStyle: 'lite'` 를 가장 많이 쓰고, 그다음으로 `'icon'` 을 씁니다.

## Toggle

켜짐 / 꺼짐을 고르는 컨트롤입니다. 체크박스, 라디오 버튼, 스위치를 이 클래스 하나로 만듭니다.

```js
const useFlag = new Toggle({ type: 'switch', label: '사용', checkFlag: true }).inject(el);
useFlag.addEventListener('change', function (e) {
  console.log('사용 여부', e.dsModel.checkFlag);
});
```

| 키 | 기본값 | 값 |
| --- | --- | --- |
| <code>type</code> | <code>'checkbox'</code> | <code>checkbox</code>, <code>radio</code>, <code>switch</code>, <code>toggleIcon</code> |
| <code>checkFlag</code> | <code>false</code> | 켜짐 여부. 값은 <code>value</code> 가 아니라 이것으로 읽음 |
| <code>mixedState</code> | <code>false</code> | 일부만 선택된 상태(–)로 표시 |
| <code>label</code> | <code>''</code> | 옆에 표시할 텍스트 |
| <code>internalLabelsFlag</code> | <code>false</code> | <code>switch</code> 안에 켜짐 / 꺼짐 텍스트 표시 |
| <code>value</code> | - | 임의의 값. ButtonGroup 에서 항목을 구분할 때 씀 |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>checkFlag</code> 가 바뀜 (코드로 바꿔도) |
| <code>buttonclick</code> | 클릭, Enter, Space |

`toggle()` 메서드는 `checkFlag` 를 뒤집습니다. 단 `radio` 는 켜기만 하고, 나머지는 `mixedState` 가 켜져 있으면 `mixedState` 만 끕니다.

## ButtonGroup

버튼이나 토글 여러 개를 묶어, 무엇이 선택됐는지를 값 하나(배열)로 다루는 컨트롤입니다.

```js
const group = new ButtonGroup({ type: 'radio' }).inject(el);
group.addChild(new Button({ type: 'radio', label: '작업중', value: 'WIP' }));
group.addChild(new Button({ type: 'radio', label: '릴리스됨', value: 'RELEASED' }));
group.value = ['WIP'];

group.addEventListener('change', function (e) {
  console.log(e.dsModel.value);   // ['RELEASED']
});
```

자식의 `type` 도 직접 지정합니다. 그룹의 `type` 은 나중에 추가한 자식에게는 적용되지 않아서, Button 을 `type` 없이 넣으면 눌러도 선택되지 않습니다. Button 은 `radio` / `check`, Toggle 은 `radio` / `checkbox` / `switch` 를 씁니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>type</code> | <code>'radio'</code> | <code>radio</code> 는 하나만, <code>checkbox</code> / <code>switch</code> 는 여러 개 선택. 바꾸면 이미 추가한 자식의 <code>type</code> 도 바뀜 |
| <code>value</code> | - | 선택된 자식들의 <code>value</code> 배열. 자식을 추가한 뒤에 넣어야 그 자식이 선택됨 |
| <code>multiSelFlag</code> | <code>false</code> | <code>radio</code> 그룹의 Button 을 Ctrl 클릭으로 여러 개 선택 |
| <code>allowResetToUndefinedByUIFlag</code> | <code>true</code> | <code>false</code> 면 선택된 마지막 하나를 해제할 수 없음 |
| <code>direction</code> <Badge type="warning" text="2026" /> | <code>'vertical'</code> | Toggle 만 있는 그룹의 배치 방향 (<code>vertical</code>, <code>horizontal</code>). Button 은 항상 가로로 놓임 |

메서드: `addChild(btn, index?)`, `removeChild(btn)`, `getButton(index)`, `getButtonFromValue(v)`, `selectValue(v)`, `selectIndex(i)`, `getButtonCount()`.

## LineEditor, Editor

`LineEditor` 는 한 줄, `Editor` 는 여러 줄 입력란입니다. 둘 다 `AbstractEditor` 를 상속해 이벤트가 같습니다.

```js
const title = new LineEditor({ placeholder: '품명', requiredFlag: true, displayClearFieldButtonFlag: true }).inject(el);
const memo = new Editor({ nbRows: 4, placeholder: '비고' }).inject(el2);

title.addEventListener('change', function (e) { console.log('확정', e.dsModel.value); });
title.addEventListener('uncommittedChange', function (e) { console.log('입력 중', e.options.uncommittedValue); });
```

값은 두 단계로 관리됩니다.

| 속성 | 뜻 |
| --- | --- |
| <code>value</code> | 확정된 값. 이 값이 바뀌면 <code>change</code> |
| <code>valueToCommit</code> | 타이핑 중인 값. 바뀌면 <code>uncommittedChange</code> |

확정은 Enter, 포커스 이동(blur), `commitCurrentEntry()` 호출 때 일어납니다. `Editor` 도 기본값에서는 Enter 가 확정이고, 줄바꿈은 Shift+Enter 로 합니다. `autoCommitFlag: true` 면 타이핑할 때마다 확정합니다.

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 변경 (코드로 바꿔도) | - |
| <code>uncommittedChange</code> | 타이핑 | <code>{ uncommittedValue }</code> |
| <code>validFlagChange</code> | <code>validFlag</code> 변경 (<code>requiredFlag</code>, <code>pattern</code>) | - |
| <code>focus</code> / <code>blur</code> | 포커스 | - |
| <code>clear</code> | 지우기 버튼 (LineEditor) | - |

주요 옵션 (전체는 [API](/controls/api/webux-controls#lineeditor)):

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>placeholder</code> | <code>''</code> | 플레이스홀더(입력란 안내 문구) |
| <code>requiredFlag</code> | <code>false</code> | 필수. 비면 <code>validFlag</code> 가 <code>false</code> |
| <code>pattern</code> | <code>''</code> | HTML <code>pattern</code> 속성 (LineEditor) |
| <code>displayStyle</code> | <code>'text'</code> | <code>text</code>, <code>password</code>, <code>lite</code> (LineEditor) |
| <code>maxLength</code> | <code>-1</code> | 최대 글자 수. <code>-1</code> 이면 제한 없음 |
| <code>nbRows</code> | <code>2</code> | 화면에 보이는 줄 수 (Editor) |
| <code>newLineMode</code> | <code>'shiftEnter'</code> | 줄바꿈 키 (Editor). <code>enter</code> 로 바꾸면 Enter 로 줄을 바꾸고, 확정은 포커스가 빠질 때 됨 |
| <code>readOnlyFlag</code> <Badge type="warning" text="2026" /> | <code>false</code> | 읽기 전용 |

## ComboBox

드롭다운 목록에서 값을 고르는 입력란입니다. 입력해서 목록을 거르거나 여러 개를 고르게 할 수도 있습니다.

```js
const state = new ComboBox({
  elementsList: [
    { label: '작업중', value: 'WIP' },
    { label: '검토중', value: 'REVIEW' },
    { label: '릴리스됨', value: 'RELEASED', icon: 'check' }
  ],
  placeholder: '상태 선택',
  reachablePlaceholderFlag: true,
  enableSearchFlag: false
}).inject(el);

state.addEventListener('change', function (e) {
  console.log(e.dsModel.value, e.dsModel.selectedIndex);   // 'REVIEW', 1
});
state.value = 'RELEASED';
```

`elementsList` 의 각 항목은 아래 중 하나로 씁니다. 첫 항목 형태로 전체를 판단하므로 섞지 않습니다.

| 형태 | 값 (<code>value</code>) |
| --- | --- |
| `'작업중'` (문자열) | 그 문자열 |
| `{ label, value, icon, description }` | `value` |
| `{ labelItem, valueItem, iconItem }` | `valueItem` (예전 형식) |

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | - | 선택 값. <code>multiSelFlag</code> 면 배열 |
| <code>selectedIndex</code> | <code>-1</code> | 선택 위치 |
| <code>multiSelFlag</code> | <code>false</code> | 여러 개 선택 (<code>selectedIndexes</code>) |
| <code>enableSearchFlag</code> | <code>true</code> | 입력해서 목록 거르기 |
| <code>placeholder</code> | <code>''</code> | 플레이스홀더 |
| <code>reachablePlaceholderFlag</code> | <code>false</code> | <code>enableSearchFlag: false</code> 에서 아무것도 선택하지 않은 상태를 허용. 켜지 않으면 첫 항목이 선택되어 플레이스홀더가 보이지 않음 |
| <code>label</code> | <code>''</code> | 선택된 항목의 라벨 (읽기 전용) |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | 선택 변경 |
| <code>preselectionChange</code> | 열린 목록에서 키보드 / 마우스로 가리키는 항목이 바뀔 때 (선택을 확정하기 전) |
| <code>preDropdown</code> | 목록을 열기 직전. 이때 서버에서 목록을 받아 넣을 수 있음. <code>fireOnlyFromUIInteractionFlag: true</code> 이고 검색이 켜져 있으면, 텍스트를 입력해서 열 때는 발생하지 않음 ([드롭다운을 열 때 받기](/controls/combobox-list#드롭다운을-열-때-받기)) |
| <code>show</code> / <code>hide</code> | 목록 열림 / 닫힘 |
| <code>uncommittedChange</code> | 검색 입력 중 |

`icon` 에 점(`.`)이 없는 문자열을 주면 `{ iconName: ... }` 로 바뀝니다.

::: warning 목록을 나중에 넣을 때
`enableSearchFlag: false` 로 만든 콤보는 `elementsList` 를 넣는 순간 **첫 항목이 선택되고 `change` 가 발생합니다.** `placeholder` 를 줘도 같고, `selectedIndex = -1` 로 비워지지도 않습니다. `reachablePlaceholderFlag: true` 를 같이 넣으면 아무것도 선택되지 않은 상태로 남습니다. 목록보다 먼저 넣은 `value` 는 버려집니다. 목록을 바꾸면 선택한 값이 아니라 선택한 위치(몇 번째)가 유지되어 다른 항목이 선택됩니다. 서버에서 목록을 받아 넣는 방법은 [콤보박스에 서버 목록 넣기](/controls/combobox-list) 에 정리했습니다.
:::

## 날짜 (DatePicker, TweakerDate)

날짜 입력란은 두 가지로 만듭니다. 화면은 같습니다. `TweakerDate` 가 내부에서 `DatePicker` 를 만들기 때문입니다.

| 모듈 | 쓰는 곳 | 특징 |
| --- | --- | --- |
| `DS/Controls/DatePicker` | 직접 조립하는 폼 (OOTB 앱의 폼도 주로 이것을 씀) | 입력란 + 달력 버튼. 값 없이 만들면 **오늘 날짜** |
| `DS/Tweakers/TweakerDate` | 그리드 셀, Tweakers 폼 | DatePicker / TimePicker 를 감싼 편집기. 값 없이 만들면 **빈 값**. 읽기 전용 텍스트 표시와 시간만 입력하기도 됨 |

```js
require(['DS/Controls/DatePicker', 'DS/Tweakers/TweakerDate'], function (DatePicker, TweakerDate) {
  const due = new DatePicker({
    value: new Date(2026, 11, 1),
    minValue: new Date(2026, 10, 1),
    allowUndefinedFlag: true
  }).inject(el);
  due.addEventListener('change', function (e) { console.log('납기', e.dsModel.value); });

  const meeting = new TweakerDate({ value: '2026-12-01T09:30:00', timePickerFlag: true, allowResetToUndefinedByUIFlag: true })
    .inject(el2);
  meeting.addEventListener('change', function (e) { console.log('회의', e.dsModel.value); });
});
```

### 값

| | DatePicker | TweakerDate |
| --- | --- | --- |
| 값 타입 | `Date` (여러 개면 `Date[]`) | 같음 |
| 처음 값 | `value` 를 안 주면 오늘. `value: undefined` 를 명시하면 빈 값 | `undefined` (빈 값) |
| 문자열, 밀리초 숫자 | `Date` 로 바꿈 | `Date` 로 바꿈 |
| 날짜로 못 바꾸는 값 (`'abc'`) | 무시 (이전 값 유지) | 무시 (이전 값 유지) |
| 범위 밖 (코드) | `minValue` / `maxValue` 로 맞춤 | 같음 ([범위를 벗어난 값](/tweakers/editors#범위를-벗어난-값)) |
| 범위 밖 (화면 입력) | 받지 않고 이전 값으로 되돌림 | 같음 |
| 입력란을 비우고 나감 | `allowUndefinedFlag: true` 면 `undefined`, 아니면 되돌림 | `allowResetToUndefinedByUIFlag: true` 면 `undefined` |
| 비우기 (코드) | `picker.value = undefined` | `tweaker.value = undefined` |

::: warning 시간 선택이 없으면 같은 날의 다른 시각은 무시됩니다
DatePicker 는 새 값이 이전 값과 같은지 `timePickerFlag` 가 `false` 면 **날짜 단위** 로 비교합니다. `2026-12-01 09:00` 인 입력란에 코드로 `2026-12-01 15:00` 을 넣으면 같은 값으로 보고 버립니다. `value` 는 09:00 그대로이고 `change` 도 발생하지 않습니다. 시각까지 저장해야 하면 `timePickerFlag: true` 로 둡니다.
:::

- 달력에서 날짜를 고르면 날짜만 바뀌고 시각은 이전 값의 시각(값이 없으면 지금 시각)이 남습니다. 한 개 선택이면 고르자마자 팝업이 닫힙니다.
- 날짜는 브라우저 언어 형식(`2026년 12월 1일`)으로 표시됩니다. 입력란에 포커스가 가면 고치기 쉽게 숫자 형식(`2026/12/1`)으로 바뀝니다. 입력할 때도 같은 순서(연, 월, 일)로 숫자를 넣습니다.
  - <Badge type="tip" text="2025" /> 숫자 사이의 기호는 대부분 구분자로 건너뜁니다(`.`, 공백 등). 단 `-` 는 숫자의 부호로 읽으므로 `2026-12-01` 은 날짜로 읽지 못합니다.
  - <Badge type="warning" text="2026" /> 구분자는 `/`(브라우저 언어의 연월일 순서)와 `-`(2 ~ 3 개일 때. 이때는 언어와 상관없이 연-월-일 순서)만 됩니다. `2026.12.01` 처럼 다른 기호를 쓰면 날짜로 읽지 못하고 이전 값으로 되돌아갑니다.
- 언어 설정이 바뀌면(`onFormatsLanguageChange`) 다시 그립니다.

### DatePicker 옵션과 이벤트

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | 오늘 | 선택 날짜. <code>allowMultipleValuesFlag</code> 면 배열 |
| <code>minValue</code> / <code>maxValue</code> | - | 고를 수 있는 범위. 달력에서 범위 밖 날짜는 못 고름 |
| <code>timePickerFlag</code> | <code>false</code> | 달력 아래에 시간 입력란 추가. "오늘" 버튼이 "지금" 버튼으로 바뀜 |
| <code>timePickerPrecision</code> | <code>'min'</code> | <code>min</code>, <code>sec</code> |
| <code>allowUndefinedFlag</code> | <code>false</code> | 입력란을 비워 <code>undefined</code> 로 만들 수 있음 |
| <code>allowMultipleValuesFlag</code> | <code>false</code> | 여러 날짜. 입력란이 칩 입력으로 바뀌고 달력 버튼이 숨겨짐 |
| <code>showWeekNumbers</code> | - | 달력에 주 번호 |
| <code>popupVisibleFlag</code> | <code>false</code> | 달력 팝업 열림 여부. 코드로 열고 닫을 수 있음 |
| <code>hideTodayOrNowButton</code> <Badge type="warning" text="2026" /> | <code>false</code> | 오늘 / 지금 버튼 숨김 |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>value</code> 변경. 입력란은 Enter / 포커스 이동 때, 달력은 고를 때. 코드로 바꿔도 발생 |
| <code>show</code> / <code>hide</code> | 달력 팝업 열림 / 닫힘 |

메서드: `incrementDay()`, `decrementDay()`, `incrementMonth()`, `decrementMonth()` (하루 / 한 달 앞뒤로. `change` 발생).

### TweakerDate 표시 방식

TweakerDate 는 옵션에 따라 안에 만드는 컨트롤이 달라집니다.

| 조건 | 만들어지는 컨트롤 | value |
| --- | --- | --- |
| `displayStyle: 'date'` (기본) | DatePicker | `Date` |
| `displayStyle: 'date'` + `timePickerFlag: true` | DatePicker + 시간 입력란 | `Date` (시각 포함) |
| `displayStyle: 'date'` + `allowMultipleValuesFlag: true` | 날짜 텍스트. 펼치면 여러 날짜를 고르는 DatePicker | `Date[]` |
| `displayStyle: 'time'` | TimePicker (시간만) | `Date` (날짜 부분은 그대로) |
| `readOnly: true` | 텍스트만 (`getStringFromValue` 결과) | - |

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | <code>undefined</code> | <code>Date</code>. 문자열, 숫자는 <code>Date</code> 로 바뀜 |
| <code>minValue</code> / <code>maxValue</code> | - | 범위. 문자열도 됨. 날짜로 못 바꾸면 범위 없음 |
| <code>timePickerFlag</code> | <code>false</code> | 날짜 + 시간 |
| <code>timePickerPrecision</code> | <code>'min'</code> | <code>min</code>, <code>sec</code>. 표시되는 날짜 텍스트에 초를 넣을지도 이 값으로 정함 |
| <code>displayStyle</code> | <code>'date'</code> | <code>date</code>, <code>time</code> |
| <code>allowResetToUndefinedByUIFlag</code> | <code>false</code> | 비우기 허용. 안의 DatePicker / TimePicker <code>allowUndefinedFlag</code> 로 전달 |
| <code>allowMultipleValuesFlag</code> | <code>false</code> | 여러 날짜 (<code>date</code> 에서만) |
| <code>readOnly</code> | <code>false</code> | 텍스트로만 표시 |
| <code>viewOptions</code> | - | 반영되는 키는 <code>showWeekNumbers</code> 하나 |

- TweakerDate 는 [TweakerBase](/tweakers/api/tweaker) 의 속성도 모두 가집니다. 단 `placeholder` 는 날짜 입력란에 쓰이지 않습니다. DatePicker 가 언어별 날짜 형식(한국어는 `yyyy/mm/dd`)을 플레이스홀더로 넣습니다.
- `displayStyle: 'time'` 이면 `minValue` / `maxValue` 가 TimePicker 에 전달되지 않아 화면에서 범위를 막지 않습니다.
- 이벤트는 다른 편집기와 같은 `change`, `liveChange`, `show` / `hide` 입니다. 발생하는 시점은 [날짜와 시간](/tweakers/editors#날짜와-시간) 에 있습니다.
- <Badge type="tip" text="2025" /> `TweakerDate.getDateAsString(date, intlOptions)` 는 `Intl.DateTimeFormat` 으로 날짜를 문자열로 바꾸는 정적 함수입니다. 언어는 플랫폼의 형식 언어를 씁니다. 화면과 같은 형식의 날짜 문자열이 화면 밖(엑셀, 메일 본문)에서 필요할 때 씁니다. 2026 에는 이 함수가 없으므로 `Intl.DateTimeFormat` 을 직접 씁니다.

```js
TweakerDate.getDateAsString(new Date(), { year: 'numeric', month: 'short', day: 'numeric' });
```

::: tip 그리드 셀
DataGridView 컬럼의 `typeRepresentation: 'date'` / `'datetime'` / `'time'` 이 TweakerDate 입니다 ([타입 표현](/datagridview/api/type-representation)).
:::

## Label

상태나 분류를 짧은 텍스트로 보여 주는 칩입니다. 닫기 아이콘을 붙이면 사용자가 지울 수 있습니다.

```js
const chip = new Label({ value: '승인', emphasize: 'success', appearance: 'closeable-chip' }).inject(el);
chip.addEventListener('close', function () { console.log('닫힘'); });
```

닫기 아이콘을 누르면 `close` 이벤트가 발생한 뒤 칩이 스스로 없어집니다. `close` 핸들러에서 `chip.destroy()` 를 호출하면 두 번 없애게 되어 콘솔에 오류가 남습니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | <code>''</code> | 표시할 텍스트 |
| <code>emphasize</code> | <code>'secondary'</code> | 색 |
| <code>appearance</code> | <code>'chip'</code> | <code>chip</code>, <code>closeable-chip</code> (닫기 아이콘, <code>close</code> 이벤트) |
| <code>maxDisplayLength</code> | <code>50</code> | 표시할 최대 글자 수. 넘으면 <code>...</code> 로 자름 |
| <code>icon</code> | <code>''</code> | 아이콘 |

## Expander

제목을 눌러 펼치고 접는 영역입니다.

```js
const body = UWA.createElement('div', { text: '상세 속성 ...' });
const exp = new Expander({ header: '상세', body: body, expandedFlag: true }).inject(el);
exp.addEventListener('collapse', function () { console.log('접힘'); });
```

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>header</code> | <code>''</code> | 제목 |
| <code>body</code> | - | 내용 요소 |
| <code>expandedFlag</code> | <code>false</code> | 펼침 여부 |
| <code>style</code> | <code>'filled-separate'</code> | CSS 에 있는 값: <code>filled-separate</code>, <code>filled-group</code>, <code>simple</code> |
| <code>interactiveFlag</code> | <code>true</code> | <code>false</code> 면 눌러도 안 접힘 |

메서드: `expand()`, `close()`, `toggle()`. 이벤트: `expand`, `collapse`.

## Popup

기준 요소 옆에 내용을 띄우는 팝업입니다. 드롭다운 패널, 간단한 설정 창에 씁니다.

```js
const btn = new Button({ label: '필터' }).inject(el);
const box = UWA.createElement('div', { text: '필터 내용', styles: { padding: 8 } });

const popup = new Popup({ target: btn.getContent(), trigger: 'click', position: 'bottom' });
popup.setBody(box);
popup.addEventListener('hide', function () { console.log('닫힘'); });
```

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>target</code> | <code>null</code> | 기준 요소 |
| <code>trigger</code> | <code>''</code> | 여는 조작. 공백으로 여러 개: <code>click</code>, <code>hover</code>, <code>focus</code>, <code>mousePress</code> |
| <code>position</code> | <code>'right'</code> | <code>top</code>, <code>bottom</code>, <code>left</code>, <code>right</code> |
| <code>autoHide</code> | <code>true</code> | 바깥을 누르면 닫힘 |
| <code>visibleFlag</code> | <code>false</code> | 표시 여부 |

메서드: `setBody(el)`, `getBody()`, `show()`, `hide()`, `toggle()`. 이벤트: `show`, `hide`.

## ProgressBar

진행률을 막대나 원으로 보여 주는 컨트롤입니다.

```js
const bar = new ProgressBar({ value: 0, emphasize: 'success' }).inject(el);
bar.value = 40;
bar.infiniteFlag = true;   // 끝을 모를 때
```

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | <code>0</code> | 0 ~ 100 |
| <code>shape</code> | <code>'linear'</code> | <code>linear</code>, <code>circular</code> |
| <code>emphasize</code> | <code>'info'</code> | 색 |
| <code>statusFlag</code> | <code>true</code> | 퍼센트 숫자 표시 |
| <code>infiniteFlag</code> | <code>false</code> | 진행률을 알 수 없을 때 씀. <code>value</code> 와 상관없이 계속 움직임 |

## Loader, ModalLoader

로딩 표시입니다. 처리하는 동안 화면의 한 영역에 오버레이(뒤를 덮는 반투명 층)를 깔아 조작을 막고 "로드 중..." 같은 문구를 보여 줍니다. `Loader` 를 직접 쓰기보다 `ModalLoader` 의 함수 두 개를 씁니다.

```js
require(['DS/Controls/ModalLoader'], function (ModalLoader) {
  const area = document.getElementById('grid');   // position 이 static 이면 안 됨

  ModalLoader.displayModalLoader(area, '저장 중...');
  save().then(function () {
    ModalLoader.removeModalLoader(area, '저장 중...');
  });
});
```

| 함수 | 설명 |
| --- | --- |
| `displayModalLoader(el, text?, callback?)` | 로딩 표시를 띄움. `text` 생략 시 번역된 "Loading" (한국어는 "로드 중..."). 여러 번 호출하면 횟수를 셈 |
| `removeModalLoader(el, text?)` | 횟수를 하나 줄임. 0 이 되면 로딩 표시를 없앰 |

::: warning 띄울 때와 같은 문구를 전달해야 없어집니다
`removeModalLoader` 는 `displayModalLoader` 에 전달한 것과 **같은 문구** 를 찾아서 횟수를 하나 줄입니다. 문구가 다르면 아무것도 하지 않아 로딩 표시가 남습니다. `display(el, '저장 중')` → `remove(el)` 처럼 한쪽만 생략해도 남습니다.
:::

::: warning position 이 static 인 요소에는 띄울 수 없습니다
`ModalContainer.createModal` 이 `position: static` 요소에 대해 `The given container is not positionned...` 예외를 던집니다. 대상 요소에 `position: relative` 를 줍니다.
:::

`Loader` 를 직접 쓸 때는 `new Loader({ text })` 로 만들고 `on(text)` / `off(text)` 로 띄우고 없앱니다. `update(40)` 을 호출하면 진행률 40% 가 표시됩니다. 전체 화면을 가리는 다른 방법은 [UIKIT Mask](/controls/uikit#mask) 입니다.

## 컨트롤 직접 만들기

`Abstract.inherit` 으로 같은 규칙(속성, 이벤트)을 따르는 컨트롤을 만듭니다. OOTB 의 FormV2(`DELWebCommonControls`)도 이 방식입니다.

```js
require(['UWA/Core', 'DS/Controls/Abstract'], function (UWA, Abstract) {
  const PartBadge = Abstract.inherit({
    name: 'partBadge',
    publishedProperties: {
      partNo: { defaultValue: '', type: 'string' },
      state: { defaultValue: 'WIP', type: 'string' }
    },
    buildView: function () {
      this._parent();
      this.elements.text = UWA.createElement('span').inject(this.elements.container);
    },
    _applyProperties: function (oldValues) {
      this._parent(oldValues);
      if (this.isDirty('partNo') || this.isDirty('state')) {
        this.elements.text.setText(this.partNo + ' (' + this.state + ')');
      }
    }
  });

  const badge = new PartBadge({ partNo: 'PRT-0001' }).inject(document.body);
  badge.state = 'RELEASED';
  badge.fire('change');
});
```

- `publishedProperties` 키마다 속성 getter / setter 가 생깁니다. 속성에 값을 대입하면 키 이름의 첫 글자를 대문자로 바꾼 `_apply키이름(old, new)` 을 호출하고(`partNo` 면 `_applyPartNo`), 이 메서드가 없으면 `_applyProperties({ 키: old })` 를 호출합니다.
- 처음 만들 때와 `setProperties()` 를 쓸 때는 `_applyProperties` 만 한 번 호출됩니다. 처음 만들 때는 모든 키가 `isDirty` 상태입니다.
- `this.elements.container` 는 `Abstract` 가 만들어 둔 `div.wux-controls-abstract` 입니다.
- 이벤트는 `this.fire('이름', options)` 로 발생시키고, `addEventListener` 로 받습니다.
