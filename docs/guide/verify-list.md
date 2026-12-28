---
search: false
---

# 검증 대기 목록

본문에 <Badge type="danger" text="검증 필요" /> 배지가 붙은 추정 사양 350 곳을 모은 목록입니다. 실무에 쓰기 전에 서버에서 확인합니다.

- 각 줄 앞의 링크는 그 문장이 있는 절로 갑니다.
- MQL 명령 사양의 추정은 [내 서버에서 확인하기](/schema/api/check) 의 파일 하나로 한 번에 확인합니다.
- 확인했으면 원래 페이지에서 배지를 지우고 문장을 단정형으로 고칩니다. 다르게 동작하면 내용을 고칩니다.
- 이 페이지는 `npm run docs:verify-list` 로 다시 만듭니다. 직접 고치지 않습니다.

## 데이터 모델 / MQL (183)

### Attribute, Type, Relationship, Role (3)

- [자료형](/schema/admin#자료형) : `timestamp` : `date` 와 저장 정밀도가 어떻게 다른지는 확인하지 못했습니다
- [나중에 수정하기](/schema/admin#나중에-수정하기) : `mod type ... remove attribute` 를 하면 그 type 의 기존 객체에 있던 값도 사라지는 것으로 보입니다.
- [OOTB 를 고칠 때](/schema/admin#ootb-를-고칠-때) : 정의를 지우면 그 attribute 값이나 연결이 함께 사라지는 것으로 보입니다.

### access (소유자, 잠금, 예약, 위임, 공유) (8)

- [소유자](/schema/api/access#소유자) : `organization O` : `changesov` 권한이 필요한 것으로 보임
- [잠금](/schema/api/access#잠금) : `comment 설명` : 이력에 남는 것으로 보임
- [잠금](/schema/api/access#잠금) : 정책에 `enforce`(잠금 강제)가 켜져 있으면 잠근 사람만 체크인할 수 있는 것으로 보입니다.
- [예약](/schema/api/access#예약) : 예약한 사람만 고치게 하는 설정으로 보입니다.
- [위임](/schema/api/access#위임) : 모두 회수할 때는 `revoke all` 이라고 적습니다. 조건 없이 `revoke` 만 썼을 때의 동작은 확인하지 못했습니다.
- [공유](/schema/api/access#공유) : 부모의 권한 가운데 `as` 에 적은 것만 물려받는 것으로 보입니다.
- [공유](/schema/api/access#공유) : 화면의 접근 권한 표 : 보이지 않는 것으로 보임
- [공유](/schema/api/access#공유) : 정책이 준 권한을 줄이는 데는 쓰지 못하는 것으로 보입니다.

### 정책 (policy, state, 권한, signature) (14)

- [policy](/schema/api/admin-policy#policy) : `enforce` : 파일을 잠근 사람만 체크인하게 함
- [policy](/schema/api/admin-policy#policy) : `excludesecurityindex` : 이 정책의 객체를 권한 색인에서 뺌
- [policy](/schema/api/admin-policy#policy) : 지금 상태는 자동으로 바뀌지 않습니다.
- [state](/schema/api/admin-policy#state) : `version` : `false` 면 파일 체크인이 아예 막히는지는 확인하지 못함
- [state](/schema/api/admin-policy#state) : `published` : 무엇이 달라지는지는 확인하지 못함
- [state](/schema/api/admin-policy#state) : `enforcereserveaccess` : 예약한 사람만 고치게 함
- [권한](/schema/api/admin-policy#권한) : <code>{any &#124; single &#124; ancestor &#124; descendant} organization</code> : 뒤의 둘은 어느 쪽이 상위여야 하는지, 같은 조직도 되는지 확인하지 못함
- [권한](/schema/api/admin-policy#권한) : `localfilter "식"` : 검색 색인에서도 판단할 수 있음
- [권한](/schema/api/admin-policy#권한) : `single`, `maturity` 의 자세한 판단 기준은 확인하지 못했습니다.
- [권한](/schema/api/admin-policy#권한) : 1번에서 뺀 권한도 이렇게 다시 줄 수 있는지는 확인하지 못했습니다.
- [signature](/schema/api/admin-policy#signature) : `filter` : 누가 승인했는지와 상관없이 식이 참이면 승인된 것으로 봄
- [signature](/schema/api/admin-policy#signature) : 서명 절에 이름을 적는 것과 별도로 필요합니다.
- [trigger](/schema/api/admin-policy#trigger) : 이미 있으면 `add` 로 덧붙지 않을 수 있습니다.
- [format](/schema/api/admin-policy#format) : 확장자(`suffix`)나 여는 프로그램을 정하는 절도 있는 것으로 보입니다.

### 스키마 (attribute, type, relationship …) (20)

- [attribute](/schema/api/admin-schema#attribute) : `type` : 만든 뒤에는 바꿀 수 없는 것으로 보임
- [attribute](/schema/api/admin-schema#attribute) : `date`, `timestamp` : 둘의 정밀도 차이는 확인하지 못함
- [attribute](/schema/api/admin-schema#attribute) : `range between 1 inclusive 10 inclusive` : 끝값을 빼려면 `exclusive`
- [attribute](/schema/api/admin-schema#attribute) : `range match 'A*'` `!match` : [where 의 match](/schema/api/where#문자열-패턴) 처럼 대소문자를 가리는 것으로 보임
- [attribute](/schema/api/admin-schema#attribute) : `range smatch 'A*'` `!smatch` : 위와 같고 대소문자를 가리지 않는 것으로 보임
- [attribute](/schema/api/admin-schema#attribute) : 기본값은 `range` 안의 값으로 정합니다. 기본값으로 쓰던 선택지를 뺄 때는 `default` 를 같은 문장에서 바꿉니다.
- [attribute](/schema/api/admin-schema#attribute) : `default` 를 바꿨으면 이미 있는 객체의 값은 따로 고칩니다. 이미 있는 객체의 값은 바뀌지 않습니다.
- [dimension](/schema/api/admin-schema#dimension) : `multiplier`, `offset` : 기준 단위로 바꿀 때 곱할 값, 더할 값
- [dimension](/schema/api/admin-schema#dimension) : `add dimension` 에 단위를 함께 적는 형식은 아직 실행해 보지 못했습니다.
- [type](/schema/api/admin-schema#type) : `remove attribute` 를 하기 전에 그 속성의 값을 따로 저장해 둡니다. 그 타입의 객체에 있던 값도 사라지는 것으로 보입니다.
- [type](/schema/api/admin-schema#type) : 객체가 있는 타입은 지울 수 없습니다.
- [relationship](/schema/api/admin-schema#relationship) : 켜도 있던 것은 남습니다.
- [relationship](/schema/api/admin-schema#relationship) : 하나 더 연결하면 오류가 납니다.
- [interface](/schema/api/admin-schema#interface) : 떼면 그 속성의 값도 함께 사라집니다.
- [uniquekey](/schema/api/admin-schema#uniquekey) : `field` : 속성뿐 아니라 `name`, `owner` 같은 기본 항목도 넣을 때
- [uniquekey](/schema/api/admin-schema#uniquekey) : `size` : 앞에서 몇 글자까지 볼지
- [uniquekey](/schema/api/admin-schema#uniquekey) : `global` : vault 를 가리지 않고 전체에서 겹치지 않게 함
- [uniquekey](/schema/api/admin-schema#uniquekey) : 겹친 값이 있으면 켤 때 실패하고, 객체가 많으면 오래 걸리는 것으로 보입니다.
- [index](/schema/api/admin-schema#index) : `enable index` 는 `uniquekey` 와 같은 형식으로 보입니다.
- [package](/schema/api/admin-schema#package) : 만들 때 바로 넣으려면 `add attribute ... topackage 'MyPackage'` 로 적습니다.

### UI 구성 요소 (program, page, command, table, form …) (3)

- [expression](/schema/api/admin-ui#expression) : `where` 에 바로 적는 것은 실행해 보지 못했습니다.
- [table](/schema/api/admin-ui#table) : 같은 열 이름으로 `column name` 을 또 적어서는 고쳐지지 않습니다.
- [table](/schema/api/admin-ui#table) : 저장해 둔 개인 보기는 시스템 table 을 고쳐도 따라 바뀌지 않습니다.

### 관리 객체 공통 (list, print, add, modify) (6)

- [모든 종류에 있는 select](/schema/api/admin#모든-종류에-있는-select) : `print 종류 이름 select;` 처럼 `select` 를 비워 두고 실행해도 나옵니다.
- [있는지 확인하기](/schema/api/admin#있는지-확인하기) : 없는 이름을 `print` 하면 오류가 납니다.
- [property](/schema/api/admin#property) : `to` 가 새 이름을 따라갑니다.
- [property](/schema/api/admin#property) : 관리 객체를 지우고 다시 만들었으면 심볼릭 이름도 다시 등록합니다.
- [export, import](/schema/api/admin#export-import) : `!archive` : 보관용 부가 내용을 뺌
- [export, import](/schema/api/admin#export-import) : 붙이지 않으면 바뀌지 않습니다.

### bus (객체 만들기, 수정, 삭제) (12)

- [add bus](/schema/api/bus#add-bus) : `vault V` : 빼면 지금 context 의 vault 로 보입니다
- [기본 값과 속성](/schema/api/bus#기본-값과-속성) : `vault V [update set]` : `update set` 은 이 객체가 든 저장된 집합도 함께 고치는 것으로 보임
- [이름, 타입, 정책 바꾸기](/schema/api/bus#이름-타입-정책-바꾸기) : 새 타입에 없는 속성의 값은 없어지는 것으로 보입니다.
- [이름, 타입, 정책 바꾸기](/schema/api/bus#이름-타입-정책-바꾸기) : 새 정책에 지금 상태와 같은 이름의 상태가 없을 때 어느 상태가 되는지는 확인하지 못했습니다.
- [인터페이스](/schema/api/bus#인터페이스) : `remove interface I` : 그 인터페이스의 속성 값도 함께 없어지는 것으로 보임
- [이관용 항목](/schema/api/bus#이관용-항목) : `current` 가 상태 트리거와 서명 확인을 거치는지는 확인하지 못했습니다.
- [그 밖의 항목](/schema/api/bus#그-밖의-항목) : `published`, `!published` : 어떤 권한에 쓰이는지는 확인하지 못함
- [copy bus](/schema/api/bus#copy-bus) : `history`, `!history` : 빼면 복사하지 않는 것으로 보임
- [copy bus](/schema/api/bus#copy-bus) : 파일도 함께 복사되는 것으로 보입니다.
- [revise bus](/schema/api/bus#revise-bus) : `linear`, `!linear` : minor 에만 씀
- [revise bus](/schema/api/bus#revise-bus) : 마지막이 아닌 리비전에서 호출하면 오류가 나는지 브랜치가 생기는지는 확인하지 못했습니다.
- [이름만 알아 둘 명령](/schema/api/bus#이름만-알아-둘-명령) : `updatestate bus 객체` : 상태 정보를 정책의 지금 정의와 맞추는 것으로 보임

### 상황별 쿼리 (2)

- [이관한 뒤에](/schema/api/cases#이관한-뒤에) : 권한이 모자라면 제대로 이관된 객체도 빠진 것처럼 보일 수 있습니다.
- [이관한 뒤에](/schema/api/cases#이관한-뒤에) : 새로 만들 때 이름이 겹침 : 채번기의 다음 번호가 이관한 번호보다 작음

### connection (연결, 연결 해제, 연결 수정) (7)

- [preserve](/schema/api/connection#preserve) : 자리에 따라 수정 일시를 지키는 객체가 달라지는지는 확인하지 못했습니다.
- [preserve](/schema/api/connection#preserve) : to 쪽도 지키는지는 확인하지 못했습니다.
- [preserve](/schema/api/connection#preserve) : 이력(history)은 `preserve` 를 써도 남는 것으로 보입니다.
- [modify connection](/schema/api/connection#modify-connection) : `reserve [user U] [comment C]`, `unreserve` : 연결에서 `unreserve` 가 되는지는 확인하지 못함
- [modify connection](/schema/api/connection#modify-connection) : 두 관계에 다 있는 속성의 값은 남고, 새 관계에 없는 속성의 값은 없어지는 것으로 보입니다.
- [disconnect bus](/schema/api/connection#disconnect-bus) : 같은 두 객체 사이에 같은 관계의 연결이 여러 개일 때, 하나만 해제하는지 모두 해제하는지 확인하지 못했습니다.
- [disconnect bus](/schema/api/connection#disconnect-bus) : 이 연결에 붙어 있던 다른 연결(`fromrel`, `torel`)도 함께 지워지는 것으로 보입니다.

### context (접속 계정 확인, 바꾸기) (6)

- [print context](/schema/api/context#print-context) : `role` : 보안 컨텍스트 전체 이름 (`ctx::역할.조직.협업 공간`)
- [set context](/schema/api/context#set-context) : `vault V` : 기본 vault
- [set context](/schema/api/context#set-context) : 목록은 [내 역할 보기](/schema/api/context#내-역할-보기) 로 봅니다.
- [set context](/schema/api/context#set-context) : 새로 만드는 객체의 조직과 협업 공간도 여기서 온 값이 됩니다.
- [set context](/schema/api/context#set-context) : 사용자를 바꾼 바로 뒤에 `print context;` 로 확인합니다. 접속에 실패하면 이전 사용자로 남고, 스크립트 중간이면 그다음 명령이 엉뚱한 사용자로 실행됩니다.
- [다른 사람의 저장한 집합 다루기](/schema/api/context#다른-사람의-저장한-집합-다루기) : 다른 사용자의 집합을 다루려면 관리자여야 합니다.

### eval expr (개수, 최댓값, 조건 검사) (5)

- [count TRUE](/schema/api/eval#count-true) : `count` 뒤에 `current == 'Release'` 같은 조건식을 바로 적는 형식도 될 것으로 보입니다.
- [maximum](/schema/api/eval#maximum) : 최솟값 `minimum`, 평균 `average`, 합계 `sum` 도 같은 형식으로 쓸 수 있는 것으로 보입니다.
- [자주 쓰는 문장](/schema/api/eval#자주-쓰는-문장) : OOTB 는 조건식 하나로 묶을 때 이 문장을 쓰고, 상태나 소유자로 묶는 것은 확인하지 못했습니다.
- [자주 쓰는 문장](/schema/api/eval#자주-쓰는-문장) : 끝까지 전개한 행 수. 같은 객체가 두 곳에 있으면 두 번 셉니다.
- [주의](/schema/api/eval#주의) : 권한이 없는 객체는 세지 않습니다. 사람마다 숫자가 다르게 나올 수 있습니다.

### 연결 따라 전개하기 (expand bus) (1)

- [거르기](/schema/api/expand#거르기) : 여러 단계를 전개할 때 조건에 안 맞는 객체의 아래쪽은 더 따라가지 않는 것으로 보입니다.

### file (파일 체크인, 체크아웃) (9)

- [checkin bus](/schema/api/file#checkin-bus) : `format F` : 언제나 적는 것이 안전
- [checkin bus](/schema/api/file#checkin-bus) : 같은 이름의 파일이 이미 있는지 먼저 확인합니다. `append` 를 써도 이름이 같으면 새 파일로 덮어쓰는 것으로 보입니다.
- [checkin bus](/schema/api/file#checkin-bus) : 정책에 있는 포맷만 적습니다. 없는 포맷을 적으면 오류가 나는 것으로 보입니다.
- [checkout bus](/schema/api/file#checkout-bus) : 폴더를 먼저 만들어 둡니다. 없는 폴더를 적으면 오류가 나는 것으로 보입니다.
- [checkout bus](/schema/api/file#checkout-bus) : 객체마다 다른 폴더로 꺼냅니다. 폴더에 같은 이름의 파일이 있으면 묻지 않고 덮어쓰는 것으로 보입니다.
- [파일 이름 바꾸기](/schema/api/file#파일-이름-바꾸기) : `propagaterename` : `!` 를 붙이면 이 객체에서만
- [파일 옮기기](/schema/api/file#파일-옮기기) : `move format F` : 빼면 원본과 같은 포맷으로 보임
- [이름만 알아 둘 명령](/schema/api/file#이름만-알아-둘-명령) : `purge bus 객체 [location L,...]` : 여러 곳에 둔 파일 가운데 오래된 복사본을 지움
- [이름만 알아 둘 명령](/schema/api/file#이름만-알아-둘-명령) : `duplicatefile bus`, `deduplicatefile bus` : 여러 객체가 함께 쓰는 파일을 객체마다 따로 분리함, 다시 하나로 합침

### 이력 (history) (6)

- [이력 읽기](/schema/api/history#이력-읽기) : `promote` 이력의 `state:` 가 떠난 상태인지 들어간 상태인지는 확인하지 못했습니다.
- [항목으로 고르기](/schema/api/history#항목으로-고르기) : `history[번호]` 의 첫 이력이 0번인지 1번인지는 확인하지 못했습니다.
- [이력 삭제](/schema/api/history#이력-삭제) : `keep` : 조건에 맞는 것을 남기고 나머지를 지우는 것으로 보임
- [이력 삭제](/schema/api/history#이력-삭제) : `output 파일` : 지우는 이력을 파일로 남기는 것으로 보임
- [이력 삭제](/schema/api/history#이력-삭제) : 일반 사용자는 지우지 못하는 것으로 보입니다.
- [이력 끄기](/schema/api/history#이력-끄기) : 이력을 꺼도 `modified` 는 바뀝니다.

### 상태와 서명 (promote, approve) (12)

- [promote bus](/schema/api/lifecycle#promote-bus) : 권한 : 확인하지 못함
- [promote bus](/schema/api/lifecycle#promote-bus) : 서명, 트리거 : 거치지 않는 것으로 보임
- [demote bus](/schema/api/lifecycle#demote-bus) : 강등한 뒤에도 전에 한 서명이 남아 있으면 다시 승급할 때 새로 서명받지 않고 지나갈 수 있습니다.
- [unsign bus](/schema/api/lifecycle#unsign-bus) : 지금 상태의 서명만인지 지나온 상태까지인지는 확인하지 못했습니다.
- [override bus](/schema/api/lifecycle#override-bus) : `state` 를 안 적으면 지금 상태에 하는 것으로 보입니다.
- [enable bus](/schema/api/lifecycle#enable-bus) : `state` 를 안 적으면 모든 상태에 적용되는 것으로 보입니다.
- [enable bus](/schema/api/lifecycle#enable-bus) : `state` 를 적으면 그 상태로 들어가는 승급이 막히는지, 그 상태에서 나가는 승급이 막히는지는 공식 자료마다 설명이 다릅니다.
- [읽기](/schema/api/lifecycle#읽기) : `state[S].duration` : 단위는 확인하지 못함
- [읽기](/schema/api/lifecycle#읽기) : `state[S].scheduled` : 넣어 둔 예정일
- [읽기](/schema/api/lifecycle#읽기) : 강등했다가 다시 승급했을 때 둘이 어떻게 달라지는지는 확인하지 못했습니다.
- [날짜와 기간 저장하기](/schema/api/lifecycle#날짜와-기간-저장하기) : 상태가 여럿이면 `state 'A' schedule '…' state 'B' schedule '…'` 처럼 이어 쓸 수 있는 것으로 보입니다.
- [updatestate](/schema/api/lifecycle#updatestate) : 정책의 상태가 늘거나 줄었을 때 객체가 가진 상태 정보를 정책에 맞추는 명령으로 보입니다.

### 결과 모양 정하기 (select, dump, tcl, json) (3)

- [dump](/schema/api/output#dump) : 연결이 하나도 없는 `from[EBOM].to.name`)도 빈 값 하나로 나옵니다.
- [json](/schema/api/output#json) : `expand bus` : 한 건마다 `busselect` 안에 객체 값, `relselect` 안에 연결 값
- [output](/schema/api/output#output) : 있던 파일은 덮어씁니다.

### person, role, group (사람, 역할, 그룹) (8)

- [print person](/schema/api/person#print-person) : 없을 때 `FALSE` 인지 빈 값인지는 확인하지 못했습니다.
- [modify person](/schema/api/person#modify-person) : 3DPassport 로 로그인하는 환경에서는 화면 로그인 비밀번호가 3DPassport 에 있으므로 이 문장으로 바뀌지 않습니다.
- [modify person](/schema/api/person#modify-person) : `type inactive` 는 로그인만 막고 기록은 그대로 둡니다.
- [modify person](/schema/api/person#modify-person) : 역할을 바꾼 뒤에는 다시 로그인해서 확인합니다. 트랜잭션 안에서는 시작할 때의 역할로 끝까지 권한을 따지고, 이미 로그인한 화면에는 새 역할이 보이지 않습니다.
- [add person, delete person](/schema/api/person#add-person-delete-person) : 실제 권한은 여전히 정책이 정합니다.
- [role](/schema/api/person#role) : 부모를 여럿 둘 수 있습니다. 쉼표로 잇습니다. `modify role ... parent` 는 부모 목록을 통째로 바꾸므로 남길 부모도 함께 적습니다.
- [role](/schema/api/person#role) : 빠진 사람이 없는지 볼 때는 `child` 로 내려가며 확인합니다.
- [association](/schema/api/person#association) : 만들 때는 `add association 이름 definition '식'` 형식으로 보입니다.

### 객체와 연결 읽기 (print bus, print connection) (2)

- [전체 보기](/schema/api/print#전체-보기) : `access` 는 지금 접속한 사용자 가 그 상태에서 가진 권한입니다.
- [없는 객체](/schema/api/print#없는-객체) : 없는 id 로 조회하면 `FALSE` 가 나오거나 오류가 날 수 있습니다.

### 파일과 프로그램 실행 (7)

- [run](/schema/api/program#run) : 오류가 난 줄에서 멈추는지, 다음 줄로 넘어가는지는 확인하지 못했습니다.
- [run](/schema/api/program#run) : 어떤 인코딩으로 읽는지는 확인하지 못했습니다.
- [run](/schema/api/program#run) : `-t` 의 뜻은 확인하지 못했습니다.
- [trace](/schema/api/program#trace) : `all` : 이 세션만이 아니라 모든 세션을 기록
- [trace](/schema/api/program#trace) : `full` : 더 자세히 기록
- [trace](/schema/api/program#trace) : `sql`, `sql2` : `sql2` 가 더 자세한 것으로 보임
- [JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기) : 하지만 OOTB 에도 `unsign bus $1 signature ToApproved` 처럼 바로 적은 호출이 있어, 실제로 언제 막히는지는 확인하지 못했습니다.

### 찾기 (temp query, query connection) (2)

- [temp query bus](/schema/api/query#temp-query-bus) : `orderby 항목` : `limit` 과 함께 쓰면 전체를 정렬한 뒤 앞에서부터 자르는 것으로 보임
- [결과](/schema/api/query#결과) : 읽을 권한이 없는 객체는 나오지 않습니다.

### 하고 싶은 일로 찾기 (1)

- [승급하지 않고 상태를 바로 바꾸기](/schema/api/recipes#승급하지-않고-상태를-바로-바꾸기) : 서명과 트리거를 거치지 않는 것으로 보입니다.

### select 표현식 (읽을 항목 지정) (10)

- [문법](/schema/api/select#문법) : OOTB 에는 `Type`, `kindOf` 처럼 대문자를 섞어 쓴 곳도 있어, select 이름은 대소문자를 가리지 않는 것으로 보입니다.
- [리비전](/schema/api/select#리비전) : `isbestsofar`, `bestsofar` : 고르는 기준은 확인하지 못함
- [상태와 권한](/schema/api/select#상태와-권한) : `current.access[modify,changename]` : 모두 있어야 `TRUE` 인 것으로 보임
- [속성](/schema/api/select#속성) : `attribute[A].size` : 값이 여러 개인 속성의 값 개수로 보임
- [속성](/schema/api/select#속성) : `attribute[A].unitvalue[cm]` : 적은 단위로 바꾼 값
- [속성](/schema/api/select#속성) : 속성 이름을 틀려도 오류 없이 빈 값이 나오는 것으로 보입니다.
- [연결을 따라가기](/schema/api/select#연결을-따라가기) : `relationship[EBOM].id` : 방향을 가리지 않고 이 객체에 달린 연결
- [연결을 따라가기](/schema/api/select#연결을-따라가기) : `from[*].to.name` : 모든 관계를 따라감
- [연결을 따라가기](/schema/api/select#연결을-따라가기) : `from[EBOM].businessobject.name` : `from[EBOM].to.name` 과 같은 것으로 보임
- [vault, store, format](/schema/api/select#vault-store-format) : 위 표의 `format` 행은 select 이름만 확인했습니다.

### 서버 정보와 관리 (7)

- [print system](/schema/api/server#print-system) : `!full` 과 `!index` 가 정확히 무엇을 빼는지는 확인하지 못했습니다.
- [print system](/schema/api/server#print-system) : 영향이 이 세션까지인지 서버 전체인지는 확인하지 못했습니다.
- [라이선스](/schema/api/server#라이선스) : MQL 로 할당할 때도 막아 주는지는 확인하지 못했습니다.
- [monitor](/schema/api/server#monitor) : 일반 사용자에게 막혀 있는지는 확인하지 못했습니다.
- [monitor](/schema/api/server#monitor) : 그 값을 그대로 넣으면 되는지는 확인하지 못했습니다.
- [searchindex](/schema/api/server#searchindex) : 오래 걸리므로 시간을 정해 관리자가 합니다.
- [validate index](/schema/api/server#validate-index) : 빠진 색인을 만들기까지 하는지는 확인하지 못했으므로 관리자에게 부탁합니다.

### 세션, 트랜잭션, 환경 (3)

- [트랜잭션](/schema/api/session#트랜잭션) : 한 줄 전체가 어떤 형식인지는 확인하지 못했습니다.
- [트랜잭션](/schema/api/session#트랜잭션) : 이미 열린 트랜잭션이 있으면 `start transaction` 은 실패합니다.
- [트리거, 이력 끄기](/schema/api/session#트리거-이력-끄기) : `history off` 도 그런지는 확인하지 못했습니다.

### 집합과 정렬 (set) (3)

- [결과를 집합으로](/schema/api/set#결과를-집합으로) : 여러 경로로 모은 부품을 겹치지 않게 세거나 읽을 때 좋습니다.
- [정렬](/schema/api/set#정렬) : 안 붙이면 오름차순으로 보입니다.
- [정렬](/schema/api/set#정렬) : 속성 값은 숫자 속성이면 숫자로 비교합니다.

### 문장 쓰는 법 (따옴표, 주석, 패턴, 오류) (2)

- [escape](/schema/api/syntax#escape) : `escape` 가 꺼져 있으면 `\` 는 일반 문자입니다.
- [이름 패턴](/schema/api/syntax#이름-패턴) : 이름 자리에서도 같은지는 확인하지 못했습니다.

### 3D MQL 도구가 쓰는 문장 (5)

- [접속과 상태 표시](/schema/api/tools#접속과-상태-표시) : 결과는 store 마다 머리 줄과 `fcsurl = 주소` 줄로 나오는 것으로 보고 읽습니다.
- [트리거](/schema/api/tools#트리거) : 같은 이벤트에 트리거를 다시 등록하면 앞의 것을 덮어쓰는 것으로 보이기 때문입니다.
- [속성을 쓰는 곳](/schema/api/tools#속성을-쓰는-곳) : 딸린 속성을 `attribute == 'MyPart.MyGrade'` 처럼 전체 이름으로 찾아야 하는지는 확인하지 못했습니다.
- [만들기, 수정, 연결](/schema/api/tools#만들기-수정-연결) : `promote` 트리거와 서명은 거치지 않는 것으로 보입니다.
- [자동 완성 후보](/schema/api/tools#자동-완성-후보) : `limit 0` 은 개수를 제한하지 않는다는 뜻으로 씁니다.

### where 식 (조건) (7)

- [비교](/schema/api/where#비교) : `string` 속성은 문자열 순서로 비교하므로 `'9'` 가 `'10'` 보다 큰 것으로 보입니다.
- [비교](/schema/api/where#비교) : 단위가 있는 속성은 저장된 기준 단위의 값으로 비교하는 것으로 보입니다.
- [문자열 패턴](/schema/api/where#문자열-패턴) : `==` 는 `*` 를 와일드카드가 아니라 문자 그대로 비교하는 것으로 보입니다.
- [matchlist (여럿 중 하나)](/schema/api/where#matchlist-여럿-중-하나) : `'Release, Obsolete'` 의 둘째 값은 앞에 공백이 붙은 문자열이 됩니다.
- [긴 문자열 (matchlong)](/schema/api/where#긴-문자열-matchlong) : 긴 문자열에 `~~` 를 쓰면 무엇이 달라지는지는 확인하지 못했습니다.
- [값이 여러 개인 select](/schema/api/where#값이-여러-개인-select) : `from[EBOM].to.current != 'Obsolete'` : `Obsolete` 가 아닌 자식이 하나라도 있음
- [날짜](/schema/api/where#날짜) : 날짜를 적는 형식은 서버의 날짜 형식 설정을 따르는 것으로 보입니다.

### Policy (상태와 권한) (7)

- [state 안의 플래그](/schema/policy#state-안의-플래그) : `version` : `false` 면 파일 체크인이 아예 막히는지는 확인하지 못함
- [조건](/schema/policy#조건) : `single organization` : 객체의 조직과 사용자 보안 컨텍스트의 조직이 같을 때로 보입니다
- [조건](/schema/policy#조건) : `single project` : 객체의 협업 공간(project)과 보안 컨텍스트의 협업 공간이 같을 때로 보입니다
- [조건](/schema/policy#조건) : `ancestor` / `descendant organization` : 어느 쪽이 상위여야 하는지, 같은 조직도 되는지는 확인하지 못함
- [revoke](/schema/policy#revoke) : `revoke` 로 뺀 권한을 객체의 [공유(ownership)](/schema/api/access#공유)로 다시 줄 수 있는지는 확인하지 못했습니다.
- [문법에는 있지만 잘 쓰지 않는 절](/schema/policy#문법에는-있지만-잘-쓰지-않는-절) : `published` (state 절) : 무엇이 달라지는지는 확인하지 못함
- [문법에는 있지만 잘 쓰지 않는 절](/schema/policy#문법에는-있지만-잘-쓰지-않는-절) : `enforcereserveaccess` : 예약(reserve)한 사용자만 고칠 수 있게 하는 state 설정으로 보임

### MQL 따라 하기 (2)

- [여는 링크: command](/schema/tutorial#여는-링크-command) : 메뉴에서 `Tutorial Parts` 를 누르면 부품 두 개가 보입니다.
- [11. 정리](/schema/tutorial#_11-정리) : 심볼릭 이름 등록은 대상을 지울 때 함께 없어지는 것으로 보입니다.

## 업무 데이터 모델 (14)

### 변경: 동작별 데이터 변화 (4)

- [완료와 릴리스](/data-model/change-actions#완료와-릴리스) : 실패한 뒤 변경과 대상이 각각 어느 상태에 남는지는 서버에서 확인합니다
- [보류와 취소](/data-model/change-actions#보류와-취소) : 취소해도 이미 고친 내용이나 새로 만든 리비전은 되돌아가지 않는 것으로 보입니다.
- [변경이 제어 중인 객체를 수정할 때](/data-model/change-actions#변경이-제어-중인-객체를-수정할-때) : 개정 : 부품은 끄더라도 막힐 수 있음
- [변경이 제어 중인 객체를 수정할 때](/data-model/change-actions#변경이-제어-중인-객체를-수정할-때) : 속성 수정 : 모든 타입에 공통으로 막는 규칙은 없는 것으로 보임

### 변경: 쿼리와 JPO (1)

- [변경이 완료되지 않을 때](/data-model/change-queries#변경이-완료되지-않을-때) : 일반 사용자에게는 나오지 않을 수 있습니다

### 변경 (2)

- [설정](/data-model/change#설정) : 서버마다 고쳐 쓰므로 내 서버의 값을 확인합니다
- [설정](/data-model/change#설정) : `DisableStandaloneCA`, `ChangeReviewerBaseline` : `print expression` 으로 읽기 때문에 오류가 날 수 있음

### 문서: 동작별 데이터 변화 (1)

- [개정](/data-model/document-actions#개정) : 새 리비전의 소유자는 개정한 사람으로 보입니다.

### 문서 (1)

- [상태](/data-model/document#상태) : `PRIVATE` 상태의 문서는 소유자 외에는 볼 수 없게 설정되어 있을 수 있습니다.

### EBOM: 동작별 데이터 변화 (1)

- [BOM 라인 수정, 바꾸기, 제거](/data-model/ebom-actions#bom-라인-수정-바꾸기-제거) : 이전 부품과 새 부품을 연결하는지는 서버에서 확인해야 합니다.

### EBOM (1)

- [설정](/data-model/ebom#설정) : `ReplaceBOM.Derived` : BOM 라인의 부품을 바꿀 때 `Derived` 연결도 만듦

### 이슈 (1)

- [완료로 표시](/data-model/issue#완료로-표시) : 어느 단계에 있든 `Closed` 로 바로 바뀝니다. 한 단계씩 승급하지 않으므로, 회사가 중간 상태의 승급 트리거에 등록한 처리는 실행되지 않는 것으로 보입니다.

### 결재: 동작별 데이터 변화 (1)

- [마지막 승인 뒤](/data-model/route-actions#마지막-승인-뒤) : 트리거가 승급을 막은 경우에는 "연결된 개체 진행 실패" 라는 메시지만 나오고 결재선은 완료된 채로 남을 수 있습니다.

### 결재: 쿼리와 JPO (1)

- [담당자를 한꺼번에 바꾸기](/data-model/route-queries#담당자를-한꺼번에-바꾸기) : 권한을 추가하는 JPO 는 `emxRoute:grantAccessOnRouteForMembers` 입니다.

## JPO (23)

### BusinessObject 메서드 사양 (5)

- [표시](/jpo/api/business-object#표시) : 
- [getObjectId](/jpo/api/business-object#getobjectid) : 그런 객체가 없을 때 `getObjectId(context)` 가 예외인지 빈 값인지는 확인하지 못했습니다
- [setPolicy](/jpo/api/business-object#setpolicy) : 바뀐 정책에 같은 이름의 상태가 없을 때 서버가 어떻게 하는지는 확인하지 못했습니다
- [change](/jpo/api/business-object#change) : 바꾸지 않을 값에 `null` 이나 `""` 를 전달할 때의 동작은 확인하지 못했습니다
- [disconnect](/jpo/api/business-object#disconnect) : 같은 상대와 같은 관계로 만든 연결이 여럿일 때 어느 연결이 해제되는지는 확인하지 못했습니다

### Context 메서드 사양 (4)

- [표시](/jpo/api/context#표시) : 
- [getTimezone](/jpo/api/context#gettimezone) : `Asia/Seoul`) 은 확인하지 못했습니다
- [createWorkspace](/jpo/api/context#createworkspace) : 같은 context 로 여러 번 호출해도 같은 폴더가 오는 것으로 보입니다
- [getWorkspacePath](/jpo/api/context#getworkspacepath) : 값이 전체 경로인지, 만들기 전에 호출하면 무엇이 오는지는 확인하지 못했습니다

### DomainObject 메서드 사양 (3)

- [표시](/jpo/api/domain-object#표시) : 
- [multiLevelRecursionCheck](/jpo/api/domain-object#multilevelrecursioncheck) : `fromId` 쪽 `revisions.id` 는 `\u0007` 로 이어진 문자열인데, `getRelatedObjects` 쪽은 값이 여럿이면 `StringList` 로 바뀌기 때문입니다
- [checkinFromServer](/jpo/api/domain-object#checkinfromserver) : 이 방식은 같은 context 에서 `createWorkspace()` 가 같은 폴더를 반환해야 동작합니다

### Relationship 메서드 사양 (1)

- [표시](/jpo/api/relationship#표시) : 

### 소유권 공유, 접근 권한 (2)

- [먼저 알아 둘 것](/jpo/api/util/access#먼저-알아-둘-것) : 정책의 `revoke` 규칙으로 뺀 권한을 공유로 다시 줄 수 있는지는 확인하지 못했습니다
- [다른 객체의 권한 물려받기](/jpo/api/util/access#다른-객체의-권한-물려받기) : `as` 가 붙으면 그 가운데 `as` 에 적은 권한만 물려받는 것으로 보입니다

### 이력 (history) (4)

- [가장 최근 이력 읽기](/jpo/api/util/history#가장-최근-이력-읽기) : `obj.getInfo(context, "history.count")` + `obj.getInfo(context, "history[" + n + "]")` : 첫 이력의 순번이 0 인지 1 인지 확인 못 함
- [연결 이력 읽기](/jpo/api/util/history#연결-이력-읽기) : 문자열에 이력 한 건 전체가 들어 있는지, 설명만 들어 있는지는 확인하지 못했습니다
- [이력 남기기](/jpo/api/util/history#이력-남기기) : 이력을 남기는 데 필요한 권한은 확인하지 못했습니다
- [이력 잠시 끄기](/jpo/api/util/history#이력-잠시-끄기) : 시스템 관리자만 쓸 수 있는 명령인지는 확인하지 못했습니다

### 사용자, 조직, 보안 컨텍스트 (1)

- [기본 보안 컨텍스트](/jpo/api/util/person#기본-보안-컨텍스트) : 기본 보안 컨텍스트가 `""` 여도 멈추지 않고 이름 `""` 으로 검색하는데, 이때 무엇이 나오는지는 확인하지 못했습니다

### 스키마 이름, 타입·정책·속성 정보 (1)

- [관리 객체의 property](/jpo/api/util/schema#관리-객체의-property) : Java 의 `split` 은 끝에 있는 빈 문자열을 버리므로, 값이 없는 property 가 마지막에 있으면 짝이 밀려 다른 property 의 값이 나올 수 있습니다

### DomainObject 와 select (1)

- [관계](/jpo/domain-object#관계) : `attribute[없는이름]` 처럼 이름을 틀리면 예외 없이 `null` / 빈 값이 오는 것으로 보입니다.

### 구독과 알림 (1)

- [2. 이벤트 menu 를 만들어 타입에 연결](/jpo/subscription#_2-이벤트-menu-를-만들어-타입에-연결) : 위의 `add property` 문장은 서버에서 실행해 확인해야 합니다

## 트리거 (6)

### 채번기 (Object Generator) (3)

- [속성](/trigger/generator#속성) :  : 슈퍼유저로 만들 때는 다른 프로그램(`eServicecommonGenerateObject.tcl`)이 처리하며, 이때도 같은지는 확인하지 못함
- [번호가 만들어지는 방식](/trigger/generator#번호가-만들어지는-방식) : 인자의 순서가 위 채번 프로그램과 같아 같은 방식으로 보이지만 확인하지는 못했습니다
- [번호가 만들어지는 방식](/trigger/generator#번호가-만들어지는-방식) : 채번 프로그램도 같은지는 확인하지 못했습니다

### 라이프사이클과 promote (1)

- [서명과 자동 promote](/trigger/lifecycle#서명과-자동-promote) : `${AUTOPROMOTE}` : 자동 승급일 때의 값은 확인하지 못함

### 트리거 등록 (1)

- [2. 타입, 관계, 속성, 정책에 트리거 연결하기](/trigger/register#_2-타입-관계-속성-정책에-트리거-연결하기) : 내 이름만 적으면 OOTB 트리거가 빠지는 것으로 보입니다.

### 트리거 시나리오 (1)

- [만들 때 기본값 채우기](/trigger/scenarios#만들-때-기본값-채우기) : Create 트리거도 함께 실행되는지는 확인하지 못했습니다.

## 서버 Java (2)

### 서버 Java 개요 (1)

- [서버에서 Context 만들기](/server-java/#서버에서-context-만들기) : 새 객체의 조직과 협업 공간이 이 값으로 정해지기 때문입니다.

### 커스텀 REST 서비스 (1)

- [외부 시스템이 호출하는 주소](/server-java/rest-service#외부-시스템이-호출하는-주소) : 외부 시스템이 로그인하지 않고 호출하게 하려면 두 목록에 모두 주소를 더해야 하는 것으로 보입니다.

## AMD 로딩 (2)

### 공통 유틸리티 (DS/Utilities, Logger ...) (1)

- [PointerEvents](/amd/utilities#pointerevents) : 브라우저가 펜 입력을 mouse 이벤트로도 보내므로 마우스와 같은 이벤트로 오는 것으로 보입니다

### WebappsUtils (1)

- [로드될 때 하는 일](/amd/webapps-utils#로드될-때-하는-일) : 그래서 webapps 주소도 프레임이 정하는 것으로 보입니다.

## 위젯과 플랫폼 (70)

### 3D / 2D 미리 보기 (3DPlay) (4)

- [options](/widget/3dplay#options) : `loading` : 스플래시를 둔 채 화면을 미리 만듦
- [3DDashboard 밖에서 실행하기](/widget/3dplay#_3ddashboard-밖에서-실행하기) : `Player3DPlayWeb` : 3DSpace 데이터를 passport 인증으로 읽는 부분까지 동작하는지는 확인하지 않음
- [3DDashboard 밖에서 실행하기](/widget/3dplay#_3ddashboard-밖에서-실행하기) : 3DPlaySyndication.html : 3DSpace 데이터를 읽는 부분까지 동작하는지는 확인하지 않음
- [2026 변경](/widget/3dplay#_2026-변경) : 2026 의 두 앱 정의 중 대시보드가 실제로 어느 쪽을 쓰는지는 확인하지 않았습니다

### Compass 에 선택 객체 알리기 (i3DXCompassPubSub) (3)

- [Compass 가 객체로 하는 일](/widget/compass-pubsub#compass-가-객체로-하는-일) : 3DDashboard 위젯 앱 : 열린 앱은 위젯 값 `X3DContentId` 로 받는 것으로 보입니다
- [네이티브 앱에 선택 전달하기 (setTypes)](/widget/compass-pubsub#네이티브-앱에-선택-전달하기-settypes) : 키마다의 뜻은 webapps 코드에 설명이 없어 확인하지 못했습니다
- [OpenWith 와의 관계](/widget/compass-pubsub#openwith-와의-관계) : 호환 앱 항목을 누름 : 이 callback 은 응답에 `error` 키가 있을 때 Compass 를 열고 안내 메시지를 표시하는데, Compass 는 실패도 `response` 키로 보내므로 이 안내는 나오지 않는 것으로 보입니다

### Compass 서비스 (i3DXCompassPlatformServices) (2)

- [getServiceUrl](/widget/compass-services#getserviceurl) : `role` : 서버가 이 값으로 무엇을 거르는지는 확인하지 못함
- [OpenWith](/widget/compass-services#openwith) : 열리는 앱은 이 `content` 를 위젯 값 `X3DContentId` (JSON 문자열)로 받는 것으로 보입니다

### 3DDashboard 에 위젯 등록하기 (11)

- [배포 위치와 주소](/widget/dashboard-register#배포-위치와-주소) : 반영 : 정적 파일이라 서버를 다시 시작하지 않고 파일만 넣으면 되는 것으로 보임
- [배포 위치와 주소](/widget/dashboard-register#배포-위치와-주소) : 서버가 여러 대이면 모든 서버의 같은 위치에 넣어야 하는 것으로 보입니다.
- [Run Your App 으로 열기](/widget/dashboard-register#run-your-app-으로-열기) : Run Your App 이 앱 목록에 보이는지는 플랫폼에서 부여된 앱 역할에 따라 다른 것으로 보입니다.
- [동작](/widget/dashboard-register#동작) : 바뀐 뒤에는 새 위젯의 설정 항목(`<widget:preferences>`)이 적용되고, 탭을 다시 열어도 바뀐 위젯으로 남는 것으로 보입니다.
- [Additional App 으로 등록](/widget/dashboard-register#additional-app-으로-등록) : 등록 버튼이 보이려면 플랫폼 관리자 권한이 있어야 하는 것으로 보입니다.
- [입력 항목](/widget/dashboard-register#입력-항목) : 위젯은 `Widget` 을 고르는 것으로 보입니다.
- [입력 항목](/widget/dashboard-register#입력-항목) : Configuration file URL 은 위젯 설정의 초기값을 담은 파일 주소인 것으로 보입니다.
- [입력 항목](/widget/dashboard-register#입력-항목) : Object Type Compatibility 는 그 type 의 객체에서 "다른 앱으로 열기" 를 했을 때 이 앱이 후보로 나오게 하는 값으로 보입니다.
- [저장 요청](/widget/dashboard-register#저장-요청) : 등록, 수정 요청의 응답 형식은 확인하지 못했습니다.
- [Internal 저장](/widget/dashboard-register#internal-저장) : 3DSpace `webapps/` 의 AMD 모듈을 상대 경로로 불러오는 위젯은 주소가 달라져 모듈을 찾지 못하므로 External 로 등록하는 편이 안전한 것으로 보입니다.
- [등록한 뒤](/widget/dashboard-register#등록한-뒤) : 구성원은 Compass 에서 Short Name 으로 앱을 찾아 대시보드 탭에 추가하는 것으로 보입니다.

### 언어와 사용자 환경설정 (I18n, MePreferences) (5)

- [지금 언어 얻기](/widget/i18n-preferences#지금-언어-얻기) : 3DDashboard 가 위젯 프레임에 Me 메뉴의 언어를 넣어 주는지는 대시보드 소스가 webapps 에 없어 확인하지 못했습니다
- [OOTB 가 읽는 저장소와 키](/widget/i18n-preferences#ootb-가-읽는-저장소와-키) : `LengthDisplay` 는 화면 표시용 자릿수로 보이지만, `LengthCalcDisplay` 와 무엇이 다른지는 확인하지 못했습니다
- [값이 바뀔 때](/widget/i18n-preferences#값이-바뀔-때) : `data[0]` 의 내용은 확인하지 못했습니다
- [값이 바뀔 때](/widget/i18n-preferences#값이-바뀔-때) : 3DDashboard 나 서버 알림이 발행하는 것으로 보이며, 다른 탭에서 바꾼 경우에도 받는지는 확인하지 못했습니다
- [2026 변경](/widget/i18n-preferences#_2026-변경) : `getAppUserPreferences` 가 `openInNewTab` 말고 무엇을 반환하는지는 확인하지 못했습니다

### 위젯 (1)

- [실행 환경](/widget/#실행-환경) : 3DDashboard 는 위젯 HTML 을 읽어 제목, 메타, 설정 항목, 본문, 스크립트를 뽑아 다시 실행하는 것으로 보입니다

### PlatformAPI (1)

- [publish / subscribe](/widget/platform-api#publish-subscribe) : `targets` : `'web-in-win'` 은 데스크톱 앱 안의 위젯(Web-in-Win)용으로 보임

### 위젯 설정 (preferences) (4)

- [getValue 가 값을 찾는 순서](/widget/preferences#getvalue-가-값을-찾는-순서) : 대시보드에서는 프레임이 값을 대시보드로 보내 위젯마다 저장하는 것으로 보입니다.
- [플랫폼이 넣어 주는 값](/widget/preferences#플랫폼이-넣어-주는-값) : `x3dSharedId` : 언제 값이 들어오는지는 확인하지 못함
- [설정 창 흐름](/widget/preferences#설정-창-흐름) : 2 : 대시보드가 `getPreferences()` 결과로 그리는 것으로 보임
- [설정 창 흐름](/widget/preferences#설정-창-흐름) : 3 : 값이 바뀌면 대시보드가 `onchange` 이벤트를 보내는 것으로 보임

### 3DSearch 에서 객체 골라 오기 (14)

- [socket_id 와 widget_id](/widget/search#socket-id-와-widget-id) : `widget_id` 에 실제 `widget.id` 를 넣고 해제하지 않으면, 그 위젯을 최대화했을 때 상단 검색창이 이 등록 정보로 "앱 안에서 찾기" 를 하는 것으로 보입니다
- [옵션](/widget/search#옵션) : `default_with_precond` : 아니면 검색하지 않고 검색창에 포커스만 주는 것으로 보임
- [옵션](/widget/search#옵션) : `context_title` : 화면 어디에 보이는지는 확인하지 못함
- [옵션](/widget/search#옵션) : `search_delegation` : `'3ddashboard'` 면 "앱 안에서 찾기" 대신 "이 탭에서 찾기" 를 하는 것으로 보임
- [옵션](/widget/search#옵션) : 검색 조건도 저장된 값이 쓰여서, LifecycleWidget 처럼 등록은 빈 값으로 하고 `InContextSearch` 에만 조건을 주면 첫 검색에만 조건이 적용되는 것으로 보입니다
- [precond](/widget/search#precond) : `flattenedtaxonomies` 는 타입 계층을 펼친 값이라 하위 타입도 검색되는 것으로 보입니다
- [precond](/widget/search#precond) : OOTB 에서 쓰는 이름을 보고 추정한 규칙입니다
- [동작 방식](/widget/search#동작-방식) : 3DSpace 기본 화면 : 소켓은 바로 위 창에만 연결되므로 그 창에 상단 바가 있을 때만 동작하는 것으로 보임
- [동작 방식](/widget/search#동작-방식) : 대시보드와 origin 이 다른 iframe : InterCom 이 `postMessage` 대상 origin 을 자기 주소로 정해서 전달되지 않는 것으로 보임
- [주소](/widget/search#주소) : Compass 의 3DSearch 주소가 이미 `/federated` 로 끝나는 것으로 보입니다
- [요청 본문](/widget/search#요청-본문) : `label` : 기록용으로 보임
- [요청 본문](/widget/search#요청-본문) : `with_indexing_date`, `with_synthesis`, `with_nls` : 인덱스 날짜, 태그 집계(`facets`), 번역된 이름을 같이 받는 것으로 보임
- [요청 본문](/widget/search#요청-본문) : `login` 을 빼면 사용자 기본 SecurityContext 를 쓰는 것으로 보입니다
- [응답](/widget/search#응답) : `resourceid` 는 `select_predicate` 에 넣지 않아도 응답에 들어 있는 것으로 보입니다

### 3DSpace 주소와 SecurityContext (1)

- [목록과 기본 보안 컨텍스트 받기](/widget/space-url#목록과-기본-보안-컨텍스트-받기) : 3DSpace 가 여러 플랫폼을 서비스하는 환경에서 필요한 것으로 보입니다.

### 6W 태그 연동 (TagNavigatorProxy) (8)

- [옵션](/widget/tagger#옵션) : `widgetId` : 태그 창이 이 값으로 위젯이 있는 context(탭으로 보임
- [옵션](/widget/tagger#옵션) : `pod` : 사용자에게 보이는 차이는 확인하지 않았습니다
- [행마다 태그 보내기 (setSubjectsTags)](/widget/tagger#행마다-태그-보내기-setsubjectstags) : `ds6w:what/ds6w:kind` : 어떤 값이 있는지는 확인하지 못함
- [행 id (주제)](/widget/tagger#행-id-주제) : 사용자 태그까지 쓰려면 OOTB 형식을 따르는 것이 안전합니다
- [메서드](/widget/tagger#메서드) : `focusOnSubjects(ids, persistTags, dataSources, options)` / `unfocus()` : 사용자가 그 행에 태그를 붙일 때 쓰는 것으로 보입니다
- [동작 방식](/widget/tagger#동작-방식) : context 가 대시보드 탭이라는 설명은 이 함수 이름을 보고 추정한 것입니다
- [목록 숨기기와 위젯 닫기](/widget/tagger#목록-숨기기와-위젯-닫기) : 대시보드 탭을 바꿀 때 : 태그 창이 context 마다 따로 있는 것으로 보입니다
- [2026 변경](/widget/tagger#_2026-변경) : `configurePredicates` <Badge type="warning" text="2026" /> : `'tag'`, `'people'`, `'freeInput'`)

### 대시보드 상단 바 (TopBarProxy) (4)

- [동작 방식](/widget/top-bar#동작-방식) : 그 코드는 webapps 에 없지만, 지금 보이는 위젯의 채널(`widget.id`)을 활성으로 하는 것으로 보입니다
- [주의](/widget/top-bar#주의) : 상단 바에는 채널의 proxy 를 한꺼번에 지우는 `_removeProvider(채널 id)` 도 있지만 webapps 안에서 호출하는 곳이 없어, 대시보드가 위젯을 지울 때 대신 정리해 주는지는 확인하지 않았습니다
- [주의](/widget/top-bar#주의) : 같은 위젯에서 proxy 를 또 만들면 상단 바 쪽 등록이 초기화되거나 항목이 겹칠 수 있습니다
- [2026 변경](/widget/top-bar#_2026-변경) : `enovTasks` 슬롯 <Badge type="warning" text="2026" /> : 위젯 항목을 넣으면 보이는지는 확인하지 않았습니다

### 다른 앱을 창으로 열기 (TransientWidget) (3)

- [열기](/widget/transient-widget#열기) : <code>mode</code> : <code>'panel'</code> 은 크기를 준 창, <code>'transient'</code> 는 기본 미리보기 창으로 보임
- [창으로 열린 위젯에서 값 읽기](/widget/transient-widget#창으로-열린-위젯에서-값-읽기) : 설정에 정의하지 않은 키도 `showWidget` 으로 전달했을 때 `getValue` 로 읽히는지는 확인하지 않았습니다
- [TransientWidget 과 Dialog 고르는 기준](/widget/transient-widget#transientwidget-과-dialog-고르는-기준) : 내 위젯을 다른 화면에서 창으로 띄우기 : TransientWidget (내 위젯이 3DDashboard 에 앱으로 등록되어 있어야 함

### 실시간 통신 (WebSocket) (5)

- [실시간 통신 (WebSocket)](/widget/websocket) : 3DDashboard 안에서 연결하고 토큰을 받는 부분은 확인하지 않았습니다
- [인증](/widget/websocket#인증) : 4. 서버에서 확인하기 : 3DPassport 로 토큰을 확인하는 것으로 보입니다
- [인증](/widget/websocket#인증) : `service=` 뒤의 이름은 3DPassport 에 등록된 서비스여야 하는 것으로 보입니다
- [서버와 네트워크](/widget/websocket#서버와-네트워크) : Origin : 3DDashboard 위젯 iframe 에서 연결할 때 `Origin` 이 어떤 주소가 되는지는 확인하지 않았습니다
- [서버와 네트워크](/widget/websocket#서버와-네트워크) : 콘텐츠 보안 정책 (CSP) : 서버의 응답 헤더로 정하는 값이라 실제 설정은 서버에서 확인해야 합니다

### widget 객체 (4)

- [보기, 메뉴, 기타](/widget/widget-api#보기-메뉴-기타) : `setMenu({ name, label, icon, onExecute })` : UWA 코드는 이 항목을 위젯 프레임 안의 헤더에만 그리므로 3DDashboard 에서도 보이는지는 확인하지 못함
- [이벤트](/widget/widget-api#이벤트) : `onSearch` : 대시보드 탭에 둔 위젯도 받는지는 확인하지 못함
- [이벤트](/widget/widget-api#이벤트) : `onDestroy` : 앱 코드나 대시보드가 발생시키는 것으로 보임
- [endEdit](/widget/widget-api#endedit) : 3DDashboard 의 설정 창은 대시보드가 그리는 것으로 보입니다.

## 화면 컨트롤 (16)

### Windows API (1)

- [DockingElement.COLLAPSER_STYLE](/controls/api/windows#dockingelement-collapser-style) : <code>MOVABLE</code> : 로컬 실행에서는 영역 밖(x = -23)에 숨은 채 나타나지 않았음

### 확장 컨트롤 (ControlsEx) (1)

- [툴바 버튼과 접기](/controls/controls-ex#툴바-버튼과-접기) : 앱(ENOProjectMgmtCommonComponents)은 주소 문자열을 그대로 넣는데, 그 앱 화면에서 아이콘이 어떻게 보이는지는 확인하지 못했습니다

### ENOVIA 공용 컴포넌트 (ENOX) (4)

- [LinkManager API](/controls/enox-components#linkmanager-api) : 3DDashboard 안에서만 동작하는 기능이라 실행해 보지 못했습니다
- [LinkManager API](/controls/enox-components#linkmanager-api) : PAD 앱이 아니면 연결 뒤 동기화 단계가 끝나지 않는 것으로 보입니다
- [WidgetLink 직접 쓰기](/controls/enox-components#widgetlink-직접-쓰기) : 커스텀 위젯이 대시보드에서 연결 대상으로 인식되려면 주고받을 수 있는 기능 목록(`x3dLinkability`)이 서로 맞아야 하는데, 이 조건은 대시보드 쪽(`DS/Dashboard/WidgetLinkManager`, webapps 에 없음)에 있어 확인하지 못했습니다
- [Skeleton](/controls/enox-components#skeleton) : 서버 목록(Collection 의 `url`, `fetch`)이 있어야 화면이 채워집니다

### 메뉴 (DS/Menu) (1)

- [키보드](/controls/menu#키보드) : 2025 에서 키보드 사용을 고려하면 메뉴를 열기 전에 버튼의 포커스를 빼 둡니다 (`document.activeElement.blur()`)

### 속성 패널 (EditPropWidget) (9)

- [선택 연동 방식 (selectionType)](/controls/properties-panel#선택-연동-방식-selectiontype) : `RESTRICTED_SELECTION` : 위의 `appid` 무시 규칙도 함께 적용되므로, 내 위젯이 보낸 메시지가 실제로 통과하는지는 대시보드에서 확인해야 합니다
- [객체 넣기 (initDatas)](/controls/properties-panel#객체-넣기-initdatas) : 직접 만든 탭을 넣었으면 샘플처럼 `initDatas(models, EditPropConstants.FACET_PROPERTIES)` 로 처음 탭을 줍니다
- [직접 만든 탭](/controls/properties-panel#직접-만든-탭) : 이 샘플 탭은 서버에서 실행해 보지 않았습니다
- [OOTB 정보 창으로 열기](/controls/properties-panel#ootb-정보-창으로-열기) : 이 중 무엇이 꼭 있어야 하는지는 확인하지 않았습니다
- [OOTB 정보 창으로 열기](/controls/properties-panel#ootb-정보-창으로-열기) : 브라우저로 `<3DSpace>/webapps/EditPropWidget/EditPropWidget.html?selected=<physicalid>` 를 열어도 되는지는 확인하지 않았습니다
- [팝업과 도킹 창](/controls/properties-panel#팝업과-도킹-창) : 이 두 모양은 실행해 보지 않았습니다
- [고르는 기준](/controls/properties-panel#고르는-기준) : 저장 뒤 내 화면 갱신 : 다른 위젯이므로 PlatformAPI `DS/PADUtils/PADCommandProxy/refresh` 구독
- [3DDashboard 밖에서](/controls/properties-panel#_3ddashboard-밖에서) : 단독 실행에서는 Compass 콜백이 오지 않을 수 있어([Compass 서비스](/widget/compass-services)), 그러면 탭과 속성이 끝내 나오지 않을 것으로 보입니다
- [주의](/controls/properties-panel#주의) : 없는 모듈은 그 탭만 비게 됩니다

## 이벤트, 선택, 끌어 놓기 (1)

### 끌어 놓기 (DataDragAndDrop, 3DXContent) (1)

- [items[] 항목](/events/drag-and-drop#items-항목) : 3DDashboard 처럼 webapps 밖의 화면이 검사하는지는 확인하지 못했지만, 필수 키만 지키면 되는 것으로 보입니다.

## 3DSpace REST API (31)

### 타입, 속성 정보 (dictionary) (3)

- [하위 타입 (getTypeInfo)](/rest-api/dictionary#하위-타입-gettypeinfo) : 어떤 타입이 빈 객체로 오는지는 확인하지 못했습니다
- [dsfl/metaTypes](/rest-api/dictionary#dsfl-metatypes) : 보낸 타입 아래의 하위 타입 목록으로 보입니다
- [주의](/rest-api/dictionary#주의) : 서버가 두 모양을 다 받는 것으로 보입니다

### 객체 정보, 사람과 객체 찾기 (e6w) (8)

- [버전과 주소](/rest-api/e6w#버전과-주소) : v3 는 `dataelements` 로 감싸지 않은 모양으로 보입니다 (FolderUpload, RDFFoundation 이 바로 읽음)
- [받는 키 (v2)](/rest-api/e6w#받는-키-v2) : `objectId` : `physicalid` 가 아니라 `1234.5678.9012.3456` 형태의 id 로 보임
- [여러 객체 예](/rest-api/e6w#여러-객체-예) : 미리 보기가 없는 객체는 타입 기본 그림 주소가 오는 것으로 보입니다
- [객체 찾기 (ObjectSearch)](/rest-api/e6w#객체-찾기-objectsearch) : 이름 찾기도 부분 일치 결과가 섞일 수 있는 것으로 보입니다
- [찾기 조건](/rest-api/e6w#찾기-조건) : 3DSearch 와 같은 문법이라 e6w 찾기도 인덱스를 쓰는 것으로 보입니다
- [설정 값 읽기 (ExpresssionSearch)](/rest-api/e6w#설정-값-읽기-expresssionsearch) : `CHG_CHANGE_MATURITY`, `ISU_AUTO_DATES` 를 어디서 설정하는지는 확인하지 못했습니다
- [결과 수](/rest-api/e6w#결과-수) : 이때 서버의 기본 개수는 확인하지 못했습니다
- [주의](/rest-api/e6w#주의) : `Content-Type` 을 `application/json` 으로 보내면 `$ids` 가 읽히지 않는 것으로 보입니다

### 3DSpace REST API 공통 규칙 (2)

- [URL 구성](/rest-api/#url-구성) : `tenant=` : 온프레미스에서는 생략해도 되는 것으로 보입니다
- [쿼리 파라미터](/rest-api/#쿼리-파라미터) : `$terse` : 응답에 같은 객체가 여러 번 나오면 두 번째부터 `dataelements` 를 빼고 보내는 옵션으로 보입니다

### 성숙도 변경, 개정 (lifecycle) (11)

- [바꿀 수 있는 state](/rest-api/lifecycle#바꿀-수-있는-state) : state 이름과 색만 필요하면 `POST /resources/lifecycle/maturity/getStatesAttributes` 본문 `{ policies: ['<policy 이름>'] }` 를 호출하고 `policies[].policyName`, `policies[].states[]` (`stateSysName`, `stateUserName`, `activeColor`, `inactiveColor`) 를 읽습니다 (IPClassifyUXUtil, ENOXVersionExplorerController, ENOChgServices). ENONextGenFilterUX 는 `{ objectids: [id] }` 로 보내고 `policies` 를 객체 하나로 읽습니다
- [dslc (CAA) 성숙도 API](/rest-api/lifecycle#dslc-caa-성숙도-api) : `maturity/getNextStates` : 바꿀 수 있는 state 는 `nextStates` 로 오는 것으로 보임
- [dslc (CAA) 성숙도 API](/rest-api/lifecycle#dslc-caa-성숙도-api) : 서버는 현재 state 와 policy 그래프로 promote 인지 demote 인지와 `tostate`, `fromstate`, `signature` 를 정한 뒤 lifecycle 과 같은 처리를 하는 것으로 보입니다
- [dslc (CAA) 성숙도 API](/rest-api/lifecycle#dslc-caa-성숙도-api) : `nextStates` 항목이 문자열인지 객체인지는 확인하지 못했습니다
- [오류 코드](/rest-api/lifecycle#오류-코드) : 코드 앞 세 자리가 HTTP 상태와 같은 것으로 보입니다
- [완료 이벤트 받기](/rest-api/lifecycle#완료-이벤트-받기) : 다른 OOTB 위젯이 새로 고치게 하려면 같은 모양으로 `Lifecycle.Modification` 을 보내면 될 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : 서버는 한 트랜잭션 안에서 아래 검사를 하고, 하나라도 실패하면 트랜잭션을 취소(abort)하는 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : 트리거가 `notice` 로 남긴 메시지([작업을 막고 메시지 표시하기](/trigger/jpo-args#작업을-막고-메시지-표시하기))도 `report[].error` 에 들어오는 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : 이 REST 는 위처럼 한 트랜잭션으로 감싸는 것으로 보이므로, 이때는 state 변경도 함께 취소될 것입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : dslc `changeState` 는 같은 실패를 `errorReport` (`LCERROR500002`, `Maturity Failed :` 뒤에 원인)로 반환하는 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : 트리거가 실패했을 때 실제로 오는 문자열은 자기 서버에서 확인해야 합니다

### 관계 탐색 (enorelnav) (6)

- [getEcosystem 요청](/rest-api/navigate#getecosystem-요청) : `restrictedMode` : 뜻은 확인하지 못함
- [getEcosystem 요청](/rest-api/navigate#getecosystem-요청) : `trueREST` : 뜻은 확인하지 못함
- [getEcosystem 요청](/rest-api/navigate#getecosystem-요청) : `redirectQueryToSGI` : 질의를 인덱스로 보내는 옵션으로 보입니다
- [관계 패턴](/rest-api/navigate#관계-패턴) : 타입에 맞는 패턴을 서버가 고르는 것으로 보입니다
- [주의](/rest-api/navigate#주의) : 같은 `widgetId` 를 다른 화면이나 다른 용도에 쓰면 저장한 설정이 섞일 수 있습니다
- [주의](/rest-api/navigate#주의) : 쓸 수 있는 패턴은 역할, 앱 설정에 따라 다른 것으로 보입니다 (`getProfiles` 가 `roles` 를 받음)

### 보안 컨텍스트 (SecurityContext) (1)

- [헤더에 넣기](/rest-api/security-context#헤더에-넣기) : 두 방식이 모두 동작하는 것으로 보입니다.

## DataGridView (2)

### 사용자 뷰와 화면 상태 저장 (1)

- [저장 위치](/datagridview/custom-views#저장-위치) : 위젯 설정에 저장한 값은 대시보드가 위젯마다 보관하므로, 다른 브라우저에서 열어도 유지됩니다.

### 서버 사이드 데이터 (1)

- [정렬, 필터, 찾기의 처리 방식](/datagridview/server-side#정렬-필터-찾기의-처리-방식) : 그룹 행의 제목과 합계도 일반 행처럼 `tree` 와 컬럼의 `dataIndex` 키로 넣습니다.
