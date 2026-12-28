# 폼 만들기: 생성 화면부터 <Badge type="info" text="원본 분석" />

가장 간단한 생성 화면에서 시작해 필요한 기능을 하나씩 추가합니다. 필드 종류와 setting 전체는 [webform](/ui-components/webform) 에 있습니다.

샘플: [05_form_recipes.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/05_form_recipes.mql), [XX_MyPartForm.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartForm.js), [XX_MyPartForm_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartForm_mxJPO.java)

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 객체를 만드는 화면 열기 | [가장 간단한 생성 화면](#가장-간단한-생성-화면) |
| 이름을 자동으로 정하기 | [이름, 타입, policy](#이름-타입-policy) |
| 잘못 입력한 값을 막기 | [값 확인하기](#값-확인하기) |
| 대분류를 고르면 소분류 목록을 바꾸기 | [필드끼리 연동하기](#필드끼리-연동하기) |
| 다른 객체를 검색해서 고르기 | [검색해서 고르는 필드](#검색해서-고르는-필드) |
| 만든 뒤 연결하거나 값을 더 넣기 | [생성 뒤 처리](#생성-뒤-처리) |
| 화면의 필드를 JavaScript 로 다루기 | [폼 JavaScript](/ui-components/form-js) |

## 가장 간단한 생성 화면

form 하나와 그것을 여는 command 하나면 됩니다. JPO 는 필요 없습니다.

```text
add form 'XX_MyPartSimple' web
    field
        name 'Description'
        label 'emxFramework.Basic.Description'
        businessobject 'description'
        setting 'Registered Suite' 'Framework'
        setting 'Field Type'       'basic'
        setting 'Input Type'       'textarea'
;
```

```text
${COMMON_DIR}/emxCreate.jsp?type=type_MyPart&policy=policy_MyPart&form=XX_MyPartSimple&nameField=autoname&submitAction=refreshCaller
```

두 번째 코드 블록은 command 의 `href` 입니다. command 에 `Target Location` `slidein` 을 적으면 오른쪽에서 밀려 나오는 패널(슬라이드인)에 열립니다.

- `description` 과 객체의 attribute 필드는 프레임워크가 저장합니다. attribute 값을 더 받으려면 `businessobject '$<attribute[attribute_X].value>'` 필드를 추가하기만 하면 됩니다.
- `Editable` 은 적지 않아도 됩니다. `false` 로 적은 필드만 읽기 전용입니다.
- 화면을 연 객체 아래에 새 객체를 연결하려면 URL 에 `relationship=relationship_MyPartStructure&direction=from` 을 추가합니다. 화면을 연 객체에서 새 객체 쪽으로 연결됩니다. `direction=to` 는 반대 방향입니다.

## 이름, 타입, policy

이름, 타입, policy 필드는 form 에 정의하지 않아도 URL 파라미터에 따라 화면에 추가됩니다.

| 파라미터 | 화면 |
| --- | --- |
| `nameField=keyin` | 이름을 직접 입력함 (기본) |
| `nameField=autoname` | 이름 입력란이 없음. 타입의 자동 번호 규칙에 시리즈가 있으면 시리즈를 고르는 콤보박스가 표시됨 |
| `nameField=both` | 이름 입력란과 자동 번호 체크박스. `autoNameChecked=true` 면 처음부터 체크됨 |
| `type=type_A,type_B` | 타입을 고르는 콤보박스 |
| `typeChooser=true` | 타입 선택 창을 여는 버튼 |
| `policy=policy_A` | 처음에 선택되어 있을 policy 하나. 타입의 policy 가 둘 이상이면 모두 콤보박스에 표시됨 |
| `policy=policy_A&showPolicy=false` | policy 필드를 숨김 |
| `vaultChooser=true` | vault 선택 입력란 |

::: warning 타입을 바꾸면 입력하던 값이 사라집니다
생성 화면에서 타입을 바꾸면 화면이 새로 열립니다. 사용자가 타입을 고르는 화면이라면 타입 필드를 맨 위에 두어 먼저 고르게 합니다.
:::

## 기본값

setting `Default` 를 적으면 생성 화면을 열 때 그 값이 입력되어 있습니다. attribute 필드는 적지 않아도 attribute 정의의 기본값이 입력되고, 둘 다 있으면 `Default` 가 우선합니다.

```text
setting 'Default' '1'
```

## 값 확인하기

간단한 검사는 setting 만으로 됩니다. 저장 버튼을 누를 때 검사하고, 통과하지 못하면 저장하지 않습니다. 저장 버튼은 생성 화면에서는 **확인** 과 **적용** (URL 에 `showApply=true` 를 적었을 때만 표시), 편집 화면에서는 **완료** 입니다.

| setting | 값 | 통과 조건 |
| --- | --- | --- |
| `Required` | `true` | 비어 있지 않음 |
| `format` | `numeric`, `integer` | 숫자, 정수임 |
| `Validate Type` | `Name`, `Basic`, `Restricted` | 금지 문자가 없음. 금지 문자는 `emxSystem.properties` 의 `emxFramework.Javascript.NameBadChars` (`Name`), `emxFramework.Javascript.BadChars` (`Basic`, `Restricted`) 에 적힌 문자. OOTB 의 `BadChars` 는 비어 있어 `Name` 만 효과가 있음. `Input Type` 이 `textbox`, `textarea` 인 필드만 검사 |
| `Validate` | JS 함수 이름 | 직접 만든 함수가 `true` 를 반환함 |

`Validate` 함수는 인자가 없고 `this` 가 입력란입니다. 경고 메시지는 함수가 직접 띄웁니다.

<<< @/../UIComponentSample/XX_MyPartForm.js#validate{js}

### 함수를 넣을 파일

[`emxFrameworkCustom.properties`](/properties/system-settings#emxframeworkcustom-properties) 에 파일을 등록합니다. **생성 화면과 편집 화면의 키가 다릅니다.**

```text
emxXXMyApp.UIForm.Create.ValidationFile = XX_MyPartForm.js
eServiceSuiteXXMyApp.UIForm.ValidationFile = XX_MyPartForm.js
```

| 화면 | 키 |
| --- | --- |
| 생성 (`emxCreate.jsp`) | `emx이름.UIForm.Create.ValidationFile` |
| 편집 (`emxForm.jsp?mode=edit`). 보기 화면은 읽지 않음 | `eServiceSuite이름.UIForm.ValidationFile` |
| 표 (`emxIndentedTable.jsp`) | `eServiceSuite이름.UIFreezePane.ValidationFile` |

- 키의 `이름` 자리에는 화면 URL 의 `suiteKey` 값을 적습니다. command 로 열면 그 command 의 `Registered Suite` 가 `suiteKey` 로 전달됩니다.
- 파일은 `eServiceSuite이름.Directory` 에 적은 폴더에 둡니다. 파일이 여러 개면 쉼표로 이어 적고, 다른 폴더의 파일은 `../` 로 시작하는 경로로 적습니다.
- `.js` 파일은 두 화면에 같은 파일을 등록할 수 있습니다. `.jsp` 파일은 화면마다 읽는 방법이 달라 함께 쓸 수 없습니다. 편집 화면은 JSP 의 출력을 페이지에 그대로 넣으므로 `<script>` 태그가 있어야 하고, 생성 화면은 `<script src>` 로 읽으므로 태그가 있으면 안 됩니다.

## 필드끼리 연동하기

대분류(Category)를 고르면 소분류(SubCategory) 목록을 다시 만드는 예입니다. 세 가지가 필요합니다.

**1. 필드 설정.** 값을 고르는 대분류에 `OnChange Handler`, 목록이 바뀌는 소분류에 `Reload Program` 을 적습니다.

```text
field
    name 'Category'
    ...
    setting 'Input Type'       'combobox'
    setting 'OnChange Handler' 'onMyCategoryChange'
field
    name 'SubCategory'
    ...
    setting 'Input Type'       'combobox'
    setting 'Range Program'    'XX_MyPartForm'
    setting 'Range Function'   'getSubCategoryRange'
    setting 'Reload Program'   'XX_MyPartForm'
    setting 'Reload Function'  'reloadSubCategory'
```

**2. JavaScript.** 대분류 값이 바뀌면 `emxFormReloadField` 로 소분류 필드를 다시 읽습니다. `toggleMyNote` 는 비고 필드를 보이거나 숨기는 함수이며 [필드 숨기기](/ui-components/form-js#필드-숨기기) 에서 설명합니다.

<<< @/../UIComponentSample/XX_MyPartForm.js#change{js}

**3. JPO.** 화면에 입력된 값은 `fieldValues` Map 으로 전달됩니다. 키는 필드 이름입니다.

<<< @/../JPOSample/XX_MyPartForm_mxJPO.java#reload{java}

- `RangeValues` 는 저장할 값, `RangeDisplayValues` 는 화면에 표시할 텍스트입니다. 개수가 다르면 `RangeValues` 를 화면에도 표시합니다.
- `SelectedValues` 와 `SelectedDisplayValues` 는 다시 읽은 뒤 선택할 값입니다. 선택할 값이 없어도 `""` 로 넣습니다.
- 화면을 처음 열 때의 목록은 `Range Function` 이 만듭니다. 샘플은 빈 값 하나만 반환합니다. 편집 화면에서 저장된 값이 목록에 없으면 프레임워크가 그 값을 목록에 추가합니다.

::: warning 빈 목록을 반환하면 이전 목록이 남습니다
`RangeValues` 가 비어 있으면 화면은 선택지를 지우지 않습니다. 목록을 비우려면 빈 문자열 하나를 담은 목록(`new StringList("")`)을 반환합니다.
:::

메서드에 전달되는 키 전체는 [다시 읽기](/jpo/args#다시-읽기-reload-function) 에 있습니다.

## 검색해서 고르는 필드

`range` 에 검색 화면의 URL 을 적으면 입력란 옆에 `...` 버튼이 생깁니다.

```text
field
    name 'Supplier'
    label 'emxXXMyApp.Label.Supplier'
    range '${COMMON_DIR}/emxFullSearch.jsp?field=TYPES=type_Company&table=APPOrganizationSummary&selection=single&showInitialResults=true'
    setting 'Registered Suite'    'XXMyApp'
    setting 'Field Type'          'basic'
    setting 'Input Type'          'textbox'
    setting 'Type Ahead Mapping'  'NAME'
    setting 'Show Clear Button'   'true'
```

고른 객체의 정보는 입력란 세 개에 나뉘어 들어가고, 저장할 때 함께 전달됩니다. `Supplier` 는 field 의 `name` 입니다.

| 입력란 | 내용 |
| --- | --- |
| `Supplier` | 저장 값. 고른 객체의 이름 |
| `SupplierDisplay` | 화면에 표시되는 텍스트. 보통 이름이고, 사람은 전체 이름, 조직은 Title |
| `SupplierOID` | 고른 객체의 id |

검색 URL 의 `submitURL` 로 결과를 처리할 JSP 를 따로 정하면, 입력란에 들어가는 값도 그 JSP 가 정합니다.

### 입력 시 자동 완성

`emxFullSearch.jsp` 나 `emxTypeChooser.jsp` 를 여는 필드는 setting 을 따로 적지 않아도 직접 입력과 자동 완성이 켜져 있습니다. 입력하는 동안 같은 검색 조건으로 찾은 결과를 목록으로 보여 줍니다.

| setting | 값 | 설명 |
| --- | --- | --- |
| `TypeAhead` | `false` | 자동 완성과 직접 입력을 끔. 값은 `...` 버튼으로만 고름 |
| `Type Ahead Mapping` | `NAME`, `LABEL` ... | 입력한 텍스트와 비교하고 목록에 표시할 검색 필드. 쉼표로 여러 개. 적지 않으면 `NAME` |
| `Type Ahead Validate` | `false` | 목록에 없는 값도 저장함. 적지 않으면 목록에 있는 값만 받음 |

마지막 setting 의 이름은 `Type Ahead Validation` 이 아니라 `Type Ahead Validate` 입니다. 이름을 다르게 적으면 오류 메시지 없이 적용되지 않습니다.

### 다른 필드 값으로 검색 좁히기

검색 URL 에 `fieldProgram=JPO이름:메서드` 를 추가하면 그 메서드가 검색 조건을 만듭니다. 메서드는 화면에 입력된 값을 `fieldValues` 로 받아 검색 조건 문자열을 반환합니다. `...` 버튼으로 열 때와 자동 완성할 때 모두 호출됩니다.

```java
@com.matrixone.apps.framework.ui.ProgramCallable
public String getSupplierQuery(Context context, String[] args) throws Exception {
    Map programMap = (Map) JPO.unpackArgs(args);
    Map fieldValues = (Map) programMap.get("fieldValues");
    String category = (String) fieldValues.get("Category");
    return "Electric".equals(category) ? "TYPES=type_MyElectricSupplier" : "TYPES=type_Company";
}
```

URL 에 `field` 도 있으면 반환한 문자열이 `field` 값 뒤에 `:` 로 이어집니다. 이때 메서드는 추가할 조건만 반환합니다.

### 텍스트 입력란의 자동 완성

일반 텍스트 입력란은 예전에 입력한 값을 자동 완성 목록으로 보여 줍니다. 끄려면 `TypeAhead` `false` 를 적습니다. 자동 완성 목록을 JPO 로 직접 만들려면 `TypeAhead Program`, `TypeAhead Function` 을 적고 `emxTypeAhead` 를 상속합니다.

```java
public class ${CLASSNAME} extends ${CLASS:emxTypeAhead} {

    public ${CLASSNAME}(Context context, String[] args) throws Exception {
        super(context, args);
    }

    @com.matrixone.apps.framework.ui.ProgramCallable
    public String suggestNote(Context context, String[] args) throws Exception {
        String typed = (String) JPO.unpackArgs(args);
        addValue(typed + " A", typed + " A");
        addValue(typed + " B", typed + " B");
        return toXML();
    }
}
```

`addValue(표시 텍스트, 저장 값)` 으로 항목을 하나씩 추가하고 `toXML()` 의 결과를 반환합니다. 두 글자 이상 입력하면 호출되며, 글자 수는 setting `TypeAhead Character Count` 로 바꿉니다.

## 생성 뒤 처리

**확인** 이나 **적용** 을 누르면 아래 순서로 처리합니다. 전체가 한 트랜잭션이라 중간에 실패하면 객체도 만들어지지 않습니다.

```text
1. 객체 생성        createJPO 가 있으면 그 메서드
2. 필드 값 저장     description, 객체의 attribute, Update Program 이 있는 필드
3. 연결             URL 의 relationship, direction
4. postProcessURL → postProcessJPO
5. 커밋한 뒤 submitAction
```

연결의 attribute(수량 등)나 다른 객체와의 연결은 2에서 저장되지 않습니다. 샘플은 `businessobject` 식이 없는 필드로 값을 입력받아 `postProcessJPO` 에서 저장합니다. 입력한 값은 `requestMap` 에 필드 이름을 키로 들어 있습니다.

<<< @/../JPOSample/XX_MyPartForm_mxJPO.java#after{java}

- `newObjectId` 는 새 객체, `relId` 는 3에서 만든 연결입니다. 두 `objectId` 의 차이와 반환할 값은 [postProcessJPO](/jpo/args#postprocessjpo) 에 있습니다.
- `createJPO` 를 쓰더라도 필드 값은 프레임워크가 2에서 저장합니다. 객체를 만들고 그 id 를 Map 의 `id` 에 넣어 반환하면 됩니다. 생성을 중단하려면 Map 에 `ErrorMessage` 를 넣어 반환합니다. 그 문자열이 오류 메시지로 표시됩니다.

### 끝난 뒤의 화면: submitAction

| 값 | 동작 |
| --- | --- |
| `refreshCaller` | 호출한 화면을 새로고침 |
| `refreshCallerParent` | 호출한 화면의 부모 화면을 새로고침 |
| `treeContent` | 새 객체를 content 영역에 엶 |
| `treePopup` | 새 객체를 팝업으로 엶 |
| 없음 | 만든 객체의 타입, 이름, 리비전을 메시지로 알리기만 함 |

## 편집 화면에서 다른 점

같은 form 을 `emxForm.jsp?mode=edit` 로 열 수 있지만 몇 가지가 다릅니다.

| | 생성 | 편집 |
| --- | --- | --- |
| JavaScript 함수 파일을 등록하는 키 | `emx이름.UIForm.Create.ValidationFile` | `eServiceSuite이름.UIForm.ValidationFile` |
| `Update Program` | 고칠 수 있는 필드마다 호출됨. 값이 비어 있어도 호출됨 | 값이 바뀐 필드만 호출됨 (`listbox` 는 항상) |
| `Group Holder`, `ClassificationPaths` 필드 | 쓸 수 없음 | 쓸 수 있음 |
| `postProcessJPO` 가 반환하면 커밋되는 `Action` | `continue`, `success` | `continue` |

편집 화면은 `submitAction` 을 적지 않아도 저장한 뒤 content 영역의 화면을 새로고침합니다. 팝업이나 슬라이드인으로 연 편집 화면은 닫히고, 상세 화면의 편집 버튼으로 전환한 편집 화면은 보기 화면으로 돌아갑니다. 목록에서 슬라이드인으로 편집 화면을 열 때는 `submitAction=refreshCaller` 를 적습니다. content 영역 전체가 아니라 호출한 목록만 새로고침됩니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 생성 화면에서만 JS 함수를 찾지 못함 | 파일을 편집 화면용 키에만 등록함. `emx이름.UIForm.Create.ValidationFile` 에도 등록 |
| 생성 화면에 지원하지 않는 설정이라는 경고가 표시됨 | 생성 화면이 지원하지 않는 `Field Type` 이 있음 (`Group Holder`, `ClassificationPaths` 등) |
| 생성할 때 "필드의 업데이트 프로그램이 정의되지 않았습니다" (`Update program is not defined`) 오류가 표시됨 | `Field Type` 이 `program` 인 필드에 `Update Program` 이 없음. 보여 주기만 할 필드면 `Editable` `false` 를 적음 |
| 생성할 때 수량이 저장되지 않음 | `relationship` 식 필드는 생성 화면에서 저장되지 않음. `postProcessJPO` 에서 저장 |
| 소분류 목록이 바뀌지 않음 | `Reload Function` 이 빈 목록을 반환했거나, 메서드에 `@ProgramCallable` 이 없음 |
| 소분류 목록에 표시 텍스트 대신 저장 값이 표시됨 | 반환 Map 의 키 `RangeDisplayValues` 를 `RangeDisplayValue` 로 잘못 적음 |
| 새 객체가 만들어지지 않고 메시지만 표시됨 | `postProcessJPO` 가 반환한 Map 에 `Message` 만 있고 `Action` 이 없음 |
