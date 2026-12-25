---
layout: home

hero:
  name: ENOVIA 분석 사양서
  text: 3DSpace 서버 · webapps 개발 사양
  tagline: 공식 사양서가 없는 ENOVIA(3DEXPERIENCE) 를 원본 소스로 분석해 정리한 구조, API, 설정 키, 예제
  actions:
    - theme: brand
      text: 처음 읽는 순서
      link: /guide/roadmap
    - theme: alt
      text: 3DSpace 서버
      link: /schema/
    - theme: alt
      text: webapps
      link: /widget/
    - theme: alt
      text: 자주 틀리는 점
      link: /guide/faq

features:
  - title: 3DSpace 서버
    details: 데이터 모델과 MQL, 화면 정의(command, table, webform), JPO, 트리거, properties, 서버 Java, 서버 반영
    link: /schema/
    linkText: 데이터 모델부터
  - title: webapps
    details: AMD 로딩, 위젯과 플랫폼, UWA, 화면 컨트롤, 이벤트, REST API, DataGridView, Tweakers
    link: /widget/
    linkText: 위젯부터
  - title: 레퍼런스
    details: settings 키, JPO 인자 구조, REST 엔드포인트, 컨트롤 옵션 표. 키 이름은 상단 검색(Ctrl + K)
    link: /ui-components/settings
    linkText: settings 레퍼런스
---

## 3DSpace 서버

3DSpace 고전 화면과 서버 로직입니다. 화면 하나는 보통 **데이터 정의(MQL) → 화면 정의 → JPO** 순서로 만듭니다.

| 분야 | 내용 | 문서 |
| --- | --- | --- |
| 데이터 모델 / MQL | type, attribute, policy, relationship, role. MQL 문법과 조회 | [개요](/schema/) · [Admin 객체](/schema/admin) · [Policy](/schema/policy) · [MQL 문법](/schema/mql) · [MQL 명령 사양](/schema/api/) |
| 업무 데이터 모델 | 부품, 변경, 문서, 결재, 이슈가 어떤 타입과 관계로 저장되고, 단추를 누르면 무엇이 바뀌나 | [개요와 색인](/data-model/) · [EBOM](/data-model/ebom) · [변경](/data-model/change) · [문서](/data-model/document) · [결재](/data-model/route) · [이슈](/data-model/issue) · [경로(path)](/data-model/path) |
| UI 구성 요소 | command, menu, table, webform, portal, channel 로 화면 조립 | [개요](/ui-components/) · [command, menu](/ui-components/command-menu) · [table](/ui-components/table) · [webform](/ui-components/webform) · [폼 만들기](/ui-components/form-recipes) · [트리](/ui-components/tree) · [portal, channel](/ui-components/portal-channel) · [URL 파라미터](/ui-components/url-parameters) · [settings](/ui-components/settings) |
| JPO | 화면과 트리거에서 부르는 서버 Java 코드 | [개요](/jpo/) · [인자 구조](/jpo/args) · [DomainObject, select](/jpo/domain-object) · [MqlUtil](/jpo/mql-util) · [유틸리티](/jpo/utils) · [트랜잭션, 권한 전환](/jpo/transaction-context) · [다국어, 예외](/jpo/i18n-exception) · [파일](/jpo/files) · [구독과 알림](/jpo/subscription) · [이력](/jpo/history-guide) · [메서드 레퍼런스](/jpo/api/) |
| 트리거 | 생성, 수정, promote 때 실행되는 검사와 후처리 | [개요](/trigger/) · [등록](/trigger/register) · [시나리오](/trigger/scenarios) · [JPO 인자](/trigger/jpo-args) · [라이프사이클](/trigger/lifecycle) · [채번기](/trigger/generator) |
| properties | 다국어 문자열과 시스템 설정 | [개요](/properties/) · [문자열 리소스](/properties/string-resource) · [시스템 설정](/properties/system-settings) |
| 서버 Java | JPO 밖의 서버 코드. REST 주소 방식과, 배치·외부 DB·메일의 구성 예 (OOTB 아님) | [개요](/server-java/) · [커스텀 REST 서비스](/server-java/rest-service) · [스케줄러](/server-java/scheduler) · [외부 DB](/server-java/external-db) · [메일](/server-java/mail) |
| OOTB 지도 | 주요 JPO, JSP 를 업무별로 "언제 쓰는지" 한 줄씩 | [찾기](/ootb-map/) · [JPO](/ootb-map/jpo) · [JSP](/ootb-map/jsp) |
| 서버 반영 | 고친 것을 서버에 넣는 방법과 순서 | [서버 반영 절차](/deploy/) |

## webapps

3DDashboard 위젯과 브라우저 쪽 화면입니다.

| 분야 | 내용 | 문서 |
| --- | --- | --- |
| AMD 로딩 | 모듈 이름 규칙, `i18n!` · `css!` · `text!` 플러그인, 공통 유틸, 들어 있는 외부 라이브러리 | [개요](/amd/) · [플러그인](/amd/plugins) · [WebappsUtils](/amd/webapps-utils) · [공통 유틸](/amd/utilities) · [외부 라이브러리](/amd/libraries) |
| 위젯과 플랫폼 | `widget` 객체, 설정, 플랫폼 서비스, 플랫폼 화면(3DSearch, 6W 태그, Compass, 상단 바) 연동 | [개요](/widget/) · [widget 객체](/widget/widget-api) · [설정](/widget/preferences) · [대시보드에 올리기](/widget/dashboard-register) · [PlatformAPI](/widget/platform-api) · [Compass 서비스](/widget/compass-services) · [WidgetServices](/widget/widget-services) · [3DSpace 주소, SecurityContext](/widget/space-url) · [언어, Me 환경설정](/widget/i18n-preferences) · [3DSearch](/widget/search) · [6W 태그](/widget/tagger) · [Compass 에 알리기](/widget/compass-pubsub) · [상단 바](/widget/top-bar) · [3DPlay](/widget/3dplay) · [보조 함수 모음](/widget/utils) |
| UWA | 기반 라이브러리 | [개요](/uwa/) · [Core 유틸](/uwa/core) · [DOM](/uwa/element) · [클래스](/uwa/class) · [Model, View](/uwa/mvc) · [Promise](/uwa/promise) · [서버 호출](/uwa/request) · [InterCom](/uwa/intercom) |
| 화면 컨트롤 | 버튼, 입력칸, 다이얼로그, 알림, 메뉴, 자동완성, 속성 패널, 3단 화면 | [개요](/controls/) · [WebUX 컨트롤](/controls/webux-controls) · [다이얼로그](/controls/dialog) · [UIKIT](/controls/uikit) · [알림](/controls/notifications) · [서식 있는 글 편집기](/controls/rich-text) · [메뉴](/controls/menu) · [자동완성](/controls/autocomplete) · [속성 패널](/controls/properties-panel) · [ENOVIA 공용 화면 틀](/controls/enox-components) · [API](/controls/api/webux-controls) |
| 이벤트 | 위젯 간 연동, 선택, 끌어 놓기 | [개요](/events/) · [PubSub](/events/pubsub) · [선택](/events/selection) · [끌어 놓기](/events/drag-and-drop) |
| REST API | 3DSpace REST 호출 규칙과 엔드포인트, 성숙도 변경, 타입 정보, 객체 정보, 관계 탐색 | [공통 규칙](/rest-api/) · [보안 컨텍스트](/rest-api/security-context) · [엔드포인트 목록](/rest-api/catalog) · [documents](/rest-api/documents) · [성숙도 변경, 개정](/rest-api/lifecycle) · [타입, 속성 정보](/rest-api/dictionary) · [e6w](/rest-api/e6w) · [관계 탐색](/rest-api/navigate) |
| DataGridView | 트리 / 표 그리드 | [개요](/datagridview/) · [기본 그리드](/datagridview/getting-started) · [셀 타입](/datagridview/cell-types) · [편집](/datagridview/editing) · [저장 후 반영](/datagridview/save-and-reflect) · [헤더](/datagridview/header) · [행 높이](/datagridview/row-height) · [정렬, 필터](/datagridview/sort-filter) · [행 그룹핑](/datagridview/row-grouping) · [툴바](/datagridview/toolbar) · [트리](/datagridview/tree) · [나눠 불러오기](/datagridview/server-side) · [컬럼 함수](/datagridview/cell-functions) · [우클릭 메뉴](/datagridview/context-menu) · [드래그앤드롭](/datagridview/drag-and-drop) · [셀 직접 그리기](/datagridview/custom-cell) · [상태바](/datagridview/status-bar) · [사용자 뷰](/datagridview/custom-views) · [보조 함수 모음](/datagridview/utils) · [이름 색인](/datagridview/api/key-index) · [API](/datagridview/api/grid-options) |
| Tweakers | 셀, 툴바, 폼의 편집기 | [개요](/tweakers/) · [단독 사용](/tweakers/standalone) · [사용자 타입](/tweakers/custom-type) · [GeneratedToolbar](/tweakers/generated-toolbar) · [API](/tweakers/api/tweaker) |

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 문서 |
| --- | --- |
| MQL 을 처음부터 해 보며 배우고 싶다 | [MQL 따라 하기](/schema/tutorial) |
| 새 type 과 attribute 를 만들고 싶다 | [Admin 객체](/schema/admin) → [새 type 을 추가할 때](/schema/admin#새-type-을-추가할-때) |
| 상태별 권한을 바꾸고 싶다 | [Policy](/schema/policy) |
| 메뉴에 명령을 추가하고 싶다 | [command, menu](/ui-components/command-menu) |
| 펼치는 BOM 화면을 만들고 싶다 | [구조 브라우저 시작하기](/ui-components/structure-browser/) |
| 표에서 바로 고치고 저장하게 하고 싶다 | [편집과 저장](/ui-components/structure-browser/edit) |
| 목록 화면(표)을 만들고 싶다 | [table](/ui-components/table) → [JPO 인자 구조](/jpo/args) |
| 표의 칸에 색을 넣거나 합계를 보이고 싶다 | [표 열 만들기](/ui-components/table-recipes) |
| 상세 / 생성 화면을 만들고 싶다 | [폼 만들기](/ui-components/form-recipes) → [webform](/ui-components/webform) |
| 폼에서 값을 고르면 다른 필드가 바뀌게 하고 싶다 | [필드끼리 연동하기](/ui-components/form-recipes#필드끼리-연동하기) → [폼 JavaScript](/ui-components/form-js) |
| 객체 화면 왼쪽의 카테고리나 구조 트리를 바꾸고 싶다 | [객체 트리, 구조 트리](/ui-components/tree) |
| 명령을 특정 사람에게만 보이고 싶다 | [settings 레퍼런스](/ui-components/settings) → [JPO 인자 구조](/jpo/args) |
| 객체와 연결된 객체를 조회하고 싶다 | [DomainObject, select](/jpo/domain-object) |
| 저장이나 승인 전에 검사하거나, 바뀔 때 다른 일도 하고 싶다 | [트리거](/trigger/) → [트리거 시나리오](/trigger/scenarios) |
| 서버 화면이나 JPO 에서 파일을 올리고 내려받고 싶다 | [파일 다루기](/jpo/files) |
| 객체가 바뀌면 구독한 사람에게 알리고 싶다 | [구독과 알림](/jpo/subscription) |
| 이력을 화면에 보이거나 내 기록을 남기고 싶다 | [이력 다루기](/jpo/history-guide) |
| 비슷한 기능이 OOTB 어디에 있는지 찾고 싶다 | [OOTB 지도](/ootb-map/) |
| 화면 글자를 다국어로 바꾸고 싶다 | [문자열 리소스](/properties/string-resource) |
| 화면의 값이 어느 타입, 관계에 들어 있는지 알고 싶다 | [업무 데이터 모델](/data-model/) |
| 승인, 릴리스, 개정 단추가 데이터를 어떻게 바꾸는지 알고 싶다 | [업무로 찾기](/data-model/#업무로-찾기) |
| 부품이 어느 변경, 이슈에 걸려 있는지 찾고 싶다 | [이 부품이 걸린 변경](/data-model/change-queries#이-부품이-걸린-변경) · [이 부품에 걸린 이슈](/data-model/issue#이-부품에-걸린-이슈) |
| JPO 에서 MQL 을 실행하고 싶다 | [MqlUtil](/jpo/mql-util) |
| 지금 할 일에 맞는 MQL 문장을 바로 복사하고 싶다 | [하고 싶은 일로 찾기](/schema/api/recipes) |
| 승급이 안 되거나 객체가 안 보이는 까닭을 찾고 싶다 | [상황별 쿼리](/schema/api/cases) |
| MQL 명령의 절과 결과 모양을 찾고 싶다 | [MQL 명령 사양](/schema/api/) |
| JPO 에서 로그인 사용자, 날짜 속성, HTML 열을 다루고 싶다 | [자주 쓰는 유틸리티](/jpo/utils) |
| MQL 에서 JPO 를 한 번 실행하고 싶다 (마이그레이션, 정리) | [MQL 에서 실행](/jpo/#mql-에서-실행-mxmain) |
| 권한이 없는 사용자 대신 서버가 처리하게 하고 싶다 | [Context, 트랜잭션, 권한 전환](/jpo/transaction-context) |
| 객체 이름을 자동으로 채번하고 싶다 | [채번기](/trigger/generator) |
| 고친 것을 서버에 반영하고 싶다 | [서버 반영 절차](/deploy/) |
| 위젯이나 외부 시스템이 부를 REST 주소를 만들고 싶다 | [커스텀 REST 서비스](/server-java/rest-service) |
| 정해진 시각마다 배치를 돌리고 싶다 | [Quartz 스케줄러 예](/server-java/scheduler) |
| 외부 시스템의 DB 테이블을 읽고 쓰고 싶다 | [MyBatis 구성 예](/server-java/external-db) |
| 서버에서 메일을 보내고 싶다 | [OOTB 알림·메일](/jpo/api/util/mail) · [SMTP 로 직접 보내는 예](/server-java/mail) |
| 위젯을 처음 만들고 싶다 | [위젯 개요](/widget/) → [AMD 로딩](/amd/) |
| 만든 위젯을 3DDashboard 에 올리고 싶다 | [3DDashboard 에 위젯 올리기](/widget/dashboard-register) |
| 위젯 설정 화면(preferences)을 만들고 싶다 | [위젯 설정](/widget/preferences) |
| 위젯 글자를 다국어로 바꾸고 싶다 | [플러그인 (i18n!)](/amd/plugins) |
| 위젯에서 사용자 언어를 알고 싶다 | [언어와 사용자 환경설정](/widget/i18n-preferences#지금-언어-얻기) |
| 날짜, 숫자를 사용자 언어 형식으로 쓰고 싶다 | [언어와 사용자 환경설정](/widget/i18n-preferences#날짜와-숫자-쓰기) |
| 사용자의 Me 설정(단위, 새 탭에서 열기)을 읽고 싶다 | [언어와 사용자 환경설정](/widget/i18n-preferences#me-환경설정-읽기) |
| 위젯에서 3DSpace 데이터를 읽고 쓰고 싶다 | [3DSpace 주소, SecurityContext](/widget/space-url) → [서버 호출](/uwa/request) → [REST API](/rest-api/) |
| 3DSpace 주소, SecurityContext, CSRF 토큰, 서버 호출 코드를 줄이고 싶다 | [위젯 보조 함수 모음 (WidgetUtils)](/widget/utils) |
| 로그인 사용자와 보안 컨텍스트를 알고 싶다 | [PlatformAPI](/widget/platform-api) · [보안 컨텍스트](/rest-api/security-context) |
| 위젯에서 문서(파일)를 조회하거나 만들고 싶다 | [문서 (documents)](/rest-api/documents) |
| 위젯에서 객체의 상태(성숙도)를 바꾸고 싶다 | [성숙도 변경, 개정](/rest-api/lifecycle) → [라이프사이클과 promote](/trigger/lifecycle) |
| 위젯에서 새 revision 을 만들거나 소유자를 넘기고 싶다 | [성숙도 변경, 개정](/rest-api/lifecycle) |
| 타입, 상태 이름을 사용자 언어로 보이고 싶다 | [타입, 속성 정보](/rest-api/dictionary#값-번역-getnlsofpropertiesvalues) |
| 하위 타입 목록, 타입 아이콘을 받고 싶다 | [타입, 속성 정보](/rest-api/dictionary#하위-타입-gettypeinfo) |
| 타입의 속성 목록과 값 목록(range)을 받고 싶다 | [타입, 속성 정보](/rest-api/dictionary#타입-속성-dictionary-class) |
| 여러 객체의 이름, 제목, 상태를 한 번에 읽고 싶다 | [e6w ObjectInfo](/rest-api/e6w#objectinfo) |
| 로그인, 이름으로 사람을 찾고 싶다 | [e6w PersonSearch](/rest-api/e6w#사람-찾기-personsearch) |
| 사용처(상위), 하위, 첨부 문서를 받고 싶다 | [관계 탐색](/rest-api/navigate#예-사용처-상위-받기) |
| 위젯에 목록 그리드를 넣고 싶다 | [DataGridView](/datagridview/) → [기본 그리드](/datagridview/getting-started) |
| 그리드 셀을 편집하고 서버에 저장하고 싶다 | [편집](/datagridview/editing) → [저장 후 화면 반영](/datagridview/save-and-reflect) |
| 그리드 셀에 콤보, 날짜 같은 편집기를 넣고 싶다 | [셀 타입](/datagridview/cell-types) → [사용자 타입 등록](/tweakers/custom-type) |
| 콤보박스(단독, 그리드 셀)의 목록을 서버에서 받아 넣고 싶다 | [콤보박스에 서버 목록 넣기](/controls/combobox-list) |
| 그리드 셀 값, 콤보 목록, 편집 권한을 서버에서 받아 나중에 넣고 싶다 | [API 로 받아 넣기 (비동기와 타이밍)](/datagridview/async-values) |
| 그리드에 툴바, 정렬, 필터를 넣고 싶다 | [툴바](/datagridview/toolbar) · [정렬과 필터](/datagridview/sort-filter) |
| 그리드를 트리로 만들고, 펼칠 때 하위 행을 불러오고 싶다 | [트리 구조](/datagridview/tree) |
| 그리드 행마다 콤보 목록, 편집 가능 여부, 색을 다르게 하고 싶다 | [컬럼 함수](/datagridview/cell-functions) |
| 그리드 행에 우클릭 메뉴를 넣고, 선택된 행을 알고 싶다 | [우클릭 메뉴와 선택](/datagridview/context-menu) |
| 그리드 헤더 높이를 바꾸거나 헤더를 2단으로 묶고 싶다 | [헤더](/datagridview/header) |
| 그리드 컬럼을 코드로 숨기거나 너비, 순서를 바꾸고 싶다 | [레이아웃 메서드](/datagridview/api/layout-methods) |
| 그리드 행을 같은 값끼리 묶고 싶다 | [행 그룹핑](/datagridview/row-grouping) |
| 그리드 행이 아주 많아서 나눠 불러오고 싶다 | [서버 사이드 데이터](/datagridview/server-side) |
| 그리드 행을 끌어서 순서를 바꾸거나 끌어 놓기를 받고 싶다 | [드래그앤드롭](/datagridview/drag-and-drop) |
| 사용자가 바꾼 그리드 컬럼 너비, 순서를 기억하고 싶다 | [사용자 뷰와 화면 상태 저장](/datagridview/custom-views) |
| 그리드 옵션 이름은 아는데 어느 페이지인지 모르겠다 | [이름 색인 (A-Z)](/datagridview/api/key-index) |
| 그리드 셀을 직접 그리거나 아래에 행 수를 보여주고 싶다 | [셀 직접 그리기](/datagridview/custom-cell) · [상태바](/datagridview/status-bar) |
| 그리드 행 넣기, 찾기, 선택, 저장 결과 반영 코드를 줄이고 싶다 | [보조 함수 모음 (DataGridViewUtils)](/datagridview/utils) |
| 확인 다이얼로그, 알림 메시지를 띄우고 싶다 | [다이얼로그](/controls/dialog) · [알림](/controls/notifications) |
| 확인 창, 입력 창, 고르기 창을 한 줄로 띄우고 싶다 | [보조 함수 모음 (DialogUtils)](/controls/dialog-utils) |
| 다이얼로그를 띄워 목록(그리드)에서 골라 받고 싶다 | [그리드 고르기 창 (gridDialog)](/controls/grid-dialog) |
| 다이얼로그에 라벨과 값을 표로 보여 주고 싶다 | [정보 보기 창 (infoDialog)](/controls/info-dialog) |
| 굵게, 목록, 링크 같은 서식이 있는 글을 입력받고 싶다 | [서식 있는 글 편집기 (CKEditor)](/controls/rich-text) |
| 다른 앱(속성, 변경 조치)을 지금 화면 위에 창으로 열고 싶다 | [TransientWidget](/widget/transient-widget) |
| 객체 속성을 OOTB 화면 그대로 내 위젯 안에서 보이고 편집하고 싶다 | [속성 패널 (EditPropWidget)](/controls/properties-panel) |
| 버튼 하나로 OOTB 정보(속성) 창을 띄우고 싶다 | [OOTB 정보 창으로 열기](/controls/properties-panel#ootb-정보-창으로-열기) |
| ENOVIA 앱처럼 왼쪽 / 가운데 / 오른쪽 3단 화면을 만들고 싶다 | [ENOVIA 공용 화면 틀](/controls/enox-components#_3단-화면-enoxtriptych) |
| 위젯 안에 끌어 옮길 수 있는 떠 있는 패널을 띄우고 싶다 | [ENOVIA 공용 화면 틀](/controls/enox-components#떠-있는-패널-enofloatingpanel) |
| 버튼이나 아이콘을 누르면 메뉴를 띄우고 싶다 | [메뉴 (DS/Menu)](/controls/menu) |
| 요소에 오른쪽 클릭 메뉴를 붙이고 싶다 | [오른쪽 클릭 메뉴](/controls/menu#오른쪽-클릭-메뉴-contextualmenu) |
| 사람이나 객체를 이름으로 찾아 고르는 입력 칸을 만들고 싶다 | [자동완성 입력 (WUXAutoComplete)](/controls/autocomplete#서버에서-찾기) |
| 위젯 안에서 부품 / 도면 / 문서를 3D·2D 로 미리 보고 싶다 | [3D / 2D 미리 보기 (3DPlay)](/widget/3dplay) |
| 패널을 탭으로 묶거나, 사용자가 옮긴 창 위치를 기억하고 싶다 | [창 묶기, 붙이기, 위치 저장](/controls/window-layout) |
| 왼쪽 목록 / 가운데 그리드 / 오른쪽 속성 화면을 만들고 싶다 | [분할 레이아웃 (DockingElement)](/controls/docking-element) |
| 위젯끼리 값을 주고받고 싶다 | [PubSub](/events/pubsub) · [PlatformAPI](/widget/platform-api) · [InterCom](/uwa/intercom) |
| 다른 위젯과 선택을 맞추고 싶다 | [선택 (CSOManager)](/events/selection) |
| 다른 위젯에서 끌어 온 객체를 받고 싶다 | [끌어 놓기](/events/drag-and-drop) |
| 사용자가 연결한 위젯끼리만 메시지를 보내고 싶다 | [WidgetLink](/controls/enox-components#widgetlink-직접-쓰기) |
| 3DSearch 를 열어 사용자가 고른 객체나 사람을 위젯으로 받고 싶다 | [3DSearch 에서 골라 오기](/widget/search) |
| 화면 없이 코드로 3DSearch 검색을 하고 싶다 | [federated search](/widget/search#화면-없이-검색-federated-search) |
| 위젯 목록을 3DDashboard 태그 창(6W)으로 거르고 싶다 | [6W 태그 연동](/widget/tagger) |
| 위젯에서 고른 객체를 Compass 의 앱 실행에 넘기고 싶다 | [Compass 에 선택 객체 알리기](/widget/compass-pubsub) |
| 대시보드 상단 바(+, 도움말 메뉴)에 위젯 명령을 넣고 싶다 | [대시보드 상단 바](/widget/top-bar) |
| webapps 에 들어 있는 Handlebars, CKEditor, Vue, React, Highcharts 를 위젯에서 쓰고 싶다 | [들어 있는 외부 라이브러리](/amd/libraries) |
| 로그를 이름별로 켜고 끄고 싶다 | [공통 유틸](/amd/utilities#logger) |
| 요소 크기가 바뀔 때 다시 그리고 싶다 | [공통 유틸](/amd/utilities#크기-변화-받기) |
| 동작하지 않는데 오류가 없다 | [자주 틀리는 점](/guide/faq) |
| 모르는 용어가 나왔다 | [용어집](/guide/glossary) |
| 원본의 모듈 이름이 어느 문서에 있는지 찾고 싶다 | [모듈 경로 색인](/guide/module-index) |
| 추정으로 적힌 내용만 모아 보고 싶다 | [검증 대기 목록](/guide/verify-list) |

## 레퍼런스 바로가기

| 레퍼런스 | 내용 |
| --- | --- |
| [settings 레퍼런스](/ui-components/settings) | command, table column, webform field 의 setting 키 |
| [URL 파라미터](/ui-components/url-parameters) | emxIndentedTable.jsp, emxForm.jsp 등 화면 JSP 파라미터 |
| [JPO 인자 구조](/jpo/args) | 호출 종류별 programMap 구조와 반환 형식 |
| [JPO 메서드](/jpo/api/) · [조회](/jpo/api/read) · [생성, 수정](/jpo/api/write) · [삭제](/jpo/api/delete) · [유틸리티](/jpo/api/utilities) | OOTB JPO 가 쓰는 메서드의 하는 일, 넘기는 값, 돌려받는 값 |
| [트리거 JPO 인자](/trigger/jpo-args) | 트리거 메서드 형태, macro, 이벤트별 값 |
| [REST 엔드포인트](/rest-api/catalog) | `resources/v1/modeler/*` 목록 |
| [widget 객체](/widget/widget-api) · [PlatformAPI](/widget/platform-api) | 위젯 함수, 이벤트, 플랫폼 함수 |
| [컨트롤 API](/controls/api/webux-controls) · [Windows](/controls/api/windows) · [UIKIT](/controls/api/uikit) | 컨트롤 옵션, 이벤트 |
| [DataGridView API](/datagridview/api/grid-options) · [메서드](/datagridview/api/grid-methods) · [컬럼](/datagridview/api/column-options) · [이벤트](/datagridview/api/events) | 그리드, 컬럼, 이벤트 옵션 |
| [Tweakers API](/tweakers/api/tweaker) · [semantics](/tweakers/api/semantics) | 편집기 속성, 세부 옵션 |

## 이 문서에 대해

- 모든 내용은 원본 소스(enovia2025, 부족하면 2026)에서 확인한 것입니다. → [표기 규칙](/guide/)
- 2025, 2026 한쪽에만 있는 기능은 배지로 표시합니다.
- 문서를 추가하는 방법은 [문서 추가 방법](/guide/contributing) 에 있습니다.
