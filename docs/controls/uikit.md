# UIKIT <Badge type="info" text="원본 분석" />

`DS/UIKIT/*` 는 UWA 컨트롤(`UWA/Controls/Abstract`) 위에 만든 Bootstrap 모양의 컨트롤입니다. 옵션은 `this.options` 에 저장되고, 화면은 메서드(`setValue`, `show`, `hide` ...)로 바꿉니다. 이벤트 이름은 `onClick` 처럼 `on` 으로 시작합니다.

새 화면은 [WebUX 컨트롤](/controls/webux-controls) 을 권장합니다. 두 계열의 비교는 [화면 컨트롤 개요](/controls/#쓸-컨트롤-고르기) 를 봅니다. 이 페이지는 기존 코드를 읽고 고칠 때, 그리고 `Mask` / `Alert` 처럼 간단한 컨트롤을 쓸 때를 위한 것입니다.

샘플: [03_feedback.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/03_feedback.html)

## 공통 사용법

```js
require(['DS/UIKIT/Input/Button'], function (Button) {
  const btn = new Button({
    value: '저장',
    className: 'primary',
    icon: 'floppy',
    events: {
      onClick: function (e) { console.log('저장'); }
    }
  }).inject(document.getElementById('buttons'));

  btn.addEvent('onClick', function () { console.log('두 번째 리스너'); });
  btn.setValue('수정');
  btn.disable();
});
```

| 할 일 | 코드 |
| --- | --- |
| 만들기 | `new X({ ... })`. 옵션은 `defaultOptions` 와 깊게 합쳐짐 |
| 이벤트 등록 | 옵션의 `events: { onXxx: fn }` 또는 `x.addEvent('onXxx', fn)` |
| 붙이기 | `x.inject(parent, where?)`. 많은 컨트롤이 `renderTo: 요소` 옵션도 받음 |
| 화면 요소 | `x.getContent()` |
| 정리 | `x.destroy()` |

옵션, 이벤트의 동작(깊은 합치기, `dispatchEvent` 인자 펼치기)은 [UWA 클래스](/uwa/class#options) 와 같습니다.

::: warning 이벤트 이름은 on 으로 시작합니다
UIKIT 컨트롤의 `addEvent` 는 `'onClick'`, `'onChange'` 처럼 씁니다. 요소의 `addEvent('click')` 과 반대입니다 ([UWA DOM](/uwa/element#이벤트)). `addEventListener` 는 없습니다.
:::

## Mask

영역 위에 반투명 배경과 스피너, 문구로 로딩 표시를 띄웁니다. 객체를 만들지 않고 함수만 씁니다.

```js
require(['DS/UIKIT/Mask'], function (Mask) {
  Mask.mask(widget.body, '불러오는 중...');
  load().then(function () {
    Mask.unmask(widget.body);
  });
});
```

| 함수 | 설명 |
| --- | --- |
| `mask(el, text?)` | 로딩 표시 띄우기. `text` 를 생략하면 사용자 언어의 기본 문구를 표시 (한국어는 "로드 중..."). 이미 표시되어 있으면 지우고 다시 만듦 |
| `unmask(el)` | 로딩 표시 제거 |
| `isMasked(el)` | 로딩 표시가 켜져 있는지 (`masked` 클래스) |

- `el` 은 **UWA 요소** 여야 합니다 (`addClassName`, `getElement` 를 씀). `document.getElementById` 로 얻은 요소는 `UWA.extendElement(el)` 로 감쌉니다 ([UWA DOM](/uwa/element#다른-방법으로-얻은-요소)).
- 로딩 표시가 켜져 있는 동안 `.masked` 클래스가 대상 요소에 `position: relative` 와 `overflow: hidden` 을 강제로 적용합니다. 대상의 `position` 을 미리 지정할 필요가 없고, 그동안 대상 안은 스크롤되지 않습니다.
- 횟수를 세지 않습니다. 두 곳에서 `mask` 하고 한 곳에서 `unmask` 하면 바로 사라집니다. 횟수가 필요하면 WebUX [ModalLoader](/controls/webux-controls#loader-modalloader) 를 씁니다.

## Input/Button

```js
const btn = new Button({ value: '삭제', className: 'error small', icon: 'trash' }).inject(el);
btn.load(true, '삭제 중...');    // 라벨을 바꾸고 비활성
btn.load(false);                 // 원래대로
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | <code>''</code> | 버튼 라벨 |
| <code>className</code> | <code>'btn-default'</code> | <code>primary</code>, <code>default</code>, <code>info</code>, <code>warning</code>, <code>error</code>, <code>success</code>, <code>link</code>, <code>block</code>, 크기 <code>small</code>, <code>large</code>, <code>xsmall</code>. 앞에 <code>btn-</code> 이 자동으로 붙음 |
| <code>icon</code> | - | 아이콘 이름. <code>fonticon-</code> 가 자동으로 붙음. <code>'floppy right'</code> 처럼 위치 지정 |
| <code>active</code> | <code>false</code> | 눌린 상태로 표시 |
| <code>disabled</code> | <code>false</code> | 비활성 |
| <code>dropdown</code> | - | DropdownMenu 옵션 객체. 지정하면 버튼을 누를 때 메뉴가 열림 |
| <code>rounded</code> <Badge type="warning" text="2026" /> | <code>false</code> | 모서리를 둥글게 표시. <code>className</code> 을 함께 지정해야 버튼의 기본 모양이 유지됨 |

메서드: `setValue(t)`, `getValue()`, `setIcon(name)`, `removeIcon()`, `setActive(b)`, `toggleActive()`, `isActive()`, `load(b, text?)`, `setClassName(c)`, `setDisabled(b)`, `enable()`, `disable()`, `focus()`.

이벤트: `onClick`, `onMouseDown`, `onChange`, `onKeyDown` (Input 공통).

2026 에는 아이콘만 있는 둥근 버튼 `DS/UIKIT/Input/IconButton` <Badge type="warning" text="2026" /> 이 추가되었습니다. `className: 'lite'` 를 직접 지정해야 `lite` 모양이 적용됩니다.

## Input/Text

```js
const title = new Text({ placeholder: '품명', required: true, maxlength: 40 }).inject(el);
title.addEvent('onChange', function () { console.log(title.getValue()); });
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | <code>''</code> | 값 |
| <code>placeholder</code>, <code>required</code>, <code>pattern</code>, <code>maxlength</code> | - | 같은 이름의 HTML 속성으로 들어감 |
| <code>multiline</code> | <code>false</code> | <code>true</code> 면 여러 줄 입력란(<code>textarea</code>). 줄 수는 <code>rows</code> 로 지정 |
| <code>name</code>, <code>id</code> | - | 입력란의 <code>name</code>, <code>id</code> 속성 |
| <code>attributes</code> | <code>{}</code> | 그 밖의 HTML 속성 |
| <code>className</code> | <code>''</code> | 입력란에 붙일 클래스. 작은 입력란은 <code>input-sm</code> |

`onChange` 는 브라우저의 `change` 이벤트로, 값을 바꾼 뒤 포커스가 빠질 때 발생합니다. 입력할 때마다 받으려면 `title.getContent().addEvent('input', fn)` 처럼 요소 이벤트를 씁니다. `Input/Password` 는 사용법이 같고 입력란이 `type="password"` 입니다.

## Input/Toggle

```js
const useFlag = new Toggle({ type: 'switch', label: '사용', checked: true }).inject(el);
useFlag.addEvent('onChange', function () { console.log(useFlag.isChecked()); });
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>type</code> | <code>'radio'</code> | <code>radio</code>, <code>checkbox</code>, <code>switch</code> |
| <code>label</code> | - | 라벨 텍스트 |
| <code>checked</code> | <code>false</code> | 처음 상태 |
| <code>mixed</code> | <code>false</code> | 일부 선택 모양 (<code>checkbox</code> 만) |
| <code>name</code> | - | 라디오 그룹 이름 |

::: warning 기본 type 은 radio 입니다
`type` 을 빼면 라디오가 됩니다. 체크박스는 `type: 'checkbox'` 를 꼭 씁니다.
:::

메서드: `isChecked()`, `check()`, `uncheck()`, `setCheck(b)`, `setMixed(b)`, `setLabel(t)`, `getLabel()`.

## Input/Select

```js
const state = new Select({
  placeholder: '상태 선택',
  options: [
    { label: '작업중', value: 'WIP' },
    { label: '릴리스됨', value: 'RELEASED', selected: true }
  ]
}).inject(el);

state.addEvent('onChange', function () {
  console.log(state.getValue());   // ['RELEASED']
});
state.setValue('WIP');
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>options</code> | <code>[]</code> | <code>{ label, value, selected, disabled }</code> 배열. <code>value</code> 를 빼면 <code>label</code> 이 값 |
| <code>placeholder</code> | - | 맨 위 안내 항목 (값 <code>''</code>). <code>false</code> 면 없음 |
| <code>multiple</code> | <code>false</code> | 여러 개 선택 |
| <code>nativeSelect</code> | <code>false</code> | <code>true</code> 면 브라우저 기본 <code>select</code> |
| <code>maxHeight</code> | <code>240</code> | 목록 최대 높이 |
| <code>showTooltips</code> | - | 항목에 툴팁을 보일지 여부 |

- `getValue()` 는 **배열** 을 반환합니다. 하나만 고르는 목록도 `getValue()[0]` 로 읽습니다.
- `placeholder` 를 주지 않아도 `false` 가 아니면 기본 문구(한국어는 `(없음)`) 항목이 맨 위에 들어갑니다.
- `setValue(v)`, `select(...)` 처럼 코드로 바꿔도 `onChange` 가 발생합니다.

메서드: `add(opts)`, `addOption(opt)`, `remove(v)`, `getOption(v)`, `getOptions()`, `getSelection()`, `clear()`, `setValue(v)`, `getValue()`, `setPlaceholder(t)`, `setDisabled(b)`.

## Alert

영역 맨 위에 메시지를 차례로 쌓아 보여 주는 컨트롤입니다.

```js
require(['DS/UIKIT/Alert'], function (Alert) {
  const alert = new Alert({ visible: true, autoHide: true, hideDelay: 3000 })
    .inject(widget.body, 'top');

  alert.add({ className: 'success', message: '저장했습니다.' });
  alert.add({ className: 'error', message: '권한이 없습니다.' });
});
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>visible</code> | <code>false</code> | <code>true</code> 가 아니면 <code>show()</code> 를 호출해야 보임 |
| <code>autoHide</code> | <code>false</code> | <code>hideDelay</code> 후 자동으로 사라짐 (마우스를 올리면 멈춤) |
| <code>hideDelay</code> | <code>2000</code> | 사라지기까지 대기 시간 (ms) |
| <code>closeOnClick</code> | <code>true</code> | 메시지를 누르면 사라짐 |
| <code>messageClassName</code> | <code>'alert-primary'</code> | 메시지에 <code>className</code> 이 없을 때 쓰는 클래스 (색을 정함) |
| <code>maximumVisibleMessages</code> | <code>5</code> | 동시에 표시하는 메시지 수. 넘는 메시지는 앞 메시지가 사라질 때까지 대기 |
| <code>icon</code> | <code>true</code> | 메시지 앞 아이콘 표시 여부 |
| <code>fullWidth</code> | <code>false</code> | 너비를 가로 전체로 채움 |
| <code>messages</code> | - | 초기에 표시할 메시지 |

- `add(메시지)` 의 메시지는 문자열 또는 `{ className, message, attributes }` 입니다. 배열로 여러 개를 한 번에 추가할 수도 있습니다.
- `className`: `primary`, `success`, `warning`, `error`. `info`, `default` 는 `primary` 로 바뀝니다.
- `message` 는 **HTML 로 해석** 됩니다. 서버 메시지나 사용자 입력은 이스케이프해서 넣습니다.
- Alert 요소(`.alert`)는 높이가 1px 이고, 메시지는 그 아래에서 본문 위에 겹쳐 표시됩니다. 본문을 아래로 밀어내지 않습니다. 보통 영역 맨 위(`'top'`)에 붙입니다.

::: warning closable: false 는 효과가 없습니다
옵션에 `closable` 이 있지만 코드는 값을 읽기만 하고 닫기 아이콘을 항상 붙입니다 (2025 기준).
:::

이벤트: `onShowMessage(el)`, `onRemoveMessage(el)`, `onClick(e, el)`, `onShow`, `onHide`. 메서드: `add`, `remove(el)`, `getMessages()`, `show()`, `hide()`, `toggle()`.

같은 일을 WebUX 로 하려면 [알림 메시지](/controls/notifications) 를 씁니다.

## Modal

헤더, 본문, 푸터로 구성된 모달 창입니다.

```js
require(['DS/UIKIT/Modal', 'DS/UIKIT/Input/Button'], function (Modal, Button) {
  const ok = new Button({ value: '확인', className: 'primary' });
  const modal = new Modal({
    header: '속성',
    body: '<p>내용</p>',
    footer: [ok],
    renderTo: widget.body
  });
  ok.addEvent('onClick', function () { modal.hide(); });
  modal.addEvent('onHide', function () { modal.destroy(); });
  modal.show();
});
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>header</code> | - | 헤더 제목 문자열(<code>h4</code> 로 감쌈) 또는 요소 |
| <code>body</code> | - | 내용 (문자열은 HTML) |
| <code>footer</code> | - | 푸터 내용 (버튼 배열 등) |
| <code>closable</code> | <code>true</code> | 헤더의 닫기 아이콘 표시 여부 |
| <code>overlay</code> | <code>true</code> | 뒤 화면을 가리는 배경 오버레이 |
| <code>escapeToClose</code> | <code>true</code> | Esc 로 닫기 |
| <code>visible</code> | <code>false</code> | 붙일 때 바로 보임 |
| <code>animate</code> | <code>false</code> | 페이드 효과 사용 여부 |
| <code>renderTo</code> | - | 붙일 컨테이너 요소. 오버레이도 여기에 붙음 |

- `inject` 또는 `renderTo` 로 붙인 뒤 `show()` 해야 보입니다.
- `hide()` 는 숨기기만 합니다. 다시 쓰지 않으면 `destroy()` 합니다.

메서드: `show()`, `hide()`, `toggle()`, `setHeader(c)`, `setBody(c)`, `setFooter(c)`, `getHeader()`, `getBody()`, `getFooter()`. 이벤트: `onShow`, `onHide`.

이 Modal 에 끌기, 크기 조절, 위치 저장을 더한 것이 [ENOFloatingPanel](/controls/enox-components#떠-있는-패널-enofloatingpanel) 입니다.

## SuperModal

알림, 확인, 입력 창을 메서드 호출 한 번으로 띄웁니다. 창은 닫힐 때 자동으로 정리됩니다.

```js
require(['DS/UIKIT/SuperModal'], function (SuperModal) {
  const sm = new SuperModal({ renderTo: widget.body });

  sm.alert('저장했습니다.', '완료');
  sm.confirm('삭제할까요?', '삭제', function (ok) { console.log(ok); });
  sm.prompt('새 이름', '이름 바꾸기', function (value) { console.log(value); });
  sm.dialog({
    title: '저장 확인',
    body: '<p>바꾼 내용을 저장할까요?</p>',
    buttons: [
      { value: '저장', className: 'primary', action: function (modal) { modal.hide(); } },
      { value: '취소', action: function (modal) { modal.hide(); } }
    ]
  });
});
```

| 메서드 | 인자 | 콜백 값 |
| --- | --- | --- |
| `alert(message, title?, callback?, okText?)` | 또는 `{ message, title, callback, okButtonText }` | 닫힐 때 인자 없이 호출됨 |
| `confirm(message, title?, callback?, okText?, koText?)` | 또는 `{ ..., koButtonText }` | 확인 `true`, 취소 `false`, X / Esc 는 `undefined` |
| `prompt(message, title?, callback?, okText?, koText?, placeholder?, required?, value?, maxlength?)` | 또는 같은 키의 객체 | 확인: 입력값, 취소: `false`, X / Esc: `undefined` |
| `dialog({ title, body, buttons })` | `buttons`: Input/Button 옵션 + `action(modal)` | - |

- `message` 는 일반 텍스트(`text`)로 들어가 안전합니다. `dialog` 의 `body` 는 HTML 입니다.
- 이미 열린 창이 있으면 다음 창은 대기열에 들어가고, 앞 창이 닫힌 뒤에 열립니다. 이 대기열은 **모든 SuperModal 객체가 함께 씁니다**.
- `dialog` 의 버튼은 누르면 `action` 만 호출합니다. 닫으려면 `modal.hide()` 를 호출합니다.

이벤트: `onShow`, `onHide`.

## Tooltip, Popover

```js
require(['DS/UIKIT/Tooltip', 'DS/UIKIT/Popover'], function (Tooltip, Popover) {
  new Tooltip({ target: btn.getContent(), body: '변경 내용을 저장합니다', position: 'bottom' });

  new Popover({ target: infoIcon, title: '상태', body: '<p>승인 후에는 수정할 수 없습니다.</p>' });
});
```

| 옵션 | Tooltip 기본값 | Popover 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>target</code> | - | - | 기준 요소 |
| <code>body</code> | - | - | 내용 (HTML) |
| <code>title</code> | - | - | 제목 (Popover) |
| <code>position</code> | <code>'top'</code> | <code>'right'</code> | <code>top</code>, <code>right</code>, <code>bottom</code>, <code>left</code>, <code>'top right'</code> 같은 조합 |
| <code>trigger</code> | <code>'hover focus'</code> | <code>'click'</code> | 여는 동작. 여러 개는 공백으로 이어 적음 |
| <code>delay</code> | <code>{ show: 500, hide: 250 }</code> | <code>false</code> | 표시 / 숨김 지연 시간 (ms) |
| <code>autoHideOnClickOutside</code> | <code>true</code> | <code>true</code> | 바깥을 누르면 닫힘 |

메서드: `show()`, `hide()`, `toggle()`, `setBody(c)`, `getBody()`, `setTitle(t)` (Popover), `destroy()`. 이벤트: `onShow`, `onHide`, `onClickOutside`.

WebUX 컨트롤에는 `tooltipInfos` 를 쓰는 편이 간단합니다 ([툴팁](/controls/webux-controls#툴팁)).

## Spinner

```js
const spinner = new Spinner({ visible: true }).inject(el);
spinner.hide();
spinner.show();
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>visible</code> | <code>false</code> | 붙일 때 바로 보임 |
| <code>spin</code> | <code>true</code> | 회전 애니메이션 실행 여부 |
| <code>className</code> | <code>''</code> | <code>small</code>, <code>large</code> 로 크기 지정 |

메서드: `show()`, `hide()`, `toggle()`, `spin()`, `stop()`. 이벤트: `onShow`, `onHide`, `onSpin`, `onSpinStop`. Mask 안에 들어가는 것도 이 Spinner 입니다.

## Scroller

내용 요소에 UIKIT 모양 스크롤바를 붙입니다.

```js
const list = UWA.createElement('div', { styles: { height: '100%' }, html: items });
new Scroller({ element: list }).inject(container);
```

`element` 가 스크롤될 내용입니다. 이 요소에 높이가 없으면 내용이 보이지 않으므로 `height: 100%` 를 지정하고, `container` 에는 높이를 정해 둡니다. 메서드: `scrollTo(x, y)`, `scrollToElement(el)`, `update()` (내용 크기가 바뀐 뒤 호출).

## DropdownMenu

```js
require(['DS/UIKIT/DropdownMenu'], function (DropdownMenu) {
  const menu = new DropdownMenu({
    target: btn.getContent(),
    items: [
      { text: '편집', fonticon: 'pencil', name: 'edit' },
      { text: '삭제', fonticon: 'trash', name: 'delete', handler: function () { console.log('삭제'); } },
      { className: 'divider' },
      { text: '내보내기', items: [ { text: 'CSV', name: 'csv' }, { text: 'Excel', name: 'xlsx' } ] }
    ],
    events: {
      onClick: function (e, item) { console.log(item.name); }
    }
  });
});
```

| 항목 키 | 설명 |
| --- | --- |
| `text` | 항목 라벨 |
| `name` | 항목을 구분하는 이름. 생략하면 `text` 값 |
| `fonticon` | 아이콘 이름 (`fonticon-` 이 자동으로 붙음) |
| `icon` | 이미지 경로 또는 클래스 |
| `handler` | 항목을 누를 때 호출할 콜백 (`this` 는 메뉴) |
| `disabled`, `selectable`, `selected` | 비활성 / 선택 가능 / 선택됨 상태 |
| `items` | 하위 메뉴 |
| `className: 'divider'` | 구분선 |

- `target` 을 누르면 열리고 닫힙니다 (기본값 `bound: true`). 오른쪽 클릭 메뉴는 `contextual: true` 입니다.
- 항목을 누르면 `onClick(e, item)` 과 `item.handler(e)` 가 모두 호출됩니다.

메서드: `show()`, `hide()`, `addItem(item)`, `removeItem(name)`, `enableItem(name)`, `disableItem(name)`, `getItem(name)`, `getSelectedItems()`.

WebUX 메뉴(`DS/Menu`)와의 차이는 [메뉴](/controls/menu#uikit-dropdownmenu-와-비교) 에 있습니다.

## Iconbar

아이콘 버튼을 가로로 나열하는 툴바입니다. 너비를 넘는 항목은 `...` 메뉴로 들어갑니다.

```js
const bar = new Iconbar({
  items: [
    { name: 'add', text: '추가', fonticon: 'plus' },
    { name: 'search', text: '검색', fonticon: 'search' },
    { name: 'settings', text: '설정', fonticon: 'cog', disabled: true }
  ],
  events: { onClick: function (e, item) { console.log(item.name); } }
}).inject(el);
```

- 항목 키는 DropdownMenu 와 같습니다. `text` 는 버튼 라벨 대신 툴팁으로 표시됩니다 (`tooltipsPosition` 기본 `'top'`).
- 메서드: `addItem(item)`, `enableItem(name)`, `disableItem(name)`, `getItem(name)`, `select(name)`.

## Form

필드 정의로 폼 전체를 만듭니다.

```js
require(['DS/UIKIT/Form'], function (Form) {
  const form = new Form({
    fields: [
      { type: 'text', name: 'partNo', label: '품번', required: true, placeholder: 'PRT-0000' },
      { type: 'select', name: 'state', label: '상태', options: [ { label: '작업중', value: 'WIP' }, { label: '릴리스됨', value: 'RELEASED' } ] },
      { type: 'checkbox', name: 'useFlag', label: '사용' }
    ],
    buttons: [ { type: 'submit', value: '저장' } ],
    events: {
      onSubmit: function (values) { console.log(values); }
    }
  }).inject(el);
});
```

| `type` | 만들어지는 컨트롤 |
| --- | --- |
| `text`, `textarea`, `email`, `url`, `tel` | Input/Text |
| `password` | Input/Password |
| `number`, `range` | Input/Number. `min` 0, `max` 10 이 기본값이라 범위를 지정해서 씀 |
| `select` | Input/Select |
| `checkbox`, `radio` | Input/Toggle |
| `date` | Input/Date |
| `file` | Input/File |
| `autocomplete` | Autocomplete. WebUX 자동 완성과의 차이는 [자동 완성 입력](/controls/autocomplete#비슷한-컨트롤과-비교) |
| `html` | 입력란이 아님. `html` 키에 적은 HTML 을 그 자리에 표시 |
| `hidden` | 만들지 않음. `getValues()` 와 `onSubmit` 의 값에도 들어가지 않음 |
| 그 밖 | `text` 로 바뀜 |

- 필드 키: `name`, `label`, `value`, `required`, `placeholder`, `helperText`, `errorText`, `className`, 타입별 옵션.
- `buttons` 의 `type`: `submit`, `reset`, 그 밖은 `button`.
- 저장 버튼을 누르면 `validate()` 를 통과할 때만 `onSubmit(값 객체)` 이 호출됩니다. 값 객체는 `getValues()` 와 같습니다.
- `checkbox` 값은 `'true'` / `'false'` **문자열** 입니다.

메서드: `getValues()`, `getValue(name)`, `setValues(obj)`, `setValue(name, v)`, `getField(name)`, `validate()`, `submit()`, `reset()`, `setDisabled(b)`. 이벤트: `onSubmit(values)`, `onReset`, `onChange(name, value)`.
