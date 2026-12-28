# 구조 브라우저: 행 추가와 연결 <Badge type="info" text="원본 분석" />

자식을 연결하거나, 새로 만들거나, 연결 해제하는 방법입니다. 방법이 여러 가지이므로 하려는 일에 맞는 것을 먼저 고릅니다.

| 하고 싶은 일 | 방법 |
| --- | --- |
| 이미 있는 객체를 찾아 연결하기 | [검색해서 연결하기](#검색해서-연결하기). **가장 간단하고 많이 씀** |
| 고른 행 연결 해제하기 | [고른 행 연결 해제하기](#고른-행-연결-해제하기) |
| 화면에서 새 행을 입력해 객체 만들기 | [화면에서 새 행 추가하기](#화면에서-새-행-추가하기) |
| 화면에서 이름을 입력해 기존 객체 연결하기 | [이름을 입력해 찾기](#이름을-입력해-찾기-lookupjpo) |
| 다른 부모로 옮기기, 순서 바꾸기 | [잘라내기, 붙여넣기, 순서 바꾸기](#잘라내기-붙여넣기-순서-바꾸기) |

샘플: [04_structure_browser.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/04_structure_browser.mql), [XX_MyPartAddProcess.jsp](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartAddProcess.jsp), [XX_MyPartRemoveProcess.jsp](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartRemoveProcess.jsp), [XX_MyPartStructure_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartStructure_mxJPO.java)

## 검색해서 연결하기

툴바 버튼으로 검색 화면을 열고, 고른 객체를 JSP 에서 연결합니다. 편집 모드가 아니어도 쓸 수 있습니다.

```text
add command 'XX_MyPartAddExisting'
    label 'emxXXMyApp.Command.AddExisting'
    href  '${COMMON_DIR}/emxFullSearch.jsp?field=TYPES=type_MyPart&table=AEFGeneralSearchResults&selection=multiple&submitURL=${SUITE_DIR}/XX_MyPartAddProcess.jsp'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Target Location'  'popup'
    setting 'Access Mask'      'fromconnect'
;
```

<<< @/../UIComponentSample/XX_MyPartAddProcess.jsp{html}

`objectId` 는 화면의 기준 객체, `emxTableRowId` 는 검색에서 고른 행입니다. `getTopWindow().getWindowOpener()` 는 검색을 연 화면을 반환합니다. 검색이 팝업으로 열리든 새 검색 화면으로 열리든 같습니다. 연결한 뒤 그 화면을 다시 열어 새 행을 표시합니다.

### 펼친 상태를 유지하며 추가하기

화면을 다시 열면 펼쳐 둔 행이 모두 접힙니다. 펼친 상태를 유지하면서 행만 추가하려면, 위 JSP 의 `opener.location.href = ...` 줄 대신 `addToSelected` 를 호출합니다.

```js
const xml = `<mxRoot><action>add</action><data status="committed">
    <item oid="${childId}" relId="${relId}" pid="${parentId}"/>
</data></mxRoot>`;
opener.emxEditableTable.addToSelected(xml);
```

| 속성 | 넣을 값 |
| --- | --- |
| `status` | `committed` 는 DB 에 이미 연결한 행. `pending` 은 편집 모드에서 화면에만 추가하고, 사용자가 저장 버튼을 누를 때 연결할 행 |
| `oid`, `relId` | 새 자식의 객체 id, 연결 id |
| `pid` | 부모의 **객체 id**. 체크한 행의 객체 id 와 같아야 하고, 체크한 행이 없으면 루트의 id 여야 함 |
| `relType` | 관계의 심볼릭 이름. `pending` 일 때 저장할 관계 |

평면 목록에서는 `addToSelected` 가 아무 일도 하지 않습니다. 평면 목록에 행을 추가하거나, 루트가 여러 개인 화면에 루트를 추가할 때는 `addToSelectedMultiRoot(xml)` 을 씁니다. 한 번에 한 행만 추가하므로 행마다 호출합니다.

## 고른 행 연결 해제하기

체크한 행을 숨은 프레임(`listHidden`)의 JSP 로 보내 연결을 해제하고, 화면에서는 그 행만 지웁니다.

```text
add command 'XX_MyPartRemove'
    label 'emxXXMyApp.Command.Remove'
    href  '${SUITE_DIR}/XX_MyPartRemoveProcess.jsp'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Target Location'  'listHidden'
    setting 'Submit'           'true'
    setting 'Row Select'       'multiple'
    setting 'Confirm Message'  'emxXXMyApp.Confirm.Remove'
;
```

<<< @/../UIComponentSample/XX_MyPartRemoveProcess.jsp{html}

`emxTableRowId` 는 `relId|objectId|parentId|rowId` 형식이므로 첫 번째 값이 연결 id 입니다. `removeRowsSelected` 는 이 값의 배열을 받아 **화면에서만** 행을 지웁니다.

## 화면에서 새 행 추가하기

편집 모드에서 **새 행 삽입** 버튼으로 빈 행을 추가해 값을 입력하고 저장 버튼을 누르면, JPO 가 객체를 만들어 연결합니다.

1. URL 에 `insertNewRow=true` 와 `connectionProgram` 을 추가합니다.

```text
...&editLink=true&insertNewRow=true&connectionProgram=XX_MyPartStructure:connectMyParts
```

2. 새 행에서 필수로 입력받을 열에 `Add Input Type` 을 적습니다. 적지 않은 열에도 새 행에서는 값을 입력할 수 있습니다.

```text
column
    name 'Name'
    businessobject 'name'
    setting 'Add Input Type' 'textbox'
```

| 열 setting | 값 | 하는 일 |
| --- | --- | --- |
| `Add Input Type` | `textbox`, `combobox`, `radiobutton`, `listbox`, `listboxmanual` | 새 행에 표시할 입력란의 종류. 이 열은 필수가 되어 비워 두면 저장되지 않음 |
| `Default Program`, `Default Function` | JPO 이름, 메서드 이름 | 새 행의 기본값을 정하는 메서드. `Default_AddNewRow` 키에 값을 담은 `Map` 을 반환함. 스키마의 기본값보다 우선함 |

### connectionProgram 만들기

기존 객체 추가, 새 행, 잘라내기, 순서 변경을 한 메서드에서 처리합니다. 바뀐 자식이 있는 부모마다 한 번씩 호출됩니다. 아래 샘플은 추가, 새 행, 잘라내기만 처리합니다. 순서 변경까지 쓰려면 `resequence` 분기를 추가합니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#connection{java}

| 받는 키 | 내용 |
| --- | --- |
| `parentOID` | 부모 객체 id. `objectId` 에도 같은 값이 들어 있음 |
| `contextData` | 바뀐 자식을 담은 XML(`com.matrixone.jdom.Element`). `UITableIndented.getChangedRowsMapFromElement` 로 목록으로 바꿔 씀 |
| `paramMap` | 화면을 연 URL 의 파라미터 |

`getChangedRowsMapFromElement` 는 바뀐 자식마다 Map 을 하나씩 담은 `MapList` 를 반환합니다.

| 키 | 내용 |
| --- | --- |
| `markup` | `add` (기존 객체 연결), `new` (새로 입력한 행), `cut` (연결 해제), `resequence` (순서 변경) |
| `childObjectId` | 자식 객체 id. `new` 는 아직 비어 있음 |
| `relId` | 연결 id. `cut` 과 `resequence` 는 현재 연결. 복사하거나 잘라내 붙여넣은 `add` 는 **원래 있던 곳** 의 연결이므로 새 연결 id 로 쓰지 않음. 이름으로 찾아 추가한 `add` 와 `new` 는 비어 있음 |
| `rowId` | 화면에서 행을 구분하는 값. 반환할 때 그대로 담음 |
| `columns` | 열 이름을 키로, 입력한 값을 값으로 담은 Map |

반환하는 `HashMap` 에는 `Action` 에 `success`, `changedRows` 에 처리한 행 목록(`MapList`)을 담습니다. 받은 행과 키 이름이 다릅니다. 자식 객체 id 는 `oid`, 연결 id 는 모두 소문자인 `relid` 입니다.

| `changedRows` 키 | 내용 |
| --- | --- |
| `oid` | 자식 객체 id. `new` 는 새로 만든 객체의 id |
| `relid` | 연결 id. 새로 연결한 행은 새 연결의 id |
| `pid` | 부모 객체 id |
| `rowId` | 받은 `rowId` 그대로 |
| `markup` | 받은 `markup` 그대로 |
| `columns` | 받은 `columns` 그대로. 넣지 않아도 됨 |

화면은 이 목록을 읽어 새 객체 id 와 연결 id 를 행에 넣습니다. 빠뜨리면 그 행을 이어서 편집할 수 없습니다. 실패하면 예외를 던지거나, `Action` 에 대문자로 `ERROR`, `Message` 에 사용자에게 보여 줄 문구를 넣습니다. 두 방법 모두 저장 전체가 취소됩니다.

::: tip connectionProgram 이 없어도 되는 경우
`pending` 으로 추가한 행, 이름으로 찾아 추가한 행, 잘라내기와 붙여넣기는 `connectionProgram` 이 없으면 프레임워크가 직접 연결하고 해제합니다. 이때 부모는 항상 관계의 `from` 쪽입니다. 새 객체를 만들거나, 연결할 때 따로 처리할 일이 있으면 `connectionProgram` 을 작성합니다.
:::

## 이름을 입력해 찾기: lookupJPO

**기존 행 삽입** 버튼으로 빈 행을 추가해 이름을 입력하고 **항목 검색** 버튼을 누르면, JPO 가 맞는 객체를 찾아 행의 나머지 셀을 채웁니다. 저장 버튼을 누르면 `markup` 이 `add` 인 행으로 저장됩니다.

1. URL 에 `lookupJPO=XX_MyPartStructure:lookupMyParts` 를 추가합니다.
2. 찾을 때 쓸 조건을 입력하는 열에 `Lookup Input Type` 을 적습니다. 이 열은 필수가 됩니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#lookup{java}

`objectList` 에는 행마다 Map 이 하나씩 들어 있고, 키는 열 이름, 값은 입력한 값입니다. 반환할 목록은 **받은 목록과 개수와 순서가 같아야** 합니다. 찾은 행은 `id` 에 객체 id 를, 찾지 못한 행은 `Error` 에 오류 메시지를 넣습니다. 개수가 다르면 `should be same size` 오류 메시지가 표시되고 한 행도 채워지지 않습니다.

## 잘라내기, 붙여넣기, 순서 바꾸기

편집 모드에서 툴바의 **편집** 메뉴로 하는 작업입니다. 어떤 관계로 연결된 행까지 허용할지 URL 파라미터로 정합니다.

| 파라미터 | 허용하는 것 |
| --- | --- |
| `editRelationship` | 잘라내기와 붙여넣기. 관계의 심볼릭 이름을 쉼표로 이어 적음 |
| `resequenceRelationship` | 같은 부모 안에서 순서 바꾸기. 적는 방법은 같고, `connectionProgram` 도 있어야 함 |

`expandProgram` 으로 펼친 화면은 행의 `allowEdit` 을 먼저 봅니다. 잘라내기는 그 행의 값, 붙여넣기와 순서 바꾸기는 부모 행의 값입니다.

| `allowEdit` | 동작 |
| --- | --- |
| `true` | 허용 |
| `false` | 막음 |
| 없음 | 위 파라미터의 관계와 맞으면 허용 |

이런 화면에 `connectionProgram` 도 있으면 잘라내기는 이 검사를 모두 건너뛰고, 붙여넣기는 부모 행의 `allowEdit` 이 `false` 일 때만 막습니다. 막아야 할 행은 JPO 에서 다시 확인합니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 연결했는데 새 행이 보이지 않음 | `refreshStructureWithOutSort` 는 이미 있는 행의 값만 다시 읽음. 화면을 다시 열거나 `addToSelected` 를 씀 |
| `addToSelected` 를 호출해도 아무 반응이 없음 | 평면 목록이거나, `pid` 가 체크한 행의 객체 id 와 다름 |
| 저장한 새 행을 다시 편집하면 오류가 발생함 | `changedRows` 에 `oid`, `relid`, `rowId`, `markup` 을 담지 않음 |
| 항목 검색 버튼을 누르면 `should be same size` 오류 메시지가 표시됨 | `lookupJPO` 가 찾은 행만 반환해 개수가 달라짐. 찾지 못한 행도 `Error` 를 담아 받은 개수만큼 반환해야 함 |
| 새 행 삽입 버튼이 없음 | `insertNewRow=true` 가 없음. 편집 모드에서만 표시됨 |
