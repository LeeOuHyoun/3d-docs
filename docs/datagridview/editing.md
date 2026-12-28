# 편집 <Badge type="tip" text="로컬 실행 확인" />

셀을 편집하려면 컬럼에 `editableFlag: true` 를 넣습니다. 편집기가 **언제** 열리는지는 `editionPolicy` 로 정합니다.

```js
{ text: '품명', dataIndex: 'title', editableFlag: true, editionPolicy: 'EditionOnClick' }
```

샘플: [02_cellTypes.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/02_cellTypes.html) (셀 타입별 편집기), [05_options.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/05_options.html) (editionPolicy 를 바꿔 가며 확인)

## editionPolicy

| editionPolicy 값 | 편집 시작 | 편집기 표시 | 추천 용도 | 비고 |
| --- | --- | --- | --- | --- |
| <code>EditionOnDoubleClick</code> | 셀 더블클릭 (또는 F2, 문자 키 입력) | 편집 중에만 | 일반 텍스트/숫자 | 기본값 |
| <code>EditionOnClick</code> | 셀 한 번 클릭 | 편집 중에만 | 콤보박스, 날짜 | 클릭 즉시 편집기가 열림 |
| <code>DelayedEditionOnClick</code> | 이미 선택된 셀을 다시 클릭 → 500ms 후 | 편집 중에만 | 선택과 편집을 구분해야 할 때 | 더블클릭하면 편집이 시작되지 않음. 윈도우 탐색기의 "이름 바꾸기" 와 비슷 |
| <code>EditionOnOver</code> | 마우스를 셀 위에 올리기 | 마우스가 올라가 있는 동안 | 체크박스, 버튼 그룹, 토글 아이콘 | 클릭 한 번으로 값이 바뀌어야 하는 컨트롤에 적합 |
| <code>EditionInPlace</code> | 항상 | 항상 (모든 셀에 편집기가 떠 있음) | 설정 화면 같은 작은 표 | 행이 많으면 느려질 수 있음 |

## 편집 관련 컬럼 옵션

| 키 | 값 | 설명 |
| --- | --- | --- |
| `editableFlag` | `true` / `false` (기본) | false 면 editionPolicy 를 넣어도 편집되지 않습니다 (`getCellEditableState` 를 넣은 컬럼은 [그 반환값이 우선](#행마다-편집-가능-여부-다르게)) |
| `disabled` | `true` / `false` (기본) | 셀의 컨트롤에 비활성 표시를 전달합니다. 날짜 편집기만 막히고 문자열, 숫자, 콤보, 체크박스는 그대로 편집되므로, 편집을 막으려면 `editableFlag: false` 를 씁니다 |
| `liveUpdateFlag` | `true` / `false` (기본) | 편집을 끝내기 전에도 입력할 때마다 행 데이터에 반영합니다. Esc 로 취소하면 이전 값으로 돌아갑니다 |
| `allowResetToUndefinedByUIFlag` | `true` / `false` (기본) | 편집할 때 값을 비울 수 있게 합니다 (값은 `undefined`). 문자열 편집기에는 지우기(×) 버튼이 생기고, 숫자 편집기는 입력란을 비우면 됩니다 |

2025 에서는 1,000,000 이상인 수를 편집할 때 Enter 만 눌러도 값이 바뀔 수 있습니다 (`1234567` → `1000000`). 큰 수를 다루면 [이 예제](/tweakers/api/semantics#숫자-tweakernumber)의 `customFormatter` 를 넣습니다.

## 행마다 편집 가능 여부 다르게

`getCellEditableState` 를 넣으면 `editableFlag` 대신 이 함수의 반환값으로 셀마다 편집 가능 여부가 정해집니다. false 를 반환한 셀은 편집되지 않고, true 를 반환한 셀은 `editableFlag: false` 인 컬럼이어도 편집됩니다. 콤보 목록이나 셀 타입을 행마다 다르게 하는 방법은 [컬럼 함수](/datagridview/cell-functions) 에 있습니다.

```js
{
  text: '품명', dataIndex: 'title', editableFlag: true,
  getCellEditableState: function (cellInfos) {
    return cellInfos.nodeModel.options.grid.status !== '승인';
  }
}
```

## 키보드 동작

그리드 옵션으로 정합니다. 자세한 내용은 [그리드 옵션](/datagridview/api/grid-options) 의 "편집 / 키보드" 묶음을 보세요.

```js
new DataGridView({
  treeDocument: treeDocument,
  columns: columns,
  editOnKeyPressFlag: true,
  focusNextEditableCellOnTabFlag: true,
  selectNextCellOnEnterFlag: true
});
```

`editOnKeyPressFlag` 는 셀을 선택하고 문자 키를 누르면 바로 편집을 시작하게 하고(기본 `true`), `focusNextEditableCellOnTabFlag` 는 Tab 으로 다음 편집 가능한 셀로 이동하게 하며(기본 `false`), `selectNextCellOnEnterFlag` 는 Enter 로 편집을 끝낸 뒤 아래 셀을 선택하게 합니다(기본 `true`).

## 편집 결과 받기

편집이 끝나면 행(TreeNodeModel)의 값이 바로 바뀝니다. 다만 `setCellValue` 를 넣은 컬럼은 그 함수가 대신 처리하므로 값도 그 안에서 직접 바꿔야 합니다. 값이 바뀔 때 처리할 일이 있으면 아래 세 가지 중 하나를 씁니다.

| 방법 | 호출 시점 | 비고 |
| --- | --- | --- |
| 컬럼 `setCellValue(cellInfos, newValue)` | 편집 값을 데이터에 넣을 때 | 기본 처리를 대신합니다. `updateOptions` 로 값을 바꾸고 서버에도 저장할 때 씁니다 |
| `grid.addEventListener('postEdit', fn)` | 값이 바뀐 편집이 끝날 때 | `fn` 은 `(event, cellInfos)` 를 받습니다. 값이 처음 바뀔 때 발생하는 `preEdit` 와 짝입니다 |
| `treeDocument.onNodeModelUpdate(fn)` | 행 값이 바뀔 때 (편집, `updateOptions` 모두) | 어떤 방법으로 바뀌든 한 곳에서 받을 때 |

```js
treeDocument.onNodeModelUpdate(function (e) {
  console.log(e.data.nodeModel.options.label, e.data.attributes);
});
```

서버에 저장하고 그 결과를 화면에 반영하는 방법은 [저장 후 화면 반영](/datagridview/save-and-reflect) 을 보세요.
