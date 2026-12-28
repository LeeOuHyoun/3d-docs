# table (목록, 구조 브라우저) <Badge type="info" text="원본 분석" />

**table** 은 목록 화면에 보일 열(column)을 정의하는 관리 객체입니다. 어떤 객체를 행으로 보일지는 table 이 아니라 **URL 파라미터**(`program`, `expandProgram`, `relationship`, `inquiry`)로 정합니다. 이 둘을 합쳐 목록을 만드는 JSP 가 `emxIndentedTable.jsp` 이고, 이 화면을 구조 브라우저(Structure Browser, 줄여서 SB)라고 합니다.

색 표시, 합계, 동적 열처럼 자주 하는 일은 [표 열 만들기](/ui-components/table-recipes) 에 예제로 모았습니다.

샘플: [02_table.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/02_table.mql)

## table 정의

```text
add table 'XX_MyPartSummary' system
    column
        name 'Name'
        label 'emxFramework.Basic.Name'
        businessobject 'name'
        href '${COMMON_DIR}/emxTree.jsp'
        setting 'Registered Suite' 'Framework'
        setting 'Show Type Icon'   'true'
        setting 'Target Location'  'popup'
    column
        name 'Title'
        label 'emxFramework.Attribute.Title'
        businessobject '$<attribute[attribute_Title].value>'
        setting 'Field Type' 'attribute'
        setting 'Admin Type' 'attribute_Title'
        setting 'Editable'   'true'
    column
        name 'State'
        label 'emxFramework.Basic.State'
        businessobject 'current'
        setting 'Admin Type' 'State'
        setting 'Field Type' 'basic'
;
add property table_XX_MyPartSummary on program eServiceSchemaVariableMapping.tcl to table XX_MyPartSummary system;
```

- table 은 `system` 을 붙여 만듭니다 (`add table 이름 system`). 붙이지 않으면 지금 로그인한 사용자의 개인 table 이 만들어집니다. 다른 명령(`del`, `print`, `add property ... to table`)에도 `system` 을 붙입니다.
- `column` 다음에 오는 절이 그 열의 정의입니다. 다음 `column` 이 나오면 새 열입니다. 적은 순서가 화면 순서입니다.

### column 절

| 절 | 의미 |
| --- | --- |
| `name` | 열 이름. URL 의 `sortColumnName`, `freezePane` 과 JPO, JavaScript 에서 열을 가리킬 때 씀 |
| `label` | 열 제목 (문자열 리소스 키) |
| `businessobject` (`bus`) | 행 객체에서 읽을 select 식. `name`, `current`, `owner`, `$<attribute[attribute_X].value>` |
| `relationship` (`rel`) | 행의 **연결**에서 읽을 select 식. BOM 의 수량처럼 연결 attribute 를 보일 때 |
| `href` | 셀을 링크로 만듦. 행의 `objectId` 가 자동으로 붙음 |
| `range` | 편집 입력란 옆의 선택 버튼을 누르면 열리는 URL (검색 화면, 선택 화면) |
| `update` | 저장 URL. 구조 브라우저는 읽지 않으므로 비워 둠. 저장은 `Update Program`, `Update Function` setting 으로 정함 |
| `sorttype` | 정렬할 때 값을 비교하는 방식. `alpha`(문자열), `numeric`(숫자), `other`(`Sort Program` JPO). `none` 이거나 적지 않으면 `Sort Type` setting 을 따름. [정렬](/ui-components/table-recipes#정렬) |
| `alt` | 열 제목의 툴팁 |
| `user` | 이 열을 볼 수 있는 사람. role 이나 `'all'` |
| `setting` | 아래 표 |

`Column Type` setting 이 `program` 이나 `programHTMLOutput` 이면 셀 값을 JPO 가 만듭니다. 이때는 `businessobject` 와 `relationship` 을 비워도 됩니다.

## 열 종류: Column Type, Field Type

표의 "사용 횟수" 는 한 프로젝트의 화면 정의(MQL)에서 그 값이 나온 횟수입니다. 실무에서 자주 쓰는 값인지 가늠하는 참고값입니다.

| setting | 값 | 의미 | 사용 횟수 |
| --- | --- | --- | --- |
| `Column Type` | (없음) | `businessobject` / `relationship` select 결과를 보임 | - |
| | `program` | `program` + `function` JPO 가 셀 값(문자열)을 반환함 | 44 |
| | `programHTMLOutput` | JPO 가 셀에 넣을 HTML 을 반환함. 링크, 아이콘처럼 직접 꾸밀 때 | 157 |
| | `icon` | 아이콘만 보이는 열. 그림은 `Column Icon` 에 적고, 누르면 `href` 가 열림 | 19 |
| | `Image` | 객체의 이미지(썸네일) | 2 |
| | `checkbox` | 행을 고르는 체크박스를 표의 원하는 위치에 두는 열. `program` + `function` JPO 가 `false` 를 반환한 행은 체크박스가 비활성화됨. URL `selection` 이 `single` 이나 `multiple` 이면 이 열은 나오지 않음 | 0 |
| | `separator` | 열 사이 구분선 | 4 |
| | `Dynamic` | 열 여러 개를 실행 시점에 만듦 (`Dynamic Column Program`, `Dynamic Column Function`) | 9 |
| `Field Type` | `attribute` | attribute 값이라는 표시. 편집하면 그 attribute 에 바로 저장됨. `Admin Type` 에 심볼릭 이름을 함께 적음 | 304 |
| | `basic` | `name`, `current`, `owner`, `type` 같은 기본 속성 | 101 |
| `Admin Type` | `attribute_X`, `State`, `Type`, `owner` ... | 값을 화면 언어로 번역하는 기준. `State` 는 상태 이름, `Type` 은 type 이름, `attribute_X` 는 그 attribute 의 range 값을 번역함 | 419 |

::: warning Column Type 에 attribute 를 적은 경우
`attribute` 와 `basic` 은 `Field Type` 에 적는 값입니다. `Column Type` 에 적으면 값을 읽지 않아 셀이 비어 있습니다. attribute 열은 `Column Type` 을 적지 않고 `Field Type` `attribute` 와 `Admin Type` `attribute_X` 를 적습니다.
:::

### JPO 열 (program, programHTMLOutput)

```text
column
    name 'XX_Status'
    label 'emxXXMyApp.Label.Status'
    setting 'Column Type' 'programHTMLOutput'
    setting 'program'     'XX_MyPartUI'
    setting 'function'    'getStatusColumn'
    setting 'Sortable'    'false'
    setting 'Export'      'true'
```

- `program` 은 JPO 이름, `function` 은 메서드 이름입니다. 두 setting 이름은 소문자로 적습니다.
- 메서드는 화면에 그릴 행 전체(`objectList`)를 한 번에 받아 행 순서대로 값 목록(`Vector`)을 반환합니다. [JPO](/jpo/)
- JPO 열도 제목을 눌러 정렬할 수 있습니다. 하지만 정렬하려고 모든 행의 값을 JPO 로 만들기 때문에 행이 많으면 느립니다. `programHTMLOutput` 은 HTML 문자열끼리 비교하므로 보이는 값의 순서와 다를 수 있습니다. 이런 열은 `Sortable` 을 `false` 로 적습니다.

## 표시 setting

| setting | 값 | 설명 |
| --- | --- | --- |
| `Width` | 숫자 (px) | 열 너비 |
| `Show Type Icon` | `true` | 셀 값 앞에 타입 아이콘을 표시 |
| `format` | `date`, `user`, `numeric`, `currency`, `UOM`, `email` | 값 형식. `user` 는 사용자 id 를 이름으로 보임 |
| `Display Time` | `true` / `false` | 날짜 뒤에 시간도 표시할지. 적지 않으면 사용자의 환경 설정(Preferences)을 따름 |
| `IgnoreTimeZone` | `true` | 날짜를 사용자 시간대로 바꾸지 않고 저장된 시각 그대로 표시 |
| `Sortable` | `true` / `false` | 열 제목을 눌러 정렬할 수 있는지. 기본은 `true` |
| `Sort Type` | `date`, `integer`, `real`, `string` | 정렬할 때 값을 비교하는 방식. column 절 `sorttype` 이 `alpha` 나 `numeric` 이면 읽지 않음 |
| `Sort Program` | JPO 이름 | column 절이 `sorttype 'other'` 일 때 정렬 비교를 수행할 JPO (`emxSortHTMLAlphaNumericBase` 등) |
| `Auto Filter` | `true` / `false` | 툴바의 필터 아이콘을 누르면 열리는 필터 창에 이 열을 넣을지. [필터](/ui-components/table-recipes#필터) |
| `Export` | `true` / `false` | 엑셀 내보내기에 포함할지. 기본은 포함이고, `programHTMLOutput` 열만 `true` 를 적어야 포함됨 |
| `Printer Friendly` | `true` / `false` | 인쇄 화면에 포함할지 |
| `Group Header` | 문자열 리소스 키 | 이웃한 열들 위에 표시하는 묶음 제목. 같은 키를 적은 이웃 열끼리 묶임 |
| `Style Program` / `Style Function` | JPO | 셀마다 CSS 클래스를 정함 (색 표시) |
| `Alternate OID expression` | select 식 | 링크를 누를 때 행 객체 대신 열 객체. 그 객체의 id 를 읽는 식을 적음 |
| `Alternate Type expression` | select 식 | 아이콘으로 표시할 타입. 그 타입 이름을 읽는 식을 적고 `Show Alternate Icon` 과 함께 씀 |
| `Show Alternate Icon` | `true` | 행 객체의 타입 대신 `Alternate Type expression` 의 타입 아이콘을 표시 |
| `Column Icon` | 이미지 경로 | `icon` 열의 그림 |
| `Hide Mode` | `desktop,Cloud`, `mobile` ... | 이 열을 숨길 환경 |

링크 열의 `Target Location`, `Popup Size`, `Popup Modal` 은 command 와 값이 같습니다. [command, menu](/ui-components/command-menu#여는-위치-target-location)

## 편집 가능한 열

`emxIndentedTable.jsp` 를 편집 모드로 열면(`mode=edit` 또는 툴바의 편집 버튼) `Editable` 이 `true` 인 열을 고칠 수 있습니다.

```text
column
    name 'XX_Grade'
    label 'emxXXMyApp.Label.Grade'
    businessobject '$<attribute[attribute_XX_Grade].value>'
    setting 'Field Type'      'attribute'
    setting 'Admin Type'      'attribute_XX_Grade'
    setting 'Editable'        'true'
    setting 'Input Type'      'combobox'
    setting 'Range Program'   'XX_MyPartUI'
    setting 'Range Function'  'getGradeRange'
    setting 'Update Program'  'XX_MyPartUI'
    setting 'Update Function' 'updateGrade'
    setting 'Edit Access Program'  'XX_MyPartUI'
    setting 'Edit Access Function' 'isGradeEditable'
```

| setting | 값 | 설명 |
| --- | --- | --- |
| `Editable` | `true` / `false` | 편집 가능 여부. 기본은 `false` |
| `Input Type` | `textbox`, `textarea`, `combobox`, `listbox`, `listboxmanual`, `radiobutton`, `checkbox` | 편집 입력란 종류. 적지 않으면 `textbox`. `listboxmanual` 은 목록에서 고르거나 직접 입력함 |
| `Range Program` / `Range Function` | JPO | 선택지 목록. `field_choices` (저장 값), `field_display_choices` (표시 라벨) 를 담은 Map 을 반환함 |
| `Update Program` / `Update Function` | JPO | 저장. 지정하면 기본 저장 대신 이 메서드를 호출 |
| `Edit Access Program` / `Edit Access Function` | JPO | 행마다 편집 가능 여부. 행 순서대로 `"true"` / `"false"` 목록(`StringList`)을 반환함 |
| `Validate` | JS 함수 이름 | 셀을 고친 직후 값 확인. `(값, 행상태)` 로 호출되고 `true` / `false` 를 반환함 |
| `ValidateOnApply` | JS 함수 이름 | 저장할 때 값 확인. `(값, rowId)` 로 호출되고 오류 메시지를 반환함. 문제가 없으면 `''` |
| `On Change Handler` | JS 함수 이름 (`:` 로 여러 개) | 값이 바뀐 뒤 실행. `(값, rowId, 열이름)` 으로 호출됨. 추가한 행을 저장할 때도 호출되고, `true` 를 반환하지 않으면 저장이 멈추므로 항상 `true` 를 반환함 |
| `OnFocus Handler` | JS 함수 이름 (`:` 로 여러 개) | 셀에 포커스가 들어갈 때 실행. `(rowId, 열이름)` 으로 호출됨 |
| `Reload Program` / `Reload Function` | JPO | 다른 셀의 `On Change Handler` 에서 `reloadCell` 을 호출할 때 실행되는 JPO. 이 셀의 값과 선택지를 다시 만듦 |
| `Add Input Type` | `textbox`, `combobox` ... | 화면에서 새 행을 추가할 때 쓰는 입력란. 지정하면 이 열은 필수가 됨 |
| `Lookup Input Type` | `textbox` | 이름을 입력해 기존 객체를 검색할 때 쓰는 입력란. 지정하면 이 열은 필수가 됨 |
| `Data Type` | `numeric` | 숫자 열이라는 표시(오른쪽 정렬, 합계에 사용). 정수·실수 attribute 열과 `format` `numeric` 열에는 자동으로 적용되므로 적지 않아도 됨 |

`Field Type` `attribute` 열은 `Update Program` 이 없어도 바로 저장됩니다. 행 객체의 attribute 와 연결의 attribute 둘 다 그렇습니다. JPO 열과, 연결을 따라가 다른 객체의 값을 읽는 열은 `Update Program` 과 `Update Function` 이 있어야 저장됩니다.

저장 순서, 저장 전후 처리, 값 확인 예제는 [편집과 저장](/ui-components/structure-browser/edit) 에 있습니다.

::: tip Validate 함수를 두는 파일
구조 브라우저는 URL 의 `suiteKey` 앱에 등록한 JS 파일(`eServiceSuite앱.UIFreezePane.ValidationFile`)을 함께 불러오고, `Validate` 등에 적은 함수를 여기에서 찾습니다. command 로 연 화면이면 그 command 의 `Registered Suite` 가 `suiteKey` 입니다. 등록 방법은 [함수를 넣을 파일](/ui-components/structure-browser/edit#함수를-넣을-파일) 에 있습니다.
:::

## emxIndentedTable.jsp

table 정의를 화면으로 만드는 JSP 입니다. 처음이면 [구조 브라우저 시작하기](/ui-components/structure-browser/) 부터 봅니다. 행을 얻는 방법에 따라 URL 이 다릅니다.

| 방식 | URL | 행 |
| --- | --- | --- |
| 평면 목록 | `emxIndentedTable.jsp?table=T&program=JPO:method` | `program` JPO 가 반환한 객체를 한 단계로 보임 |
| 구조 (JPO) | `emxIndentedTable.jsp?table=T&expandProgram=JPO:method&objectId=...` | 행을 펼칠 때마다 `expandProgram` JPO 를 호출해 하위 행을 받음 |
| 구조 (relationship) | `emxIndentedTable.jsp?table=T&relationship=relationship_X&direction=from&objectId=...` | JPO 없이 이 relationship 으로 연결된 객체를 하위 행으로 보임 |

```text
${COMMON_DIR}/emxIndentedTable.jsp?table=XX_MyPartSummary
    &program=XX_MyPartUI:getMyPartList
    &toolbar=XX_MyPartListToolbar
    &selection=multiple
    &header=emxXXMyApp.Header.MyPartList
    &sortColumnName=Name&sortDirection=ascending
    &freezePane=Name
    &suiteKey=XXMyApp
```

(보기 좋게 줄을 나눴지만 실제 `href` 는 한 줄입니다.)

| 파라미터 | 값 | 설명 |
| --- | --- | --- |
| `table` | table 이름 | 열 정의 |
| `program` | <code>JPO:method</code> | 행 목록을 만드는 JPO. 쉼표로 여러 개 적고 `programLabel` 에 라벨 키를 같은 개수로 적으면, 어느 목록을 볼지 고르는 콤보 상자(전체, 진행 중 ...)가 툴바에 생김 |
| `expandProgram` | <code>JPO:method</code> | 행을 펼칠 때 하위 행을 만드는 JPO |
| `toolbar` | menu 이름 (쉼표로 여러 개) | 화면 위쪽 툴바로 쓸 menu. 두 번째부터는 필터용 툴바로 추가됨 |
| `selection` | `multiple`, `single`, `none` | 행 선택 방식. 체크박스, 라디오 버튼, 없음 |
| `header` | 문자열 리소스 키 | 화면 제목 |
| `freezePane` | 열 이름 (쉼표로 여러 개) | 가로로 스크롤해도 왼쪽에 고정할 열. 적지 않으면 첫 열 |
| `sortColumnName`, `sortDirection` | 열 이름, `ascending` / `descending` | 처음 열 때의 정렬 열과 방향 |
| `editLink` | `true` | 툴바에 편집 버튼을 표시. 기본은 표시하지 않음 |
| `mode` | `edit` | 처음부터 편집 모드로 열기 |
| `portalMode` | `true` | 포털 탭 안에서 연 화면이라는 표시. 포털이 자동으로 붙이므로 적지 않음 |

전체 목록: [URL 파라미터](/ui-components/url-parameters#emxindentedtable-jsp)

`program` 메서드는 행마다 `id`(객체 id)를 담은 Map 을 만들어 MapList 로 반환합니다. `expandProgram` 메서드는 각 Map 에 연결 id(`id[connection]`)와 단계(`level`)도 담습니다. 자세한 인자와 반환 형식은 [JPO](/jpo/) 를 봅니다.

::: warning emxTable.jsp
`emxTable.jsp` 는 평면 목록을 만들던 예전 JSP 입니다. 새 화면은 `emxIndentedTable.jsp` 로 만듭니다. 예전 URL 에 `tableType=new` 를 붙이거나 `emxSystem.properties` 의 `emxFramework.Table.Type`(OOTB 값 `classic`)을 `new` 로 바꾸면 `emxTable.jsp` 가 `emxIndentedTable.jsp` 로 넘어갑니다.
:::

::: tip 같은 table 을 여러 화면에 쓰기
table 에는 열 정의만 있으므로 `program` 만 바꿔 여러 command 에서 함께 쓸 수 있습니다. `ENCRevisionSummary` 같은 OOTB table 에 직접 만든 JPO 를 `program` 으로 연결해도 됩니다.
:::
