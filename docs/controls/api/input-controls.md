---
title: 입력 컨트롤 API
---

# 입력 컨트롤 API <Badge type="info" text="원본 분석" />

숫자, 칩, 찾기, 파일 입력 컨트롤과 터치 키패드(Decorator)의 공개 속성(publishedProperties), 메서드, 이벤트입니다. 사용법은 [입력 컨트롤](/controls/input-controls) 에 있습니다.

```js
const spin = new SpinBox({ value: 1, minValue: 0, stepValue: 1 }).inject(el);
spin.value = 3;
spin.addEventListener('change', function (e) { console.log(e.dsModel.value); });
```

- 표의 키는 생성자 옵션이자 속성입니다. 만든 뒤에는 `ctrl.키 = 값` 또는 `ctrl.setProperties({ ... })` 로 바꿉니다.
- `Abstract` 를 상속한 컨트롤은 [Abstract](/controls/api/webux-controls#abstract) 의 속성(`disabled`, `visibleFlag`, `tooltipInfos`, `fireOnlyFromUIInteractionFlag` ...)도 모두 가집니다. 여기서는 다시 적지 않습니다.
- 이벤트는 `ctrl.addEventListener(이름, fn)` 으로 받습니다. `e.dsModel` 이 컨트롤, `e.options` 가 추가 정보입니다. `dimensionsChanged` 는 크기가 바뀔 때 발생하는 내부용 이벤트라 표에 넣지 않았습니다.
- Knob, Switch, SmartInput 은 `Abstract` 를 상속하지 않아 위 규칙을 따르지 않습니다. 사용법은 각 절에 있습니다.

## SpinBox

`DS/Controls/SpinBox` (부모 `Abstract`). 숫자를 입력하거나 버튼으로 증감하는 입력란입니다. 터치 키패드는 [SpinBoxDecorator](#spinboxdecorator), 단위 환산은 `DS/Units/Units` 가 처리합니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>number</code> | <code>0</code> | 값. 코드로 넣은 값도 <code>minValue</code> ~ <code>maxValue</code> 범위로 맞춤. 숫자로 바꿀 수 없는 값은 적용되지 않음. <code>'7.5'</code> 처럼 숫자로 된 문자열은 2025 에서는 문자열 그대로, 2026 에서는 숫자로 저장 |
| <code>units</code> | <code>string</code> | <code>''</code> | 값 뒤에 표시할 단위 (<code>'mm'</code>). 다른 단위를 붙여 입력하면 이 단위로 환산 |
| <code>minValue</code> | <code>number</code> | - | 최솟값 |
| <code>maxValue</code> | <code>number</code> | - | 최댓값 |
| <code>stepValue</code> | <code>number</code> | <code>0.1</code> | 버튼, 위 / 아래 키, 휠을 한 번 움직일 때의 증감량 |
| <code>pageStepValue</code> | <code>number</code> | <code>10</code> | PageUp / PageDown 키의 증감량 |
| <code>decimals</code> | <code>integer</code> | <code>5</code> | 화면에 표시할 소수 자릿수 (<code>0</code> ~ <code>9</code>). 입력하거나 코드로 넣은 <code>value</code> 는 그대로이고, 버튼이나 키로 증감한 결과만 이 자리에서 반올림. 2026 은 <code>null</code> 이면 자릿수 제한이 없고, 숫자가 아닌 값을 넣으면 <code>5</code> |
| <code>highExponentProperty</code> | <code>integer</code> | <code>6</code> | n. 절댓값이 10 의 n 제곱 이상이면 지수로 표시 (2025 <code>1e+6</code>, 2026 <code>1E6</code>) |
| <code>lowExponentProperty</code> | <code>integer</code> | <code>6</code> | n. 절댓값이 10 의 -n 제곱보다 작으면 지수로 표시 (<code>0</code> 제외). 2025 는 <code>decimals</code> 자리에서 반올림한 뒤 판정하므로, 기본 옵션에서는 <code>0</code> 으로 표시됨 |
| <code>displayStyle</code> | <code>string</code> | <code>'normal'</code> | <code>normal</code> 이면 증감 버튼 표시. 그 밖의 값이면 버튼 숨김 |
| <code>useScientificNotationFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 크기와 관계없이 항상 지수로 표시 |
| <code>displayCustomizer</code> | <code>function</code> | - | 폐기 예정. 지정하면 콘솔에 경고가 표시되고 <code>customFormatter</code> 로 적용됨 |
| <code>customFormatter</code> | <code>function</code> | - | 표시 형식을 정하는 함수 <code>fn(value)</code>. 화면에 표시할 문자열을 반환. 문자열이 아닌 값을 반환하면 기본 형식으로 표시 |
| <code>customValidator</code> | <code>function</code> | - | 입력을 검사하고 값을 정하는 함수 <code>fn(입력 문자열, 증감량, { operationType })</code>. 숫자나 <code>Promise</code> 를 반환. 증감할 때 <code>operationType</code> 은 <code>1</code> (증가) 또는 <code>2</code> (감소). 입력을 확정할 때는 증감량이 <code>0</code> 이고 세 번째 인자가 없음. <code>NaN</code> 을 반환하면 현재 값 + 증감량 |
| <code>typingFilter</code> | <code>boolean</code> | - | <code>true</code> 면 숫자, 소수점, 편집 키만 입력됨 (<code>-</code> 와 <code>e</code> 도 입력되지 않음). 함수를 주면 이 규칙에 더해 <code>fn(keyCode)</code> 가 <code>true</code> 를 반환한 키도 막음. <code>units</code> 가 있으면 적용되지 않음 |
| <code>allowUndefinedFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 입력란을 비울 수 있고, 이때 <code>value</code> 는 <code>undefined</code>. <code>Infinity</code> 를 넣어도 <code>undefined</code> 가 됨. <code>placeholder</code> 가 없으면 빈 입력란에 <code>- -</code> 표시 |
| <code>useLocaleDisplayOutsideEdition</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 편집 중이 아닐 때 지역 형식으로 표시 (<code>1,234.5</code> 처럼 천 단위 구분 기호가 붙음). 2026 에서 삭제 |
| <code>handleEditionCancel</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 Esc 를 눌렀을 때 마지막으로 확정한 값으로 되돌림 |
| <code>customDecoratorDefinition</code> | <code>Object</code> | - | <code>{ decoratorID }</code>. 터치로 입력할 때 표시할 키패드의 ID ([DecoratorManager](#decoratormanager)). 비우면 기본 숫자 키패드 |
| <code>selectAllOnFocus</code> | <code>boolean</code> | <code>true</code> | 포커스를 받거나 증감한 뒤 입력란의 텍스트를 모두 선택 |
| <code>selectAllOnIncrement</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | - | 증감한 뒤 텍스트를 모두 선택. 비우면 <code>selectAllOnFocus</code> 를 따름 |
| <code>requiredFlag</code> | <code>boolean</code> | <code>false</code> | 필수 입력. 값이 <code>undefined</code> 면 <code>validState</code> 가 <code>false</code> |
| <code>placeholder</code> | <code>string</code> | <code>''</code> | 플레이스홀더(입력란 안내 문구) |
| <code>valueToCommit</code> | <code>string</code> | <code>''</code> | 입력 중이고 아직 확정하지 않은 문자열 |
| <code>validFlag</code> | <code>boolean</code> | <code>true</code> | 직접 검사한 결과. <code>false</code> 를 넣으면 <code>validState</code> 가 <code>false</code> 가 되어 오류로 표시됨 |
| <code>validState</code> | <code>boolean</code> | <code>true</code> | 읽기 전용. <code>requiredFlag</code> 와 <code>validFlag</code> 로 정해지는 유효 여부. <code>false</code> 면 컨트롤 요소에 <code>invalid</code> 속성이 추가됨 |
| <code>readOnlyFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 읽기 전용. 증감 버튼도 숨김 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (코드로 바꿀 때 포함). 버튼이나 키를 누르고 있으면 한 단계마다 발생. Esc 로 되돌릴 때는 발생하지 않음 | - |
| <code>uncommittedChange</code> | 입력란의 텍스트가 바뀔 때마다 (확정 전) | - |
| <code>beginEdit</code> | 텍스트 입력이나 버튼, 키, 휠 조작을 시작할 때 | - |
| <code>endEdit</code> | 조작이 끝날 때 (Enter, 포커스 이동, 버튼이나 키를 뗄 때) | - |
| <code>cancelEdit</code> | Esc 로 편집을 취소할 때. 숫자가 아닌 텍스트를 확정해 이전 값으로 돌아갈 때도 <code>endEdit</code> 대신 발생 | - |
| <code>validStateChange</code> | <code>validState</code> 가 바뀔 때 | - |

SpinBox 는 `focus`, `blur` 이벤트를 발생시키지 않습니다.

| 메서드 | 설명 |
| --- | --- |
| <code>increment()</code> / <code>decrement()</code> | <code>stepValue</code> 만큼 증감. 2026 은 첫 번째 인자가 증감량이라 <code>increment(5)</code> 로 직접 정할 수 있음. 2025 의 첫 번째 인자는 사용자 조작 여부이므로, <code>increment(true)</code> 로 호출하던 코드는 2026 에서 <code>1</code> 만큼 증가 |
| <code>stepIncrement()</code> / <code>stepDecrement()</code> <Badge type="warning" text="2026" /> | <code>stepValue</code> 만큼 증감 |
| <code>pageIncrement()</code> / <code>pageDecrement()</code> | <code>pageStepValue</code> 만큼 증감 |
| <code>commitCurrentEntry()</code> | 입력 중인 문자열(<code>valueToCommit</code>)을 <code>value</code> 로 확정 |
| <code>getInputText()</code> | 입력란의 현재 텍스트 |
| <code>filteringCharOtherThanNumberEdition(keyEvent)</code> | <code>typingFilter</code> 의 기본 규칙으로 키를 판정. 막을 키면 <code>true</code> 반환 |

만든 뒤에 `minValue` 나 `maxValue` 를 `0` 으로 바꾸면 현재 값이 범위 안으로 옮겨지지 않습니다. `0` 이 아닌 수로 바꾸면 옮겨집니다.

키보드: 위 / 아래, PageUp / PageDown (증감), Enter (확정), Esc (취소).

## Slider

`DS/Controls/Slider` (부모 `Abstract`). 막대에서 손잡이를 끌어 값을 고르는 컨트롤입니다. 손잡이 옆에 값을 보여 주는 말풍선은 `DS/Controls/Popup` 입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>minValue</code> | <code>number</code> | <code>0</code> | 최솟값 |
| <code>maxValue</code> | <code>number</code> | <code>100</code> | 최댓값 |
| <code>stepValue</code> | <code>number</code> | <code>1</code> | 간격. 값은 <code>minValue</code> 를 기준으로 이 간격에 맞춰짐 |
| <code>value</code> | <code>number</code> | <code>0</code> | 값. 배열이면 손잡이가 여러 개이며, 옆 손잡이를 지나쳐 움직일 수 없음. 숫자, 배열, <code>null</code> 이 아닌 값은 적용되지 않음. 생성자로 준 값은 범위를 벗어나도 그대로 저장됨 |
| <code>displayStyle</code> | <code>string</code> | <code>'horizontal'</code> | <code>horizontal</code>, <code>vertical</code> |
| <code>tooltipPosition</code> | <code>string</code> | <code>''</code> | 말풍선 위치 (<code>top</code>, <code>right</code>, <code>bottom</code>, <code>left</code>). 비우면 가로 슬라이더는 <code>top</code>, 세로 슬라이더는 <code>right</code> |
| <code>handleEditionCancel</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 Esc 를 눌렀을 때 이전 값으로 되돌림. 이전 값은 만들 때의 값, 또는 마지막으로 마우스를 누르거나 뗀 때의 값 (키보드나 코드로 바꾼 값은 기억하지 않음) |
| <code>valuePopupFlag</code> | <code>boolean</code> | <code>true</code> | 마우스를 올리거나 누를 때 값 말풍선 표시 |
| <code>sliderButtonStyle</code> | <code>string</code> | <code>'standard'</code> | 손잡이 모양. <code>standard</code> 는 둥근 손잡이, <code>accurate</code> 는 끝이 뾰족해 값의 위치를 정확히 가리키는 손잡이 |
| <code>suffix</code> | <code>string</code> | <code>''</code> | 말풍선의 값 뒤에 표시할 단위 문자열 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때. 손잡이를 끄는 동안 계속 발생하며, 코드로 바꾸거나 Esc 로 되돌릴 때도 발생 | - |
| <code>beginEdit</code> | 마우스나 키를 누를 때, 휠을 돌릴 때 | 마우스를 누른 경우 <code>{ pointerDown: true }</code> |
| <code>endEdit</code> | 마우스나 키를 뗄 때, 휠을 돌릴 때 | - |
| <code>cancelEdit</code> | 손잡이를 끄는 중에 Esc 를 누를 때, 편집 중에 코드로 숫자가 아닌 값을 넣을 때 | - |

| 메서드 | 설명 |
| --- | --- |
| <code>increment(index?)</code> / <code>decrement(index?)</code> | <code>stepValue</code> 만큼 증감. <code>value</code> 가 배열이면 <code>index</code> 번째 손잡이 (기본 <code>0</code>) |
| <code>getPercentage(index?)</code> | 범위 안 위치 (0 ~ 100) |
| <code>setPercentage(p)</code> | 위치(0 ~ 100)로 값 지정 |
| <code>getTextFromValue(index?)</code> | 말풍선에 표시되는 문자열 (값 + <code>suffix</code>). 2026 은 소수점을 사용자 지역 형식에 맞춤 |

## ColoredSlider

`DS/Controls/ColoredSlider` (부모 `Slider`). 아래 키 외에는 [Slider](#slider) 와 같습니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>minValue</code> | <code>number</code> | <code>0</code> | 최솟값 |
| <code>maxValue</code> | <code>number</code> | <code>255</code> | 최댓값 |
| <code>stepValue</code> | <code>number</code> | <code>1</code> | 간격 |
| <code>colorFrom</code> | <code>string</code> | <code>'#000'</code> | 시작 색. <code>#rgb</code>, <code>#rrggbb</code>, <code>transparent</code> 만 사용. <code>'red'</code> 같은 색 이름이나 <code>rgb()</code> 는 올바르게 표시되지 않음 |
| <code>colorTo</code> | <code>string</code> | <code>'#fff'</code> | 끝 색. 형식 같음 |

손잡이는 두 색을 현재 값의 비율로 섞은 색으로 표시됩니다. 이벤트는 Slider 와 같습니다.

## GradientSlider

`DS/Controls/GradientSlider` (부모 `Slider`). 색의 한 성분(색상, 채도, 빨강 등)을 고르는 슬라이더입니다. `ColorEditors`, `ColorChooser` 안에서 쓰입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>gradientType</code> | <code>string</code> | <code>'Hue'</code> | 조절할 색 성분. <code>maxValue</code> 도 성분에 맞게 바뀜. <code>Hue</code> 는 360, <code>Saturation</code> / <code>HslSaturation</code> / <code>Value</code> / <code>Lightness</code> 는 100, <code>Red</code> / <code>Green</code> / <code>Blue</code> / <code>Alpha</code> 는 255 |
| <code>modulationColor</code> | <code>array</code> | - | 기준 색. HSV 배열 <code>[h, s, v, a?]</code>. 넣으면 <code>gradientType</code> 에 해당하는 성분이 <code>value</code> 가 되고, 값을 바꾸면 이 배열도 갱신됨 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 | <code>{ colorSubAttributeType }</code> (<code>gradientType</code> 의 값) |

| 메서드 | 설명 |
| --- | --- |
| <code>setColorSubAttribute(type, v)</code> | <code>type</code> 이 <code>gradientType</code> 과 같을 때만 <code>value</code> 를 <code>v</code> 로 변경 |
| <code>updateCanvas()</code> | 배경 그라데이션 다시 그림 |

## SelectionChips

`DS/Controls/SelectionChips` (부모 `Abstract`). 고른 항목을 칩(작은 라벨)으로 나열하는 컨트롤입니다. 우클릭 메뉴는 `DS/Menu/ContextualMenu`, 끌어 놓기는 `DS/UIBehaviors/DragAndDropManager`.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>selection</code> | <code>object</code> | <code>{ toggle: true, mode: 2, unselectAllOnEmptyArea: true }</code> | 칩 선택 방식. <code>toggle</code> 은 선택된 칩을 다시 누르면 해제, <code>mode</code> 는 아래 <code>SELECTION_MODE</code> 값, <code>unselectAllOnEmptyArea</code> 는 빈 곳을 누르면 전체 해제 |
| <code>placeholder</code> | <code>string</code> | <code>''</code> | 칩이 없을 때 표시할 문구 |
| <code>displayMenu</code> | <code>boolean</code> | <code>true</code> | <code>⋮</code> 메뉴 버튼 ("모두 지우기") |
| <code>acceptDrop</code> | <code>function</code> | - | 놓을 수 있는지 정하는 함수 <code>fn({ sourceSelectionChips, targetSelectionChips, dndInfos })</code>. <code>boolean</code> 이나 <code>Promise</code> 를 반환. 다른 SelectionChips 로 옮길 때는 양쪽 컨트롤의 함수가 모두 <code>true</code> 를 반환해야 함 |
| <code>onDragStartCell</code>, <code>onDragEndCell</code>, <code>onDragOverCell</code>, <code>onDragEnterCell</code>, <code>onDragLeaveCell</code>, <code>onDropCell</code> | <code>function</code> | - | 칩 위에서 끌어 놓을 때 호출되는 함수 <code>fn(event, dndInfos)</code>. <code>true</code> 를 반환해야 기본 동작(아래 표의 <code>...Default</code> 메서드)이 실행됨 |
| <code>onDropBlank</code>, <code>onDragLeaveBlank</code>, <code>onDragOverBlank</code>, <code>onDragEnterBlank</code> | <code>function</code> | - | 칩이 없는 빈 곳에서 끌어 놓을 때 호출되는 함수. 인자와 반환값은 위와 같음 |

`value` 속성은 없습니다. 칩은 아래 메서드로 읽고 바꿉니다. `dndInfos` 는 `{ chipCellView, dropPosition, dropIndex }` 이고 `dropPosition` 은 `'left'` 또는 `'right'` 입니다.

칩 옵션: `{ label, value, icon, tooltip, id, index }`. `icon` 은 아이콘 이름, 이미지 경로 또는 객체입니다 ([아이콘](/controls/webux-controls#아이콘)). `tooltip` 은 툴팁 옵션 객체이고, 주지 않으면 라벨이 잘렸을 때 전체 라벨이 툴팁으로 표시됩니다.

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | 칩을 추가하거나 삭제할 때, 라벨이나 순서가 바뀔 때 (코드로 바꿀 때 포함) | - |
| <code>onPostAdd</code> | 추가한 뒤 | <code>{ chips }</code>. <code>addChip</code> 이면 이 메서드가 반환하는 항목의 배열, <code>addChips</code> 면 인자로 전달한 배열 |
| <code>onPostRemove</code> | 삭제한 뒤 | <code>{ chips }</code>. <code>removeAllChips</code> 면 <code>allChipsRemoved: true</code> 도 전달 |
| <code>selectionChange</code> | 선택이 바뀔 때 (코드로 바꿀 때 포함) | - |

| 메서드 | 설명 |
| --- | --- |
| <code>addChip(opts 또는 label)</code> | 칩 추가. 추가한 항목 <code>{ chipOptions, isSelected, associatedChipCellView }</code> 를 반환. <code>index</code> 가 범위를 벗어나면 추가되지 않음 |
| <code>addChips(array)</code> | 여러 개 추가. <code>change</code> 는 한 번만 발생. 위 칩 옵션의 키만 복사하므로 직접 만든 키는 남지 않음 (<code>addChip</code> 은 모두 남음) |
| <code>removeChip(label 또는 index 또는 { 키: 값 })</code> | 조건에 맞는 첫 번째 칩 삭제. 객체를 주면 그 객체의 첫 번째 키로만 비교. 삭제한 항목을 반환 |
| <code>removeChips(array)</code> | 배열 순서대로 <code>removeChip</code> 실행. 앞의 칩을 지우면 뒤 칩의 <code>index</code> 가 바뀌므로 <code>index</code> 로 지울 때는 큰 번호부터 나열 |
| <code>removeAllChips()</code> | 전부 삭제 |
| <code>updateChipOptions(label 또는 index, opts)</code> | 칩 옵션 중 전달한 키만 변경. 라벨이나 <code>index</code> 가 바뀔 때만 <code>change</code> 발생 |
| <code>getChipLabel(index)</code> / <code>getChipPosition(label)</code> | 라벨 텍스트 / 위치 (없으면 <code>''</code> / <code>-1</code>) |
| <code>getAllChipsOptions()</code> / <code>getAllChipsAsLabels()</code> | 모든 칩 옵션 (복사본) / 라벨 문자열 배열 |
| <code>getSelectedChipsOptions()</code> | 선택된 칩 옵션 |
| <code>getNumberOfChips(selectedOnly?)</code> | 칩 수. <code>true</code> 면 선택된 수 |
| <code>selectChip(label 또는 index 또는 항목)</code> / <code>unselectChip(...)</code> | 선택 / 해제. 다중 선택이 아니면 <code>selectChip</code> 은 나머지를 해제 |
| <code>selectAllChips()</code> / <code>unselectAllChips()</code> | 전체 선택 (다중 선택 중일 때만) / 전체 해제 |
| <code>isInMultiSelection()</code> | 다중 선택 중인지 여부. <code>mode</code> 가 <code>MULTIPLE</code> 이면 항상 <code>true</code>, <code>MULTIPLE_ONKEYS</code> 면 Ctrl / Shift 를 누른 채 칩을 누르는 동안만 <code>true</code> |
| <code>addLastWidget(content)</code> / <code>removeLastWidget()</code> | 칩 뒤에 컨트롤이나 요소를 추가 / 제거 (SelectionChipsEditor 는 여기에 입력란을 넣음) |
| <code>getUUID()</code> | 끌어 놓기에서 컨트롤을 구분하는 ID |
| <code>onDragStartCellDefault</code> ... <code>onDropBlankDefault</code> | 끌어 놓기의 기본 동작 (자동으로 실행되므로 직접 호출하지 않음) |

선택 방식 상수: <code>SelectionChips.SELECTION_MODE</code> = <code>{ SINGLE: 0, MULTIPLE: 1, MULTIPLE_ONKEYS: 2 }</code>

## SelectionChipsEditor

`DS/Controls/SelectionChipsEditor` (부모 `Abstract`). 입력한 문자열이 칩으로 바뀌는 입력란입니다. 내부에 `SelectionChips` 와 `LineEditor` 가 있습니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>placeholder</code> | <code>string</code> | <code>''</code> | 플레이스홀더 |
| <code>value</code> | <code>Array</code> | - | 문자열 배열. 문자열 하나를 넣으면 <code>[문자열]</code> 로 바뀜. 빈 문자열과 문자열이 아닌 항목은 제외됨. 값을 바꾸면 칩을 모두 다시 만듦 |
| <code>uniqueValue</code> | <code>Boolean</code> | <code>false</code> | <code>true</code> 면 같은 값을 하나만 허용. 이미 있던 중복 값도 제거됨 |
| <code>customValidator</code> | <code>function</code> | - | 입력한 값을 검사하는 함수 <code>fn(입력 문자열)</code>. 문자열, 문자열 배열, <code>Promise</code> 중 하나를 반환. 반환한 값만 칩이 됨 |
| <code>selection</code> | <code>object</code> | <code>{ toggle: true, mode: SELECTION_MODE.MULTIPLE_ONKEYS, unselectAllOnEmptyArea: true }</code> | 칩 선택 방식. 형식은 [SelectionChips](#selectionchips) 의 <code>selection</code> 과 같음 |
| <code>maxLength</code> | <code>integer</code> | <code>-1</code> | 값 하나의 최대 글자 수. 넘는 부분은 잘림. <code>-1</code> 이면 제한 없음 |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (입력 확정, 칩 삭제, <code>addValues</code> / <code>removeValues</code> 호출, 코드로 변경) |

| 메서드 | 설명 |
| --- | --- |
| <code>addValues(array)</code> | 문자열 추가. 하나라도 추가되면 <code>change</code> 발생 |
| <code>removeValues(array)</code> | 같은 문자열의 칩 삭제 (값마다 첫 번째 하나) |
| <code>getSelectedChipsValue()</code> | 선택된 칩 문자열 배열 |
| <code>selectChip(...)</code> / <code>unselectChip(...)</code> / <code>selectAllChips()</code> | 내부 SelectionChips 의 같은 메서드 호출 |

키: Enter / 포커스 이동 (확정), Tab / Shift+Tab (입력 중인 텍스트가 있으면 확정 후 포커스 유지), Esc (입력 텍스트 지우기).

## Find

`DS/Controls/Find` (부모 `Abstract`). 찾을 문자열을 입력하고 결과 사이를 이동하는 찾기 막대입니다. 찾기 자체는 하지 않으며, 아래 함수에 직접 구현합니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>findStr</code> | <code>string</code> | <code>''</code> | 찾을 문자열. 입력할 때마다 바뀜. 코드로 바꾸면 입력란에 표시되고 500ms 뒤 <code>onFindRequest</code> 호출 |
| <code>count</code> | <code>number</code> | - | 찾은 개수. 찾기를 실행한 코드가 넣어 줌. <code>0</code> 보다 큰 값을 넣으면 현재 번호가 <code>1</code> 이 됨 |
| <code>matchCase</code> | <code>boolean</code> | <code>false</code> | 대소문자 구분. 만든 뒤 바꾸면 <code>count</code> 가 <code>0</code> 이 되고 바로 <code>onFindRequest</code> 호출 |
| <code>displayMatchCaseToggle</code> | <code>boolean</code> | <code>false</code> | 대소문자 토글 표시 |
| <code>displayNavigationButtons</code> | <code>boolean</code> | <code>true</code> | 이전 / 다음 버튼 표시. <code>count</code> 가 2 이상일 때만 누를 수 있음 |
| <code>displayClose</code> | <code>boolean</code> | <code>true</code> | 닫기 버튼 표시 |
| <code>relatedWidget</code> | <code>object</code> | - | 찾기 대상 객체. 아래 함수의 <code>this</code> 가 되고, 이 객체의 <code>findWidget</code> 속성에 Find 가 저장됨. **없으면 함수가 호출되지 않음** |
| <code>onFindRequest</code> | <code>function</code> | - | 찾기를 실행할 함수 <code>fn(findStr, matchCase, 현재 번호)</code>. 입력을 멈추고 500ms 뒤, 대소문자 구분을 바꿀 때, 다시 표시할 때 호출 |
| <code>onFindPreviousResult</code> | <code>function</code> | - | 이전 결과로 이동할 때 호출 (버튼, Shift+Enter). 인자 없음 |
| <code>onFindNextResult</code> | <code>function</code> | - | 다음 결과로 이동할 때 호출 (버튼, Enter). 인자 없음 |
| <code>onFindClose</code> | <code>function</code> | - | 닫을 때 호출 (버튼, Esc, <code>close()</code>) |
| <code>placeholder</code> | <code>string</code> | <code>''</code> | 플레이스홀더 |
| <code>closeOnEscape</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>true</code> | Esc 로 닫기 |

Find 는 자신의 이벤트를 발생시키지 않으므로 사용자 조작은 위 함수로 받습니다. 현재 번호는 `find.currentValue` 로 읽고 `setCurrentValue(n)` 로 바꿉니다.

| 메서드 | 설명 |
| --- | --- |
| <code>close()</code> | <code>visibleFlag</code> 를 <code>false</code> 로 바꾸고 <code>onFindClose</code> 호출 |
| <code>setCurrentValue(n)</code> | 현재 번호 변경 (위 함수는 호출되지 않음) |
| <code>setLoadingState(flag)</code> | 입력란 옆의 로딩 표시를 켜고 끔 |
| <code>destroy()</code> | <code>relatedWidget.findWidget</code> 을 비우고 정리 |

`visibleFlag` 를 `false` 에서 `true` 로 바꾸면 `onFindRequest` 가 현재 번호와 함께 바로 호출됩니다. 입력한 뒤 500ms 가 지나기 전에 Enter 를 눌러도 기다리지 않고 바로 호출됩니다.

## FilePicker

`DS/Controls/FilePicker` (부모 `Abstract`). 파일을 고르거나 끌어 놓는 입력란입니다. 고른 파일의 이름이 읽기 전용 입력란에 표시됩니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>Object</code> | - | <code>allowMultipleFiles</code> 가 <code>false</code> 면 <code>File</code>, <code>true</code> 면 <code>FileList</code>. 다른 값은 적용되지 않음. <code>undefined</code> 를 넣으면 비워짐 |
| <code>placeholder</code> | <code>string</code> | - | 플레이스홀더. 비우면 "끌어 놓기 또는 파일 찾아보기" |
| <code>displayStyle</code> | <code>string</code> | <code>'lineEditor'</code> | 지정해도 적용되지 않음. 2026 에서 삭제 |
| <code>fileTypes</code> | <code>string</code> | - | 파일 선택 창에서 고를 수 있는 형식. <code>&lt;input&gt;</code> 의 <code>accept</code> 와 같은 형식 (<code>'.xml'</code>, <code>'image/*'</code>). 끌어 놓은 파일은 검사하지 않음 |
| <code>allowMultipleFiles</code> | <code>boolean</code> | <code>false</code> | 여러 파일 허용. 만든 뒤 바꾸면 현재 값도 <code>File</code> 과 <code>FileList</code> 사이에서 변환됨 |
| <code>allowResetToUndefinedByUIFlag</code> | <code>boolean</code> | <code>false</code> | 고른 파일을 지우는 버튼 표시 |
| <code>dropOptions</code> | <code>Object</code> | - | <code>{ dropArea, className }</code>. 컨트롤 대신 <code>dropArea</code> 요소에서 끌어 놓은 파일을 받음. 파일을 끌고 오면 이 요소에 안내 상자가 표시되며, 크기는 요소의 높이로 정해짐 (42px 미만은 <code>small</code>, 280px 미만은 <code>normal</code>, 그 이상은 <code>big</code>). <code>className</code> 은 안내 상자에 추가할 클래스 |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (파일 선택, 끌어 놓기, 지우기, 코드로 변경) |

| 메서드 | 설명 |
| --- | --- |
| <code>focus()</code> | 입력란에 포커스 |

`tooltipInfos` 를 주지 않으면 파일 이름이 툴팁으로 표시됩니다. 고른 파일이 없으면 "선택된 파일 없음" 이 표시됩니다.

## AbstractDecorator

`DS/Controls/AbstractDecorator` (부모 `Abstract`). 터치로 입력할 때 입력란 아래에 표시되는 키패드의 부모 클래스입니다. 키패드는 `Popup` 안에 표시되며, 스타일을 바꿀 때는 `wux-decorator-popup` 클래스를 씁니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>widget</code> | <code>Abstract</code> | - | 키패드를 연 컨트롤 (SpinBox, LineEditor). <code>DecoratorManager.showDecorator</code> 가 지정함 |
| <code>decoratedWidget</code> | <code>HTMLElement</code> | - | 팝업 기준 요소 (입력란) |
| <code>visibleFlag</code> | <code>boolean</code> | <code>false</code> | 표시 여부. 다른 컨트롤과 달리 기본값이 <code>false</code> |

| 메서드 | 설명 |
| --- | --- |
| <code>show()</code> | 키패드 팝업 표시 |
| <code>hide(validate?)</code> | 숨김. SpinBox 는 <code>validate</code> 가 <code>true</code> 면 입력한 값을 확정 |
| <code>destroy()</code> | 숨기고 정리 |

## CustomizableDecorator

`DS/Controls/CustomizableDecorator` (부모 `AbstractDecorator`). 버튼을 격자로 배치한 키패드입니다. 버튼 구성을 직접 정할 때 씁니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>items</code> | <code>Object&#124;Array</code> | - | 버튼 목록. 항목 ID 배열, 또는 <code>{ 화면이름: [ID, ...] }</code>. [CustomizableDecoratorItems](#customizabledecoratoritems) 에 없는 ID 는 표시되지 않음 |
| <code>activeView</code> | <code>string</code> | - | 표시 중인 화면 이름. 비우면 첫 번째 화면 (<code>items</code> 가 배열이면 <code>'WUXDefaultActiveView'</code>) |
| <code>viewSwitchingDefinition</code> | <code>Object</code> | - | <code>{ 항목ID: 화면이름 }</code>. 그 항목을 누르면 화면 전환 |
| <code>onClick</code> | <code>Function</code> | - | 버튼을 누를 때 호출되는 함수 <code>fn({ itemID, input })</code>. <code>{ preventDefault: true }</code> 를 반환하면 기본 동작을 실행하지 않음. 2026 은 두 번째 인자로 포인터 이벤트도 전달 |
| <code>gridDefinition</code> | <code>Object</code> | - | <code>{ numberOfColumns, numberOfLines }</code> 또는 <code>{ 화면이름: { ... } }</code>. 비우면 항목 수의 제곱근 |

| 메서드 | 설명 |
| --- | --- |
| <code>resetActiveView()</code> | 첫 번째 화면으로 되돌림 (키패드가 닫힐 때 자동으로 호출됨) |

버튼의 기본 동작은 다음과 같습니다. `label` 이 있는 항목은 커서 위치에 그 문자열을 입력하고, `delete` 는 한 글자를 지웁니다. `validate` 는 키패드를 닫으며 값을 확정하고, `arrowUp` / `arrowDown` 은 SpinBox 의 값을 증감합니다.

## CustomizableDecoratorItems

`DS/Controls/CustomizableDecoratorItems`. 키패드 버튼의 ID 와 모양을 모아 둔 목록입니다. 페이지 전체가 하나를 함께 쓰므로 `new` 없이 아래 정적 함수로 읽고 추가합니다.

| 정적 함수 | 설명 |
| --- | --- |
| <code>getItem(id)</code> | 항목 정의 <code>{ label }</code> 또는 <code>{ icon, semantics }</code> |
| <code>addDecoratorItems({ id: 정의, ... })</code> | 항목 추가. 이미 있는 ID 면 기존 정의가 바뀌고, 페이지의 모든 키패드에 적용됨 |
| <code>getInstance()</code> | 전체 항목이 든 객체 |

| 항목 정의 키 | 설명 |
| --- | --- |
| <code>label</code> | 버튼에 표시할 문자열. 누르면 이 문자열이 입력됨 |
| <code>icon</code> | 버튼 아이콘 ([아이콘](/controls/webux-controls#아이콘)). <code>label</code> 이 없을 때 표시 |
| <code>semantics</code> | 버튼의 용도 (기본 항목은 <code>primary</code>, <code>success</code> 사용). <code>wux-decorator-item-primary</code> 처럼 클래스로 추가되어 색이 달라짐 |

기본 ID: `0` ~ `9`, `addition` (+), `substraction` (-), `multiplication` (*), `division` (/), `percentage` (%), `decimal` (.), `exponential` (e), `PI` (π), `openParenthesis`, `closeParenthesis`, `squareRoot` (√), `square` (²), `equals`, `hash`, `sinus`, `cosinus`, `tangente`, `absoluteValue` (절댓값), `arrowUp`, `arrowDown`, `validate`, `delete`, `emptySpace` (빈 자리).

## DecoratorManager

`DS/Controls/DecoratorManager`. 키패드를 등록하고 표시하는 모듈입니다. 모듈 자체가 하나뿐인 인스턴스이므로 `new` 를 쓰지 않습니다.

| 메서드 | 설명 |
| --- | --- |
| <code>registerDecorator(id, decorator)</code> | 키패드 등록. 이미 있는 <code>id</code> 면 콘솔에 로그만 표시되고 등록되지 않음 |
| <code>createDecorator(id, widget, element, amdPath, callback)</code> | <code>amdPath</code> 모듈을 불러와 <code>new Module({ widget, decoratedWidget: element })</code> 로 만들고 등록 후 <code>callback</code> |
| <code>showDecorator(widget, element, id?)</code> | 열려 있던 키패드를 닫고 <code>id</code> 의 키패드를 표시. <code>id</code> 가 없으면 <code>widget.name</code> 을 ID 로 사용 |
| <code>hideDecorator(validate, force)</code> | 숨김. <code>validate</code> 는 키패드의 <code>hide</code> 로 전달. <code>force</code> 가 <code>true</code> 가 아니면 컨트롤에 포커스가 없을 때만 숨김 |
| <code>getWidget()</code> / <code>getDecorator()</code> | 지금 키패드를 연 컨트롤 / 열려 있는 키패드 |
| <code>isDecoratorDisplayed()</code> | 키패드가 보이는지 |

키패드는 터치로 입력란을 누를 때 표시됩니다. SpinBox 는 `customDecoratorDefinition.decoratorID` 가 없어도 기본 숫자 키패드를 표시하고, LineEditor 는 `customDecoratorDefinition.decoratorID` 가 있을 때만 표시합니다.

## SpinBoxDecorator

`DS/Controls/SpinBoxDecorator`. SpinBox 의 기본 숫자 키패드를 만드는 모듈입니다. `new` 없이 사용합니다.

| 정적 | 설명 |
| --- | --- |
| <code>getId()</code> | 처음 호출할 때 키패드를 만들어 등록하고 <code>'defaultWebUXSpinBoxDecorator'</code> 반환 |
| <code>decoratorID</code> | 등록된 ID (<code>getId()</code> 전에는 없음) |

키패드에는 화면이 두 개 있습니다. `viewNumbers` (4×4) 에는 숫자, `arrowUp`, `arrowDown`, `delete`, `decimal`, `validate` 와 연산자 화면으로 바꾸는 버튼이 있고, `viewOperators` (4×1) 에는 `exponential`, `substraction`, `validate` 와 숫자 화면으로 바꾸는 버튼이 있습니다.

## Knob

`DS/Controls/Knob` (`UWA/Controls/Abstract.extend`, 이름공간 `WUX/Controls/Knob`). 돌려서 값을 정하는 다이얼 컨트롤입니다. OOTB 앱에서는 쓰지 않습니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | <code>0</code> | 처음 값 |
| <code>minValue</code> / <code>maxValue</code> | <code>0</code> / <code>360</code> | 한 바퀴의 범위 |
| <code>stepValue</code> | <code>1</code> | <code>increment(n)</code> 한 단위의 값 |
| <code>snap</code> | <code>0</code> | 돌린 각도가 이 값보다 작으면 0 도로 맞춤. <code>0</code> 이면 맞추지 않음 |
| <code>graduations</code> | <code>12</code> | 눈금 수, 또는 <code>[{ label, value }]</code> |
| <code>graduationsLabel</code> | <code>false</code> | 눈금 라벨 |
| <code>dynamicGraduations</code> | <code>false</code> | <code>true</code> 면 현재 값까지의 눈금만 초록에서 빨강으로 이어지는 색으로 표시 |
| <code>activeGraduationsColor</code> / <code>inactiveGraduationsColor</code> | <code>'#00FFF5'</code> / <code>'#FF0000'</code> | 현재 값까지의 눈금 색 / 나머지 눈금 색 |
| <code>graduationsLabelColor</code> | <code>'black'</code> | 눈금 라벨 색 |
| <code>knobIndicator</code> | <code>'dot'</code> | 현재 위치 표시 모양 (<code>dot</code>, <code>line</code>) |
| <code>knobMaterial</code> | <code>'pearl'</code> | 다이얼의 질감 (<code>pearl</code>, <code>metal</code>, <code>plastic</code>) |
| <code>interactionMode</code> | <code>'rotate'</code> | <code>rotate</code> (드래그하여 회전), <code>vertical-slide</code> (위아래로 드래그) |
| <code>turn</code> | <code>null</code> | 돌릴 때마다 눈금을 갱신하는 함수 <code>fn(비율)</code>. 비율은 <code>0</code> ~ <code>1</code>. 비우면 기본 방식으로 갱신 |
| <code>onChange</code> | <code>null</code> | <code>fn(value)</code>, <code>this</code> 는 Knob |
| <code>theme</code> | <code>{ display: 'inline-block', fontSize: 10, size: 80 }</code> | 표시 방식, 라벨 텍스트 크기, 다이얼 크기 (px) |

| 메서드 | 설명 |
| --- | --- |
| <code>getValue()</code> / <code>setValue(v, fire?)</code> | 값 읽기 / 변경. 범위를 벗어난 값도 그대로 저장됨. <code>fire</code> 가 <code>false</code> 면 <code>onChange</code> 와 이벤트가 발생하지 않음 |
| <code>increment(n)</code> / <code>decrement(n)</code> | <code>n × stepValue</code> 만큼 증감. 호출할 때마다 콘솔에 로그가 표시됨 |
| <code>addEventListener('change', fn)</code> / <code>addEvent</code> / <code>addEventOnce</code> | 값이 바뀔 때 호출할 함수 등록. 함수는 이벤트 객체가 아니라 Knob 자신을 인자로 받음 |

마우스 휠로도 돌릴 수 있고, Shift 를 누른 채 돌리면 5배로 움직입니다.

## Switch

`DS/Controls/Switch` (`UWA/Controls/Abstract.extend`). 켜고 끄는 스위치입니다. 폐기 예정이며 만들 때마다 콘솔에 경고가 표시됩니다. 대신 [Toggle](/controls/api/webux-controls#toggle) 의 `type: 'switch'` 를 씁니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>label</code> | <code>null</code> | 스위치 앞에 표시할 라벨 (HTML) |
| <code>value</code> | <code>false</code> | 켜짐 여부 |
| <code>onChange</code> | <code>null</code> | <code>fn(value)</code> |
| <code>size</code> | <code>'mid'</code> | 지정해도 항상 <code>mid</code> |

| 메서드 | 설명 |
| --- | --- |
| <code>getValue()</code> | 켜짐 여부 |
| <code>setValue(v, fire?)</code> | 값 변경. <code>fire</code> 가 <code>false</code> 면 <code>onChange</code> 옵션과 등록한 함수를 호출하지 않음 |
| <code>onChange(fn)</code> | 값이 바뀔 때 호출할 함수 등록. 옵션 <code>onChange</code> 와 달리 값이 아니라 Switch 자신을 인자로 받으므로 <code>getValue()</code> 로 값을 읽음 |

## SmartInput

`DS/Controls/SmartInput` (`UWA/Controls/Abstract.extend`, 이름공간 `WUX/Controls/SmartInput`). `kind` 에 맞는 입력 컨트롤을 만들어 주는 예전 컨트롤입니다. 2025 에서는 폐기 예정이라 만들 때마다 콘솔에 경고가 표시되고, 2026 에서는 삭제되었습니다. 대신 값의 종류에 맞는 컨트롤([SpinBox](#spinbox), [Slider](#slider) 등)을 직접 만듭니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>kind</code> | <code>'string'</code> | 입력 종류. <code>text</code>, <code>combo</code> (이름과 달리 범위 슬라이더), <code>switch</code>, <code>translation</code>, <code>rotation</code>, <code>vector</code>, <code>direction</code>, <code>matrix4x4</code>, <code>angle</code> / <code>intensity</code> (Knob), <code>systemColor</code>, <code>distance</code>, <code>number</code>, <code>date</code>. 그 밖의 값은 UWA Form 필드의 <code>type</code> 으로 쓰임 |
| <code>label</code> | <code>'Value'</code> | 라벨 |
| <code>name</code> | <code>'smart_input'</code> | 필드 이름. <code>onConfirm</code> 에 전달 |
| <code>unit</code> | <code>''</code> | 확정한 값 뒤에 표시할 단위 문자열 |
| <code>value</code> | - | 처음 값 |
| <code>inPlaceEdit</code> | <code>false</code> | <code>true</code> 면 입력란이 바로 표시됨. <code>false</code> 면 값을 텍스트로 표시하고, 누르면 확인 / 취소 버튼이 있는 툴팁에서 편집 |
| <code>editEvent</code> | <code>'click'</code> | 편집 툴팁을 여는 이벤트 |
| <code>rules</code> | <code>{ minLength, maxLength, minValue, maxValue, unit, dataType }</code> (모두 <code>null</code>) | 입력 규칙. 표에 없는 <code>stepValue</code> 도 사용됨 |
| <code>onConfirm</code> | <code>null</code> | <code>fn({ name, value })</code> |
| <code>onCancel</code> / <code>onChange</code> | <code>null</code> | 취소할 때 / 입력한 값이 바뀔 때 호출 |

| 메서드 | 설명 |
| --- | --- |
| <code>getValue()</code> | <code>kind</code> 에 맞는 값 |
| <code>onConfirm(fn)</code> / <code>onCancel(fn)</code> | 콜백 바꾸기 |
