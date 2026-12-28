# command, menu <Badge type="info" text="원본 분석" />

**command** 는 화면에서 누르는 버튼, 메뉴 항목, 탭 하나를 정의하는 관리 객체입니다. 무엇을 열지(`href`), 어떤 이름과 아이콘으로 보일지(`label`, `Image`), 어디에 열지(`Target Location`), 누구에게 보일지(`Access ...`)를 정합니다. **menu** 는 command 와 다른 menu 를 묶는 관리 객체입니다. 같은 menu 도 어디에 연결하느냐에 따라 툴바, 드롭다운, 객체 트리, 앱 메뉴가 됩니다.

표의 "사용 횟수" 는 한 프로젝트의 화면 정의(MQL)에서 그 값이 나온 횟수입니다. 실무에서 자주 쓰는 값인지 가늠하는 참고값입니다.

샘플: [01_command_menu.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/01_command_menu.mql)

## command 정의

```text
add command 'XX_MyPartCreate'
    description 'My Part 생성'
    label   'emxXXMyApp.Command.MyPartCreate'
    href    '${COMMON_DIR}/emxCreate.jsp?type=type_XX_MyPart&form=XX_MyPartCreateForm&policy=policy_XX_MyPart&submitAction=refreshCaller'
    alt     'emxXXMyApp.Command.MyPartCreate'
    setting 'Registered Suite'  'XXMyApp'
    setting 'Target Location'   'slidein'
    setting 'Image'             '${COMMON_DIR}/images/iconActionCreate.png'
    setting 'Access Function'   'hasCreateAccess'
    setting 'Access Program'    'XX_MyPartUI'
    property 'original name' value 'XX_MyPartCreate'
;
add property command_XX_MyPartCreate on program eServiceSchemaVariableMapping.tcl to command XX_MyPartCreate;
mod menu 'XX_MyPartActions' add command 'XX_MyPartCreate';
```

| 절 | 의미 |
| --- | --- |
| `label` | 화면에 보이는 이름. 보통 문자열 리소스 키를 적고, 값은 `Registered Suite` 앱의 문자열 파일에서 찾음 |
| `href` | 눌렀을 때 여는 주소(URL). 비우면(`''`) 화면을 열지 않는 command 가 됨. 보기 전환처럼 setting 만 담을 때 씀 |
| `alt` | 마우스를 올렸을 때 보이는 툴팁 문구. 비우면 `label` 이 보임 |
| `user` | 볼 수 있는 역할(role), 그룹, 사람. 대부분 `'all'`(모두). 역할 이름을 적으면 그 역할이 있는 사용자에게만 보임 |
| `code` | command 에 함께 저장하는 자바스크립트 코드. 보통 비워 둠 |
| `setting` | 동작 설정. [settings 레퍼런스](/ui-components/settings#command) |
| `nothidden` / `hidden` | 관리 도구의 목록에 보이기 / 숨기기. 화면을 그릴 때는 읽지 않으므로 `hidden` 이어도 메뉴에는 그대로 보임 |

### href 매크로

`href` 와 `label` 안의 `${...}`, `$<...>` 는 화면을 그릴 때 실제 값으로 바뀝니다.

| 매크로 | 바뀌는 값 | 사용 횟수 |
| --- | --- | --- |
| `${COMMON_DIR}` | `common` 폴더 (`emxIndentedTable.jsp` 같은 프레임워크 JSP 위치) | 492 |
| `${SUITE_DIR}` | `Registered Suite` 의 폴더 (`eServiceSuite이름.Directory`). 예: `ProgramCentral` → `programcentral` | 206 |
| `${COMPONENT_DIR}` | `components` 폴더 | - |
| `${ROOT_DIR}` | 웹앱 루트 | 1 |
| `${NAME}`, `${REVISION}`, `${TYPE}` | 현재 객체의 이름 / 리비전 / 타입. 객체 트리 label 에 씀 | 5 / 6 / - |
| `$<select식>` | 현재 객체에서 select 한 값. 예: `$<attribute[attribute_Title].value>` | 6 |

`href` 가 `javascript:함수()` 로 시작하면 URL 대신 그 함수를 실행합니다 (툴바에서 편집 모드 전환 `javascript:editMode()` 등).

::: tip 폴더별 매크로
`common` 폴더의 JSP 는 `${COMMON_DIR}/`, `components` 폴더는 `${COMPONENT_DIR}/`, 앱 폴더의 JSP(직접 만든 JSP 포함)는 `${SUITE_DIR}/` 로 시작하게 적습니다. 폴더 이름을 직접 적지 않으므로 폴더가 바뀌어도 정의를 고치지 않아도 됩니다. `${SUITE_DIR}` 는 `Registered Suite` 로 폴더를 찾으므로, 이 setting 이 틀리면 경로도 틀립니다.
:::

## 여는 위치: Target Location

| 값 | 동작 | 사용 횟수 |
| --- | --- | --- |
| `content` | 가운데 내용 영역(`content` 프레임)에 엶. 앱 메뉴의 목록 command 와 트리 카테고리에 씀 | 103 |
| `listHidden` | 화면에 안 보이는 숨은 프레임에서 실행. 삭제, 상태 변경처럼 처리만 하고 결과는 스크립트로 알리는 JSP 용 | 104 |
| `popup` | 새 창(팝업)에 엶. 크기는 `Popup Size` | 39 |
| `slidein` | 오른쪽에서 밀려 나오는 패널에 엶. 너비는 `Slidein Width` | 23 |
| `self` | 버튼이 있는 프레임에 엶. 지금 보던 화면이 새 화면으로 바뀜 | 7 |
| `hiddenFrame`, `formViewHidden` | 다른 숨은 프레임에서 실행 | 4, 1 |
| 그 밖의 문자열 | 그 이름의 프레임을 찾아서 엶. 못 찾으면 새 창으로 엶 | - |

`popup`, `slidein`, `self` 를 제외한 값은 **프레임 이름** 입니다. `emxUICore.findFrame` 이 이름으로 프레임을 찾으며, `_top`, `_self`, `_parent` 는 예약 이름으로 따로 처리합니다. 툴바 command 에 `Target Location` 을 적지 않으면 `popup` 으로 엽니다.

::: warning 대소문자까지 표에 적힌 대로 쓰기
프레임 이름은 대소문자까지 같아야 찾습니다. `Content` 로 적으면 그 이름의 프레임이 없어서 새 창으로 열릴 수 있습니다. 표준 값인 `content` 로 적습니다.
:::

### 창 크기

| setting | 값 | 설명 |
| --- | --- | --- |
| `Popup Modal` | `true` / `false` | `true` 면 모달 창(닫기 전에는 뒤 화면을 조작할 수 없음). 적지 않으면 `false` |
| `Popup Size` | `Small`, `Medium`, `Large`, `SmallTall`, `MediumTall`, 또는 등록한 이름(예: `1500x1000`) | 팝업 크기. 적지 않으면 `Medium`(812x500). `Large` 는 965x700 |
| `Window Width`, `Window Height` | 숫자 (px) | 툴바와 메뉴의 command 에는 적용되지 않으므로 `Popup Size` 를 씀 |
| `Slidein Width` | 숫자 (px), `wide` | 슬라이드인 너비. 적지 않으면 350. 350 이하는 350, 900 이상은 900 으로 맞춰지고 `wide` 는 450 |

`1500x1000` 처럼 크기를 적은 값도 이름일 뿐입니다. `emxFramework.PopupSize` 목록에 이름을 넣고 `emxFramework.PopupSize.1500x1000 = 1500x1000` 으로 크기를 등록해야 적용됩니다. 등록하지 않은 값을 적으면 기본 크기로 열립니다. 제품 파일(`emxSystem.properties`)은 고치지 않고, [`emxFrameworkCustom.properties`](/properties/system-settings#emxframeworkcustom-properties) 에 OOTB 의 이름까지 모두 넣은 목록을 다시 적습니다.

## 툴바 command: 선택 행 전달하기

목록 화면의 툴바 command 는 체크한 행을 받아 처리하는 경우가 많습니다.

```text
add command 'XX_MyPartDelete'
    label 'emxXXMyApp.Command.Delete'
    href  '${SUITE_DIR}/XX_MyPartDeleteProcess.jsp'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Target Location'  'listHidden'
    setting 'Submit'           'true'
    setting 'Row Select'       'multiple'
    setting 'Confirm Message'  'emxXXMyApp.Confirm.Delete'
    setting 'Image'            '${COMMON_DIR}/images/iconActionDelete.png'
;
```

| setting | 값 | 설명 |
| --- | --- | --- |
| `Submit` | `true` | 체크한 행을 `emxTableRowId` 파라미터에 담아 `href` 로 전송 |
| `Row Select` | `single`, `multiple`, `none` | 체크한 행의 개수 검사. `single` 은 1 개만, `none` 은 검사 안 함, 그 밖의 값은 1 개 이상. 적지 않으면 `none` |
| `Confirm Message` | 문자열 리소스 키 | 보내기 전에 띄우는 확인 창의 문구. 문구 안의 `${TABLE_SELECTED_COUNT}` 는 선택 개수로 바뀜(맨 앞에 쓰면 바뀌지 않음) |
| `Image` | 아이콘 경로 | 툴바 아이콘. 없으면 텍스트 버튼 |

`emxTableRowId` 값 하나는 `relId|objectId|parentId|rowId` 형식입니다 (`emxUIFreezePane.js`). 받는 JSP 에서 `request.getParameterValues("emxTableRowId")` 로 읽고 `|` 로 나눕니다. 연결이 없는 행은 `relId` 가 빈 값입니다.

구조 브라우저(`emxIndentedTable.jsp`)에서는 `Submit` 이 `true` 이면 `popup` 과 `slidein` 만 그대로 열리고, 그 밖의 `Target Location` 은 모두 `listHidden` 으로 보냅니다.

::: warning Row Select 값
선택 개수 검사는 `single` 과 `none` 을 대소문자까지 똑같이 비교합니다. `Single`, `Multi`, `true` 같은 값은 모두 "1 개 이상" 으로 동작합니다. `single` / `multiple` / `none` 중 하나를 소문자로 씁니다. 공식 문서에는 `multiple` 대신 `multi` 로 나오며, 동작은 같습니다.
:::

::: warning selection 은 URL 파라미터
`selection` 은 목록의 행 앞에 체크박스(`multiple`)나 라디오 버튼(`single`)을 붙이는 `emxIndentedTable.jsp` 의 **URL 파라미터**입니다. command 의 setting 으로 적으면 효과가 없습니다. 선택 개수 검사는 `Row Select` 로 합니다.
:::

## 표시 조건: 접근 setting

메뉴, 툴바, 트리를 그릴 때 command 와 menu 마다 적혀 있는 조건을 모두 검사합니다. 하나라도 맞지 않으면 그 항목은 화면에 나오지 않습니다.

| setting | 값 | 설명 |
| --- | --- | --- |
| `Access Expression` | select 식 / `true` / `false` | 현재 객체로 식을 계산해 `FALSE` 가 나오면 숨김. 예: `current == 'In Work'`, `context.user == 'admin_platform'`. 앱 메뉴처럼 객체가 없는 곳에서는 로그인한 사용자의 `Person` 객체로 계산 |
| `Access Function` + `Access Program` | JPO 메서드 이름 + JPO 이름 | `boolean` 을 반환하는 JPO 메서드. `false` 를 반환하면 숨김. 둘 중 하나만 적으면 검사하지 않아 항상 보임 |
| `Access Mask` | 권한 이름 (`modify`, `read` ...) | 현재 객체에 그 권한이 있는 사용자에게만 보임. 객체가 없는 곳에서는 검사하지 않음 |
| `user` (절) | `'all'` 또는 역할 이름 | 그 역할이 있는 사용자에게만 보임 |
| `Licensed Product` | 라이선스 코드 (`ENO_PRF_TP` ...) | 그 라이선스가 있는 사용자에게만 보임 |
| `Hide Mode` | `Mobile`, `Desktop`, `Cloud`, `!Mobile` ... | 적은 환경에서 숨김. `!` 를 붙이면 그 환경이 아닐 때 숨김. 대소문자는 구분하지 않음 |

```text
setting 'Access Expression' "current == 'In Work' && owner == context.user"
```

Access Function 메서드의 인자와 작성법은 [JPO](/jpo/) 문서를 봅니다.

::: tip 접근 setting 고르기
현재 객체의 권한만 확인하면 `Access Mask`, select 식으로 끝나면 `Access Expression` 이 가장 가볍습니다. 여러 객체를 봐야 하거나 역할 / 설정값을 따져야 하면 `Access Function` 을 씁니다. 실무에서는 `Access Expression` 과 `Access Function` 을 많이 씁니다.
:::

## menu 정의

```text
add menu 'XX_MyPartActions'
    label 'emxXXMyApp.Menu.Actions'
    href  ''
    setting 'Registered Suite' 'XXMyApp'
    setting 'Image' '${COMMON_DIR}/images/iconActionActions.png'
    command 'XX_MyPartCreate'
    command 'XX_MyPartDelete'
    menu    'XX_MyPartExportMenu'
;
```

- 적은 순서대로 표시합니다. 나중에 `mod menu ... add command ...` 로 추가하면 맨 뒤에 놓이므로, `order command 이름 순번` 을 이어 적어 자리를 정합니다.
- `menu` 안에 `menu` 를 넣으면 하위 메뉴(드롭다운 안에서 옆으로 펼쳐지는 메뉴)가 됩니다.

### menu 가 쓰이는 곳

| 쓰임 | 연결 방법 | OOTB 의 예 |
| --- | --- | --- |
| 목록 / 폼 위 툴바 | URL 파라미터 `toolbar=메뉴이름` (쉼표로 여러 개) | `PMCProjectSummaryToolBar` |
| 툴바 안 드롭다운 | 툴바 menu 안에 menu 를 넣음. 아이콘은 `Image` | `PMCProjectSummaryToolBarActions` |
| 객체 트리 (왼쪽 카테고리) | `Tree` menu 안의 타입별 menu. 이름은 타입의 심볼릭 이름과 같아야 함 | `type_Part` |
| 앱 메뉴 / My Desk | OOTB 상위 menu 에 추가(`mod menu ... add`) | `ENCMyDesk` |
| 오른쪽 클릭 메뉴 | menu 이름을 타입의 심볼릭 이름 + `RMB` 로 지음. 없으면 상위 타입의 menu, 그것도 없으면 기본 menu(`AEFDefaultRMB`)가 열림. 열에 setting `RMB Menu` 를 적으면 그 열에서는 그 menu 가 우선 | `type_DOCUMENTSRMB` |
| 목록의 보기(table) 전환 | URL 파라미터 `tableMenu=메뉴이름`. 안의 command 마다 `setting 'table' 'table이름'` | `PMCWBSTableMenu` |
| 행을 펼치는 방식 전환 | URL 파라미터 `expandProgramMenu=메뉴이름` | `PMCRiskListMenu` |

툴바는 보통 두 단으로 만듭니다. 바깥 menu 에는 드롭다운 menu 만 넣고, command 는 드롭다운 menu 에 넣습니다. 버튼이 늘어도 툴바가 길어지지 않고, 드롭다운 menu 를 다른 툴바에도 넣어 쓸 수 있기 때문입니다. URL 에는 바깥 menu 의 이름만 적습니다.

```text
 menu XX_MyPartListToolbar          ← URL 의 toolbar= 에 적는 이름
   └─ menu XX_MyPartActions         ← 드롭다운 (Image = iconActionActions.png)
        ├─ command XX_MyPartCreate
        └─ command XX_MyPartDelete
```

## 객체 트리 menu (type_ menu)

목록에서 이름을 누르면 보통 `emxTree.jsp?objectId=...` 가 열립니다. `emxTree.jsp` 는 객체의 타입으로 `type_타입` menu 를 찾아 왼쪽 카테고리 목록과 첫 화면을 그립니다.

```text
add menu 'type_XX_MyPart'
    label '${NAME} ${REVISION}'
    href  '${COMMON_DIR}/emxForm.jsp?form=type_XX_MyPart&toolbar=XX_MyPartPropertiesToolbar'
    setting 'Registered Suite' 'XXMyApp'
    command 'XX_MyPartProperties'
    command 'XX_MyPartBOM'
    command 'AEFLifecycle'
    command 'AEFHistory'
;
mod menu 'Tree' add menu 'type_XX_MyPart';
```

| 부분 | 의미 |
| --- | --- |
| menu 이름 | 타입의 심볼릭 이름 그대로 (예: `type_XX_MyPart`). 새 타입은 이 이름으로 menu 를 만들고 `Tree` menu 에 추가 |
| `label` | 트리 맨 위에 보이는 객체 이름. `${NAME}`, `${REVISION}`, `$<select식>` 사용 |
| `href` | 객체를 처음 열 때 가운데에 보일 화면. `emxForm.jsp` (속성) 또는 `emxPortal.jsp` (포털) |
| 안의 command | 왼쪽 카테고리. 누르면 가운데 내용 영역에 열림 |
| `Default Category` | 처음 열 카테고리의 command 이름. 적지 않으면 `href` 의 화면이 열림 |
| `Default Category Program`, `Default Category Function` | 처음 열 카테고리를 JPO 로 정함. `Default Category` 가 없을 때만 실행 |

`emxTree.jsp` 에 `treeMenu=메뉴이름` 을 주면 타입 menu 대신 그 menu 를 씁니다. `DefaultCategory=command이름` 은 그 카테고리를 먼저 엽니다. [URL 파라미터](/ui-components/url-parameters#emxtree-jsp)

::: warning 새 타입의 상세 화면이 나오지 않을 때
OOTB 타입은 `type_` menu 가 이미 있지만, 직접 만든 타입에는 이 menu 가 없습니다. `type_새타입` menu 를 만들어 `Tree` menu 에 추가해야 합니다. 추가하지 않으면 가장 가까운 상위 타입의 menu 를 쓰고, 상위에도 없으면 기본 menu(`Default Tree`)를 씁니다.
:::

## 자주 쓰는 OOTB command

카테고리에는 OOTB command 를 그대로 넣어 씁니다.

| command | 화면 |
| --- | --- |
| `AEFLifecycle` | 라이프사이클 (상태 흐름, 승인) |
| `AEFHistory` | 이력 |
| `PMCHistory` | 프로젝트(`Project Space`)의 이력 |

## 동적 command, label

| setting | 대상 | 설명 |
| --- | --- | --- |
| `Dynamic Command Program`, `Dynamic Command Function` | menu, command | 화면이나 메뉴를 열 때 command 목록을 JPO 로 만듦 |
| `Dynamic Label Program`, `Dynamic Label Function` | 툴바의 command | label 을 JPO 로 만듦 (개수 표시 등) |
| `Label Program`, `Label Function` | 트리 menu, 카테고리 command | 트리 맨 위 라벨이나 카테고리 라벨을 JPO 로 만듦 |
| `Structure Program`, `Structure Function` | `Structure Menu` 로 연결한 menu 안의 command | 왼쪽 구조 트리 자식을 JPO 로 만듦 ([구조 트리 만들기](/ui-components/tree#구조-트리-만들기)) |

전체 키 목록: [settings 레퍼런스](/ui-components/settings#command)
