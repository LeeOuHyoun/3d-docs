# 구조 브라우저: JavaScript API <Badge type="info" text="원본 분석" />

구조 브라우저의 행과 셀을 JavaScript 로 다루는 함수입니다. 모두 구조 브라우저 화면의 전역 객체 `emxEditableTable` 에 있습니다. 자주 쓰는 것부터 적었습니다.

## 호출하는 위치별 사용법

| 호출하는 위치 | 사용법 |
| --- | --- |
| 검증 파일의 함수 (`Validate`, `On Change Handler` ...) | `emxEditableTable.함수()` |
| 숨은 프레임에서 실행되는 JSP (`listHidden`) | `parent.emxEditableTable.함수()` |
| 구조 브라우저에서 연 팝업 | `getTopWindow().getWindowOpener().emxEditableTable.함수()` |
| 구조 브라우저에서 연 슬라이드인 | `findFrame(getTopWindow(), '프레임이름').emxEditableTable.함수()` |

숨은 프레임의 JSP 가 팝업을 열었으면 `getWindowOpener()` 가 그 숨은 프레임을 반환하므로 `getWindowOpener().parent` 를 씁니다. 슬라이드인에서 찾을 프레임의 이름은 포털 탭이면 그 탭의 command 이름, 객체 상세 화면이면 `detailsDisplay`, 메뉴에서 바로 연 화면이면 `content` 입니다.

## 행을 가리키는 값

| 이름 | 모양 | 설명 |
| --- | --- | --- |
| `rowId` | `0,1,3` | 화면이 행마다 붙인 값. 루트가 하나면 루트는 `0`, 평면 목록이나 루트가 여러 개인 화면의 첫 행은 `0,0`. 대부분의 함수가 이것을 받음 |
| `emxTableRowId` | `relId\|objectId\|parentId\|rowId` | 체크한 행. JSP 로 전달되는 값 |

체크한 행은 `getCheckedCheckboxes()` 로 읽습니다. 이것만 `emxEditableTable` 의 함수가 아니라 화면의 전역 함수입니다. 배열이 아니라 `emxTableRowId` 를 키로 갖는 객체를 반환합니다.

```js
const rowIds = Object.keys(getCheckedCheckboxes()).map((key) => key.split('|')[3]);
```

## 셀 값 읽고 바꾸기

수량을 바꾸면 같은 행의 단가를 읽어 금액을 채우는 예제입니다. 수량 열의 `On Change Handler` 에 함수 이름을 적습니다.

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
| `getCellValueByRowId(rowId, 열이름)` | 셀 정보 객체를 반환. 아래 표 |
| `getCellValueByObjectRelId(relId, objectId, 열이름)` | `rowId` 대신 연결 id 와 객체 id 로 행을 찾음. 반환값은 같음 |
| `setCellValueByRowId(rowId, 열이름, 저장값, 표시값, 다시그리기)` | 셀 값 바꾸기 |
| `setCellValueByObjectRelId(relId, objectId, 열이름, 저장값, 표시값, 다시그리기)` | 연결 id 와 객체 id 로 행을 찾아 셀 값 바꾸기 |
| `setCellEditableByRowId(rowId, 열이름, 편집허용, 다시그리기)` | 셀 하나의 편집을 허용(`true`)하거나 막음(`false`). `다시그리기` 를 `true` 로 주어야 화면에 바로 반영됨 |
| `getCurrentCell()` | 지금 편집하는 셀의 정보 객체를 반환. 편집 모드가 아니면 `null` |
| `reloadCell('열1,열2', rowId)` | 그 열의 `Reload Program` 을 호출해 선택지와 값을 다시 받음. 쉼표 뒤에 공백을 넣지 않음 |

셀 정보에서 자주 쓰는 값입니다.

| 값 | 내용 |
| --- | --- |
| `value.current.actual`, `value.current.display` | 현재의 저장 값, 화면에 표시되는 값 |
| `value.old.actual`, `value.old.display` | 고치기 전의 저장 값, 표시 값 |
| `objectid`, `relid`, `rowID`, `level`, `type` | 그 행의 객체 id, 연결 id, `rowId`, 단계, 타입 |
| `editable` | 행이나 셀 단위로 편집을 막아 두었으면 문자열 `'false'`, 그 밖에는 `null`. 열에 `Editable` 이 없어도 `null` 이므로, 편집 가능한 열에서만 `cell.editable !== 'false'` 로 확인 |

::: warning 셀 값을 바꾸는 함수는 편집 모드에서만 동작합니다
보기 모드에서 `setCellValueByRowId`, `setCellValueByObjectRelId` 를 호출하면 오류 없이 끝나고 값은 그대로입니다. 보기 모드에서는 서버에 저장한 뒤 `refreshRowByRowId` 로 다시 읽습니다.
:::

셀 값을 바꾸는 함수는 `다시그리기` 를 적지 않으면 호출할 때마다 화면을 다시 그립니다. 여러 셀을 바꿀 때는 `false` 를 주고, 마지막 호출에만 `true` 를 주면 빠릅니다.

## 새로 고침 고르기

| 하고 싶은 일 | 함수 |
| --- | --- |
| 값이 바뀐 행 몇 개만 다시 읽기 | `refreshRowByRowId(rowId 또는 배열)` |
| 체크한 행만 다시 읽기 | `refreshSelectedRows()` |
| 화면에 불러온 모든 행의 값을 다시 읽기 | `refreshStructureWithOutSort()` |
| 정렬을 바꿔 다시 그리기 | `refreshStructure('열이름', 'ascending')` |
| 새 행 추가하기 | `addToSelected(xml)`, `addToSelectedMultiRoot(xml)`. [펼친 상태를 유지하며 추가하기](/ui-components/structure-browser/rows#펼친-상태를-유지하며-추가하기) |
| 화면에서 행 지우기 | `removeRowsSelected(emxTableRowId 배열)`. DB 의 연결은 그대로 있음 |
| 행 목록부터 다시 조회하기 | `location.href = location.href.replace('persist=true', 'persist=false')` |

::: warning refreshStructureWithOutSort 는 새 행을 가져오지 않습니다
이미 화면에 있는 행의 열 값만 다시 읽습니다. 서버에서 연결을 추가하거나 해제했으면 `addToSelected`, `removeRowsSelected` 를 쓰거나 화면을 다시 엽니다.
:::

## 부모와 자식

| 함수 | 반환값 |
| --- | --- |
| `getParentRowId(rowId)` | 부모의 `rowId`. 루트면 `null` |
| `getChildrenRowIds(rowId)` | 바로 아래 자식의 `rowId` 배열. 아직 펼치지 않았거나 자식이 없으면 `null` |
| `getParentColumnValue(rowId, 열이름, 단계)` | `단계` 만큼 위에 있는 부모 행의 셀. 문자열이 아니라 **셀 XML 노드** |
| `getChildrenColumnValues(rowId, 열이름, 단계)` | 그 아래 행 가운데 `단계` 에 있는 행들의 셀. **XML 노드 배열** 이고, 없으면 `''`. `단계` 는 `rowId` 부터가 아니라 루트를 0 으로 놓고 셈 |

값만 필요하면 `rowId` 를 구해 `getCellValueByRowId` 로 읽는 편이 쉽습니다. 아래 예제는 자식 수량의 합을 구합니다.

```js
const total = (emxEditableTable.getChildrenRowIds(rowId) || [])
    .map((id) => Number(emxEditableTable.getCellValueByRowId(id, 'Quantity').value.current.actual))
    .reduce((sum, quantity) => sum + quantity, 0);
```

아직 펼치지 않은 행의 자식은 브라우저에 없으므로 합에서 빠집니다.

## 그 밖의 함수

| 함수 | 하는 일 |
| --- | --- |
| `checkDataModified()` | 저장하지 않은 변경이 있으면 `true` 를 반환 |
| `expand(rowId배열, 단계)` | 행 펼치기. 저장하지 않은 변경이 있으면 안내 메시지만 표시되고 펼치지 않음 |
| `select(rowId배열)`, `unselect(rowId배열)` | 행 선택하기, 선택 해제하기 |
| `setSubHeader(텍스트)` | 부제목 바꾸기 |
| `displayValidationMessages(xml)` | 행에 오류 아이콘을 표시함. 마우스를 올리면 메시지가 표시됨. 아래 예제 |
| `performXMLDataPost()` | 기본 저장 실행. [applyURL](/ui-components/structure-browser/edit#저장을-직접-처리하기-applyurl) 의 함수에서 호출 |

```js
emxEditableTable.displayValidationMessages(
    '<mxRoot><object rowId="0,1"><error>수량을 확인해 주세요.</error></object></mxRoot>'
);
```
