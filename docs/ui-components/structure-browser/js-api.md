# 구조 브라우저: JavaScript API <Badge type="info" text="원본 분석" />

화면의 행과 셀을 다루는 함수입니다. 모두 `emxEditableTable` 에 있습니다. 매일 쓰는 것부터 앞에 두었습니다.

## 어디서 부르나

| 부르는 곳 | 쓰는 법 |
| --- | --- |
| 검증 파일의 함수 (`Validate`, `On Change Handler` ...) | `emxEditableTable.함수()` |
| 숨은 프레임에서 도는 JSP (`listHidden`) | `parent.emxEditableTable.함수()` |
| 그 화면이 연 팝업 | `getTopWindow().getWindowOpener().emxEditableTable.함수()` |
| 슬라이드인 | `findFrame(getTopWindow(), '프레임이름').emxEditableTable.함수()` |

팝업을 숨은 프레임의 JSP 가 열었다면 연 창이 그 프레임이라 `getWindowOpener().parent` 입니다. 슬라이드인에서 찾을 프레임은 포털 탭이면 그 탭의 command 이름, 객체 상세 화면이면 `detailsDisplay`, 메뉴에서 바로 연 화면이면 `content` 입니다.

## 행을 가리키는 값

| 이름 | 모양 | 쓰는 곳 |
| --- | --- | --- |
| `rowId` | `0,1,3` | 화면에서의 위치. 루트는 `0`. 대부분의 함수가 이것을 받음 |
| `emxTableRowId` | `relId\|objectId\|parentId\|rowId` | 체크한 행. JSP 로 넘어가는 값 |

체크한 행은 `getCheckedCheckboxes()` 로 읽습니다. 배열이 아니라 `emxTableRowId` 를 키로 갖는 객체입니다.

```js
const rowIds = Object.keys(getCheckedCheckboxes()).map((key) => key.split('|')[3]);
```

## 셀 값 읽고 바꾸기

수량이 바뀌면 같은 행의 단가를 읽어 금액을 채우는 예입니다. `On Change Handler` 에 적습니다.

```js
function updateAmount(value, rowId, columnName) {
    if (!rowId) {
        return true;
    }
    const price = emxEditableTable.getCellValueByRowId(rowId, 'Price').value.current.actual;
    const amount = String(Number(value) * Number(price));
    emxEditableTable.setCellValueByRowId(rowId, 'Amount', amount, amount, true);
    return true;
}
```

| 함수 | 하는 일 |
| --- | --- |
| `getCellValueByRowId(rowId, 열이름)` | 셀 정보. 아래 표 |
| `getCellValueByObjectRelId(relId, objectId, 열이름)` | `rowId` 를 모를 때 |
| `setCellValueByRowId(rowId, 열이름, 저장값, 표시값, 다시그리기)` | 셀 값 바꾸기 |
| `setCellValueByObjectRelId(relId, objectId, 열이름, 저장값, 표시값, 다시그리기)` | 위와 같음 |
| `setCellEditableByRowId(rowId, 열이름, true, 다시그리기)` | 셀 하나의 편집을 켜고 끔 |
| `getCurrentCell()` | 지금 고치는 셀 |
| `reloadCell('열1,열2', rowId)` | 그 열의 `Reload Program` 을 불러 선택지와 값을 다시 받음. 쉼표 뒤에 공백을 넣지 않음 |

셀 정보에서 자주 쓰는 값입니다.

| 값 | 내용 |
| --- | --- |
| `value.current.actual`, `value.current.display` | 지금 저장 값, 보이는 값 |
| `value.old.actual`, `value.old.display` | 고치기 전 값 |
| `objectid`, `relid`, `rowID`, `level`, `type` | 그 행의 정보 |
| `editable` | 고칠 수 없으면 글자 `'false'`, 그 밖에는 `null`. `cell.editable !== 'false'` 로 확인 |

::: warning 셀 값을 바꾸는 함수는 편집 화면에서만 동작합니다
보기 화면에서 `setCellValueByRowId`, `setCellValueByObjectRelId` 를 부르면 오류 없이 끝나고 값은 그대로입니다. 보기 화면의 값은 서버에서 저장한 뒤 `refreshRowByRowId` 로 다시 읽습니다.
:::

여러 셀을 바꿀 때는 마지막 하나만 `다시그리기` 를 `true` 로 주면 빠릅니다.

## 새로 고침 고르기

| 하고 싶은 일 | 함수 |
| --- | --- |
| 값이 바뀐 행 몇 개만 다시 읽기 | `refreshRowByRowId(rowId 또는 배열)` |
| 체크한 행만 다시 읽기 | `refreshSelectedRows()` |
| 보이는 모든 행의 값을 다시 읽기 | `refreshStructureWithOutSort()` |
| 정렬을 바꿔 다시 그리기 | `refreshStructure('열이름', 'ascending')` |
| 새 행 더하기 | `addToSelected(xml)`, `addToSelectedMultiRoot(xml)`. [펼친 상태를 유지하며 추가하기](/ui-components/structure-browser/rows#펼친-상태를-유지하며-추가하기) |
| 행 지우기 | `removeRowsSelected(emxTableRowId 배열)`. 화면에서만 |
| 행 목록부터 다시 만들기 | `location.href = location.href.replace('persist=true', 'persist=false')` |

::: warning refreshStructureWithOutSort 는 새 행을 가져오지 않습니다
이미 화면에 있는 행의 열 값만 다시 읽습니다. 서버에서 연결을 더하거나 끊었으면 `addToSelected`, `removeRowsSelected` 를 쓰거나 화면을 다시 엽니다.
:::

## 부모와 자식

| 함수 | 돌려주는 값 |
| --- | --- |
| `getParentRowId(rowId)` | 부모의 `rowId` |
| `getChildrenRowIds(rowId)` | 펼쳐진 자식의 `rowId` 목록. 없으면 `null` |
| `getParentColumnValue(rowId, 열이름, 단계)` | 몇 단계 위의 셀. 글자가 아니라 **셀 XML 노드** |
| `getChildrenColumnValues(rowId, 열이름, 단계)` | 아래 셀들의 **XML 노드 배열**. 없으면 `''`. `단계` 는 `rowId` 기준이 아니라 화면 전체에서의 단계 |

값만 필요하면 `rowId` 를 구해 `getCellValueByRowId` 로 읽는 편이 쉽습니다. 자식 수량의 합을 구하는 예입니다.

```js
const total = (emxEditableTable.getChildrenRowIds(rowId) || [])
    .map((id) => Number(emxEditableTable.getCellValueByRowId(id, 'Quantity').value.current.actual))
    .reduce((sum, quantity) => sum + quantity, 0);
```

아직 펼치지 않은 자식은 브라우저에 없으므로 빠집니다.

## 그 밖

| 함수 | 하는 일 |
| --- | --- |
| `checkDataModified()` | 저장하지 않은 변경이 있는지 |
| `expand(rowId배열, 단계)` | 행 펼치기. 저장하지 않은 변경이 있으면 멈춤 |
| `select(rowId배열)`, `unselect(rowId배열)` | 체크박스 켜고 끄기 |
| `setSubHeader(글자)` | 부제목 바꾸기 |
| `displayValidationMessages(xml)` | 행에 오류 표시. 아래 |
| `performXMLDataPost()` | 기본 저장 실행. [applyURL](/ui-components/structure-browser/edit#저장을-직접-처리하기-applyurl) 의 함수에서 부름 |

```js
emxEditableTable.displayValidationMessages(
    '<mxRoot><object rowId="0,1"><error>수량을 확인해 주세요.</error></object></mxRoot>'
);
```
