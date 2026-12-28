---
title: 컬럼 옵션
---

# 컬럼 옵션 <Badge type="info" text="원본 분석" />

`columns: [ { ... } ]` 배열의 각 컬럼 객체에 넣는 키입니다. "기본값" 열은 그 키를 넣지 않았을 때 그리드가 쓰는 값입니다.

그리드 옵션 `defaultColumnDef` 로 모든 컬럼 공통 기본값을 줄 수 있습니다. 빠진 키만 원래 기본값으로 채워지므로 일부 키만 넣어도 됩니다.

```js
new DataGridView({
  treeDocument: treeDocument,
  defaultColumnDef: { width: 120, editableFlag: true },
  columns: [
    { text: '품번', dataIndex: 'tree', editableFlag: false, pinned: 'left' },
    { text: '품명', dataIndex: 'title', width: 200 }
  ]
});
```

## 기본

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>text</code> | <code>string</code> | - | 문자열 | 헤더 텍스트 |
| <code>dataIndex</code> | <code>string</code> | - | 'tree' &#124; grid 안의 키 | 값을 읽을 키. 'tree' 를 넣으면 행의 label 과 트리 펼침 버튼을 보여 주는 컬럼이 됨. 행 그룹핑의 그룹 행 제목과 접기/펼치기 버튼도 이 컬럼에 그려지므로, [행 그룹핑](/datagridview/row-grouping)을 쓰려면 보이는 tree 컬럼이 하나 필요 |
| <code>typeRepresentation</code> | <code>string</code> | <code>'string'</code> | [typeRepresentation](/datagridview/api/type-representation) 목록 | 셀 모양/편집기 종류 |
| <code>semantics</code> | <code>object</code> | - | [semantics](/tweakers/api/semantics) 목록 | 편집기 세부 옵션 (콤보 목록, 최소/최대값 등) |
| <code>description</code> | <code>string</code> | <code>''</code> | 문자열 | 헤더 설명(툴팁) |
| <code>icon</code> | <code>string&#124;object</code> | - | '아이콘명' &#124; { iconName, fontIconFamily } | 헤더 아이콘 |
| <code>customHeader</code> | <code>object</code> | - | <code>{ buildContent, updateContent, ... }</code> | 헤더 셀을 직접 만든 DOM 으로 그림 ([헤더를 직접 그리기](/datagridview/header#헤더를-직접-그리기-customheader)) |

## 컬럼 그룹 (2단 헤더)

예제는 [헤더를 2단으로 묶기](/datagridview/header#헤더를-2단으로-묶기-컬럼-그룹) 에 있습니다.

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>children</code> | <code>array</code> | - | 컬럼 배열 | 컬럼 그룹. { text: '그룹명', dataIndex: '그룹키', children: [컬럼, 컬럼] } 형태로 헤더를 2단으로 묶음. children 안에 다시 children 을 넣으면 3단 이상이 됨 |
| <code>expandedFlag</code> | <code>boolean</code> | - | <code>true &#124; false</code> | 그룹에 넣음. 처음에 펼쳐 둘지. 그룹 헤더의 펼침 버튼은 하위 컬럼의 columnGroupShow 가 서로 다를 때만 생김 (모두 'open' 인데 false 로 두면 그룹 헤더까지 보이지 않음) |
| <code>columnGroupShow</code> | <code>string</code> | - | <code>'open' &#124; 'closed'</code> | 그룹의 하위 컬럼에 넣음. 'open' = 그룹을 펼쳤을 때만 보임, 'closed' = 접었을 때만 보임. 넣지 않으면 항상 보임 |
| <code>splittableFlag</code> | <code>boolean</code> | - | <code>true &#124; false</code> | 그룹에 넣음. false 면 헤더를 끌어 컬럼 순서를 바꿀 때 그룹 밖의 컬럼이 그룹 사이로 끼어들거나 하위 컬럼이 그룹 밖으로 나갈 수 없음 |

## 크기 / 위치

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>width</code> | <code>number&#124;string</code> | <code>'auto'</code> | 숫자(px) &#124; 'auto' | 컬럼 너비 |
| <code>minWidth</code> | <code>number</code> | <code>40</code> | 숫자 | 컬럼 최소 너비 (px) |
| <code>autoSizePadding</code> | <code>number</code> | <code>0</code> | 숫자 | 내용에 맞춰 너비를 계산할 때 더할 여백 (px) |
| <code>pinned</code> | <code>string</code> | <code>'unpinned'</code> | <code>'left' &#124; 'right' &#124; 'unpinned'</code> | 좌/우 고정 |
| <code>alignment</code> | <code>string</code> | - | <code>'near' &#124; 'center' &#124; 'far'</code> | 셀 정렬 (왼쪽 / 가운데 / 오른쪽) |
| <code>autoRowHeightFlag</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 셀에 그려진 내용 높이에 맞춰 행 높이를 자동 조절. 셀이 텍스트를 한 줄로 그리면 커지지 않음 (<code>multilineString</code> 도 그리드에서는 한 줄). 긴 문자열은 CSS 나 <code>useWrappedView</code>(2026) 로 여러 줄로 그려야 함 ([행 높이 예제 6](/datagridview/row-height#예제-6-긴-텍스트에-맞춰-자동으로-늘리기)) |
| <code>wrappableFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 줄바꿈 허용. 켜고 끄기는 <code>layout.setColumnWrap(컬럼, 'wrap' &#124; 'no-wrap')</code>, 상태는 <code>getColumnWrap</code> ([행 높이](/datagridview/row-height)). 이름이 비슷한 <code>allowWrapFlag</code> 는 넣어도 효과가 없음 |
| <code>useWrappedView</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 셀 텍스트를 줄바꿈해서 그림. <code>setColumnWrap</code> 을 호출하면 이 값이 바뀌고, 처음부터 true 로 줄 수도 있음. 행을 키우려면 <code>autoRowHeightFlag</code> 도 같이 줘야 함 (없으면 아래 행과 겹침) |

## 표시 여부와 기능 켜고 끄기

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>visibleFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 컬럼 표시 여부 |
| <code>alwaysVisibleFlag</code> | <code>boolean</code> | - (2026: <code>false</code>) | <code>true &#124; false</code> | 숨길 수 없는 컬럼. true 면 `visibleFlag: false` 나 `setColumnVisibleFlag(…, false)` 로도 숨겨지지 않음. `visibleFlag: false` 와 같이 쓰면 컬럼은 보이고 `getColumnVisibleFlag` 는 false, `getColumnVisibleState` 는 true |
| <code>showTextFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 헤더 텍스트 표시 (icon 이 있을 때 false 면 헤더에 아이콘만 표시) |
| <code>resizableFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 헤더 경계를 끌어 너비 조절 가능 여부 |
| <code>sortableFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 정렬 가능 |
| <code>groupableFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 행 그룹핑 기준으로 사용 가능. false 인 컬럼은 groupRows 에 전달해도 오류 없이 빠지고, 그룹 영역에 끌어 놓아도 받지 않음 ([행 그룹핑](/datagridview/row-grouping)) |
| <code>selectableFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 컬럼 전체를 선택할 수 있는지 (그리드 옵션 <code>columnSelection</code> 을 쓸 때). false 면 컬럼 헤더에 선택 체크박스가 나오지 않음. 셀은 그대로 선택되므로, 셀 선택을 막으려면 컬럼 함수 <code>getCellSelectableState</code> 를 사용 |
| <code>printableFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 인쇄할 때 포함할지 (CSV 내보내기에는 적용되지 않음) |
| <code>findableFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 찾기(<code>setFindStr</code>) 대상에 넣을지 |
| <code>massUpdateAllowedFlag</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 일괄 수정 다이얼로그(<code>showModelMassUpdateDialog</code>)에 이 컬럼을 넣을지 |
| <code>className</code> | <code>string</code> | <code>''</code> | CSS 클래스명 | 이 컬럼의 데이터 셀에 붙일 CSS 클래스. 헤더 셀에는 붙지 않음. 컬럼 함수 `getCellClassName` 을 넣으면 쓰이지 않음 ([헤더 셀에 CSS 클래스 주기](/datagridview/header#헤더-셀에-css-클래스-주기)) |
| <code>allowUnsafeHTMLContent</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 셀 값을 HTML 로 그림. 사용자가 입력한 값에는 스크립트가 들어 있을 수 있으므로 HTML 에 넣기 전에 이스케이프함 (예: [링크를 줄마다 하나씩](/datagridview/cell-types#줄마다-하나씩-html-로-그리기)) |
| <code>hyperlinkTarget</code> | <code>string</code> | - | '_blank' 등 | url 타입 링크 열기 대상. 생략하면 2025 는 매번 새 창('_blank'), 2026 은 처음 연 새 창 하나를 계속 씀 (매번 새 창은 '_blank' 명시). 단일 링크에서는 링크 값의 <code>target</code> 이 우선하지만 2025 의 링크 배열에서는 무시됨 |

## 편집

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>editableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 편집 가능 여부. 컬럼 함수 getCellEditableState 를 넣으면 그 반환값이 우선 |
| <code>editionPolicy</code> | <code>string</code> | <code>'EditionOnDoubleClick'</code> | <code>'EditionOnDoubleClick' &#124; 'EditionOnClick' &#124; 'DelayedEditionOnClick' &#124; 'EditionOnOver' &#124; 'EditionInPlace'</code> | 편집 시작 방식 ([편집](/datagridview/editing)) |
| <code>disabled</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 셀 컨트롤에 비활성 표시를 전달. 날짜 편집기만 막히고 문자열·숫자·콤보·체크박스는 그대로 편집되므로, 편집을 막으려면 editableFlag: false 를 사용 |
| <code>allowResetToUndefinedByUIFlag</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 편집할 때 값을 비울 수 있게 함(값은 <code>undefined</code>). 문자열 편집기에는 지우기(×) 버튼이 생기고, 숫자 편집기는 입력란을 비우면 됨. false 면 숫자는 비워도 이전 값으로 돌아감 |
| <code>liveUpdateFlag</code> | <code>boolean</code> | - | <code>true &#124; false</code> | true 면 편집을 끝내기 전에도 입력할 때마다 행 데이터에 반영. Esc 로 취소하면 이전 값으로 돌아감 |

## 정렬

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>compareFunction</code> | <code>function</code> | 기본 비교 | function (값A, 값B, 행A, 행B, dataIndex) → 음수&#124;0&#124;양수 | 정렬할 때 두 값을 비교하는 방법을 직접 정함. 내림차순은 그리드가 결과에 -1 을 곱해 처리함 |
