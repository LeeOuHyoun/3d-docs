---
title: 컬럼 함수
---

# 컬럼 함수 <Badge type="info" text="원본 분석" />

컬럼 옵션에 고정값 대신 함수를 넣으면 셀마다 다르게 정할 수 있습니다. 함수가 받는 `cellInfos` 에는 셀의 위치(`rowID`, `columnID`, `cellID`), 행 데이터(`nodeModel`), 셀 값(`cellModel`)이 들어 있습니다. 표에 "this=그리드" 라고 적은 함수에서는 `this` 가 그리드이고, 나머지 함수에서는 그리드 변수를 직접 참조합니다.

예제와 함께 보려면 [컬럼 함수 가이드](/datagridview/cell-functions) 를 먼저 읽으세요. 샘플: [07_columnFunctions.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/07_columnFunctions.html)

```js
columns: [
  {
    text: '수량', dataIndex: 'qty',
    getCellEditableState: function (cellInfos) {
      return cellInfos.nodeModel.options.grid.status !== '승인';
    }
  },
  {
    text: '금액', dataIndex: 'amount',
    getCellValue: function (cellInfos) {
      const g = cellInfos.nodeModel.options.grid;
      return g.qty * g.price;
    }
  }
]
```

"사용" 열은 enovia2025 webapps 에서 DataGridView 를 쓰는 앱 파일 119개 가운데 그 이름이 나오는 파일 수입니다. 많이 쓰이는 함수부터 익히면 됩니다.

## 값 (표시 / 저장 / 정렬)

| 키 | 사용 | 호출 형태 (this) | 반환값 | 예 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>getCellValue</code> | 47 | fn(cellInfos)  this=그리드 | 표시할 값 | <code>const g = cellInfos.nodeModel.options.grid; return g.qty * g.price;</code> | grid[dataIndex] 대신 계산한 값을 표시. 화면, 찾기, 내보내기에 모두 쓰임 |
| <code>setCellValue</code> | 25 | fn(cellInfos, newValue)  this=그리드 | - | <code>cellInfos.nodeModel.updateOptions({ grid: { qty: newValue } });</code> | 편집 결과 저장 방법을 직접 지정. cellInfos.cellModel = 바뀌기 전 값 |
| <code>hasCellValue</code> | 19 | fn(cellInfos)  this=그리드 | boolean | <code>return cellInfos.nodeModel.options.grid.type === 'PART';</code> | false 를 반환하면 화면에서 셀을 비워 둠. 이때 getCellValue 는 호출되지 않음. 2025 에서는 CSV 에 행 데이터의 값이 그대로 나감 |
| <code>getCellValueForSort</code> | 7 | fn(nodeModel, dataIndex)  this=그리드 | 정렬용 값 | <code>const g = nodeModel.options.grid; return g.qty * g.price;</code> | 정렬할 때 비교할 값을 따로 정함. getCellValue 로 계산해 보여주는 컬럼은 이 함수가 있어야 정렬할 값이 생김. ※ 인자가 cellInfos 가 아님 |
| <code>getCellValueForExport</code> | 15 | fn(cellInfos)  this=그리드 | 내보낼 값 | <code>const node = cellInfos.nodeModel; if (node) return node.options.grid.owners.join(';');</code> | <code>grid.getAsCSV()</code> 로 내보낼 때 쓸 값. 컬럼 헤더에도 호출되며, 그때 문자열을 반환하지 않으면 컬럼의 text 가 나감 |
| <code>getCellValueForCopy</code> | 4 | fn(cellInfos)  this=그리드 | 복사할 값 | - | 셀을 복사(Ctrl+C)할 때 클립보드에 넣을 값 |
| <code>processCellValueFromPaste</code> | 3 | fn(cellInfos, text)  this=그리드 | 셀에 넣을 값 | <code>return Number(text);</code> | 붙여넣기(Ctrl+V)한 문자열 text 를 셀 값으로 바꿈. 반환한 값이 편집 가능한 셀에 들어감. 이 함수가 없으면 숫자 셀에도 문자열이 그대로 들어감 |
| <code>compareFunction</code> | 24 | fn(a, b, 행A, 행B, dataIndex) | 음수 &#124; 0 &#124; 양수 | <code>const order = { '작업중': 1, '검토중': 2, '승인': 3 }; return order[a] - order[b];</code> | 정렬할 때 두 값 a, b 를 비교하는 방법을 직접 정함. 오름차순 기준으로만 작성함(내림차순은 그리드가 결과에 -1 을 곱해 처리함) |

## 셀 타입 / 편집

| 키 | 사용 | 호출 형태 (this) | 반환값 | 예 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>getCellTypeRepresentation</code> | 39 | fn(cellInfos)  this=그리드 | typeRepresentation 문자열 | <code>const node = cellInfos.nodeModel; return node && node.options.grid.kind === 'N' ? 'integer' : 'string';</code> | 행마다 다른 셀 타입 ([typeRepresentation](/datagridview/api/type-representation) 값) |
| <code>getCellSemantics</code> | 57 | fn(cellInfos)  this=그리드 | semantics 객체 | <code>return { possibleValues: listByType[cellInfos.nodeModel.options.grid.type], allowMultipleValuesFlag: true };</code> | 행마다 다른 콤보 목록, 최소/최대값 등. 지정하면 컬럼 semantics 대신 사용 |
| <code>getCellEditableState</code> | 26 | fn(cellInfos)  this=그리드 | boolean | <code>return cellInfos.nodeModel.options.grid.status !== '승인';</code> | 행마다 편집 가능 여부. 지정하면 editableFlag 대신 이 함수의 반환값을 사용하므로, editableFlag: false 인 컬럼이어도 true 를 반환하면 편집됨 |
| <code>getCellSelectableState</code> | 2 | fn(cellInfos, eventTarget)  this=그리드 | boolean | - | false 면 클릭해도 선택되지 않고 활성 셀(키보드 포커스가 놓인 셀)만 됨 |
| <code>getCellActivableState</code> | 1 | fn(cellInfos)  this=그리드 | boolean | - | false 면 클릭하거나 키보드로 이동해도 활성 셀이 되지 않음. 클릭하면 선택은 됨 |

## 모양

| 키 | 사용 | 호출 형태 (this) | 반환값 | 예 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>getCellClassName</code> | 34 | fn(cellInfos)  this=그리드 | CSS 클래스 문자열 | <code>const node = cellInfos.nodeModel; return node && node.options.grid.progress &lt; 30 ? 'cell-warn' : '';</code> | 조건부 셀 스타일 (CSS 는 페이지에 직접 정의). 헤더 셀(rowID 음수)에서도 호출되어 헤더에 클래스를 줄 때도 씀 ([헤더 셀에 CSS 클래스 주기](/datagridview/header#헤더-셀에-css-클래스-주기)). 넣으면 컬럼 옵션 `className` 은 쓰이지 않음 |
| <code>getCellAttributes</code> | 1 | fn(cellInfos)  this=그리드 | { 속성명: 값 } | <code>return { 'data-status': cellInfos.nodeModel.options.grid.status };</code> | 셀 DOM 에 속성 추가 (CSS 선택자, 테스트용) |
| <code>getCellTooltip</code> | 52 | fn(cellInfos)  ※ this 없음 | 툴팁 객체 | <code>const node = cellInfos.nodeModel; return node ? { shortHelp: '담당: ' + node.options.grid.owner } : grid.getCellDefaultTooltip(cellInfos);</code> | 셀 툴팁. 이 함수가 없으면 그리드 기본 툴팁. ※ 그리드 옵션 <code>getCellTooltip</code> 을 넣으면 그리드 쪽만 호출되고 컬럼 쪽은 무시됨 |
| <code>getCellIcons</code> | 3 | fn(cellInfos)  ※ this 없음 | 아이콘 배열 | <code>return [{ iconName: 'lock', fontIconFamily: 1 }];</code> | 트리 컬럼(<code>dataIndex: 'tree'</code>) 셀의 라벨 앞에 표시할 아이콘. 다른 컬럼에서는 호출되지 않음. 이 함수가 없으면 행의 아이콘(<code>nodeModel.getIcons()</code>)을 표시 |
| <code>getCellKPIColor</code> | 11 | fn(cellInfos)  this=그리드 | 색상 문자열 | <code>const g = cellInfos.nodeModel.options.grid; return g.progress &lt; 30 ? '#ea4f37' : '#57b847';</code> | 셀 왼쪽 가장자리에 세로로 표시할 색 막대(KPI 색). 값을 반환하지 않은 셀에는 표시하지 않음. 그리드 옵션 <code>showNodeKPIColorFlag</code> 와는 관계없음 |
| <code>shouldCellAllowUnsafeHTMLContentAt</code> | 10 | fn(cellInfos)  this=그리드 | boolean | - | 셀 단위로 HTML 렌더링 허용 (allowUnsafeHTMLContent 의 셀 버전) |
| <code>onCellRequest</code> | 41 | fn(cellInfos)  this=그리드 | - | cellInfos.cellView 의 내용을 직접 구성 | 셀 DOM 을 직접 그림. 지정하면 기본 렌더링(defaultOnCellRequest) 대신 호출. 데이터 행의 셀에서만 호출 ([셀 직접 그리기](/datagridview/custom-cell)) |

## 그룹핑 / 찾기

| 키 | 사용 | 호출 형태 (this) | 반환값 | 예 | 설명 |
| --- | --- | --- | --- | --- | --- |
| <code>getCellGroupingKey</code> | 11 | fn(cellInfos, dataIndex)  this=그리드 | 그룹 키 | <code>const d = cellInfos.nodeModel.options.grid.dueDate; return d ? d.getFullYear() + '-' + (d.getMonth() + 1) : '';</code> | 행을 묶을 때 기준으로 쓸 값 (예: 날짜를 월 단위로) ([행 그룹핑](/datagridview/row-grouping#예제-5-날짜를-월-단위로-묶기)) |
| <code>getGroupingNodeOptions</code> | 2 | <code>'sum' &#124; 'avg' &#124; 'min' &#124; 'max' &#124; 'first' &#124; 'last'</code> 또는 fn(values)  this=그리드 | 그룹 행 셀의 값 | <code>return values.length + '건';</code> | 그룹 행의 이 컬럼 셀에 넣을 값 (합계 등). values 는 그룹에 속한 행들의 값 배열(중복 포함). 'sum' 과 'avg' 는 소수점 아래를 버리고 더하며, 값이 빈 행이 하나라도 있으면 NaN. rowGroupingOptions.getGroupingNodeOptions 가 있으면 쓰이지 않음 |
| <code>isCellMatchingFind</code> | 0 | fn(cellInfos, 찾을 문자열) | boolean | - | 찾기(setFindStr)에서 셀이 일치하는지 직접 판단. 대소문자 구분을 끄면 찾을 문자열은 소문자로 옴 ([찾기](/datagridview/find-and-print#찾는-대상)) |
| <code>getCellValueAsStringForFind</code> | 5 | fn(cellInfos)  this=그리드 | string | - | 찾기에 쓸 셀 문자열. 없으면 셀에 보이는 텍스트로 찾음 |
| <code>getFindPositionsInCellString</code> | 0 | fn(text, find, result) | - | <code>const i = text.indexOf(find); if (i >= 0) result.push(i);</code> | 찾은 문자열을 강조할 위치를 직접 지정. 셀 문자열 text 에서 강조할 시작 위치(숫자)를 result 배열에 넣으면, 찾을 문자열 find 의 길이만큼 강조됨 |

## cellInfos 구조 (위 함수들의 인자)

| 키 | 타입 | 설명 |
| --- | --- | --- |
| <code>cellInfos.cellID</code> / <code>rowID</code> / <code>columnID</code> | 숫자 | rowID -1 = 컬럼 헤더 행, columnID -1 = 행 헤더(번호) 셀 |
| <code>cellInfos.nodeModel</code> | <code>TreeNodeModel</code> | 행 데이터. 값은 <code>nodeModel.options.grid.키</code>, <code>nodeModel.options.label</code> 로 읽음 |
| <code>cellInfos.cellModel</code> | 값 | 현재 셀 값. <code>getCellValue</code>, <code>hasCellValue</code>, <code>getCellEditableState</code>, <code>getCellActivableState</code>, <code>getCellGroupingKey</code> 에는 없을 수 있으므로 <code>nodeModel</code> 에서 읽음 |
| <code>cellInfos.cellView</code> | 셀 뷰 | 셀의 화면 요소를 다루는 객체. <code>onCellRequest</code> 와 이벤트 리스너에서 사용 |

::: warning nodeModel 이 없을 수 있습니다
`getCellTypeRepresentation`, `getCellClassName`, `getCellTooltip`, `shouldCellAllowUnsafeHTMLContentAt`, `getCellValueForExport` 는 컬럼 헤더 셀(rowID -1)에도 호출되고, 그때는 `nodeModel` 이 없습니다. 확인 없이 `cellInfos.nodeModel.options` 를 읽으면 오류가 나서 행이 하나도 그려지지 않거나 CSV 가 만들어지지 않습니다. 그래서 위 표의 예도 이 함수들은 `nodeModel` 이 있는지 먼저 확인합니다.

행을 묶은 그리드에서는 그룹 행의 셀에도 컬럼 함수가 호출되고, 그때 `nodeModel.options.grid` 에는 원래 행의 값이 없습니다 ([행 그룹핑](/datagridview/row-grouping#그룹-행의-특징)).
:::
