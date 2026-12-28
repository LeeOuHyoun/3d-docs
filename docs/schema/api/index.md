# MQL 명령 사양 <Badge type="info" text="원본 분석" />

MQL 명령마다 **하는 일, 문법, 예, 결과, 주의할 점** 을 정리한 사양서입니다. OOTB 코드, 공식 가이드, 서버의 help, 3D MQL 도구가 쓰는 문장을 서로 맞춰 보고 적었습니다. MQL 이 처음이면 [MQL 문법과 조회](/schema/mql) 를 먼저 읽습니다.

## 찾는 방법

| 이럴 때 | 볼 곳 |
| --- | --- |
| 하고 싶은 일이 있을 때 | [하고 싶은 일로 찾기](/schema/api/recipes) — 복사해서 바로 쓰는 문장 |
| 문제의 원인을 찾을 때 | [상황별 쿼리](/schema/api/cases) — 차례로 실행할 문장과 결과를 보고 판단하는 법 |
| 명령 이름을 알 때 | 이 페이지의 [명령 색인](#명령-색인) |
| 따옴표, 주석, 패턴을 쓰는 법을 모를 때 | [문장 쓰는 법](/schema/api/syntax) |
| 오류가 났을 때 | [오류](/schema/api/syntax#오류) |
| 3D MQL 도구 화면의 값을 어떤 문장으로 읽는지 알고 싶을 때 | [3D MQL 도구가 쓰는 문장](/schema/api/tools) |
| 문서의 내용이 내 서버에서도 맞는지 확인할 때 | [내 서버에서 확인하기](/schema/api/check) |

## 페이지 목록

**조회**

| 페이지 | 찾을 수 있는 것 |
| --- | --- |
| [객체와 연결 읽기](/schema/api/print) | `print bus`, `print connection`. 객체 하나, 연결 하나의 값 |
| [찾기](/schema/api/query) | `temp query bus`, `query connection`. 조건에 맞는 객체와 연결 |
| [연결 따라 전개하기](/schema/api/expand) | `expand bus`. BOM, 사용처, 연결된 문서 |
| [개수, 최댓값](/schema/api/eval) | `eval expr 'count TRUE' on …`. 숫자 하나로 받기 |
| [select 표현식](/schema/api/select) | 읽을 수 있는 항목. 속성, 상태, 파일, 연결된 객체 |
| [where 식](/schema/api/where) | 조건 쓰는 법. 비교, 패턴, 날짜, 여러 값 |
| [결과 모양](/schema/api/output) | `dump`, `tcl`, `json`, `output`. 결과의 몇 번째 열이 무엇인지 |
| [집합과 정렬](/schema/api/set) | `into set`, `sort set`. 결과를 집합에 저장해 두고 다시 쓰기 |

**데이터 바꾸기**

| 페이지 | 찾을 수 있는 것 |
| --- | --- |
| [객체](/schema/api/bus) | 만들기, 고치기, 복사, 새 리비전, 지우기 |
| [연결](/schema/api/connection) | 연결하기, 연결 해제, 연결의 속성과 상대 객체 바꾸기 |
| [상태와 서명](/schema/api/lifecycle) | `promote`, `approve`, 일정, 승급되지 않을 때 보는 순서 |
| [소유자, 잠금, 공유](/schema/api/access) | 객체마다의 권한과 내 권한 보기 |
| [파일](/schema/api/file) | `checkin`, `checkout`, 파일 목록 |
| [이력](/schema/api/history) | 누가 언제 무엇을 바꿨는지 |

**접속과 실행**

| 페이지 | 찾을 수 있는 것 |
| --- | --- |
| [접속한 사용자](/schema/api/context) | `print context`, `set context`, `push context` |
| [세션, 트랜잭션, 환경](/schema/api/session) | 묶어서 확정하기, 트리거와 이력 끄기, 환경 변수 |
| [파일과 프로그램 실행](/schema/api/program) | `run`, `insert program`, `trace`, JPO 에서 MQL 호출하기, tcl |
| [사람, 역할, 그룹](/schema/api/person) | 사용자 찾기, 역할 보기와 할당하기, 로그인 막기 |
| [서버 정보와 관리](/schema/api/server) | 버전, 설정, 저장소, 라이선스, 검색 색인 |

**관리 객체**

| 페이지 | 찾을 수 있는 것 |
| --- | --- |
| [공통](/schema/api/admin) | `list`, `print`, `add`, `modify`, property, 내보내기 |
| [스키마](/schema/api/admin-schema) | `attribute`, `type`, `relationship`, `interface` |
| [정책](/schema/api/admin-policy) | `policy`, 상태, 권한, 서명, 트리거, `rule` |
| [UI 구성 요소](/schema/api/admin-ui) | `command`, `menu`, `table`, `form`, `program`, `page` |

## 실행하는 방법

| 실행하는 곳 | 방법 | 알아 둘 것 |
| --- | --- | --- |
| MQL 창 | 문장을 입력하고 `;` 로 끝냄 | 먼저 [접속](/schema/api/context#set-context) 을 함 |
| `.mql` 파일 | `run 'C:/work/a.mql';` | 위에서부터 한 문장씩 확정됨 ([run](/schema/api/program#run)) |
| 3D MQL Console, Graph, Navigator | 콘솔에 입력하거나 버튼을 누름 | 자동 완성과 표 보기가 있음 |
| JPO | `MqlUtil.mqlCommand(context, "print bus $1 …", id)` | 한 번에 한 문장, 값은 `$1` 로 전달 ([JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기)) |
| tcl | `tcl;` 뒤에 `mql print bus …` | 반복과 조건이 필요할 때 씀 ([tcl](/schema/api/program#tcl)) |

## 먼저 알아 둘 것

- **문장은 `;` 로 끝납니다.** 이름과 값은 띄어 쓰고, 공백이 있으면 따옴표로 감쌉니다.
- **객체는 id 하나, 또는 타입, 이름, 리비전 셋으로 가리킵니다.** 코드에서는 id 를 씁니다 ([객체를 가리키는 법](/schema/api/syntax#객체를-가리키는-법)).
- **이름은 화면에 보이는 이름이 아니라 실제 이름입니다.** 예를 들어 화면에 "릴리스됨" 으로 나오는 상태의 실제 이름은 `Release` 입니다.
- **결과는 문자열입니다.** `dump |` 를 붙이면 값만 `|` 로 이어서 옵니다. `temp query` 에는 앞 세 열이, `expand` 에는 앞 여섯 열이 자동으로 붙습니다 ([앞에 자동으로 붙는 열](/schema/api/output#앞에-자동으로-붙는-열)).
- **바꾸는 문장은 바로 확정됩니다.** 처음 쓰는 문장은 `start transaction;` 과 `abort transaction;` 사이에서 해 봅니다 ([트랜잭션](/schema/api/session#트랜잭션)).

`검증 필요` 표시가 붙은 내용은 근거는 있지만 서버에서 직접 확인하지 못한 것입니다. [내 서버에서 확인하기](/schema/api/check) 의 파일을 개발 서버에서 실행하면 한꺼번에 볼 수 있습니다.

## 명령 색인

`mod` 는 `modify`, `bus` 는 `businessobject` 의 줄임말입니다 ([줄임말](/schema/api/syntax#줄임말)).

| 명령 | 하는 일 |
| --- | --- |
| [`abort transaction`](/schema/api/session#트랜잭션) | 트랜잭션 되돌리기 |
| [`add 종류`](/schema/api/admin#add-modify-copy-delete) | 관리 객체 만들기 (`add type`, `add policy` …) |
| [`add association`](/schema/api/person#association) | 역할과 그룹을 식으로 묶기 |
| [`add attribute`](/schema/api/admin-schema#attribute) | 속성 만들기 |
| [`add bus`](/schema/api/bus#add-bus) | 객체 만들기 |
| [`add channel`](/schema/api/admin-ui#channel) | 채널 만들기 |
| [`add command`](/schema/api/admin-ui#command) | `command` 만들기 |
| [`add connection`](/schema/api/connection#add-connection) | 연결 만들기. 한쪽 끝을 객체가 아니라 다른 연결로 둘 수도 있음 |
| [`add dimension`](/schema/api/admin-schema#dimension) | 단위 묶음 만들기 |
| [`add expression`](/schema/api/admin-ui#expression) | 식에 이름 붙이기 |
| [`add form`](/schema/api/admin-ui#form) | `form` 만들기 |
| [`add format`](/schema/api/admin-policy#format) | 파일 포맷 만들기 |
| [`add group`](/schema/api/person#group) | 그룹 만들기 |
| [`add index`](/schema/api/admin-schema#index) | 속성에 색인 걸기 |
| [`add inquiry`](/schema/api/admin-ui#inquiry) | 목록 화면에 쓸 조회 문장 저장하기 |
| [`add interface`](/schema/api/admin-schema#interface) | 인터페이스 만들기 |
| [`add menu`](/schema/api/admin-ui#menu) | `menu` 만들기 |
| [`add package`](/schema/api/admin-schema#package) | 패키지(관리 객체 묶음) 만들기 |
| [`add page`](/schema/api/admin-ui#page) | 페이지 객체 만들기 |
| [`add person`](/schema/api/person#add-person-delete-person) | 사용자 만들기 |
| [`add policy`](/schema/api/admin-policy#policy) | 정책 만들기 |
| [`add portal`](/schema/api/admin-ui#portal) | 포털 만들기 |
| [`add program`](/schema/api/admin-ui#program) | 프로그램 객체 만들기 |
| [`add property`](/schema/api/admin#property) | 관리 객체에 이름과 값의 쌍 붙이기, 심볼릭 이름 등록 |
| [`add query`](/schema/api/query#저장한-query) | 조회 조건 저장하기 |
| [`add relationship`](/schema/api/admin-schema#relationship) | 관계 만들기 |
| [`add role`](/schema/api/person#role) | 역할 만들기 |
| [`add rule`](/schema/api/admin-policy#rule) | 여러 정책이 함께 쓰는 권한 만들기 |
| [`add set`](/schema/api/set#add-set-modify-set) | 집합 만들기 |
| [`add table`](/schema/api/admin-ui#table) | `table` 만들기 |
| [`add type`](/schema/api/admin-schema#type) | 타입 만들기 |
| [`add uniquekey`](/schema/api/admin-schema#uniquekey) | 겹치면 안 되는 값 정하기 |
| [`approve bus`](/schema/api/lifecycle#approve-bus) | 서명 승인 |
| [`check license`, `check product license`](/schema/api/server#라이선스) | 라이선스 확인 |
| [`checkin bus`](/schema/api/file#checkin-bus) | 파일 체크인 |
| [`checkout bus`](/schema/api/file#checkout-bus) | 파일 체크아웃 |
| [`commit transaction`](/schema/api/session#트랜잭션) | 트랜잭션 확정 |
| [`compile program`](/schema/api/program#compile-program) | JPO 컴파일 |
| [`connect bus`](/schema/api/connection#connect-bus) | 두 객체 연결하기 |
| [`copy 종류`](/schema/api/admin#add-modify-copy-delete) | 관리 객체 복사 |
| [`copy bus`](/schema/api/bus#copy-bus) | 객체 복사 |
| [`delete 종류`](/schema/api/admin#add-modify-copy-delete) | 관리 객체 지우기 |
| [`delete bus`](/schema/api/bus#delete-bus) | 객체 지우기 |
| [`delete bus … file`](/schema/api/file#파일-삭제) | 파일만 지우기 |
| [`delete connection`](/schema/api/connection#delete-connection) | 연결 하나 지우기 |
| [`demote bus`](/schema/api/lifecycle#demote-bus) | 이전 상태로 강등 |
| [`disable bus`, `enable bus`](/schema/api/lifecycle#enable-bus) | 객체 하나의 승급을 막기, 다시 허용하기 |
| [`disconnect bus`](/schema/api/connection#disconnect-bus) | 두 객체의 연결 해제하기 |
| [`escape`](/schema/api/syntax#escape) | 작은따옴표와 큰따옴표가 모두 들어 있는 값 넣기 |
| [`eval expr`](/schema/api/eval) | 개수, 최댓값, 조건 검사 |
| [`evaluate inquiry`](/schema/api/admin-ui#inquiry) | 저장한 조회 문장 실행하기 |
| [`evaluate query`](/schema/api/query#저장한-query) | 저장한 query 실행하기 |
| [`execute program`](/schema/api/program#execute-program) | JPO, 프로그램 실행 |
| [`exists env`](/schema/api/session#환경-변수) | 환경 변수가 있는지 |
| [`expand bus`](/schema/api/expand) | 연결을 따라 전개하기 |
| [`export`, `import`](/schema/api/admin#export-import) | 정의나 객체를 파일로 내보내기, 가져오기 |
| [`extract program`](/schema/api/program#extract-program) | 서버의 JPO 소스 꺼내기 |
| [`get env`, `set env`, `list env`, `unset env`](/schema/api/session#환경-변수) | 환경 변수 |
| [`help`](/schema/api/syntax#문법-스스로-찾기) | 명령의 문법 보기 |
| [`history on`, `history off`](/schema/api/session#트리거-이력-끄기) | 이력 남기기를 켜고 끄기 |
| [`ignore bus`](/schema/api/lifecycle#ignore-bus) | 서명 하나 건너뛰기 |
| [`insert program`](/schema/api/program#insert-program) | JPO 소스 넣기 |
| [`kill transaction`](/schema/api/server#monitor) | 멈춘 작업 강제로 끝내기 |
| [`list 종류`](/schema/api/admin#list) | 관리 객체 찾기 |
| [`list person`](/schema/api/person#list-person) | 사용자 찾기 |
| [`list property`](/schema/api/admin#property) | 심볼릭 이름 찾기 |
| [`list set`](/schema/api/set#print-set) | 내 집합 목록 |
| [`list vault`, `list store`, `list site`](/schema/api/server#vault-store-site) | 저장 구역과 파일 저장소 |
| [`lock bus`, `unlock bus`](/schema/api/access#잠금) | 잠그기, 잠금 해제하기 |
| [`mod 종류`](/schema/api/admin#add-modify-copy-delete) | 관리 객체 고치기 |
| [`mod bus`](/schema/api/bus#modify-bus) | 속성, 이름, 타입, 정책 바꾸기 |
| [`mod bus … add access`, `add ownership`](/schema/api/access#공유) | 조직, 협업 공간, 사람과 공유 |
| [`mod bus … add history`](/schema/api/history#이력-남기기) | 이력 한 건 남기기 |
| [`mod bus … add interface`](/schema/api/bus#인터페이스) | 인터페이스 붙이기 |
| [`mod bus … current`](/schema/api/bus#이관용-항목) | 승급을 거치지 않고 상태 바꾸기 (이관용) |
| [`mod bus … delete history`](/schema/api/history#이력-삭제) | 이력 지우기 |
| [`mod bus … grant`, `revoke`](/schema/api/access#위임) | 권한 위임, 위임 회수 |
| [`mod bus … move`](/schema/api/file#파일-옮기기) | 파일을 다른 객체로 옮기기 |
| [`mod bus … owner`](/schema/api/access#소유자) | 소유자, 조직, 협업 공간 바꾸기 |
| [`mod bus … rename`](/schema/api/file#파일-이름-바꾸기) | 파일 이름 바꾸기 |
| [`mod bus … reserve`, `unreserve`](/schema/api/access#예약) | 예약, 예약 해제 |
| [`mod bus … state … schedule`](/schema/api/lifecycle#일정) | 예정일 넣기 |
| [`mod connection`](/schema/api/connection#modify-connection) | 연결의 속성, 끝, 관계 바꾸기 |
| [`mod person`](/schema/api/person#modify-person) | 역할 할당하기와 빼기, 로그인 막기 |
| [`mod product`](/schema/api/server#라이선스) | 라이선스 할당 |
| [`monitor server`, `monitor context`](/schema/api/server#monitor) | 서버에서 실행 중인 작업 보기 |
| [`override bus`](/schema/api/lifecycle#override-bus) | 상태의 서명 조건 건너뛰기 |
| [`pop context`, `push context`](/schema/api/context#push-context) | 원래 사용자로 돌아오기, 다른 사용자로 임시 전환 |
| [`print 종류`](/schema/api/admin#print) | 관리 객체의 정의 보기 |
| [`print bus`](/schema/api/print#print-bus) | 객체 하나 읽기 |
| [`print config`, `print system`](/schema/api/server#print-system) | 서버 설정 보기 |
| [`print connection`](/schema/api/print#print-connection) | 연결 하나 읽기 |
| [`print context`](/schema/api/context#print-context) | 지금 접속한 사용자 보기 |
| [`print person`](/schema/api/person#print-person) | 사용자의 역할과 정보 |
| [`print set`](/schema/api/set#print-set) | 집합에 든 객체 읽기 |
| [`print trace`](/schema/api/program#trace) | 지금 남기고 있는 기록 |
| [`print transaction`](/schema/api/session#트랜잭션) | 트랜잭션이 열려 있는지 확인하기 |
| [`print user`](/schema/api/person#이름의-종류-알아보기-print-user) | 이름이 사람인지, 역할인지, 그룹인지 확인하기 |
| [`promote bus`](/schema/api/lifecycle#promote-bus) | 다음 상태로 승급 |
| [`query connection`](/schema/api/query#query-connection) | 조건에 맞는 연결 찾기 |
| [`reject bus`](/schema/api/lifecycle#reject-bus) | 서명 거부 |
| [`revise bus`](/schema/api/bus#revise-bus) | 새 리비전 만들기 |
| [`run`](/schema/api/program#run) | MQL 파일 실행 |
| [`set context`](/schema/api/context#set-context) | 접속하기 |
| [`set transaction savepoint`](/schema/api/session#트랜잭션) | 되돌아갈 지점 표시 |
| [`sort set`](/schema/api/set#정렬) | 집합 정렬 |
| [`start searchindex`, `status searchindex`](/schema/api/server#searchindex) | 검색 색인 |
| [`start transaction`](/schema/api/session#트랜잭션) | 트랜잭션 열기 |
| [`tcl`](/schema/api/program#tcl) | 반복과 조건을 쓰는 스크립트 |
| [`temp query bus`](/schema/api/query#temp-query-bus) | 조건에 맞는 객체 찾기 |
| [`temp webreport`](/schema/api/eval#자주-쓰는-문장) | 값마다 묶어서 세기 |
| [`trace`](/schema/api/program#trace) | 실행한 MQL, SQL 을 파일로 남기기 |
| [`trigger on`, `trigger off`](/schema/api/session#트리거-이력-끄기) | 트리거 켜고 끄기 |
| [`unsign bus`](/schema/api/lifecycle#unsign-bus) | 해 둔 서명 지우기 |
| [`updatestate bus`](/schema/api/lifecycle#updatestate) | 객체의 상태 정보를 정책에 맞추기 |
| [`validate index`](/schema/api/server#validate-index) | 데이터베이스 색인 점검 |
| [`verbose`](/schema/api/program#verbose) | 성공, 실패 메시지 보기 |
| [`version`](/schema/api/server#version) | 서버 버전 |
