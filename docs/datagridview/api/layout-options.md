---
title: layoutOptions
---

# layoutOptions <Badge type="info" text="원본 분석" />

레이아웃(DataGridViewLayout) 객체를 만들 때 전달하는 옵션입니다. `new DataGridView({ layoutOptions: { ... } })` 처럼 설정 객체 **안의 하위 객체**로 넣습니다.

그리드를 만들 때만 넣을 수 있고(readOnly), 만든 뒤에는 `grid.layout.옵션 = 값` 으로 바꿉니다.

```js
const grid = new DataGridView({
  treeDocument: treeDocument,
  columns: columns,
  layoutOptions: { cellHeight: 32, rowsHeader: false }
});
grid.layout.rowSpacing = 4;
```

`grid.layout` 에서 호출하는 함수(컬럼 숨기기, 너비 바꾸기 등)는 [레이아웃 메서드](/datagridview/api/layout-methods) 에 있습니다.

## 행 높이

예제는 [행 높이](/datagridview/row-height) 가이드에 있습니다.

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>cellHeight</code> | <code>integer</code> | <code>26</code> | 26 이상 | 행 기본 높이(px) |
| <code>rowMaxHeight</code> | <code>integer</code> | <code>undefined</code> | 26 이상 | 행 최대 높이(px). 내용에 맞춘 자동 높이와 `getRowHeightFunction` 이 반환한 높이에 모두 적용됨 |
| <code>layoutDensity</code> | <code>string</code> | <code>'compact'</code> | <code>'compact' &#124; 'comfortable'</code> | 행 밀도. compact 는 행 기본 높이 26px, comfortable 은 40px |
| <code>rowSpacing</code> | <code>integer</code> | <code>0</code> | 숫자 | 행과 행 사이 간격(px) |
| <code>getRowHeightFunction</code> | <code>function</code> | <code>null</code> | function (rowID) → 높이 | 행마다 다른 높이를 반환하는 함수. undefined 를 반환한 행은 기본 높이 |

## 헤더 (컬럼 헤더, 행 헤더)

예제는 [헤더](/datagridview/header) 가이드에 있습니다.

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>columnHeaderHeight</code> | <code>integer</code> | <code>27</code> | 27 이상 | 컬럼 헤더 행 높이(px). 27 보다 작게 주면 27 로 되돌림. 2단 헤더면 행마다 이 높이 |
| <code>columnsHeader</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 컬럼 헤더 행 표시. false 면 헤더 행 전체를 숨김 |
| <code>rowsHeader</code> | <code>boolean</code> | <code>true</code> | <code>true &#124; false</code> | 행 헤더(번호, 체크박스 영역) 표시 |

## 컬럼 너비

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>cellWidth</code> | <code>integer</code> | <code>100</code> | 숫자 | 너비가 `'auto'`(기본값)인 컬럼의 최소 너비(px). `'auto'` 컬럼은 남은 너비를 똑같이 나눠 갖지만 이 값보다 좁아지지는 않음 |
| <code>useLastColumnWidthAutoFlag</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 마지막 컬럼이 남은 너비를 채움 |

## 그 밖

| 키 | 타입 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>addCellCoordinates</code> | <code>boolean</code> | <code>false</code> | <code>true &#124; false</code> | 셀 요소에 `row-id`, `column-id` 속성을 추가 (화면 자동 테스트용) |
| <code>preferencesToApply</code> | <code>string (readOnly)</code> | <code>undefined</code> | JSON 문자열 | 만들 때 한 번 적용할 화면 상태. `grid.layout.exportPreferencesInJson()` 결과와 같은 형식. 그리드 `identifier` 가 있어야 적용되고, 없으면 무시됨 ([사용자 뷰와 화면 상태 저장](/datagridview/custom-views#옵션)) |
