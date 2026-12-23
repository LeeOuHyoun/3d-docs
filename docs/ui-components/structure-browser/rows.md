# 구조 브라우저: 행 추가와 연결 <Badge type="info" text="원본 분석" />

자식을 붙이고, 새로 만들고, 떼는 방법입니다. 방법이 여럿이라 먼저 하나를 고릅니다.

| 하고 싶은 일 | 방법 |
| --- | --- |
| 이미 있는 객체를 찾아 붙이기 | [검색해서 붙이기](#검색해서-붙이기). **가장 간단하고 많이 씀** |
| 고른 행 떼기 | [고른 행 떼기](#고른-행-떼기) |
| 표 안에 새 행을 적어 객체 만들기 | [화면에서 새 행 적기](#화면에서-새-행-적기) |
| 표 안에 이름을 적어 있는 객체 붙이기 | [이름을 적어 찾기](#이름을-적어-찾기-lookupjpo) |
| 다른 부모로 옮기기, 순서 바꾸기 | [잘라내기, 붙이기, 순서 바꾸기](#잘라내기-붙이기-순서-바꾸기) |

샘플: [04_structure_browser.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/04_structure_browser.mql), [XX_MyPartAddProcess.jsp](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartAddProcess.jsp), [XX_MyPartRemoveProcess.jsp](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartRemoveProcess.jsp), [XX_MyPartStructure_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartStructure_mxJPO.java)

## 검색해서 붙이기

툴바 단추로 검색 팝업을 열고, 고른 객체를 JSP 에서 연결합니다. 편집 화면이 아니어도 됩니다.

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

`objectId` 는 화면의 기준 객체, `emxTableRowId` 는 검색에서 고른 행입니다. 연결한 뒤 화면을 다시 열어 새 행을 보여 줍니다. 검색이 팝업 창으로 열릴 때의 예제이고, 새 검색 화면에서도 연 창을 그대로 찾는지는 서버에서 확인합니다. <Badge type="danger" text="검증 필요" />

### 펼친 상태를 유지하며 추가하기

화면을 다시 열면 펼쳐 둔 것이 접힙니다. 그대로 두고 행만 더하려면 다시 여는 줄 대신 `addToSelected` 를 부릅니다.

```js
const xml = `<mxRoot><action>add</action><data status="committed">
    <item oid="${childId}" relId="${relId}" pid="${parentId}"/>
</data></mxRoot>`;
opener.emxEditableTable.addToSelected(xml);
```

| 자리 | 넣을 값 |
| --- | --- |
| `status` | `committed` 는 이미 연결한 행. `pending` 은 화면에만 더하고, 사용자가 적용을 누를 때 저장 |
| `oid`, `relId` | 새 자식의 객체 id, 연결 id |
| `pid` | 부모의 **객체 id**. 체크한 행의 객체 id 와 같아야 하고, 체크한 행이 없으면 루트의 id 여야 함 |
| `relType` | 관계의 심볼릭 이름. `pending` 일 때 저장할 관계 |

평면 목록에서는 `addToSelected` 가 아무 일도 하지 않습니다. 평면 목록이나 루트가 여러 개인 화면에 맨 위 행을 더할 때는 `addToSelectedMultiRoot(xml)` 을 씁니다.

## 고른 행 떼기

체크한 행을 숨은 프레임으로 보내 연결을 끊고, 화면에서 그 행만 지웁니다.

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

`emxTableRowId` 는 `relId|objectId|parentId|rowId` 형식이라 첫 칸이 연결 id 입니다. `removeRowsSelected` 는 이 값을 그대로 받아 **화면에서만** 지웁니다.

## 화면에서 새 행 적기

편집 화면에서 빈 행을 더해 값을 적고, 적용을 누르면 JPO 가 객체를 만들고 연결합니다.

1. URL 에 `insertNewRow=true` 와 `connectionProgram` 을 줍니다.

```text
...&editLink=true&insertNewRow=true&connectionProgram=XX_MyPartStructure:connectMyParts
```

2. 새 행에서 꼭 적어야 하는 열에 `Add Input Type` 을 줍니다.

```text
column
    name 'Name'
    businessobject 'name'
    setting 'Add Input Type' 'textbox'
```

| 열 setting | 값 | 하는 일 |
| --- | --- | --- |
| `Add Input Type` | `textbox`, `combobox`, `listbox` ... | 새 행의 입력 칸. 이 열은 필수가 되어 비우면 저장되지 않음 |
| `Default Program`, `Default Function` | JPO | 새 행의 기본값. 스키마의 기본값보다 먼저 씀 |
| `autoNumber` | `type_MyPart` | 이름 열에서 채번 규칙을 고르게 함 |

### connectionProgram 만들기

추가, 새 행, 잘라내기, 순서 변경을 한 메서드가 받습니다. 부모마다 한 번씩 불립니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#connection{java}

| 받는 키 | 내용 |
| --- | --- |
| `parentOID` | 부모 객체 id. `objectId` 에도 같은 값이 들어 있음 |
| `contextData` | 바뀐 자식들. `UITableIndented.getChangedRowsMapFromElement` 로 행 목록으로 바꿈 |
| `paramMap` | 요청 파라미터 |

`getChangedRowsMapFromElement` 가 돌려주는 행입니다.

| 키 | 내용 |
| --- | --- |
| `markup` | `add` (있는 객체 붙임), `new` (새로 적은 행), `cut` (떼어 냄), `resequence` (순서 바꿈) |
| `childObjectId` | 자식 객체 id. `new` 는 아직 비어 있음 |
| `relId` | 연결 id. `cut` 과 `resequence` 는 지금 연결. 복사하거나 잘라내 붙인 `add` 는 **원래 있던 곳** 의 연결. 검색하거나 찾아서 더한 `add` 와 `new` 는 비어 있음 |
| `rowId` | 화면의 행 번호. 돌려줄 때 그대로 담음 |
| `columns` | 열 이름과 적은 값 |

돌려줄 때는 `Action` 에 `success`, `changedRows` 에 처리한 행을 담습니다. 새 객체 id 와 연결 id 를 화면에 알려 주는 것이라 빠뜨리면 그 행을 이어서 고칠 수 없습니다. 실패하면 예외를 던지거나 `Action` 에 대문자로 `ERROR` 를 넣습니다. 둘 다 저장 전체를 되돌립니다.

::: tip connectionProgram 이 없어도 되는 경우
`pending` 으로 더한 행, 잘라내기와 붙이기는 `connectionProgram` 이 없으면 프레임워크가 관계 연결과 해제를 대신합니다. 새 객체를 만들거나 연결할 때 따로 할 일이 있으면 직접 만듭니다.
:::

## 이름을 적어 찾기: lookupJPO

빈 행에 이름을 적고 찾기 단추를 누르면, JPO 가 맞는 객체를 찾아 행을 채웁니다. 적용을 누르면 `add` 로 저장됩니다.

1. URL 에 `lookupJPO=XX_MyPartStructure:lookupMyParts` 를 더합니다.
2. 찾는 조건이 되는 열에 `Lookup Input Type` 을 줍니다. 이 열은 필수가 됩니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#lookup{java}

`objectList` 의 행은 열 이름과 적은 값을 담은 Map 입니다. 돌려줄 목록은 **받은 것과 개수와 순서가 같아야** 합니다. 찾은 행은 `id`, 못 찾은 행은 `Error` 에 알림 글자를 넣습니다. 개수가 다르면 결과를 통째로 버립니다.

## 잘라내기, 붙이기, 순서 바꾸기

편집 화면의 편집 메뉴에 있는 기능입니다. 어떤 관계까지 허용할지 URL 로 정합니다.

| 파라미터 | 허용하는 것 |
| --- | --- |
| `editRelationship` | 잘라내기와 붙이기. 심볼릭 이름을 쉼표로 여러 개 |
| `resequenceRelationship` | 같은 부모 안에서 순서 바꾸기. `connectionProgram` 도 있어야 함 |

`expandProgram` 으로 펼친 화면은 행의 `allowEdit` 을 먼저 봅니다. 잘라내기는 그 행, 붙이기는 부모 행의 값입니다.

| `allowEdit` | 동작 |
| --- | --- |
| `true` | 허용 |
| `false` | 막음 |
| 없음 | 위 파라미터의 관계와 맞으면 허용 |

`connectionProgram` 이 있으면 잘라내기는 이 검사를 모두 건너뜁니다. 붙이기는 `allowEdit` 이 `false` 일 때만 막고, 없으면 관계를 보지 않고 허용합니다. 막아야 할 행은 JPO 에서 다시 확인합니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 연결했는데 새 행이 안 보인다 | `refreshStructureWithOutSort` 는 있는 행의 값만 다시 읽음. 화면을 다시 열거나 `addToSelected` 를 씀 |
| `addToSelected` 를 불러도 조용하다 | 평면 목록이거나, `pid` 가 체크한 행의 객체 id 와 다름 |
| 저장한 새 행을 다시 고치면 오류가 난다 | `changedRows` 에 `oid`, `relid`, `rowId`, `markup` 을 담지 않음 |
| 적은 이름을 다 못 찾는다 | `lookupJPO` 가 찾은 것만 돌려줌. 못 찾은 행도 `Error` 로 자리를 채움 |
| 빈 행 단추가 없다 | `insertNewRow=true` 가 없음. 편집 화면에서만 보임 |
