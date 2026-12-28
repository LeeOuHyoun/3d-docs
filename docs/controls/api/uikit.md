---
title: UIKIT API
---

# UIKIT API <Badge type="info" text="원본 분석" />

`DS/UIKIT/*` 모듈별 옵션, 메서드, 이벤트입니다. 사용법은 [UIKIT](/controls/uikit) 에 있습니다. 절 제목 앞에 `DS/UIKIT/` 를 붙인 것이 모듈 이름입니다. 예를 들어 `Input/Button` 은 `DS/UIKIT/Input/Button` 입니다.

```js
const btn = new Button({ value: '저장', className: 'primary', events: { onClick: function () { console.log('저장'); } } }).inject(el);
btn.addEvent('onClick', function () { console.log('두 번째'); });
```

- 옵션은 모듈의 기본값(`defaultOptions`)과 합쳐져 `this.options` 에 들어갑니다. `delay` 처럼 값이 객체인 옵션은 안쪽 키까지 합쳐지므로 바꿀 키만 적어도 됩니다. 표의 기본값이 `-` 인 옵션은 기본값이 없습니다.
- 이벤트 리스너는 옵션 `events: { onXxx: fn }` 이나 `x.addEvent('onXxx', fn)` 으로 등록합니다. 인자가 있는 이벤트는 `onClick(e)` 처럼 괄호 안에 적었고, `e` 는 브라우저 이벤트 객체입니다.
- `Mask` 를 뺀 모든 컨트롤에 `inject(el, where?)`, `getContent()`(컨트롤의 최상위 요소), `destroy()`, `addEvent()`, `removeEvent()` 가 있습니다. `where` 는 `'bottom'`(기본값), `'top'`, `'before'`, `'after'` 입니다.

## Input

`Input/Text`, `Input/Button`, `Input/Toggle`, `Input/Select` 등 `Input/*` 컨트롤의 부모 클래스입니다. 아래 옵션, 메서드, 이벤트는 이 컨트롤들에 공통입니다. `Input` 은 직접 만들지 않고 하위 모듈을 씁니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>''</code> | 컨트롤에 추가할 CSS 클래스 |
| <code>attributes</code> | <code>{}</code> | 입력 요소에 추가할 HTML 속성 |
| <code>value</code> | <code>''</code> | 처음 값 |
| <code>name</code> | <code>''</code> | 입력 요소의 <code>name</code> 속성 |
| <code>disabled</code> | <code>false</code> | <code>true</code> 면 비활성 상태로 만듦 |
| <code>commonClassName</code> | <code>'form-control'</code> | 값을 바꿔도 적용되지 않음 |
| <code>rounded</code> <Badge type="warning" text="2026" /> | <code>false</code> | <code>true</code> 면 모서리를 둥글게 표시 |
| <code>id</code> | - | 입력 요소의 <code>id</code> 속성 |
| <code>events</code> | - | 등록할 이벤트 리스너. <code>{ onChange: fn }</code> 형식 |

메서드: <code>getContent()</code>, <code>setFocus(b?)</code>, <code>focus()</code>, <code>blur()</code>, <code>setDisabled(b?)</code>, <code>isDisabled()</code>, <code>enable()</code>, <code>disable()</code>, <code>setName(name)</code>, <code>getName()</code>, <code>setId(id)</code>, <code>getId()</code>, <code>setValue(v)</code>, <code>getValue()</code><br>이벤트: <code>onChange(e)</code>, <code>onClick(e)</code>, <code>onMouseDown(e)</code>, <code>onKeyDown(e)</code>

- `setFocus()` 와 `setDisabled()` 의 인자를 생략하면 `true` 입니다. `set…()`, `focus()`, `blur()`, `enable()`, `disable()` 은 컨트롤 자신을 반환하므로 이어서 호출할 수 있습니다.
- `onChange` 는 브라우저의 `change` 이벤트와 같은 때 발생합니다. 텍스트 입력란이면 값을 바꾼 뒤 포커스가 빠질 때입니다. `setValue()` 로 값을 바꿀 때는 발생하지 않습니다 (`Input/Select` 는 발생합니다).

## Input/Button

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>'btn-default'</code> | 색은 <code>default</code>, <code>primary</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>error</code>. 모양은 <code>link</code>(링크처럼 표시), <code>block</code>(가로를 가득 채움), <code>large-icon</code>(큰 아이콘 아래에 라벨), <code>lite</code> <Badge type="warning" text="2026" />(배경과 테두리 없음). 크기는 <code>xsmall</code>, <code>small</code>, <code>large</code>. 공백으로 이어 여러 개를 지정하며, <code>btn-</code> 이 자동으로 붙음 |
| <code>dropdownCaret</code> | <code>true</code> | <code>dropdown</code> 을 지정했을 때 버튼에 화살표를 표시할지 여부 |
| <code>active</code> | <code>false</code> | <code>true</code> 면 눌린 모양으로 표시 |
| <code>rounded</code> <Badge type="warning" text="2026" /> | <code>false</code> | <code>true</code> 면 모서리를 둥글게 표시. <code>className</code> 을 함께 지정해야 기본 버튼 모양이 유지됨 |
| <code>value</code> | <code>''</code> | 버튼 라벨 (일반 텍스트) |
| <code>icon</code> | - | 아이콘 이름 (<code>fonticon-</code> 이 자동으로 붙음). 라벨 오른쪽에 두려면 <code>'search right'</code> 처럼 뒤에 <code>right</code> 를 적음 |
| <code>dropdown</code> | - | DropdownMenu 옵션 객체. 지정하면 버튼을 누를 때 메뉴가 열림 |

메서드: <code>setDropdown(options)</code>, <code>setIcon(name)</code>, <code>removeIcon()</code>, <code>setValue(text)</code>, <code>setActive(b?)</code>, <code>toggleActive()</code>, <code>isActive()</code>, <code>load(b?, text?)</code>, <code>setClassName(name)</code><br>이벤트: Input 과 같음

- `load()` 는 라벨을 `text` 로 바꾸고 버튼을 비활성 상태로 만듭니다. `text` 를 생략하면 사용자 언어의 기본 문구(한국어는 "로드 중...")가 표시됩니다. `load(false)` 를 호출하면 원래 라벨과 활성 상태로 돌아갑니다.
- `dropdown` 을 지정하면 메뉴의 이벤트가 버튼에서도 `onDropdownShow`, `onDropdownHide`, `onDropdownClick(e, item, keepOpen)`, `onDropdownClickOutside(e)` 로 발생합니다. `onDropdownMouseLeave` 는 `dropdown` 에 `scrollMode: false` 를 함께 지정했을 때만 발생합니다.

## Input/IconButton <Badge type="warning" text="2026" />

`Input/Button` 을 상속하며 라벨 없이 아이콘만 표시하는 버튼입니다. `setValue()`, `load()`, `removeIcon()` 은 호출해도 아무 일도 하지 않습니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> <Badge type="warning" text="2026" /> | <code>'lite'</code> | 버튼의 모양과 색. 값은 <code>Input/Button</code> 의 <code>className</code> 과 같음. 생략하면 <code>lite</code> 모양이 적용되지 않고 회색 배경으로 표시되므로 <code>'lite'</code> 도 직접 지정 |
| <code>dropdownCaret</code> <Badge type="warning" text="2026" /> | <code>true</code> | <code>dropdown</code> 을 지정했을 때 버튼에 화살표를 표시할지 여부 |
| <code>active</code> <Badge type="warning" text="2026" /> | <code>false</code> | <code>true</code> 면 눌린 모양으로 표시 |
| <code>rounded</code> <Badge type="warning" text="2026" /> | <code>true</code> | 모서리를 둥글게 표시할지 여부 |
| <code>value</code> <Badge type="warning" text="2026" /> | <code>'icon'</code> | 화면에 표시되지 않음 |
| <code>icon</code> <Badge type="warning" text="2026" /> | - | 아이콘 이름 (<code>fonticon-</code> 이 자동으로 붙음) 또는 이미지 주소. <code>.gif</code>, <code>.jpg</code>, <code>.jpeg</code>, <code>.tiff</code>, <code>.png</code>, <code>.svg</code> 로 끝나면 이미지로 보고 버튼 안에 <code>&lt;img&gt;</code> 를 넣으며, 버튼에 <code>has-image</code> 클래스가 추가됨 |

## Input/Text

`Input/Password` 는 `Input/Text` 를 상속해 `type="password"` 입력란을 만듭니다. 아래 옵션 가운데 `className`, `placeholder`, `required`, `pattern`, `maxlength` 만 적용됩니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>''</code> | 크기는 <code>xsmall</code>, <code>small</code>, <code>large</code> (각각 <code>input-xs</code>, <code>input-sm</code>, <code>input-lg</code> 클래스로 바뀜). 다른 이름은 그대로 추가됨 |
| <code>multiline</code> | <code>false</code> | <code>true</code> 면 여러 줄 입력란(<code>textarea</code>)을 만듦 |
| <code>spellcheck</code> | <code>true</code> | 브라우저 맞춤법 검사. <code>false</code> 를 지정해도 꺼지지 않으므로, 끄려면 <code>attributes: { spellcheck: 'false' }</code> 를 지정 |
| <code>fixIframedIosScroll</code> | <code>false</code> | <code>true</code> 면 iOS 의 iframe 안에서 입력란보다 긴 내용을 손가락으로 밀어 볼 수 있게 함 |
| <code>placeholder</code> | - | 값이 없을 때 입력란에 보이는 안내 문구 |
| <code>required</code> | - | <code>true</code> 면 필수 입력 |
| <code>pattern</code> | - | 입력 형식을 검사할 정규식 (HTML <code>pattern</code> 속성) |
| <code>maxlength</code> | - | 입력할 수 있는 최대 글자 수 |
| <code>rows</code> | - | 보이는 줄 수. <code>multiline: true</code> 일 때만 적용 |

메서드: <code>setFocus(b?)</code>, <code>getValue()</code>, <code>setClassName(name)</code><br>이벤트: Input 과 같음

`required` 와 `pattern` 은 잘못된 입력을 막지 않습니다. 검사는 `Form` 의 `validate()` 나 브라우저의 폼 제출 때 이루어집니다.

## Input/Toggle

라디오 버튼, 체크박스, 스위치를 만듭니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>type</code> | <code>'radio'</code> | <code>radio</code>(라디오 버튼), <code>checkbox</code>(체크박스), <code>switch</code>(스위치) |
| <code>className</code> | <code>''</code> | 크기는 <code>xsmall</code>, <code>small</code>, <code>large</code>. 색은 <code>default</code>, <code>primary</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>error</code>. <code>inline</code> 은 여러 토글을 한 줄에 나란히 배치. <code>toggle-</code> 이 자동으로 붙음 |
| <code>checked</code> | <code>false</code> | <code>true</code> 면 처음부터 선택된 상태 |
| <code>mixed</code> | <code>false</code> | <code>true</code> 면 일부만 선택된 모양으로 표시 (<code>checkbox</code> 만). 사용자가 눌러도 풀리지 않으므로 <code>setMixed(false)</code> 로 해제 |
| <code>label</code> | - | 토글 옆에 표시할 라벨. 생략하면 <code>value</code> 를 표시 |
| <code>required</code> | - | <code>true</code> 면 필수 선택 |

메서드: <code>isChecked()</code>, <code>setCheck(b?)</code>, <code>check()</code>, <code>uncheck()</code>, <code>setMixed(b?)</code>, <code>setLabel(text)</code>, <code>getLabel()</code>, <code>setClassName(name)</code><br>이벤트: Input 과 같음

- `name` 이 같은 라디오 버튼은 하나만 선택됩니다.
- 선택 여부는 `isChecked()` 로 확인합니다. `getValue()` 는 선택 여부와 관계없이 `value` 옵션의 값을 반환합니다 (생략하면 `'on'`).
- `check()`, `uncheck()`, `setCheck()`, `setMixed()` 로 바꿀 때는 `onChange` 가 발생하지 않습니다.
- `focus()` 와 `setFocus()` 를 호출해도 포커스가 옮겨지지 않습니다.

## Input/Select

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>options</code> | <code>[]</code> | 항목 배열. <code>{ label, value, selected, disabled, group }</code> 객체나 문자열을 적음. <code>value</code> 를 생략하면 <code>label</code> 이 값이 되고, <code>group</code> 이 같은 항목은 그 이름으로 묶임 |
| <code>maxHeight</code> | <code>240</code> | 펼친 목록의 최대 높이 (px) |
| <code>tooltipPosition</code> | <code>'top'</code> | 항목 툴팁을 표시할 위치 (<code>showTooltips: true</code> 일 때) |
| <code>placeholder</code> | 번역된 기본 문구 | 목록 맨 위에 놓는 안내 항목 (값은 <code>''</code>). 생략해도 사용자 언어의 기본 문구(한국어는 <code>(없음)</code>)로 만들어지며, <code>false</code> 를 지정해야 없어짐 |
| <code>multiple</code> | <code>false</code> | <code>true</code> 면 여러 개 선택 |
| <code>nativeSelect</code> | <code>false</code> | <code>true</code> 면 브라우저 기본 <code>select</code> 로 표시 |
| <code>showTooltips</code> | <code>false</code> | <code>true</code> 면 너비를 넘어 잘린 항목에 마우스를 올릴 때 전체 라벨을 툴팁으로 표시 |
| <code>renderTo</code> | - | 펼친 목록을 붙일 요소. 생략하면 컨트롤 안에 붙음. 컨트롤 자체는 <code>inject()</code> 로 붙임 |

메서드: <code>getOption(v)</code>, <code>getOptions(b?)</code>, <code>add(options)</code>, <code>addOption(option)</code>, <code>remove(v?)</code>, <code>removeOption(v)</code>, <code>enable(v?)</code>, <code>disable(v?)</code>, <code>setDisabled(b?, v?)</code>, <code>setPlaceholder(text)</code>, <code>getSelection(b?)</code>, <code>select(v, selected?, silent?)</code>, <code>clear(silent?)</code>, <code>setValue(v)</code>, <code>getValue()</code>, <code>toggleDropdown(b?)</code>, <code>setFocus(b?)</code>, <code>setClassName(name)</code>, <code>destroy()</code><br>이벤트: <code>onChange(e)</code>

- `getValue()` 는 선택한 값의 **배열** 을 반환합니다. 선택한 것이 없으면 안내 항목의 값인 `['']` 입니다.
- 인자 `v` 에는 항목의 값, 라벨, 0 부터 시작하는 위치(안내 항목 포함) 가운데 하나를 줍니다. `select()`, `remove()`, `enable()`, `disable()` 은 배열도 받습니다.
- `getOption()` 은 `<option>` 요소를 반환하고, 없으면 `null` 을 반환합니다. `getOptions()` 와 `getSelection()` 은 `<option>` 요소의 배열을 반환하며, 인자로 `false` 를 주면 안내 항목을 뺍니다.
- 코드로 선택을 바꿔도 `onChange` 가 발생합니다. 발생하지 않게 하려면 `select(v, true, true)` 처럼 `silent` 를 `true` 로 줍니다.
- `setValue()` 에 없는 값을 주면 안내 항목이 선택됩니다. `remove()` 를 인자 없이 호출하면 항목을 모두 제거합니다.

## Mask

객체를 만들지 않고 `Mask.mask(el)` 처럼 모듈의 함수를 바로 호출합니다. `el` 은 UWA 요소여야 하므로 일반 DOM 요소는 `UWA.extendElement(el)` 로 감싸서 줍니다.

| 함수 | 설명 |
| --- | --- |
| <code>mask(el, text?)</code> | <code>el</code> 위에 반투명 배경, 스피너, 문구로 로딩 표시를 띄움. <code>text</code> 를 생략하면 사용자 언어의 기본 문구 |
| <code>unmask(el)</code> | 로딩 표시 제거 |
| <code>isMasked(el)</code> | 로딩 표시가 켜져 있으면 <code>true</code> 반환 |

## Alert

영역 맨 위에 메시지를 차례로 쌓아 보여 줍니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>''</code> | 컨트롤에 추가할 CSS 클래스 |
| <code>messageClassName</code> | <code>'alert-primary'</code> | 메시지에 <code>className</code> 이 없을 때 쓰는 클래스 (색을 정함) |
| <code>animate</code> | <code>true</code> | 메시지가 나타나고 사라질 때 페이드 효과 사용 |
| <code>closable</code> | <code>true</code> | 값을 바꿔도 적용되지 않음 (닫기 아이콘은 항상 표시됨) |
| <code>visible</code> | <code>false</code> | <code>true</code> 면 붙이자마자 표시. <code>false</code> 면 <code>show()</code> 를 호출해야 메시지가 보임 |
| <code>hideDelay</code> | <code>2000</code> | <code>autoHide: true</code> 일 때 메시지가 사라지기까지의 시간 (ms) |
| <code>autoHide</code> | <code>false</code> | <code>true</code> 면 메시지가 자동으로 사라짐. 마우스를 올리고 있는 동안은 사라지지 않음 |
| <code>closeOnClick</code> | <code>true</code> | 메시지를 누르면 사라짐. <code>false</code> 면 닫기 아이콘을 눌러야 사라짐 |
| <code>icon</code> | <code>true</code> | 메시지 앞에 아이콘 표시 |
| <code>maximumVisibleMessages</code> | <code>5</code> | 동시에 표시하는 메시지 수. 넘는 메시지는 앞 메시지가 사라진 뒤에 표시됨 |
| <code>fullWidth</code> | <code>false</code> | <code>true</code> 면 너비를 가로 전체로 채움 |
| <code>attributes</code> | <code>{}</code> | 컨트롤에 추가할 HTML 속성 |
| <code>messages</code> | - | 처음에 표시할 메시지. <code>add()</code> 의 인자와 같은 형식 |
| <code>renderTo</code> | - | 붙일 요소. 지정하면 <code>inject()</code> 를 호출하지 않아도 됨 |

메서드: <code>add(message)</code>, <code>getMessages()</code>, <code>remove(el)</code>, <code>toggle()</code>, <code>show()</code>, <code>hide()</code>, <code>destroy()</code><br>이벤트: <code>onShowMessage(el)</code>, <code>onRemoveMessage(el)</code>, <code>onClick(e, el)</code>, <code>onShow</code>, <code>onHide</code>

- `add()` 에는 문자열이나 `{ className, message, attributes }` 객체를 주고, 여러 개는 배열로 줍니다. `className` 은 `primary`, `success`, `warning`, `error` 입니다.
- `message` 는 HTML 로 해석됩니다. 서버 메시지나 사용자 입력은 이스케이프해서 넣습니다.
- `getMessages()` 는 메시지 요소의 배열을 반환합니다. `remove()` 의 인자와 이벤트 인자의 `el` 도 메시지 요소입니다.

## Modal

헤더, 본문, 푸터로 구성된 모달 창입니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>''</code> | 컨트롤에 추가할 CSS 클래스 |
| <code>animate</code> | <code>false</code> | 열고 닫을 때 페이드 효과 사용 |
| <code>closable</code> | <code>true</code> | 헤더에 닫기 아이콘 표시 |
| <code>overlay</code> | <code>true</code> | 뒤 화면을 덮는 반투명 오버레이 표시 |
| <code>visible</code> | <code>false</code> | <code>true</code> 면 붙이자마자 표시 |
| <code>escapeToClose</code> | <code>true</code> | Esc 키로 닫기 |
| <code>header</code> | - | 헤더 내용. 일반 문자열은 <code>h4</code> 로 감싸고, 태그가 있으면 HTML 로 해석 |
| <code>body</code> | - | 본문 내용 (문자열은 HTML) |
| <code>footer</code> | - | 푸터 내용 (버튼 배열 등) |
| <code>renderTo</code> | - | 붙일 요소. 오버레이도 여기에 붙음 |

메서드: <code>getHeader()</code>, <code>getBody()</code>, <code>getFooter()</code>, <code>setHeader(content)</code>, <code>setBody(content)</code>, <code>setFooter(content)</code>, <code>toggle()</code>, <code>show()</code>, <code>hide()</code>, <code>destroy()</code><br>이벤트: <code>onShow</code>, <code>onHide</code>

`getHeader()`, `getBody()`, `getFooter()` 는 그 영역의 DOM 요소를 반환합니다. `hide()` 는 숨기기만 하므로 다시 쓰지 않을 창은 `destroy()` 로 제거합니다.

## SuperModal

알림, 확인, 입력 창을 메서드 호출 한 번으로 띄웁니다. 창은 닫힐 때 자동으로 제거됩니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>''</code> | 창에 추가할 CSS 클래스 |
| <code>animate</code> | <code>false</code> | 열고 닫을 때 페이드 효과 사용 |
| <code>closable</code> | <code>true</code> | 헤더에 닫기 아이콘 표시 |
| <code>overlay</code> | <code>true</code> | 뒤 화면을 덮는 반투명 오버레이 표시 |
| <code>okButtonText</code> | 번역된 기본 문구 | 확인 버튼의 라벨. 한국어 기본 문구는 <code>확인</code> |
| <code>koButtonText</code> | 번역된 기본 문구 | 취소 버튼의 라벨. 한국어 기본 문구는 <code>취소</code> |
| <code>renderTo</code> | <code>document.body</code> | 창을 붙일 요소 |
| <code>callback</code> | - | 메서드를 호출할 때 콜백을 생략하면 대신 호출할 함수 |

메서드: <code>alert()</code>, <code>confirm()</code>, <code>prompt()</code>, <code>dialog()</code>, <code>next()</code><br>이벤트: <code>onShow</code>, <code>onHide</code>

| 메서드 | 콜백에 전달되는 값 |
| --- | --- |
| <code>alert(message, title?, callback?, okText?)</code> | 없음. 창이 닫히면 인자 없이 호출됨 |
| <code>confirm(message, title?, callback?, okText?, koText?)</code> | 확인은 <code>true</code>, 취소는 <code>false</code>, X / Esc 는 <code>undefined</code> |
| <code>prompt(message, title?, callback?, okText?, koText?, placeholder?, required?, value?, maxlength?)</code> | 확인은 입력한 값, 취소는 <code>false</code>, X / Esc 는 <code>undefined</code> |
| <code>dialog({ title, body, buttons })</code> | 콜백 없음. <code>buttons</code> 는 <code>Input/Button</code> 옵션에 <code>action</code> 을 더한 객체의 배열이고, 버튼을 누르면 <code>action(modal)</code> 이 호출됨 |
| <code>next()</code> | 콜백 없음. 지금 창을 닫고, 기다리는 창이 있으면 그 창을 엶 |

- `alert()`, `confirm()`, `prompt()` 에는 인자를 나열하는 대신 `{ message, title, callback, okButtonText, koButtonText, placeholder, required, value, maxlength }` 객체 하나를 줘도 됩니다.
- `dialog()` 의 버튼은 눌러도 창이 닫히지 않으므로 `action` 안에서 `modal.hide()` 를 호출합니다. 버튼의 `events` 옵션은 적용되지 않습니다. `className` 이 `primary` 인 버튼은 배열 순서와 관계없이 맨 앞에 놓입니다.
- 창이 열려 있을 때 다른 창을 띄우면 앞 창이 닫힌 뒤에 열립니다. 이렇게 기다리는 창이 있을 때 Esc 를 누르면 기다리던 창까지 모두 닫히고, 각 콜백에 `undefined` 가 전달됩니다. `animate: true` 면 지금 창만 닫힙니다.

## Tooltip

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>''</code> | 컨트롤에 추가할 CSS 클래스 |
| <code>animate</code> | <code>true</code> | 나타나고 사라질 때 페이드 효과 사용 |
| <code>offset</code> | <code>{ x: 0, y: 0 }</code> | 표시 위치에서 옮길 거리 (px) |
| <code>anchor</code> | <code>'target'</code> | 값을 바꿔도 적용되지 않음 |
| <code>position</code> | <code>'top'</code> | 기준 요소의 어느 쪽에 표시할지. <code>top</code>, <code>right</code>, <code>bottom</code>, <code>left</code> 와 <code>'top right'</code> 같은 조합 |
| <code>trigger</code> | <code>'hover focus'</code> | 여는 조작. <code>hover</code>, <code>focus</code>, <code>click</code>, <code>touch</code> 를 공백으로 이어 적음 |
| <code>autoHide</code> | <code>true</code> | 스크롤 등으로 기준 요소가 움직이면 닫힘 (<code>trigger</code> 에 <code>hover</code> 나 <code>click</code> 이 있을 때) |
| <code>autoHideOnClickOutside</code> | <code>true</code> | 툴팁과 기준 요소의 바깥을 누르면 닫힘 |
| <code>closeOnClick</code> | <code>false</code> | <code>true</code> 면 기준 요소를 누를 때 닫힘 |
| <code>delay</code> | <code>{ show: 500, hide: 250, click: true }</code> | 표시(<code>show</code>)와 숨김(<code>hide</code>)을 늦추는 시간 (ms). <code>click: false</code> 면 눌러서 열고 닫을 때는 늦추지 않음. <code>delay: false</code> 면 항상 바로 표시하고 숨김 |
| <code>target</code> | - | 기준 요소 (필수) |
| <code>body</code> | - | 내용 (HTML). 생략하면 기준 요소의 <code>title</code> 속성 값을 쓰고, <code>title</code> 속성은 비움 |
| <code>allowedPositions</code> | 모든 위치 | <code>position</code> 쪽에 자리가 모자랄 때 차례로 시도할 위치의 배열 |

메서드: <code>getBody()</code>, <code>setBody(content)</code>, <code>toggle()</code>, <code>show()</code>, <code>hide()</code>, <code>destroy()</code><br>이벤트: <code>onClickOutside(e)</code>, <code>onShow</code>, <code>onHide</code>

옵션 객체 대신 `new Tooltip(요소)` 나 `new Tooltip(요소, 'bottom')` 처럼 기준 요소와 위치만 줘도 됩니다. 이때 내용은 요소의 `title` 속성 값입니다.

## Popover

`Tooltip` 을 상속하며 제목과 본문이 있는 팝오버를 표시합니다. 아래 표에 없는 옵션은 Tooltip 과 같습니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>position</code> | <code>'right'</code> | 기준 요소의 어느 쪽에 표시할지 |
| <code>trigger</code> | <code>'click'</code> | 여는 조작 |
| <code>autoHideOnClickOutside</code> | <code>true</code> | 팝오버와 기준 요소의 바깥을 누르면 닫힘 |
| <code>delay</code> | <code>false</code> | 바로 표시하고 숨김. 늦추려면 Tooltip 처럼 <code>{ show, hide, click }</code> 객체를 지정 |
| <code>target</code> | - | 기준 요소 (필수) |
| <code>title</code> | - | 제목 (일반 텍스트) |
| <code>body</code> | - | 내용 (HTML) |
| <code>allowedPositions</code> | 위, 오른쪽, 아래, 왼쪽 | <code>position</code> 쪽에 자리가 모자랄 때 차례로 시도할 위치의 배열 |

메서드: <code>getTitle()</code>, <code>setTitle(text)</code>, <code>hide()</code><br>이벤트: Tooltip 과 같음

## Spinner

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>''</code> | 크기. <code>small</code> 이나 <code>large</code> |
| <code>hwaccel</code> | <code>true</code> | <code>transform: translate3d(0,0,0)</code> 스타일을 지정해 회전을 GPU 로 처리하게 함 |
| <code>visible</code> | <code>false</code> | <code>true</code> 면 붙이자마자 표시 |
| <code>spin</code> | <code>true</code> | 회전 애니메이션 실행 여부 |
| <code>animate</code> | <code>true</code> | 나타나고 사라질 때 페이드 효과 사용 |
| <code>duration</code> | - | 표시할 시간 (ms). 지정하면 붙이자마자 표시했다가 시간이 지나면 제거 |

메서드: <code>spin()</code>, <code>stop()</code>, <code>toggle()</code>, <code>show()</code>, <code>hide()</code>, <code>destroy()</code><br>이벤트: <code>onSpin</code>, <code>onSpinStop</code>, <code>onShow</code>, <code>onHide</code>

## Scroller

요소의 내용을 스크롤하고 UIKIT 모양의 스크롤바를 표시합니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>element</code> | <code>null</code> | 스크롤할 요소. 높이를 지정해 둬야 함 |
| <code>scrollbars</code> | <code>'auto'</code> | <code>'auto'</code> 는 UIKIT 모양의 스크롤바(iOS 는 기본 스크롤바), <code>'native'</code> 는 브라우저 기본 스크롤바 |
| <code>scrollbarsMargin</code> | <code>10</code> | 스크롤바 양 끝의 여백 (px) |
| <code>scrollbarsMinSize</code> | <code>50</code> | 스크롤바의 최소 길이 (px) |
| <code>dragForceStopOutOfFrame</code> | <code>true</code> | 스크롤바를 끌다가 iframe 밖으로 나가면 끌기를 끝냄 |

메서드: <code>scrollTo(x, y, ms?)</code>, <code>scrollToElement(el, align?, ms?)</code>, <code>update()</code>, <code>destroy()</code><br>이벤트: 없음

- `element` 자체가 스크롤 영역이 됩니다. `height: 100%` 처럼 높이를 지정하지 않으면 높이가 0 이 되어 내용이 보이지 않습니다.
- `scrollTo()` 의 `x`, `y` 는 스크롤할 위치(px)입니다. `scrollToElement()` 에는 요소나 선택자를 주고, `align` 에 `'center'` 나 `'bottom'` 을 주면 그 요소를 영역의 가운데나 아래에 맞춥니다. `ms` 를 주면 그 시간 동안 부드럽게 이동합니다.
- 내용의 크기가 바뀌면 스크롤바가 1초 안에 자동으로 맞춰집니다. 바로 맞추려면 `update()` 를 호출합니다.

## Menu

메뉴 항목의 목록입니다. `DropdownMenu` 와 `Iconbar` 가 안에서 쓰고, 항목의 키도 같습니다. `Menu` 를 직접 만들면 숨겨진 상태이므로 `show()` 를 호출해야 보입니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>multiSelect</code> | <code>false</code> | <code>true</code> 면 <code>selectable</code> 항목을 여러 개 선택할 수 있음 |
| <code>attributes</code> | <code>{}</code> | 컨트롤에 추가할 HTML 속성 |
| <code>items</code> | - | 항목 배열. 항목의 키는 다음 표와 같음 |

메서드: <code>hide()</code>, <code>show()</code>, <code>addItem(item)</code>, <code>removeItem(key)</code>, <code>updateItem(item)</code>, <code>enableItem(key)</code>, <code>disableItem(key)</code>, <code>getItem(key)</code>, <code>toggleSelection(item)</code>, <code>setHeight(px)</code>, <code>destroy()</code><br>이벤트: <code>onClick(e)</code>, <code>onShow</code>, <code>onHide</code>

| 항목 키 | 설명 |
| --- | --- |
| <code>text</code> | 항목 라벨 |
| <code>name</code> | 항목을 구분하는 이름. 생략하면 <code>text</code> 값 |
| <code>id</code> | 항목 요소의 <code>id</code>. 생략하면 <code>itm-</code> 로 시작하는 값이 자동으로 만들어짐 |
| <code>fonticon</code> | 아이콘 이름 (<code>fonticon-</code> 이 자동으로 붙음) |
| <code>icon</code> | 이미지 경로 또는 CSS 클래스. <code>fonticon</code> 을 함께 지정하면 적용되지 않음 |
| <code>title</code> | 마우스를 올릴 때 표시할 툴팁 텍스트 |
| <code>className</code> | <code>divider</code> 는 구분선, <code>header</code> 는 누를 수 없는 제목. 다른 값은 항목에 클래스로 추가됨 |
| <code>handler</code> | 항목을 누를 때 호출할 함수 (<code>DropdownMenu</code>, <code>Iconbar</code>) |
| <code>disabled</code> / <code>selectable</code> / <code>selected</code> | 비활성 / 선택 가능 / 선택된 상태. <code>selected: true</code> 면 <code>selectable</code> 도 켜짐 |
| <code>items</code> | 하위 메뉴의 항목 배열 (<code>DropdownMenu</code> 만) |
| <code>index</code> | 항목을 끼워 넣을 위치. 1 이 맨 앞이고, 항목 수보다 1 큰 값까지 지정할 수 있음 (넘으면 <code>TypeError</code>) |

- 인자 `key` 에는 항목의 `id`, `name`, 0 부터 시작하는 위치 가운데 하나를 줍니다. `getItem()` 은 항목 객체를 반환하고, 없으면 `false` 를 반환합니다.
- `updateItem({ id, text })` 는 `id` 로 찾은 항목에서 함께 적은 키만 바꿉니다. `DropdownMenu` 의 메서드로 호출합니다. `Menu` 를 직접 만들어 호출하면 `SyntaxError` 가 발생합니다.
- `toggleSelection()` 에는 `key` 가 아니라 `getItem()` 으로 얻은 항목 객체를 줍니다.

## DropdownMenu

기준 요소(`target`)를 누르면 열리는 메뉴입니다. 항목의 키는 위 `Menu` 의 표와 같습니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>subMenuMaxDepth</code> | <code>20</code> | 하위 메뉴를 만드는 최대 단계 수 |
| <code>maxItemsBeforeScroll</code> | <code>12</code> | 항목이 이 수를 넘으면 메뉴 안에서 스크롤 |
| <code>responsiveMode</code> | <code>true</code> | 하위 메뉴를 옆에 펼칠 자리가 없으면 지금 메뉴 자리에 바꿔 표시하고, 맨 위에 상위 메뉴로 돌아가는 항목을 둠 |
| <code>responsiveItemsWithSubMenusDivided</code> | <code>false</code> | <code>responsiveMode</code> 로 바꿔 표시할 때 라벨과 화살표의 동작을 나눌지 여부. <code>true</code> 면 라벨은 항목을 누른 것으로 처리하고, 화살표를 눌러야 하위 메뉴가 열림 |
| <code>scrollMode</code> | <code>true</code> | <code>maxItemsBeforeScroll</code> 을 적용할지 여부. <code>false</code> 면 항목을 모두 표시 |
| <code>zindex</code> | <code>1000</code> | 메뉴의 CSS <code>z-index</code> |
| <code>scrollableResponsive</code> | <code>false</code> | <code>responsiveMode</code> 로 바꿔 표시한 하위 메뉴에도 <code>maxItemsBeforeScroll</code> 을 적용할지 여부 |
| <code>target</code> | - | 기준 요소 |
| <code>items</code> | - | 항목 배열 |
| <code>bound</code> | <code>true</code> | <code>target</code> 을 누를 때 메뉴를 열고 닫음 |
| <code>contextual</code> | <code>false</code> | <code>true</code> 면 오른쪽 클릭 메뉴. <code>target</code> 을 생략하면 문서 전체에서 열림 |
| <code>closeOnClick</code> | <code>true</code> | 항목을 누르면 메뉴를 닫음 |
| <code>position</code> | <code>'bottom left'</code> | 메뉴가 열리는 위치. 세로는 <code>bottom</code>, <code>top</code>, 가로는 <code>left</code>, <code>center</code>, <code>right</code>. <code>top</code> 이라도 위쪽 공간이 아래쪽보다 좁으면 아래로 열림 |
| <code>offset</code> | <code>{ x: 0, y: 0 }</code> | 열리는 위치에서 옮길 거리 (px) |

메서드: <code>addItem(item)</code>, <code>removeItem(key)</code>, <code>updateItem(item)</code>, <code>enableItem(key)</code>, <code>disableItem(key)</code>, <code>getItem(key)</code>, <code>show()</code>, <code>hide()</code>, <code>getSelectedItems()</code>, <code>isSelected(key)</code>, <code>toggleSelection(item)</code>, <code>destroy()</code><br>이벤트: <code>onClick(e, item, keepOpen)</code>, <code>onShow</code>, <code>onHide</code>, <code>onClickOutside(e)</code>

- `onClick` 의 `item` 은 누른 항목입니다. `keepOpen` 은 하위 메뉴가 있는 항목을 눌러 메뉴가 닫히지 않을 때 `true` 입니다.
- 항목의 `handler` 는 `handler(e)` 로 호출되고, 함수 안의 `this` 는 메뉴입니다.
- 하위 메뉴에 항목을 추가하려면 `addItem({ parentItemId: 'edit', text: '복사' })` 처럼 상위 항목의 `id` 나 `name` 을 `parentItemId` 에 적습니다.
- `contextual: true` 면 메뉴가 열릴 때 `onShow` 가 발생하지 않습니다.

## Iconbar

아이콘 버튼을 가로로 늘어놓는 툴바입니다. 너비를 넘는 항목은 `...` 메뉴에 들어갑니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>items</code> | - | 항목 배열. 키는 <code>Menu</code> 와 같고, <code>text</code> 는 라벨 대신 툴팁으로 표시됨. 누르면 메뉴가 열리는 항목은 <code>items</code> 대신 <code>content: { type: 'dropdownmenu', options: { items: [] } }</code> 로 지정 |
| <code>tooltipsPosition</code> | <code>'top'</code> | 툴팁을 표시할 위치 |
| <code>tooltipsTrigger</code> | <code>'hover focus'</code> | 툴팁을 여는 조작 |
| <code>renderTo</code> | - | 붙일 요소 |
| <code>rounded</code> <Badge type="warning" text="2026" /> | - | <code>true</code> 면 항목과 <code>...</code> 메뉴 버튼을 둥근 <code>lite</code> 아이콘 버튼으로 표시 |

메서드: <code>show()</code>, <code>getItem(key)</code>, <code>addItem(item)</code>, <code>enableItem(key)</code>, <code>disableItem(key)</code>, <code>isInjected()</code>, <code>select(key, b?)</code>, <code>destroy()</code><br>이벤트: <code>onClick(e, item)</code>, <code>onShow</code>

- 항목의 `handler` 는 `handler(e, item)` 으로 호출됩니다.
- `select(key)` 는 그 항목 하나만 선택된 모양으로 표시하고, `select(key, false)` 는 표시를 해제합니다. 이벤트는 발생하지 않습니다.
- 항목을 제거하는 메서드는 없습니다.

## Form

필드 정의 배열로 입력 폼 전체를 만듭니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>className</code> | <code>'form-vertical'</code> | 라벨 위치. <code>vertical</code> 은 입력란 위, <code>horizontal</code> 은 입력란 왼쪽이고, <code>inline</code> 은 필드를 한 줄로 늘어놓고 라벨을 숨김. <code>form-</code> 이 자동으로 붙음 |
| <code>fields</code> | <code>[]</code> | 필드 정의 배열. <code>type</code>, <code>name</code>, <code>label</code>, <code>value</code>, <code>required</code>, <code>helperText</code>, <code>errorText</code> 와 해당 컨트롤의 옵션을 적음 |
| <code>buttons</code> | <code>[]</code> | 버튼 정의 배열. <code>Input/Button</code> 옵션에 <code>type</code> 과 <code>action</code>(누를 때 호출할 함수)을 더한 객체 |
| <code>labelSuffix</code> | <code>''</code> | 라벨 뒤에 붙일 문자열. 예: <code>':'</code> |
| <code>grid</code> | <code>'2 10'</code> | 라벨과 입력란의 너비 비율 (합이 12). <code>className</code> 이 <code>horizontal</code> 일 때만 적용 |
| <code>autocomplete</code> | <code>false</code> | <code>form</code> 요소의 <code>autocomplete</code> 속성. 텍스트 필드는 따로 꺼지므로, 자동 완성을 쓰려면 필드에 <code>autocomplete: 'on'</code> 을 지정 |
| <code>method</code> | <code>'POST'</code> | <code>url</code> 로 제출할 때의 HTTP 메서드 |
| <code>encoding</code> | <code>'application/x-www-form-urlencoded'</code> | <code>url</code> 로 제출할 때의 데이터 형식 (<code>enctype</code>) |
| <code>spellcheck</code> | <code>true</code> | 텍스트 필드의 브라우저 맞춤법 검사 |
| <code>url</code> | - | 제출할 주소. 지정하면 <code>onSubmit</code> 이벤트 뒤에 숨은 iframe 으로 폼을 전송. 서버 응답은 전달되지 않음 |
| <code>novalidate</code> | - | <code>true</code> 면 검사하지 않고 제출 |

메서드: <code>getFields(withButtons?)</code>, <code>getField(name)</code>, <code>getInput(name)</code>, <code>unvalidate()</code>, <code>validate(silent?)</code>, <code>submit(force?)</code>, <code>getAllInputInstances()</code>, <code>setDisabled(b?)</code>, <code>enable()</code>, <code>disable()</code>, <code>reset()</code>, <code>getValues()</code>, <code>getValue(name)</code>, <code>setValues(values)</code>, <code>setValue(name, v)</code>, <code>setClassName(name)</code><br>이벤트: <code>onSubmit(values)</code>, <code>onReset</code>, <code>onChange(name, value)</code>, <code>onValid</code>, <code>onInvalid</code>

- 필드 `type`: `text`, `textarea`, `email`, `url`, `tel`, `password`, `number`, `range`, `select`, `checkbox`, `radio`, `date`, `file`, `autocomplete`, `html`(`html` 키의 HTML 을 표시), `help`(`text` 키의 도움말을 표시). 다른 값은 `text` 로 처리됩니다. `hidden` 은 필드를 만들지 않으므로 `getValues()` 의 값에도 들어가지 않습니다.
- 버튼 `type`: `submit`, `reset`, 그 밖은 `button`. 배열 순서와 관계없이 `submit` 버튼이 맨 앞에 놓입니다.
- `getValues()` 의 값은 모두 문자열입니다. `checkbox` 는 `'true'` / `'false'`, 여러 개 고르는 `select` 는 쉼표로 이은 문자열이고, 비어 있는 `password` 는 빠집니다.
- `setValues()` 에서 `checkbox` 는 `true` / `false` 로 줍니다. 문자열 `'false'` 를 주면 선택됩니다. `radio` 와 `password` 는 `setValues()` 로 바뀌지 않습니다.
- `validate()` 는 검사를 통과하면 `true` 를 반환하고, 실패하면 오류 필드를 표시한 뒤 `false` 를 반환합니다. `validate(true)` 는 표시하지 않고 결과만 반환합니다. `submit()` 은 검사를 통과해야 제출하고, `submit(true)` 는 실패해도 제출합니다.
- `reset()` 은 처음 값으로 되돌리지 않고 값을 모두 비웁니다. `radio` 의 선택은 그대로입니다.
- `getFields()` 와 `getField()` 는 DOM 요소를, `getInput()` 은 컨트롤 객체를 반환합니다. `number` 필드의 컨트롤은 `getNumberInput(name)` 으로 얻습니다.
- `setDisabled()` 는 `number` 필드에 적용되지 않으므로 `getNumberInput(name).setDisabled()` 로 따로 비활성화합니다.
