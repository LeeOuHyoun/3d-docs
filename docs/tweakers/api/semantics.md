---
title: semantics
---

# semantics <Badge type="info" text="원본 분석" />

편집기(Tweaker)에 넣는 세부 옵션입니다. 넣는 자리는 쓰는 곳마다 다르지만 키는 같습니다. `readOnly`, `valueType` 처럼 넣는 자리에 따라 적용되지 않는 키는 표의 설명에 적었습니다.

| 쓰는 곳 | 넣는 자리 |
| --- | --- |
| DataGridView 컬럼 | 컬럼 `semantics`, 컬럼 함수 `getCellSemantics` 의 반환값 |
| 편집기 직접 생성 | 생성자 옵션 (`new TweakerNumber({ minValue: 0 })`) |
| 타입 이름으로 생성 | `factory.generateView(value, { typePath, semantics })` |
| [사용자 타입](/tweakers/custom-type) 등록 | `factory.registerTypeRepresentations({ 이름: { semantics } })` |

```js
{
  text: '수량', dataIndex: 'qty', typeRepresentation: 'integer', editableFlag: true,
  semantics: { minValue: 0, maxValue: 999 }
}
```

## 공통 (TweakerBase)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>possibleValues</code> | <code>array</code> | - | 콤보, 자동 완성, 버튼 그룹, 토글 아이콘 | 선택 목록. <code>['A', 'B']</code> 또는 <code>[{ label, value, icon }]</code>. <code>icon</code> 에 이름만 넣으면 버튼 그룹은 Font Awesome, 콤보와 토글 아이콘은 3DS 폰트에서 찾음 |
| <code>allowMultipleValuesFlag</code> | <code>boolean</code> | <code>false</code> | 문자열, 숫자, 날짜, 체크박스, <code>url</code> (콤보는 제외) | 값을 여러 개 넣을 수 있는지 여부 (값은 배열). <code>string</code> 에 possibleValues 를 함께 주면 목록에서 골라 칩(태그)으로 쌓는 자동 완성이 되고, 없으면 <code>...</code> 버튼으로 여는 팝업에서 하나씩 추가함. <code>customEnumMember</code> 콤보에 주면 표시만 되고 편집하면 값이 문자열 하나로 바뀜 ([편집기 종류별 사용법](/tweakers/editors)) |
| <code>viewOptions</code> | <code>object</code> | - | 전체 | 편집기 안의 컨트롤에 전달할 옵션. 쓸 수 있는 키는 편집기마다 다름 ([viewOptions](#viewoptions)) |
| <code>allowFreeInputFlag</code> | <code>boolean</code> | <code>false</code> | <code>string</code> + possibleValues (자동 완성) | 목록에 없는 값도 입력할 수 있는지 여부. <code>customEnumMember</code> 콤보에 주면 입력은 되지 않고, 목록에 없는 값을 넣었을 때 값은 그대로 남지만 화면에는 첫 항목이 보임 |
| <code>minValue / maxValue</code> | <code>number&#124;Date</code> | - | 숫자, 날짜 | 최소값 / 최대값. 범위를 벗어난 값은 경계값으로 바뀜 (화면에서 입력한 날짜는 이전 값으로 돌아감). 벗어난 값을 넣어도 <code>validState</code> 는 true 그대로임. 경계가 0 이면 코드로 넣는 값은 검사하지 않음 |
| <code>placeholder</code> | <code>string</code> | - | 문자열, 숫자, 콤보 | 값이 비어 있을 때 보이는 플레이스홀더(입력란 안내 문구). 날짜 입력란에는 적용되지 않고 날짜 형식이 보임 |
| <code>readOnly</code> | <code>boolean</code> | <code>false</code> | 전체 | 읽기 전용 여부. <code>generateView()</code> 에서는 semantics 에 true 를 넣어도 적용되지 않으므로 최상위 옵션으로 넣음. 그리드는 셀을 편집할 수 있는지에 따라 직접 정하므로 컬럼의 <code>semantics.readOnly</code> 도 적용되지 않음 |
| <code>displayStyle</code> | <code>string</code> | 타입별 | 전체 | 편집기 모양 (예: <code>'switch'</code>, <code>'slider'</code>). 쓸 수 있는 값은 [편집기별 displayStyle](/tweakers/standalone#편집기별-displaystyle) 에 있음 |
| <code>valueType</code> | <code>string</code> | - | 숫자, 배열, <code>TweakerEnum</code> 콤보 | 값의 형식. <code>TweakerNumber</code> 를 직접 만들 때 <code>'integer'</code> 를 넣으면 값을 정수로 반올림함. 타입 이름이나 그리드 컬럼으로 만든 숫자 편집기에는 적용되지 않으므로 <code>integer</code> 타입을 씀. 배열은 항목의 타입 이름([TweakerArray](/tweakers/more-editors#tweakerarray)), 콤보는 목록의 형식([enum 등록](/tweakers/custom-type#enum-등록-registerenum))을 뜻함 |
| <code>alignment</code> | <code>string</code> | - | 읽기 표시, 콤보 | 가로 정렬. <code>'near'</code>(왼쪽) &#124; <code>'center'</code>(가운데) &#124; <code>'far'</code>(오른쪽). 편집 중인 문자열·숫자·날짜 입력란에는 적용되지 않음 |
| <code>emphasize</code> | <code>string</code> | - | 읽기 표시, 버튼 | 강조 색. 읽기 표시는 글자색이 바뀜: <code>'primary'</code>(파랑) &#124; <code>'success'</code>(초록) &#124; <code>'warning'</code>(주황) &#124; <code>'error'</code>(빨강) &#124; <code>'info'</code>(하늘색) &#124; <code>'highlight'</code>(노랑). 버튼은 <code>'primary'</code> 면 파란 버튼이 됨. 그 밖의 값은 <code>wux-tweakers-emphasize-{값}</code> 클래스만 붙으므로 스타일을 CSS 로 직접 정의함 |
| <code>backgroundColor</code> | <code>string</code> | - | 읽기 표시 | 배경 스타일 이름. <code>wux-tweakers-backgroundColor-{값}</code> 클래스만 붙고 기본 CSS 에는 이 클래스가 없으므로 배경색을 CSS 로 직접 정의함. <code>'#ff0000'</code> 같은 색상 값을 넣는 키가 아님 |
| <code>icon</code> | <code>string&#124;object</code> | - | 전체 | 함께 표시할 아이콘. <code>{ iconName: 'eye', fontIconFamily: 1 }</code>(1 = 3DS 폰트) 또는 아이콘 이름. 이름만 넣으면 버튼은 Font Awesome, 그 밖의 편집기는 3DS 폰트에서 찾음. 숫자, 날짜, 콤보, 체크박스에서는 읽기 표시에만 보임 |
| <code>escapeHTML</code> | <code>boolean</code> | <code>false</code> | 문자열 | true 면 입력한 `<`, `>`, `&` 를 이스케이프해 <code>value</code> 에 저장함. 두 번 이스케이프되어 `<` 가 `&amp;lt;` 로 저장되고 화면에도 그대로 보임. false 여도 읽기 표시는 태그를 실행하지 않고 문자로 보여 주므로 보통 넣지 않음. <code>generateView()</code> 에서는 readOnly 처럼 최상위 옵션으로 넣음 |
| <code>allowResetToUndefinedByUIFlag</code> | <code>boolean</code> | <code>false</code> | 문자열, 숫자, 날짜, 콤보, 자동 완성 | 사용자가 화면에서 값을 비워 <code>undefined</code> 로 만들 수 있는지 여부. 숫자, 날짜, 자동 완성은 입력란을 비우고, 문자열은 지우기(×) 버튼을 누르고, 콤보는 목록을 닫은 채 위쪽 화살표로 첫 항목 앞까지 이동함. false 면 입력란을 비워도 이전 값으로 돌아감 (문자열은 <code>''</code>) |
| <code>referenceValue / showReferenceValueFlag</code> | <code>any / boolean</code> | <code>- / false</code> | 전체 | 기준값 / 바뀐 값을 표시할지 여부. <code>showReferenceValueFlag: true</code> 이고 값이 <code>referenceValue</code>(넣지 않으면 처음 값)와 다르면, 읽기 표시에 현재 값이 굵은 기울임꼴로, 그 옆에 기준값이 빨간 취소선으로 보임. 편집 중에는 표시하지 않음 |
| <code>editorTitle / dialogOptions / augmentedDisplay</code> | <code>string / object / string</code> | <code>'' / - / 'popup'</code> | 여러 값, 배열, 객체 | <code>...</code> 버튼으로 여는 편집 화면의 설정. <code>augmentedDisplay</code> 가 <code>'popup'</code> 이면 팝업, <code>'dialog'</code> 면 확인 / 취소 버튼이 있는 다이얼로그가 열림. 다이얼로그의 제목과 크기는 <code>dialogOptions</code>(<code>{ title, icon, width, height, modalFlag, identifier }</code>)로 정함. <code>editorTitle</code> 은 넣어도 제목이 바뀌지 않음 |

## viewOptions

`semantics.viewOptions` 에 넣는 키입니다. 편집기마다 쓸 수 있는 키가 정해져 있고, 그 밖의 키는 넣어도 적용되지 않습니다.

```js
semantics: {
  allowMultipleValuesFlag: true,
  viewOptions: { multipleValuesSeparator: ',' }
}
```

| 키 | 타입 | 기본값 | 대상 편집기 | 설명 |
| --- | --- | --- | --- | --- |
| <code>multipleValuesSeparator</code> | <code>string</code> | <code>'&#124;'</code> | 여러 값 (<code>allowMultipleValuesFlag</code>), <code>url</code> 링크 배열 ([한 셀에 링크 여러 개](/datagridview/cell-types#한-셀에-링크-여러-개)) | 화면에서 값 사이에 넣는 구분자. 앞뒤에 공백이 붙어 <code>','</code> 는 <code>A , B</code> 로 보임 |
| <code>maxLength</code> | <code>number</code> | <code>-1</code> | 문자열 (한 줄, 칩 입력) | 입력할 수 있는 최대 글자 수. -1 은 제한 없음. 칩 입력에서는 칩 하나의 글자 수. 코드로 넣은 긴 값은 잘리지 않음 |
| <code>resizableFlag</code> | <code>boolean</code> | <code>false</code> | 문자열 (여러 줄) | 사용자가 입력란의 크기를 조절할 수 있는지 여부 |
| <code>newLineMode</code> | <code>string</code> | <code>'shiftEnter'</code> | 문자열 (여러 줄) | 줄바꿈하는 키. <code>'shiftEnter'</code>(Shift+Enter 는 줄바꿈, Enter 는 확정) &#124; <code>'enter'</code>(Enter, Shift+Enter 모두 줄바꿈) |
| <code>uniqueValue / customValidator / selection</code> | <code>boolean / function / object</code> | <code>false / - / -</code> | 문자열 (칩 입력) | 칩 입력은 <code>allowMultipleValuesFlag: true</code> 이고 possibleValues 가 없는 문자열의 <code>...</code> 버튼으로 여는 입력란. <code>uniqueValue: true</code> 면 같은 값을 두 번 추가할 수 없음. <code>customValidator</code> 는 입력한 문자열을 받아 저장할 값을 반환하는 함수이고, undefined 를 반환하면 추가되지 않음. <code>selection</code> 은 칩을 선택하는 방식 |
| <code>onDrop</code> <Badge type="warning" text="2026" /> | <code>function</code> | - | 문자열 (한 줄, 여러 줄) | 입력란에 끌어 놓을 때 호출되는 함수. 브라우저의 <code>DragEvent</code> 를 받음. true 를 반환하면 브라우저의 기본 동작(텍스트 넣기)이 이어지고, 그 밖에는 막힘 |
| <code>showWeekNumbers</code> | <code>boolean</code> | - | 날짜 | 달력 팝업의 왼쪽에 주 번호(그 해의 몇 번째 주인지)를 표시할지 여부 |
| <code>hideTodayOrNowButton</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | 날짜 | 달력 팝업 아래쪽의 '오늘' 버튼(시간도 고를 때는 '지금')을 숨길지 여부 |
| <code>enableSearchFlag</code> | <code>boolean</code> | <code>false</code> | <code>TweakerEnum</code> 콤보 | 콤보 안에 입력한 문자열로 목록을 거를 수 있는지 여부. <code>displayStyle: 'searchableCombo'</code> 와 같음. 타입 <code>customEnumMember</code> 는 <code>TweakerString</code> 콤보라서 적용되지 않음 (아래 <code>mainElementVisibleFlag</code>, <code>expanderIcon</code> 도 같음) |
| <code>mainElementVisibleFlag</code> | <code>boolean</code> | <code>true</code> | <code>TweakerEnum</code> 콤보 | 고른 값이 보이는 부분을 표시할지 여부. false 면 목록을 여는 화살표 버튼만 보임 |
| <code>expanderIcon</code> | <code>string&#124;object</code> | <code>'expand-down'</code> | <code>TweakerEnum</code> 콤보 | 목록을 여는 화살표 버튼의 아이콘. 3DS 폰트의 아이콘 이름 또는 <code>{ iconName, fontIconFamily }</code> |
| <code>customValidator</code> | <code>function</code> | - | 숫자 | 입력한 문자열을 받아 저장할 숫자를 반환하는 함수 (예: <code>'12개'</code> 를 받아 12 를 반환). <code>validState</code> 에는 영향을 주지 않음 |
| <code>customFormatter</code> | <code>function</code> | - | 숫자 | 숫자를 받아 화면에 보일 문자열을 반환하는 함수. 읽기 표시와 편집 중인 입력란에 모두 적용됨. 함수를 넣으면 <code>decimals</code> 는 적용되지 않고, <code>units</code> 는 2025 의 읽기 표시에만 붙음 |
| <code>showLabelFlag / labelPosition</code> <Badge type="warning" text="2026" /> | <code>boolean / string</code> | <code>false / 'right'</code> | 함수 (<code>buttonIcon</code>, <code>menuIcon</code> 등 아이콘 버튼) | 아이콘 버튼에 라벨도 표시할지 여부 / 라벨의 위치. <code>'right'</code>(아이콘 오른쪽) &#124; <code>'bottom'</code>(아이콘 아래) |
| <code>descriptionHeight / orientation</code> | <code>number / string</code> | <code>1 / 'portrait'</code> | URL (<code>card</code>, <code>inlinedCard</code>) | 카드에 보일 설명의 줄 수 (넘치면 …) / 카드의 방향. <code>'portrait'</code>(그림이 위) &#124; <code>'landscape'</code>(그림이 왼쪽) |

::: tip viewOptions 에 넣어도 적용되지 않는 키
`displayStyle`, `controlType`, `externallyDriven`, `bigIcon` 은 편집기가 내부에서만 쓰는 값이라 `semantics.viewOptions` 에 넣어도 적용되지 않습니다. 편집기 모양은 `semantics.displayStyle` 로 정합니다. 다이얼로그 식별자 `identifier` 는 `viewOptions` 가 아니라 `dialogOptions.identifier` 에 넣습니다.
:::

## 문자열 (TweakerString)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>pattern</code> | <code>string</code> | <code>''</code> | <code>string</code> | 값 전체와 맞춰 보는 정규식 문자열 (앞뒤에 <code>^</code>, <code>$</code> 가 자동으로 붙음). 맞지 않으면 <code>validState</code> 가 false 가 됨. 빈 값은 2026 부터 검사하지 않음 |
| <code>requiredFlag</code> | <code>boolean</code> | <code>false</code> | <code>string</code> | 필수 입력 여부. true 이고 값이 비어 있으면 <code>validState</code> 가 false 가 됨 |
| <code>autoCorrectFlag</code> | <code>boolean</code> | <code>false</code> | <code>string</code> | true 면 <code>pattern</code> 에 맞지 않는 입력을 즉시 이전 값으로 되돌림. 입력하는 도중의 값도 검사하므로 <code>PRT-[0-9]+</code> 처럼 끝까지 입력해야 맞는 패턴에는 쓸 수 없음 (첫 글자부터 입력되지 않음) |
| <code>minLengthBeforeSearch / typeDelayBeforeSearch / keepSearchResultsFlag</code> | <code>number / number / boolean</code> | <code>0 / 500 / true</code> | <code>string</code> + possibleValues (자동 완성) | 이 글자 수보다 짧으면 목록을 열지 않음 / 입력이 멈추고 검색할 때까지 기다리는 시간(ms) / 앞 검색 결과를 다시 쓸지 여부 ([자동 완성 입력](/controls/autocomplete#생성-옵션)) |

## 숫자 (TweakerNumber)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>stepValue</code> | <code>number</code> | <code>0.1</code> | 숫자 | 화살표 버튼이나 위/아래 키를 한 번 누를 때의 증감. PageUp / PageDown 은 그 10배 |
| <code>decimals</code> | <code>number</code> | <code>5</code> | 숫자 | 화면에 보이는 소수 자릿수. 값은 반올림하지 않음 (0 이어도 2.7 을 넣으면 값은 2.7). 정수로 저장하려면 <code>integer</code> 타입을 쓰거나, 직접 만들 때 <code>valueType: 'integer'</code> 를 넣음 |
| <code>units</code> | <code>string</code> | <code>''</code> | 숫자 | 숫자 뒤에 표시할 단위. <code>'kg'</code> 이면 <code>3 kg</code> 으로 보임 |
| <code>highExponentProperty / lowExponentProperty</code> | <code>number</code> | <code>6 / 6</code> | 숫자 | 큰 수 / 작은 수를 지수로 표시하기 시작하는 기준. 6 은 10 의 6제곱이라는 뜻으로, 기본값이면 1,000,000 이상인 수가 <code>1e+6</code>(2026 은 <code>1E6</code>)처럼 보임. 2025 그리드에서는 넣어도 셀의 입력란에 적용되지 않음 (아래 주의 참고) |
| <code>colorFrom / colorTo</code> | <code>string</code> | <code>'#000' / '#fff'</code> | <code>colorSlider</code> 모양 (타입 <code>opacity</code> 등) | 슬라이더 막대의 시작 색 / 끝 색 |

::: warning 2025 에서 1,000,000 이상인 수를 편집하면 값이 바뀔 수 있습니다
2025 의 입력란은 큰 수를 `1e+6` 처럼 표시하고, 숫자를 고치지 않고 Enter 만 눌러도 표시된 값을 저장합니다 (`1234567` 이 `1000000` 으로 바뀜). 2026 은 값이 바뀌지 않지만 그리드 셀에 `1E6` 처럼 보입니다. 큰 수가 들어가는 컬럼에는 숫자를 그대로 문자열로 바꾸는 `customFormatter` 를 넣습니다. 그러면 두 버전 모두 `1234567` 로 보이고 값도 바뀌지 않습니다.

```js
semantics: {
  viewOptions: {
    customFormatter: function (value) {
      return value == null ? '' : String(value);
    }
  }
}
```
:::

## 날짜 (TweakerDate)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>timePickerFlag</code> | <code>boolean</code> | <code>false</code> | <code>date</code> | 달력 팝업에서 시간도 고를 수 있는지 여부 |
| <code>timePickerPrecision</code> | <code>string</code> | <code>'min'</code> | <code>date, datetime, time</code> | 시간을 어디까지 고를지. <code>'min'</code>(분까지) &#124; <code>'sec'</code>(초까지). <code>time</code> 타입은 기본이 <code>'sec'</code> |

## 불리언 (TweakerBoolean)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>label</code> | <code>string</code> | <code>''</code> | <code>boolean</code> | 체크박스나 스위치 옆에 표시할 라벨 |
| <code>possibleValues</code> | <code>array</code> | - | <code>customBoolean</code> | 값마다 보일 아이콘과 라벨. 예: <code>[{ value: true, icon: 'eye' }, { value: false, icon: 'eye-off' }]</code> |
