# 헤더 (높이, 텍스트, 2단 헤더) <Badge type="tip" text="로컬 실행 확인" />

컬럼 헤더(컬럼 이름이 나오는 맨 위 행)와 행 헤더(행 번호와 체크박스가 나오는 왼쪽 영역)에 관한 설정을 한곳에 모았습니다. 헤더 높이, 헤더 숨기기, 헤더 텍스트와 아이콘, 헤더를 2단으로 묶기, 헤더를 직접 그리기를 다룹니다.

샘플: [12_header.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/12_header.html), [17_mergedHeader.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/17_mergedHeader.html) (단독 컬럼과 그룹을 섞은 2단 헤더)

## 헤더의 구역

```
┌──────┬──────────────────────────────┐
│ 모서리 │ 컬럼 헤더 행 (rowID -1)        │  ← layoutOptions.columnsHeader, columnHeaderHeight
├──────┼──────────────────────────────┤
│ 행    │                              │
│ 헤더  │ 데이터 행 (rowID 0, 1, 2 ...)  │
│      │                              │
└──────┴──────────────────────────────┘
   ↑ layoutOptions.rowsHeader (columnID -1)
```

| 구역 | 번호 | 내용 |
| --- | --- | --- |
| 컬럼 헤더 행 | `rowID` -1 (2단이면 위쪽 행이 -2) | 컬럼 이름, 정렬 표시, 필터 아이콘 |
| 행 헤더 | `columnID` -1 | 행 번호, 선택 체크박스 |
| 모서리 | `rowID`, `columnID` 모두 음수 | 전체 선택 체크박스 |

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 키 | 넣는 자리 |
| --- | --- | --- |
| 헤더 높이 바꾸기 | <code>columnHeaderHeight</code> | `layoutOptions` |
| 컬럼 헤더 숨기기 | <code>columnsHeader: false</code> | `layoutOptions` |
| 행 헤더(행 번호, 체크박스) 숨기기 | <code>rowsHeader: false</code> | `layoutOptions` |
| 행 번호만 숨기기 | <code>showRowIndexFlag: false</code> | 그리드 옵션 |
| 행 헤더 배경 없애기 | <code>showRowHeaderBackgroundFlag: false</code> | 그리드 옵션 |
| 헤더 텍스트 | <code>text</code> | 컬럼 옵션 |
| 헤더 아이콘, 아이콘만 보이기 | <code>icon</code>, <code>showTextFlag: false</code> | 컬럼 옵션 |
| 헤더 툴팁 | <code>description</code> | 컬럼 옵션 |
| 헤더 셀에 CSS 클래스 주기 | <code>getCellClassName</code> (`rowID` 가 음수일 때) | 컬럼 함수 ([헤더 셀에 CSS 클래스 주기](#헤더-셀에-css-클래스-주기)) |
| 헤더를 2단으로 묶기 | <code>children</code> | 컬럼 옵션 |
| 묶은 컬럼을 접고 펼치기 | <code>expandedFlag</code>, <code>columnGroupShow</code> | 컬럼 옵션 |
| 헤더를 직접 그리기 | <code>customHeader</code> | 컬럼 옵션 |
| 만든 뒤에 헤더 텍스트 바꾸기 | <code>grid.layout.setColumnOrGroupProperties(...)</code> | [레이아웃 메서드](/datagridview/api/layout-methods) |
| 헤더 체크박스 (전체 선택) | <code>rowSelection</code>, <code>showSelectionCheckBoxesFlag</code> | 그리드 옵션 |
| 헤더 클릭으로 정렬, 필터 아이콘 | <code>sortableFlag</code>, <code>setFilterModel</code> | [정렬과 필터](/datagridview/sort-filter) |
| 헤더 우클릭 메뉴 | <code>onContextualEvent</code> | [우클릭 메뉴와 선택](/datagridview/context-menu) |
| 헤더를 끌어서 컬럼 순서 바꾸기 | <code>columnDragEnabledFlag</code> | 그리드 옵션 |

## 헤더 높이

`layoutOptions.columnHeaderHeight` 에 숫자(px)를 줍니다. 기본값은 27 입니다.

<<< @/../DataGridViewSample/12_header.html#grid{js}

만든 뒤에는 `grid.layout` 에 넣습니다.

<<< @/../DataGridViewSample/12_header.html#height{js}

| 조건 | 실제 헤더 행 높이 |
| --- | --- |
| 기본 | 27px |
| 27 보다 작은 값을 줌 | 27px (27 로 되돌림) |
| 터치 모드 | `columnHeaderHeight` 와 41 중 큰 값 |
| 2단 헤더 (`children`) | 행마다 `columnHeaderHeight`. 전체 높이 = 단 수 × `columnHeaderHeight` (27 이면 54, 40 이면 80) |
| `customHeader` 컬럼이 있음 | 맨 아래 헤더 행은 `columnHeaderHeight` 를 따르지 않고, 행 기본 높이(`cellHeight`)와 직접 그린 내용 높이 중 큰 값이 됩니다. 2단 헤더의 위쪽 행은 그대로 `columnHeaderHeight` (40 을 주면 40 + 26 = 66) |

- `customHeader` 컬럼이 없으면 행 높이 설정(`cellHeight`, `layoutDensity`)은 헤더 높이에 영향을 주지 않습니다. `layoutDensity: 'comfortable'` 로 행이 40px 이 되어도 헤더는 27px 그대로이므로, 헤더도 키우려면 `columnHeaderHeight` 를 같이 줍니다.
- 그리드 옵션 `maxVisibleRowCount` 로 그리드 높이를 자동 계산할 때 헤더 높이가 포함됩니다 (행 26px 3개 + 2단 헤더 54px = 132px).
- 지금 높이는 `grid.layout.getColumnHeaderHeight()` (헤더 행 하나), `grid.layout.getHeaderContainerHeight()` (헤더 전체) 로 읽습니다. `customHeader` 컬럼이 있으면 앞의 함수는 실제 높이가 아니라 `columnHeaderHeight` 값을 반환합니다.

::: warning layoutOptions 밖에 쓰면 적용되지 않습니다
`new DataGridView({ columnHeaderHeight: 40 })` 처럼 설정 객체 최상위에 쓰면 무시됩니다. 반드시 `layoutOptions: { ... }` 안에 넣습니다. [행 높이](/datagridview/row-height) 의 `cellHeight` 도 같습니다.
:::

## 헤더 숨기기

```js
new DataGridView({
  treeDocument: treeDocument,
  columns: columns,
  layoutOptions: { columnsHeader: false, rowsHeader: false }
});
```

만든 뒤에 바꿀 때 컬럼 헤더와 행 헤더는 `grid.layout` 에, 행 번호는 그리드에 넣습니다.

<<< @/../DataGridViewSample/12_header.html#hide{js}

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>columnsHeader</code> | <code>true</code> | `false` 면 컬럼 헤더 전체를 숨깁니다 (`getHeaderContainerHeight()` 가 0). 헤더 클릭 정렬, 헤더 우클릭 메뉴도 쓸 수 없게 됩니다 |
| <code>rowsHeader</code> | <code>true</code> | `false` 면 행 헤더(행 번호, 체크박스)를 숨깁니다 |

행 헤더는 두고 번호만 숨기려면 그리드 옵션 `showRowIndexFlag: false` 를, 체크박스만 숨기려면 `showSelectionCheckBoxesFlag: false` 를 씁니다.

## 헤더 텍스트, 아이콘, 툴팁

<<< @/../DataGridViewSample/12_header.html#text{js}

| 컬럼 옵션 | 설명 |
| --- | --- |
| <code>text</code> | 헤더 텍스트 |
| <code>icon</code> | 헤더 아이콘. `'아이콘명'` 또는 `{ iconName, fontIconFamily }` |
| <code>showTextFlag</code> | `false` 면 텍스트를 숨기고 아이콘만 표시합니다 |
| <code>description</code> | 헤더에 마우스를 올렸을 때 나오는 툴팁 |

헤더 툴팁은 아래 순서로 정해집니다.

1. `description` 이 있으면 그 문구
2. `showTextFlag: false` 이고 `icon` 이 있으면 `text`
3. 둘 다 아니면, 헤더 텍스트가 잘려 보일 때만 전체 텍스트

### 만든 뒤에 헤더 텍스트 바꾸기

컬럼 정의 객체를 직접 고치지 말고 `setColumnOrGroupProperties` 를 씁니다. 바뀐 헤더 셀만 다시 그립니다.

<<< @/../DataGridViewSample/12_header.html#rename{js}

바꿀 수 있는 키는 [레이아웃 메서드](/datagridview/api/layout-methods#컬럼-설정-바꾸기) 에 있습니다.

## 헤더 셀에 CSS 클래스 주기

헤더 전용 설정은 없습니다. 컬럼 함수 `getCellClassName` 을 넣고, 함수 안에서 `cellInfos.rowID` 로 헤더 셀인지 구분합니다. 이 함수는 데이터 셀뿐 아니라 헤더 셀(`rowID` -1, 2단 헤더의 위쪽 행은 -2)에도 호출됩니다.

```js
{
  text: '수량',
  dataIndex: 'qty',
  getCellClassName: function (cellInfos) {
    return cellInfos.rowID < 0 ? 'qty-header' : 'qty-cell';
  }
}
```

```css
.qty-header { background-color: #fff4e0; font-weight: bold; }
```

헤더 셀에는 `wux-layouts-datagridview-column-header-cell qty-header` 처럼 기본 클래스 뒤에 반환한 클래스가 붙습니다. 빈 문자열이나 `undefined` 를 반환하면 아무것도 붙지 않습니다.

| 방법 | 헤더 셀 | 데이터 셀 |
| --- | --- | --- |
| 컬럼 옵션 `className` | 붙지 않음 | 붙음 |
| 컬럼 함수 `getCellClassName` | 붙음 (`rowID` 가 음수) | 붙음 (`rowID` 가 0 이상) |

::: warning className 과 같이 쓸 수 없습니다
컬럼 옵션 `className` 은 기본 `getCellClassName` 이 데이터 셀(`rowID` 가 0 이상)에만 붙여 주는 값입니다. 컬럼에 `getCellClassName` 을 직접 넣으면 그 기본 함수가 대체되어 `className` 은 더 이상 쓰이지 않습니다. 데이터 셀에도 클래스가 필요하면 위 예처럼 함수 안에서 둘 다 반환합니다.
:::

- 헤더 셀에는 `cellInfos.nodeModel` 이 없습니다. 함수 안에서 행 데이터를 읽는다면 `rowID` 를 먼저 확인해야 오류가 나지 않습니다 ([nodeModel 이 있는지 확인하기](/datagridview/cell-functions#먼저-nodemodel-이-있는지-확인하기)).
- 헤더 셀 안의 내용 모양까지 바꾸려면 [헤더를 직접 그리기](#헤더를-직접-그리기-customheader) 를 씁니다.
- 만든 뒤에 붙이려면 컬럼 정의에 함수를 넣고 `grid.layout.applyColumns()` 를 호출합니다 ([컬럼 설정 바꾸기](/datagridview/api/layout-methods#컬럼-설정-바꾸기)).

## 헤더를 2단으로 묶기 (컬럼 그룹)

컬럼 객체에 `children` 을 넣으면 그 컬럼은 그룹 헤더가 되고, `children` 의 컬럼들이 그 아래 행에 놓입니다.

```js
const columns = [
  { text: '품번', dataIndex: 'tree' },
  {
    text: '치수',
    dataIndex: 'sizeGroup',
    children: [
      { text: '가로', dataIndex: 'width' },
      { text: '세로', dataIndex: 'height' },
      { text: '두께', dataIndex: 'depth' }
    ]
  }
];
```

- 값을 표시하는 것은 맨 아래 단의 컬럼뿐입니다. 이 컬럼에는 `dataIndex` 가 꼭 있어야 합니다 (없으면 콘솔에 경고가 나옵니다).
- 그룹의 `dataIndex` 는 값과 연결되지 않습니다. `grid.getColumnOrGroup('sizeGroup')` 처럼 나중에 그룹을 찾을 때 쓰는 이름입니다.
- `children` 안에 다시 `children` 을 넣어 3단 이상으로 만들 수 있습니다.
- 헤더 행의 `rowID` 는 맨 아래가 -1, 그 위가 -2 입니다.

### 단독 컬럼과 섞을 때 (세로 병합 없음)

그룹 헤더는 하위 컬럼 수만큼 가로로 병합되지만, 두 행을 세로로 합치는 기능(rowspan)은 없습니다. 그룹이 아닌 컬럼을 섞으면 그리드가 그 컬럼 위에 이름 없는 그룹을 자동으로 끼워 단 수를 맞춥니다(Utilities `createBalancedTree`). 그래서 컬럼 이름은 아래 행에 나오고 위 행의 셀은 비어 있습니다.

이름을 위 행에 두려면 단독 컬럼도 같은 이름의 그룹으로 감싸고 하위 컬럼의 `text` 를 비웁니다.

<<< @/../DataGridViewSample/17_mergedHeader.html#columns{js}

- 위 행에 이름이 나오고 아래 행의 셀은 비어 있습니다. 두 셀이 하나로 합쳐지지는 않습니다.
- 그룹의 `dataIndex` 는 하위 컬럼과 겹치지 않게 다른 이름(예: `noGroup`)을 씁니다.

### 그룹 접고 펼치기

그룹에 `expandedFlag` 를 주면 그룹 헤더에 펼침 버튼이 생깁니다. 하위 컬럼마다 `columnGroupShow` 로 언제 보일지 정합니다.

<<< @/../DataGridViewSample/12_header.html#group{js}

| 키 | 넣는 곳 | 값 | 설명 |
| --- | --- | --- | --- |
| <code>expandedFlag</code> | 그룹 | <code>true &#124; false</code> | 처음에 펼쳐 둘지. 넣지 않으면 펼침 버튼이 없습니다 |
| <code>columnGroupShow</code> | 하위 컬럼 | <code>'open' &#124; 'closed'</code> | `'open'` = 펼쳤을 때만 보임, `'closed'` = 접었을 때만 보임. 넣지 않으면 항상 보임 |
| <code>splittableFlag</code> | 그룹 | <code>true &#124; false</code> | `false` 면 사용자가 헤더를 끌어 순서를 바꿀 때 그룹이 나뉘지 않습니다 (하위 컬럼이 그룹 밖으로 나가거나 다른 컬럼이 그룹 사이로 끼어들 수 없음) |

- 하위 컬럼의 `columnGroupShow` 가 모두 같으면(모두 넣지 않은 경우 포함) 펼침 버튼이 나오지 않습니다. 특히 모두 `'open'` 인데 `expandedFlag: false` 로 두면 그룹 헤더까지 보이지 않아 사용자가 펼칠 수 없습니다. 접었을 때도 보일 컬럼을 하나 이상 섞습니다.
- 그룹이 접히거나 펼쳐지면 `columnGroupExpandedState` 이벤트가 발생합니다. 아래처럼 코드로 바꿔도 발생합니다 ([이벤트](/datagridview/api/events)).
- 코드로 접고 펼치려면 `grid.layout.setColumnGroupExpandedFlag(rowID, columnID, true)` 를 씁니다. `rowID`, `columnID` 는 그룹 헤더 셀의 위치입니다 ([레이아웃 메서드](/datagridview/api/layout-methods#컬럼-그룹)).

<<< @/../DataGridViewSample/12_header.html#groupToggle{js}

::: warning 코드로 접고 펼친 뒤에는 그룹 헤더 셀을 다시 그립니다
`setColumnGroupExpandedFlag` 는 컬럼은 바로 접고 펼치지만, 그룹 헤더의 펼침 버튼 모양(`expanded` 속성)은 바꾸지 않습니다. 그대로 두면 버튼 모양이 실제 상태와 반대로 남아서 사용자가 버튼을 두 번 눌러야 합니다. 위처럼 `grid.updateCellView(그룹 헤더 셀의 cellID, { updateCellContent: true })` 로 그 셀을 다시 그립니다.
:::

## 헤더 체크박스

| 체크박스 | 나타나는 조건 | 동작 |
| --- | --- | --- |
| 모서리 셀 (전체 선택) | `rowSelection` 이 `'multiple'`(기본값)이고 행 헤더와 컬럼 헤더가 모두 보임 | 전체 행 선택 / 해제. 일부만 선택되면 중간 상태. 행이 없으면 비활성 |
| 컬럼 헤더 셀 | `columnSelection` 이 `'none'`(기본값)이 아님 (만든 뒤 `grid.columnSelection = 'multiple'` 로 바꿔도 나타남). 헤더에 마우스를 올렸을 때만 보이고, `showSelectionCheckBoxesFlag: true` 면 항상 보임 | 그 컬럼 전체 선택 |

그리드 옵션 `showSelectionCheckBoxesFlag` 의 기본값은 `'OnOver'`(마우스를 올렸을 때만 보임)입니다. `false` 면 두 체크박스 모두 나오지 않습니다. 컬럼 헤더 셀의 체크박스는 기본으로 헤더 텍스트 오른쪽에 놓입니다. 그리드 옵션 `columnHeadersLayout: 1` 을 주면 텍스트 왼쪽에 놓입니다.

## 헤더를 직접 그리기 (customHeader)

컬럼 옵션 `customHeader` 에 `buildContent` 함수가 든 객체를 넣으면, 그 컬럼의 헤더 셀을 직접 만든 DOM 으로 그립니다. 필수 입력 표시(`*`)처럼 텍스트와 아이콘만으로 만들 수 없는 헤더에 씁니다.

```js
const columns = [
  { text: '품번', dataIndex: 'tree' },
  {
    text: '비고',
    dataIndex: 'note',
    editableFlag: true,
    customHeader: {
      buildContent: function (cellInfos) {
        const box = document.createElement('div');
        const label = document.createElement('span');
        const mark = document.createElement('span');
        label.textContent = '비고';
        mark.textContent = ' *';
        mark.style.color = 'red';
        box.appendChild(label);
        box.appendChild(mark);
        return box;
      }
    }
  }
];
```

| 함수 | 필수 | 인자 → 반환 | 설명 |
| --- | --- | --- | --- |
| <code>buildContent</code> | 필수 | `(cellInfos)` → DOM 요소 | 헤더 셀에 넣을 내용을 만들어 반환합니다. 없으면 직접 그려지지 않고 `text` 가 그대로 나옵니다 |
| <code>updateContent</code> | 선택 | `(content, { sortModel, filterModel })` | 헤더를 다시 그릴 때마다 호출됩니다. `content` 는 `buildContent` 가 반환한 요소입니다. 정렬, 필터 상태에 따라 모양을 바꿀 때 씁니다 |
| <code>getSortIconContainer</code> | 선택 | `(content)` → DOM 요소 | 정렬 아이콘을 넣을 자리 |
| <code>getFilterViewContainer</code> | 선택 | `(content)` → DOM 요소 | 필터 아이콘을 넣을 자리 |
| <code>getSelectionCheckBoxContainer</code> | 선택 | `(content)` → DOM 요소 | 컬럼 선택 체크박스를 넣을 자리 |

- 맨 아래 헤더 행(`rowID` -1)에만 적용됩니다. 그룹 헤더에는 적용되지 않습니다.
- `text` 도 같이 넣어 둡니다 (OOTB 앱도 그렇게 씁니다). 헤더를 직접 그려도 헤더 밖에서 컬럼 이름이 필요한 곳은 `text` 를 읽습니다. 우클릭의 컬럼 표시 메뉴, 일괄 수정 다이얼로그의 항목 이름, `getAsCSV()` 의 헤더 행(헤더 셀에서 텍스트를 얻지 못할 때), 사용자 뷰 다이얼로그의 정렬 목록(비어 있으면 `dataIndex`), 2026 의 줄바꿈 확인 창 제목이 그런 곳입니다.
- `customHeader` 컬럼이 하나라도 있으면 맨 아래 헤더 행의 높이가 내용 높이에 맞춰 자동으로 정해집니다 ([헤더 높이](#헤더-높이) 표).
- `get...Container` 함수를 넣지 않은 아이콘은 기본 위치(헤더 셀 오른쪽)에 놓입니다.
- 헤더 셀 안에서 직접 그린 내용을 감싸는 요소에 CSS 클래스 `wux-datagridview-custom-column-header` 가 붙습니다. 헤더 셀 자체에는 붙지 않습니다.
- 만든 뒤에 붙이거나 떼려면 컬럼 정의의 `customHeader` 를 바꾸고 `grid.layout.applyColumns()` 를 호출합니다. 샘플의 "비고 헤더 직접 그리기" 체크박스가 이 방식입니다.

<<< @/../DataGridViewSample/12_header.html#customToggle{js}

::: warning getRowHeightFunction 을 같이 쓸 때
`layoutOptions.getRowHeightFunction` 을 직접 넣었고 `customHeader` 컬럼이 있으면, 이 함수가 헤더 행에도 `rowID` -1 로 호출됩니다 (48 을 반환하면 헤더 행이 48px 이 됩니다). 헤더 행에는 `undefined` 를 반환해 기본 높이를 쓰게 하거나 원하는 높이를 반환합니다.

```js
getRowHeightFunction: function (rowID) {
  if (rowID < 0) { return 48; }
  return undefined;
}
```
:::

## 같이 보기

- 행 높이 → [행 높이](/datagridview/row-height)
- 컬럼 너비, 고정, 숨기기를 코드로 바꾸기 → [레이아웃 메서드](/datagridview/api/layout-methods)
- 헤더 클릭 정렬, 필터 아이콘 → [정렬과 필터](/datagridview/sort-filter)
- 헤더 우클릭 메뉴 항목 → [우클릭 메뉴와 선택](/datagridview/context-menu#그리드-기본-메뉴-쓰기)
- 컬럼 옵션 전체 → [컬럼 옵션](/datagridview/api/column-options)
- 컬럼이 바뀔 때 받는 이벤트 (`columnGroupExpandedState`, `columnWidthChange` 등) → [이벤트](/datagridview/api/events)
