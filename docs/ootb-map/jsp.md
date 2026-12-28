# 주요 JSP <Badge type="info" text="원본 분석" />

`3dspace/common` 과 `3dspace/components` 의 JSP 가운데 URL 로 호출하거나 내 JSP 를 만들 때 참고할 만한 것을 골랐습니다. 이름을 보면 종류를 짐작할 수 있습니다.

| 이름 끝 | 뜻 | 호출하는 법 |
| --- | --- | --- |
| `...FS.jsp` | 헤더, 버튼, 본문을 갖춘 창(FS 는 frameset). 본문은 `FS` 를 뺀 이름의 JSP | 창을 열 때는 `FS` 가 붙은 JSP 를 엶 |
| `...Dialog.jsp`, 붙은 말이 없는 이름 | 화면의 본문 | 같은 이름의 `...FS.jsp` 가 있으면 직접 열지 않음 |
| `...PreProcess.jsp` | 화면을 열기 전에 검사하고, 이동할 주소를 정함 | command 의 href |
| `...Process.jsp` | 저장, 삭제 같은 처리. 끝나면 스크립트로 화면을 갱신 | 숨은 프레임 (`listHidden`) 이나 form 의 action |
| `.inc` | 다른 JSP 에 포함하는 조각 파일 | `<%@ include %>` |

## 공통 화면 (common)

command 의 href 에는 `${COMMON_DIR}/emxForm.jsp` 처럼 적습니다.

| JSP | 용도 | 문서 |
| --- | --- | --- |
| `emxIndentedTable.jsp` | 구조, 목록 화면 | [구조 브라우저](/ui-components/structure-browser/) |
| `emxTable.jsp` | 하위 행을 펼치는 기능이 없는 목록 | [table](/ui-components/table) |
| `emxForm.jsp` | 상세, 편집 화면 | [webform](/ui-components/webform) |
| `emxCreate.jsp` | 생성 화면 | [폼 만들기](/ui-components/form-recipes) |
| `emxPortal.jsp` | 여러 화면을 탭과 영역으로 묶기 | [portal, channel](/ui-components/portal-channel) |
| `emxTree.jsp` | 객체 하나를 카테고리와 함께 열기 | [객체 트리](/ui-components/tree), [URL 파라미터](/ui-components/url-parameters#emxtree-jsp) |
| `emxNavigator.jsp` | 전체 화면(메뉴 포함)으로 열기 | [URL 파라미터](/ui-components/url-parameters#emxnavigator-jsp) |
| `emxFullSearch.jsp` | 객체 검색, 선택 창 | [URL 파라미터](/ui-components/url-parameters#emxfullsearch-jsp) |
| `emxLifecycle.jsp` | 라이프사이클 화면 | [URL 파라미터](/ui-components/url-parameters#emxlifecycle-jsp) |
| `emxTypeChooser.jsp` | 타입 선택 창 | |
| `emxVaultChooser.jsp` | vault 선택 창 | |
| `emxHistory.jsp` | 객체 이력 화면 | [이력 다루기](/jpo/history-guide) |
| `emxTimeline.jsp` | JPO 가 반환한 일정을 시간 축으로 그리기 (제품 로드맵이 사용) | |
| `emxChart.jsp` | 표 데이터를 차트로 그리기 | |
| `emxStructureCompare.jsp` | 두 구조 비교 | |
| `emxRenderPDF.jsp` | 보고 있는 폼, 표를 PDF 로 내려받기 | |

## 처리 (common)

| JSP | 용도 |
| --- | --- |
| `emxAEFSubmitJPO.jsp` | 툴바 입력 값과 표 데이터를 JPO 에 전달할 때. `submitProgram`, `submitFunction` 을 받음 ([툴바 setting](/ui-components/settings)) |
| `emxAEFSubmitPopupAction.jsp` | 고른 행을 팝업 창으로 전달할 때. 직접 적지 않아도 프레임워크 스크립트(`emxUICore.js`)가 팝업을 열 때 이 JSP 를 거치게 함 |
| `emxAEFSubmitSlideInAction.jsp` | 고른 행을 슬라이드인 창으로 전달할 때 |
| `emxAEFCheckUniqueResult.jsp` | 객체 선택 필드에 직접 입력한 값으로 찾은 결과가 하나뿐인지 볼 때 |
| `emxGetNameFromId.jsp` | 브라우저 스크립트에서 id 를 보내고 이름을 문자열로 받을 때. `action=objectname` 은 객체 이름, `typename` 은 번역된 타입 이름, `objecttype` 과 `relname` 은 타입과 관계의 심볼릭 이름 (`type_Part`) |
| `emxGenericDeleteProcess.jsp` | 표에서 고른 객체를 삭제하고, 삭제하지 못한 객체를 오류 표로 보여 줄 때 |
| `emxMassPromoteDemote.jsp` | 고른 객체를 한꺼번에 승급(promote, 화면에는 '승격'), 강등 |
| `emxExtendedPageHeaderAction.jsp` | 객체 헤더의 승급, 강등 버튼 처리 |
| `emxFileUpload.jsp` | 끌어 놓은 파일 업로드. `emxDnD:checkinFile` 을 호출 |
| `emxTableExport.jsp` | `emxTable` 목록 내보내기 |
| `emxFreezePaneExport.jsp` | `emxIndentedTable` 화면 내보내기 |
| `emxFormRefresh.jsp` | 폼에서 다른 필드의 값을 다시 읽어 올 때 (JSON 으로 주고받음) |
| `emxFreezePaneGetData.jsp` | 구조 브라우저의 행 데이터 읽기 |
| `emxFreezePaneProcessXML.jsp` | 구조 브라우저에서 고친 값 저장 |
| `emxLifecycleTasksMassApprovalProcess.jsp` | 표에 모은 결재 작업을 한꺼번에 승인, 반려 |
| `emxTriggerIntermediatePage.jsp` | 고른 객체의 Check 트리거를 미리 실행해 결과를 표로 보여 줄 때 |
| `emxDomainAccessProcess.jsp` | 소유권 공유 화면에서 사람이나 조직을 추가하고 제거하는 처리 |

## 관리 도구 (common)

`emxHelpAbout.jsp` 를 뺀 나머지는 `role_AdministrationManager` 나 `role_VPLMAdmin` 역할이 있어야 내용이 나옵니다.

| JSP | 용도 |
| --- | --- |
| `emxReloadCache.jsp` | UI 정의를 고친 뒤 [캐시 비우기](/deploy/#reload-cache) |
| `emxRunMQL.jsp` | 브라우저에서 MQL 실행. `execute` 와 `print program`, `list program` 은 막혀 있음 |
| `emxTriggerReportFS.jsp` | 타입, 정책에 등록된 트리거 보기. `adminObjectType`, `adminObjectName` 을 받음 |
| `emxHelpAbout.jsp` | 설치한 앱과 버전, HotFix 보기 |

## 문서, 파일 (components)

command 의 href 에는 `${COMPONENT_DIR}/emxCommonDocumentPreCheckin.jsp` 처럼 적습니다. 파라미터와 쓰는 순서는 [파일 다루기](/jpo/files) 에 있습니다.

| JSP | 용도 |
| --- | --- |
| `emxCommonDocumentPreCheckin.jsp` | 문서 만들기, 파일 업로드의 시작점. `objectAction` 에 따라 다음 화면으로 보냄 |
| `emxCommonDocumentCheckinProcess.jsp` | 파일을 저장하는 처리. `JPOName`, `appProcessPage` 로 저장 JPO 와 다음 화면을 바꿀 수 있음 |
| `emxCommonDocumentPreCheckout.jsp` | 파일 내려받기의 시작점 |
| `emxComponentsCheckout.jsp` | `objectId`, `format`, `fileName` 으로 파일 하나 내려받기 |
| `emxCommonDocumentLock.jsp`, `emxCommonDocumentUnlock.jsp` | 받은 id 의 객체를 잠그기, 잠금 해제. 파일을 잠그려면 문서가 아니라 버전 객체의 id 를 전달 |
| `emxCommonDocumentRevise.jsp` | 문서 개정 |
| `emxCommonDocumentRemove.jsp` | 고른 문서의 연결 해제, 파일이나 버전 삭제 |
| `emxImageManager.jsp` | 객체 이미지 관리 창 |
| `emxLaunch3DPlay.jsp` | 객체를 3DPlay 로 보기 |

## 객체 고르기, 연결, 삭제 (components)

| JSP | 용도 |
| --- | --- |
| `emxCommonSelectObject.jsp` | 검색 창에서 고른 객체를, 검색 창을 연 화면의 필드에 넣기. 검색 창의 `submitURL` 에 적음 |
| `emxCommonSelectPerson.jsp` | 검색 창에서 고른 사람을, 검색 창을 연 화면의 필드에 넣기 |
| `emxCommonConnectObjects.jsp` | 검색 창에서 고른 객체를 관계로 연결 |
| `emxCommonDeleteObjects.jsp` | 예전 검색 결과 표 (`emxTable`) 에서 고른 객체 삭제. OOTB `...Central` 앱 전용이라 새로 만들 때는 `emxGenericDeleteProcess.jsp` 를 씀 |
| `emxComponentsConfigurableTableDisconnectProcess.jsp` | 고른 행의 연결을 해제하는 예. `role_OrganizationManager`, `role_CompanyRepresentative`, `role_VPLMAdmin` 중 하나가 없으면 해제하지 않고 끝남 |
| `emxComponentsStoreFormDataToSession.jsp` | 폼 값이 많아 URL 로 전달하기 어려울 때. 값을 세션에 저장하고, 나중에 꺼낼 때 쓸 키를 받음 |

## Route, 결재 (components)

| JSP | 용도 |
| --- | --- |
| `emxRouteWizardCreateDialogFS.jsp` | 결재선(`Route`, 화면에는 '결재 라인') 만들기 마법사 |
| `emxRouteStart.jsp` | 결재선 시작, 중지한 결재선 재개. 시작해도 되는지 `emxRoute` 로 먼저 검사 |
| `emxStopRouteProcess.jsp` | 진행 중인 결재선 중지 |
| `emxRouteRestart.jsp` | 결재선을 개정해 처음부터 다시 시작 |
| `emxRouteTaskDetailsFS.jsp` | 결재 작업(`Inbox Task`) 상세 |
| `emxTaskCompleteProcess.jsp` | 결재 작업 하나 완료하기 |
| `emxUserTasksSummaryLinksProcess.jsp` | 내 결재 작업 목록에서 고른 작업을 한꺼번에 완료하기. 전자 서명이 필요한지도 확인 |
| `emxRouteAcceptTask.jsp` | 그룹이나 역할에 배정된 결재 작업을 내가 맡기(Accept) |

## 구독, 이슈, 사람 (components)

| JSP | 용도 |
| --- | --- |
| `emxSubscriptionDialog.jsp` | 객체 이벤트 구독 창 |
| `emxPushSubscriptionDialog.jsp` | 다른 사람을 구독자로 등록하는 창 |
| `emxIssueCreateDialog.jsp` | 이슈 만들기 |
| `emxIssueUtil.jsp` | 이슈 만들기, 삭제, 닫기 처리 |
| `emxComponentsPeopleDetailsFS.jsp` | 사람 상세 |

## 내 JSP 에 포함하는 파일 (include)

경로는 `3dspace` 폴더를 기준으로 적었습니다. 내 앱 폴더의 JSP 에서는 `<%@include file = "../common/emxNavigatorInclude.inc"%>`, `<%@include file = "../emxUICommonAppInclude.inc"%>` 처럼 한 단계 위로 올라가서 적습니다. 이 두 파일은 모두 `context` 변수를 선언하므로 한 JSP 에 하나만 넣습니다.

| 파일 | 하는 일 |
| --- | --- |
| `common/emxNavigatorInclude.inc` | 로그인을 확인하고 `context`, `emxGetParameter` 를 쓸 수 있게 함. `common` 의 JSP 가 주로 씀 |
| `emxUICommonAppInclude.inc` | 앱 폴더의 JSP 맨 앞에 넣음. 로그인을 확인하고 `context`, `emxGetParameter` 를 쓸 수 있게 함 |
| `emxUICommonHeaderBeginInclude.inc`, `emxUICommonHeaderEndInclude.inc` | 앞의 것은 `<html>`, `<head>` 를 열고 공통 스크립트를 불러옴. 뒤의 것은 `</head>` 를 닫고 `<body>` 를 엶 |
| `emxUICommonEndOfPageInclude.inc` | 페이지 맨 끝에 넣음. `</body>`, `</html>` 을 닫음 |
| `common/emxUIConstantsInclude.inc` | 화면 스크립트 상수 (`emxUIConstants`) |
| `common/emxNavigatorTopErrorInclude.inc`, `common/emxNavigatorBottomErrorInclude.inc` | 세션의 `error.message` 를 경고창으로 띄우기. `Top` 은 페이지 위에, `Bottom` 은 아래에 함께 넣음 |
| `emxMQLNotice.inc` | 트리거가 보낸 메시지(notice, warning, error)를 경고창으로 띄우기 |
| `common/enoviaCSRFTokenInjection.inc` | form 안에 넣음. CSRF 토큰을 담은 숨은 필드를 만듦 |
| `common/enoviaCSRFTokenValidation.inc` | 저장이나 삭제를 처리하는 JSP 에 넣음. 받은 토큰이 맞는지 검사함 |
| `emxRequestWrapperMethods.inc` | `emxGetParameter`, `emxGetParameterValues` 함수 |
| `emxTagLibInclude.inc` | `<emxUtil:...>`, `<xss:...>` 태그를 쓸 수 있게 함 |

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 팝업에 제목과 버튼이 없음 | `FS` 를 뺀 본문 JSP 를 연 것이 원인. `...FS.jsp` 를 열어야 함 |
| 관리 도구 JSP 를 열었는데 빈 화면 | 관리자 역할이 없으면 아무것도 출력하지 않고 끝남 |
| 처리 JSP 에서 예외가 났는데 아무 표시가 없음 | 오류 메시지가 세션의 `error.message` 에만 담김. `emxNavigatorBottomErrorInclude.inc` 를 넣어야 경고창이 뜸 |
