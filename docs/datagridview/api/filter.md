---
title: 필터 (filterId)
---

# 필터 (filterId) <Badge type="info" text="원본 분석" />

필터는 그리드 옵션이 아니라 **TreeDocument** 에 지정합니다. 지정한 컬럼만 헤더 우클릭 메뉴에 "열 필터링" 이 나오고, 필터를 걸기 전에는 헤더에 필터 아이콘이 보이지 않습니다.

```js
treeDocument.setFilterModel({
  label: { filterId: 'stringRegexp' },
  status: { filterId: 'set' },
  qty: { filterId: 'number' }
});
```

::: warning
트리 컬럼(`dataIndex: 'tree'`)의 키는 `tree` 가 아니라 `label` 입니다.
:::

| filterId | 필터 화면 | 어울리는 컬럼 | 설명 |
| --- | --- | --- | --- |
| <code>stringRegexp</code> | 문자열 조건 (정규식) | 품번, 이름 | 입력한 문자열을 정규식으로 해석 (<code>*</code> 는 와일드카드가 아님. 아무 문자열이나 뜻하는 표현은 <code>.*</code>). ENOVIA 앱에서 가장 많이 사용 |
| <code>set</code> | 값 목록 체크박스 | 상태, 담당자처럼 값의 종류가 정해진 컬럼 | 데이터에 있는 값 목록이 자동으로 표시됨. ENOVIA 앱에서 <code>stringRegexp</code> 만큼 많이 사용 |
| <code>string</code> | 값 목록 체크박스 + 문자열 조건 | 설명, 비고 | 값 목록과 문자열 조건(포함, 같음, 시작 등)을 함께 제공. 조건에 입력한 문자열을 그대로 검색 |
| <code>number</code> | 값 목록 체크박스 + 숫자 조건 | 수량 | 값 목록과 숫자 조건(범위, 같음, 크거나 같음 등)을 함께 제공 |
| <code>numberWithCondition</code> | 숫자 조건만 | 진행률, 수치 | 값 목록 없이 숫자 조건만 제공 (조건 종류는 number 와 같음). ENOVIA 앱에서는 드물게 사용 |
| <code>date</code> | 값 목록 체크박스 + 날짜 조건 | 날짜 | 값 목록과 날짜 조건(사이, 이전, 이후 등)을 함께 제공 |
| <code>dateWithCondition</code> | 날짜 조건만 | 날짜 | 값 목록 없이 날짜 조건만 제공 (조건 종류는 date 와 같음). ENOVIA 앱에서는 드물게 사용 |
| <code>(사용자 정의)</code> | - | - | 직접 만든 필터. 행을 거르는 클래스는 <code>treeDocument.getFilterManager().registerFilter(이름, 클래스)</code>, 헤더에서 열리는 필터 화면은 <code>grid.getFilterViewManager().registerFilterView(이름, 클래스)</code> 로 등록하고, 그 이름을 filterId 로 지정 |
