# 기존 화면(JSP) UI 구성 요소 개요 <Badge type="info" text="원본 분석" />

3DSpace 의 기존 화면(JSP)은 AEF(Application Exchange Framework)라는 프레임워크가 그립니다. 화면마다 JSP 를 새로 만들지 않고, **command, menu, table, webform, channel, portal** 같은 관리 객체(admin object)를 MQL 로 정의하면 프레임워크 JSP(`emxIndentedTable.jsp`, `emxForm.jsp` ...)가 그 정의를 읽어 화면을 만듭니다. 개발자가 하는 일은 대부분 이 객체를 만들고, **setting** 으로 동작을 정하고, 데이터가 필요하면 JPO 메서드를 연결하는 것입니다.

## 구성 요소 한눈에 보기

| 객체 | 역할 | 화면에서 보이는 모습 | 문서 |
| --- | --- | --- | --- |
| command | 버튼, 메뉴 항목, 탭 하나의 정의. 눌렀을 때 여는 주소(`href`), 라벨, setting 을 정함 | 메뉴 항목, 툴바 버튼, 왼쪽 카테고리, 포털 탭 | [command, menu](/ui-components/command-menu) |
| menu | command 와 menu 를 담는 묶음 | 툴바, 드롭다운, 객체 트리(카테고리 목록), 앱 메뉴 | [command, menu](/ui-components/command-menu) |
| table | 목록 화면의 열(column) 정의 | 목록 / 구조(BOM) 화면의 열 | [table](/ui-components/table) |
| webform (form) | 객체 하나를 보거나 편집하거나 만드는 화면의 필드(field) 정의 | 속성 보기 / 편집 / 생성 화면 | [webform](/ui-components/webform) |
| channel | command 를 탭으로 묶은 영역 하나 | 포털 안의 탭 묶음 | [portal, channel](/ui-components/portal-channel) |
| portal | channel 을 행으로 나눠 배치한 페이지의 정의 (공식 문서의 PowerView) | 한 화면이 여러 영역으로 나뉜 페이지 | [portal, channel](/ui-components/portal-channel) |
| page | 설정 파일 성격의 텍스트(XML 등) 저장 | 직접 보이지 않음. 화면 동작 설정으로 읽힘 | - |

table, webform, portal 은 **혼자서는 열리지 않습니다**. command, menu, table column 등의 `href`(또는 `range`)가 `emxIndentedTable.jsp?table=...`, `emxForm.jsp?form=...`, `emxPortal.jsp?portal=...` 처럼 이름을 전달해야 화면이 됩니다.

## 중첩 구조

```text
 앱 메뉴 / My Desk (menu)
   └─ command ──href──▶ emxIndentedTable.jsp?table=XX_MyPartSummary
                                     &program=XX_MyPartUI:getList
                                     &toolbar=XX_MyPartListToolbar
                                           │
          ┌────────────────────────────────┼────────────────────────────┐
          ▼                                ▼                            ▼
   table XX_MyPartSummary          JPO XX_MyPartUI.getList      menu XX_MyPartListToolbar
   column Name (href=emxTree.jsp)  (행 목록 MapList)              └─ menu XX_MyPartActions (드롭다운)
   column State                                                       ├─ command XX_MyPartCreate
   column ...                                                         └─ command XX_MyPartDelete

 Name 링크 클릭 ─▶ emxTree.jsp?objectId=...
                    └─ menu Tree ─▶ menu type_XX_MyPart (객체 트리, 타입마다 하나)
                                     │ href  = 처음 열 화면 (emxForm.jsp / emxPortal.jsp)
                                     ├─ command XX_MyPartProperties ─▶ emxForm.jsp?form=type_XX_MyPart
                                     ├─ command XX_MyPartBOM        ─▶ emxIndentedTable.jsp?expandProgram=...
                                     ├─ command AEFLifecycle
                                     └─ command AEFHistory

 command ─▶ emxPortal.jsp?portal=XX_MyPartPortal
              portal XX_MyPartPortal
                ├─ 행 1: XX_MyPartChannelA , XX_MyPartChannelB   (channel 절 하나에 적은 channel 은 같은 행에 나란히 놓임)
                └─ 행 2: XX_MyPartChannelC
                          └─ command (탭 하나마다 화면 하나: table / form ...)
```

| 담는 쪽 | 담기는 쪽 | MQL 절 |
| --- | --- | --- |
| menu | command, menu | `command 'A'`, `menu 'B'` (적은 순서대로 표시) |
| channel | command | `command 'A','B'` (쉼표로 나열, 탭이 됨) |
| portal | channel | `channel 'A','B'` 절 하나가 행 하나 |
| command, menu | table, form, portal, 다른 menu | `href` 의 URL 파라미터로 이름을 전달 |
| table column, form field | JPO, 링크로 여는 화면, 선택 창 | `setting 'program'`, `href`, `range` |

## 화면 하나가 조립되는 순서

목록 화면을 여는 command 를 예로 듭니다. 1번은 메뉴를 그릴 때, 2번부터는 메뉴 항목을 누른 뒤에 일어납니다.

1. command 의 `setting 'Access ...'`, `user` 를 검사해 보여 줄지 정합니다. 조건에 맞지 않으면 메뉴에 나오지 않습니다.
2. `href` 의 `${COMMON_DIR}`, `${SUITE_DIR}` 같은 매크로를 실제 경로로 바꾸고, `Target Location` 이 가리키는 곳(가운데 내용 영역, 팝업, 슬라이드인 ...)에 엽니다.
3. `emxIndentedTable.jsp` 가 `table` 이름으로 table 정의를 읽고, `program` 의 JPO 메서드를 호출해 행 목록(object id 목록)을 받습니다.
4. 열마다 `businessobject`(객체)나 `relationship`(연결) 절의 select 식, 또는 열의 `program` / `function` JPO 로 셀 값을 채웁니다.
5. `toolbar` 로 전달한 menu 를 읽어 위쪽 툴바를 그립니다. 툴바의 command 도 1번처럼 접근 검사를 거칩니다.
6. 행을 고르고 툴바 버튼을 누르면, 그 command 의 `Submit`, `Row Select` 설정에 따라 선택 행 id(`emxTableRowId`)를 담아 `href` 로 보냅니다.

::: tip 화면을 고칠 때 먼저 찾을 것
화면에 보이는 문구로 properties 키를 찾고, 그 키를 `label` 로 쓰는 command / column / field 를 찾습니다. command 는 `list command * where "label == '키'";` 로 찾을 수 있습니다. command 를 찾으면 `href` 를 따라 table / form / JPO 로 찾아갑니다.
:::

## 공통 규칙

| 항목 | 내용 |
| --- | --- |
| label | 대부분 문자열 리소스 키 (`emxFramework.Command.Edit`). `Registered Suite` 의 문자열 파일에서 찾음 |
| `Registered Suite` | 어느 앱 소속인지. label 을 찾을 문자열 파일과 `${SUITE_DIR}` 폴더를 정함. [settings](/ui-components/settings#registered-suite) |
| 심볼릭 이름 등록 | 만든 뒤 `add property command_이름 on program eServiceSchemaVariableMapping.tcl to command 이름;` (menu, form, channel, portal 도 같은 형식. table 은 이름 뒤에 `system` 을 더 붙임). [심볼릭 이름](/schema/#심볼릭-이름) |
| OOTB 수정 | `copy` 로 사본을 남긴 뒤 `mod` 로 고침. 사본이 있어야 원래 정의와 비교하고 되돌릴 수 있음 |
| setting 형식 | `setting '키' '값'`. 키에 공백이 들어갈 수 있고(`'Target Location'`), 값은 항상 문자열. 키는 대소문자를 구분하고, 값은 구분하는 것도 있으므로 표기대로 적음 |

`mod` 로 고칠 때는 `add setting` / `remove setting`, `add command` / `remove command`, `order command 이름 순번` 을 씁니다. channel 과 portal 의 순서는 `place` 로 정합니다.

```text
copy command 'PMCRiskMyDesk' 'PMCRiskMyDesk_OOTB';

mod command 'PMCRiskMyDesk'
    add setting 'Access Expression' 'false';

mod menu 'XX_MyPartActions'
    add command 'XX_MyPartExport'
    order command 'XX_MyPartExport' 2;
```

::: tip OOTB 메뉴 숨기기
OOTB command 는 지우지 않고 `add setting 'Access Expression' 'false'` 로 숨깁니다. 이 setting 만 빼면 다시 보입니다.
:::

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [command, menu](/ui-components/command-menu) | command 정의, 툴바 / 드롭다운 / 객체 트리 menu, Target Location, 선택 행 전달하기 |
| [table](/ui-components/table) | table / column 정의, `emxIndentedTable.jsp` (구조 브라우저), 편집 가능한 열 |
| [구조 브라우저](/ui-components/structure-browser/) | 펼치기, 편집과 저장, 행 추가와 연결, JavaScript API |
| [webform](/ui-components/webform) | form / field 정의, `emxForm.jsp` 보기 / 편집, `emxCreate.jsp` 생성 화면 |
| [폼 만들기](/ui-components/form-recipes) | 생성 화면을 간단한 것부터. 값 확인, 필드 연동, 검색 필드, 생성 뒤 처리 |
| [폼 JavaScript](/ui-components/form-js) | 필드 값 읽고 바꾸기, 숨기기, 편집 막기 |
| [표 열 만들기](/ui-components/table-recipes) | 색, 아이콘, 합계, 동적 열, 행별 편집, 정렬, 필터 |
| [객체 트리, 구조 트리](/ui-components/tree) | 카테고리 추가와 조건, 처음 열 카테고리, 구조 트리, 새로 고침 |
| [portal, channel](/ui-components/portal-channel) | 포털 배치, 채널 탭, 포털 안 화면에 전달되는 파라미터 |
| [URL 파라미터](/ui-components/url-parameters) | 화면 JSP 별 URL 파라미터 표 |
| [settings 레퍼런스](/ui-components/settings) | 대상별 setting 키, 값, 의미, 사용 횟수 |

샘플 MQL: [UIComponentSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/UIComponentSample)

JPO 메서드(행 목록, 열 값, range, update, 접근 함수)를 만드는 방법은 [JPO](/jpo/) 문서를 봅니다.
