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

생성자 옵션으로 넣거나, 만든 뒤 `tweaker.키 = 값` / `tweaker.setProperties({ ... })` 로 바꿉니다. semantics 에 있는 키(`possibleValues`, `readOnly`, `placeholder` ...)도 모두 같은 방식입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>any</code> | 편집기별 | 현재 값 |
| <code>validState</code> | <code>boolean</code> | <code>true</code> | 현재 값의 유효 여부 (읽기 전용. pattern·requiredFlag 검사 결과) |
| <code>disabled</code> | <code>boolean</code> | <code>false</code> | 편집기 비활성 여부 |
| <code>visibleFlag</code> | <code>boolean</code> | <code>true</code> | 표시 여부 |
| <code>touchMode</code> | <code>boolean</code> | - | 터치 조작에 맞춘 큰 크기 표시 여부 |
| <code>fireOnlyFromUIInteractionFlag</code> | <code>boolean</code> | <code>false</code> | true 면 사용자 조작으로 생긴 이벤트만 발생 (코드로 값을 넣을 때 change 없음) |
| <code>handleEditionCancel</code> | <code>boolean</code> | <code>true</code> | Esc 로 편집 취소, 값 복원 |
| <code>executionContext</code> | <code>object</code> | - | 버튼 편집기 콜백의 <code>e.context</code> 로 전달 |
| <code>getDisplayedInformation</code> | <code>function</code> | - | 읽기 표시와 콤보 메인 요소의 라벨·아이콘({ label, icon })을 직접 계산해 반환하는 함수 |
| <code>allowUnsafeHTMLContent</code> | <code>boolean</code> | <code>false</code> | 읽기 표시에서 문자열을 이스케이프하지 않고 HTML 로 렌더링할지 여부 |
| <code>numeric</code> | <code>boolean</code> | <code>false</code> | 숫자형 값으로 취급 (alignment 미지정 시 오른쪽 정렬, 그리드 숫자 정렬 아이콘 사용) |
| <code>useWrappedView</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | - | 텍스트를 줄바꿈해 표시하는 wrappedView 모양 사용 여부 |
| <code>invalidTooltip</code> <Badge type="warning" text="2026" /> | - | - | validState 가 false 일 때 경고 아이콘에 표시할 툴팁 |

### 편집기별 속성

| 편집기 | 키 (기본값) |
| --- | --- |
| <code>TweakerString</code> | `value` (`''`), `displayStyle` (`'lineEditor'`), `pattern`, `requiredFlag`, `autoCorrectFlag`, `minLengthBeforeSearch`, `typeDelayBeforeSearch`, `keepSearchResultsFlag` |
| <code>TweakerNumber</code> | `value` (`0`), `displayStyle` (`'spinBox'`), `valueType` (`'number'`, `'integer'` 면 반올림해 저장), `stepValue` (`0.1`), `decimals` (`5`, 화면 자릿수), `units`, `colorFrom`, `colorTo`, `highExponentProperty`, `lowExponentProperty` |
| <code>TweakerBoolean</code> | `value` (`false`), `displayStyle` (`'checkbox'`), `label` |
| <code>TweakerColor</code> | `value` (`'ffffff'`, 앞에 `#` 없는 16진수. `'#368ec4'` 를 넣으면 `'368ec4'` 로 저장), `valueType` (`'color'`), `displayStyle` (`'colorpicker'`, 그 밖에 `std`, `colorBar`, `canvas`), `showAlphaFlag` |
| <code>TweakerFunction</code> | `label`, `icon`, `displayStyle` (`'button'`, 그 밖에 `menuIconWithCount` 등), `count` (999 를 넘으면 `999+`), `countLimit` <Badge type="warning" text="2026" /> (`-1` 이면 제한 없음), `emphasize` (`'secondary'`), `mainElementDisabledFlag`, `defaultModule`, `defaultFunction`. value 는 함수, `{ callback }`, `{ module, func, argument }` (AMD 모듈의 함수를 호출) |
| <code>TweakerURLObject</code> | `value` (`{ label, url }`), `displayStyle` (`'clickableLabel'`, 그 밖에 `searchableLink`), `hyperlinkTarget` (`'_blank'`) |
| <code>TweakerDate</code> | `value` (Date), `displayStyle` (`'date'`), `timePickerFlag`, `timePickerPrecision` (`'min'`) |
| <code>TweakerEnum</code> | `displayStyle` (`'combo'`), `valueType` (`'enumString'`), `possibleValues` |

기간, 배열, 벡터, 파일 같은 그 밖의 편집기는 [그 밖의 편집기와 보조 모듈](/tweakers/more-editors) 에 있습니다.

## 메서드

| 메서드 | 설명 |
| --- | --- |
| <code>inject(parent, where?)</code> | 화면에 붙임. 자기 자신 반환 |
| <code>getContent()</code> | 화면 요소 (<code>div.wux-tweakers</code>). 요소의 <code>dsModel</code> 이 편집기 |
| <code>remove()</code> | DOM 에서 분리만 함 (이벤트·리소스 정리는 하지 않음) |
| <code>destroy()</code> | DOM 을 제거하고 이벤트·내부 리소스를 정리 |
| <code>setProperties(obj)</code> | 속성 여러 개 변경 |
| <code>addEventListener(name, fn) / removeEventListener</code> | 이벤트 등록 / 해제 (<code>getContent()</code> 에 위임) |
| <code>disableEvents() / enableEvents()</code> | 이벤트 일시 정지 / 재개. 횟수를 세므로 짝을 맞춤 |
| <code>getEventsAllowedState()</code> | 이벤트 발생 허용 상태(boolean) 반환 |
| <code>getStringFromValue(value)</code> | 값을 화면 표시 문자열로 변환 (읽기 표시, 툴팁에 사용). 직접 만든 편집기에서 덮어씀 |
| <code>onPreEdit() / onPostEdit() / onCancelEdit()</code> | 편집 준비(취소용 값 저장) / 확정(변경이 있었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값 복원, <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>computeContentSize()</code> | 표시 내용의 너비(px) 계산. 그리드 컬럼 자동 너비 맞춤에 사용 |
| <code>setValueAsReference() / resetToReferenceValue()</code> | 현재 값을 기준값으로 저장 / 기준값으로 되돌림 (<code>referenceValue</code>) |

`getValue()`, `setValue()` 는 없습니다. `value` 속성을 씁니다.

## 이벤트

브라우저 DOM 이벤트이며 위로 전파(bubbles)됩니다. `e.dsModel` 이 편집기, `e.options` 가 추가 정보입니다.

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | 값 확정 시 발생. 코드로 값을 바꿔도 발생하며, 편집기마다 발생 시점이 다름 ([편집기 종류별 사용법](/tweakers/editors)) | 대개 <code>{}</code> |
| <code>liveChange</code> | 입력 중 실시간 변경 시 발생 (문자열은 타이핑할 때마다, 그 외 콤보 이동·슬라이더 클릭·스핀박스/날짜 Enter·Esc 복원 등 편집기마다 다름) | <code>{ value }</code> |
| <code>preEdit</code> | 편집 중 처음으로 값이 바뀔 때 발생 (포커스만 받고 값이 바뀌지 않으면 발생하지 않음) | - |
| <code>postEdit</code> | 값이 바뀐 편집이 끝날 때 발생 (값이 바뀌지 않았으면 발생하지 않으며, 문자열 입력란은 Enter 가 아니라 포커스를 잃을 때 발생) | - |
| <code>cancelEdit</code> | Esc 로 편집을 취소할 때 발생. 값을 되돌리면서 되돌린 값으로 <code>liveChange</code> 가 한 번 먼저 발생 | - |
| <code>validStateChange</code> | validState 값이 변경될 때 | - |
| <code>show / hide</code> | 팝업이 열릴 때 / 닫힐 때 | <code>hide</code>: <code>{ cancelFlag }</code> |
| <code>viewBuilt</code> | 비동기 화면 모듈 생성 완료 시 | - |
