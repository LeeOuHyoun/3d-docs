# OOTB 지도 <Badge type="info" text="원본 분석" />

만들려는 기능과 비슷한 것이 OOTB 의 어느 JPO 와 JSP 에 있는지 찾는 색인입니다. 새로 만들기 전에 먼저 찾아보고, 있으면 그대로 호출하거나 읽고 따라 만듭니다. 전부가 아니라 실제로 쓰거나 참고할 만한 것만 담았습니다.

| 찾는 것 | 페이지 |
| --- | --- |
| 서버 로직 (목록, 저장, 트리거) | [주요 JPO](/ootb-map/jpo) |
| 화면과 처리 페이지 | [주요 JSP](/ootb-map/jsp) |
| 위젯의 JavaScript 모듈 | [모듈 경로 색인](/guide/module-index) |

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 파일을 체크인, 체크아웃하는 흐름 이해하기 | [파일 다루기](/jpo/files) |
| 연결된 문서 목록 보이기 | `emxCommonDocumentUI:getDocuments` · [문서](/ootb-map/jpo#문서-파일-이미지) |
| 문서 안 파일 목록 보이기 | `emxCommonFileUI:getFiles` · [문서](/ootb-map/jpo#문서-파일-이미지) |
| 파일 업로드 화면 열기 | `emxCommonDocumentPreCheckin.jsp` · [문서, 파일 JSP](/ootb-map/jsp#문서-파일-components) |
| 끌어 놓은 파일 저장하기 | `emxFileUpload.jsp` → `emxDnD:checkinFile` |
| EBOM 전개, 사용처 보기 | `emxPart:getStoredEBOM`, `getPartWhereUsed` · [부품](/ootb-map/jpo#부품-bom) |
| 내가 받은 결재 목록 | `emxInboxTask:getMyDeskTasks` · [Route](/ootb-map/jpo#route-결재) |
| 객체 하나의 결재 이력 표 | `emxLifecycle:getAllTaskSignaturesOnObject` |
| 객체를 제안된 변경으로 담은 CA(변경 실행) 찾기 (JPO 안에서) | `enoECMChangeUX:getProposedCAsForObject` · [변경](/ootb-map/jpo#변경-관리) |
| WBS 펼치기 | `emxTask:getWBSSubtasks` · [프로젝트](/ootb-map/jpo#프로젝트) |
| 검색 결과에서 이미 연결한 객체 제외하기 | `emxENCFullSearch:excludeAffectedItems` 를 참고 |
| 검색에서 고른 객체를 필드에 넣기 | `emxCommonSelectObject.jsp` · [객체 고르기 JSP](/ootb-map/jsp#객체-고르기-연결-삭제-components) |
| 고른 행의 객체를 삭제하고, 삭제하지 못한 객체 보여 주기 | `emxGenericDeleteProcess.jsp` |
| 고른 행의 객체를 한꺼번에 승급(promote, 화면에는 '승격')하거나 강등하기 | `emxMassPromoteDemote.jsp` |
| 자동 완성 JPO 만들기 | `emxTypeAhead` 상속 |
| 이벤트를 구독자에게 알리기 | `emxNotificationUtil:objectNotification`. 예전 방식은 `emxSubscriptionManager:publishEvent` · [구독과 알림](/jpo/subscription) |
| 타입, 정책에 등록된 트리거 확인하기 | `emxTriggerReportFS.jsp`, `emxTriggerReport` |

## 이름 규칙

command, menu, table, form 같은 UI 정의는 이름 앞부분으로 어느 앱의 것인지 알 수 있습니다. `Registered Suite` 는 command 의 setting 에 적는 값이고, 폴더와 문자열 파일은 `emxSystem.properties` 가 정합니다.

| 이름 앞부분 | 폴더 | Registered Suite | 문자열 파일 | 다루는 것 |
| --- | --- | --- | --- | --- |
| `AEF...` | `common` | `Framework` | `emxFrameworkStringResource` | 공통 화면 |
| `APP...` | `components` | `Components` | `emxComponentsStringResource` | 문서, 결재선(`Route`), 이슈, 사람 |
| `ENC...` | `engineeringcentral` | `EngineeringCentral` | `emxEngineeringCentralStringResource` | 부품, BOM |
| `PMC...` | `programcentral` | `ProgramCentral` | `emxProgramCentralStringResource` | 프로젝트 |
| `ECM...` | `enterprisechangemgtapp` | `EnterpriseChangeMgt` | `emxEnterpriseChangeMgtStringResource` | 변경 |
| `PLC...` | `productline` | `ProductLine` | `emxProductLineStringResource` | 제품 라인, 모델, 제품(`Products`) |
| `LBC...` | `documentcentral` | `LibraryCentral` | `emxLibraryCentralStringResource` | 분류, 라이브러리 |
| `TMC...` | `teamcentral` | `TeamCentral` | `emxTeamCentralStringResource` | 작업 공간 |

JPO 이름은 이 규칙을 엄격히 따르지 않습니다. `emxCommon...` 은 여러 앱이 함께 쓰는 것, `enoECM...` 은 변경, `emxPLC...` 은 제품 라인, `emxLibraryCentral...` 은 분류입니다.

### Base 와 파생

구현은 `이름Base_mxJPO.java` 에 있고, `이름_mxJPO.java` 는 그것을 상속한 클래스로 처음에는 비어 있습니다. 직접 고친 코드가 여기 들어 있을 수도 있습니다. 설정에는 `Base` 를 뺀 이름을 씁니다. → [Base / 파생 구조](/jpo/#base-파생-구조)

상속이 한 단계가 아닌 것도 있습니다. `emxPart` 는 아래처럼 여러 단계로 상속하므로, 메서드가 `emxPartBase` 에 없으면 그 상위 클래스에서 찾습니다.

```text
emxPart → emxPartBase → emxECMBOMPartBase → emxECPartBase → emxBOMPartManagement → … → emxDomainObject
```

## 직접 찾는 방법

색인에 없으면 **비슷하게 동작하는 OOTB 화면** 에서 거꾸로 따라가는 것이 가장 빠릅니다.

1. 그 화면을 열고 개발자도구 Network 탭에서 `emxIndentedTable.jsp`, `emxForm.jsp` 같은 요청의 파라미터를 봅니다. `table`, `form`, `program` 이 그대로 보입니다.
2. MQL 로 그 정의를 봅니다. 열과 필드에 적힌 `program`, `function` 이 실제 코드입니다.
3. 그 JPO 의 `Base` 소스를 열어 메서드를 읽습니다. 소스 파일이 없으면 MQL `print program emxPartBase select code dump;` 로 봅니다.

```text
print table APPDocumentSummary system;
print form type_Part;
print command AEFLifecycle select label href setting dump |;
```

이름을 모를 때는 목록에서 찾습니다.

```text
list command *Document* select name href dump |;
list table system *Route*;
list program emx*Route*;
```

OOTB 소스를 받아 둔 폴더가 있으면 파일 안의 문자열로도 찾습니다. 전체를 한 번에 검색하면 오래 걸리므로 아래처럼 폴더를 좁힙니다. `3dspace` 는 웹앱, `jpo` 는 JPO 소스, `properties` 는 `.properties` 파일을 모아 둔 폴더입니다.

| 찾는 것 | 찾을 폴더 | 검색할 문자열 |
| --- | --- | --- |
| 메서드를 호출하는 화면 | `3dspace/common`, `3dspace/components` 와 앱 폴더 | `emxRoute:getMyRoutes` |
| JPO 에서 JPO 를 호출하는 곳 | `jpo` | `"emxRoute"`, `emxRoute_mxJPO` |
| JSP 를 여는 곳 | 앱 폴더, `3dspace/common/scripts` | `emxFileUpload.jsp` |
| 화면 문구의 사용처 | `properties` 의 영문 `...StringResource.properties` | 화면에 보이는 영어 문구. 찾은 키로 다시 검색 |

## OOTB 코드를 쓰는 세 가지 방법

- **그대로 호출하기**: OOTB 메서드의 이름을 내 table 이나 command 에 적습니다. 업그레이드하면 동작이 바뀔 수 있습니다.
- **일부만 바꾸기**: 파생 클래스에서 그 메서드만 재정의(override)합니다. 그 JPO 를 쓰는 모든 화면에 영향을 줍니다.
- **읽고 따라 만들기**: 내 JPO(`XX_My...`)에 필요한 부분만 옮깁니다. 다른 화면에 영향이 없어 가장 안전합니다.
