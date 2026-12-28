---
title: WebUX 컨트롤 API
---

# WebUX 컨트롤 API <Badge type="info" text="원본 분석" />

`DS/Controls/*` 컨트롤별 공개 속성(publishedProperties), 메서드, 이벤트입니다. 사용법은 [WebUX 컨트롤](/controls/webux-controls) 에 있습니다.

```js
const btn = new Button({ label: '저장' }).inject(el);
btn.label = '수정';
btn.addEventListener('buttonclick', function (e) { console.log(e.dsModel.label); });
```

- 표의 키는 생성자 옵션과 속성 이름입니다. `ctrl.키 = 값` 또는 `ctrl.setProperties({ ... })` 로 바꿉니다.
- 컨트롤은 모두 [Abstract](#abstract) 의 속성도 가집니다. 컨트롤이 아닌 `ModalLoader`, `ModalContainer`, `TooltipModel` 은 표에 있는 것만 있습니다.
- 이벤트는 `ctrl.addEventListener(이름, fn)` 으로 받습니다. `e.dsModel` 이 컨트롤, `e.options` 가 추가 정보입니다.
- `dimensionsChanged` 는 크기가 바뀔 때 발생하는 내부용 이벤트라 표에 넣지 않았습니다.

## Abstract

이 페이지의 컨트롤이 모두 상속하는 클래스입니다 (`DS/Controls/Abstract`, 부모는 `DS/Core/BaseComponent`). `Gauge`, `Tree`, `Scroller` 처럼 `UWA/Controls/Abstract` 를 상속한 예전 컨트롤에는 아래 속성이 없습니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>domId</code> | <code>string</code> | <code>null</code> | 화면 요소의 <code>id</code> |
| <code>disabled</code> | <code>boolean</code> | <code>false</code> | 비활성 |
| <code>visibleFlag</code> | <code>boolean</code> | <code>true</code> | 표시 여부 |
| <code>animation</code> | <code>object</code> | <code>null</code> | <code>show()</code> / <code>hide()</code> 때 실행할 애니메이션. <code>{ show, hide }</code> 에 <code>fade</code> 또는 <code>pop</code> 을 넣음. <code>hide</code> 를 넣으면 애니메이션만 실행되고 컨트롤은 숨겨지지 않음 |
| <code>touchMode</code> | <code>boolean</code> | - | 터치하기 쉽게 크게 표시. 비우면 기기 설정을 따름 |
| <code>tooltipInfos</code> | <code>DS/Core/TooltipModel</code> | - | 툴팁 (일반 객체도 됨) |
| <code>recId</code> | <code>string</code> | <code>null</code> | 화면 조작을 녹화하고 재생하는 테스트 도구가 요소를 찾는 id (<code>data-rec-id</code>) |
| <code>fireOnlyFromUIInteractionFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 사용자 조작으로 생긴 이벤트만 발생 (<code>dimensionsChanged</code> 는 예외). 타이머나 서버 응답 뒤에 생기는 이벤트는 발생하지 않음 |
| <code>identifier</code> | <code>string</code> | - | 컨트롤 식별자. 기본은 자동 테스트용이고, 그리드·창·DockingElement·Popup 에서는 화면 상태 저장 키로도 쓰임 (읽기 전용) |

| 메서드 | 설명 |
| --- | --- |
| <code>inject(parent, where?)</code> | 화면에 붙임. 자기 자신 반환 |
| <code>getContent()</code> | 화면 요소. 요소의 <code>dsModel</code> 이 컨트롤 |
| <code>remove()</code> | 화면에서만 제거. 컨트롤은 그대로 남음 |
| <code>destroy()</code> | 이벤트 리스너, 단축키, 크기 감시를 해제하고 컨트롤을 없앰 |
| <code>setProperties(obj)</code> | 속성 여러 개 변경. 읽기 전용 속성은 무시됨 |
| <code>addEventListener(name, fn, capture?)</code> / <code>removeEventListener</code> | 이벤트 등록 / 해제 (<code>getContent()</code> 에 위임) |
| <code>fire(name, options?)</code> | 이벤트를 발생시킴. 직접 만든 컨트롤에서 씀 |
| <code>show()</code> / <code>hide()</code> | <code>visibleFlag</code> 를 바꿈 (<code>animation</code> 의 <code>hide</code> 를 넣은 경우 제외) |
| <code>focus()</code> | 컨트롤에 포커스 이동 |
| <code>getPublishedPropertiesDefaultValue()</code> | 모든 속성의 기본값 객체 |
| <code>Abstract.inherit({ ... })</code> | 컨트롤 클래스 만들기 ([직접 만들기](/controls/webux-controls#컨트롤-직접-만들기)) |

## Button

`DS/Controls/Button`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>label</code> | <code>string</code> | <code>''</code> | 버튼 라벨 텍스트 |
| <code>emphasize</code> | <code>string</code> | <code>'secondary'</code> | <code>primary</code>, <code>secondary</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>error</code>, <code>medium-attention</code>, <code>high-attention</code> |
| <code>icon</code> | <code>object</code> | <code>''</code> | 아이콘. 문자열은 FontAwesome 아이콘 이름 또는 이미지 경로 (점이 있으면 경로로 처리). 3DS 아이콘은 객체 <code>{ iconName, fontIconFamily }</code> 로 넣음 |
| <code>iconSize</code> | <code>string</code> | <code>'1x'</code> | 아이콘 크기. <code>1x</code>, <code>2x</code> ... |
| <code>value</code> | <code>object</code> | - | 임의의 값. 어떤 버튼인지 구분할 때 씀 |
| <code>type</code> | <code>string</code> | <code>'standard'</code> | <code>standard</code>, <code>check</code>, <code>radio</code> |
| <code>checkFlag</code> | <code>boolean</code> | <code>false</code> | 눌림 상태 (<code>check</code>, <code>radio</code>) |
| <code>minWidth</code> | <code>integer</code> | <code>-1</code> | 최소 너비 px (<code>-1</code> 없음) |
| <code>minHeight</code> | <code>integer</code> | <code>-1</code> | 최소 높이 px |
| <code>preferredWidth</code> | <code>integer</code> | <code>-1</code> | 최대 너비 px. 넣으면 이 값을 넘지 않는 범위에서 부모 너비만큼 넓어짐 |
| <code>preferredHeight</code> | <code>integer</code> | <code>-1</code> | 최대 높이 px. 넣으면 이 값을 넘지 않는 범위에서 부모 높이만큼 높아짐 |
| <code>onClick</code> | <code>function</code> | - | 클릭하면 실행할 함수. <code>buttonclick</code> 리스너로 등록됨 |
| <code>clickMode</code> | <code>integer</code> | <code>0</code> | 클릭으로 처리하는 시점. <code>0</code> 마우스 버튼을 놓을 때, <code>1</code> 누를 때 |
| <code>multiSelFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 <code>type: 'radio'</code> 인 버튼을 여러 개 선택할 수 있음 |
| <code>displayStyle</code> | <code>string</code> | <code>'normal'</code> | <code>normal</code>, <code>lite</code>, <code>icon</code>, <code>lite-borders</code>, <code>flyout</code>, <code>smartIcon</code> |
| <code>showLabelFlag</code> | <code>boolean</code> | <code>true</code> | 라벨 표시. <code>false</code> 면 아이콘만 표시 |
| <code>allowUnsafeHTMLLabel</code> | <code>boolean</code> | - | <code>label</code> 을 HTML 로 해석. 비우면 전역 설정을 따름 |
| <code>labelPosition</code> <Badge type="warning" text="2026" /> | <code>string</code> | <code>'right'</code> | 아이콘 기준 라벨 위치. <code>right</code>, <code>bottom</code>. <code>displayStyle: 'smartIcon'</code> 에서만 적용 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>buttonclick</code> | 클릭, Enter, Space (비활성이면 발생하지 않음) | <code>{ ctrlKey, shiftKey, altKey }</code> |
| <code>buttonDblClick</code> | 더블 클릭 | - |
| <code>change</code> | <code>checkFlag</code> 변경 | - |

## Toggle

`DS/Controls/Toggle`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>type</code> | <code>string</code> | <code>'checkbox'</code> | <code>checkbox</code>, <code>radio</code>, <code>switch</code>, <code>toggleIcon</code> |
| <code>checkFlag</code> | <code>boolean</code> | <code>false</code> | 켜짐 여부 |
| <code>mixedState</code> | <code>boolean</code> | <code>false</code> | 일부 선택 표시 |
| <code>label</code> | <code>string</code> | <code>''</code> | 라벨 텍스트 |
| <code>value</code> | <code>object</code> | - | 임의의 값. ButtonGroup 에서 항목을 구분할 때 씀 |
| <code>internalLabelsFlag</code> | <code>boolean</code> | <code>false</code> | <code>switch</code> 안에 켜짐 / 꺼짐 기호(<code>l</code> / <code>O</code>) 표시 |
| <code>clickMode</code> | <code>integer</code> | <code>0</code> | 클릭으로 처리하는 시점. <code>0</code> 마우스 버튼을 놓을 때, <code>1</code> 누를 때 |
| <code>multiSelFlag</code> | <code>boolean</code> | <code>false</code> | 적용되지 않음. <code>true</code> 여도 하나를 켜면 같은 부모의 다른 <code>radio</code> 는 꺼짐 |
| <code>allowUnsafeHTMLLabel</code> | <code>boolean</code> | - | <code>label</code> 을 HTML 로 해석 |
| <code>iconsReference</code> | <code>array</code> | <code>[{"value":"checked","icon":"check"},{"value":"unchecked","icon":"wrong"},{"value":"checked_mixed","icon":""},{"value":"unchecked_mixed","icon":""}]</code> | 상태별 아이콘 (<code>toggleIcon</code>) |
| <code>icon</code> | <code>string&#124;WUXIconDefinition</code> | - | 라벨과 함께 표시할 아이콘. Button 과 달리 문자열은 3DS 아이콘 이름 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>checkFlag</code>, <code>mixedState</code>, <code>type</code> 변경 (코드로 바꿔도) | - |
| <code>buttonclick</code> | 클릭, Enter, Space | <code>{ ctrlKey, shiftKey, altKey }</code>. 키보드면 <code>key</code> 도 있음 |
| <code>valueChangedByKeyPressed</code> | 키보드로 <code>checkFlag</code> 를 바꿈 | <code>{ ctrlKey, shiftKey, altKey, key }</code> |
| <code>buttonDblClick</code> | 더블 클릭 | - |

메서드: <code>toggle()</code>. <code>checkFlag</code> 를 반대로 바꿉니다. <code>radio</code> 는 켜기만 하고, <code>mixedState</code> 가 <code>true</code> 면 <code>checkFlag</code> 는 그대로 두고 <code>mixedState</code> 만 <code>false</code> 로 바꿉니다.

## ButtonGroup

`DS/Controls/ButtonGroup`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>array</code> | - | 선택된 자식의 <code>value</code> 배열. 자식을 추가한 뒤에 넣어야 그 자식이 선택됨 |
| <code>type</code> | <code>string</code> | <code>'radio'</code> | <code>radio</code> 하나만 선택, <code>checkbox</code> / <code>switch</code> 여러 개 선택. 바꾸면 이미 추가한 자식의 <code>type</code> 도 바뀜. 나중에 추가하는 자식은 <code>type</code> 을 직접 맞춰야 함 (<code>standard</code> 인 Button 은 눌러도 선택되지 않음) |
| <code>minButtonWidth</code> | <code>integer</code> | <code>-1</code> | 자식 Button 의 최소 너비 px. 이미 추가한 자식에만 적용되므로 자식을 추가한 뒤에 넣음 |
| <code>preferredButtonWidth</code> | <code>integer</code> | <code>-1</code> | 자식 Button 의 최대 너비 px. 넣는 순서는 <code>minButtonWidth</code> 와 같음 |
| <code>multiSelFlag</code> | <code>boolean</code> | <code>false</code> | <code>type: 'radio'</code> 인 그룹의 Button 을 Ctrl 클릭으로 여러 개 선택. Toggle 자식에는 적용되지 않음 |
| <code>allowResetToUndefinedByUIFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 화면에서 마지막 하나를 해제할 수 없음 |
| <code>direction</code> <Badge type="warning" text="2026" /> | <code>string</code> | <code>'vertical'</code> | 배치 방향. <code>vertical</code>, <code>horizontal</code>. Toggle 만 있는 그룹에 적용되고, Button 이 있으면 항상 가로로 배치됨 |

| 메서드 | 설명 |
| --- | --- |
| <code>addChild(btn, index?)</code> / <code>removeChild(btn)</code> | 자식 Button / Toggle 추가 / 제거 |
| <code>moveButton(from, to)</code> | 순서 바꾸기. 버튼 객체가 아니라 현재 순번과 새 순번을 전달 |
| <code>getButtonCount()</code> / <code>getButton(index)</code> / <code>getButtonIndex(btn)</code> | 자식 개수 / 순번으로 자식 찾기 / 자식의 순번 |
| <code>getButtonFromValue(v)</code> | <code>value</code> 로 자식 찾기 |
| <code>selectValue(v)</code> / <code>selectIndex(i)</code> | 값 / 순번으로 선택. <code>selectIndex</code> 는 포커스도 그 자식으로 이동 |
| <code>selectNext()</code> / <code>selectPrevious()</code> | 포커스가 있는 자식의 다음 / 이전 자식으로 포커스 이동. <code>type: 'radio'</code> 면 선택도 바뀜. 포커스가 없으면 아무 일도 하지 않음 |

이벤트: <code>change</code> (<code>value</code> 변경)

## AbstractEditor

`LineEditor`, `Editor` 의 부모입니다 (`DS/Controls/AbstractEditor`).

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>requiredFlag</code> | <code>boolean</code> | <code>false</code> | 필수. 비면 <code>validFlag</code> 가 <code>false</code> |
| <code>placeholder</code> | <code>string</code> | <code>''</code> | 플레이스홀더(입력란 안내 문구) |
| <code>value</code> | <code>string</code> | <code>''</code> | 확정된 값 |
| <code>valueToCommit</code> | <code>string</code> | <code>''</code> | 타이핑 중인 값 |
| <code>validFlag</code> | <code>boolean</code> | <code>true</code> | 유효 여부 (브라우저 validity). 읽기 전용 |
| <code>selectAllOnFocus</code> | <code>boolean</code> | <code>false</code> | 포커스 때 전체 선택 |
| <code>escapeHTML</code> | <code>boolean</code> | <code>false</code> | 값을 HTML 이스케이프해서 보관 |
| <code>readOnlyFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | 읽기 전용 |
| <code>onDrop</code> <Badge type="warning" text="2026" /> | <code>function</code> | - | 입력란에 끌어 놓았을 때 호출되는 함수. <code>true</code> 를 반환하지 않으면 브라우저 기본 동작(놓은 텍스트 입력)을 막음 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 확정 (코드로 바꿔도) | - |
| <code>uncommittedChange</code> | 타이핑 (<code>valueToCommit</code> 변경) | <code>{ uncommittedValue }</code> |
| <code>validFlagChange</code> | <code>validFlag</code> 변경 | - |
| <code>focus</code> | 포커스 받음 | - |

메서드: <code>commitCurrentEntry()</code> (타이핑 중인 값을 확정)

## LineEditor

`DS/Controls/LineEditor`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>pattern</code> | <code>string</code> | <code>''</code> | 입력 형식을 검사하는 정규식 (HTML <code>pattern</code> 속성) |
| <code>sizeInCharNumber</code> | <code>integer</code> | <code>-1</code> | 글자 수 기준 너비 |
| <code>displayStyle</code> | <code>string</code> | <code>'text'</code> | <code>text</code>, <code>password</code>, <code>lite</code> |
| <code>autoCommitFlag</code> | <code>boolean</code> | <code>false</code> | 타이핑할 때마다 확정 |
| <code>value</code> | <code>string</code> | <code>''</code> | 확정된 값 |
| <code>autoCorrectFlag</code> | <code>boolean</code> | <code>true</code> | <code>pattern</code> 에 맞지 않는 값은 확정하지 않고 이전 값으로 되돌리며, <code>maxLength</code> 를 넘는 값은 자름. <code>false</code> 면 그대로 확정 |
| <code>displayClearFieldButtonFlag</code> | <code>boolean</code> | <code>false</code> | 지우기 버튼 표시 |
| <code>icon</code> | <code>string</code> | - | 입력란 오른쪽 아이콘. 누르면 <code>click</code> 발생 |
| <code>customDecoratorDefinition</code> | <code>Object</code> | - | 터치로 입력란을 눌렀을 때 띄울 키패드. <code>{ decoratorID }</code> |
| <code>maxLength</code> | <code>integer</code> | <code>-1</code> | 최대 글자 수 |

이벤트: AbstractEditor 이벤트 + <code>blur</code>, <code>clear</code> (지우기 버튼으로 확정된 값을 지움), <code>click</code> (입력란이나 <code>icon</code> 을 누름)

## Editor

`DS/Controls/Editor` (여러 줄)

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>string</code> | <code>''</code> | 확정된 값 |
| <code>widthInCharNumber</code> | <code>integer</code> | <code>20</code> | 글자 수 기준 너비 |
| <code>maxLength</code> | <code>integer</code> | <code>-1</code> | 최대 글자 수 |
| <code>nbRows</code> | <code>integer</code> | <code>2</code> | 화면에 보이는 줄 수 |
| <code>newLineMode</code> | <code>string</code> | <code>'shiftEnter'</code> | 줄바꿈 키. <code>shiftEnter</code> (Enter 는 확정), <code>enter</code> |
| <code>autoCommitFlag</code> | <code>boolean</code> | <code>false</code> | 타이핑할 때마다 확정 |
| <code>resizableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 사용자가 너비와 높이를 조절할 수 있음. <code>'vertical'</code> 처럼 CSS <code>resize</code> 값도 됨 |

이벤트: AbstractEditor 이벤트 + <code>blur</code>. 메서드: <code>setHeight(h)</code> (높이 px)

## ComboBox

`DS/Controls/ComboBox` 는 `ComboBoxBase` 를 상속합니다. 두 표를 합친 것이 ComboBox 의 속성입니다.

### ComboBoxBase

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>nbDisplayedElements</code> | <code>integer</code> | <code>-1</code> | 열린 목록에서 스크롤 없이 보이는 항목 수 (최대 10). 읽기 전용 |
| <code>selectedIndex</code> | <code>integer</code> | <code>-1</code> | 선택된 항목 순번 (-1 은 선택 없음) |
| <code>preselectedIndex</code> | <code>integer</code> | <code>-1</code> | 목록에서 확정 전 가리키고 있는(임시 선택) 항목 순번. 읽기 전용 |
| <code>selectedIndexes</code> | <code>array</code> | <code>[]</code> | 선택된 항목 순번 배열 (<code>multiSelFlag</code>) |
| <code>value</code> | <code>object</code> | - | 선택 값 (항목의 <code>value</code> / <code>valueItem</code>, 없으면 라벨 텍스트) |
| <code>currentValue</code> | <code>object</code> | - | <code>value</code> 와 같은 값. 여기에 넣어도 <code>value</code> 가 바뀜 |
| <code>label</code> | <code>string</code> | <code>''</code> | 선택된 항목의 라벨 텍스트. 여러 개면 <code>, </code> 로 이어 붙임. 읽기 전용 |
| <code>currentLabel</code> | <code>string</code> | <code>''</code> | <code>label</code> 과 같은 값. 읽기 전용 |
| <code>elementsList</code> | <code>array</code> | <code>[]</code> | 항목 배열. 문자열 또는 <code>{ label, value, icon, description }</code> |
| <code>elementsTree</code> | <code>TreeDocument</code> | - | 계층이 있는 목록일 때 <code>elementsList</code> 대신 넣는 TreeDocument |
| <code>multiSelFlag</code> | <code>boolean</code> | <code>false</code> | 여러 개 선택. 생성자에 함께 넣은 <code>value</code> 는 무시되므로 만든 뒤에 넣어야 함. 검색이 켜져 있으면 <code>value</code> 가 <code>undefined</code> 로 읽히므로 <code>selectedIndexes</code> 로 읽음 |
| <code>showToggleColumnForMultiSelFlag</code> | <code>boolean</code> | <code>true</code> | 여러 개 선택할 때 목록에 체크박스 표시 |
| <code>reachablePlaceholderFlag</code> | <code>boolean</code> | <code>false</code> | <code>enableSearchFlag: false</code> 에서 선택 없음(<code>-1</code>) 상태를 허용. <code>false</code> 면 첫 항목이 자동으로 선택됨 |
| <code>popupSizeAdjustPolicy</code> | <code>integer</code> | <code>1</code> | 드롭다운 목록 크기 조절 정책 (<code>SizeAdjustPolicyEnum</code>: 0 조절 안 함, 1 보이는 항목에 맞춤, 2 전체 항목에 맞춤, 3 영역에 맞춰 자름) |
| <code>mainElementSizeAdjustPolicy</code> | <code>integer</code> | <code>0</code> | 메인 요소(닫힌 상태의 선택 영역) 크기 조절 정책 (0 조절 안 함, 1·2 항목에 맞춤, 3 영역에 맞춰 자름) |
| <code>selectionStyle</code> | <code>string</code> | <code>''</code> | 선택된 항목의 표시 방식 (목록을 그리는 TreeListView 로 전달) |
| <code>onContextualEvent</code> | <code>function</code> | - | 목록에서 오른쪽 클릭했을 때 메뉴를 띄우는 함수 (목록을 그리는 TreeListView 로 전달) |
| <code>completeModel</code> | <code>function</code> | - | <code>elementsList</code> / <code>elementsTree</code> 로 목록을 만든 직후 호출되는 함수. 인자로 받은 TreeDocument 에 항목을 더 추가할 때 씀 |

### ComboBox 추가 속성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>placeholder</code> | <code>string</code> | <code>''</code> | 플레이스홀더 |
| <code>mainElementVisibleFlag</code> | <code>boolean</code> | <code>true</code> | 메인 요소(닫힌 상태의 선택 영역) 표시 여부 |
| <code>mainElementContent</code> | <code>string</code> | <code>'all'</code> | 메인 요소에 표시할 내용 (<code>'all'</code>: 아이콘·라벨 모두, <code>'icon'</code>: 아이콘만). <code>enableSearchFlag: false</code> 에서만 적용 |
| <code>expanderVisibleFlag</code> | <code>boolean</code> | <code>true</code> | 펼침 화살표 표시 |
| <code>enableSearchFlag</code> | <code>boolean</code> | <code>true</code> | 입력해서 목록 거르기 |
| <code>generateRegexpString</code> | <code>function</code> | 함수 | 입력한 문자열로 검색 정규식을 만드는 함수. 기본 함수는 입력한 문자열로 시작하는 라벨을 찾음 |
| <code>useMatchingSearchFunction</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 정규식 대신 <code>isNodeMatchingSearch</code> 로 찾음 |
| <code>isNodeMatchingSearch</code> | <code>function</code> | 함수 | 항목이 검색어와 일치하는지 반환하는 함수. 기본 함수는 라벨에 검색어가 들어 있으면 일치로 처리 |
| <code>autocompleteFlag</code> | <code>boolean</code> | <code>true</code> | 타이핑하면 일치하는 첫 라벨을 입력란에 자동 완성 |
| <code>actionOnClickFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 메인 요소를 눌러도 목록이 열리지 않고 <code>click</code> 만 발생. 목록은 화살표로 엶. <code>enableSearchFlag: false</code> 에서만 적용 |
| <code>expanderIcon</code> | <code>object</code> | <code>'expand-down'</code> | 펼침 아이콘 |
| <code>displayStyle</code> | <code>string</code> | <code>'normal'</code> | 모양 (<code>normal</code>, <code>lite</code>) |
| <code>getMainElementCustomization</code> | <code>function</code> | - | 메인 요소에 표시할 <code>{ label, icon }</code> 을 반환하는 함수. <code>enableSearchFlag: false</code> 에서만 적용 |
| <code>selectAllOnFocus</code> | <code>boolean</code> | <code>false</code> | 포커스 때 전체 선택 |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | 선택 변경 |
| <code>preselectionChange</code> | 목록에서 확정 전 가리키는 항목 변경 |
| <code>preDropdown</code> | 목록을 열기 직전. <code>fireOnlyFromUIInteractionFlag: true</code> 이고 검색이 켜져 있으면, 텍스트를 입력해서 열 때는 발생하지 않음 |
| <code>show</code> / <code>hide</code> | 목록 열림 / 닫힘 |
| <code>popupVisibilityChange</code> | 목록이 열린 뒤 목록 너비를 정했을 때. 닫힐 때는 발생하지 않음 |
| <code>modelLoaded</code> | 목록 모델 준비 완료 |
| <code>uncommittedChange</code> | 검색 입력 중 |
| <code>click</code> | 목록의 항목을 누름. <code>enableSearchFlag: true</code> 의 입력란, <code>actionOnClickFlag: true</code> 의 메인 요소를 눌러도 발생 |

## DatePicker

`DS/Controls/DatePicker`. 입력란(LineEditor) + 달력 버튼. 달력(Calendar)은 처음 열 때 불러옵니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>date</code> | <code>undefined</code> | 선택 날짜. 옵션에 키가 없으면 오늘, <code>value: undefined</code> 를 넣으면 빈 값. <code>allowMultipleValuesFlag</code> 면 배열 |
| <code>minValue</code> | <code>date</code> | <code>undefined</code> | 고를 수 있는 가장 이른 날짜. 바꾸면 현재 값도 범위로 맞춤 |
| <code>maxValue</code> | <code>date</code> | <code>undefined</code> | 고를 수 있는 가장 늦은 날짜. 바꾸면 현재 값도 범위로 맞춤 |
| <code>timePickerFlag</code> | <code>boolean</code> | <code>false</code> | 시간 입력란 추가. 날짜가 같아도 시각이 다르면 다른 값으로 처리 |
| <code>timePickerPrecision</code> | <code>string</code> | <code>'min'</code> | <code>min</code>, <code>sec</code> |
| <code>popupVisibleFlag</code> | <code>boolean</code> | <code>false</code> | 달력 팝업 열림 |
| <code>allowUndefinedFlag</code> | <code>boolean</code> | <code>false</code> | 화면에서 비우기 허용 |
| <code>allowMultipleValuesFlag</code> | <code>boolean</code> | <code>false</code> | 여러 날짜 선택. 고른 날짜는 칩으로 표시 |
| <code>showWeekNumbers</code> | <code>boolean &#124; string</code> | <code>undefined</code> | 달력에 주 번호 표시. 1월 1일이 있는 주를 1주로 보려면 <code>'JanuaryFirst'</code>, 첫 목요일이 있는 주를 1주로 보려면 <code>'FirstThursday'</code>. <code>true</code> 면 한 주가 월요일에 시작하는 지역은 <code>'FirstThursday'</code>, 그 밖의 지역은 <code>'JanuaryFirst'</code> 로 정해짐 |
| <code>hideTodayOrNowButton</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | 오늘 / 지금 버튼 숨김 |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>value</code> 변경 (코드로 바꿔도) |
| <code>show</code> / <code>hide</code> | 달력 팝업 열림 / 닫힘 |

메서드: <code>incrementDay()</code>, <code>decrementDay()</code>, <code>incrementMonth()</code>, <code>decrementMonth()</code>

## TimePicker

`DS/Controls/TimePicker`. 시간 입력란 + 시간 선택 팝업. DatePicker 의 시간 입력란과 TweakerDate 의 `displayStyle: 'time'` 화면이 이 컨트롤입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>date</code> | 지금 | 시각. <code>mode: 'duration'</code> 이면 밀리초 숫자 |
| <code>precision</code> | <code>string</code> | <code>'min'</code> | <code>min</code>, <code>sec</code> |
| <code>mode</code> | <code>string</code> | <code>'24'</code> (2026: <code>'time'</code>) | 2025: <code>24</code>, <code>12</code>, <code>duration</code>. 2026: <code>time</code> (언어 형식), <code>24</code>, <code>duration</code>. 그 밖의 값은 <code>time</code> 으로 바뀜 |
| <code>hoursStep</code> / <code>minutesStep</code> / <code>secondsStep</code> | <code>integer</code> | <code>1</code> | 팝업 증감 단위 |
| <code>popupVisibleFlag</code> | <code>boolean</code> | <code>false</code> | 팝업 열림 |
| <code>allowUndefinedFlag</code> | <code>boolean</code> | <code>false</code> | 비우기 허용 |

이벤트: <code>change</code>, <code>liveChange</code>, <code>show</code>, <code>hide</code>. 팝업이 열린 동안 값이 바뀌면 <code>liveChange</code> 가 발생하고, 팝업을 닫을 때 값이 열 때와 다르면 <code>change</code> 가 발생합니다. 2025 의 <code>mode: 'duration'</code> 에서는 <code>liveChange</code> 가 발생하지 않고, 값이 그대로여도 팝업을 닫으면 <code>change</code> 가 발생합니다.

<code>mode: 'duration'</code> 은 시각이 아니라 걸린 시간을 입력하는 모드입니다. 값은 밀리초 숫자이고 화면에는 <code>02h 30m</code> (<code>precision: 'sec'</code> 면 <code>02h 30m 05s</code>) 처럼 표시됩니다. <code>value</code> 없이 만들면 2025 는 0시부터 지금까지의 밀리초, 2026 은 <code>0</code> 입니다.

## Calendar

`DS/Controls/Calendar`. 입력란 없이 달력만 화면에 붙일 때 씁니다. OOTB 앱에서는 드물게 씁니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>date</code> | 오늘 | 선택 날짜. <code>allowMultipleValuesFlag</code> 면 배열 |
| <code>referenceDate</code> | <code>date</code> | <code>value</code> 또는 오늘 | 달력에 표시할 달을 정하는 날짜 |
| <code>minValue</code> / <code>maxValue</code> | <code>date</code> | - | 고를 수 있는 범위 |
| <code>allowMultipleValuesFlag</code> | <code>boolean</code> | <code>false</code> | 여러 날짜 선택 |
| <code>allowUndefinedFlag</code> | <code>boolean</code> | <code>false</code> | 선택 해제 허용 |
| <code>showWeekNumbers</code> | <code>boolean &#124; string</code> | - | 주 번호 표시. 값은 DatePicker 와 같음 |
| <code>hideTodayOrNowButton</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | 오늘 버튼 숨김 |

이벤트: <code>change</code>

## TweakerDate

`DS/Tweakers/TweakerDate` (부모는 `TweakerBase`. 2025 는 `TweakerRange` 를 거쳐 상속). 컨트롤이 아니라 편집기지만 날짜 입력란으로 같이 쓰여 여기에 둡니다. 공통 속성은 [Tweaker API](/tweakers/api/tweaker) 에 있습니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>date</code> | <code>undefined</code> | 선택 날짜. 문자열, 숫자는 <code>Date</code> 로 바뀌고, 날짜로 바꿀 수 없는 값을 넣으면 이전 값 유지 |
| <code>minValue</code> / <code>maxValue</code> | <code>date</code> | <code>undefined</code> | 고를 수 있는 범위. 날짜로 바꿀 수 없는 값을 넣으면 <code>undefined</code> (범위 없음) |
| <code>timePickerFlag</code> | <code>boolean</code> | <code>false</code> | 날짜와 시간을 함께 입력 |
| <code>timePickerPrecision</code> | <code>string</code> | <code>'min'</code> | <code>min</code>, <code>sec</code> |
| <code>displayStyle</code> | <code>string</code> | <code>'date'</code> | <code>date</code>, <code>time</code> |
| <code>stepValue</code> <Badge type="tip" text="2025" /> | <code>object</code> | <code>undefined</code> | TweakerRange 에서 물려받은 속성. 날짜 화면에는 적용되지 않음 |

| 화면 모듈 (VIEW_MODULES) | 고르는 조건 | 안의 컨트롤 |
| --- | --- | --- |
| <code>date</code> | 기본 | DatePicker |
| <code>date_allowMultipleValues</code> | <code>allowMultipleValuesFlag: true</code> | 텍스트 + 펼치면 DatePicker (여러 날짜) |
| <code>time</code> | <code>displayStyle: 'time'</code> | TimePicker |
| <code>readOnly</code> (TweakerBase) | <code>readOnly: true</code> | 읽기 전용 텍스트 |

| 함수 | 설명 |
| --- | --- |
| <code>getStringFromValue(v)</code> | 화면에 표시하는 날짜 문자열을 반환. 2025 는 <code>Intl.DateTimeFormat</code> 에 <code>{ year: 'numeric', month: 'short', day: 'numeric' }</code> 을 전달한 결과. <code>timePickerFlag</code> 면 시, 분(, 초)도 포함 |
| <code>compare(a, b)</code> | 정렬용 비교. 날짜끼리는 <code>DateUtils.compare</code> |
| <code>TweakerDate.getDateAsString(date, intlOptions)</code> <Badge type="tip" text="2025" /> | 정적 함수. 날짜를 <code>Intl.DateTimeFormat</code> 형식의 문자열로 바꿈 |

이벤트: <code>change</code>, <code>liveChange</code>, <code>show</code>, <code>hide</code> 와 TweakerBase 이벤트

## Label

`DS/Controls/Label`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>string</code> | <code>''</code> | 표시 텍스트 |
| <code>maxDisplayLength</code> | <code>integer</code> | <code>50</code> | 표시할 최대 글자 수. 넘으면 <code>...</code> 로 자르고 전체 텍스트는 툴팁으로 표시 (2025 는 만든 뒤에 바꾼 <code>value</code> 를 자르지 않음) |
| <code>emphasize</code> | <code>string</code> | <code>'secondary'</code> | 색. <code>primary</code>, <code>secondary</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>error</code> |
| <code>backgroundColor</code> | <code>Color.COLORS_STATUS</code> | - | 배경색. <code>DS/Utilities/Color</code> 의 <code>COLORS_STATUS</code> 에 있는 색만 적용됨 |
| <code>icon</code> | <code>string</code> | <code>''</code> | 아이콘. 문자열은 3DS 아이콘 이름 |
| <code>appearance</code> | <code>string</code> | <code>'chip'</code> | <code>chip</code>, <code>closeable-chip</code> (닫기 아이콘이 있음) |

이벤트: <code>close</code> (<code>appearance: 'closeable-chip'</code> 의 닫기 아이콘을 누름). 이벤트가 발생한 뒤 라벨은 스스로 없어집니다.

## Expander

`DS/Controls/Expander`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>header</code> | <code>string</code> | <code>''</code> | 제목 |
| <code>body</code> | <code>HTMLElement</code> | - | 내용 요소 또는 컨트롤. HTML 문자열을 넣으면 오류가 발생함 |
| <code>interactiveFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 제목을 눌러도 접히거나 펼쳐지지 않음 |
| <code>expandedFlag</code> | <code>boolean</code> | <code>false</code> | 펼침 여부 |
| <code>style</code> | <code>string</code> | <code>'filled-separate'</code> | <code>filled-separate</code>, <code>filled-group</code>, <code>simple</code> |
| <code>icon</code> | <code>object</code> | <code>''</code> | 제목 아이콘 |
| <code>height</code> | <code>string</code> | <code>'auto'</code> | 제목을 포함한 전체 높이 |
| <code>orientation</code> | <code>string</code> | <code>'vertical'</code> | 펼치는 방향. <code>vertical</code> 아래로, <code>horizontal</code> 옆으로 |
| <code>customHeader</code> | <code>object</code> | - | 제목 옆에 넣을 요소 또는 컨트롤 |
| <code>customHeaderPosition</code> | <code>string</code> | <code>'far'</code> | <code>customHeader</code> 의 위치. <code>near</code> 제목 바로 옆, <code>far</code> 반대쪽 끝 |
| <code>allowUnsafeHTMLHeader</code> | <code>boolean</code> | - | 제목을 HTML 로 해석 |
| <code>headerTooltipInfos</code> | <code>DS/Core/TooltipModel</code> | - | 제목 툴팁 |
| <code>stretchableContentFlag</code> | <code>boolean</code> | <code>false</code> | 내용 영역을 <code>height</code> 의 남은 높이까지 늘림 |
| <code>usePaddingFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>true</code> | 안쪽 여백 |

메서드: <code>expand()</code>, <code>close()</code>, <code>toggle()</code>. 이벤트: <code>expand</code>, <code>collapse</code>

## Popup

`DS/Controls/Popup`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>identifier</code> | <code>string</code> | <code>''</code> | <code>resizableFlag</code> 로 바꾼 크기를 저장하는 키. 읽기 전용(만들 때만 지정) |
| <code>position</code> | <code>string</code> | <code>'right'</code> | <code>top</code>, <code>bottom</code>, <code>left</code>, <code>right</code> |
| <code>alignment</code> | <code>string</code> | <code>'near'</code> | 기준 요소와 맞추는 쪽. <code>near</code> 왼쪽, <code>center</code> 가운데, <code>far</code> 오른쪽 (<code>position</code> 이 <code>left</code>, <code>right</code> 면 위쪽, 가운데, 아래쪽) |
| <code>visibleFlag</code> | <code>boolean</code> | <code>false</code> | 표시 여부 |
| <code>target</code> | <code>object</code> | <code>null</code> | 기준 요소 (trigger 이벤트를 받는 곳) |
| <code>positionTarget</code> | <code>object</code> | <code>null</code> | 위치 기준 (비우면 <code>target</code>) |
| <code>offset</code> | <code>vector2</code> | <code>{"x":0,"y":0}</code> | 기준 위치에서의 <code>{ x, y }</code> 오프셋 (px) |
| <code>constraint</code> | <code>string</code> | <code>'none'</code> | 팝업이 벗어나지 않게 할 영역. <code>none</code>, <code>screen</code> 또는 요소 |
| <code>trigger</code> | <code>string</code> | <code>''</code> | 여는 조작. <code>click</code>, <code>hover</code>, <code>focus</code>, <code>mousePress</code> (공백으로 여러 개). <code>escape</code> 를 함께 넣으면 팝업 안에 포커스가 있을 때 Esc 로 닫힘 |
| <code>mouseRelativePosition</code> | <code>boolean</code> | <code>false</code> | 마우스 위치에 팝업 표시 |
| <code>overlap</code> | <code>boolean</code> | <code>true</code> | 자리가 부족할 때 기준 요소를 가리는 것을 허용 |
| <code>overlapCallback</code> | <code>function</code> | 함수 | 화면 안에 팝업을 둘 자리가 없을 때 호출되는 함수. 기본 함수는 남은 공간에 맞춰 팝업을 줄이고 스크롤을 넣음 |
| <code>shouldDisplayCallback</code> | <code>function</code> | <code>null</code> | 팝업을 열기 전 표시 여부를 반환하는 함수 (<code>false</code> 면 열지 않음) |
| <code>beforeDisplayCallback</code> | <code>function</code> | <code>null</code> | 열기 직전에 호출되는 함수 (<code>{ preventDisplay: true }</code> 반환 시 열지 않음) |
| <code>postOverlapCallback</code> | <code>function</code> | <code>null</code> | <code>overlapCallback</code> 실행 뒤에 호출되는 함수 |
| <code>toggleFlag</code> | <code>boolean</code> | <code>true</code> | 기준 요소를 다시 누르면 닫힘 |
| <code>className</code> | <code>string</code> | <code>'wux-controls-popup'</code> | 바깥 요소 클래스 |
| <code>arrowBoxFlag</code> | <code>boolean</code> | <code>false</code> | 말풍선 화살표 |
| <code>autoHide</code> | <code>boolean</code> | <code>true</code> | 바깥을 누르면 닫힘. 2025 는 <code>trigger</code> 에 <code>click</code> 이 있을 때만 적용. 기준 요소를 감싼 영역을 스크롤하거나 창 크기를 바꾸면 이 값과 상관없이 닫힘 |
| <code>usePaddingFlag</code> | <code>boolean</code> | <code>true</code> | 안쪽 여백 |
| <code>forceKeepOrientation</code> | <code>boolean</code> | - | 자리가 부족할 때 <code>true</code> 면 <code>position</code> 의 반대쪽에만 배치를 시도하고, 아니면 나머지 두 방향에도 시도 |
| <code>resizableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 사용자가 크기를 조절할 수 있음 |
| <code>modalFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 바깥을 눌러 팝업이 닫힐 때 누름(<code>POINTERDOWN</code>) 이벤트를 뒤쪽 요소에 전달하지 않음. 클릭은 전달되고 오버레이도 없음 |
| <code>preferredHeight</code> <Badge type="warning" text="2026" /> | <code>number</code> | - | 높이 px. 비우면 내용 높이 |
| <code>canClosePopup</code> <Badge type="warning" text="2026" /> | <code>function</code> | 함수 | 바깥을 눌러 닫기 전에 <code>{ target }</code> 을 받아 호출되는 함수. <code>false</code> 를 반환하면 닫지 않음 |

메서드: <code>setBody(el)</code>, <code>getBody()</code>, <code>show()</code>, <code>hide()</code>, <code>toggle()</code>, <code>isElementInside(el)</code>. 이벤트: <code>show</code>, <code>hide</code>

## ProgressBar

`DS/Controls/ProgressBar`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>number</code> | <code>0</code> | 진행률. 0 ~ 100 |
| <code>shape</code> | <code>string</code> | <code>'linear'</code> | <code>linear</code>, <code>circular</code>, <code>spinner</code> |
| <code>emphasize</code> | <code>string</code> | <code>'info'</code> | 색. <code>info</code>, <code>success</code>, <code>warning</code>, <code>high-attention</code>, <code>pause</code> |
| <code>displayStyle</code> | <code>string</code> | <code>'normal'</code> | <code>normal</code>, <code>lite</code> (얇은 막대, 진행률 텍스트 없음) |
| <code>statusFlag</code> | <code>boolean</code> | <code>true</code> | 진행률(%) 텍스트 표시 |
| <code>infiniteFlag</code> | <code>boolean</code> | <code>false</code> | 진행률을 알 수 없을 때 씀. <code>value</code> 와 상관없이 계속 움직임 |
| <code>height</code> | <code>number</code> | - | 높이 px. <code>circular</code> (기본 60) 와 <code>spinner</code> (기본 15) 에만 적용 |
| <code>gradientAnimationFlag</code> | <code>boolean</code> | <code>true</code> | 그라데이션 움직임 |

이벤트: <code>change</code>

## Loader

`DS/Controls/Loader`

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>shape</code> | <code>string</code> | <code>'circular'</code> | <code>circular</code>, <code>spinner</code> |
| <code>fadeDuration</code> | <code>number</code> | <code>1000</code> | 나타남 / 사라짐 시간 (ms) |
| <code>text</code> | <code>string</code> | <code>''</code> | 안내 텍스트 |
| <code>showButtonFlag</code> | <code>boolean</code> | <code>false</code> | 취소 버튼 표시. 누르면 로딩 표시가 사라짐 |
| <code>height</code> | <code>number</code> | - | 진행 표시의 높이 px |
| <code>allowUnsafeHTMLText</code> | <code>boolean</code> | - | <code>text</code> 를 HTML 로 해석 |

| 메서드 | 설명 |
| --- | --- |
| <code>on(text?)</code> | 켜기. 호출할 때마다 횟수 +1, 처음에만 화면에 표시됨 |
| <code>off(text?)</code> | 같은 텍스트를 찾아 횟수 -1. 0 이면 사라짐 |
| <code>update(percent)</code> | 진행률 표시 (<code>'40%'</code> 또는 <code>40</code>). 비우거나 <code>0</code> 이면 진행률 없이 계속 움직임 |

이벤트: <code>show</code>, <code>hide</code>

## ModalLoader, ModalContainer

`DS/Controls/ModalLoader`, `DS/Controls/ModalContainer`. 객체를 만들지 않고 정적 함수만 씁니다.

| 함수 | 설명 |
| --- | --- |
| <code>ModalLoader.displayModalLoader(el, text?, callback?)</code> | <code>el</code> 위에 Loader 로 로딩 표시를 띄움. <code>el</code> 이 <code>position: static</code> 이면 예외 발생. <code>callback</code> 은 화면에 그려진 뒤 호출 |
| <code>ModalLoader.removeModalLoader(el, text?)</code> | 같은 텍스트의 호출 횟수를 하나 줄임. 0 이면 로딩 표시 제거 |
| <code>ModalContainer.createModal(el, content?, { transparentFlag }?)</code> | <code>el</code> 위에 오버레이 (<code>div.wux-controls-modalContainer</code>)와 내용을 표시함. <code>el</code> 이 <code>position: static</code> 이면 예외 발생 |
| <code>ModalContainer.removeModal(el)</code> | 오버레이 제거 |

## TooltipModel

`DS/Core/TooltipModel`. 컨트롤의 `tooltipInfos` 에 일반 객체를 전달하면 2025 는 이 클래스로 바꾸고, 2026 은 객체를 그대로 씁니다. 전달하는 코드는 같습니다. `DS/Controls/TooltipModel` 은 같은 클래스를 반환하지만 폐기 예정이라 콘솔에 오류가 표시됩니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>owner</code> <Badge type="tip" text="2025" /> | <code>object</code> | - | 툴팁이 달린 요소 (자동으로 채워짐) |
| <code>title</code> | <code>string</code> | <code>''</code> | 제목 |
| <code>postTitle</code> | <code>string</code> | <code>''</code> | 제목 뒤 보조 텍스트 |
| <code>shortHelp</code> | <code>string</code> | <code>''</code> | 짧은 설명 |
| <code>longHelp</code> | <code>string</code> | <code>''</code> | 긴 설명 |
| <code>shortHelpImage</code> | <code>string</code> | <code>''</code> | 짧은 설명 이미지 |
| <code>longHelpImage</code> | <code>string</code> | <code>''</code> | 긴 설명 이미지 |
| <code>shortHelpImageDimension</code> | <code>vector2</code> | <code>null</code> | 짧은 설명 이미지 크기 <code>{ x, y }</code> px. 비우면 150 × 75 |
| <code>longHelpImageDimension</code> | <code>vector2</code> | <code>null</code> | 긴 설명 이미지 크기 <code>{ x, y }</code> px. 비우면 150 × 75 |
| <code>initialDelay</code> | <code>integer</code> | <code>1000</code> | 마우스를 올린 뒤 표시까지 대기 (ms) |
| <code>shortToLongDelay</code> | <code>integer</code> | <code>2000</code> | 짧은 설명에서 긴 설명까지 (ms) |
| <code>reshowDelay</code> | <code>integer</code> | <code>1000</code> | 툴팁이 닫힌 뒤 이 시간(ms) 안에 다른 툴팁을 열면 <code>initialDelay</code> 를 기다리지 않고 바로 표시 |
| <code>mouseRelativePosition</code> | <code>boolean</code> | <code>true</code> | 마우스 위치 기준으로 표시 |
| <code>position</code> | <code>string</code> | <code>'bottom'</code> | <code>mouseRelativePosition: false</code> 일 때 요소를 기준으로 한 위치. <code>top</code>, <code>bottom</code>, <code>left</code>, <code>right</code> |
| <code>wrapPolicy</code> | <code>integer</code> | <code>1</code> | 줄바꿈 정책 (0 한 줄, 1 여러 줄) |
| <code>wrapThreshold</code> | <code>integer</code> | <code>270</code> | <code>wrapPolicy</code> 가 <code>1</code> 일 때 최대 너비 px |
| <code>allowUnsafeHTMLTitle</code> | <code>boolean</code> | - | <code>title</code> 을 HTML 로 해석 |
| <code>allowUnsafeHTMLShortHelp</code> | <code>boolean</code> | - | <code>shortHelp</code> 를 HTML 로 해석 |
| <code>allowUnsafeHTMLLongHelp</code> | <code>boolean</code> | - | <code>longHelp</code> 를 HTML 로 해석 |
| <code>moreHelpCB</code> | <code>function</code> | - | 툴팁의 자세히 보기 링크를 누르면 실행할 함수 |
| <code>getAllInformationCB</code> | <code>function</code> | - | 표시 직전에 호출되어 <code>{ model: { title, shortHelp, ... } }</code> 를 반환하는 함수. 2026 은 Promise 를 반환해도 됨 |
| <code>mouseOffset</code> <Badge type="warning" text="2026" /> | <code>object</code> | - | 마우스 위치에서 떨어질 거리 <code>{ x, y }</code> px. 대상이 <code>canvas</code> 요소일 때만 적용 |
