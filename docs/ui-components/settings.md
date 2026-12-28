# settings 레퍼런스 <Badge type="info" text="원본 분석" />

`setting '키' '값'` 은 command, menu, column, field, channel, portal 의 동작을 정합니다. 키는 정해진 영어 문구이고 값은 항상 문자열입니다. 이 페이지는 대상별로 키를 모읍니다.

- "사용" 은 한 프로젝트의 화면 정의(MQL)에서 그 키가 나온 줄 수입니다. 실무에서 자주 쓰는 키인지 가늠하는 참고값입니다. `-` 는 한 번도 나오지 않은 키이고, 한 행에 키가 여러 개면 `/` 로 나눠 차례대로 적습니다.
- "읽는 곳" 은 그 키를 읽는 프레임워크 클래스나 스크립트입니다.

::: warning 키는 대소문자까지 똑같이 적기
`UIComponent.getSetting(map, 키)` 는 키를 바꾸지 않고 그대로 `Map.get(키)` 로 찾습니다. 키가 한 글자라도 다르면 **오류 없이 무시**됩니다. 자주 나오는 잘못된 키는 다음과 같습니다.

| 잘못 적은 키 | 바른 키 |
| --- | --- |
| `Alternate TYPE expression` | `Alternate Type expression` |
| `PopUp Size` | `Popup Size` |
| `Range program` | `Range Program` |
| `image` (menu) | `Image` |
| `Type Ahead Validation` | `Type Ahead Validate` |
| `selection` (command) | `Row Select`. `selection` 은 목록 URL 의 파라미터 |

값의 대소문자를 구분하는지는 키마다 다릅니다. `Field Type` 처럼 소문자로 바꿔 비교하는 곳도 있지만(`emxCreateBody.xsl`), `Row Select` 의 `single` 처럼 그대로 비교하는 곳도 있습니다. 값도 이 페이지의 표기대로 적습니다.
:::

샘플: [01_command_menu.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/01_command_menu.mql) (command, menu), [02_table.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/02_table.mql) (table), [03_webform_portal.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/03_webform_portal.mql) (webform, portal)

## 공통

여러 대상에 같은 뜻으로 쓰는 키입니다. "사용" 열의 숫자는 command / menu / column / field 순서입니다.

### Registered Suite

| 값 | 의미 |
| --- | --- |
| suite 이름 (`Framework`, `Components`, `ProgramCentral`, `ProductLine`, `EngineeringCentral`, `LibraryCentral`, `DocumentCentral` ...) | 이 항목이 속한 앱 |

거의 모든 정의에 적습니다. 라벨의 문자열 파일과 `${SUITE_DIR}` 폴더를 이 값으로 찾기 때문입니다.

suite 이름이 `X` 인 앱의 설정은 `emxSystem.properties` 의 `eServiceSuiteX.` 로 시작하는 키에 있습니다.

| 키 | 예 (`ProductLine`) | 쓰임 |
| --- | --- | --- |
| `eServiceSuiteX.Directory` | `productline` | `href` 의 `${SUITE_DIR}` 가 이 폴더로 바뀜 |
| `eServiceSuiteX.StringResourceFileId` | `emxProductLineStringResource` | `label` 키를 찾을 문자열 파일 |
| `eServiceSuiteX.UIForm.ValidationFile` | `UIFormValidation.jsp` | 편집 화면(`emxForm.jsp`)의 `Validate` 함수를 찾을 파일. 생성 화면(`emxCreate.jsp`)은 `emxX.UIForm.Create.ValidationFile` 을 읽음 |
| `eServiceSuiteX.UIFreezePane.ValidationFile` | 쉼표로 여러 파일 | 구조 브라우저의 `Validate` 함수를 찾을 파일 |

::: tip 직접 만든 앱의 suite
직접 만든 앱을 따로 등록하면(`eServiceSuiteXXMyApp.*`, [앱 등록 키](/properties/system-settings#앱-등록-키)) 문자열 파일과 폴더를 OOTB 앱과 따로 관리할 수 있습니다. 화면에 라벨 대신 키가 그대로 보이면 `Registered Suite` 와 문자열 파일이 맞는지 먼저 확인합니다.
:::

### 표시 조건 (접근)

| 키 | 값 | 의미 | 사용 | 읽는 곳 |
| --- | --- | --- | --- | --- |
| `Access Expression` | select 식, `true`, `false` | 현재 객체로 계산한 값이 `FALSE` 이면 숨김. 객체가 없는 화면에서는 로그인한 사용자의 `Person` 객체로 계산 | 145 / 12 / 10 / 131 | `UINavigatorUtil` |
| `Access Function` | JPO 메서드 이름 | `boolean` 을 반환하는 메서드. `false` 를 반환하면 숨김. `Access Program` 과 함께 적어야 검사함 | 79 / 28 / 19 / 101 | `UINavigatorUtil` |
| `Access Program` | JPO 이름 | `Access Function` 이 있는 JPO | 79 / 28 / 19 / 101 | `UINavigatorUtil` |
| `Access Mask` | `modify`, `read` ... | 현재 객체에 그 권한이 있는 사용자에게만 보임. 객체가 없는 화면에서는 검사하지 않음 | 1 / - / - / - | `UINavigatorUtil` |
| `Licensed Product` | 라이선스 코드 | 그 라이선스가 있는 사용자에게만 보임 | 6 / 15 / 2 / 4 | `UINavigatorUtil`, `UICache` |
| `Hide Mode` | `Mobile`, `Desktop`, `Cloud`, `!Mobile` ... | 적은 환경에서 숨김. 쉼표로 여러 개. `!` 를 붙이면 그 환경이 아닐 때 숨김. 대소문자는 구분하지 않음 | 2 / - / 6 / - | `UINavigatorUtil` |

### 여는 위치와 창 크기

| 키 | 값 | 의미 | 사용 | 읽는 곳 |
| --- | --- | --- | --- | --- |
| `Target Location` | `content`, `listHidden`, `popup`, `slidein`, `self`, 프레임 이름 | 링크를 여는 위치. [자세히](/ui-components/command-menu#여는-위치-target-location) | 289 / - / 97 / 16 | `UIToolbar`, `UIMenu`, `UIComponent`, `emxUICore.js` |
| `Popup Modal` | `true` / `false` | `true` 면 모달 창(닫기 전에는 뒤 화면을 조작할 수 없음). 적지 않으면 `false` | 58 / - / 5 / - | `UIToolbar`, `UIComponent` |
| `Popup Size` | `Small`, `Medium`, `Large`, `SmallTall`, `MediumTall`, [등록한 이름](/ui-components/command-menu#창-크기) | 팝업 크기. 적지 않으면 `Medium` | 12 / - / 35 / 27 | `UIToolbar`, `UIUtil` |
| `Window Width`, `Window Height` | 숫자 (px) | 열과 필드의 링크로 여는 팝업의 크기. 두 값을 이은 `가로x세로` 가 등록된 크기일 때만 적용됨. 툴바와 메뉴의 command 에는 적용되지 않으므로 `Popup Size` 를 씀 | 35 / - / - / 9 | `UIFormCommon`, `UITableCommon` |
| `Slidein Width` | 숫자 (px), `wide` | 슬라이드인 너비. 적지 않으면 350. 350 이하는 350, 900 이상은 900 으로 맞춰지고 `wide` 는 450 | 15 / - / - / - | `UIToolbar` |
| `Image` | 이미지 경로 | 툴바 버튼과 메뉴 항목의 아이콘 | 138 / 21 / 2 / - | `UIToolbar`, `UIMenu` |

`Popup Size` 이름별 크기(`emxSystem.properties` 의 `emxFramework.PopupSize.*`): `Small` 412x400, `Medium` 812x500, `Large` 965x700, `SmallTall` 412x700, `MediumTall` 812x700.

## command

툴바 버튼, 메뉴 항목, 트리 카테고리에 쓰는 키입니다. 위의 공통 키도 함께 씁니다.

| 키 | 값 | 의미 | 사용 | 읽는 곳 |
| --- | --- | --- | --- | --- |
| `Submit` | `true` | 목록의 체크한 행(`emxTableRowId`)을 `href` 로 보냄 | 137 | `UIToolbar` |
| `Row Select` | `single`, `multiple`, `none` | 보내기 전 선택 개수 검사. 적지 않으면 `none`(검사하지 않음) | 69 | `UIToolbar`, `emxUICore.js` |
| `Confirm Message` | 문자열 키 | 보내기 전에 띄우는 확인 창의 문구. 문구 안의 `${TABLE_SELECTED_COUNT}` 는 선택 개수로 바뀜 | 55 | `UIToolbar`, `emxUICore.js` |
| `Help Marker` | 도움말 키 | 이 항목으로 여는 화면의 도움말 문서 키. `href` 에 `HelpMarker` 파라미터로 붙음 | 13 | `UIToolbar` |
| `Mode` | `view`, `edit` | 구조 브라우저의 툴바에서 보기와 편집 중 어느 때 표시할지. 적지 않으면 둘 다. 툴바로 지정한 menu 에 적으면 툴바 전체에 적용됨 | 8 | `UIToolbar` |
| `Input Type` | `textbox`, `combobox`, `checkbox`, `submit` | 툴바에 버튼 대신 입력란을 표시. `submit` 은 입력한 값을 보내는 버튼 | 5 | `UIToolbar` |
| `Range Program`, `Range Function` | JPO | 툴바 `combobox` 의 선택지를 만드는 JPO | 6 / 5 | `UIToolbar` |
| `Range Values`, `Range Display Values` | 쉼표로 구분한 값이나 문자열 키 | 툴바 `combobox` 의 선택지를 직접 적음(저장 값, 표시 텍스트). `Range Program` 보다 우선. `Range Display Values` 가 없으면 저장 값을 그대로 표시 | - | `UIToolbar` |
| `Show Clear Button` | `true` | 입력란 옆에 값을 비우는 버튼을 표시. URL `toolbar` 에 두 번째부터 적은 menu 의 `textbox` 에 적용됨 | - | `UIToolbar` |
| `Allow Manual Edit` | `true` / `false` | 선택 버튼이 있는 입력란(`format` 이 `chooser`)에 직접 입력도 허용. 적지 않으면 `false` | - | `UIToolbar` |
| `Maximum Length` | 숫자 | 버튼 라벨의 최대 글자 수. 넘는 부분은 잘리고, 전체 라벨은 툴팁에 표시됨 | - | `UIToolbar` |
| `Submit Program`, `Submit Function` | JPO | 툴바의 `submit` 버튼을 누르면 입력한 값을 받아 실행할 JPO (`emxAEFSubmitJPO.jsp`) | - | `UIToolbar`, `emxUIToolbar.js` |
| `Dynamic Label Program`, `Dynamic Label Function` | JPO | 툴바 버튼의 라벨을 만드는 JPO | 1 / 1 | `UIToolbar` |
| `table` | table 이름 | URL `tableMenu` 로 지정한 menu 안의 command 에 적음. 사용자가 이 보기를 고르면 표시할 table | 1 | `UIToolbar`, `UITable*` |
| `Label Program`, `Label Function` | JPO | 트리 카테고리의 라벨을 만드는 JPO. 트리 menu 에 적으면 트리 맨 위 라벨에 적용됨 | 1 / 1 | `UITreeUtil`, `InfraUtil` |
| `Structure Program`, `Structure Function` | JPO | 구조 트리의 하위 노드를 만드는 JPO. [구조용 menu 의 command](/ui-components/tree#구조-트리-만들기)에 적음 | 1 / 1 | `UITreeUtil` |

`Row Select` 에 다른 값을 적었을 때의 동작은 [command, menu](/ui-components/command-menu#툴바-command-선택-행-전달하기) 에 있습니다.

## menu (툴바, 트리)

| 키 | 값 | 의미 | 사용 | 읽는 곳 |
| --- | --- | --- | --- | --- |
| `Image` | 이미지 경로 | 드롭다운 버튼의 아이콘. 예: `${COMMON_DIR}/images/iconActionActions.png` | 21 | `UIToolbar`, `UIMenu` |
| `Pull Right` | `true` / `false` | 하위 메뉴를 옆으로 펼칠지. 적지 않으면 `true`. `false` 면 하위 메뉴의 항목을 같은 메뉴 안에 이어서 표시 | - | `UIToolbar` |
| `Default Category` | command 이름 | 객체를 열 때 처음 표시할 카테고리. URL 의 `DefaultCategory` 가 있으면 그것이 우선 | - | `UITreeUtil` |
| `Default Category Program`, `Default Category Function` | JPO | 처음 표시할 카테고리를 정하는 JPO. command 이름을 반환함. `Default Category` 가 없을 때만 실행 | 1 / 1 | `UITreeUtil` |
| `Tree Scope ID` | 파라미터 이름 | 이 트리의 객체 id 를 모든 카테고리와 하위 트리의 URL 에 전달할 때 쓰는 파라미터 이름 | 1 | `UITreeUtil` |
| `Structure Menu` | menu 이름 | 왼쪽 구조 트리를 정의한 menu. [구조 트리 만들기](/ui-components/tree#구조-트리-만들기) | - | `UITreeUtil` |
| `Dynamic Command Program`, `Dynamic Command Function` | JPO | command 목록을 실행 시점에 만드는 JPO. command 에도 적을 수 있음 | - | `UIToolbar`, `UITreeUtil`, `UIPortal` |
| `ImageDrop Relationship` | 관계 이름 | 객체 화면의 헤더에 이미지 파일을 끌어 놓을 때 쓰는 관계. `Images` 면 새 `Image` 객체를 만들어 연결하고, 그 밖에는 객체의 `Image Holder` 에 체크인함 | 1 | `emxTree.jsp` |

## table column

[table](/ui-components/table) 에서 예와 함께 설명합니다. 대체로 많이 쓰는 순서입니다.

### 값과 종류

| 키 | 값 | 의미 | 사용 |
| --- | --- | --- | --- |
| `Field Type` | `attribute`, `basic` | 값의 종류. 편집하면 `attribute` 는 그 attribute 에, `basic` 은 이름, 설명, 소유자 같은 기본 속성에 바로 저장됨 | 412 |
| `Admin Type` | `attribute_X`, `State`, `Type` ... | 값을 화면 언어로 번역하는 기준. `State` 는 상태, `Type` 은 타입, `attribute_X` 는 그 attribute 의 선택지(range)를 번역함 | 419 |
| `Column Type` | `program`, `programHTMLOutput`, `icon`, `Image`, `separator`, `checkbox`, `File`, `Dynamic` | 열 종류. 적지 않으면 `businessobject` 나 `relationship` 절의 select 값을 표시 | 255 |
| `program`, `function` | JPO 이름, 메서드 이름 | 셀 값을 만드는 JPO | 201 / 201 |
| `Dynamic Column Program`, `Dynamic Column Function` | JPO | 열 여러 개를 실행 시점에 만드는 JPO | 9 / 9 |
| `Alternate OID expression` | select 식 | 링크를 누를 때 행의 객체 대신 열 객체. 그 객체의 id 를 읽는 식을 적음 | 30 |
| `Alternate Type expression` | select 식 | 아이콘으로 표시할 타입. 그 타입 이름을 읽는 식을 적음 | 8 |
| `Show Alternate Icon` | `true` | 행 객체의 타입 대신 `Alternate Type expression` 의 타입 아이콘을 표시 | 7 |

### 표시

| 키 | 값 | 의미 | 사용 |
| --- | --- | --- | --- |
| `Width` | 숫자 (px) | 열 너비 | 318 |
| `Sortable` | `true` / `false` | 열 제목을 눌러 정렬할 수 있는지. 적지 않으면 `true` | 161 |
| `Sort Type` | `date`, `integer`, `real`, `string` | 정렬할 때 값을 비교하는 방식. column 절 `sorttype` 이 `alpha` 나 `numeric` 이면 적용되지 않음 | 48 |
| `Sort Program` | JPO 이름 | column 절이 `sorttype 'other'` 일 때 정렬 비교를 수행할 JPO | 6 |
| `Target Location` | [공통 키](#여는-위치와-창-크기)와 같음 | 셀의 링크를 여는 위치 | 97 |
| `format` | `date`, `user`, `numeric`, `currency`, `UOM`, `email` | 값 형식 | 89 |
| `Auto Filter` | `true` / `false` | 필터 창에 이 열을 넣을지. 대부분의 열은 적지 않으면 `true`. [필터](/ui-components/table-recipes#필터) | 70 |
| `Show Type Icon` | `true` | 셀 값 앞에 타입 아이콘을 표시 | 68 |
| `Export` | `true` / `false` | 엑셀 내보내기에 포함할지. 적지 않으면 포함하고, `programHTMLOutput` 열만 `true` 를 적어야 포함됨 | 47 |
| `Group Header` | 문자열 키 | 이웃한 열들 위에 표시하는 묶음 제목 | 47 |
| `Popup Size` | [공통 키](#여는-위치와-창-크기)와 같음 | 셀의 링크로 여는 팝업의 크기 | 35 |
| `Style Program`, `Style Function` | JPO | 셀마다 CSS 클래스를 정하는 JPO | 25 / 25 |
| `Style Column` | CSS 클래스 이름 | 이 열의 모든 셀에 적용할 클래스 | - |
| `RMB Menu` | menu 이름 | 이 열에서 쓸 오른쪽 클릭 메뉴. 적지 않으면 객체 타입의 메뉴를 표시 | 22 |
| `Column Icon` | 이미지 경로 | `icon` 열에 표시할 그림 | 19 |
| `Printer Friendly` | `true` / `false` | 인쇄 화면에 이 열을 넣을지 | 19 |
| `Display Time` | `true` / `false` | 날짜 뒤에 시간도 표시할지. 적지 않으면 사용자의 환경 설정(Preferences)을 따름 | 15 |
| `IgnoreTimeZone` | `true` | 날짜를 사용자 시간대로 바꾸지 않고 저장된 시각 그대로 표시 | 7 |
| `Hide Mode` | [공통 키](#표시-조건-접근)와 같음 | 이 열을 숨길 환경 | 6 |
| `Draggable` | `true` / `false` | 이 열의 항목을 끌어서(드래그) 다른 곳에 놓을 수 있는지. 놓는 쪽 열에는 `Droppable` 을 적음 | 5 |
| `Image Size` | `format_mxSmallImage`, `format_mxMediumImage`, `format_mxLargeImage`, `format_mxThumbnailImage` | `Image` 열에 표시할 그림의 크기. 적지 않으면 `format_mxSmallImage` | 2 |
| `Calculate Sum` | `true` | 합계 행을 표시. URL 에 `calculations=true` 도 적음 | 1 |
| `Arithmetic Expression` | `Amount=Quantity[CURRENT]*Price[CURRENT]` | 다른 열의 값으로 계산. URL 에 `calculations=true` 도 적음. [합계와 계산](/ui-components/table-recipes#합계와-계산) | - |
| `Decimal Precision` | 숫자 | 합계와 계산의 소수 자릿수. 적지 않으면 `emxSystem.properties` 의 `emxFramework.SBTableCalculations.DecimalPrecision` 값(OOTB 는 5) | - |
| `Group By` | `true` | `emxTable.jsp` 로 연 목록에서 이 열의 값이 같은 행끼리 묶고, 값은 묶음마다 맨 위에 추가되는 행에 한 번만 표시. 구조 브라우저에는 적용되지 않음 | 1 |

### 편집

| 키 | 값 | 의미 | 사용 |
| --- | --- | --- | --- |
| `Editable` | `true` / `false` | 편집 모드에서 이 열의 셀을 고칠 수 있는지. 적지 않으면 `false` | 490 |
| `Input Type` | `textbox`, `textarea`, `combobox`, `listbox`, `listboxmanual`, `radiobutton`, `checkbox` | 편집 입력란 종류. 적지 않으면 `textbox` | 43 |
| `Update Program`, `Update Function` | JPO | 저장을 직접 처리하는 JPO | 25 / 25 |
| `Edit Access Program`, `Edit Access Function` | JPO | 행마다 편집할 수 있는지 정하는 JPO. `"true"` / `"false"` 를 행 순서대로 담은 `StringList` 를 반환 | 22 / 22 |
| `Edit Access Mask` | `modify` ... | 이 권한이 있는 행만 편집할 수 있음 | - |
| `Mass Update` | `false` | [대량 업데이트](/ui-components/table-recipes#여러-행을-한-번에-편집하기)의 열 목록에서 뺌 | - |
| `Range Program`, `Range Function` | JPO | 선택지를 만드는 JPO. `field_choices`(저장 값)와 `field_display_choices`(표시 라벨)를 담은 Map 을 반환 | 11 / 11 |
| `Reload Program`, `Reload Function` | JPO | 다른 셀의 `On Change Handler` 에서 `reloadCell` 을 호출할 때 실행되는 JPO. 이 셀의 값과 선택지를 다시 만듦 | 5 / 5 |
| `OnFocus Handler` | JS 함수 (`:` 로 여러 개) | 셀에 포커스가 들어갈 때 실행할 함수 | 5 |
| `On Change Handler` | JS 함수 (`:` 로 여러 개) | 값이 바뀐 뒤 실행할 함수 | 3 |
| `Validate` | JS 함수 | 셀을 고친 직후 값을 검사할 함수. `true` / `false` 를 반환함 | 3 |
| `Data Type` | `numeric` | 숫자 열이라는 표시(오른쪽 정렬, 합계에 사용). 입력한 값을 검사하지는 않음 | 5 |
| `ValidateOnApply` | JS 함수 | 저장할 때 값을 검사할 함수. 오류 메시지를 반환함. [값 확인하기](/ui-components/structure-browser/edit#값-확인하기) | - |
| `Add Input Type` | `textbox`, `combobox` ... | 화면에서 새 행을 추가할 때 쓰는 입력란. 적으면 이 열은 필수가 됨 | - |
| `Lookup Input Type` | `textbox` ... | 이름을 입력해 기존 객체를 찾아 추가할 때 쓰는 입력란. 적으면 이 열은 필수가 됨 | - |
| `Default Program`, `Default Function` | JPO | 새로 추가한 행의 기본값을 만드는 JPO | - |
| `Sort Range Values` | `disable` | 선택지를 자동으로 정렬하지 않고 JPO 가 반환한 순서대로 표시 | 2 |
| `Calendar Program`, `Calendar Function` | JPO | 달력의 휴일 표시 | 4 / 4 |

## form field

[webform](/ui-components/webform) 에서 예와 함께 설명합니다.

### 값과 배치

| 키 | 값 | 의미 | 사용 |
| --- | --- | --- | --- |
| `Field Type` | `attribute`, `basic`, `programHTMLOutput`, `program`, `Section Header`, `Section Separator`, `Group Holder`, `Dynamic`, `Dynamic Attributes`, `ClassificationPaths` | 필드 종류. [값마다 하는 일](/ui-components/webform#필드-종류-field-type) | 774 |
| `Admin Type` | `attribute_X`, `State`, `Type`, `Policy` ... | 값을 화면 언어로 번역하는 기준. 뜻은 table column 과 같음 | 480 |
| `program`, `function` | JPO 이름, 메서드 이름 | 필드 값을 만드는 JPO | 91 / 91 |
| `Group Name` | 임의 문자열 | 이어서 적은 필드에 같은 값을 주면 한 행에 나란히 놓임. 보기, 편집, 생성 화면 모두에 적용됨 | 253 |
| `Section Level` | `1`, `2` | `Section Header` 제목의 크기. 적지 않으면 `1` (큰 제목), 그 밖의 값은 작은 제목 | 22 |
| `Group Count` | 숫자 | `Group Holder` 가 한 행에 놓을 필드 수. 예전 방식이며 지금은 `Group Name` 을 씀 | 5 |
| `Dynamic Field Program`, `Dynamic Field Function` | JPO | 필드 여러 개를 실행 시점에 만드는 JPO | 4 / 4 |
| `Create Exclude`, `Edit Exclude`, `View Exclude` | attribute 의 심볼릭 이름. 쉼표로 여러 개 | `Dynamic Attributes` 에서 생성, 편집, 보기 화면마다 뺄 attribute | 1 / 1 / 1 |
| `Hide Label` | `true` | 라벨을 표시하지 않음 | 7 |
| `Alternate OID expression`, `Alternate Type expression` | select 식 | 링크로 열 객체의 id 를 읽는 식, 아이콘으로 표시할 타입의 이름을 읽는 식 | 15 / 7 |

### 편집

| 키 | 값 | 의미 | 사용 |
| --- | --- | --- | --- |
| `Editable` | `true` / `false` | 편집 화면과 생성 화면에서 고칠 수 있는지. 적지 않으면 `true` | 492 |
| `Input Type` | `textbox`, `textarea`, `combobox`, `listbox`, `checkbox`, `radiobutton`, `listboxmanual` | 편집 입력란 종류. 적지 않으면 `textbox` (boolean attribute 는 `checkbox`) | 351 |
| `Required` | `true` / `false` | 필수 입력. 비어 있으면 저장되지 않음 | 185 |
| `Show Clear Button` | `true` | 입력란 옆에 값을 비우는 **지우기** 링크를 표시 | 96 |
| `format` | `date`, `user`, `numeric`, `integer` | 값 형식. `numeric` 과 `integer` 는 저장하기 전에 숫자, 정수인지도 검사 | 60 |
| `Range Program`, `Range Function` | JPO | 선택지를 만드는 JPO | 44 / 45 |
| `Update Program`, `Update Function` | JPO | 저장을 직접 처리하는 JPO | 44 / 44 |
| `Reload Program`, `Reload Function` | JPO | 다른 필드의 `OnChange Handler` 에서 `emxFormReloadField` 를 호출할 때 실행되는 JPO. 이 필드의 값과 선택지를 다시 만듦 | 29 / 29 |
| `OnChange Handler` | JS 함수 (`;` 로 여러 개) | 값이 바뀐 뒤 실행할 함수 | 23 |
| `On Change Handler` | JS 함수 (`:` 로 여러 개) | `OnChange Handler` 의 예전 이름. `OnChange Handler` 가 없을 때만 읽음 | 15 |
| `Type Ahead Mapping` | `NAME`, `LABEL` ... | 자동 완성에서 입력한 텍스트와 비교하고 목록에 표시할 검색 필드. 쉼표로 여러 개. 적지 않으면 `NAME` | 20 |
| `Validate` | JS 함수 | 저장하기 전에 값을 검사할 함수. `true` 를 반환하면 통과 | 12 |
| `Calendar Program`, `Calendar Function` | JPO | 달력의 휴일 표시 | 11 / 11 |
| `Validate Type` | `Name`, `Basic`, `Restricted` | 금지 문자가 있으면 저장하지 않음. OOTB 에서는 `Name` 만 효과가 있음. [값 확인하기](/ui-components/form-recipes#값-확인하기) | 9 |
| `Allow Manual Edit` | `true` | `range` 로 선택 화면을 여는 입력란에 직접 입력도 허용. `emxFullSearch.jsp` 와 `emxTypeChooser.jsp` 를 여는 필드는 적지 않아도 직접 입력할 수 있으며, 막으려면 `TypeAhead` `false` 를 적음 | 6 |
| `Field Size` | 숫자 | `textbox` 의 너비(글자 수). 적지 않으면 20 | 4 |
| `readonly` | `true` | 화면을 열 때 읽기 전용으로 표시. [`emxFormSetFieldEditable`](/ui-components/form-js#편집-막기) 로 다시 편집하게 할 수 있음 | 4 |
| `Type Ahead Validate` | `true` / `false` | 자동 완성 목록에 있는 값만 받을지. `emxFullSearch.jsp` 와 `emxTypeChooser.jsp` 를 여는 필드는 적지 않으면 `true` | 3 |
| `Edit Access Program`, `Edit Access Function` | JPO | 이 필드를 편집할 수 있는지 정하는 JPO | 1 / 1 |
| `Remove Range Blank` | `true` | 편집 화면의 `combobox` 에 빈 선택지를 넣지 않음. 생성 화면에서는 지원하지 않음 | 1 |

## channel, portal

| 대상 | 키 | 값 | 의미 | 사용 |
| --- | --- | --- | --- | --- |
| channel | `Registered Suite` | suite 이름 | channel 라벨의 문자열 파일을 찾을 앱. 탭 라벨은 탭 command 의 `Registered Suite` 를 따름 | 9 |
| channel | `Height` | `70%`, `30%` ... | 행 높이. 한 행에서는 가장 큰 값을 쓰고, 모든 행의 합이 100% 가 되게 적음 | 2 |
| channel 안의 command | `Dynamic Command Program`, `Dynamic Command Function` | JPO | 탭 목록을 실행 시점에 만드는 JPO | - |
| portal | `Registered Suite` | suite 이름 | portal 라벨의 문자열 파일을 찾을 앱 | 7 |

## JPO 열 전용 키 (OOTB 범용 JPO)

JPO 열(`Column Type` `programHTMLOutput`)이나 JPO 필드에 OOTB 범용 JPO 인 `emxGenericColumns`, `emxGenericFields` 를 쓰면, 그 JPO 가 setting 을 더 읽습니다. 예: `Max Items`, `Url`, `Values`, `Types`, `Relationships`, `Thumbnail ...`, `Table ...`, `Filter ...`. 이 키는 프레임워크가 아니라 **그 JPO** 가 읽으므로, 다른 JPO 열에 적으면 효과가 없습니다.

직접 만든 JPO 나 JavaScript 도 자기만의 setting 키를 정해 읽을 수 있습니다. 이런 키는 OOTB 문서에 없으므로 그 JPO 나 JavaScript 소스에서 뜻을 확인합니다. [JPO](/jpo/)
