# 폼 만들기: 생성 화면부터 <Badge type="info" text="원본 분석" />

객체를 만드는 화면을 가장 간단한 모양에서 시작해 하나씩 늘려 갑니다. 필드 종류와 설정 전체는 [webform](/ui-components/webform) 에 있습니다.

샘플: [05_form_recipes.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/05_form_recipes.mql), [XX_MyPartForm.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartForm.js), [XX_MyPartForm_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartForm_mxJPO.java)

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 객체를 만드는 화면을 띄우기 | [가장 간단한 생성 화면](#가장-간단한-생성-화면) |
| 이름을 자동으로 붙이기 | [이름, 타입, policy](#이름-타입-policy) |
| 잘못 적은 값을 막기 | [값 확인하기](#값-확인하기) |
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

두 번째 줄은 command 의 `href` 입니다. command 에 `Target Location` `slidein` 을 주면 옆에서 밀려 나오는 화면으로 열립니다.

- `description` 과 객체의 attribute 필드는 프레임워크가 저장합니다. `$<attribute[attribute_X].value>` 필드를 더하기만 하면 됩니다.
- `Editable` 은 적지 않아도 됩니다. `false` 라고 적은 필드만 읽기 전용입니다.
- 부모 아래에 만들려면 `relationship=relationship_MyPartStructure&direction=from` 을 더합니다. 화면을 연 객체에서 새 객체 쪽으로 연결합니다. `direction=to` 면 반대입니다.

## 이름, 타입, policy

form 에 넣지 않아도 URL 파라미터만으로 필드가 생깁니다.

| 파라미터 | 화면 |
| --- | --- |
| `nameField=keyin` | 이름을 직접 적음. 파라미터가 없을 때도 이 방식 |
| `nameField=autoname` | 이름 칸이 없음. 자동 번호 규칙이 여러 개면 규칙을 고르는 칸이 생김 |
| `nameField=both` | 이름 칸과 자동 번호 체크박스. `autoNameChecked=true` 면 처음부터 체크됨 |
| `type=type_A,type_B` | 타입을 고르는 콤보박스 |
| `typeChooser=true` | 타입 고르기 창을 여는 단추 |
| `policy=policy_A` | 처음에 골라 둘 policy. 하나만 적음. 타입의 policy 가 둘 이상이면 모두 콤보박스에 나옴 |
| `policy=policy_A&showPolicy=false` | policy 칸을 숨김 |
| `vaultChooser=true` | vault 를 고르는 칸 |

::: warning 타입을 바꾸면 적던 값이 사라집니다
생성 화면에서 타입을 바꾸면 화면을 새로 엽니다. 타입 칸을 보인다면 맨 위에 두고 먼저 고르게 합니다.
:::

## 기본값

setting `Default` 를 적으면 생성 화면을 열 때 그 값이 들어가 있습니다. attribute 필드는 적지 않아도 attribute 정의의 기본값이 들어가고, `Default` 를 적으면 그쪽이 이깁니다.

```text
setting 'Default' '1'
```

## 값 확인하기

간단한 확인은 setting 만으로 됩니다. 모두 완료나 적용을 누를 때 확인합니다.

| setting | 값 | 확인 |
| --- | --- | --- |
| `Required` | `true` | 비어 있으면 막음 |
| `format` | `numeric`, `integer` | 숫자, 정수가 아니면 막음 |
| `Validate Type` | `Basic`, `Name`, `Restricted` | 생성 화면에서 쓸 수 없는 글자를 막음. `Input Type` 이 `textbox`, `textarea` 일 때 |
| `Validate` | JS 함수 이름 | 내 규칙으로 확인 |

`Validate` 함수는 인자가 없고 `this` 가 입력칸입니다. `true` 를 돌려주면 통과입니다. 알림은 함수가 직접 띄웁니다.

<<< @/../UIComponentSample/XX_MyPartForm.js#validate{js}

### 함수를 넣을 파일

`emxSystem.properties` 에 파일을 등록합니다. **생성 화면과 편집 화면의 키가 다릅니다.**

```text
emxXXMyApp.UIForm.Create.ValidationFile = XX_MyPartForm.js
eServiceSuiteXXMyApp.UIForm.ValidationFile = XX_MyPartForm.js
```

| 화면 | 키 |
| --- | --- |
| 생성 (`emxCreate.jsp`) | `emx이름.UIForm.Create.ValidationFile` |
| 편집 (`emxForm.jsp?mode=edit`). 보기 화면은 읽지 않음 | `eServiceSuite이름.UIForm.ValidationFile` |
| 표 (`emxIndentedTable.jsp`) | `eServiceSuite이름.UIFreezePane.ValidationFile` |

- 이름 자리는 화면 URL 의 `suiteKey` 입니다. 메뉴에서 열면 command 의 `Registered Suite` 로 정해집니다.
- 파일은 suite 의 `Directory` 폴더에 둡니다. 쉼표로 여러 개를 적고, 다른 폴더는 `../` 로 시작합니다.
- `.js` 파일이면 두 화면에 같은 파일을 등록할 수 있습니다. `.jsp` 는 다릅니다. 편집 화면은 내용을 그대로 끼워 넣어 `<script>` 태그가 필요하고, 생성 화면은 스크립트 파일로 읽어 태그가 있으면 안 됩니다.

## 필드끼리 연동하기

대분류(Category)를 고르면 소분류(SubCategory) 목록을 다시 받는 예입니다. 세 가지가 필요합니다.

**1. 필드 설정.** 바꾸는 쪽에 `OnChange Handler`, 바뀌는 쪽에 `Reload Program` 을 적습니다.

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

**2. JavaScript.** 값이 바뀌면 다른 필드에 다시 읽으라고 알립니다.

<<< @/../UIComponentSample/XX_MyPartForm.js#change{js}

**3. JPO.** 화면에 적힌 값은 `fieldValues` 로 옵니다.

<<< @/../JPOSample/XX_MyPartForm_mxJPO.java#reload{java}

- `RangeValues` 가 저장할 값, `RangeDisplayValues` 가 보일 글자입니다. 개수가 다르면 보일 글자도 `RangeValues` 를 씁니다.
- `SelectedValues`, `SelectedDisplayValues` 는 비우더라도 `""` 로 꼭 넣습니다.
- 처음 열 때의 목록은 `Range Function` 이 만듭니다. 샘플은 빈 값 하나만 돌려줍니다. 편집 화면에서는 저장된 값이 목록에 없으면 프레임워크가 그 값을 더해 보여 줍니다.

::: warning 빈 목록을 돌려주면 이전 목록이 남습니다
`RangeValues` 가 비어 있으면 화면은 선택지를 지우지 않습니다. 목록을 비우려면 빈 글자 하나(`new StringList("")`)를 넣어 돌려줍니다.
:::

`Reload Program` 은 JPO 이름만 받습니다. 받는 키 전체는 [다시 읽기](/jpo/args#다시-읽기-reload-function) 에 있습니다.

## 검색해서 고르는 필드

`range` 에 검색 화면 주소를 적으면 칸 옆에 `...` 단추가 생깁니다.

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

고른 값은 입력칸 세 개로 나뉘어 저장 요청에 담깁니다.

| 입력칸 | 내용 |
| --- | --- |
| `Supplier` | 저장 값. 검색 화면에 따라 id 이거나 이름 |
| `SupplierDisplay` | 화면에 보이는 글자 |
| `SupplierOID` | 고른 객체의 id |

### 글자를 적으면 추천하기

`emxFullSearch.jsp` 를 쓰는 필드는 **적지 않아도** 직접 적기와 추천이 켜져 있습니다. 적는 도중에 같은 검색 조건으로 찾은 결과를 보여 줍니다.

| setting | 값 | 설명 |
| --- | --- | --- |
| `TypeAhead` | `false` | 추천을 끔 |
| `Type Ahead Mapping` | `NAME`, `LABEL` ... | 추천 목록에 보일 값. 쉼표로 여러 개. 없으면 `NAME` |
| `Type Ahead Validate` | `false` | 찾을 수 없는 값도 받음. 처음에는 받지 않음 |

`Type Ahead Validation` 이라고 적은 설정은 읽는 곳이 없습니다. 끝이 `Validate` 입니다.

### 다른 필드 값으로 검색 좁히기

검색 주소에 `fieldProgram=JPO이름:메서드` 를 더하면 검색 조건을 JPO 가 만듭니다. 메서드는 `fieldValues` 로 화면의 값을 받아 조건 글자를 돌려줍니다. `...` 단추로 열 때와 추천할 때 모두 불립니다.

```java
@com.matrixone.apps.framework.ui.ProgramCallable
public String getSupplierQuery(Context context, String[] args) throws Exception {
    Map programMap = (Map) JPO.unpackArgs(args);
    Map fieldValues = (Map) programMap.get("fieldValues");
    String category = (String) fieldValues.get("Category");
    return "Electric".equals(category) ? "TYPES=type_MyElectricSupplier" : "TYPES=type_Company";
}
```

주소에 `field` 도 있으면 그 뒤에 `:` 로 이어 붙습니다. 이때 메서드는 더할 조건만 돌려줍니다.

### 글자 칸의 지난 값 추천

일반 글자 칸은 예전에 적은 값을 추천합니다. 끄려면 `TypeAhead` `false` 를 적습니다. 추천 목록을 JPO 로 직접 만들려면 `TypeAhead Program`, `TypeAhead Function` 을 적고 `emxTypeAhead` 를 상속합니다.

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

`addValue(보일 글자, 저장 값)` 으로 하나씩 더하고 `toXML()` 을 돌려줍니다. 기본으로 두 글자를 적으면 불립니다 (`TypeAhead Character Count` 로 바꿈).

## 생성 뒤 처리

완료를 누르면 아래 순서로 진행합니다. 전체가 한 트랜잭션이라 중간에 실패하면 객체도 만들어지지 않습니다.

```text
1. 객체 생성        createJPO 가 있으면 그 메서드
2. 필드 값 저장     description, 객체의 attribute, Update Program 이 있는 필드
3. 연결             URL 의 relationship, direction
4. postProcessURL → postProcessJPO
5. 커밋한 뒤 submitAction
```

연결의 attribute(수량 등)나 다른 객체와의 연결은 2에서 저장되지 않습니다. 샘플은 식이 없는 필드로 값을 받아 `postProcessJPO` 에서 저장합니다. 적은 값은 `requestMap` 에 필드 이름으로 들어 있습니다.

<<< @/../JPOSample/XX_MyPartForm_mxJPO.java#after{java}

- `newObjectId` 는 새 객체, `relId` 는 3에서 만든 연결입니다. 두 `objectId` 의 차이와 돌려줄 값은 [postProcessJPO](/jpo/args#postprocessjpo) 에 있습니다.
- `createJPO` 를 쓰더라도 필드 값은 프레임워크가 2에서 저장합니다. 객체를 만들고 `id` 만 돌려주면 됩니다. 만들지 않으려면 Map 에 `ErrorMessage` 를 넣어 돌려줍니다. 그 글자가 알림으로 뜹니다.

### 끝난 뒤의 화면: submitAction

| 값 | 동작 |
| --- | --- |
| `refreshCaller` | 부른 화면을 새로 고침 |
| `refreshCallerParent` | 부른 화면의 부모를 새로 고침 |
| `treeContent` | 새 객체를 가운데에 엶 |
| `treePopup` | 새 객체를 팝업으로 엶 |
| 없음 | 생성되었다는 알림만 |

## 편집 화면에서 다른 점

같은 form 을 `emxForm.jsp?mode=edit` 로 열 수 있지만 몇 가지가 다릅니다.

| | 생성 | 편집 |
| --- | --- | --- |
| 검증 파일 키 | `emx이름.UIForm.Create.ValidationFile` | `eServiceSuite이름.UIForm.ValidationFile` |
| `Update Program` | 고칠 수 있는 필드마다 불림. 값이 비어 있어도 불림 | 값이 바뀐 필드만 불림 (`listbox` 는 항상) |
| 필드 가로 묶기 | `Group Name` | `Group Holder` 와 `Group Count` |
| `postProcessJPO` 의 `Action` | `continue`, `success` | `continue` 만 저장 |

편집 화면은 `submitAction` 이 없으면 저장 뒤 보기 화면으로 돌아갑니다. 부른 화면을 새로 고치려면 `refreshCaller` 를 적습니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 생성 화면에서만 JS 함수를 찾지 못한다 | 편집 화면용 키에만 파일을 등록함. `emx이름.UIForm.Create.ValidationFile` 에도 등록 |
| 지원하지 않는 설정이라는 경고가 뜬다 | 생성 화면이 모르는 `Field Type`. `Group Holder`, `ClassificationPaths` 는 생성 화면에서 쓸 수 없음 |
| 생성할 때 `Update program is not defined` 오류가 난다 | `Field Type` `program` 필드를 고칠 수 있게 둠. 보여 주기만 하면 `Editable` `false` |
| 수량이 저장되지 않는다 | `relationship` 식 필드는 생성 때 저장되지 않음. `postProcessJPO` 에서 저장 |
| 소분류 목록이 바뀌지 않는다 | `Reload Function` 이 빈 목록을 돌려주거나, `RangeDisplayValues` 를 `RangeDisplayValue` 로 적었거나, 메서드에 `ProgramCallable` 표시가 없음 |
| 새 객체가 만들어지지 않고 알림만 뜬다 | `postProcessJPO` 가 `Message` 만 넣고 `Action` 을 빼먹음 |
