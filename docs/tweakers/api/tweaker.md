---
title: Tweaker API
---

# Tweaker API <Badge type="info" text="원본 분석" />

모든 편집기(TweakerString, TweakerNumber ...)가 `TweakerBase` 에서 물려받는 속성, 메서드, 이벤트입니다. 편집기별 세부 옵션은 [semantics](/tweakers/api/semantics) 에 있습니다.

```js
const tweaker = new TweakerNumber({ value: 1, minValue: 0 }).inject(el);
tweaker.addEventListener('change', function (e) { console.log(e.dsModel.value); });
```

## 속성

생성자 옵션으로 넣거나, 만든 뒤 `tweaker.키 = 값` / `tweaker.setProperties({ ... })` 로 바꿉니다. [semantics](/tweakers/api/semantics) 페이지의 키(`possibleValues`, `readOnly`, `placeholder` ...)도 같은 방식으로 넣고 바꿉니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>any</code> | 편집기별 | 현재 값 |
| <code>validState</code> | <code>boolean</code> | <code>true</code> | 현재 값이 유효한지 여부 (읽기 전용). 내장 편집기는 문자열의 <code>pattern</code>, <code>requiredFlag</code> 만 검사함 |
| <code>disabled</code> | <code>boolean</code> | <code>false</code> | 비활성화 여부 |
| <code>visibleFlag</code> | <code>boolean</code> | <code>true</code> | 표시 여부 |
| <code>touchMode</code> | <code>boolean</code> | - | 터치하기 쉽게 크게 그릴지 여부. 넣지 않으면 기기에 맞춰 정해짐 |
| <code>fireOnlyFromUIInteractionFlag</code> | <code>boolean</code> | <code>false</code> | true 면 사용자가 조작할 때만 이벤트가 발생함. 코드로 값을 바꾸면 <code>change</code>, <code>validStateChange</code> 등이 발생하지 않음 |
| <code>handleEditionCancel</code> | <code>boolean</code> | <code>true</code> | Esc 로 편집을 취소할 때 편집 전 값으로 되돌릴지 여부. false 면 문자열은 입력하던 값이 그대로 남음 |
| <code>executionContext</code> | <code>object</code> | - | 버튼 편집기의 콜백에 <code>e.context</code> 로 전달할 객체 |
| <code>getDisplayedInformation</code> | <code>function</code> | - | 읽기 표시에 보일 라벨과 아이콘을 직접 정하는 함수. 인자 없이 호출되고(<code>this</code> 는 편집기) <code>{ label, icon }</code> 을 반환함. <code>TweakerString</code> 콤보는 편집할 때도 적용됨 |
| <code>allowUnsafeHTMLContent</code> | <code>boolean</code> | <code>false</code> | 읽기 표시에서 문자열을 HTML 로 그릴지 여부. 사용자가 입력한 값에는 스크립트가 들어 있을 수 있으므로 HTML 에 넣기 전에 이스케이프함 |
| <code>numeric</code> | <code>boolean</code> | <code>false</code> | 숫자로 취급할지 여부. true 이고 <code>alignment</code> 를 넣지 않으면 읽기 표시를 오른쪽으로 정렬함 |
| <code>useWrappedView</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | 읽기 표시에서 긴 텍스트를 여러 줄로 줄바꿈해 보여 줄지 여부 |
| <code>invalidTooltip</code> <Badge type="warning" text="2026" /> | <code>object</code> | - | <code>validState</code> 가 false 일 때 경고 아이콘에 표시할 툴팁 <code>{ title, shortHelp }</code>. 넣지 않으면 입력란에는 필수 입력이나 형식 오류를 알리는 기본 문구가 보임. 문자열을 넣으면 툴팁이 보이지 않음 |

### 편집기별 속성

| 편집기 | 키 (기본값) |
| --- | --- |
| <code>TweakerString</code> | `value` (`''`), `displayStyle` (`'lineEditor'`), `pattern`, `requiredFlag`, `autoCorrectFlag`, `minLengthBeforeSearch`, `typeDelayBeforeSearch`, `keepSearchResultsFlag` |
| <code>TweakerNumber</code> | `value` (`0`), `displayStyle` (`'spinBox'`), `valueType` (`'number'`, `'integer'` 면 반올림해 저장), `stepValue` (`0.1`), `decimals` (`5`, 화면에 보이는 소수 자릿수), `units`, `colorFrom`, `colorTo`, `highExponentProperty` (`6`), `lowExponentProperty` (`6`). 마지막 둘은 지수 표기로 바꾸는 기준 ([숫자](/tweakers/api/semantics#숫자-tweakernumber)) |
| <code>TweakerBoolean</code> | `value` (`false`), `displayStyle` (`'checkbox'`), `label` |
| <code>TweakerColor</code> | `value` (`'ffffff'`, 앞에 `#` 없는 16진수. `'#368ec4'` 를 넣으면 `'368ec4'` 로 저장), `valueType` (`'color'`), `displayStyle` (`'colorpicker'`, 그 밖에 `std`, `colorBar`, `canvas`), `showAlphaFlag` |
| <code>TweakerFunction</code> | `value` (누르면 실행할 함수, 또는 AMD 모듈의 함수를 가리키는 `{ module, func, argument }`. 메뉴 버튼은 `{ menu: [...] }`. `{ callback }` 은 2026 부터), `label`, `icon`, `displayStyle` (`'button'`, 그 밖에 `buttonIcon`, `menu`, `menuIcon`, `menuIconWithCount`, `chevronMenuIcon`, `threeDotsMenu`), `emphasize` (`'secondary'`, `'primary'` 면 파란 버튼), `count` (`menuIconWithCount` 의 아이콘 옆 숫자. 999 를 넘으면 `999+`), `countLimit` <Badge type="warning" text="2026" /> (`999+` 처럼 줄여 보이는 기준을 999 대신 정함. `-1` 이면 줄이지 않음), `mainElementDisabledFlag` (`false`, `menu` 와 `menuIcon` 을 비활성화), `defaultModule`, `defaultFunction` (`value` 객체에 `module`, `func` 가 없을 때 쓸 이름) |
| <code>TweakerURLObject</code> | `value` (`{ label, url }`), `displayStyle` (`'clickableLabel'`, 그 밖에 `clickableLabelBlock`, `searchableLink`, `user`, `card`, `inlinedCard`), `hyperlinkTarget` (`'_blank'`) |
| <code>TweakerDate</code> | `value` (Date), `displayStyle` (`'date'`), `timePickerFlag`, `timePickerPrecision` (`'min'`) |
| <code>TweakerEnum</code> | `displayStyle` (`'combo'`), `valueType` (`'enumString'`), `possibleValues` |

기간, 배열, 벡터, 파일 같은 그 밖의 편집기는 [그 밖의 편집기와 보조 모듈](/tweakers/more-editors) 에 있습니다.

## 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>inject(parent, where?)</code> | <code>parent</code> 안의 맨 뒤에 붙이고 편집기 자신을 반환. <code>where</code> 로 <code>'top'</code>(안의 맨 앞), <code>'before'</code>, <code>'after'</code>(바로 앞, 바로 뒤)를 정할 수 있음 |
| <code>getContent()</code> | 화면 요소(<code>div.wux-tweakers</code>) 반환. 이 요소의 <code>dsModel</code> 이 편집기 |
| <code>remove()</code> | 화면에서 분리만 함 (이벤트와 리소스는 정리하지 않음) |
| <code>destroy()</code> | 화면에서 제거하고 이벤트와 리소스를 정리 |
| <code>setProperties(obj)</code> | 속성 여러 개를 한 번에 변경 |
| <code>addEventListener(name, fn) / removeEventListener</code> | 이벤트 등록 / 해제 |
| <code>disableEvents() / enableEvents()</code> | 이벤트 발생을 막음 / 다시 허용. 호출한 횟수를 세므로 같은 횟수로 짝을 맞춤. <code>validStateChange</code>, <code>viewBuilt</code> 는 막지 않음 |
| <code>getEventsAllowedState()</code> | 이벤트가 발생할 수 있는 상태인지 반환 (<code>disableEvents()</code> 로 막은 동안 false) |
| <code>getStringFromValue(value)</code> | 값을 화면에 보일 문자열로 바꿔 반환 (읽기 표시, 툴팁에 사용). 편집기를 직접 만들 때 재정의함 |
| <code>onPreEdit() / onPostEdit() / onCancelEdit()</code> | 편집 시작(취소할 때 되돌릴 값을 저장) / 확정(값이 바뀌었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값을 되돌리고 <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출함 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>computeContentSize()</code> | 내용이 잘리지 않는 데 필요한 너비(px)를 계산해 반환. 그리드가 컬럼 너비를 내용에 맞출 때 사용 |
| <code>setValueAsReference() / resetToReferenceValue()</code> | 현재 값을 기준값(<code>referenceValue</code>)으로 저장 / 값을 기준값으로 되돌림 |

`getValue()`, `setValue()` 는 없습니다. `value` 속성을 씁니다.

## 이벤트

브라우저의 DOM 이벤트로 발생하고 부모 요소로도 전파됩니다(버블링). 이벤트 객체의 `e.dsModel` 이 편집기, `e.options` 가 추가 정보입니다.

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | 값이 확정될 때(Enter, 포커스 이동, 콤보·달력 선택 등). 코드로 값을 바꿔도 발생. 편집기별 시점은 [편집기 종류별 사용법](/tweakers/editors) 에 있음 | <code>{}</code> |
| <code>liveChange</code> | 문자열 입력란은 타이핑할 때마다, 콤보는 목록에서 항목을 옮길 때마다, 슬라이더는 손잡이를 움직이는 동안 계속 발생. 숫자와 자동 완성 입력란은 값을 확정할 때 <code>change</code> 바로 앞에 발생하고, 체크박스와 버튼 그룹은 발생하지 않음 | <code>{ value }</code> |
| <code>preEdit</code> | 편집 중 처음으로 값이 바뀔 때(포커스만 받았을 때는 발생하지 않음). 체크박스, 버튼 그룹, 달력에서 고른 날짜는 발생하지 않음 | <code>{}</code> |
| <code>postEdit</code> | 값이 바뀐 편집이 끝날 때. 문자열 입력란은 Enter 를 누를 때가 아니라 포커스를 잃을 때 발생. <code>preEdit</code> 이 발생하지 않은 편집에서는 발생하지 않음 | <code>{}</code> |
| <code>cancelEdit</code> | Esc 로 편집을 취소할 때. 값이 바뀌어 있었으면 되돌린 값으로 <code>liveChange</code> 가 먼저 한 번 발생 | <code>{}</code> |
| <code>validStateChange</code> | <code>validState</code> 가 바뀔 때(타이핑 중에도 발생) | <code>{}</code> |
| <code>show / hide</code> | 팝업이 열릴 때 / 닫힐 때. 자동 완성 입력란은 <code>show</code> 가 발생하지 않고, 날짜는 처음 열 때 <code>show</code> 가 빠질 수 있음 | 콤보의 <code>hide</code> 는 <code>{ cancelFlag }</code> (Esc 로 닫으면 true) |
| <code>viewBuilt</code> | 비동기로 불러오는 화면(자동 완성 등)의 준비가 끝났을 때 | - |
