# URL 파라미터 <Badge type="info" text="원본 분석" />

command 의 `href` 에는 화면을 그릴 프레임워크 JSP 의 주소를 적고, 무엇을 어떻게 표시할지는 뒤에 붙는 URL 파라미터로 정합니다. 이 페이지는 JSP 별로 쓸 수 있는 파라미터를 정리합니다. 표의 "사용 횟수" 는 한 프로젝트의 화면 정의(MQL)에 적힌 URL 에서 그 파라미터가 나온 횟수입니다. 실무에서 자주 쓰는지 가늠하는 참고값이고, `-` 는 나오지 않았다는 뜻입니다.

샘플: [01_command_menu.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/01_command_menu.mql) (command href 의 URL 파라미터)

## 공통

| 파라미터 | 설명 |
| --- | --- |
| `objectId` | 대상 객체 id. 트리 / 포털 / 목록 링크에서는 프레임워크가 붙임 |
| `relId` | 대상 연결 id |
| `parentOID` | 부모 객체 id |
| `suiteKey` | suite 이름 (`ProductLine`, `ProgramCentral` ...). `header` 같은 문자열 키를 찾을 문자열 파일이 이 값으로 정해짐. command 로 열면 그 command 의 `Registered Suite` 가 자동으로 붙음 |
| `StringResourceFileId`, `SuiteDirectory` / `emxSuiteDirectory` | suite 의 문자열 파일 이름 / 폴더 이름. 프레임워크가 링크를 만들 때 `Registered Suite` 에 맞춰 자동으로 붙임 |
| `header`, `subHeader` | 제목 / 부제목의 문자열 리소스 키. 문자열 안의 `$<name>`, `$<revision>` 같은 select 식은 대상 객체의 값으로 바뀜 |
| `toolbar` | 툴바 menu 이름. 쉼표로 여러 개 (`ENCBOMToolBar,ENCBOMCustomToolBar`) |
| `HelpMarker` | 도움말 페이지 키 |
| `Export`, `PrinterFriendly` | `false` 면 내보내기 / 인쇄 버튼 숨김 |
| `portalMode` | `true` 면 포털의 탭 안에 열린 화면. 탭에는 자동으로 붙음 |
| `targetLocation` | 이 화면이 열린 곳 (`slidein`, `popup` ...). command 의 `Target Location` 이 `slidein` 이면 자동으로 붙음 |

## emxIndentedTable.jsp

목록과 구조 화면을 그립니다. 쓰는 방법은 [구조 브라우저 시작하기](/ui-components/structure-browser/) 에 있습니다.

### 행과 열

| 파라미터 | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `table` | table 이름 | 열 정의 | 59 |
| `tableMenu` | menu 이름 | 화면에서 바꿔 볼 수 있는 table 목록. menu 에 넣은 command 마다 `setting 'table'` 에 table 이름을 적음 | - |
| `program` | <code>JPO:method</code> (쉼표로 여러 개) | 화면을 열 때 표시할 행 목록 (한 단계) | 53 |
| `inquiry` | inquiry 이름 (쉼표로 여러 개) | JPO 대신 inquiry 로 만든 행 목록. `program` 이 있으면 쓰지 않음. 예: [목록 화면 만들기](/schema/tutorial#_10-목록-화면-만들기) | - |
| `programLabel` | 문자열 키 (쉼표로 여러 개) | `program` 이 여럿일 때 고르는 목록에 표시할 라벨. `program` 과 같은 순서로 적음 | - |
| `expandProgram` | <code>JPO:method</code> | 하위 행 목록. 행을 펼칠 때마다 호출됨 | 7 |
| `expandProgramMenu` | menu 이름 | 펼치는 방식을 툴바에서 고르게 할 때 쓰는 목록 | - |
| `relationship`, `direction` | 심볼릭 관계, `from` / `to` | JPO 없이 관계로 펼침 | 1 |
| `emxExpandFilter` | `1`, `2`, `All` ... | 화면을 열 때 펼칠 단계. 펼침 단계 목록(`expandLevelFilter`)을 끄면 적용되지 않음 | - |
| `expandLevel` | `1`, `All` ... | 펼칠 단계 (`expandProgram` JPO 의 `requestMap` 에도 이 키로 전달됨) | 1 |
| `expandByDefault` | `true` / `false` | 불러온 하위 행을 처음부터 펼쳐 보일지 여부 (루트가 하나면 기본 `true`, 여럿이면 기본 `false`) | - |
| `expandLevelFilter`, `expandLevelFilterMenu` | `true` (기본) / `false`, menu 이름 | 툴바의 펼침 단계 목록 표시 여부 / 그 목록의 내용을 정하는 menu | 4 / 2 |
| `type` | 심볼릭 타입 | `relationship` 으로 펼칠 때 표시할 자식의 타입 | 18 |
| `objectBased` | `false` | 행이 ENOVIA 객체가 아닌 데이터(외부 시스템의 값 등)일 때 적음. `relationship` 은 쓸 수 없고 `expandProgram` 으로 펼침 | 1 |
| `connectionProgram` | <code>JPO:method</code> | 행 추가, 잘라내기, 순서 변경을 저장할 때 호출. [connectionProgram 만들기](/ui-components/structure-browser/rows#connectionprogram-만들기) | - |

### 모양

| 파라미터 | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `selection` | `multiple`, `single`, `none` | 행 선택 방식. 체크박스 / 라디오 버튼 / 없음 | 45 |
| `sortColumnName`, `sortDirection` | 열 `name`, `ascending` / `descending` | 처음 열 때의 정렬 열과 방향 | 20 / 16 |
| `freezePane` | 열 이름 (쉼표로 여러 개) | 왼쪽 고정 열 | 19 |
| `pageSize` | 숫자 | 평면 목록을 페이지로 나눔. 한 페이지의 행 수 | 5 |
| `hideHeader`, `hideToolbar` | `true` | 헤더 / 툴바 숨김 | 5 / 1 |
| `cellwrap` | `true` | 셀 텍스트 줄바꿈 | 7 |
| `displayView` | `details`, `thumbnails`, `tree` (쉼표로 여러 개) | 툴바에서 고를 수 있는 보기 방식. 맨 앞의 방식으로 열림. 기본값은 `emxSystem.properties` 의 `emxFramework.Freezepane.view` | 1 |
| `rowGrouping`, `rowGroupingColumnNames` | `true` (기본) / `false`, 열 이름 (쉼표로 3개까지) | 툴바의 행 묶기 버튼 표시 여부 / 화면을 열 때 값이 같은 행끼리 묶을 열 | 1 |
| `calculations` | `true` | 합계, 평균 등 [계산 행](/ui-components/table-recipes#합계와-계산) 표시 | 2 |
| `showClipboard`, `showRMB` | `false` | 클립보드 버튼 / 오른쪽 클릭 메뉴 끄기 | 1 / 11 |
| `hideRootSelection` | `true` | 구조의 맨 위 행 체크박스 숨김. `selection=multiple` 이고 맨 위 행이 하나일 때만 적용됨 | 1 |
| `cancelLabel` | 문자열 키 | 팝업으로 연 목록의 아래에 닫기 버튼을 표시. 이 문자열이 버튼의 라벨이 됨 | 2 |

`cellwrap` 은 모두 소문자로 적습니다. 적지 않으면 `emxSystem.properties` 의 `emxFramework.DisplayCell.wrap` 값(OOTB `false`)을 따릅니다. 사용자가 툴바에서 바꾼 줄바꿈 설정, 마지막에 고른 보기 방식, 열 제목을 눌러 바꾼 정렬은 브라우저에 table 이름별로 저장되고, URL 에 적은 값보다 우선합니다.

### 편집

| 파라미터 | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `editLink` | `true` / `false` (기본) | 툴바의 편집 버튼 표시 여부 | 12 |
| `mode` | `edit` / `view` (기본) | `edit` 면 처음부터 편집 모드로 엶 | - |
| `massUpdate` | `false` | 편집 모드의 대량 업데이트 끄기 | 4 |
| `insertNewRow` | `true` / `false` | `true` 면 편집 모드의 툴바에 새 행 추가 버튼을 표시. `applyURL` 을 주면 자동으로 표시되므로 숨기려면 `false` | 4 |
| `lookupJPO` | <code>JPO:method</code> | 입력한 이름으로 기존 객체를 찾아 연결함. [lookupJPO](/ui-components/structure-browser/rows#이름을-입력해-찾기-lookupjpo) | - |
| `preProcessJavaScript` | JS 함수 이름 (`:` 로 여러 개) | 편집 모드로 바뀔 때 실행. 괄호는 붙이지 않음 | - |
| `editRootNode` | `false` | 구조의 맨 위 행 편집 금지 | 1 |
| `applyURL` | URL / `javascript:함수` | 저장 버튼을 누르면 기본 저장 대신 호출할 곳. 함수 이름에 괄호를 붙이지 않음 | 4 |
| `preProcessJPO`, `preProcessURL` | <code>JPO:method</code>, URL | 편집 모드로 바뀌기 전에 호출 | - |
| `postProcessJPO`, `postProcessURL` | <code>JPO:method</code>, URL | 고친 값을 저장한 뒤, 커밋하기 전에 호출 | - |
| `cancelProcessJPO`, `cancelProcessURL` | <code>JPO:method</code>, URL | 편집을 취소할 때 호출 | - |
| `editRelationship`, `resequenceRelationship` | 심볼릭 관계 (쉼표로 여러 개) | 잘라내기와 붙여넣기 / 순서 바꾸기를 허용할 관계 | - |

## emxTable.jsp

예전 평면 목록 JSP 입니다. 새 목록은 `emxIndentedTable.jsp` 로 만듭니다. URL 의 `tableType`, 없으면 `emxSystem.properties` 의 `emxFramework.Table.Type`(OOTB `classic`)이 `new` 일 때 받은 파라미터를 그대로 `emxIndentedTable.jsp` 로 전달합니다. 파라미터는 `table`, `program`, `selection`, `sortColumnName`, `toolbar`, `header` 처럼 위와 같습니다. 이 JSP 만 읽는 것으로는 `FilterFramePage` / `FilterFrameSize` (목록 위에 붙일 필터 JSP 와 그 높이), `CancelButton` / `CancelLabel` (아래에 닫기 버튼 표시 / 버튼 라벨), `listMode`, `tableType` 이 있습니다.

## emxForm.jsp

| 파라미터 | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `form` | form 이름 | 필드를 정의한 form | 21 |
| `mode` | `view` (기본) / `edit` | 보기 / 편집 | 9 |
| `formHeader` | 문자열 키 | 제목 | 7 |
| `toolbar` | menu 이름 | 툴바 | 10 |
| `editLink` | `true` | 보기 화면의 툴바에 편집 버튼 추가 | 3 |
| `postProcessJPO`, `postProcessURL` | <code>JPO:method</code>, URL | 고친 값을 저장한 뒤, 커밋하기 전에 호출 | 3 / 1 |
| `preProcessJavaScript` | JS 함수 이름 | 편집 화면을 띄운 직후 실행 | 1 |
| `formFieldsOnly` | `true` | form 에 정의한 필드만 표시. `Dynamic Attributes` 필드로 자동 추가되는 attribute 는 빠짐 | 1 |
| `slideinType` | `wider` | 슬라이드인에서 라벨을 입력란 위가 아니라 왼쪽에 놓음 | - |

## emxCreate.jsp

| 파라미터 | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `type` | 심볼릭 타입 | 만들 타입 | 19 |
| `form` | form 이름 | 입력 필드를 정의한 form | 19 |
| `policy` | 심볼릭 policy | 처음에 선택되어 있을 policy (타입의 policy 가 둘 이상이면 콤보박스로 표시됨) | 17 |
| `header` | 문자열 키 | 제목 | 19 |
| `createJPO` | <code>JPO:method</code> | 기본 생성 대신 이 메서드로 생성 | 17 |
| `submitAction` | `refreshCaller`, `refreshCallerParent`, `treeContent`, `treePopup` | 생성 뒤 동작 | 19 |
| `nameField` | `keyin` (기본), `autoname`, `both` | 이름을 정하는 방법. 직접 입력 / 자동 채번 / 둘 중 고르기 | 14 |
| `postProcessJPO`, `postProcessURL` | <code>JPO:method</code>, URL | 객체를 만든 뒤, 커밋하기 전에 호출 | 5 / 2 |
| `slideinType` | `wider` | 슬라이드인에서 라벨을 입력란 위가 아니라 왼쪽에 놓음 | 7 |
| `preProcessJavaScript` | JS 함수 이름 | 화면을 띄운 직후 실행 | 5 |
| `formFieldsOnly` | `true` | `emxForm.jsp` 의 것과 같음 | 3 |
| `typeChooser`, `autoNameChecked` | `true` / `false` | 하위 타입 선택 버튼 표시 / 자동 채번을 처음부터 체크 | 2 / 2 |
| `relationship`, `direction` | 심볼릭 관계, `from` / `to` | 화면을 연 객체와 새 객체를 연결. `from` 이면 연 객체에서 새 객체 쪽으로 | - |
| `showPolicy` | `false` | policy 필드를 숨김 | - |
| `vaultChooser` | `true` | vault 선택 입력란 | - |

`submitAction` 값마다 하는 일은 [webform](/ui-components/webform#emxcreate-jsp-생성) 에, 생성 화면을 만드는 순서는 [폼 만들기](/ui-components/form-recipes) 에 있습니다.

## emxPortal.jsp

| 파라미터 | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `portal` | portal 이름 | 표시할 portal | 21 |
| `showPageHeader` | `false` | 헤더와 툴바 숨김 | 14 |
| `header`, `subHeader` | 문자열 키 | 제목 / 부제목. `header` 가 없으면 `emxFramework.ObjectPortal.Header` (객체가 있을 때) / `emxFramework.HomePortal.Header` 를 씀 | 1 |
| `toolbar` | menu 이름 | 포털 툴바 | - |

탭 화면에 붙는 파라미터(`portalMode`, `portalCmdName` ...)는 [portal, channel](/ui-components/portal-channel#탭-command) 을 봅니다.

## emxTree.jsp

객체 하나의 트리 화면(왼쪽 카테고리 + 가운데 내용 영역)을 엽니다. 목록의 이름 열처럼, 누르면 객체를 여는 링크에 주로 씁니다.

| 파라미터 | 값 | 설명 | 사용 횟수 |
| --- | --- | --- | --- |
| `objectId` | 객체 id | 대상. 목록 링크에서는 자동으로 붙음 | - |
| `treeMenu` | menu 이름 | 객체의 타입에 맞는 menu(`type_타입`) 대신 쓸 menu | 2 |
| `DefaultCategory` | command 이름 | 처음 열 카테고리 | 1 |
| `mode` | `replace` (기본) / `insert` | `insert` 는 지금 보던 구조 트리를 유지한 채 대상 객체를 엶 | 43 |
| `treeLabel` | 문자열 | 트리 맨 위 라벨 | - |
| `relId` | 연결 id | 트리 노드와 카테고리에 함께 전달할 연결 id | - |
| `emxSuiteDirectory` | 앱 폴더 이름 | 그 앱이 이 타입에 따로 지정한 menu 가 있으면 그것을 씀. 열과 트리의 링크에는 자동으로 붙음. [다른 menu 쓰기](/ui-components/tree#다른-menu-쓰기) | - |
| `treemode` | `structure` | 기본값은 `details`. `structure` 를 주면 카테고리 대신 왼쪽 구조 트리 영역을 그림 | - |

`mode` 를 적지 않으면 `replace` 로 처리합니다. `replace` 는 지금 화면을 대상 객체의 트리 화면으로 바꾸고, `insert` 는 지금 화면의 구조 트리를 그대로 두고 대상 객체를 엽니다.

## emxNavigator.jsp

3DSpace 첫 화면(전체 틀)입니다. 메일이나 다른 시스템의 링크에 이 URL 을 적으면 특정 객체나 화면이 열린 상태로 3DSpace 를 띄울 수 있습니다.

| 파라미터 | 설명 |
| --- | --- |
| `objectId`, `physicalId` | 바로 열 객체 (`physicalId` 면 id 로 바꿈) |
| `treeMenu`, `treeLabel`, `DefaultCategory` | 위 `emxTree.jsp` 와 같은 뜻 |
| `ContentPage` | content 영역에 열 JSP 주소 |
| `MenuName`, `CommandName` | content 영역에 열 command 와 그 command 가 들어 있는 menu. 둘 다 적어야 함 |
| `TargetLocation` | 화면을 열 곳 (`popup` 이면 팝업으로 엶) |
| `appName` | 앱의 제품 이름 (예: `ENOBUPS_AP`). 열 객체나 화면을 주지 않으면 그 앱의 첫 화면을 엶 |
| `isPopup` | `true` 면 팝업 창으로 열린 상태로 처리 (`window.opener` 를 유지하고 툴바에 전달) |

## emxFullSearch.jsp

검색 / 선택 화면입니다. form 필드의 `range`, 툴바 command 의 `href` 에서 씁니다.

| 파라미터 | 값 | 설명 |
| --- | --- | --- |
| `field` | `TYPES=type_X` , `TYPES=type_X:CURRENT=policy_P.state_S` | 검색 조건. `:` 로 조건 추가, `!=` 로 제외 |
| `table` | table 이름 | 결과 열 |
| `selection` | `single` / `multiple` | 하나만 고르기 / 여러 개 고르기 |
| `showInitialResults` | `true` / `false` | 열자마자 결과 표시 |
| `submitURL` | URL | 고른 객체를 받아 처리할 JSP. 고른 값을 form 입력란에 채우는 OOTB JSP 는 `${COMMON_DIR}/AEFSearchUtil.jsp` |
| `includeOIDprogram`, `excludeOIDprogram` | <code>JPO:method</code> | 메서드가 반환한 객체 id(`StringList`) 안에서만 검색 / 반환한 객체를 결과에서 제외 |
| `form` | form 이름 | 검색 조건 입력란을 정의한 form |
| `fieldNameActual`, `fieldNameDisplay`, `fieldNameOID` | 필드 이름 | 차례로 실제 값, 표시 값, 객체 id 를 넣을 입력란. form 필드의 선택 버튼으로 열면 자동으로 붙음 |
| `chooserType` | 문자열 | `submitURL` 로 지정한 JSP 중 `emxComponentsFullSearchUtil.jsp` 등이 읽는 값. 고른 결과를 form 에 채우는 방식을 정함 (예: `PersonChooser`) |
| `hideHeader` | `true` | 헤더 숨김 |

::: warning emxFullSearch.jsp 를 브라우저에 바로 열면
`emxFullSearch.jsp` 파일 자체는 "This configuration is not supported" 만 출력합니다. 팝업을 여는 프레임워크 함수(`showModalDialog`, `showNonModalDialog`)가 URL 의 `emxFullSearch.jsp` 를 `emxFullSearchGetData.jsp` 로 바꿔서 검색 화면을 띄웁니다. 그래서 `emxFullSearch.jsp` URL 은 command `href`, field `range` 처럼 **프레임워크가 팝업으로 여는 자리** 에만 씁니다.
:::

## emxLifecycle.jsp

라이프사이클 화면입니다. 보통 OOTB command `AEFLifecycle` 을 그대로 씁니다. 직접 열 때는 `header`, `toolbar`, `mode`, `export` 를 줄 수 있습니다. `mode` 는 `basic` 이 기본이고, `advanced` 면 라이프사이클 포털(`AEFLifecyclePowerView`)을 엽니다. `export=false` 는 툴바의 내보내기 버튼을 숨깁니다.
