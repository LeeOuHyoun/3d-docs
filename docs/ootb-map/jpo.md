# 주요 JPO <Badge type="info" text="원본 분석" />

OOTB JPO 가운데 직접 불러 쓰거나 구현을 참고할 만한 것을 업무별로 골랐습니다. 이름만 알면 `jpo/이름Base_mxJPO.java` 를 열어 읽으면 됩니다. → [이름 규칙](/ootb-map/#이름-규칙)

- 표의 이름은 설정에 쓰는 이름입니다. `setting 'program' 'emxRoute'` 처럼 `Base` 와 `_mxJPO` 를 뺍니다.
- 대표 메서드는 그 JPO 를 읽기 시작할 자리입니다. 받는 값과 돌려주는 값은 [호출 종류별 인자 구조](/jpo/args) 를 봅니다.
- 내 화면에서 그대로 쓰기 전에 메서드 안을 한 번 읽습니다. 특정 타입이나 관계를 전제로 한 것이 많습니다.
- 이 JPO 들이 다루는 타입과 관계는 [업무 데이터 모델](/data-model/) 에 있습니다.

## 공통 화면, 유틸

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxGenericColumns` | 열 setting 만으로 그림, 상태, 관련 객체, 끌어 놓기 칸을 그리고 싶을 때 | `columnPicture`, `columnStatus`, `columnDropZone` |
| `emxGenericFields` | 폼 필드 setting 만으로 URL 화면, 이미지, 라이프사이클을 넣고 싶을 때 | `fieldURL`, `fieldImages`, `fieldLifecycle` |
| `emxExtendedHeader` | 객체 화면 위쪽 머리글(이미지, 상태, 문서)을 만드는 코드를 볼 때 | `getHeaderContents`, `genHeaderFromJSP` |
| `emxUITable` | 표에서 고친 값을 저장하는 코드를 볼 때 | `updateTableObjects`, `updateIndentedTableObjects` |
| `emxAEFUtil` | 표에서 고른 객체를 지우고, 못 지운 것을 오류 목록으로 보일 때 | `deleteSelectedObjects`, `getErrorObjectIds` |
| `emxAEFFullSearch` | 전체 검색이 결과를 찾는 과정을 볼 때 | `getSearchResults`, `search` |
| `emxAEFCollection` | 사용자가 모아 둔 컬렉션 목록과 그 안의 객체를 읽을 때 | `getCollections`, `getObjects` |
| `emxTypeAhead` | 입력칸 자동 완성 JPO 를 만들 때 상속하는 바탕 | `addValue`, `toXML` |
| `emxTypeAheadPersonSearch` | 사람 자동 완성의 예. `emxTypeAhead` 를 상속해 만든 본보기 | `getApproversIncludePersonsRolesGroups` |
| `emxCommonUtil` | 객체의 모든 개정을 표로 보일 때 | `getAllRevisions` |
| `emxUtil` | 심볼릭 이름을 실제 이름으로 바꾸거나 사람 캐시를 비울 때 | `getAdminNameFromProperties`, `clearPersonCache` |
| `emxPolicyUtil` | 객체 상태가 목표 상태보다 앞인지 뒤인지 비교할 때 | `checkState` |
| `emxJob` | 백그라운드 작업 목록과 상태를 보일 때 | `getMyBackgroundJobs`, `getMyFailedBackgroundJobs` |

## 트리거

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxTriggerManager` | 모든 트리거의 입구. 설정 객체를 고친 뒤 캐시를 비울 때 | `resetCache` · [트리거 개요](/trigger/) |
| `emxTriggerReport` | 타입, 정책에 걸린 트리거를 목록으로 보는 화면 | `getListOfTriggers` |
| `emxTriggerValidation` | 승격 전에 걸려 있는 검사 트리거를 뽑을 때 | `getCheckTriggers` |
| `emxTriggerValidationResults` | 그 검사 트리거를 미리 돌려 결과를 볼 때 | `executeTriggers`, `getTriggerResults` |
| `emxTriggerBasedIndexingUtil` | 객체가 바뀔 때 검색 색인을 다시 만드는 트리거 | `partialIndex`, `index` |

## 부품, BOM

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxPart` | 부품 화면 대부분. EBOM 펼치기, 사용처, 생성 ([상속이 깊음](/ootb-map/#base-와-파생)) | `getStoredEBOM`, `getPartWhereUsed`, `createPartJPO` |
| `enoUnifiedBOM` | BOM 화면에서 고친 내용을 저장할 때 | `updateBOM`, `bomConnection` |
| `enoPartManagement` | 원자재 연결, 여러 부품 한꺼번에 고치기 | `getRawMaterials`, `addRawMaterials`, `massPartUpdate` |
| `emxBOMPartManagement` | 새 개정이 릴리즈될 때 EBOM 을 옮기고 유효 날짜를 넣는 트리거 | `floatEBOMToEnd`, `setEBOMStartEffectivity` |
| `emxPartMarkup` | BOM 변경 표시(markup)를 저장하고 합칠 때 | `saveMarkup`, `mergeMarkup` |
| `emxPartFamily` | 부품군 목록, 기준 부품과 참조 부품 | `getPartFamilies`, `getMasterParts` |
| `emxECSearchMassUpdate` | 검색한 부품을 표에서 한꺼번에 고칠 때 | `getPartSearchEditDetails`, `updateTableColumn` |
| `emxENCFullSearch` | 부품 검색에서 이미 연결한 것, 상위 부품을 빼는 방법의 예 | `excludeRecursiveOIDAddExisting`, `excludeAffectedItems` |
| `emxENCActionLinkAccess` | 부품 화면 명령을 상태에 따라 보이고 숨기는 예 | `isApplyAllowed`, `isPartFamilyObsolete` |
| `WhereUsed` | 여러 타입에 함께 쓰는 사용처 화면 | `getWhereUsed`, `getLevel` |

## 문서, 파일, 이미지

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxCommonDocumentUI` | 객체에 연결된 문서 목록, 문서 개정 목록 | `getDocuments`, `getRevisions` |
| `emxCommonFileUI` | 문서 안 파일 목록, 파일 버전 목록 | `getFiles`, `getFileVersions` |
| `emxCommonDocument` | 문서를 만들면서 파일을 올리는 처리 | `commonDocumentCheckin`, `checkinWithVersion` |
| `emxCommonFile` | 문서 타입이 아닌 객체에 파일을 올리는 처리 | `checkin`, `multiFileCheckin` |
| `emxReferenceDocument` | 참조 문서 목록, 문서가 쓰이는 곳 | `getRelatedDocuments`, `getWhereUsed` |
| `emxDnD` | 끌어 놓은 파일과 이미지를 올릴 때 | `checkinFile`, `columnImage` |
| `emxImage` | 객체에 붙은 이미지 목록, 대표 이미지 | `getImages`, `primaryImageIcon` |
| `emxImageManager` | 썸네일 만들기, 이미지 주소 얻기 | `generateImageThumbnail`, `getImageURLs` |
| `emxRichEditor` | 서식 있는 본문을 파일로 다루는 객체의 화면과 개정 처리 | `getRichTextControl`, `copyFileForRichText` |

## 분류 (라이브러리)

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxLibraryCentralUtil` | 라이브러리 목록, 하위 분류 펼치기 | `getAllLibraries`, `getSubclasses` |
| `emxLibraryCentralClassificationAttributes` | 분류하면 붙는 속성을 폼에 보일 때 | `getClassificationAttributes`, `getClassificationAttributesForForm` |
| `emxClassification` | 객체가 속한 분류와 경로 | `getClassificationIds`, `getClassificationPath` |
| `emxMultipleClassificationAttributeGroup` | 속성 그룹을 만들고 속성을 넣을 때 | `create`, `addAttributes` |

## 변경 관리

Change Request, Change Order, Change Action 은 이름이 `UX` 로 끝나는 `enoECM...` 을 씁니다. `UX` 가 없는 `enoECMChangeRequest`, `enoECMChangeOrder`, `enoECMChangeAction`, `enoECMChangeUtil` 은 메서드가 모두 <Badge type="warning" text="폐기" /> 이므로 새 코드에서 부르지 않습니다.

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `enoECMChangeRequestUX` | 내 CR 목록, CR 만들기, 보류 | `getMyChangeRequests`, `createChangeRequest`, `holdChangeRequest` |
| `enoECMChangeOrderUX` | 내 CO 목록, CO 만들기, 결재할 Task 목록, 생성 폼의 필드 저장 (조정자, 통보 대상, Route 템플릿) | `getMyChangeOrders`, `createChange`, `getChangeTasks`, `connectChangeCoordinator` |
| `enoECMChangeActionUX` | CA 만들기, CO 나 CR 에 연결, CA 의 대상 목록과 구현 결과 | `createChangeAction`, `connectChangeActionUnderCO`, `getAffectedItems`, `getImplementedItems` |
| `enoECMChangeUX` | CO 소유자 바꾸기, 객체에 걸린 CA, CR 의 이름 얻기. 이름 얻기는 표에는 못 쓰고 JPO 에서 부름 (`args[0]` 이 객체 id, 이름을 이은 글자를 돌려줌) | `transferOwnership`, `getProposedCAsForObject`, `getProposedCRsForObject` |
| `emxECO` | ECO 타입을 쓰는 변경 절차 | `getAffectedItems`, `createECO` |
| `emxECR` | ECR 타입을 쓰는 변경 절차 | `getRelatedECOOIDs`, `getRoutes` |
| `emxCommonEngineeringChange` | Engineering Change 타입을 쓰는 변경 절차 | `getObjectECList`, `getAllActiveEC` |

## Route, 결재

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxRoute` | Route 목록, 결재 대상 넣고 빼기 검사, 승격과 강등 때 Route 자동 처리 | `getMyRoutes`, `canAddContent`, `triggerAutoStopRoute` |
| `emxRouteTemplate` | Route 템플릿 목록 | `getAllRouteTemplates`, `getAvailability` |
| `emxInboxTask` | 내가 받은 결재 Task 목록, 승인과 반려 뒤 알림 | `getMyDeskTasks`, `getTasksToBeAccepted` |
| `emxLifecycle` | 라이프사이클 화면의 결재 표, 일괄 승인 | `getAllTaskSignaturesOnObject`, `getAllAssignedTasks`, `completeTaskOrSignature` |
| `emxCommonInitiateRoute` | Route 를 시작하는 처리 | `InitiateRoute` |
| `emxCommonCompleteTask` | Task 를 끝냈을 때의 다음 처리 | `completeTask` |

## 프로젝트

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxProjectSpace` | 내 프로젝트 목록 | `getActiveProjects` |
| `emxTask` | WBS 펼치기, 옮기기, 일정 바꾸기 | `getWBSSubtasks`, `cutPasteTasksInWBS`, `updateScheduleChanges` |
| `emxProjectTemplate` | 프로젝트 템플릿과 그 질문 | `getProjectTemplateQuestionList`, `performClonePostProcessActions` |
| `emxProjectMember` | 프로젝트 구성원 목록 | `getMembers`, `hasAccessToModifyProject` |
| `emxCommonPersonSearch` | 구성원을 넣을 때 이미 있는 사람을 빼는 예 | `getMembersIdsToExclude`, `excludeMembersAddPerson` |
| `emxProjectFolder` | 프로젝트 폴더 만들기, 펼치기, 옮기기 | `createNewFolder`, `getTableExpandProjectVaultData` |
| `emxProgram` | 프로그램 목록 | `getMyPrograms`, `getActivePrograms` |
| `emxRisk` | 위험, 기회 등록과 목록 | `createRisk`, `createOpportunity`, `getActiveRisks` |
| `emxProjectBudget` | 예산, 비용 항목 표 | `getTableExpandChildBudgetData`, `addNewActualTransaction` |
| `emxWeeklyTimeSheet` | 주간 근무 기록 입력과 승인 | `getTimesheetInProcess`, `getSubmittedTimesheetForApprover` |
| `emxResourceRequest` | 인력 요청과 계획 표 | `getTableExpandChildResourceRequestData` |
| `emxWorkCalendar` | 휴일이 든 작업 달력 | `getEvents`, `getCalendar` |
| `emxProgramCentralUtil` | 프로젝트 화면의 공용 도우미 | `getPersonFullName`, `getProjectName` |

## 공동 작업, 알림

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxCommonIssue` | 이슈 목록, 소유자 바꾸기 | `getActiveIssues`, `changeOwner` |
| `emxMeeting` | 회의 목록과 안건, 참석자 알림 | `getMeetings`, `getMeetingAgendas`, `meetingNotification` |
| `emxDiscussion` | 객체에 달린 토론 목록 | `getDiscussionList`, `getDiscussionMembersList` |
| `emxWorkspace` | 작업 공간 목록과 폴더 고르기 | `getActiveMyDeskWorkspace`, `getWorkspaceVaults` |
| `emxCommonSubscription` | 구독 화면의 이벤트와 구독자 목록 | `getSubscriptionEventsTableData`, `getSubscribers` |
| `emxSubscriptionManager` | 이벤트가 생겼음을 구독자에게 알릴 때 | `publishEvent` |
| `emxSubscriptionUtil` | 알림을 받을 구독자 모으기 | `getSubscribersList` |
| `emxNotificationUtil` | 알림 객체 설정대로 메일을 보낼 때 | `objectNotification`, `createNotification` |
| `emxMailUtil` | 정해진 사람에게 알림을 바로 보낼 때 ([메일, 알림](/jpo/api/util/mail)) | `sendNotificationToUser`, `getMessage` |

## 사람, 조직, 권한

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxPerson` | 사람 검색, Person 객체와 admin person 맞추기 | `getPersonSearchResult`, `syncPersonAdminObject` |
| `emxCompany` | 회사의 직원, 사업부, 공급사 | `getEmployeeMembers`, `getBusinessUnits`, `getSuppliers` |
| `emxOrganization` | 소유 조직 고르기 화면, 사업장 목록 | `getRootObjectForSelectOrganization`, `getAllLocations` |
| `emxMemberList` | 구성원 목록(Member List) | `getAllMemberLists`, `getMembers` |
| `emxRoleUtil` | 역할 고르기 목록 | `getRolesSearchResults`, `getAllRolesList` |
| `emxGroupUtil` | 그룹 고르기 목록 | `getGroupSearchResults`, `getAllGroupList` |
| `emxDomainAccess` | 객체의 소유권 공유 화면 ([소유권 공유](/jpo/api/util/access)) | `getObjectAccessList`, `addMember`, `deleteAccess` |

## 제품

| JPO | 언제 쓰나 | 대표 메서드 |
| --- | --- | --- |
| `emxProductLine` | 제품 라인 목록과 계층 | `getAllTopLevelOwnedProductLines`, `getProductLineHierarchy` |
| `emxModel` | 모델 목록, 제품 라인에 연결 | `getAllModels`, `connectToProdutLine` |
| `emxProduct` | 제품 목록, 개정, 파생 제품 만들기 | `getAllProducts`, `getRevisionProducts`, `createProductDerivation` |
| `emxBuild` | 빌드 목록 | `getAllBuilds`, `getAllProductBuilds` |
| `emxPLCCommon` | 제품 화면의 구조 탐색기와 검색 제외 | `getStructureListForType`, `excludeConnectedModels` |

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| JPO 파일을 열었는데 생성자만 있음 | 구현은 `이름Base_mxJPO.java` 에 있음. `Base` 에도 없으면 `extends` 를 따라 올라감 |
| 설정에 `emxRouteBase` 를 적었는데 고친 메서드가 안 불림 | 덮어쓴 메서드는 파생 클래스(`emxRoute`)에 있음. 설정에는 `Base` 를 뺀 이름을 씀 |
| OOTB 메서드를 내 표에 걸었더니 목록이 비거나 오류가 남 | 메서드가 `RequestValuesMap`, 특정 관계 이름 같은 값을 전제로 함. 메서드 앞부분의 `programMap.get` 을 확인 |
