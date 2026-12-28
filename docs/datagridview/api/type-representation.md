---
title: typeRepresentation
---

# typeRepresentation <Badge type="info" text="원본 분석" />

컬럼의 `typeRepresentation` 에 넣는 값으로, 셀 모양과 편집기 종류를 정합니다. 표의 편집기는 셀을 편집하는 동안 나타나고, 평소에는 대부분 값만 텍스트로 표시됩니다. "기본 semantics" 는 따로 넣지 않아도 적용되는 값이고, displayStyle 열의 괄호 안은 그리드 셀에서 쓰는 모양입니다.

```js
{ text: '진행률', dataIndex: 'progress', typeRepresentation: 'progress', editableFlag: true }
```

::: tip
자주 쓰는 타입의 실제 컬럼 예제는 [셀 타입](/datagridview/cell-types) 가이드에 있습니다.
:::

## 문자열 / 선택

| typeRepresentation | 편집기(Tweaker) | displayStyle | 기본 semantics | 설명 |
| --- | --- | --- | --- | --- |
| <code>string</code> | <code>TweakerString</code> | <code>lineEditor</code> | - | 한 줄 텍스트 (기본) |
| <code>multilineString / editor / textBlock</code> | <code>TweakerString</code> | <code>editor</code> (그리드 셀의 <code>multilineString</code>, <code>editor</code> 는 <code>editorInline</code>) | - | 여러 줄 텍스트. 셀에는 한 줄로 표시됨 (<code>textBlock</code> 은 줄바꿈 그대로 표시됨) |
| <code>password</code> | <code>TweakerString</code> | <code>password</code> | - | 비밀번호 |
| <code>customEnumMember</code> | <code>TweakerString</code> | <code>combo</code> | - | 콤보박스 (하나 선택). semantics.possibleValues 필수. 여러 개 선택은 <code>string</code> + possibleValues + allowMultipleValuesFlag ([편집기 종류별 사용법](/tweakers/editors)) |
| <code>customSmallEnumMember</code> | <code>TweakerString</code> | <code>buttonGroup</code> | - | 버튼 그룹 (라디오 버튼처럼 하나만 선택). semantics.possibleValues 필수 |
| <code>stringChoice</code> | <code>TweakerString</code> | <code>toggleGroup</code> (그리드 셀은 <code>lineEditor</code>) | - | 토글 버튼 그룹. 그리드 셀에서는 <code>string</code> 과 같은 한 줄 텍스트가 되므로, 셀에 버튼을 표시하려면 <code>customSmallEnumMember</code> 를 씀 |
| <code>enumString / enumInteger / enumCustom / enumDyn</code> | <code>TweakerEnum</code> | <code>combo</code> | - | <code>registerEnum</code> 으로 등록한 enum 의 콤보. 컬럼에는 이 이름이 아니라 등록한 enum 이름을 넣음 ([enum 등록](/tweakers/custom-type#enum-등록-registerenum)) |
| <code>tag</code> | <code>TweakerString</code> | <code>tag</code> | - | 태그(칩) 표시 |
| <code>icon</code> | <code>TweakerString</code> | <code>icon</code> | - | 값에 적힌 이름의 아이콘을 표시 (예: <code>'plus'</code>) |
| <code>link</code> | <code>TweakerString</code> | <code>link</code> | - | 링크 모양 텍스트 |
| <code>regexp</code> | <code>TweakerString</code> | - | - | 한 줄 텍스트. <code>string</code> 과 같고, 정규식이 올바른지 검사하지 않음 |
| <code>fontSize / side / alignment</code> | <code>TweakerString</code> | <code>combo</code> | 목록 내장 | 정해진 목록 콤보 |
| <code>horizontalAlignment / orientation</code> | <code>TweakerString</code> | <code>buttonGroup</code> | 목록 내장 | 정해진 목록 버튼 그룹 |

## 숫자

| typeRepresentation | 편집기(Tweaker) | displayStyle | 기본 semantics | 설명 |
| --- | --- | --- | --- | --- |
| <code>integer</code> | <code>TweakerNumber</code> | <code>spinBox</code> | <code>stepValue 1, decimals 0</code> | 정수 스핀박스 |
| <code>number / float / double</code> | <code>TweakerNumber</code> | <code>spinBox</code> | - | 실수 스핀박스 |
| <code>numberLite</code> | <code>TweakerNumber</code> | <code>spinBoxLite</code> | - | 위/아래 버튼이 없는 숫자 입력란 |
| <code>int8 / uint8</code> | <code>TweakerNumber</code> | <code>slider</code> | 범위 내장 | 슬라이더 |
| <code>int16 / int32 / int64 / uint / uint16 / uint32 / uint64</code> | <code>TweakerNumber</code> | <code>spinBox</code> | 범위 내장 | 범위가 정해진 정수 |
| <code>boundedNumber</code> | <code>TweakerNumber</code> | <code>slider</code> | <code>0~100, step 1</code> | 슬라이더 |
| <code>percentage</code> | <code>TweakerNumber</code> | <code>slider</code> | <code>0~100, units '%'</code> | 퍼센트 슬라이더 |
| <code>progress</code> | <code>TweakerNumber</code> | <code>progress</code> | <code>0~100, units '%'</code> | 프로그레스 바. 편집하는 동안에만 슬라이더로 바뀜 |
| <code>progressNoAnim</code> | <code>TweakerNumber</code> | <code>progressNoAnim</code> | <code>0~100, units '%'</code> | 애니메이션 없는 프로그레스 바. 편집하는 동안에만 슬라이더로 바뀜 |
| <code>angle</code> | <code>TweakerNumber</code> | <code>spinBox</code> | <code>0~360, units 'deg'</code> | 각도 |
| <code>opacity</code> | <code>TweakerNumber</code> | <code>colorSlider</code> | <code>0~255</code> | 불투명도 슬라이더 (0 이 투명) |
| <code>pagination</code> | <code>TweakerNumber</code> | <code>pagination</code> | - | 페이지 이동 버튼. semantics 에 <code>minValue: 1</code> 과 <code>maxValue</code>(전체 페이지 수)를 넣음 |
| <code>magnitude</code> | <code>TweakerAbstractMagnitude</code> | <code>editors</code> (그리드 셀은 <code>divDotsEditors</code>) | - | 단위가 있는 물리량. <code>semantics.displayOptions</code> 에 <code>unit</code>, <code>supportedUnits</code> 를 넣어야 값이 표시됨 ([TweakerAbstractMagnitude](/tweakers/more-editors#tweakerabstractmagnitude)) |

## 불리언

| typeRepresentation | 편집기(Tweaker) | displayStyle | 기본 semantics | 설명 |
| --- | --- | --- | --- | --- |
| <code>boolean / bool</code> | <code>TweakerBoolean</code> | <code>checkbox</code> | - | 체크박스 |
| <code>independantBoolean</code> | <code>TweakerBoolean</code> | <code>switch</code> | - | 스위치 |
| <code>radio</code> | <code>TweakerBoolean</code> | <code>radio</code> | - | 라디오 |
| <code>visibility</code> | <code>TweakerBoolean</code> | <code>toggleIcon</code> | 눈 아이콘 | 보이기/숨기기 아이콘 토글 |
| <code>lock</code> | <code>TweakerBoolean</code> | <code>toggleIcon</code> | 자물쇠 아이콘 | 잠금 아이콘 토글 |
| <code>customBoolean</code> | <code>TweakerBoolean</code> | <code>toggleIcon</code> | <code>possibleValues: []</code> | 아이콘 토글. possibleValues: [{ value: true, icon: '...' }, { value: false, icon: '...' }] |

## 날짜 / 시간

| typeRepresentation | 편집기(Tweaker) | displayStyle | 기본 semantics | 설명 |
| --- | --- | --- | --- | --- |
| <code>date</code> | <code>TweakerDate</code> | <code>date</code> | - | 날짜 (값: Date) |
| <code>datetime</code> | <code>TweakerDate</code> | <code>date + timePickerFlag</code> | - | 날짜 + 시간 |
| <code>time</code> | <code>TweakerDate</code> | <code>time</code> | <code>timePickerPrecision 'sec'</code> | 시간 |
| <code>dateRange</code> | <code>TweakerDuration</code> | <code>datePickers</code> (그리드 셀은 <code>inlineDatePickers</code>) | - | 기간(시작~끝). 값: <code>{ from, to }</code> 밀리초 숫자 (Date 아님, [TweakerDuration](/tweakers/more-editors#tweakerduration)) |
| <code>duration</code> | <code>TweakerDuration</code> | <code>editors</code> (그리드 셀은 <code>divDotsEditors</code>) | - | 기간 길이. 값: 초 단위 숫자 ([TweakerDuration](/tweakers/more-editors#tweakerduration)) |

## 링크 / 사용자 / 기타

| typeRepresentation | 편집기(Tweaker) | displayStyle | 기본 semantics | 설명 |
| --- | --- | --- | --- | --- |
| <code>url / urlBlock</code> | <code>TweakerURLObject</code> | <code>clickableLabel / clickableLabelBlock</code> | - | 클릭 가능한 링크. 값은 <code>{ label, url }</code> 또는 <code>{ label, func }</code> 객체 (문자열이면 빈 셀, [모든 행에 링크](/datagridview/cell-types#모든-행에-링크)). 객체 배열이면 링크 여러 개 ([한 셀에 링크 여러 개](/datagridview/cell-types#한-셀에-링크-여러-개)) |
| <code>urlAsCard</code> <Badge type="warning" text="2026" /> | <code>TweakerURLObject</code> | <code>card</code> (그리드 셀은 <code>inlinedCard</code>) | - | 링크를 카드 모양으로 표시. 그리드 셀에서는 한 줄 링크로 표시됨. OOTB 에서 쓰지 않음 |
| <code>user / detailedUser</code> | <code>TweakerURLObject</code> | <code>user / detailedUser</code> | - | 사용자 표시. 값은 <code>{ label, url, icon }</code> 객체이고 <code>icon</code>(사진 주소)이 없으면 이름의 첫 글자를 표시함. <code>detailedUser</code> 는 이름 아래에 <code>subLabel</code> 을 함께 표시하는 두 줄 모양이라 컬럼에 <code>autoRowHeightFlag: true</code> 를 넣어야 잘리지 않고, 편집할 수 없음 (편집을 시작하면 셀이 비어 보임) |
| <code>detailedInfo / card</code> | <code>TweakerURLObject</code> (2026 의 <code>card</code> 는 <code>TweakerCard</code>) | <code>detailedInfo / card</code> (그리드 셀의 <code>card</code> 는 <code>inlinedCard</code>) | - | 상세 정보 / 카드. <code>detailedInfo</code> 는 <code>detailedUser</code> 와 같고 이미지만 네모 모양. <code>card</code> 의 값은 2025 에서 <code>{ label, url }</code>, 2026 에서 <code>{ titleText, subtitle, description }</code> 이고, 다른 버전의 형태로 넣으면 셀이 비어 보임 |
| <code>color / colorAlpha</code> | <code>TweakerColor</code> | <code>colorpicker</code> | - | 색상 선택. 값은 앞에 <code>#</code> 없는 16진수 문자열 (<code>'368ec4'</code>. <code>#</code> 을 붙여 넣어도 제거됨) |
| <code>image</code> | <code>TweakerImage</code> | <code>simple</code> | - | 이미지 (편집 없음). 값은 이미지 경로 ([TweakerImage](/tweakers/more-editors#tweakerimage)) |
| <code>file / blob</code> | <code>TweakerFile / TweakerBlob</code> | <code>filePicker / label</code> | - | 파일 선택. 값은 <code>File</code> 객체 / data URL 문자열 ([TweakerFile](/tweakers/more-editors#tweakerfile), [TweakerBlob](/tweakers/more-editors#tweakerblob)) |
| <code>function / functionIcon</code> | <code>TweakerFunction</code> | <code>button / buttonIcon</code> | - | 버튼 / 아이콘 버튼 (툴바에서 주로 사용). 그리드 셀에서는 값이 있는 행에만 버튼이 그려짐. 아이콘은 <code>semantics.icon: { iconName, fontIconFamily }</code> (문자열만 주면 Font Awesome 이름으로 찾음) |
| <code>functionMenu / functionMenuIcon / functionMenuIconCount / chevronMenuIcon / threeDotsMenu</code> | <code>TweakerFunction</code> | <code>menu / menuIcon / menuIconWithCount / chevronMenuIcon / threeDotsMenu</code> | - | 메뉴 버튼. 값은 <code>{ menu: [...] }</code> ([메뉴형 버튼](/tweakers/generated-toolbar#메뉴형-버튼)) |
| <code>array / typedarray</code> | <code>TweakerArray</code> | <code>std</code> (그리드 셀은 <code>inline</code>) | - | 배열 ([TweakerArray](/tweakers/more-editors#tweakerarray)) |
| <code>vector2 / vector3 / vector4</code> | <code>TweakerVector</code> | <code>spinBoxes</code> | - | 숫자 배열. 축마다 스핀박스 하나 ([TweakerVector](/tweakers/more-editors#tweakervector)) |
| <code>object / uwaObject / typedObject</code> | <code>TweakerObject / TweakerUWAObject / TweakerWUXAbstract</code> | <code>std</code> (그리드 셀의 <code>object</code> 는 <code>inline</code>) | - | 객체의 속성 목록 ([TweakerObject](/tweakers/more-editors#tweakerobject)) |
| <code>variant / parameterEditor / layout / parentTreeNodeModel</code> | <code>TweakerVariant / TweakerParameter / TweakerLayout / TweakerParentTreeNodeModel</code> | - | - | 값의 타입을 사용자가 고르는 편집기 / 숫자 입력란 / 툴바의 보기 전환 버튼 / 부모의 자식 행을 나열한 아이콘 ([그 밖의 편집기](/tweakers/more-editors)) |
