# 기본 그리드 <Badge type="tip" text="서버 확인" />

컬럼 3개와 데이터 5행으로 그리드를 띄우는 최소 구성입니다.

샘플: [01_basic.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/01_basic.html)

## 1. 화면 준비

```html
<link rel="stylesheet" type="text/css" href="../Core/wux.css" />
<script type="text/javascript" src="../AmdLoader/AmdLoader.js"></script>

<div id="grid" style="position: relative; height: 400px"></div>
```

| 파일 | 역할 |
| --- | --- |
| `../Core/wux.css` | WebUX 공통 스타일 (그리드, 컨트롤 모양) |
| `../AmdLoader/AmdLoader.js` | `require()` 로더. `DS/모듈/파일` 을 `webapps/모듈` 폴더에서 찾습니다 |

::: warning 그리드를 넣을 요소에 높이를 꼭 주세요
그리드 높이 기본값은 `'inherit'` 이라 부모 요소 높이를 그대로 씁니다. 부모에 높이가 없으면 그리드가 보이지 않습니다. 행 수만큼 높이를 맞추려면 그리드 옵션 `maxVisibleRowCount` 를 씁니다.

높이가 기본값이면 그리드는 `position: absolute` (위, 왼쪽, 아래 0, 너비 100%) 로 배치됩니다. 그래서 그리드를 넣을 요소에 `position: relative` 도 줘야 그리드가 그 요소 안에 배치됩니다. 없으면 `position` 이 지정된 가장 가까운 상위 요소(없으면 페이지 전체)를 덮습니다.
:::

## 2. 데이터 준비

TreeDocument(그리드의 데이터 전체)에 TreeNodeModel(행 하나)을 넣습니다.

<<< @/../DataGridViewSample/01_basic.html#data{js}

- `label` : 트리 컬럼(`dataIndex: 'tree'`)에 표시되는 값
- `grid` : 나머지 컬럼 값. 키 이름이 컬럼의 `dataIndex` 와 연결됩니다.
- `prepareUpdate()` 와 `pushUpdate()` 사이에서 여러 행을 넣으면 화면을 한 번만 다시 그립니다.

## 3. 그리드 생성

<<< @/../DataGridViewSample/01_basic.html#grid{js}

- `text` : 컬럼 헤더에 표시할 텍스트
- `dataIndex` : 값을 가져올 키. `'tree'` 는 행의 `label` 을 보여주는 특별한 컬럼입니다.
- `inject(요소)` : 그리드를 화면 요소 안에 붙입니다.

## 다음 단계

- 셀을 콤보, 체크박스, 날짜 등으로 바꾸기 → [셀 타입](/datagridview/cell-types)
- 셀 편집하기 → [편집](/datagridview/editing)
- 하위 행이 있는 트리로 만들기 → [트리 구조](/datagridview/tree)
- 행마다 값, 콤보 목록, 모양을 다르게 하기 → [컬럼 함수](/datagridview/cell-functions)
- 우클릭 메뉴 추가하기, 선택된 행 확인하기 → [우클릭 메뉴와 선택](/datagridview/context-menu)
- 모든 옵션 보기 → [그리드 옵션](/datagridview/api/grid-options)
