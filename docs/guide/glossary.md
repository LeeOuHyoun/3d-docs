# 용어집

이 문서에 자주 나오는 말의 뜻을 짧게 적고, 자세히 설명하는 페이지를 연결했습니다. 읽다가 모르는 말이 나오면 여기서 찾습니다.

## 제품과 실행 환경

| 용어 | 뜻 | 자세히 |
| --- | --- | --- |
| 3DEXPERIENCE | 다쏘시스템의 업무 플랫폼. CATIA, DELMIA, ENOVIA 같은 제품을 로그인 한 번으로 함께 씀. ENOVIA 는 그 가운데 제품 데이터와 업무 절차를 관리하는 제품군 | [문서 소개](/guide/) |
| 3DSpace | 부품, 문서, 변경 같은 업무 데이터를 저장하고 관리하는 서버(웹 애플리케이션). JPO, MQL, 3DSpace REST 가 여기서 실행됨 | [서버 반영 절차](/deploy/) |
| 3DDashboard | 위젯을 배치해 쓰는 웹 화면. 위젯은 각자의 iframe 에서 실행됨 | [위젯 개요](/widget/#실행-환경) |
| 3DPassport | 3DEXPERIENCE 의 로그인을 맡는 서버. 한 번 로그인하면 3DSpace, 3DDashboard 같은 서비스를 다시 로그인하지 않고 씀(SSO) | [서버 호출](/uwa/request) |
| 3DCompass | 사용자가 쓸 수 있는 앱을 나침반 모양 메뉴로 보여 주고, 역할과 서비스 주소를 알려 주는 서비스. 위젯이 고른 객체를 미리 알려 두면, 앱을 열 때 그 객체를 전달함 | [Compass 서비스](/widget/compass-services) · [Compass 에 선택 객체 알리기](/widget/compass-pubsub) |
| Platform Management | 구성원, 역할, 앱을 관리하는 관리자 화면 | [Additional App 으로 등록](/widget/dashboard-register#additional-app-으로-등록) |
| Additional App | 관리자가 Platform Management 에서 추가해 Compass 에 보이는 앱. 위젯은 주소나 HTML 파일로, 웹 페이지는 주소로, PC 에 설치된 프로그램은 실행 파일 이름으로 등록함 | [Additional App 으로 등록](/widget/dashboard-register#additional-app-으로-등록) |
| Run Your App | 입력한 주소의 위젯을 그 자리에서 실행해 주는 OOTB 위젯. 개발 중에 확인할 때 씀 | [Run Your App 으로 열기](/widget/dashboard-register#run-your-app-으로-열기) |
| OOTB | Out Of The Box. 제품에 처음부터 들어 있는 스키마, 화면, 기능. 회사가 추가하거나 고친 것(커스텀)과 구별할 때 씀 | [OOTB 를 고칠 때](/schema/admin#ootb-를-고칠-때) |
| 테넌트(tenant), 플랫폼 id | 테넌트는 3DEXPERIENCE 플랫폼 하나. 클라우드에서는 회사마다 따로 씀. 플랫폼 id 는 테넌트를 구별하는 값이고, 위젯은 이 값으로 그 플랫폼의 3DSpace 주소를 찾음. 회사 서버에 직접 설치한 환경(온프레미스)은 보통 `OnPremise` | [플랫폼 id](/widget/space-url#플랫폼-id) |
| webapps | 3DSpace 서버의 `webapps/` 폴더. 웹 화면에 쓰는 모듈이 폴더별로 들어 있음 | [모듈 경로 색인](/guide/module-index) |

## 데이터 모델

| 용어 | 뜻 | 자세히 |
| --- | --- | --- |
| 관리 객체 (admin object) | 스키마를 이루는 정의 하나하나. type, attribute, relationship, policy, role, command, table 등 | [관리 객체 한눈에 보기](/schema/#관리-객체-한눈에-보기) |
| 업무 객체 (business object) | 부품 하나, 문서 하나처럼 업무 데이터 한 건. 어떤 속성을 갖고 어떤 상태를 거치는지는 그 객체의 type 과 policy 가 정함 | [업무 객체(business object) 식별](/schema/#업무-객체-business-object-식별) |
| TNR | type, name, revision 의 머리글자. 이 세 값으로 업무 객체를 구별함. vault 가 다르면 같은 TNR 이 있을 수 있어서 코드에서는 id 로 다룸 | [업무 객체(business object) 식별](/schema/#업무-객체-business-object-식별) |
| id, physicalid | 시스템이 객체마다 붙이는 id. `id` 는 `1234.5678.9012.3456` 형태, `physicalid` 는 16 진수 32 자리. REST 와 위젯은 주로 `physicalid` 를 씀 | [select 문법](/jpo/domain-object#객체) |
| type | 객체의 종류. 그 종류의 객체가 갖는 속성을 정하고, 부모 type 의 속성을 물려받음 | [type](/schema/admin#type) |
| attribute | 객체나 연결이 갖는 값 하나의 정의. 이름, 자료형, 기본값, 선택지를 정함 | [attribute](/schema/admin#attribute) |
| relationship | 연결의 종류. from 쪽과 to 쪽에 올 수 있는 type 을 정함(다른 연결이 끝에 오는 것도 있음). 이 종류로 실제로 이은 하나하나는 연결(connection)이라고 함 | [relationship](/schema/admin#relationship) |
| 경로 (path) | 객체가 다른 객체를 가리키는 참조. 맨 위 제품부터 대상까지 거쳐 가는 객체와 연결을 순서대로 담아, 구조 안의 어느 자리인지까지 나타낼 수 있음. 이슈와 변경이 대상을 가리킬 때 관계 대신 씀 | [경로](/data-model/path) |
| BOM | Bill of Materials(부품 구성표). 제품이나 조립품 하나에 어떤 부품이 몇 개씩 들어가는지 상위와 하위 단계로 나타낸 목록 | [EBOM](/data-model/ebom) |
| EBOM | 설계한 구조대로 짠 BOM(Engineering BOM). ENOVIA 에서는 부모 부품과 자식 부품을 잇는 관계의 이름이기도 함. 수량은 부품이 아니라 그 연결에 저장됨 | [EBOM](/data-model/ebom) |
| MBOM | 공장에서 조립하는 순서와 공정에 맞춰 다시 짠 BOM(Manufacturing BOM). 생산에만 쓰는 자재가 더해지기도 해서 EBOM 과 구조가 다를 수 있음 | 이 문서에서는 다루지 않음 |
| 실제 제품 | Physical Product. 제품 구조를 이루는 조립품과 단품을 나타내는 객체. 공장에서 만든 실물이 아니라 설계 데이터임. 타입 이름은 `VPMReference` | [EBOM 의 타입](/data-model/ebom#타입) |
| CR, CO, CA | CR(Change Request, 변경 요청)은 무엇을 왜 바꿔야 하는지 적어 검토를 받는 요청, CO(Change Order, 변경 지시)는 승인된 변경을 여러 CA 로 나누어 함께 진행하게 하는 지시, CA(Change Action, 변경 실행)는 대상을 실제로 수정, 개정, 릴리스하고 그 기록을 남기는 단위. CA 는 CO 없이도 진행할 수 있음 | [변경](/data-model/change) |
| 버전 객체 | 문서에 체크인한 파일 하나의 버전을 관리하는 객체. 파일 이름과 버전 번호를 가지고, 파일을 교체할 때마다 새 리비전이 생김 | [문서](/data-model/document) |
| 결재선, 결재 작업 (`Route`, `Inbox Task`) | 결재선은 누가 어떤 순서로 승인하거나 검토할지 정하고 진행하는 객체. 결재 작업은 차례가 된 사람이나 그룹에 생기는 할 일로, 승인, 의견 작성, 내용 확인 등이 있음 | [결재](/data-model/route) |
| 연결 id | 연결 하나하나에 붙는 id. select `id[connection]` 으로 읽고, 연결의 속성을 고치거나 연결을 해제할 때 전달 | [API 레퍼런스](/jpo/api/#_1-객체는-객체-id-로-연결은-연결-id-로-가리킵니다) |
| policy | 객체의 라이프사이클 규칙. 거치는 상태와 순서, 상태별 권한, 리비전 이름을 정함 | [policy](/schema/policy) |
| state, current | 객체가 거치는 단계 하나하나가 상태(state). 객체가 지금 있는 상태는 `current` 로 읽음 | [정의](/schema/policy#정의) |
| promote, demote | 다음 상태로 승급하기, 이전 상태로 강등하기 | [라이프사이클과 promote](/trigger/lifecycle) |
| role | 3DSpace 에서 권한을 주는 단위. 사람마다 권한을 주는 대신 role 에 권한을 주고, 사용자에게 role 을 할당함. 앱을 쓸 자격을 주는 플랫폼의 역할(라이선스)과는 다름 | [role](/schema/admin#role) |
| vault | 객체를 저장하는 구역. 업무 데이터는 보통 `eService Production` | [업무 객체(business object) 식별](/schema/#업무-객체-business-object-식별) |
| 심볼릭 이름 | `type_Part` 처럼, 코드에서 스키마의 실제 이름 대신 쓰는 고정된 이름. 실제 이름이 바뀌어도 코드를 고치지 않으려고 씀 | [심볼릭 이름](/schema/#심볼릭-이름) |
| MQL | Matrix Query Language. 스키마를 만들고 데이터를 조회하고 고치는 명령 언어 | [MQL 기본](/schema/mql) |
| select, where | MQL 조회에서 읽을 값과 거를 조건을 적는 식. `print`, `temp query`, `expand` 에서 똑같이 씀. JPO 의 `getInfo`, `getRelatedObjects` 에도 같은 식을 전달함 | [select 표현식](/schema/api/select), [where 식](/schema/api/where), [JPO 의 select](/jpo/domain-object#select-문법) |
| dump | 조회 결과를 항목 이름 없이 값만 구분자로 이어 출력하게 하는 절 | [결과 모양 정하기](/schema/api/output) |
| temp query, expand | 조건에 맞는 객체를 찾는 MQL 명령, 객체 하나에서 연결을 따라가며 전개하는 MQL 명령 | [찾기](/schema/api/query), [전개하기](/schema/api/expand) |
| RPE | Runtime Program Environment. 실행 중인 프로그램, 트리거, MQL 이 문자열 값을 주고받는 환경 변수 공간. `set env`, `get env` 로 다룸 | [환경 변수](/schema/api/session#환경-변수) |
| property | 관리 객체에 덧붙이는 이름과 값의 쌍. 설치한 버전, 원래 이름 같은 정보를 기록함 | [property](/schema/mql#property) |
| 채번기 | 새 객체의 이름을 접두어 + 일련번호로 자동으로 만드는 기능. 이름 규칙을 `eService Object Generator` 객체에 저장해 둠 | [채번기](/trigger/generator) |
| 보안 컨텍스트 (SecurityContext) | 어떤 역할로, 어느 조직과 협업 공간에서 작업하는지를 나타내는 값. `ctx::역할.조직.협업 공간` 형식 | [SecurityContext](/rest-api/security-context#형식) |
| 협업 공간 | Collaborative Space. 팀이나 프로젝트별로 데이터를 나눠 담는 공간. 객체가 속한 공간에 따라 볼 수 있는 사람과 고칠 수 있는 사람이 달라짐 | [SecurityContext](/rest-api/security-context#형식) |

## 서버 화면 (UI 정의)

| 용어 | 뜻 | 자세히 |
| --- | --- | --- |
| command | 화면에 놓는 버튼, 메뉴 항목, 탭 하나의 정의. 눌렀을 때 열 주소(`href`)와 동작을 정하는 setting 을 가짐 | [command, menu](/ui-components/command-menu#command-정의) |
| menu | command 와 다른 menu 를 묶은 것. 툴바, 드롭다운, 객체 트리, 앱 메뉴에 쓰임 | [menu 정의](/ui-components/command-menu#menu-정의) |
| table | 목록 화면에 보여 줄 열의 정의 | [table](/ui-components/table) |
| form (webform) | 속성 화면과 생성 화면에 보여 줄 필드의 정의 | [form](/ui-components/webform) |
| portal, channel | portal 은 3DSpace 화면(JSP) 하나를 여러 영역으로 나누는 정의. 나눈 영역 하나가 channel 이고, channel 안에 command 를 탭으로 넣음. 3DDashboard 와는 다른 기능 | [portal, channel](/ui-components/portal-channel) |
| setting | UI 정의의 동작을 정하는 이름과 값의 쌍 (`Target Location`, `Registered Suite` ...) | [settings 레퍼런스](/ui-components/settings) |
| 구조 브라우저 (Structure Browser) | 3DSpace 기존 화면의 표 (`emxIndentedTable.jsp`). 평면 목록과, BOM 처럼 하위 행을 펼치는 구조를 모두 표시함 | [구조 브라우저](/ui-components/structure-browser/) |
| Registered Suite | UI 정의가 어느 앱에 속하는지 적는 setting. 이 값으로 어떤 문자열 파일과 폴더를 쓸지 정해짐 | [공통 규칙](/ui-components/#공통-규칙) |
| StringResource | 화면에 보이는 문구를 담은 properties 파일. 언어마다 파일이 따로 있음 | [문자열 리소스](/properties/string-resource) |
| Reload Cache | 서버가 캐시에 저장해 둔 UI 정의, 심볼릭 이름, 트리거 설정을 비워서 다시 읽게 하는 관리자 메뉴. `.properties` 파일은 다시 읽지 않아서, 파일을 고쳤으면 서버를 재시작함 | [Reload Cache](/deploy/#reload-cache) |

## 서버 코드

| 용어 | 뜻 | 자세히 |
| --- | --- | --- |
| JPO | Java Program Object. 소스를 DB 에 저장해 두고 서버가 컴파일해 실행하는 Java 클래스 | [JPO 개요](/jpo/) |
| program 객체 | JPO 소스나 CSS 같은 코드를 담는 관리 객체 | [OOTB program 을 고칠 때](/deploy/#ootb-program-을-고칠-때) |
| `_mxJPO` | JPO 파일과 클래스 이름 끝에 붙는 접미어 | [이름 규칙](/jpo/#이름-규칙) |
| `${CLASSNAME}`, `${CLASS:이름}` | JPO 소스에서 자기 클래스와 다른 JPO 클래스를 가리키는 매크로 | [매크로](/jpo/#classname-class-이름) |
| 패키지 JPO | `package` 선언이 있는 JPO. 설정에는 `jpo.plmprovider.Connect` 처럼 패키지까지 씀 | [패키지가 있는 JPO](/jpo/#패키지가-있는-jpo) |
| `mxMain` | 메서드 이름을 주지 않고 JPO 를 실행할 때 호출되는 기본 메서드. MQL 의 `execute program` 과 트리거가 씀 | [MQL 에서 실행](/jpo/#mql-에서-실행-mxmain) |
| Context | 서버에 접속한 세션 하나를 나타내는 객체. 지금 사용자, 보안 컨텍스트, 진행 중인 트랜잭션이 들어 있고, 거의 모든 API 의 첫 파라미터임 | [Context 와 트랜잭션](/jpo/transaction-context) |
| programMap, paramMap, requestMap | 화면이 JPO 에 전달하는 `Map`. `JPO.unpackArgs(args)` 로 꺼낸 것이 `programMap`. 폼 필드와 저장 처리에서는 그 안에 `paramMap` 과 `requestMap` 이 따로 들어 있고, 표를 조회할 때는 요청 파라미터가 바로 들어 있음 | [호출 형태별 인자](/jpo/args#공통) |
| packArgs, unpackArgs | `Map` 을 JPO 의 인자 형식인 `String[]` 에 담는 메서드와, 받은 쪽에서 다시 꺼내는 메서드 | [다른 JPO 에서](/jpo/#다른-jpo-에서) |
| DomainObject | 업무 객체 하나를 읽고 고치는 Java 클래스 | [DomainObject](/jpo/domain-object) |
| MapList, StringList | 조회 결과(`Map` 의 목록)와 select 표현식(문자열의 목록)을 담는 컬렉션 | [MapList, StringList](/jpo/domain-object#maplist-stringlist) |
| pushContext | 현재 사용자를 잠깐 다른 사용자로 바꾸는 호출. 보통 권한이 모자랄 때 슈퍼유저로 바꾸고, 끝나면 `popContext` 로 되돌림 | [pushContext](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) |
| trigger | 객체 생성, 수정, 승급 같은 이벤트가 일어날 때 서버가 자동으로 실행하는 프로그램 | [트리거 개요](/trigger/) |
| Check, Action, Override | 실행되는 시점에 따른 트리거의 세 종류. Check 는 동작하기 전에 검사해 막을 수 있고, Override 는 원래 동작을 대신하고, Action 은 동작이 끝난 뒤에 실행됨 | [Check, Action, Override](/trigger/#check-action-override) |
| 트리거 설정 객체 | `eService Trigger Program Parameters` type 의 객체. 이벤트가 일어나면 어떤 JPO 메서드를 어떤 인자로 호출할지 담음 | [등록](/trigger/register#_1-설정-객체-만들기) |
| Modeler, Service | 커스텀 REST 서비스를 만들 때 작성하는 두 클래스. Modeler 는 주소의 앞부분과 서비스 목록을 정하고, Service 는 요청을 처리함 | [커스텀 REST 서비스](/server-java/rest-service) |
| 인터페이스 테이블 | 외부 시스템과 데이터를 주고받으려고 DB 에 두는 중간 테이블 | [외부 DB](/server-java/external-db#인터페이스-테이블) |

## 웹 (위젯, 화면 컨트롤)

| 용어 | 뜻 | 자세히 |
| --- | --- | --- |
| AMD | Asynchronous Module Definition. 자바스크립트 모듈을 `define` 으로 정의하고 `require` 로 불러오는 방식. 모듈 이름은 `DS/DataGridView/DataGridView` 처럼 `DS/폴더/모듈` 모양이 많음 | [AMD 로딩](/amd/) |
| 묶음 파일 | 한 폴더의 모듈들을 하나로 합쳐 축소(minify)한 파일. `webapps/폴더/폴더.js` 에 있음 | [묶음 파일](/amd/#묶음-파일-concatenated-module) |
| UWA | Universal Widget API. 위젯을 실행하는 환경이자, 클래스, DOM, 이벤트, 요청을 다루는 기본 라이브러리 | [UWA 개요](/uwa/) |
| widget | 3DDashboard 에 배치해 실행하는 앱 하나. 전역 `widget` 객체로 설정과 이벤트를 다룸 | [위젯 개요](/widget/) |
| preference | 위젯마다 따로 저장되는 설정 값 | [preference](/widget/preferences) |
| WAFData | 3DPassport 로그인을 자동으로 처리하면서 서버에 요청을 보내는 모듈 (`DS/WAFData/WAFData`) | [서버 호출](/uwa/request) |
| CSRF 토큰 | 3DSpace 에 쓰기 요청을 보낼 때 먼저 받아 요청 헤더에 넣는 값. 다른 사이트가 사용자 몰래 보내는 요청을 막기 위한 것 | [CSRF 토큰](/uwa/request#csrf-토큰-3dspace-쓰기-요청) |
| PlatformAPI | 위젯 사이에 메시지를 주고받고 플랫폼 정보를 얻는 모듈 | [PlatformAPI](/widget/platform-api) |
| Compass 모듈 | 이름이 비슷한 모듈이 둘. 서비스 주소, 사용자, 역할은 `DS/i3DXCompassPlatformServices/i3DXCompassPlatformServices` 에서 얻고, 고른 객체를 Compass 에 알릴 때는 `DS/i3DXCompassServices/i3DXCompassPubSub` 을 씀 | [Compass 서비스](/widget/compass-services) · [Compass 에 선택 객체 알리기](/widget/compass-pubsub) |
| WebUX (WUX), UIKIT | 화면 컨트롤의 두 계열. 버튼, 입력란, 다이얼로그가 양쪽에 다 있고 만드는 방식과 모양이 다름 | [두 계열의 차이](/controls/#두-계열의-차이) |
| DataGridView | 데이터를 행과 컬럼으로 보여 주고 편집하는 WebUX 의 표 / 트리 그리드 | [DataGridView](/datagridview/) |
| TreeDocument, TreeNodeModel | 그리드가 보여 주는 데이터. TreeDocument 는 데이터 전체이고, TreeNodeModel 은 그 안의 행(노드) 하나 | [구성 요소](/datagridview/#구성-요소) |
| 행 헤더 (row header) | 그리드 맨 왼쪽의 행 번호, 체크박스, 끌기 손잡이가 있는 셀. cellInfos 에서는 columnID 가 -1 | [헤더의 구역](/datagridview/header#헤더의-구역) |
| 컬럼 그룹 | 컬럼 여러 개를 한 제목 아래로 묶은 헤더. 컬럼 옵션 `children` 으로 만들고, 겹쳐 넣으면 3단 이상도 됨 | [헤더를 2단으로 묶기](/datagridview/header#헤더를-2단으로-묶기-컬럼-그룹) |
| layout (grid.layout) | 그리드의 컬럼 배치와 높이를 맡는 객체. 만든 뒤 컬럼을 숨기거나 너비를 바꾸는 함수가 여기에 있음 | [레이아웃 메서드](/datagridview/api/layout-methods) |
| 행 그룹핑, 그룹 행 | 같은 컬럼 값을 가진 행을 그룹 행 아래로 모으는 그리드 기능. 그룹 행은 그리드가 TreeDocument 에 만들어 넣는 행 | [행 그룹핑](/datagridview/row-grouping) |
| 사용자 뷰 (custom view) | 이름을 붙여 저장해 두는 그리드 컬럼 구성(표시, 너비, 순서, 고정, 정렬, 행 그룹). 화면에서는 "테이블 보기 구성..." | [사용자 뷰와 화면 상태 저장](/datagridview/custom-views) |
| 화면 상태 (user preferences) | 사용자가 그리드에서 바꾼 컬럼 너비, 순서, 표시, 고정, 정렬. 그리드 옵션 `identifier` 를 주면 그리드가 자동으로 저장하고 다음에 열 때 복원함 | [저장되는 값과 위치](/datagridview/custom-views#저장되는-값과-위치) |
| 서버 사이드 데이터 (dataSource) | 행을 다 넣지 않고 그리드가 필요한 범위만 서버에 요청하는 방식. `DataSourceBase` 객체의 `getModelItems` 를 덮어써서 씀 | [서버 사이드 데이터](/datagridview/server-side) |
| 무한 스크롤 (onInfiniteScroll) | 스크롤이 끝에 닿으면 호출되는 콜백에서 TreeDocument 에 행을 이어 붙이는 방식 | [스크롤이 끝에 닿으면 행 더하기](/datagridview/server-side#예제-5-대안-스크롤이-끝에-닿으면-행-더하기) |
| dropPosition | 끌어온 항목을 행의 어느 위치에 놓는지 나타내는 값. top(행 앞에), middle(행의 하위로), bottom(행 뒤에) | [놓을 위치 표시](/datagridview/drag-and-drop#놓을-위치-표시) |
| typeRepresentation | 값의 종류를 나타내는 이름 (`string`, `date`, `boolean` ...). 이 이름에 따라 셀의 모양과 편집기가 정해짐. 그리드 컬럼 말고도 폼, 툴바, 단독 편집기에서 씀 | [typeRepresentation](/datagridview/api/type-representation) |
| semantics | 편집기(Tweaker)의 세부 옵션을 담는 객체. 고를 값(`possibleValues`), 최솟값(`minValue`) 등을 넣음 | [semantics](/tweakers/api/semantics) |
| 자동 완성 | 입력하는 대로 후보를 보여 주는 입력란. 여러 개 선택과 자유 입력도 됨. 단독 컨트롤은 `WUXAutoComplete` 이고, 그리드와 폼에서는 타입 `string` 에 `possibleValues` 를 주면 됨 | [자동 완성 입력](/controls/autocomplete) · [자동 완성 편집기](/tweakers/editors#자동-완성-검색-여러-개-선택-자유-입력) |
| 화면 모듈 (view module) | 편집기 안에서 모드(편집, 읽기)별 화면을 그리는 객체. `VIEW_MODULES` 로 고름 | [편집기 직접 만들기](/tweakers/custom-tweaker#화면-모듈) |
| setTweakerValue | 화면 모듈이 사용자 입력으로 편집기 값을 바꿀 때 호출하는 메서드 | [값과 이벤트](/tweakers/custom-tweaker#값과-이벤트) |
| Tweaker | 값 하나를 보여 주고 고치는 편집기 컨트롤 | [Tweakers](/tweakers/) |
| XSO, CSO | XSO 는 고른 항목의 목록을 관리하는 클래스. CSO 는 XSO 를 상속해 창(iframe) 하나에서 지금 선택한 항목을 담는 목록 | [선택](/events/selection) |
| ModelEvents | UI 구성 요소끼리 이벤트를 주고받는 publish / subscribe 객체 | [ModelEvents](/events/pubsub#modelevents) |
| 3DXContent | 앱 사이에 객체 목록을 전달하는 형식 `{ protocol, version, source, data: { items } }`. 끌어 놓기, Compass, 3DPlay 앱 열기에 씀 | [3DXContent 형식](/events/drag-and-drop#_3dxcontent-형식) |
| X3DContentId | 다른 앱이 이 위젯을 열면서 전달한 3DXContent 를 담는 위젯 설정 값 (JSON 문자열) | [플랫폼이 넣어 주는 값](/widget/preferences#플랫폼이-넣어-주는-값) · [3DPlay 앱으로 열기](/widget/3dplay#_3dplay-앱으로-열기-transientwidget) |
| in-context search | 위젯에서 3DSearch 화면을 열어 사용자가 고른 객체, 사람을 받아 오는 방식 (`RegisterContext`, `InContextSearch` 이벤트) | [3DSearch 에서 골라 오기](/widget/search) |
| federated search | 3DSearch 서비스의 검색 REST (`<3DSearch>/federated/search`). 결과는 `results[].attributes[]` | [화면 없이 검색](/widget/search#화면-없이-검색-federated-search) |
| precond | 3DSearch 검색에 항상 `AND` 로 붙는 조건식. 찾을 타입을 제한할 때 씀 | [precond](/widget/search#precond) |
| furtive 모드 | in-context search 에서 3DSearch 를 "객체 고르기" 창으로 여는 모드 (`mode: 'furtive'`). 검색 결과 아래에 취소 / OK 버튼이 나옴 | [옵션](/widget/search#옵션) |
| 6W 태그 | 무엇 / 누가 / 언제 / 어디서 / 왜 / 어떻게 로 나눈 태그. 3DDashboard 태그 창에서 고르면 위젯의 목록이 걸러짐 | [6W 태그 연동](/widget/tagger) |
| 태그 창 (6W Tagger) | 3DDashboard 왼쪽의 태그 목록 화면. 위젯은 TagNavigatorProxy 로 태그를 보냄 | [6W 태그 연동](/widget/tagger) |
| 술어 (predicate) | 3DSearch 검색과 6W 태그에서 속성을 가리키는 이름. `ds6w:type` 은 타입, `ds6w:status` 는 상태 | [URI 표기](/rest-api/dictionary#uri-표기) |
| sixw | 태그 값이 어느 속성의 것인지 적는 키. `ds6w:what/ds6w:type` 처럼 6W 가운데 하나로 시작해 술어로 끝나는 경로를 넣음 | [태그 데이터](/widget/tagger#태그-데이터) |
| 주제 (subject) | 태그를 붙일 대상(목록의 행)을 가리키는 id. OOTB 는 `pid://` + physicalid | [행 id](/widget/tagger#행-id-주제) |
| 상단 바 (Top Bar) | 3DDashboard 맨 위 막대. 사용자 / + / 공유 / 도움말 메뉴가 있음 | [대시보드 상단 바](/widget/top-bar) |
| 성숙도 (maturity) | 객체가 라이프사이클의 어느 상태에 있는지를 웹 화면에서 이르는 말. policy 의 state 와 같은 것. 화면에는 번역한 이름이 나오므로 코드에서는 실제 상태 이름으로 비교함 | [성숙도 변경, 개정](/rest-api/lifecycle) |
| 개정 (revise) | 지금 객체를 바탕으로 새 리비전을 만드는 일 | [성숙도 변경, 개정](/rest-api/lifecycle) |
| dslc | 라이프사이클(성숙도 변경, 개정 등)을 다루는 REST 주소에 들어가는 이름. `/resources/v1/modeler/dslc/` 는 CSRF 토큰이 필요한 공식 웹 서비스이고, `/resources/v1/dslc/` 는 버전 그래프 등에 씀 | [성숙도 변경, 개정](/rest-api/lifecycle) |
| MaturityCmd | OOTB 성숙도 창을 여는 명령 모듈 | [성숙도 변경, 개정](/rest-api/lifecycle) |
| Collaborative Lifecycle | 성숙도, 개정, 복제, 삭제 명령을 모은 OOTB 앱 (`ENOLCMI_AP`) | [성숙도 변경, 개정](/rest-api/lifecycle) |
| EditPropWidget (속성 패널) | OOTB 정보 화면(ID 카드, 탭, 속성 편집 / 저장)을 위젯 안에 넣는 컨트롤 | [속성 패널](/controls/properties-panel) |
| facet (탭) | 속성 패널의 탭 하나. OOTB 탭은 `FACET_*` 상수로 넣고, 직접 만드는 탭은 `FacetsBase` 를 상속한 모듈로 만듦 | [탭](/controls/properties-panel#탭-facet) |
| ENOLCMT_AP | OOTB 정보(Information) 앱의 id. 이 앱의 화면은 `EditPropWidget/EditPropWidget.html` | [OOTB 정보 창](/controls/properties-panel#ootb-정보-창으로-열기) |
| ContextualMenu | 요소에 오른쪽 클릭 메뉴를 붙이는 모듈 (`DS/Menu/ContextualMenu`). 누른 요소부터 `window` 까지 올라가며, 등록된 `callback` 이 반환한 항목을 모두 한 메뉴에 합쳐서 엶 | [오른쪽 클릭 메뉴](/controls/menu#오른쪽-클릭-메뉴-contextualmenu) |
| PushItem / CheckItem / RadioItem | 메뉴(`DS/Menu`) 항목의 종류를 정하는 `type` 값. 차례로 일반 항목, 체크 항목, 하나만 고르는 라디오 항목. 체크했는지는 앱이 직접 관리함 | [메뉴 항목](/controls/menu#항목) |
| elementsTree | WUXAutoComplete 에 후보 목록을 주는 옵션. 배열, TreeDocument, 함수, Promise 를 받음 | [후보를 주는 방법](/controls/autocomplete#후보를-주는-방법) |
| customNode | WUXAutoComplete 에서 후보에 없던 항목임을 나타내는 표시. 자유 입력으로 넣은 항목처럼 후보 밖에서 추가한 노드는 `options.customNode` 가 `true`. 서버 검색에서는 앞에서 고른 항목도 `true` 가 될 수 있음 | [자유 입력과 칩](/controls/autocomplete#자유-입력과-칩) |
| ENOX | OOTB ENOVIA 앱(ENX*, ENO*)이 함께 쓰는 공용 컴포넌트 모음 (ENOXTriptych, ENOXIDCard, ENOXEmptyContent ...). 컴포넌트끼리는 ModelEvents 객체 하나를 함께 쓰며 이벤트로 동작을 맞춤 | [ENOVIA 공용 컴포넌트](/controls/enox-components) |
| Triptych | 왼쪽 / 가운데 / 오른쪽 3단 화면 (`DS/ENOXTriptych/js/ENOXTriptych`) | [3단 화면](/controls/enox-components#_3단-화면-enoxtriptych) |
| 시작 패널 (Welcome Panel) | ENX 앱 왼쪽의 "앱 설명 + 할 일 목록" 패널 | [시작 패널](/controls/enox-components#시작-패널-다섯째-인자) |
| 위젯 연결 (Widget Link) | 사용자가 3DDashboard 에서 두 위젯을 연결하면 그 둘 사이에만 메시지를 보내는 기능 (`DS/WidgetLink/WidgetLink`) | [WidgetLink 직접 쓰기](/controls/enox-components#widgetlink-직접-쓰기) |
| PointerEvents | 마우스와 터치를 `DSpointerdown` 처럼 한 가지 이름으로 바꿔 보내는 WUX 이벤트. `multipleHitCount` 로 더블 클릭을 구별함 | [공통 유틸리티](/amd/utilities#pointerevents) |
| WUX (전역) | `DS/Core/Core` 가 만드는 전역 객체. WUX 컨트롤이 함께 쓰는 함수와 클래스가 들어 있음 | [공통 유틸리티](/amd/utilities#ds-core-core-의-wux-함수) |
| 터치 모드 | WUX 컨트롤을 손가락으로 누르기 쉬운 크기로 그리는 상태 (`TouchUtils.getTouchMode()`) | [공통 유틸리티](/amd/utilities#touchutils) |
| Me 환경설정 (Me preferences) | 사용자가 3DDashboard "Me" 메뉴에서 정한 값. 저장소(Repository)와 키로 읽음 | [언어와 사용자 환경설정](/widget/i18n-preferences#me-환경설정-읽기) |
| 지역 형식 언어 | 2026 Me 설정 `RegionalFormatLanguage`. 날짜, 숫자 형식에 쓰는 언어 | [언어와 사용자 환경설정](/widget/i18n-preferences#_2026) |
| swymlang | Me 메뉴에서 정한 언어를 담는 쿠키 | [언어와 사용자 환경설정](/widget/i18n-preferences#ds-uwpclientcode-i18n) |
| VEN 폴더 | 외부 라이브러리 원본을 담은 webapps 폴더 (VENCKEditor, VENHighChart ...). 위젯은 보통 DS 래퍼 모듈(`DS/CKEditor/CKEditor`)로 불러옴 | [외부 라이브러리](/amd/libraries#래퍼가-하는-일) |
| vu-kit (vuekit) | DS 의 Vue 컴포넌트 모음 (`vu-btn`, `vu-modal` ...). Vue 2 는 vuekit, Vue 3 은 vuekit3 | [외부 라이브러리](/amd/libraries#vue) |
| 3DPlay | 3D 모델과 2D 도면을 보여 주는 뷰어. 내 위젯 안에 넣을 때는 `Player3DPlayWeb` 함수로 만들고, 3DPlay 앱으로 열 때는 앱 id `X3DPLAW_AP` 를 씀 | [3D / 2D 미리 보기](/widget/3dplay) |
| experience (3DPlay) | 3DPlay 가 객체의 타입과 `usage` 옵션을 보고 고르는 화면 모듈 (3DPlayModelViewer, 3DPlay2DExperience ...) | [타입별로 열리는 화면](/widget/3dplay#타입별로-열리는-화면) |
| ds6wg / ds6w URI (curi) | 타입과 속성을 가리키는 짧은 이름. 타입 이름과 속성 이름을 번역해 주는 모듈 FedDictionaryAccessAPI 에서 씀. `ds6wg:<타입>` 과 `ds6wg:<타입>.<속성>` 은 3DSpace 의 타입과 속성, `ds6w:` 로 시작하는 것은 술어 | [타입, 속성 정보](/rest-api/dictionary#uri-표기) |
| e6w | 객체의 기본 정보를 읽고 사람과 객체를 이름으로 찾는 3DSpace 의 공용 REST 서비스 `/resources/v2/e6w/service/...` (ObjectInfo, PersonSearch ...) | [e6w](/rest-api/e6w) |
| ExpresssionSearch | 서버에 정의된 설정 값을 이름 패턴으로 읽는 e6w 서비스. `Expresssion` 의 `s` 가 세 개인 것이 실제 이름 | [e6w](/rest-api/e6w#설정-값-읽기-expresssionsearch) |
| enoviaServer | e6w 를 호출할 때 쓰는 값(tenant, 보안 컨텍스트, 서버 주소, 공통 파라미터)을 담은 전역 객체. `DS/Foundation/FoundationAjax` 가 만듦 | [e6w](/rest-api/e6w#foundation-이-감싸는-방식) |
| 관계 패턴 | 관계 탐색 REST(enorelnav)에서 어떤 관계를 어느 방향으로 따라갈지 고르는 이름. `v6_structure_to` 는 하위, `v6_structure_from` 은 상위 | [관계 탐색](/rest-api/navigate#관계-패턴) |
| getEcosystem | 시작 객체에서 관계로 이어진 객체를 받는 요청. 관계 탐색 REST(enorelnav)에 있음 | [관계 탐색](/rest-api/navigate#getecosystem-요청) |

## 이 문서에서 쓰는 말

| 용어 | 뜻 | 자세히 |
| --- | --- | --- |
| 원본 분석 | 제품에 들어 있는 소스(축소된 자바스크립트, JPO, 설정 파일)를 읽어 정리한 내용. 서버에서 실행해 본 것은 아님 | [버전과 확인 표시](/guide/#버전과-확인-표시) |
| 서버 확인 | 관련 샘플을 실제 ENOVIA 서버에서 실행해 동작을 확인한 내용 | [버전과 확인 표시](/guide/#버전과-확인-표시) |
| 로컬 실행 확인 | 관련 샘플을 ENOVIA 서버 없이 원본 webapps 만으로 PC 에서 실행해 동작을 확인한 내용. 3DSpace 서버 호출과 3DDashboard 안에서의 동작은 확인하지 않음 | [버전과 확인 표시](/guide/#버전과-확인-표시) |
| 검증 필요 | 소스에서 확인하지 못해 추정으로 적은 문장. 실무에 쓰기 전에 서버에서 확인해야 함 | [검증 대기 목록](/guide/verify-list) |
| 커스텀, 직접 만든 것 | OOTB 의 반대말. 제품에 들어 있던 그대로가 아니라 회사가 추가하거나 고친 스키마, 화면, 코드 | [OOTB 를 고칠 때](/schema/admin#ootb-를-고칠-때) |
| `My...`, `XX...` | 예제에 쓰려고 지은 가상의 이름. 실제로 만들 때는 쓸 이름으로 바꿈 | [샘플 소스](/guide/#샘플-소스) |
