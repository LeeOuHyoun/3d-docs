---
title: semantics
---

# semantics <Badge type="info" text="원본 분석" />

편집기(Tweaker)에 그대로 전달되는 세부 옵션입니다. 넣는 자리는 쓰는 곳마다 다르지만 키는 같습니다.

| 쓰는 곳 | 넣는 자리 |
| --- | --- |
| DataGridView 컬럼 | 컬럼 `semantics`, 컬럼 함수 `getCellSemantics` 의 반환값 |
| 편집기 직접 생성 | 생성자 옵션 (`new TweakerNumber({ minValue: 0 })`) |
| 타입 이름으로 생성 | `factory.generateView(value, { semantics })` |
| 사용자 타입 | `registerTypeRepresentations({ 이름: { semantics } })` |

```js
{
  text: '수량', dataIndex: 'qty', typeRepresentation: 'integer', editableFlag: true,
  semantics: { minValue: 0, maxValue: 999 }
}
```

## 공통 (TweakerBase)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>possibleValues</code> | <code>array</code> | - | 콤보, 버튼 그룹, 토글 아이콘 | 선택 목록. ['A','B'] 또는 [{ label, value, icon }] |
| <code>allowMultipleValuesFlag</code> | <code>boolean</code> | <code>false</code> | <code>string</code> + possibleValues (자동 완성) | 여러 개 선택 (값은 배열, 칩으로 쌓임). <code>customEnumMember</code> 콤보에 주면 표시만 되고 편집하면 값이 문자열 하나로 바뀜 ([편집기 종류별 사용법](/tweakers/editors)) |
| <code>viewOptions</code> | <code>object</code> | - | 전체 | 편집기 화면(view) 옵션. 편집기별로 허용 키가 다름 ([viewOptions](#viewoptions) 참고) |
| <code>allowFreeInputFlag</code> | <code>boolean</code> | <code>false</code> | <code>string</code> + possibleValues (자동 완성) | 목록에 없는 값 직접 입력 허용. <code>customEnumMember</code> 콤보에서는 화면에 첫 항목이 보임 |
| <code>minValue / maxValue</code> | <code>number&#124;Date</code> | - | 숫자, 날짜 | 최소 / 최대값. 범위를 넘으면 경계값으로 보정되며(화면에서 입력한 날짜만 이전 값으로 복원) validState 는 true 그대로. 경계가 0 이면 코드로 넣는 값은 검사하지 않음 |
| <code>placeholder</code> | <code>string</code> | - | 문자열, 숫자, 콤보 | 값이 비어 있을 때 표시하는 플레이스홀더(입력란 안내 문구) |
| <code>readOnly</code> | <code>boolean</code> | <code>false</code> | 전체 | 읽기 전용 여부. generateView() 에서는 semantics 가 아니라 최상위 옵션으로 전달함 (semantics 에 boolean true 를 넣으면 false 로 처리됨). 그리드 컬럼의 semantics.readOnly 는 그리드가 직접 덮어쓰므로 적용되지 않음 |
| <code>displayStyle</code> | <code>string</code> | 타입별 | 전체 | 편집기 모양을 직접 지정 ([typeRepresentation](/datagridview/api/type-representation) displayStyle 값) |
| <code>valueType</code> | <code>string</code> | - | 전체 | 값 형식 (예: 'integer', 'enumCustom') |
| <code>alignment</code> | <code>string</code> | - | 전체 | 편집기 내용의 가로 정렬. 'near'(왼쪽) &#124; 'center'(가운데) &#124; 'far'(오른쪽) |
| <code>emphasize</code> | <code>any</code> | - | 전체 | 강조 스타일용 CSS 클래스 접미사. DOM 요소에 wux-tweakers-emphasize-{값} 클래스를 추가 (색상 값이 아님) |
| <code>backgroundColor</code> | <code>string</code> | - | 전체 | 배경 스타일용 CSS 클래스 접미사. DOM 요소에 wux-tweakers-backgroundColor-{값} 클래스를 추가 (색상 값이 아님) |
| <code>icon</code> | <code>string&#124;object</code> | - | 전체 | 편집기에 표시할 아이콘 ('아이콘명' 또는 { iconName, fontIconFamily }) |
| <code>escapeHTML</code> | <code>boolean</code> | <code>false</code> | 문자열 | HTML 특수 문자 이스케이프 여부. generateView() 에서는 semantics 가 아니라 최상위 옵션으로 전달함 (semantics 에 boolean true 를 넣으면 false 로 처리됨) |
| <code>allowResetToUndefinedByUIFlag</code> | <code>boolean</code> | - | 전체 | 사용자가 화면에서 입력값을 지워 undefined 로 초기화할 수 있는지 여부 |
| <code>referenceValue / showReferenceValueFlag</code> | <code>any / boolean</code> | <code>- / false</code> | 전체 | showReferenceValueFlag 가 true 일 때 현재 값이 referenceValue 와 다르면 편집기에 변경 표시(wux-tweakers-edited 클래스)를 적용 |
| <code>editorTitle / dialogOptions / augmentedDisplay</code> | - | <code>'' / - / 'popup'</code> | 전체 | 확장 편집기 표시 설정. augmentedDisplay 는 'popup'(기본) 또는 'dialog', editorTitle 은 다이얼로그 제목, dialogOptions 는 다이얼로그 옵션({ width, height, modalFlag, title, icon, identifier }) |

## viewOptions

`semantics.viewOptions` 에 넣는 키입니다. 편집기마다 허용 키 목록이 고정되어 있어, 목록에 없는 키는 화면 컨트롤에 전달되지 않습니다.

```js
semantics: {
  allowMultipleValuesFlag: true,
  viewOptions: { multipleValuesSeparator: ',' }
}
```

| 키 | 타입 | 기본값 | 대상 편집기 | 설명 |
| --- | --- | --- | --- | --- |
| <code>multipleValuesSeparator</code> | <code>string</code> | <code>'&#124;'</code> | 멀티 값 (allowMultipleValuesFlag), <code>url</code> 링크 배열 ([한 셀에 링크 여러 개](/datagridview/cell-types#한-셀에-링크-여러-개)) | 멀티 값 화면 표시 구분자. 앞뒤 공백이 자동으로 붙어 ',' → "A , B" 로 표시 |
| <code>maxLength</code> | <code>number</code> | <code>-1</code> | 문자열 (한 줄, 확장 편집기) | 최대 입력 길이. -1 은 제한 없음 |
| <code>resizableFlag</code> | <code>boolean</code> | <code>false</code> | 문자열 (여러 줄) | 입력란 크기 조절 허용 |
| <code>newLineMode</code> | <code>string</code> | <code>'shiftEnter'</code> | 문자열 (여러 줄) | 줄바꿈 입력 키. 'shiftEnter'(Shift+Enter 줄바꿈, Enter 확정) 또는 'enter'(Enter 줄바꿈) |
| <code>uniqueValue / customValidator / selection</code> | - | 컨트롤 기본값 | 문자열 (확장 편집기) | 문자열 확장 편집기(SelectionChips) 컨트롤에 그대로 전달되는 옵션 (중복 값 허용, 칩 입력 검증 함수, 선택 방식) |
| <code>onDrop</code> <Badge type="warning" text="2026" /> | <code>function</code> | - | 문자열 (한 줄, 여러 줄) | 입력란에 항목을 끌어 놓았을 때 호출되는 콜백 |
| <code>showWeekNumbers</code> | <code>boolean</code> | - | 날짜 | 달력 팝업 왼쪽에 연중 주차(주 번호) 표시 |
| <code>hideTodayOrNowButton</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | 날짜 | 달력 팝업 하단의 '오늘'/'지금' 버튼 숨김 |
| <code>enableSearchFlag</code> | <code>boolean</code> | <code>false</code> | TweakerEnum 콤보 | 목록 검색 입력란. <code>displayStyle: 'searchableCombo'</code> 로도 켜짐. <code>customEnumMember</code> (TweakerString 콤보)는 viewOptions 를 무시함. 아래 <code>mainElementVisibleFlag</code>, <code>expanderIcon</code> 도 같음 |
| <code>mainElementVisibleFlag</code> | <code>boolean</code> | <code>true</code> | 콤보 | 메인 요소(목록을 닫았을 때 선택된 값이 보이는 영역) 표시 여부 |
| <code>expanderIcon</code> | <code>string</code> | <code>'expand-down'</code> | 콤보 | 콤보 오른쪽 펼침 화살표 아이콘 |
| <code>customValidator</code> | <code>function</code> | - | 숫자 | 입력 문자열을 숫자로 해석(파싱)하는 함수. validState 에는 영향을 주지 않음 |
| <code>customFormatter</code> | <code>function</code> | - | 숫자 | 표시 문자열 변환 함수. 문자열을 반환하면 그 값으로 표시 |
| <code>externallyDriven</code> | <code>boolean</code> | - | 숫자 | 값을 숫자로 변환하지 않고 그대로 설정. VIEW_MODULES 정의의 viewOptions 에서만 읽히며 semantics.viewOptions 에 넣어도 적용되지 않음 |
| <code>bigIcon</code> | <code>boolean</code> | - | 함수 (버튼) | 큰 아이콘 표시. VIEW_MODULES 정의의 viewOptions 에서만 읽히며 semantics.viewOptions 에 넣어도 적용되지 않음 |
| <code>showLabelFlag / labelPosition</code> <Badge type="warning" text="2026" /> | <code>boolean / string</code> | <code>true / 'bottom'</code> | 함수 (아이콘 버튼) | 버튼 라벨 표시 여부 / 배치 위치. hasIcon 이 있는 아이콘 버튼 displayStyle 에서만 적용 |
| <code>descriptionHeight / orientation</code> | - | - | URL (card, inlinedCard) | 카드 설명 영역 높이(기본 1) / 배치 방향(기본 'portrait'). card, inlinedCard displayStyle 에서만 적용 |

::: tip 내부 키
`TweakerBoolean` 의 `viewOptions.displayStyle`(`'switch'`, `'checkbox'` 등 문자열)과 `TweakerString` 버튼 그룹의 `viewOptions.controlType`(`'toggle'`)은 Tweakers 가 `VIEW_MODULES` 등록 시 직접 채우는 내부 값입니다. 편집기 모양을 지정할 때는 `semantics.displayStyle` 을 사용합니다. 다이얼로그 식별자 `identifier` 는 `viewOptions` 가 아니라 `dialogOptions.identifier` 에 넣습니다.
:::

## 문자열 (TweakerString)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>pattern</code> | <code>string</code> | - | <code>string</code> | 값 전체와 맞추는 정규식(^(?:패턴)$). 맞지 않으면 validState 가 false 가 됨 |
| <code>requiredFlag</code> | <code>boolean</code> | - | <code>string</code> | 필수 입력 여부. 값이 비어 있으면 validState 가 false 가 됨 |
| <code>autoCorrectFlag</code> | <code>boolean</code> | - | <code>string</code> | true 면 maxLength 를 넘는 문자열을 잘라내고, pattern 등 유효성 검사에 맞지 않는 입력을 이전 값으로 되돌림 |
| <code>minLengthBeforeSearch / typeDelayBeforeSearch / keepSearchResultsFlag</code> | <code>number / number / boolean</code> | - | 검색형 콤보 | 검색형 콤보 설정. 검색 시작 최소 글자 수(기본 0) / 입력 후 검색 대기 시간(ms, 기본 500) / 검색 결과 유지 여부(기본 true) |

## 숫자 (TweakerNumber)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>stepValue</code> | <code>number</code> | <code>0.1</code> | 숫자 | 화살표 버튼·키보드 한 번 조작 시 증감 단위 |
| <code>decimals</code> | <code>number</code> | <code>5</code> | 숫자 | 화면에 보이는 소수 자릿수. 값은 깎지 않음 (2.7 을 넣으면 decimals 0 이라도 값은 2.7). 정수로 저장하려면 <code>valueType: 'integer'</code> |
| <code>units</code> | <code>string</code> | <code>''</code> | 숫자 | 숫자 뒤에 표시할 단위 (예: 'kg', '%') |
| <code>colorFrom / colorTo</code> | <code>string</code> | <code>'#000' / '#fff'</code> | <code>colorSlider</code> | colorSlider 의 시작 / 끝 색상 범위 |

## 날짜 (TweakerDate)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>timePickerFlag</code> | <code>boolean</code> | <code>false</code> | <code>date</code> | 달력 팝업에 시간 선택 UI 추가 여부 |
| <code>timePickerPrecision</code> | <code>string</code> | <code>'min'</code> | <code>date, time</code> | 시간 선택 정밀도 ('min' 분 단위 &#124; 'sec' 초 단위) |

## 불리언 (TweakerBoolean)

| 키 | 타입 | 기본값 | 대상 타입 | 설명 |
| --- | --- | --- | --- | --- |
| <code>label</code> | <code>string</code> | <code>''</code> | <code>boolean</code> | 체크박스 옆에 표시할 라벨 텍스트 |
| <code>possibleValues</code> | <code>array</code> | - | <code>customBoolean</code> | customBoolean 토글 아이콘의 값별 아이콘·라벨 매핑. 예: [{ value: true, icon: 'eye' }, { value: false, icon: 'eye-off' }] |
