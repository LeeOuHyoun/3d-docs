# 정렬과 필터 <Badge type="tip" text="서버 확인" />

샘플: [04_sortFilter.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/04_sortFilter.html)

## 화면 조작

| 조작 | 동작 |
| --- | --- |
| 헤더 클릭 | 정렬 (오름차순 → 내림차순 → 원래 순서) |
| <kbd>Ctrl</kbd> + 헤더 클릭 | 다중 정렬 |
| 헤더 우클릭 → "열 필터링" | 컬럼 필터. 필터를 걸면 헤더에 필터 아이콘이 생기고, 그 아이콘을 눌러 다시 열 수 있음 |

## 처음 열 때 정렬

그리드 옵션 `sortModel` 에 정렬 조건을 넣습니다. 배열 순서가 정렬 우선순위입니다.

<<< @/../DataGridViewSample/04_sortFilter.html#sortModel{js}

`sortOptions.maxSortedColumnsCount` 는 동시에 정렬할 수 있는 최대 컬럼 수입니다.

## 실행 중 정렬 바꾸기

`sortModel` 은 속성이라 값을 넣으면 바로 다시 정렬됩니다. 빈 배열을 넣으면 정렬이 해제됩니다.

<<< @/../DataGridViewSample/04_sortFilter.html#runtimeSort{js}

::: warning 정렬은 행 순서 자체를 바꿉니다
정렬은 화면 표시만이 아니라 TreeDocument 의 행 순서(`getRoots()`, 하위 행 포함)를 바꿉니다. 사용자가 헤더를 세 번 눌러 정렬을 해제하면 정렬 전 순서로 돌아가지만, 코드에서 `grid.sortModel = []` 로 해제하면 **정렬된 순서가 그대로 남습니다.** 원래 순서가 필요하면 데이터를 다시 넣거나, 순서를 뜻하는 값(순번 등)으로 다시 정렬합니다. 정렬된 상태에서 행을 끌어 옮기면 정렬이 해제되고 옮긴 뒤의 순서가 남습니다 ([그리드 끌어 놓기](/datagridview/drag-and-drop#정렬-그룹핑-필터와-같이-쓸-때)).
:::

## 사용자 정의 정렬

문자 순서가 아니라 업무 순서로 정렬할 때 컬럼에 `compareFunction` 을 넣습니다.

<<< @/../DataGridViewSample/04_sortFilter.html#priorityOrder{js}

<<< @/../DataGridViewSample/04_sortFilter.html#compare{js}

- 인자: `(값A, 값B, 행A, 행B, dataIndex)`
- 음수 = A 가 앞, 양수 = B 가 앞, 0 = 같음
- 내림차순일 때는 그리드가 결과에 -1 을 곱해 줍니다.

정렬에 쓸 값이 표시값과 다르면 `getCellValueForSort(nodeModel, dataIndex)` 를 씁니다 ([컬럼 함수](/datagridview/api/column-functions)).

## 정렬 금지

<<< @/../DataGridViewSample/04_sortFilter.html#noSort{js}

## 필터

필터는 그리드 옵션이 아니라 **TreeDocument** 에 지정합니다. 지정한 컬럼만 헤더 우클릭 메뉴에 "열 필터링" 이 나오고, 필터를 걸기 전에는 헤더에 필터 아이콘이 보이지 않습니다.

<<< @/../DataGridViewSample/04_sortFilter.html#filter{js}

::: warning
- 키는 컬럼의 `dataIndex` 입니다. 단, 트리 컬럼(`dataIndex: 'tree'`)은 `label` 로 지정합니다.
- 데이터를 넣는 `prepareUpdate()` ~ `pushUpdate()` 사이에서 지정해도 되고, 그리드를 만든 뒤에 지정해도 됩니다.
:::

| filterId | 필터 화면 |
| --- | --- |
| `string` | 값 목록 체크박스와 문자열 조건(포함, 같음, 다음으로 시작 등). 조건에 입력한 문자열을 그대로 찾음 |
| `stringRegexp` | 문자열 조건만. 입력한 문자열을 정규식으로 해석함 (`*` 는 와일드카드가 아님. 아무 문자열이나 뜻하는 표현은 `.*`). ENOVIA 앱에서 가장 많이 사용 |
| `set` | 값 목록 체크박스만. 콤보처럼 값의 종류가 정해진 컬럼에 적합 |
| `number` | 값 목록 체크박스와 숫자 조건(범위, 같음, 크거나 같음 등) |
| `numberWithCondition` | 숫자 조건만. 조건의 종류는 `number` 와 같음 |
| `date` | 값 목록 체크박스와 날짜 조건(사이, 이전, 이후 등) |
| `dateWithCondition` | 날짜 조건만. 조건의 종류는 `date` 와 같음 |

전체 목록은 [필터 (filterId)](/datagridview/api/filter) 에 있습니다.
