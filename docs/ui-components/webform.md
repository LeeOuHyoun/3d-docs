# webform (상세, 편집, 생성 화면) <Badge type="info" text="원본 분석" />

**webform** (MQL 이름은 `form`) 은 객체 하나의 화면에 보일 필드(field)를 정의하는 관리 객체입니다. 같은 form 을 `emxForm.jsp` 로 열면 **보기 / 편집** 화면, `emxCreate.jsp` 로 열면 **생성** 화면이 됩니다. 필드를 정의하는 방법은 table 의 column 과 거의 같고, 배치용 필드 종류(섹션 제목, 빈 행)가 더 있습니다.

처음 만든다면 [폼 만들기](/ui-components/form-recipes) 부터 봅니다. 화면의 JavaScript 는 [폼 JavaScript](/ui-components/form-js) 에 있습니다.

샘플: [03_webform_portal.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/03_webform_portal.mql)

## form 정의

```text
add form 'type_XX_MyPart' web
    field
        name 'Name'
        label 'emxFramework.Basic.Name'
        businessobject '$<name>'
        setting 'Field Type' 'basic'
        setting 'Editable'   'false'
    field
        name 'Description'
        label 'emxFramework.Basic.Description'
        businessobject 'description'
        setting 'Field Type' 'basic'
        setting 'Input Type' 'textarea'
        setting 'Editable'   'true'
    field
        name 'XX_Grade'
        label 'emxXXMyApp.Label.Grade'
        businessobject '$<attribute[attribute_XX_Grade].value>'
        setting 'Field Type' 'attribute'
        setting 'Admin Type' 'attribute_XX_Grade'
        setting 'Input Type' 'combobox'
        setting 'Required'   'true'
        setting 'Editable'   'true'
;
add property form_type_XX_MyPart on program eServiceSchemaVariableMapping.tcl to form 'type_XX_MyPart';
```

- `web` 을 붙여 만듭니다 (`add form 이름 web`). `del form`, `print form` 에는 붙이지 않습니다.
- 상세 화면용 form 의 이름은 OOTB 처럼 `type_타입` 으로 짓는 경우가 많습니다. 이름이 같은 객체 트리용 menu 와는 별개의 관리 객체입니다.
- field 절(`name`, `label`, `businessobject`, `relationship`, `range`, `update`, `href`, `alt`)의 뜻은 table column 과 같습니다. [column 절](/ui-components/table#column-절)

## 필드 종류: Field Type

표의 "사용 횟수" 는 한 프로젝트의 화면 정의(MQL)에서 그 값이 나온 횟수입니다. 실무에서 자주 쓰는 값인지 가늠하는 참고값입니다.

| 값 | 의미 | 함께 쓰는 setting | 사용 횟수 |
| --- | --- | --- | --- |
| `attribute` | attribute 값. 편집할 때 고를 선택지(range)는 attribute 정의에서 가져옴 | `Admin Type` `attribute_X` | 453 |
| `basic` | 객체의 기본 정보. `name`, `description`, `owner`, `type`, `policy`, `current` | `Admin Type` `Type` / `Policy` ... | 173 |
| `programHTMLOutput` | JPO 가 HTML 을 반환함 | `program`, `function` | 71 |
| `program` | JPO 가 문자열을 반환함 | `program`, `function` | 19 |
| `Section Header` | 섹션 제목 행 | `Section Level` `1` (큰 제목, 기본) / `2` (작은 제목) | 44 |
| `Section Separator` | 빈 행. 필드 사이를 띄움 | - | 1 |
| `Group Holder` | 바로 다음 N 개 필드를 한 행에 놓는 예전 방식. 생성 화면에서는 지원하지 않음. 지금은 `Group Name` setting 을 씀 ([배치](#배치)) | `Group Count` `2` | 5 |
| `Dynamic` | 필드 여러 개를 JPO 로 만듦 | `Dynamic Field Program`, `Dynamic Field Function` | 4 |
| `Dynamic Attributes` | 타입의 attribute 를 모두 필드로 추가함. hidden attribute 와 form 에 따로 정의한 attribute 는 빠짐 | `Create Exclude`, `Edit Exclude`, `View Exclude` (각 화면에서 뺄 attribute 의 심볼릭 이름. 쉼표로 여러 개) | 2 |
| `ClassificationPaths` | 객체가 분류된 경로 (라이브러리). 생성 화면에서는 지원하지 않음 | - | 2 |

JPO 필드의 메서드는 **현재 객체 하나** 의 값을 반환합니다 (table 열처럼 행 목록을 받지 않음). [JPO](/jpo/)

## 편집 setting

| setting | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `Editable` | `true` (기본) / `false` | 편집 화면과 생성 화면에서 고칠 수 있는지 | 492 |
| `Required` | `true` | 필수 입력. 라벨이 붉은 기울임꼴로 표시되고, 비어 있으면 저장되지 않음 | 185 |
| `Input Type` | `textbox`, `textarea`, `combobox`, `listbox`, `checkbox`, `radiobutton`, `listboxmanual` | 편집 입력란 형태. 적지 않으면 `textbox` (boolean attribute 는 `checkbox`) | 351 |
| `Range Program`, `Range Function` | JPO | 선택지를 만드는 메서드. `field_choices` (저장 값) 와 `field_display_choices` (표시 텍스트) 를 담은 Map 을 반환 | 44 |
| `Update Program`, `Update Function` | JPO | 저장을 직접 처리 | 44 |
| `Edit Access Program`, `Edit Access Function` | JPO | 편집 가능 여부 | 1 |
| `Validate` | JS 함수 이름 | 저장하기 전에 값 검사. 인자는 없고 `this` 가 입력란. `true` 를 반환하면 통과. [함수를 넣을 파일](/ui-components/form-recipes#함수를-넣을-파일) 을 등록하는 키가 생성 화면과 편집 화면에서 다름 | 12 |
| `OnChange Handler` | JS 함수 이름 (`;` 로 여러 개) | 값이 바뀌면 실행 | 23 |
| `On Change Handler` | JS 함수 이름 (`:` 로 여러 개) | 하는 일은 `OnChange Handler` 와 같음. `OnChange Handler` 가 없을 때만 읽는 예전 이름 | 15 |
| `OnFocus Handler` | JS 함수 이름 (`;` 로 여러 개) | 입력란에 포커스가 들어가면 실행 | - |
| `Reload Program`, `Reload Function` | JPO | 다른 필드의 `OnChange Handler` 함수가 `emxFormReloadField` 를 호출하면 실행됨. 이 필드의 값과 선택지를 다시 만듦 | 29 |
| `Show Clear Button` | `true` | 입력란 옆에 값을 비우는 **지우기** 링크 표시 | 96 |
| `format` | `date`, `user`, `numeric`, `integer` | `date` 는 달력으로 입력, `user` 는 사용자 이름을 전체 이름으로 표시, `numeric` 과 `integer` 는 저장하기 전에 숫자, 정수인지 검사 | 60 |
| `Calendar Program`, `Calendar Function` | JPO | 달력의 휴일 표시 | 11 |
| `Allow Manual Edit` | `true` | `range` 로 선택 화면을 여는 입력란에 직접 입력도 허용. `emxFullSearch.jsp` 와 `emxTypeChooser.jsp` 를 여는 필드는 적지 않아도 직접 입력할 수 있음. 막으려면 `TypeAhead` `false` 를 적음 | 6 |
| `Hide Label` | `true` | 라벨을 표시하지 않음 | 7 |
| `Field Size` | 숫자 (기본 20) | `textbox` 의 너비 (글자 수) | 4 |
| `Remove Range Blank` | `true` | 편집 화면의 `combobox` 에 빈 선택지를 넣지 않음. 생성 화면에서는 지원하지 않음 | 1 |

::: warning OnChange Handler 와 On Change Handler
form 은 `OnChange Handler` (`;` 구분)를 먼저 읽고, 없을 때만 `On Change Handler` (`:` 구분)를 읽습니다. 둘을 함께 적으면 `On Change Handler` 는 실행되지 않습니다. table 은 `On Change Handler` 만 읽습니다.
:::

### 선택 화면을 여는 필드 (range URL)

`range` 절에 URL 을 적으면 입력란 옆에 `...` 버튼이 생기고, 누르면 그 화면이 팝업으로 열립니다. 거기서 고른 값이 입력란에 들어갑니다.

```text
field
    name 'XX_Supplier'
    label 'emxXXMyApp.Label.Supplier'
    range '${COMMON_DIR}/emxFullSearch.jsp?field=TYPES=type_Company&table=APPOrganizationSummary&selection=single&showInitialResults=true'
    setting 'Field Type'        'basic'
    setting 'Input Type'        'textbox'
    setting 'Show Clear Button' 'true'
    setting 'Update Program'    'XX_MyPartUI'
    setting 'Update Function'   'connectSupplier'
```

| 화면 | 쓰임 |
| --- | --- |
| `emxFullSearch.jsp?field=TYPES=type_X&table=...&selection=single` | 객체 검색. `field=TYPES=type_X:CURRENT=policy_P.state_S` 처럼 상태도 조건으로 줄 수 있음 |
| `emxTypeChooser.jsp?SelectType=single&InclusionList=type_X` | 타입 선택 |
| 직접 만든 JSP | 값을 넣을 입력란의 이름을 `fieldNameActual`, `fieldNameDisplay`, `fieldNameOID` 파라미터로 받음 |

[emxFullSearch 파라미터](/ui-components/url-parameters#emxfullsearch-jsp), [입력 시 자동 완성](/ui-components/form-recipes#입력-시-자동-완성)

## 배치

```text
field
    name 'BasicSection'
    label 'emxXXMyApp.Section.Basic'
    setting 'Field Type'    'Section Header'
    setting 'Section Level' '1'
field
    name 'StartDate'
    ...
    setting 'Group Name' 'PlanDate'
field
    name 'EndDate'
    ...
    setting 'Group Name' 'PlanDate'
```

- `Section Header` 필드 뒤에 적은 필드들은 그 섹션 제목 아래에 표시됩니다.
- `Group Name` 값이 같은 필드를 이어서 적으면 한 행에 나란히 놓입니다. 보기, 편집, 생성 화면에 모두 적용됩니다. 사이에 다른 필드가 있으면 묶이지 않습니다.
- `Group Holder` 와 `Group Count` 는 `Group Name` 이 나오기 전 방식입니다. 보기와 편집 화면에서만 동작하므로 새 form 에는 쓰지 않습니다.

## 표시 조건

`Access Expression`, `Access Program` / `Access Function`, `Access Mask` 로 필드를 표시할 조건을 정합니다. 쓰는 방법은 command 와 같고, 생성 화면에서는 `Access Mask` 를 지원하지 않습니다.

라벨과 식은 같고 `name` 과 조건만 다른 필드를 두 개 만들어, 조건에 맞는 하나만 보이게 할 수도 있습니다. 다음은 OOTB `PMCProjectTaskViewForm` 에 있는 두 필드입니다.

```text
field
    name 'NameNoEdit'
    ...
    setting 'Access Expression' "(from[relationship_ShadowGate] ~~ 'true')"
field
    name 'Name'
    ...
    setting 'Access Expression' "(from[relationship_ShadowGate] ~~ 'false')"
```

## emxForm.jsp (보기 / 편집)

```text
${COMMON_DIR}/emxForm.jsp?form=type_XX_MyPart&toolbar=XX_MyPartPropertiesToolbar&formHeader=emxXXMyApp.Header.Properties
```

| 파라미터 | 값 | 설명 |
| --- | --- | --- |
| `form` | form 이름 | 표시할 form. 심볼릭 이름은 쓸 수 없음 |
| `objectId` | 객체 id | 표시할 객체. 트리나 포털 안에서 열면 자동으로 붙음 |
| `mode` | `view` (기본) / `edit` | `edit` 면 편집 화면으로 엶 |
| `toolbar` | menu 이름 | 위쪽 툴바에 표시할 menu. 쉼표로 여러 개 |
| `formHeader` | 문자열 리소스 키 | 화면 제목 |
| `editLink` | `true` | 보기 화면의 툴바에 기본 편집 버튼 추가 |
| `postProcessJPO` | <code>JPO:method</code> | 편집한 값을 저장한 뒤, 커밋하기 전에 실행할 메서드. 값이 있는 Map 을 반환할 때는 `Action` 이 `continue` 여야 커밋됨 |
| `postProcessURL` | URL | 편집한 값을 저장한 뒤, 커밋하기 전에 서버에서 실행할 JSP |
| `preProcessJavaScript` | JS 함수 이름 | 편집 화면을 띄운 직후 실행 |
| `targetLocation` | `slidein` | `Target Location` `slidein` 으로 열면 자동으로 붙음. 보기 화면 아래에도 닫기용 **취소** 버튼이 표시됨 |
| `HelpMarker` | 도움말 키 | 도움말 버튼으로 열 도움말 문서 |

편집용 command 는 보통 같은 form 에 `mode=edit` 를 붙이고 `Target Location` `slidein` 또는 `popup` 으로 엽니다.

## emxCreate.jsp (생성)

```text
${COMMON_DIR}/emxCreate.jsp?type=type_XX_MyPart&policy=policy_XX_MyPart&form=XX_MyPartCreateForm
    &nameField=autoname&header=emxXXMyApp.Header.Create
    &createJPO=XX_MyPartUI:createMyPart&postProcessJPO=XX_MyPartUI:afterCreate
    &submitAction=refreshCaller&suiteKey=XXMyApp
```

| 파라미터 | 값 | 설명 |
| --- | --- | --- |
| `type` | 심볼릭 타입 | 만들 타입 |
| `policy` | 심볼릭 policy | 처음에 선택되어 있을 policy (타입의 policy 가 둘 이상이면 콤보박스로 표시됨) |
| `form` | form 이름 | 입력 필드를 정의한 form |
| `nameField` | `keyin` (기본), `autoname`, `both` | 이름을 정하는 방법. `keyin` 직접 입력, `autoname` 자동 채번, `both` 사용자가 둘 중 고름 |
| `typeChooser` | `true` / `false` | 하위 타입 선택 버튼 표시 |
| `createJPO` | <code>JPO:method</code> | 기본 생성 대신 이 메서드로 생성 |
| `postProcessJPO` | <code>JPO:method</code> | 생성 뒤 실행 (연결, 추가 값 설정) |
| `preProcessJavaScript` | JS 함수 이름 | 화면을 띄운 직후 실행 |
| `submitAction` | `refreshCaller`, `refreshCallerParent`, `treeContent`, `treePopup` | 생성 뒤 동작. 차례로 호출한 화면 새로고침, 그 부모 화면 새로고침, 새 객체를 content 영역에 열기, 새 객체를 팝업으로 열기 |
| `header` | 문자열 리소스 키 | 제목 |
| `slideinType` | `wider` | 슬라이드인에서 라벨을 입력란 위가 아니라 왼쪽에 놓음. 너비는 command 의 `Slidein Width` 로 정하며, 이 setting 을 적으면 자동으로 붙음 |

`submitAction` 을 주지 않으면 만든 객체의 타입, 이름, 리비전을 메시지로 알리기만 하고 호출한 화면은 새로고침하지 않습니다.

::: tip 생성 form 과 상세 form 을 나누는 이유
생성 화면에는 입력할 필드만 필요하고, 상세 화면에는 계산 값이나 연결 정보 필드가 더 들어갑니다. form 하나로 함께 쓰면 필드마다 표시 조건을 적어야 하므로 두 개로 나누는 편이 관리하기 쉽습니다.
:::
