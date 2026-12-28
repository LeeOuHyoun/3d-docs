---
title: 색상, 표시 컨트롤 API
---

# 색상, 표시 컨트롤 API <Badge type="info" text="원본 분석" />

색 선택(ColorPicker, ColorChooser, ColorPalette, ColorCanvas, ColorEditors), 시간 선택 패널(TimeChooser), 눈금 막대(Gauge)와 재생 막대(Timeline), 툴팁과 그 안에 표시되는 화면(Tooltip, TooltipLoader, 2026 툴팁 뷰, UserCard, BaseCard)의 공개 속성, 메서드, 이벤트입니다. 사용법과 주의할 점은 [색상, 표시 컨트롤](/controls/display-controls) 에 있습니다.

```js
const picker = new ColorPicker({ value: 'ff0000' }).inject(el);
picker.value = '00ff00';
picker.addEventListener('change', function (e) { console.log('#' + e.dsModel.value); });
```

- Gauge, Timeline 과 모듈 TooltipManager, TooltipLoader 를 뺀 나머지는 WebUX 컨트롤이며 [Abstract](/controls/api/webux-controls#abstract) 의 속성도 가집니다. 표의 키는 생성자 옵션이자 속성이고, 만든 뒤에는 `ctrl.키 = 값` 으로 바꿉니다.
- 이벤트는 `ctrl.addEventListener(이름, fn)` 으로 받는 DOM 이벤트이고 `e.dsModel` 이 컨트롤입니다. Gauge, Timeline 은 받는 방식이 다르며 [Gauge](#gauge) 의 이벤트 표에 있습니다.
- 색 값 형식 비교는 [색상 값 형식](/controls/display-controls#색상-값-형식) 에 있습니다.

## ColorPicker

`DS/Controls/ColorPicker`. 현재 색을 칠한 버튼을 누르면 아래에 ColorChooser 팝업이 열리는 색상 선택 컨트롤입니다 (팝업은 `Popup` 이고 `position: 'bottom'`, `trigger: 'click escape'`).

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>string</code> | <code>'ffffff'</code> | <code>#</code> 없는 16진수 3자리 / 6자리 (<code>showAlphaFlag</code> 면 4자리 / 8자리도 됨). 앞에 <code>#</code> 를 붙이면 제거한 뒤 저장. 형식이 틀리면 적용되지 않고 이전 값이 남음. <code>null</code> / <code>undefined</code> 는 빈 색(흰 바탕) |
| <code>referenceValue</code> | <code>string</code> | <code>'ffffff'</code> | 팝업 안에 비교용으로 표시하는 견본의 색 |
| <code>showAlphaFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 알파(불투명도)도 고를 수 있고, 견본 뒤에 체크무늬가 표시됨 |
| <code>popupVisibleFlag</code> | <code>boolean</code> | <code>false</code> | 팝업이 열려 있는지 여부. 값을 바꾸면 팝업이 열리거나 닫힘. 사용자가 버튼을 처음 누르기 전에는 팝업이 만들어지지 않아 <code>true</code> 로 바꿔도 열리지 않음 |
| <code>handleEditionCancel</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 Esc 로 닫을 때 팝업을 열 때의 값으로 되돌림 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>liveChange</code> | 팝업이 열린 동안 값이 바뀔 때마다 (Esc 로 되돌릴 때 포함) | - |
| <code>change</code> | Esc 가 아닌 방법으로 팝업을 닫았고 값이 열 때와 다를 때. 팝업이 닫힌 상태에서 코드로 값을 바꿀 때 | - |
| <code>show</code> | 팝업 열림 | - |
| <code>hide</code> | 팝업 닫힘 | <code>{ cancelFlag }</code> (Esc 면 <code>true</code>) |
| <code>beginEdit</code> / <code>endEdit</code> | 팝업 안에서 색을 바꾸기 시작할 때 / 끝낼 때. 값이 바뀐 채 팝업이 닫힐 때도 <code>change</code> 다음에 <code>endEdit</code> 발생 | - |
| <code>cancelEdit</code> | Esc 로 닫아 값을 되돌릴 때 (<code>handleEditionCancel</code> 이 <code>true</code>) | - |

| 메서드 | 설명 |
| --- | --- |
| <code>show()</code> | 팝업을 열고(<code>popupVisibleFlag = true</code>) 컨트롤 자신을 반환. 컨트롤을 화면에 보이게 하는 Abstract 의 <code>show()</code> 와 다름 |
| <code>hide()</code> | 팝업을 닫음 (<code>popupVisibleFlag = false</code>). 버튼을 숨기려면 <code>visibleFlag = false</code> 사용 |
| <code>getPopup()</code> | 팝업(<code>Popup</code> 객체) 반환. 사용자가 버튼을 처음 누르기 전에는 <code>undefined</code> |

키보드: Space 로 팝업 열고 닫기, 팝업 안 Enter 로 닫기, Esc 로 취소.

## ColorChooser

`DS/Controls/ColorChooser`. 팝업 없이 화면에 바로 넣는 색상 선택 패널입니다. 색상 영역(ColorCanvas), 막대(GradientSlider), 16진수 입력란(LineEditor), 숫자 입력란(ColorEditors)으로 이루어집니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>string</code> | <code>'ffffff'</code> | 16진수. <code>showAlphaFlag</code> 에 맞춰 알파 두 자리를 추가하거나 제거. 3자리는 6자리로 늘림. 앞에 <code>#</code> 를 붙이면 그대로 남음 |
| <code>hsvValue</code> | <code>array</code> | - | <code>[h, s, v, a?]</code>. 차례로 색상(0~360), 채도(0~100), 명도(0~100), 알파(0~255). <code>value</code> 를 바꾸면 함께 바뀌고, 반대도 같음 |
| <code>referenceValue</code> | <code>string</code> | <code>'ffffff'</code> | 비교 견본 색. 견본을 더블 클릭하면 <code>value</code> 가 이 값이 됨 |
| <code>informationsVisibleFlag</code> | <code>boolean</code> | <code>true</code> | 오른쪽 정보 영역(견본, 16진수, 숫자 입력란) 표시 |
| <code>handleEditionCancel</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 색상 영역이나 막대를 끄는 동안 Esc 를 눌러 끌기 전 색으로 되돌릴 수 있음 |
| <code>displayStyle</code> | <code>string</code> | <code>'basic'</code> | <code>basic</code> (정보 영역에 RGB / HSV 숫자 입력란), <code>advanced</code> (정보 영역에는 16진수만 표시하고, 아래에 RGB / HSV / HSL 슬라이더 탭) |
| <code>showAlphaFlag</code> | <code>boolean</code> | <code>false</code> | 알파 입력란 표시 |

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>hsvValue</code> 가 바뀔 때마다. 끄는 동안 계속 발생하고, 코드로 값을 바꿔도 발생 |
| <code>beginEdit</code> / <code>endEdit</code> | 색상 영역이나 막대를 누를 때 / 놓을 때, 16진수 입력란에 포커스가 들어갈 때 / 나갈 때 |
| <code>cancelEdit</code> | Esc 로 되돌릴 때 |

| 메서드 | 설명 |
| --- | --- |
| <code>setColorSubAttribute(name, v)</code> | 성분 하나 변경. <code>Hue</code>, <code>Saturation</code>, <code>Value</code>, <code>HslSaturation</code>, <code>Lightness</code>, <code>Red</code>, <code>Green</code>, <code>Blue</code>, <code>Alpha</code> |
| <code>getColorSubAttribute(name)</code> | 성분 하나 읽기 (이름은 위와 같음) |

## ColorPalette

`DS/Controls/ColorPalette`. 미리 정해 둔 색 견본 가운데 하나를 누르는 색상 선택 패널입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>string</code> | <code>''</code> | 선택한 색. 색 문자열(6자리 / 8자리 16진수, <code>rgb()</code>, <code>rgba()</code>, <code>hsl()</code>, <code>hsla()</code>)이 아니면 적용되지 않음 |
| <code>swatches</code> | <code>array</code> | <code>[]</code> | 견본 배열 <code>[{ value, tooltipParams }]</code>. 중복된 색과 잘못된 색은 전달한 배열에서도 제거됨 |

| 견본 키 | 설명 |
| --- | --- |
| <code>value</code> | 색 문자열. 없으면 "색 없음" 을 뜻하는 견본 |
| <code>tooltipParams</code> | 견본 툴팁 (<code>tooltipInfos</code> 형식). 없으면 <code>{ shortHelp: 색 }</code> |

이벤트: <code>change</code> (<code>value</code> 가 바뀔 때. 코드로 바꿔도 발생)

| 메서드 | 설명 |
| --- | --- |
| <code>loadDefault()</code> | 3DEXPERIENCE 기본 색 27개로 <code>swatches</code> 를 채움 |
| <code>reset()</code> | 견본과 값을 비움 (<code>swatches = []</code>, <code>value = ''</code>) |
| <code>reApplySwatches()</code> | 견본을 다시 그림 |

키보드: 방향키로 이전 / 다음 견본 선택.

## ColorCanvas

`DS/Controls/ColorCanvas`. 색 성분 두 개를 가로축과 세로축에서 고르는 2차원 색상 영역입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>string</code> | <code>undefined</code> | 선택한 색 (16진수) |
| <code>hsvValue</code> | <code>array</code> | <code>undefined</code> | 선택한 색 <code>[h, s, v, a?]</code>. 범위는 [ColorChooser](#colorchooser) 와 같음 |
| <code>handleEditionCancel</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 끄는 동안 Esc 를 눌러 끌기 전 색으로 되돌릴 수 있음 |
| <code>coordinatesInBitmap</code> | <code>object</code> | <code>undefined</code> | 선택한 위치 <code>{ x, y }</code>. 가로축 / 세로축 성분의 값 |
| <code>subColorAttributeX</code> | <code>string</code> | <code>'Hue'</code> | 가로축에 놓을 성분의 이름 |
| <code>subColorAttributeY</code> | <code>string</code> | <code>'Lightness'</code> | 세로축에 놓을 성분의 이름 |
| <code>modulationValue</code> | <code>integer</code> | <code>100</code> | 두 축에 놓지 않은 나머지 성분의 값 |

성분 이름: <code>Hue</code> (0~360), <code>Saturation</code>, <code>Value</code>, <code>HslSaturation</code>, <code>Lightness</code> (0~100), <code>Red</code>, <code>Green</code>, <code>Blue</code> (0~255).

| 이벤트 | 시점 |
| --- | --- |
| <code>change</code> | <code>value</code> 가 적용될 때 (코드로 바꿔도 발생) |
| <code>beginEdit</code> / <code>endEdit</code> | 색상 영역을 누를 때 / 놓을 때 |
| <code>cancelEdit</code> | Esc 로 되돌릴 때 |

메서드: <code>setColorSubAttribute(name, v)</code> (성분 하나 변경. 축에 놓인 성분이면 선택 위치도 바뀜), <code>getColorSubAttribute(name)</code> (성분 하나 읽기), <code>buildCanvas()</code> (색상 영역 다시 그리기)

## ColorEditors

`DS/Controls/ColorEditors`. RGB, HSV, HSL 같은 색 성분을 숫자 입력란과 슬라이더로 고치는 편집 패널입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>string</code> | <code>'ff0000'</code> | 16진수 |
| <code>hsvValue</code> | <code>array</code> | <code>undefined</code> | <code>[h, s, v, a?]</code>. 만들 때 <code>value</code> 로 채움 |
| <code>availableColorFormats</code> | <code>array</code> | <code>undefined</code> | 사용할 색 형식의 배열. 주지 않으면 <code>['RGB', 'HSV', 'HSL', 'RGBA', 'HSVA', 'HSLA']</code> |
| <code>displayStyle</code> | <code>string</code> | <code>'tabs'</code> | <code>tabs</code> (형식 탭), <code>stacked</code> (모든 형식을 세로로) |
| <code>useColorSlidersFlag</code> | <code>boolean</code> | <code>true</code> | 숫자 입력란 옆에 슬라이더 표시 |
| <code>showAlphaFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 알파가 있는 형식도 사용. <code>tabs</code> 에서 처음 선택되는 형식이 목록의 네 번째(기본 목록이면 <code>RGBA</code>)가 됨 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | 숫자 입력란이나 슬라이더로 성분을 바꿀 때 | <code>{ colorSubAttributeType, currentColorFormat }</code> |
| <code>changeModulation</code> | 성분 옆의 라디오 버튼을 선택할 때 | <code>{ colorSubAttributeType, currentColorFormat }</code> |
| <code>beginEdit</code> / <code>endEdit</code> / <code>cancelEdit</code> | 숫자 입력란이나 슬라이더에서 편집을 시작할 때 / 끝낼 때 / 취소할 때 | - |

메서드: <code>setColorSubAttribute(name, v)</code> (성분 하나 변경)

## TimeChooser

`DS/Controls/TimeChooser`. 시, 분, 초 입력란과 화살표로 시각이나 시간 길이를 고르는 패널입니다. [TimePicker](/controls/api/webux-controls#timepicker) 의 팝업 안에 표시되는 컨트롤입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>date</code> | <code>undefined</code> | 선택한 시각. <code>duration</code> 에서는 밀리초 숫자. 주지 않으면 지금 시각(<code>duration</code> 이면 <code>0</code>)으로 시작. 문자열은 <code>Date</code> 로 바꿔 저장 |
| <code>precision</code> | <code>string</code> | <code>'min'</code> | <code>min</code>, <code>sec</code> (초 입력란 표시) |
| <code>mode</code> | <code>string</code> | <code>'24'</code> (2026: <code>'time'</code>) | 2025: <code>24</code>, <code>12</code> (오전 / 오후), <code>duration</code> (시간 길이). 2026: <code>time</code> (지역 형식을 따름), <code>24</code>, <code>duration</code>, 그 밖의 값은 <code>time</code> 으로 바뀜 |
| <code>hoursStep</code> | <code>integer</code> | <code>1</code> | 시 화살표를 한 번 누를 때 바뀌는 크기 |
| <code>minutesStep</code> | <code>integer</code> | <code>1</code> | 분 화살표를 한 번 누를 때 바뀌는 크기 |
| <code>secondsStep</code> | <code>integer</code> | <code>1</code> | 초 화살표를 한 번 누를 때 바뀌는 크기 |

이벤트: <code>change</code> (<code>value</code> 가 바뀔 때. 코드로 바꿔도 발생)

| 메서드 | 설명 |
| --- | --- |
| <code>getHours()</code> / <code>getMinutes()</code> / <code>getSeconds()</code> | 현재 값의 시 / 분 / 초. <code>duration</code> 이면 밀리초에서 계산 (시는 상한 없음) |
| <code>setHours(n)</code> / <code>setMinutes(n)</code> / <code>setSeconds(n)</code> | 시 / 분 / 초만 변경. 범위를 넘는 값은 돌아감 (25시 → 1시). <code>duration</code> 에서는 상한이 없고, 결과가 음수면 적용되지 않음 |
| <code>incrementHours()</code> / <code>decrementHours()</code> | <code>hoursStep</code> 만큼 늘림 / 줄임 |
| <code>incrementMinutes()</code> / <code>decrementMinutes()</code> | <code>minutesStep</code> 만큼 늘림 / 줄임 |
| <code>incrementSeconds()</code> / <code>decrementSeconds()</code> | <code>secondsStep</code> 만큼 늘림 / 줄임 |
| <code>incrementAmPm()</code> / <code>decrementAmPm()</code> | 12시간 늘림 / 줄임 (오전과 오후를 바꿈) |

## Gauge

`DS/Controls/Gauge`. 눈금이 있는 가로 막대에서 손잡이를 움직여 숫자 하나 또는 범위를 고르는 컨트롤입니다. WebUX 의 Abstract 가 아니라 `UWA/Controls/Abstract` 를 상속하므로, 옵션은 생성할 때만 줄 수 있습니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>value</code> | <code>0</code> | 처음 값. 배열 <code>[시작, 끝]</code> 을 주면 범위 모드 (손잡이 두 개) |
| <code>minValue</code> / <code>maxValue</code> | <code>0</code> / <code>360</code> | 최솟값 / 최댓값 |
| <code>stepValue</code> | <code>1</code> | 값을 반올림하는 단위. 소수를 주면 범위 모드의 <code>getValue()</code> 배열에 숫자 대신 문자열이 들어 있음 |
| <code>minDeltaValue</code> | <code>0</code> | 범위 모드의 두 손잡이 최소 간격 |
| <code>graduations</code> | <code>12</code> | 숫자 <code>n</code> 을 주면 양 끝을 포함해 눈금 <code>n</code> 개 (주지 않으면 13개). 배열 <code>[{ value, label }]</code> 을 주면 그 위치에 라벨이 붙은 눈금 표시 (<code>value</code> 는 <code>minValue</code> 로부터의 거리) |
| <code>graduationsLabel</code> | <code>true</code> | 눈금 라벨 표시. 누르면 그 값으로 이동 |
| <code>dynamicGraduations</code> | <code>false</code> | <code>true</code> 면 눈금과 라벨이 보이지 않음 (색을 칠하지만 투명도 0 으로 그림. 2025, 2026) |
| <code>dynamicGaugeColor</code> | <code>true</code> | 값이 커질수록 막대 색을 초록에서 빨강 쪽으로 바꿈. 일반 슬라이더로 쓰려면 <code>false</code> |
| <code>showCursorLabel</code> | <code>true</code> | <code>false</code> 면 손잡이와 값 라벨을 숨김 |
| <code>displayFunction</code> | <code>function (v) { return v.toString(); }</code> | 손잡이에 표시할 텍스트를 만드는 함수. 인자는 값의 문자열 |
| <code>onChange</code> | <code>null</code> | 값이 바뀌면 호출되는 함수. <code>this</code> 는 Gauge, 인자는 <code>getValue()</code> 의 값 |
| <code>theme</code> | <code>{ shiftCursorOnBorders: true, fontSize: 10, height: 22, gaugeHeight: 10, cursor: { width: 16, height: 16, borderRadius: '50%' }, width: 200, graduations: { width: 1, height: 24 } }</code> | 각 부분의 크기 (px)와 손잡이 모양 |
| <code>snap</code> | <code>0</code> | 적용되지 않음 |
| <code>className</code> | - | 바깥 요소에 추가할 CSS 클래스 |
| <code>inactiveGraduationsColor</code> / <code>graduationsLabelColor</code> | - | 눈금 / 눈금 라벨 색 |

| 메서드 | 설명 |
| --- | --- |
| <code>setValue(v, fire?)</code> | 값을 <code>minValue</code> ~ <code>maxValue</code> 범위로 맞추고 <code>stepValue</code> 단위로 반올림해 저장. <code>fire</code> 가 <code>false</code> 면 <code>change</code> 가 발생하지 않음 |
| <code>getValue()</code> | 숫자 (범위 모드는 배열) |
| <code>enable()</code> / <code>disable()</code> | 사용 가능 / 비활성 상태로 전환. 비활성이면 <code>wux-ui-state-disabled</code> 클래스와 <code>pointer-events: none</code> 적용 |
| <code>addEvent(name, fn)</code> / <code>addEventListener(name, fn)</code> | 이벤트가 발생하면 호출될 함수 등록. DOM 이벤트가 아니라서 부모 요소로 전파되지 않음. 구독 토큰(구독을 해제할 때 쓰는 값)을 반환하지만 공개된 해제 함수는 없음 |
| <code>addEventOnce(name, fn)</code> | <code>addEvent</code> 와 같지만 한 번만 호출됨 |
| <code>inject(parent)</code> / <code>getContent()</code> / <code>destroy()</code> | 화면에 추가 / 바깥 요소 반환 / 제거 |

| 이벤트 | 시점 | 콜백 |
| --- | --- | --- |
| <code>change</code> | <code>setValue</code> 를 호출할 때 (<code>fire</code> 가 <code>false</code> 면 제외), 손잡이를 끌 때, 눈금 라벨을 누를 때 | <code>fn(gauge)</code>. 인자와 <code>this</code> 가 Gauge 자신이고 <code>e.dsModel</code> 은 없음 |

## Timeline

`DS/Controls/Timeline` (부모 Gauge). 시작일과 종료일 사이에서 손잡이가 시간에 따라 움직이는 재생 막대입니다. Gauge 의 옵션, 메서드, <code>change</code> 이벤트를 모두 가집니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>beginDate</code> / <code>endDate</code> | - | 시작일 / 종료일. <code>new Date(값).valueOf()</code> 로 바뀌어 <code>minValue</code> / <code>maxValue</code> 가 됨 |
| <code>date</code> / <code>dateAtInit</code> | - | 손잡이가 놓일 처음 날짜. 둘 다 주면 <code>date</code> 가 우선함 |
| <code>eventsList</code> | - | <code>[{ date 또는 value, label, onEvent }]</code>. 눈금으로 표시할 시점의 배열이며, <code>graduations</code> 는 적용되지 않음. 값이 그 시점에 이르면 <code>onEvent</code> 가 호출됨. <code>date</code> 대신 <code>value</code> 를 쓰면 숫자 막대가 됨 |
| <code>displayFunction</code> | <code>beginDate</code> 가 있으면 <code>'%Y-%m-%d'</code> 형식, 없으면 값 그대로 | 손잡이에 표시할 텍스트를 만드는 함수 |

| 메서드 | 설명 |
| --- | --- |
| <code>play(step?, notify?)</code> | 재생. 1초에 <code>step</code> (기본 <code>1</code>)만큼 값이 늘어남 (50ms 마다 <code>step / 20</code>). 한 번에 늘어나는 양이 <code>stepValue</code> 의 절반보다 작으면 반올림되어 움직이지 않음. <code>notify</code> 가 <code>false</code> 면 <code>onPlay</code> 콜백을 호출하지 않음 |
| <code>pause(notify?)</code> | 일시 정지. <code>notify</code> 가 <code>false</code> 면 <code>onPause</code> 콜백을 호출하지 않음 |
| <code>stop(notify?)</code> | 멈추고 <code>minValue</code> 로 되돌림. <code>notify</code> 가 <code>false</code> 면 <code>onStop</code> 콜백을 호출하지 않음 |
| <code>onPlay(fn)</code> / <code>onPause(fn)</code> / <code>onStop(fn)</code> | 재생 / 일시 정지 / 정지할 때 호출될 함수 등록. 구독 토큰 반환 |
| <code>setValue(v, fire?)</code> | Gauge 의 <code>setValue</code> 와 같음. 값이 <code>maxValue</code> 가 되면 <code>pause()</code> 를 호출하고, <code>eventsList</code> 에서 값이 이른 시점의 <code>onEvent</code> 를 호출 |
| <code>getValue()</code> | 날짜 막대면 <code>Date</code>, 숫자 막대(<code>eventsList</code> 항목에 <code>value</code> 를 쓴 것)면 숫자 반환 |
| <code>next()</code> / <code>previous()</code> | 호출해도 아무 일도 하지 않음 |

## Tooltip

`DS/Controls/Tooltip` (부모 `DS/Controls/Popup`). `tooltipInfos` 의 내용을 표시하는 팝업입니다. HTML 문서(`document`)마다 `DS/Core/TooltipLoader` 가 하나씩 만들고 `DS/Core/TooltipManager` 가 띄웁니다. 속성은 Popup 과 같고, 만들 때 `constraint: 'screen'`, `autoHide: false`, `position: 'bottom'`, `forceKeepOrientation: true` 로 고정합니다.

| 속성 | 설명 |
| --- | --- |
| <code>target</code> | 툴팁을 띄울 컨트롤 또는 DOM 요소. 이 요소의 <code>tooltipInfos</code> 를 표시함. <code>hide()</code> 를 호출하면 <code>undefined</code> 가 되므로 다시 띄울 때 다시 넣음 |
| <code>mousePosition</code> | 마우스 위치 <code>{ x, y }</code> (<code>clientX</code>, <code>clientY</code>). 2025 에서는 쓰기만 되고, 2026 에서는 읽을 수도 있음 |
| <code>isShortHelpVisible</code> / <code>isLongHelpVisible</code> | 짧은 설명 / 긴 설명이 표시 중인지 여부 (읽기 전용). 2026 에서는 이름이 <code>isShortDisplayVisible</code> / <code>isLongDisplayVisible</code> 로 바뀜 |
| <code>hasInitialTimerEnded</code> | <code>initialDelay</code> 가 지났는지 여부 (읽기 전용) |

| 메서드 | 설명 |
| --- | --- |
| <code>show()</code> | <code>target.tooltipInfos</code> 가 비어 있지 않으면 표시 대기 시작. <code>initialDelay</code> 뒤 마우스가 <code>target</code> 안이면 표시 |
| <code>hide()</code> | 툴팁을 닫고 대기 시간과 <code>target</code> 을 초기화 |
| <code>isPositionInRZ(pos, 'target' &#124; 'tooltip', margin?)</code> | <code>pos</code> 가 대상 요소 / 툴팁의 영역 안인지 여부. <code>margin</code> 은 영역을 넓힐 거리 (px) |
| <code>getView()</code> <Badge type="warning" text="2026" /> | 툴팁 안에 표시 중인 화면 반환 (StandardTooltipView 또는 RichUserTooltipView) |
| <code>isReachable()</code> <Badge type="warning" text="2026" /> | 마우스를 툴팁 안으로 옮겨도 닫히지 않는지 여부 (StandardTooltipView 는 <code>moreHelpCB</code> 가 있을 때, RichUserTooltipView 는 항상) |
| <code>onClick(el)</code> <Badge type="warning" text="2026" /> | 툴팁 안에서 클릭한 요소를 표시 중인 화면에 전달 |

이벤트: <code>wux-tooltip-updateview</code> (툴팁의 위치를 계산해 표시한 뒤)

### TooltipManager

`DS/Core/TooltipManager`. 마우스가 올라간 요소를 찾아 툴팁을 띄우고 닫는 모듈이며 정적 함수만 있습니다. `DS/Core/Core` 를 불러오면 `init()` 이 현재 페이지의 `document` 를 등록합니다.

| 함수 | 설명 |
| --- | --- |
| <code>registerDocument(doc)</code> / <code>unregisterDocument(doc)</code> | 문서의 마우스 / 터치 감시 시작 / 끝 |
| <code>enable(doc?)</code> / <code>disable(doc?)</code> | 감시 켜기 / 끄기 (등록은 유지) |
| <code>show(el, doc?)</code> | <code>el</code> (또는 <code>el.dsModel</code>) 을 <code>target</code> 으로 바로 표시 |
| <code>hide(doc?)</code> | 그 문서의 툴팁 닫기 |

## TooltipLoader

`DS/Controls/TooltipLoader` (2025 만). `DS/Core/TooltipLoader` 를 그대로 반환하는 모듈입니다. 폐기 예정이라 불러오면 콘솔에 오류가 표시되고, 2026 에는 없습니다. 두 버전 모두 `DS/Core/TooltipLoader` 를 사용합니다.

| 함수 | 설명 |
| --- | --- |
| <code>TooltipLoader.initTooltipFrame(doc?)</code> | 그 문서(기본값은 현재 페이지의 <code>document</code>)에 툴팁을 하나 만들어 TooltipManager 에 등록하고 Promise 를 반환. 같은 문서에는 한 번만 만듦. 현재 페이지의 툴팁은 모듈을 불러올 때 자동으로 만들어지므로 iframe 이나 새 창의 문서에만 호출 |

## AbstractTooltipView

<Badge type="warning" text="2026" /> `DS/Controls/AbstractTooltipView` (부모 `DS/Controls/Abstract`). 2026 Tooltip 안에 표시되는 화면의 부모 클래스입니다. 공개 속성은 없고, 바깥 요소의 클래스는 `wux-controls-<getClassId()>-tooltip-view` 입니다.

| 메서드 | 설명 |
| --- | --- |
| <code>getClassId()</code> | 화면 종류의 이름. 기본값은 <code>'abstract'</code> 이고 하위 클래스가 다시 정의함 |
| <code>updateModel(tooltipInfos)</code> | <code>tooltipInfos</code> 의 내용을 화면에 표시 |
| <code>willLongDisplay()</code> | 나중에 긴 설명을 표시할지 여부. 기본값은 <code>false</code> |
| <code>displayLong()</code> | 긴 설명 표시 |
| <code>postInjectTooltip()</code> | 화면을 툴팁에 추가한 뒤 크기를 측정 |
| <code>onClick(el)</code> | 툴팁 안에서 <code>el</code> 을 클릭했을 때의 처리 |

## StandardTooltipView

<Badge type="warning" text="2026" /> `DS/Controls/StandardTooltipView` (부모 AbstractTooltipView). `getClassId()` 는 `'standard'`.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>tooltipModel</code> | <code>object</code> | <code>undefined</code> | 표시할 <code>tooltipInfos</code> (<code>title</code>, <code>shortHelp</code>, <code>longHelp</code>, 이미지, <code>moreHelpCB</code> ...) |

| 메서드 | 설명 |
| --- | --- |
| <code>updateModel(m)</code> | <code>tooltipModel</code> 교체. 같은 객체면 다시 그림 |
| <code>willLongDisplay()</code> | 짧은 설명(또는 이미지)과 긴 설명(또는 이미지)이 모두 있으면 <code>true</code> |
| <code>displayLong()</code> | 긴 설명, 긴 설명 이미지 표시 |
| <code>updateOverflow(flag)</code> | <code>true</code> 면 짧은 설명이 넘칠 때 들어가는 줄 수까지만 표시하고 말줄임 (CSS 변수 <code>--nb-lines</code>). <code>false</code> 면 해제 |
| <code>onClick(el)</code> | "More Help" 를 누르면 <code>tooltipModel.moreHelpCB()</code> |

## RichUserTooltipView

<Badge type="warning" text="2026" /> `DS/Controls/RichUserTooltipView` (부모 AbstractTooltipView). `getClassId()` 는 `'richuser'`. 안에 UserCard 를 하나 담아 사용자 정보를 표시합니다.

| 메서드 | 설명 |
| --- | --- |
| <code>updateModel(m)</code> | <code>m</code> 의 값을 UserCard 속성에 넣고, <code>m</code> 에 없는 속성은 기본값으로 되돌림 |
| <code>willLongDisplay()</code> | 항상 <code>false</code> |
| <code>onClick(el)</code> | <code>userCard.onClick(el)</code> |

`tooltipInfos` 의 키에 따라 툴팁 안에 표시할 화면이 정해집니다 (2026 `DS/Core/TooltipUtils` 의 `getType`):

| 종류 | 조건 (키가 있는지로 판정) |
| --- | --- |
| <code>Standard</code> | <code>title</code>, <code>shortHelp</code>, <code>longHelp</code> 중 하나 |
| <code>RichUser</code> | Standard 가 아니고 <code>name</code> 과 (<code>trigram</code> 또는 <code>email</code>) |
| 그 밖 | <code>Standard</code> |

## UserCard

<Badge type="warning" text="2026" /> `DS/Controls/UserCard` (부모 BaseCard). 사용자 정보를 표시하는 카드입니다. BaseCard 의 키도 가지며, 이름을 누르면 `mainAction` 이 실행됩니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>picture</code> | <code>string</code> | <code>undefined</code> | 사진 URL. 없으면 <code>name</code> 이니셜 아바타 |
| <code>name</code> | <code>string</code> | <code>undefined</code> | 이름. <code>mainAction</code> 이 있으면 누를 수 있음 |
| <code>trigram</code> | <code>string</code> | <code>undefined</code> | 이름 아래 표시할 사용자 세 글자 약어(트라이그램. 있으면 <code>email</code> 대신) |
| <code>email</code> | <code>string</code> | <code>undefined</code> | 이름 아래 표시할 이메일 (<code>trigram</code> 이 없을 때) |
| <code>presence</code> | <code>string</code> | <code>undefined</code> | 현재 상태. <code>online</code>(온라인), <code>offline</code>(오프라인. 비우면 이 값), <code>away</code>(자리 비움), <code>busy</code>(사용 중), <code>dnd</code>(연락 사절), <code>out</code>(부재 중) |
| <code>subPresence</code> | <code>string</code> | <code>undefined</code> | 상태 뒤에 붙일 세부 상태. <code>busy</code> 면 <code>inCall</code>(통화 중), <code>inMeeting</code>(회의 중), <code>dnd</code> 면 <code>presenting</code>(발표 중) |
| <code>presenceDate</code> | <code>Date</code> | <code>undefined</code> | <code>offline</code> / <code>away</code> 면 그 상태가 된 때(지난 시간으로 표시), <code>out</code> 이면 돌아오는 날짜 |
| <code>role</code> | <code>string</code> | <code>undefined</code> | 역할 |
| <code>company</code> | <code>string</code> | <code>undefined</code> | 회사 |
| <code>externalFlag</code> | <code>boolean</code> | <code>undefined</code> | <code>true</code> 면 회사 정보 옆에 "External" 을 표시하고 아바타에도 외부 사용자 표시를 추가 |
| <code>country</code> | <code>boolean</code> | <code>undefined</code> | 국기와 나라 이름을 표시할 국가 코드. 속성의 타입은 <code>boolean</code> 으로 선언되어 있지만 소문자 두 글자 문자열(<code>'kr'</code>, <code>'fr'</code>)로 전달. 대문자는 찾지 못함 |
| <code>followFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 팔로우 버튼 표시 (<code>actionsFlag</code> 도 <code>true</code> 여야 함) |
| <code>actionsFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 대화, 음성 통화, 영상 통화, 화면 공유 버튼 표시 |
| <code>onFollow</code> / <code>onChat</code> / <code>onCall</code> / <code>onVisio</code> / <code>onScreenSharing</code> | <code>WUX.FunctionDefinition</code> | <code>undefined</code> | 팔로우 / 대화 / 음성 통화 / 영상 통화 / 화면 공유 버튼을 누르면 호출되는 함수. 인자는 카드 자신 |

메서드: <code>onClick(el)</code> 은 툴팁 안에서 클릭한 요소를 받아 그 버튼의 함수를 호출하고, <code>destroy()</code> 는 카드를 제거하면서 상태를 갱신하는 타이머를 멈춥니다. 이벤트는 없습니다.

## BaseCard

<Badge type="warning" text="2026" /> `DS/Controls/BaseCard` (부모 `DS/Controls/Abstract`). UserCard 와 `DS/ControlsEx/Card` 의 부모 클래스이며 직접 만들지 않습니다. 바깥 요소의 클래스는 `wux-controls-basecard wux-controls-<종류>` 입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>highlightModel</code> | <code>object</code> | <code>undefined</code> | BaseCard, UserCard 에서는 적용되지 않음 |
| <code>mainAction</code> | <code>WUX.LinkDefinition &#124; WUX.FunctionDefinition</code> | <code>undefined</code> | 카드를 대표하는 동작 (UserCard 에서는 이름을 누를 때). 함수, <code>{ func, argument }</code>, <code>{ module, func: '이름', argument }</code>, URL 문자열(<code>_blank</code>), <code>{ url, parameters, target }</code> |

이벤트는 없습니다. 주 동작 요소를 한 번 누르면 그 요소에 `visited` 속성이 추가됩니다.
