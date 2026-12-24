---
search: false
---

# 검증 대기 목록

본문에 <Badge type="danger" text="검증 필요" /> 배지가 붙은 추정 사양 492 곳을 모은 목록입니다. 실무에 쓰기 전에 서버에서 확인합니다.

- 각 줄 앞의 링크는 그 문장이 있는 절로 갑니다.
- MQL 명령 사양의 추정은 [내 서버에서 확인하기](/schema/api/check) 의 파일 하나로 한 번에 확인합니다.
- 확인했으면 원래 페이지에서 배지를 지우고 문장을 단정형으로 고칩니다. 다르게 동작하면 내용을 고칩니다.
- 이 페이지는 `npm run docs:verify-list` 로 다시 만듭니다. 직접 고치지 않습니다.

## 데이터 모델 / MQL (205)

### Attribute, Type, Relationship, Role (2)

- [자료형](/schema/admin#자료형) : `timestamp` : `date` 와 저장 정밀도가 어떻게 다른지는 확인하지 못했습니다
- [나중에 고치기](/schema/admin#나중에-고치기) : `mod type ... remove attribute` 를 하면 그 type 의 기존 객체에 있던 값도 사라지는 것으로 보입니다.

### access (소유자, 잠금, 예약, 위임, 공유) (10)

- [소유자](/schema/api/access#소유자) : `organization O` : `changesov` 권한이 필요한 것으로 보임
- [잠금](/schema/api/access#잠금) : `comment 글` : 이력에 남는 것으로 보임
- [잠금](/schema/api/access#잠금) : `locker` : 안 잠겨 있으면 빈 값으로 보임
- [잠금](/schema/api/access#잠금) : 정책에 `enforce`(잠금 강제)가 켜져 있으면 잠근 사람만 파일을 넣을 수 있는 것으로 보입니다.
- [예약](/schema/api/access#예약) : 예약한 사람만 고치게 하는 설정으로 보입니다.
- [위임](/schema/api/access#위임) : `all` 을 빼고 `revoke` 만 씁니다. 조건이 하나도 없을 때의 동작은 확인하지 못했습니다.
- [공유](/schema/api/access#공유) : 부모의 권한 가운데 `as` 에 적은 것만 넘어오는 것으로 보입니다.
- [공유](/schema/api/access#공유) : 화면의 접근 권한 표 : 보이지 않는 것으로 보임
- [공유](/schema/api/access#공유) : 정책이 준 권한을 줄이는 데는 쓰지 못하는 것으로 보입니다.
- [공유](/schema/api/access#공유) : 공유 항목을 바꾸려면 `changesov` 권한이 필요한 것으로 보입니다.

### 정책 (policy, state, 권한, signature) (14)

- [policy](/schema/api/admin-policy#policy) : `enforce` : 파일을 잠근 사람만 체크인하게 함
- [policy](/schema/api/admin-policy#policy) : `excludesecurityindex` : 이 정책의 객체를 권한 색인에서 뺌
- [policy](/schema/api/admin-policy#policy) : 상태를 끼워 넣어도 이미 있는 객체의 지금 상태는 그대로입니다.
- [state](/schema/api/admin-policy#state) : `enforcereserveaccess` : 예약한 사람만 고치게 함
- [state](/schema/api/admin-policy#state) : `splitchangetypeinterfaceaccess` : 타입 바꾸기와 인터페이스 붙이기 권한을 나눠 검사함
- [state](/schema/api/admin-policy#state) : `route` : 이 상태가 되면 소유자를 그 사용자로 바꾸고 알림
- [state](/schema/api/admin-policy#state) : `block`, `unblock` : 갈 수 있는 상태를 막고 엶
- [권한](/schema/api/admin-policy#권한) : `localfilter "식"` : 검색 색인에서도 판단할 수 있음
- [권한](/schema/api/admin-policy#권한) : `single`, `reserve`, `maturity` 의 자세한 판단 기준은 확인하지 못했습니다.
- [signature](/schema/api/admin-policy#signature) : `filter` : 누가 눌렀는지와 상관없이 식이 참이면 승인된 것으로 봄
- [signature](/schema/api/admin-policy#signature) : 그 상태의 권한 줄에 `approve`, `reject` 를 함께 줍니다.
- [trigger](/schema/api/admin-policy#trigger) : OOTB 정책에 이미 트리거가 있으면 `add` 로 덧붙지 않을 수 있습니다.
- [rule](/schema/api/admin-policy#rule) : `stateuser`, `statekey` : 정책 쪽에서 쓸 대상과 열쇠를 바꿔 붙임
- [format](/schema/api/admin-policy#format) : 확장자(`suffix`)나 여는 프로그램을 정하는 절도 있는 것으로 보입니다.

### 스키마 (attribute, type, relationship …) (23)

- [attribute](/schema/api/admin-schema#attribute) : `type` : 만든 뒤에는 바꾸지 않는 것으로 봅니다
- [attribute](/schema/api/admin-schema#attribute) : `rangevalue` : 시작과 끝이 있는 구간 값을 담음
- [attribute](/schema/api/admin-schema#attribute) : `date`, `timestamp` : 둘의 정밀도 차이는 확인하지 못함
- [attribute](/schema/api/admin-schema#attribute) : `range between 1 inclusive 10 inclusive` : 끝값을 빼려면 `exclusive`
- [attribute](/schema/api/admin-schema#attribute) : `range match 'A*'` `!match` : [where 의 match](/schema/api/where#글자-패턴) 처럼 대소문자를 가리는 것으로 보임
- [attribute](/schema/api/admin-schema#attribute) : `range smatch 'A*'` `!smatch` : 위와 같고 대소문자를 가리지 않는 것으로 보임
- [attribute](/schema/api/admin-schema#attribute) : `range program 프로그램` : 프로그램이 목록을 만듦
- [attribute](/schema/api/admin-schema#attribute) : 기본값이 `range` 밖이면 안 됩니다. 기본값으로 쓰던 선택지를 뺄 때는 `default` 를 같은 문장에서 바꿉니다.
- [attribute](/schema/api/admin-schema#attribute) : `default` 를 바꿔도 이미 있는 객체의 값은 바뀌지 않습니다.
- [dimension](/schema/api/admin-schema#dimension) : `multiplier`, `offset` : 기준 단위로 바꿀 때 곱할 값, 더할 값
- [dimension](/schema/api/admin-schema#dimension) : `add dimension` 에 단위를 함께 적는 꼴은 아직 돌려 보지 못했습니다.
- [type](/schema/api/admin-schema#type) : `remove attribute` 를 하면 그 타입의 객체에 있던 값도 사라지는 것으로 보입니다.
- [type](/schema/api/admin-schema#type) : 객체가 있는 타입은 지울 수 없습니다.
- [relationship](/schema/api/admin-schema#relationship) : `propagatemodify` : 연결의 속성이 바뀌면 이 끝 객체의 고친 날짜도 바꿈
- [relationship](/schema/api/admin-schema#relationship) : `propagateconnection` : 잇고 끊을 때 이 끝 객체의 고친 날짜도 바꿈
- [relationship](/schema/api/admin-schema#relationship) : 이미 중복된 연결이 있는 관계에 `preventduplicates` 를 켜도 있던 것은 남습니다.
- [relationship](/schema/api/admin-schema#relationship) : `cardinality one` 인 끝에 하나 더 이으면 오류가 납니다.
- [interface](/schema/api/admin-schema#interface) : 떼면 그 속성의 값도 함께 사라집니다.
- [uniquekey](/schema/api/admin-schema#uniquekey) : `size` : 앞에서 몇 글자까지 볼지
- [uniquekey](/schema/api/admin-schema#uniquekey) : `global` : vault 를 가리지 않고 전체에서 겹치지 않게 함
- [uniquekey](/schema/api/admin-schema#uniquekey) : 이미 겹친 값이 있으면 켤 때 실패하고, 객체가 많으면 오래 걸리는 것으로 보입니다.
- [index](/schema/api/admin-schema#index) : `enable index` 는 `uniquekey` 와 같은 꼴로 보입니다.
- [package](/schema/api/admin-schema#package) : 만들 때 바로 넣으려면 `add attribute ... topackage 'MyPackage'` 로 적습니다.

### 화면 부품 (program, page, command, table, form …) (8)

- [함께 쓰는 절](/schema/api/admin-ui#함께-쓰는-절) : setting 더하기, 값 바꾸기 : 이미 있는 이름이면 값이 바뀜
- [함께 쓰는 절](/schema/api/admin-ui#함께-쓰는-절) : 볼 사람 제한 없애기 : `remove user all` 로 모두 뺌
- [expression](/schema/api/admin-ui#expression) : `where` 에 바로 적는 것은 돌려 보지 못했습니다.
- [command](/schema/api/admin-ui#command) : `block user` / `unblock user` : 그 역할에게 막고 다시 엶
- [table](/schema/api/admin-ui#table) : 빼면 시스템 것이 아니라 지금 사용자의 개인 table 을 다룹니다.
- [table](/schema/api/admin-ui#table) : `column delete name` 은 form 의 `field delete` 와 같은 꼴로 적은 것입니다.
- [table](/schema/api/admin-ui#table) : 고칠 때는 `column modify` 입니다.
- [table](/schema/api/admin-ui#table) : 사용자가 저장해 둔 개인 보기는 시스템 표를 고쳐도 따라 바뀌지 않습니다.

### 관리 객체 공통 (list, print, add, modify) (8)

- [list](/schema/api/admin#list) : 맞는 것이 없으면 빈 결과가 옵니다.
- [모든 종류에 있는 select](/schema/api/admin#모든-종류에-있는-select) : 어떤 항목이 있는지는 `print 종류 이름 select;` 처럼 `select` 를 비워 두고 부르면 나옵니다.
- [있는지 확인하기](/schema/api/admin#있는지-확인하기) : 없는 이름을 `print` 하면 오류가 납니다.
- [고칠 때의 규칙](/schema/api/admin#고칠-때의-규칙) : 같은 이름으로 다시 `add` 하면 오류가 납니다.
- [property](/schema/api/admin#property) : 관리 객체의 이름을 바꾸면 `to` 가 새 이름을 따라갑니다.
- [property](/schema/api/admin#property) : 지우고 다시 만든 관리 객체는 심볼릭 이름도 다시 등록합니다.
- [export, import](/schema/api/admin#export-import) : `!archive` : 보관용 부가 내용을 뺌
- [export, import](/schema/api/admin#export-import) : `overwrite` 없이 있는 것을 다시 읽으면 바뀌지 않습니다.

### bus (객체 만들기, 고치기, 지우기) (12)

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
- [revise bus](/schema/api/bus#revise-bus) : 이때 오류가 나는지 가지가 생기는지는 확인하지 못했습니다.
- [이름만 알아 둘 명령](/schema/api/bus#이름만-알아-둘-명령) : `updatestate bus 객체` : 상태 정보를 정책의 지금 정의와 맞추는 것으로 보임

### 상황별 쿼리 (2)

- [이관한 뒤에](/schema/api/cases#이관한-뒤에) : 권한이 모자라면 멀쩡한 객체도 빠진 것처럼 보일 수 있습니다.
- [이관한 뒤에](/schema/api/cases#이관한-뒤에) : 새로 만들 때 이름이 겹침 : 채번기의 다음 번호가 이관한 번호보다 작음

### connection (잇기, 끊기, 연결 고치기) (6)

- [preserve](/schema/api/connection#preserve) : to 쪽도 지키는지는 확인하지 못했습니다.
- [preserve](/schema/api/connection#preserve) : 이력(history)은 `preserve` 를 써도 남는 것으로 보입니다.
- [modify connection](/schema/api/connection#modify-connection) : `reserve [user U] [comment C]`, `unreserve` : 연결에서 `unreserve` 가 되는지는 확인하지 못함
- [modify connection](/schema/api/connection#modify-connection) : 두 관계에 다 있는 속성의 값은 남고, 새 관계에 없는 속성의 값은 없어지는 것으로 보입니다.
- [disconnect bus](/schema/api/connection#disconnect-bus) : 같은 두 객체 사이에 같은 관계가 여러 개면 하나만 끊는지 모두 끊는지 확인하지 못했습니다.
- [disconnect bus](/schema/api/connection#disconnect-bus) : 이 연결을 끝으로 하는 다른 연결(`fromrel`, `torel`)도 함께 지워지는 것으로 보입니다.

### context (지금 누구로 접속해 있나) (7)

- [print context](/schema/api/context#print-context) : `role` : 보안 컨텍스트 전체 이름 (`ctx::역할.조직.협업공간`)
- [set context](/schema/api/context#set-context) : `vault V` : 기본 vault
- [set context](/schema/api/context#set-context) : 목록은 [내 역할 보기](/schema/api/context#내-역할-보기) 로 봅니다.
- [set context](/schema/api/context#set-context) : 새로 만드는 객체의 조직과 협업공간도 여기서 온 값이 됩니다.
- [set context](/schema/api/context#set-context) : 바꾼 바로 뒤에 `print context;` 로 확인합니다.
- [push context](/schema/api/context#push-context) : OOTB 의 서버 작업은 `push context user U` 만 씁니다.
- [다른 사람의 저장한 집합 다루기](/schema/api/context#다른-사람의-저장한-집합-다루기) : 남의 것을 다루려면 관리자여야 합니다.

### eval expr (개수, 최댓값, 조건 검사) (5)

- [count TRUE](/schema/api/eval#count-true) : `count` 뒤에 `current == 'Release'` 같은 조건식을 바로 적는 꼴도 될 것으로 보입니다.
- [maximum](/schema/api/eval#maximum) : 최솟값 `minimum`, 평균 `average`, 합계 `sum` 도 같은 꼴로 쓸 수 있는 것으로 보입니다.
- [자주 쓰는 문장](/schema/api/eval#자주-쓰는-문장) : OOTB 는 조건식 하나로 묶을 때 이 문장을 쓰고, 상태나 소유자로 묶는 것은 확인하지 못했습니다.
- [자주 쓰는 문장](/schema/api/eval#자주-쓰는-문장) : 끝까지 펼친 줄 수. 같은 객체가 두 곳에 있으면 두 번 셉니다.
- [자주 하는 실수](/schema/api/eval#자주-하는-실수) : 권한이 없는 객체는 세지 않습니다. 사람마다 숫자가 다르게 나올 수 있습니다.

### 연결 따라 펼치기 (expand bus) (1)

- [거르기](/schema/api/expand#거르기) : 여러 단계를 펼칠 때 조건에 안 맞는 객체의 아래쪽은 더 따라가지 않는 것으로 보입니다.

### file (파일 넣기, 꺼내기) (9)

- [checkin bus](/schema/api/file#checkin-bus) : `format F` : 늘 적는 것이 안전
- [checkin bus](/schema/api/file#checkin-bus) : 같은 이름의 파일을 다시 넣습니다. `append` 를 써도 같은 이름은 새 파일로 덮어쓰는 것으로 보입니다.
- [checkin bus](/schema/api/file#checkin-bus) : 정책에 없는 포맷을 적습니다. 오류가 나는 것으로 보입니다.
- [checkout bus](/schema/api/file#checkout-bus) : 폴더를 먼저 만들지 않습니다. 없는 폴더를 적으면 오류가 나는 것으로 보입니다.
- [checkout bus](/schema/api/file#checkout-bus) : 같은 이름의 파일이 폴더에 있습니다. 묻지 않고 덮어쓰는 것으로 보입니다.
- [파일 이름 바꾸기](/schema/api/file#파일-이름-바꾸기) : `propagaterename` : `!` 를 붙이면 이 객체에서만
- [파일 옮기기](/schema/api/file#파일-옮기기) : `move format F` : 빼면 준 쪽과 같은 포맷으로 보임
- [이름만 알아 둘 명령](/schema/api/file#이름만-알아-둘-명령) : `purge bus 객체 [location L,...]` : 여러 곳에 둔 파일 가운데 옛 복사본을 치움
- [이름만 알아 둘 명령](/schema/api/file#이름만-알아-둘-명령) : `duplicatefile bus`, `deduplicatefile bus` : 함께 쓰는 파일을 따로 갈라 둠, 다시 하나로 합침

### 이력 (history) (8)

- [이력 읽기](/schema/api/history#이력-읽기) : `promote` 줄의 `state:` 가 떠난 상태인지 들어간 상태인지는 확인하지 못했습니다.
- [이벤트로 고르기](/schema/api/history#이벤트로-고르기) : 내가 `add history` 로 남긴 이력은 `history.custom` 으로 고릅니다.
- [칸으로 고르기](/schema/api/history#칸으로-고르기) : <code>history.time.between[시각&#124;시각]</code> : 끝을 비우면 그 시각 뒤 모두
- [칸으로 고르기](/schema/api/history#칸으로-고르기) : `history[번호]` 의 첫 줄이 0번인지 1번인지는 확인하지 못했습니다.
- [이력 지우기](/schema/api/history#이력-지우기) : `keep` : 조건에 맞는 것을 남기고 나머지를 지우는 것으로 보임
- [이력 지우기](/schema/api/history#이력-지우기) : `output 파일` : 지우는 이력을 파일로 남기는 것으로 보임
- [이력 지우기](/schema/api/history#이력-지우기) : 일반 사용자는 지우지 못하는 것으로 보입니다.
- [이력 끄기](/schema/api/history#이력-끄기) : 이력을 꺼도 `modified` 는 바뀝니다.

### 상태와 서명 (promote, approve) (13)

- [promote bus](/schema/api/lifecycle#promote-bus) : 권한 : 확인하지 못함
- [promote bus](/schema/api/lifecycle#promote-bus) : 서명, 트리거 : 거치지 않는 것으로 보임
- [demote bus](/schema/api/lifecycle#demote-bus) : 내린 뒤에도 전에 한 서명이 남아 있으면 다시 올릴 때 결재 없이 지나갈 수 있습니다.
- [reject bus](/schema/api/lifecycle#reject-bus) : 이전 상태로 내려가지는 않는 것으로 보입니다.
- [unsign bus](/schema/api/lifecycle#unsign-bus) : 지금 상태의 서명만인지 지나온 상태까지인지는 확인하지 못했습니다.
- [override bus](/schema/api/lifecycle#override-bus) : `state` 를 안 적으면 지금 상태에 하는 것으로 보입니다.
- [override bus](/schema/api/lifecycle#override-bus) : Promote Check 트리거까지 건너뛰지는 않는 것으로 보입니다.
- [enable bus](/schema/api/lifecycle#enable-bus) : `state` 를 안 적으면 모든 상태에 적용되는 것으로 보입니다.
- [읽기](/schema/api/lifecycle#읽기) : `state[S].duration` : 단위는 확인하지 못함
- [읽기](/schema/api/lifecycle#읽기) : `state[S].scheduled` : 넣어 둔 예정일
- [읽기](/schema/api/lifecycle#읽기) : 내렸다가 다시 올렸을 때 둘이 어떻게 달라지는지는 확인하지 못했습니다.
- [넣기](/schema/api/lifecycle#넣기) : 상태가 여럿이면 `state 'A' schedule '…' state 'B' schedule '…'` 처럼 이어 쓸 수 있는 것으로 보입니다.
- [updatestate](/schema/api/lifecycle#updatestate) : 정책의 상태가 늘거나 줄었을 때 객체가 가진 상태 정보를 정책에 맞추는 명령으로 보입니다.

### 결과 모양 정하기 (select, dump, tcl, json) (3)

- [dump](/schema/api/output#dump) : 연결이 하나도 없는 `from[EBOM].to.name`)도 빈 칸 하나로 나옵니다.
- [json](/schema/api/output#json) : `selectdata`, `busselect`, `memberList` 와 `name` 말고 다른 이름(`type`, `revision`, `relselect` 같은 것)은 서버에서 한 번 찍어 확인하고 씁니다.
- [output](/schema/api/output#output) : 있던 파일은 덮어씁니다.

### person, role, group (사람, 역할, 그룹) (9)

- [print person](/schema/api/person#print-person) : `assignment[이름]` 은 있으면 그 이름, 없으면 빈 값이나 `FALSE` 라서 읽기 어렵습니다. 있는지만 볼 때는 `isassigned[이름]` 을 씁니다.
- [modify person](/schema/api/person#modify-person) : 3DPassport 로 로그인하는 환경에서는 화면 로그인 비밀번호가 3DPassport 에 있으므로 이 문장으로 바뀌지 않습니다.
- [modify person](/schema/api/person#modify-person) : `type inactive` 는 로그인만 막고 기록은 그대로 둡니다.
- [modify person](/schema/api/person#modify-person) : 이미 로그인한 화면은 다시 로그인해야 새 역할이 보입니다.
- [add person, delete person](/schema/api/person#add-person-delete-person) : 실제 권한은 여전히 정책이 정합니다.
- [role](/schema/api/person#role) : 정책에서 부모 역할에 준 권한을 자식 역할의 사람도 받습니다.
- [role](/schema/api/person#role) : 부모를 여럿 둘 수 있습니다. 쉼표로 잇습니다. `modify role ... parent` 는 부모 목록을 통째로 바꿉니다.
- [role](/schema/api/person#role) : 빠진 사람이 없는지 볼 때는 `child` 로 내려가며 확인합니다.
- [association](/schema/api/person#association) : 만들 때는 `add association 이름 definition '식'` 꼴로 보입니다.

### 하나 읽기 (print bus, print connection) (2)

- [전체 보기](/schema/api/print#전체-보기) : `access` 는 지금 접속한 사용자 가 그 상태에서 가진 권한입니다.
- [없는 객체](/schema/api/print#없는-객체) : 없는 id 로 물으면 `FALSE` 가 오거나 오류가 날 수 있습니다.

### 파일과 프로그램 실행 (8)

- [run](/schema/api/program#run) : 오류가 난 줄에서 멈추는지, 다음 줄로 넘어가는지는 확인하지 못했습니다.
- [run](/schema/api/program#run) : 어떤 인코딩으로 읽는지는 확인하지 못했습니다.
- [run](/schema/api/program#run) : `-t` 의 뜻은 확인하지 못했습니다.
- [trace](/schema/api/program#trace) : `all` : 이 세션만이 아니라 모든 세션을 기록
- [trace](/schema/api/program#trace) : `full` : 더 자세히 기록
- [trace](/schema/api/program#trace) : `sql`, `sql2` : `sql2` 가 더 자세한 것으로 보임
- [verbose](/schema/api/program#verbose) : 명령마다 성공했는지 실패했는지 메시지를 보여 줍니다.
- [JPO 에서 부르기](/schema/api/program#jpo-에서-부르기) : 하지만 OOTB 에도 `unsign bus $1 signature ToApproved` 처럼 바로 적은 호출이 있어, 실제로 언제 막히는지는 확인하지 못했습니다.

### 찾기 (temp query, query connection) (2)

- [temp query bus](/schema/api/query#temp-query-bus) : `orderby 항목` : `limit` 과 함께 쓰면 전체를 정렬한 뒤 앞에서부터 자르는 것으로 보임
- [결과](/schema/api/query#결과) : 읽을 권한이 없는 객체는 나오지 않습니다.

### 하고 싶은 일로 찾기 (1)

- [상태를 한 번에 바로 바꾸기](/schema/api/recipes#상태를-한-번에-바로-바꾸기) : 서명과 트리거를 거치지 않는 것으로 보입니다.

### select 표현식 (무엇을 읽을까) (10)

- [문법](/schema/api/select#문법) : OOTB 에는 `Type`, `kindOf` 처럼 대문자를 섞어 쓴 곳도 있어, select 이름은 대소문자를 가리지 않는 것으로 보입니다.
- [리비전](/schema/api/select#리비전) : `isbestsofar`, `bestsofar` : 고르는 기준은 확인하지 못함
- [상태와 권한](/schema/api/select#상태와-권한) : `current.access[modify,changename]` : 모두 있어야 `TRUE` 인 것으로 보임
- [속성](/schema/api/select#속성) : `attribute[A].size` : 값이 여러 개인 속성의 값 개수로 보임
- [속성](/schema/api/select#속성) : `attribute[A].unitvalue[cm]` : 적은 단위로 바꾼 값
- [속성](/schema/api/select#속성) : 속성 이름을 틀려도 오류 없이 빈 값이 오는 것으로 보입니다.
- [연결을 따라가기](/schema/api/select#연결을-따라가기) : `relationship[EBOM].id` : 방향을 가리지 않고 이 객체에 달린 연결
- [연결을 따라가기](/schema/api/select#연결을-따라가기) : `from[*].to.name` : 모든 관계를 따라감
- [연결을 따라가기](/schema/api/select#연결을-따라가기) : `from[EBOM].businessobject.name` : `from[EBOM].to.name` 과 같은 것으로 보임
- [vault, store, format](/schema/api/select#vault-store-format) : 위 표의 `format` 줄은 이름만 확인했습니다.

### 서버 정보와 관리 (8)

- [print system](/schema/api/server#print-system) : `!full` 과 `!index` 가 정확히 무엇을 빼는지는 확인하지 못했습니다.
- [print system](/schema/api/server#print-system) : 영향이 이 세션까지인지 서버 전체인지는 확인하지 못했습니다.
- [라이선스](/schema/api/server#라이선스) : MQL 로 할당할 때도 막아 주는지는 확인하지 못했습니다.
- [monitor](/schema/api/server#monitor) : 다른 사람의 세션이 보이므로 관리자만 쓸 수 있습니다.
- [monitor](/schema/api/server#monitor) : 여러 서버로 나눠 돌리는 환경이면 접속한 서버 하나의 상태만 나옵니다.
- [monitor](/schema/api/server#monitor) : 세션 id 는 `monitor context` 결과에서 찾습니다.
- [searchindex](/schema/api/server#searchindex) : 오래 걸리므로 시간을 정해 관리자가 합니다.
- [validate index](/schema/api/server#validate-index) : 고치는 일까지 하는지는 확인하지 못했으므로 관리자에게 부탁합니다.

### 세션, 트랜잭션, 환경 (3)

- [트랜잭션](/schema/api/session#트랜잭션) : 한 줄 전체가 어떤 모양인지는 확인하지 못했습니다.
- [트랜잭션](/schema/api/session#트랜잭션) : 이미 열린 트랜잭션이 있으면 `start transaction` 은 실패합니다.
- [트리거, 히스토리 끄기](/schema/api/session#트리거-히스토리-끄기) : `history off` 도 그런지는 확인하지 못했습니다.

### 집합과 정렬 (set) (3)

- [결과를 집합으로](/schema/api/set#결과를-집합으로) : 여러 갈래에서 모은 부품을 겹치지 않게 세거나 읽을 때 좋습니다.
- [정렬](/schema/api/set#정렬) : 앞에 `-` 를 붙이면 큰 것부터, 안 붙이거나 `+` 를 붙이면 작은 것부터입니다.
- [정렬](/schema/api/set#정렬) : 속성 값은 숫자 속성이면 숫자로 비교합니다.

### 문장 쓰는 법 (따옴표, 주석, 패턴, 오류) (2)

- [escape](/schema/api/syntax#escape) : `escape` 가 꺼져 있으면 `\` 는 보통 글자입니다.
- [이름 패턴](/schema/api/syntax#이름-패턴) : 이름 자리에서도 같은지는 확인하지 못했습니다.

### 3D MQL 도구가 쓰는 문장 (5)

- [접속과 상태 표시](/schema/api/tools#접속과-상태-표시) : 결과는 store 마다 머리 줄과 `fcsurl = 주소` 줄로 나오는 것으로 보고 읽습니다.
- [트리거](/schema/api/tools#트리거) : 같은 이벤트에 다시 걸면 앞의 것을 덮어쓰는 것으로 보이기 때문입니다.
- [속성을 쓰는 곳](/schema/api/tools#속성을-쓰는-곳) : 딸린 속성을 `attribute == 'MyPart.MyGrade'` 처럼 전체 이름으로 찾아야 하는지는 확인하지 못했습니다.
- [만들기, 고치기, 연결하기](/schema/api/tools#만들기-고치기-연결하기) : `promote` 트리거와 서명은 거치지 않는 것으로 보입니다.
- [자동완성 후보](/schema/api/tools#자동완성-후보) : `limit 0` 은 개수를 제한하지 않는다는 뜻으로 씁니다.

### where 식 (조건) (7)

- [비교](/schema/api/where#비교) : `string` 속성은 글자 순서로 견주어 `'9'` 가 `'10'` 보다 큰 것으로 보입니다.
- [비교](/schema/api/where#비교) : 단위가 있는 속성은 저장된 기준 단위의 값으로 견주는 것으로 보입니다.
- [글자 패턴](/schema/api/where#글자-패턴) : `==` 는 `*` 를 글자 그대로 비교하는 것으로 보입니다.
- [matchlist (여럿 중 하나)](/schema/api/where#matchlist-여럿-중-하나) : `'Release, Obsolete'` 의 둘째 값은 앞에 공백이 붙은 글자가 됩니다.
- [긴 글자 (matchlong)](/schema/api/where#긴-글자-matchlong) : 긴 글자에 `~~` 를 쓰면 무엇이 달라지는지는 확인하지 못했습니다.
- [값이 여러 개인 select](/schema/api/where#값이-여러-개인-select) : `from[EBOM].to.current != 'Obsolete'` : `Obsolete` 가 아닌 자식이 하나라도 있음
- [날짜](/schema/api/where#날짜) : 날짜를 적는 꼴은 서버의 날짜 형식 설정을 따르는 것으로 보입니다.

### mql 폴더 작성 규칙 (5)

- [본문 순서](/schema/conventions#본문-순서) : 운영에 이미 반영된 객체는 `mod` 만 다시 실행하면 되기 때문으로 보입니다.
- [본문 순서](/schema/conventions#본문-순서) : 정의를 지우면 그 attribute 값이나 연결이 함께 사라지는 것으로 보입니다.
- [OOTB 수정 규칙](/schema/conventions#ootb-수정-규칙) : 같은 이름의 사본이 있으면 `copy` 가 실패하기 때문으로 보입니다.
- [데이터 이관 (98.migration)](/schema/conventions#데이터-이관-98-migration) : 엑셀 같은 원본에서 한 줄 = 명령 하나로 만들어 낸 것으로 보입니다.
- [데이터 이관 (98.migration)](/schema/conventions#데이터-이관-98-migration) : 이관한 번호와 채번기의 `eService Next Number` 가 겹치지 않도록 번호 구간을 나누거나 다음 번호를 맞춰 두어야 하는 것으로 보입니다.

### MQL 문법과 조회 (1)

- [실행 환경](/schema/mql#실행-환경) : `verb on` : 실행하는 동안 메시지를 더 보여 주는 것으로 보임

### Policy (상태와 권한) (5)

- [조건](/schema/policy#조건) : `single organization` : 객체의 조직과 사용자 로그인 컨텍스트의 조직이 같을 때로 보입니다
- [조건](/schema/policy#조건) : `single project` : 객체의 협업공간(project)과 로그인 컨텍스트의 협업공간이 같을 때로 보입니다
- [문법에는 있지만 프로젝트에서 안 쓰는 것](/schema/policy#문법에는-있지만-프로젝트에서-안-쓰는-것) : `block`, `unblock` : 갈 수 있는 state 를 막고 엶
- [문법에는 있지만 프로젝트에서 안 쓰는 것](/schema/policy#문법에는-있지만-프로젝트에서-안-쓰는-것) : `enforcereserveaccess` : 예약(reserve)한 사용자만 고칠 수 있게 하는 policy 설정으로 보임
- [문법에는 있지만 프로젝트에서 안 쓰는 것](/schema/policy#문법에는-있지만-프로젝트에서-안-쓰는-것) : 프로젝트의 결재는 이 기능 대신 Route(`Object Route` 관계)와 trigger 로 처리하는 것으로 보입니다.

### MQL 따라 하기 (3)

- [여는 링크: command](/schema/tutorial#여는-링크-command) : 메뉴에서 `Tutorial Parts` 를 누르면 부품 두 개가 보입니다.
- [여는 링크: command](/schema/tutorial#여는-링크-command) : 키를 찾지 못해 적은 글자가 그대로 보이는 것으로 보입니다.
- [11. 정리](/schema/tutorial#_11-정리) : 심볼릭 이름 등록은 대상을 지울 때 함께 없어지는 것으로 보입니다.

## 업무 데이터 모델 (16)

### 변경: 단추를 누르면 (4)

- [완료와 릴리스](/data-model/change-actions#완료와-릴리스) : 실패한 뒤 변경과 대상이 각각 어느 상태에 남는지는 서버에서 확인합니다
- [보류와 취소](/data-model/change-actions#보류와-취소) : 취소할 때 이미 고친 내용이나 새로 만든 리비전을 되돌리는 처리는 찾지 못했습니다
- [변경이 잡은 객체를 건드리면](/data-model/change-actions#변경이-잡은-객체를-건드리면) : 개정 : 부품은 끄더라도 막힐 수 있음
- [변경이 잡은 객체를 건드리면](/data-model/change-actions#변경이-잡은-객체를-건드리면) : 속성 고치기 : 모든 타입에 똑같이 막는 곳은 찾지 못함

### 변경: 쿼리와 JPO (1)

- [변경이 완료로 안 넘어갈 때](/data-model/change-queries#변경이-완료로-안-넘어갈-때) : 일반 사용자에게 안 나올 수 있습니다

### 변경 (2)

- [설정](/data-model/change#설정) : 서버마다 고쳐 쓰므로 자기 서버의 값을 확인합니다
- [설정](/data-model/change#설정) : `DisableStandaloneCA`, `ChangeReviewerBaseline` : 읽는 문장이 `print expression` 이라 오류가 날 수 있음

### 문서: 단추를 누르면 (1)

- [개정](/data-model/document-actions#개정) : 새 리비전의 소유자는 개정한 사람으로 보입니다.

### 문서 (1)

- [상태](/data-model/document#상태) : `PRIVATE` 문서는 소유자 말고는 못 보게 되어 있을 수 있습니다.

### EBOM: 단추를 누르면 (2)

- [BOM 줄 고치기, 바꾸기, 빼기](/data-model/ebom-actions#bom-줄-고치기-바꾸기-빼기) : 옛 부품과 새 부품을 잇는지는 서버에서 확인합니다.
- [부품 개정](/data-model/ebom-actions#부품-개정) : 개정한 부품의 줄에 옛 유효 시작일이 남아 있으면 이 때문일 수 있습니다.

### EBOM (1)

- [설정](/data-model/ebom#설정) : `ReplaceBOM.Derived` : 줄을 바꿀 때 `Derived` 연결도 만듦

### 이슈 (1)

- [완료로 표시](/data-model/issue#완료로-표시) : 어느 단계에 있든 `Closed` 로 바로 건너뜁니다. 한 단계씩 올리지 않으므로, 중간 상태의 승급 트리거에 걸어 둔 우리 처리는 실행되지 않는 것으로 보입니다.

### 결재: 단추를 누르면 (2)

- [마지막 승인 뒤](/data-model/route-actions#마지막-승인-뒤) : 마지막 까닭이면 "연결된 개체 진행 실패" 라는 말만 나오고 결재는 끝난 채로 남을 수 있습니다.
- [승급이 결재를 만들 때](/data-model/route-actions#승급이-결재를-만들-때) : JPO 의 `promote` 나 MQL `promote bus` 는 이 규칙을 거치지 않고 올리는 것으로 보입니다.

### 결재: 쿼리와 JPO (1)

- [담당자를 한꺼번에 바꾸기](/data-model/route-queries#담당자를-한꺼번에-바꾸기) : 넣는 JPO 는 `emxRoute:grantAccessOnRouteForMembers` 입니다.

## UI 구성 요소 (18)

### command, menu (4)

- [command 정의](/ui-components/command-menu#command-정의) : `nothidden` / `hidden` : 화면 동작과는 무관한 것으로 보입니다
- [어디에 열까: Target Location](/ui-components/command-menu#어디에-열까-target-location) : 프레임 이름 비교는 대소문자를 가리는 것으로 보입니다.
- [창 크기](/ui-components/command-menu#창-크기) : `가로x세로` 형식(`1500x1000`)은 `emxFramework.PopupSize` 목록에 등록된 것만 쓰는 것으로 보입니다.
- [보일지 말지: 접근 setting](/ui-components/command-menu#보일지-말지-접근-setting) : `Access Expression` : 현재 객체 기준으로 평가하는 것으로 보입니다.

### portal, channel (1)

- [channel 정의](/ui-components/portal-channel#channel-정의) : `setting 'Height'` : 높이는 행 단위로 정해지는 것으로 보입니다

### settings 레퍼런스 (7)

- [settings 레퍼런스](/ui-components/settings) : `Input Type1`, `On Change Handler1`, `OnFocus Handler1` : 이름을 바꿔 임시로 끈 것으로 보입니다
- [command](/ui-components/settings#command) : `Mode` : 구조 브라우저의 보기 / 편집 중 어느 쪽 툴바에 보일지로 보입니다
- [command](/ui-components/settings#command) : `Range Values`, `Range Display Values` : 툴바 combobox 선택지를 직접 적는 것으로 보입니다
- [command](/ui-components/settings#command) : `Pull Right` : 하위 메뉴를 오른쪽으로 펼치는 것으로 보입니다
- [menu (툴바, 트리)](/ui-components/settings#menu-툴바-트리) : `Tree Scope ID` : 트리 노드에 붙일 범위 id 로 보입니다
- [menu (툴바, 트리)](/ui-components/settings#menu-툴바-트리) : `ImageDrop Relationship` : 트리에 이미지를 끌어 놓을 때 쓸 관계로 보입니다
- [표시](/ui-components/settings#표시) : `Group By` : 행 묶기 기준 열로 보입니다

### 구조 브라우저: 행 추가와 연결 (1)

- [검색해서 붙이기](/ui-components/structure-browser/rows#검색해서-붙이기) : 검색이 팝업 창으로 열릴 때의 예제이고, 새 검색 화면에서도 연 창을 그대로 찾는지는 서버에서 확인합니다.

### table (목록, 구조 브라우저) (2)

- [table 정의](/ui-components/table#table-정의) : 붙이지 않으면 사용자 개인 table 로 보입니다.
- [열 종류: Column Type, Field Type](/ui-components/table#열-종류-column-type-field-type) : 이 둘은 `Field Type` 쪽 값으로 보입니다.

### URL 파라미터 (3)

- [공통](/ui-components/url-parameters#공통) : `header`, `subHeader` : `UINavigatorUtil.parseHeader` 가 `objectId` 와 함께 풀어서, 키 값 안의 `$<select식>` 도 바뀌는 것으로 보입니다
- [행과 열](/ui-components/url-parameters#행과-열) : `objectBased` : 행이 객체가 아닌 데이터일 때 쓰는 것으로 보입니다
- [모양](/ui-components/url-parameters#모양) : 그래서 주소에 소문자만 주면 칸은 줄바꿈되지만 툴바에는 값이 가지 않아, 줄바꿈 버튼이 "켜기" 아이콘으로 보일 수 있습니다

## JPO (83)

### BusinessObject 메서드 사양 (14)

- [표시](/jpo/api/business-object#표시) : 
- [getObjectId](/jpo/api/business-object#getobjectid) : 그런 객체가 없을 때 `getObjectId(context)` 가 예외인지 빈 값인지는 확인하지 못했습니다
- [select](/jpo/api/business-object#select) : `substitute` 로 결과가 어떻게 달라지는지는 class 파일로 확인하지 못했습니다
- [getAttributeValues](/jpo/api/business-object#getattributevalues) : 이 값으로 결과가 어떻게 달라지는지는 확인하지 못했습니다
- [getAttributes](/jpo/api/business-object#getattributes) : 받는 정보의 차이는 확인하지 못했습니다
- [setPolicy](/jpo/api/business-object#setpolicy) : 바뀐 정책에 같은 이름의 상태가 없을 때 서버가 어떻게 하는지는 확인하지 못했습니다
- [change](/jpo/api/business-object#change) : 바꾸지 않을 값에 `null` 이나 `""` 를 넘길 때의 동작은 확인하지 못했습니다
- [getRevisions, getPreviousRevision, getNextRevision](/jpo/api/business-object#getrevisions-getpreviousrevision-getnextrevision) : 앞이나 뒤 리비전이 없을 때 돌려받는 변수의 값은 확인하지 못했습니다
- [disconnect](/jpo/api/business-object#disconnect) : 같은 상대와 같은 관계가 여럿일 때 무엇이 끊기는지는 확인하지 못했습니다
- [getExpansionIterator](/jpo/api/business-object#getexpansioniterator) : 트랜잭션 없이 읽을 때의 동작은 확인하지 못했습니다
- [getAccessMask](/jpo/api/business-object#getaccessmask) : `value` 의 뜻은 확인하지 못했습니다
- [revokeAccessRights](/jpo/api/business-object#revokeaccessrights) : 첫 형태가 그 객체들의 grant 를 모두 거두는지, 셋째 형태의 이름이 grantor 인지 grantee 인지는 확인하지 못했습니다
- [isLocked, getLocker](/jpo/api/business-object#islocked-getlocker) : 잠기지 않았을 때 `getLocker` 의 이름이 무엇인지는 확인하지 못했습니다
- [remove](/jpo/api/business-object#remove) : `flag` 의 뜻과 static 형태가 돌려주는 id 가 무엇인지는 확인하지 못했습니다

### Context 메서드 사양 (4)

- [표시](/jpo/api/context#표시) : 
- [getTimezone](/jpo/api/context#gettimezone) : `Asia/Seoul`) 은 확인하지 못했습니다
- [createWorkspace](/jpo/api/context#createworkspace) : 여러 번 부를 때 같은 폴더가 오는지는 확인하지 못했습니다
- [getWorkspacePath](/jpo/api/context#getworkspacepath) : 값이 전체 경로인지, 만들기 전에 부르면 무엇이 오는지는 확인하지 못했습니다

### DomainObject 메서드 사양 (13)

- [표시](/jpo/api/domain-object#표시) : 
- [getErrorMessage](/jpo/api/domain-object#geterrormessage) : `context` 에 쌓인 client task 를 읽고 비웁니다 (서버가 사용자에게 보내려고 모아 둔 메시지로 보입니다
- [getInfo](/jpo/api/domain-object#getinfo) : 서버 쪽 처리라 이 값으로 결과가 어떻게 달라지는지는 class 파일로 확인하지 못했습니다
- [getAttributeMap](/jpo/api/domain-object#getattributemap) : 이 값으로 결과가 어떻게 달라지는지는 확인하지 못했습니다
- [findObjects](/jpo/api/domain-object#findobjects) : `searchFormat`, `searchText` : OOTB 는 거의 `null`
- [findObjects](/jpo/api/domain-object#findobjects) : `orderBy` : OOTB 는 `"-modified"`, `"-originated"` 처럼 앞에 `-` 를 붙여 넘김 (`-` 는 내림차순으로 보입니다
- [multiLevelRecursionCheck](/jpo/api/domain-object#multilevelrecursioncheck) : `fromId` 쪽 `revisions.id` 는 `\u0007` 로 이어진 문자열인데, `getRelatedObjects` 쪽은 값이 여럿이면 `StringList` 로 바뀌기 때문입니다
- [getRelatedObjects](/jpo/api/domain-object#getrelatedobjects) : 서버에서 숨김 객체 확인, 중복 막기, 한 번에 받는 행 수로 동작하는지는 이름으로만 짐작합니다
- [getAutoGeneratedName](/jpo/api/domain-object#getautogeneratedname) : 이 메서드로 부를 때 프로그램이 객체를 만들지 않는지는 프로그램 원본이 없어 확인하지 못했습니다
- [getPreviousRevision](/jpo/api/domain-object#getpreviousrevision) : 첫 리비전에서 부르면 빈 객체가 오는 것으로 보입니다
- [getRevisionsInfo](/jpo/api/domain-object#getrevisionsinfo) : `obj.getRevisionsInfo(context, selects, multiSelects, substitute)` : 3 개 인자 형태는 `true` (기본값과 같음)
- [getSignaturesDetails](/jpo/api/domain-object#getsignaturesdetails) : `hasapprove`, `hasreject`, `hasignore` 는 지금 사용자가 그 서명을 승인 / 거부 / 무시할 수 있는지를 나타내는 것으로 보입니다.
- [checkinFromServer](/jpo/api/domain-object#checkinfromserver) : 이 방식은 같은 context 에서 `createWorkspace()` 가 같은 폴더를 돌려준다는 전제입니다

### Relationship 메서드 사양 (5)

- [표시](/jpo/api/relationship#표시) : 
- [select](/jpo/api/relationship#select) : `substitute` 로 결과가 어떻게 달라지는지는 확인하지 못했습니다
- [getAttributeValues](/jpo/api/relationship#getattributevalues) : 이 값으로 결과가 어떻게 달라지는지는 확인하지 못했습니다
- [getAttributes](/jpo/api/relationship#getattributes) : 받는 정보의 차이와 `flag` 의 뜻은 확인하지 못했습니다
- [remove](/jpo/api/relationship#remove) : `flag` 의 뜻은 확인하지 못했습니다

### 소유권 공유, 접근 권한 (4)

- [먼저 알아 둘 것](/jpo/api/util/access#먼저-알아-둘-것) : 공유 항목이 그 조직, 협업공간으로 일하는 사용자에게 권한을 더한다는 것은 서버 쪽 동작이라 class 파일로 확인하지 못했습니다
- [먼저 알아 둘 것](/jpo/api/util/access#먼저-알아-둘-것) : `add ownership` 를 실행할 수 있는 권한 (select `current.access[changesov]` 로 보임) 이 없으면 MQL 오류가 날 것으로 보입니다
- [다른 객체의 권한 물려받기](/jpo/api/util/access#다른-객체의-권한-물려받기) : 넘어오는 권한의 범위는 서버 쪽 동작이라 확인하지 못했습니다
- [로그인 사용자의 권한 확인](/jpo/api/util/access#로그인-사용자의-권한-확인) : `FrameworkUtil.hasAccess(context, obj, accessList)` : 여러 권한의 판정 방식은

### 인자, JPO 호출, id (1)

- [다른 JPO 부르기](/jpo/api/util/args-id#다른-jpo-부르기) : 같은 스레드에서 꺼내면 같은 객체라서 받는 쪽에서 Map 을 고치면 부른 쪽 Map 도 바뀔 수 있습니다

### 날짜 (1)

- [화면 입력을 DB 날짜 값으로](/jpo/api/util/date#화면-입력을-db-날짜-값으로) : 화면마다 Update Function 이 받는 `New Value` 가 화면 형식인지 DB 형식인지는 끝까지 따라가지 못했습니다

### 이름 채번, 캐시, 로그, 서버 환경 (3)

- [채번기로 객체 만들기](/jpo/api/util/etc#채번기로-객체-만들기) : 프로그램 원본이 분석한 OOTB 파일에 없어서, 객체를 어떻게 만들고 무엇을 돌려주는지는 OOTB 사용 예로만 확인했습니다
- [채번기로 이름만 받기](/jpo/api/util/etc#채번기로-이름만-받기) : 프로그램 원본으로는 확인하지 못했습니다
- [백그라운드로 실행하기](/jpo/api/util/etc#백그라운드로-실행하기) : 새 context 로 돌므로 부른 쪽 트랜잭션과 묶이는지, 새 context 의 사용자가 누구인지는 확인하지 못했습니다

### history (14)

- [기록 한 줄의 모양](/jpo/api/util/history#기록-한-줄의-모양) : 위 두 줄은 원본 주석의 값이라 서버마다, 이벤트마다 같은지는 확인하지 못했습니다
- [객체 기록 모두 읽기](/jpo/api/util/history#객체-기록-모두-읽기) : OOTB 화면과 `ENOPeriodicReviewUIBase_mxJPO.java` 가 이 앞부분을 잘라 내고 씁니다
- [객체 기록 모두 읽기](/jpo/api/util/history#객체-기록-모두-읽기) : `bo.getFilteredHistory(context, events, excludeEvents, user, fromDate, toDate, last, state, descending, limit)` : 인자 이름은 서버로 보내는 XML 이름으로만 확인했고 동작은 확인 못 함
- [가장 최근 기록 읽기](/jpo/api/util/history#가장-최근-기록-읽기) : 서버에서 확인하지는 않았습니다
- [가장 최근 기록 읽기](/jpo/api/util/history#가장-최근-기록-읽기) : `obj.getInfo(context, "history.count")` + `obj.getInfo(context, "history[" + n + "]")` : 순번이 0 부터인지 1 부터인지, 곧 `history[history.count]` 와 `history[history.count - 1]` 중 어느 쪽이 마지막인지 확인 못 함
- [가장 최근 기록 읽기](/jpo/api/util/history#가장-최근-기록-읽기) : `bo.getFilteredHistory(context, null, false, null, 0, 0, false, null, true, 1)` : `descending`, `limit` 이름대로라면 최근 1 건이지만 동작을 확인 못 함
- [가장 최근 기록 읽기](/jpo/api/util/history#가장-최근-기록-읽기) : `history.time.between[시각\|]` 같은 범위 select : `\|` 뒤에 끝 시각을 넣을 수 있는지 확인 못 함
- [한 종류 이벤트 기록만 읽기](/jpo/api/util/history#한-종류-이벤트-기록만-읽기) : 이벤트마다 줄의 정확한 모양은 확인하지 못했습니다
- [관계 기록 읽기](/jpo/api/util/history#관계-기록-읽기) : 원소에 기록 한 줄 전체가 오는지 설명 부분만 오는지 확인하지 못했습니다
- [트랜잭션 기록 풀기](/jpo/api/util/history#트랜잭션-기록-풀기) : `${TRANSHISTORY}` 의 정확한 모양은 이 파서와 원본 주석으로만 확인했습니다
- [기록 남기기](/jpo/api/util/history#기록-남기기) : 어떤 권한이 있어야 기록을 더할 수 있는지는 확인하지 못했습니다
- [기록 남기기](/jpo/api/util/history#기록-남기기) : [pushContext](/jpo/api/util/transaction) 안에서 고친 내용은 기록의 사용자가 User Agent 로 남는 것으로 보입니다
- [기록 잠시 끄기](/jpo/api/util/history#기록-잠시-끄기) : 끄는 범위 (그 세션의 뒤 명령 전체인지) 는 확인하지 못했습니다
- [이벤트 이름 번역](/jpo/api/util/history#이벤트-이름-번역) : 리소스에 없는 이름일 때 `getFrameworkStringResourceProperty` 가 무엇을 돌려주는지는 확인하지 못했습니다

### HTML, URL, JSON (2)

- [JSON 문자열 만들기](/jpo/api/util/html-json#json-문자열-만들기) : 감싸지 않은 `Json.createObjectBuilder()` 에 `null` 값을 넣을 때의 동작과 `toString()` 의 정확한 모양 (공백, 키 순서) 은 서버의 JSON 구현을 따르며 로컬에서 확인하지 못했습니다
- [JSON 문자열 읽기](/jpo/api/util/html-json#json-문자열-읽기) : 형식이 틀린 문자열, 없는 키를 `getString` 할 때의 예외는 서버의 JSON 구현을 따르며 로컬에서 확인하지 못했습니다

### 메일, 알림 (1)

- [알림이 가는 곳](/jpo/api/util/mail#알림이-가는-곳) : 그래서 "메일도 함께" 로 보이지만 서버 동작은 확인하지 못했습니다

### MQL 실행, 환경 변수 (2)

- [값이 없는 명령 실행하기](/jpo/api/util/mql#값이-없는-명령-실행하기) : 두 번째 값의 뜻은 서버로 넘기는 이름 (`allowMultipleOverride`, 한 문자열의 여러 명령 허용으로 보임) 으로만 확인했습니다
- [환경 변수 읽고 쓰기](/jpo/api/util/mql#환경-변수-읽고-쓰기) : 그때 돌려받는 값 (`""` 인지) 은 서버에서 확인하지 않았습니다

### 사용자, 조직, 보안 컨텍스트 (2)

- [기본 보안 컨텍스트](/jpo/api/util/person#기본-보안-컨텍스트) : OOTB 는 `context.resetRole("ctx::" + 값)` 처럼 앞에 붙여 씁니다 (emxSubscriptionReplyHandlerBase_mxJPO.java)
- [기본 보안 컨텍스트](/jpo/api/util/person#기본-보안-컨텍스트) : 기본 보안 컨텍스트가 `""` 여도 막지 않고 이름 `""` 으로 검색하므로, 위 예처럼 먼저 비었는지 봅니다 (이때의 검색 결과는

### 설정값, 다국어 문구 (1)

- [타입, 속성, 정책 이름](/jpo/api/util/resource#타입-속성-정책-이름) : `EnoviaResourceBundle.getAdminI18NString(context, kind, name, language)` : 번역 키가 없으면 키 문자열 (`emxFramework.Type.My_Part`)

### 스키마 이름, 타입·정책·속성 정보 (6)

- [실제 상태 이름으로 바꾸기](/jpo/api/util/schema#실제-상태-이름으로-바꾸기) : `PropertyUtil.getSchemaProperty(context, "policy", policy, symbolicState)` : 등록 안 된 상태 이름이면 MQL 이 돌려준 빈 값
- [관리 객체의 property](/jpo/api/util/schema#관리-객체의-property) : `PropertyUtil.getAdminProperty(context, adminType, name, property)` : 없는 property 면 MQL 이 돌려준 빈 값
- [관리 객체의 property](/jpo/api/util/schema#관리-객체의-property) : Java `split` 은 끝의 빈 문자열을 버리므로 마지막 property 의 값이 비어 있으면 짝이 어긋날 수 있습니다
- [맨 위 타입](/jpo/api/util/schema#맨-위-타입) : 서버에서 `kindof` 가 값 하나만 돌려주는지는 확인하지 못했습니다
- [정책 목록](/jpo/api/util/schema#정책-목록) : 결과가 어떻게 다른지는 확인하지 못했습니다
- [속성 목록](/jpo/api/util/schema#속성-목록) : 상속받은 속성이 목록에 들어가는지는 서버에서 확인하지 못했습니다

### 트랜잭션, 권한 전환 (1)

- [context 없이 실행하기](/jpo/api/util/transaction#context-없이-실행하기) : 사용자 없는 context 로 무엇을 할 수 있는지는 확인하지 않았습니다

### 객체 생성, 수정 (1)

- [생성](/jpo/api/write#생성) : `DomainObject.getAutoGeneratedName(context, "type_X", "")` : 프로그램이 객체도 만드는지는

### 호출 종류별 인자 구조 (1)

- [postProcessJPO](/jpo/args#postprocessjpo) : `void` 는 `JPO.invoke` 가 `null` 을 돌려주므로 편집 폼에서도 실패하지 않는 것으로 보입니다.

### DomainObject 와 select (2)

- [연결, 끊기](/jpo/domain-object#연결-끊기) : `DomainRelationship.connect(context, fromId, relName, toId, preserve)` : id 로 연결. `preserve=true` 면 MQL `connect ... preserve` 로 실행 (수정 일자를 바꾸지 않는 옵션으로 보입니다
- [관계](/jpo/domain-object#관계) : `attribute[없는이름]` 처럼 이름을 틀리면 예외 없이 `null` / 빈 값이 오는 것으로 보입니다.

### 파일 다루기 (체크인, 체크아웃) (1)

- [내려받기](/jpo/files#내려받기) : 끝나면 창이 스스로 닫히는 것으로 보입니다.

### JPO 개요 (1)

- [Base / 파생 구조](/jpo/#base-파생-구조) : Base 를 직접 고치면 업그레이드 때 사라지는 것으로 보입니다.

### 구독과 알림 (1)

- [2. 이벤트 menu 를 만들어 타입에 연결](/jpo/subscription#_2-이벤트-menu-를-만들어-타입에-연결) : 서버에서 `add property` 문장을 실행해 보지는 못했습니다

### Context, 트랜잭션, 권한 전환 (2)

- [UI 가 열어 주는 트랜잭션](/jpo/transaction-context#ui-가-열어-주는-트랜잭션) : 트리거는 객체를 바꾸는 MQL 명령의 트랜잭션 안에서 실행되는 것으로 보입니다.
- [슈퍼유저로 바꾸기 (pushContext)](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) : 이력 (history) 의 사용자도 User Agent 로 남는 것으로 보입니다.

## 트리거 (6)

### 채번기 (Object Generator) (2)

- [속성](/trigger/generator#속성) :  : 기본 경로(슈퍼유저로 생성)는 `eServicecommonGenerateObject.tcl` 에 넘겨 처리하며 이 프로그램은 원본에 없음
- [번호가 만들어지는 방식](/trigger/generator#번호가-만들어지는-방식) : `FrameworkUtil.autoName` 도 같은 방식으로 보입니다.

### 트리거 JPO 와 인자 (1)

- [macro 치환](/trigger/jpo-args#macro-치환) : 없는 변수 : 빈 값으로 보입니다

### 라이프사이클과 promote (1)

- [서명과 자동 promote](/trigger/lifecycle#서명과-자동-promote) : `${AUTOPROMOTE}` : 트리거 안에서 자동 promote 인지 구분하는 RPE 변수로 보입니다

### 트리거 등록 (1)

- [2. admin 에 붙이기](/trigger/register#_2-admin-에-붙이기) : 내 이름만 적으면 OOTB 트리거가 빠지는 것으로 보입니다.

### 트리거 시나리오 (1)

- [만들 때 기본값 채우기](/trigger/scenarios#만들-때-기본값-채우기) : Create 트리거도 함께 도는지는 확인하지 못했습니다.

## properties (3)

### 문자열 리소스 (다국어) (1)

- [파일 규칙](/properties/string-resource#파일-규칙) : `이름_koNative.properties` : 사람이 읽는 원본으로 보입니다.

### 시스템 설정과 page 객체 (2)

- [앱 등록 키](/properties/system-settings#앱-등록-키) : `.Directory` : command href 의 `${SUITE_DIR}` 가 이 폴더로 바뀌는 것으로 보입니다
- [앱 등록 키](/properties/system-settings#앱-등록-키) : 프로젝트처럼 Custom 에만 앱을 등록했을 때 앱 설정 파일의 키가 어느 경로로 읽히는지는 서버에서 확인해야 합니다.

## 서버 Java (18)

### 외부 DB (MyBatis) (1)

- [서버에 넣기](/server-java/external-db#서버에-넣기) : jar : 분석한 `WEB-INF/lib` 에는 없어서 실제 위치는 확인하지 못했습니다.

### 서버 Java 개요 (3)

- [서버에서 Context 만들기](/server-java/#서버에서-context-만들기) : 닫지 않으면 서버에 세션이 남는 것으로 보입니다.
- [서버에서 Context 만들기](/server-java/#서버에서-context-만들기) : 객체를 만드는 배치는 소유 조직과 협업공간이 여기서 정해지므로 반드시 지정합니다.
- [JPO 에서 요청 객체 쓰기](/server-java/#jpo-에서-요청-객체-쓰기) : 분석한 `web.xml` 에는 이 등록이 없어서 실제 등록 형태는 확인하지 못했습니다.

### 메일 (3)

- [시스템 오류 메일](/server-java/mail#시스템-오류-메일) : 원본에는 같은 오류를 묶거나 횟수를 제한하는 처리가 보이지 않습니다.
- [서버에 넣기](/server-java/mail#서버에-넣기) : jar : 분석한 `WEB-INF/lib` 에는 없어서 실제 위치는 확인하지 못했습니다.
- [서버에 넣기](/server-java/mail#서버에-넣기) : 원본 설정에는 템플릿 캐시를 켜는 키가 없어서 바로 반영되는 것으로 보입니다.

### 독립 실행 이관 프로그램 (1)

- [실행 bat](/server-java/migration#실행-bat) : 바깥의 `abort` 가 이미 만든 항목까지 되돌리는지, 항목 하나의 `abortTransaction` 이 바깥 트랜잭션까지 끝내는지는 `ContextUtil` 의 중첩 처리에 달려 있습니다

### 커스텀 REST 서비스 (6)

- [Modeler](/server-java/rest-service#modeler) : `@ApplicationPath` 어노테이션을 서버가 찾아서 등록하는 것으로 보입니다.
- [로그인 사용자의 Context](/server-java/rest-service#로그인-사용자의-context) : 뜻은 확인하지 못했습니다.
- [로그인 사용자의 Context](/server-java/rest-service#로그인-사용자의-context) : OOTB 서비스와 같은 틀을 쓰므로 필요한 것으로 보입니다.
- [응답 형식](/server-java/rest-service#응답-형식) : Context 를 얻지 못한 경우(로그인 만료)도 같은 형태로 오는 것으로 보입니다.
- [외부 시스템이 부르는 주소](/server-java/rest-service#외부-시스템이-부르는-주소) : 외부 시스템이 어떤 방식으로 CAS 인증을 통과해 부르는지는 확인하지 못했습니다.
- [위젯에서 부르기](/server-java/rest-service#위젯에서-부르기) : 원본 webapps 폴더에는 이 서비스를 부르는 위젯 소스가 없어서 위 호출은 OOTB 서비스를 부르는 방식([서버 호출](/uwa/request))을 그대로 적용한 것입니다.

### 스케줄러 (4)

- [Job](/server-java/scheduler#job) : 몇 분마다 도는 Job 이므로 `finally` 에서 닫는 편이 안전한 것으로 보입니다.
- [Job](/server-java/scheduler#job) : 원본에는 붙어 있지 않습니다.
- [서버에 넣기](/server-java/scheduler#서버에-넣기) : 분석한 `web.xml` 에는 이 등록이 없어서 위 형태는 서블릿 표준에 따른 추정입니다.
- [서버에 넣기](/server-java/scheduler#서버에-넣기) : 원본에는 이에 대한 처리가 보이지 않습니다.

## 서버 반영 (8)

### 서버 반영 절차 (8)

- [한눈에 보기](/deploy/#한눈에-보기) : JPO : 필요 없는 것으로 보입니다
- [MQL (스키마, UI 정의)](/deploy/#mql-스키마-ui-정의) : `-del` 은 되돌릴 때 쓰는 삭제 묶음으로 보입니다.
- [JPO](/deploy/#jpo) : 컴파일 결과 메시지를 꼭 확인합니다.
- [캐시 하나만 비우기 (JPO)](/deploy/#캐시-하나만-비우기-jpo) : `emxUtil` `loadFrameworkProperty` : 다시 읽기를 일으키는 용도로 보임
- [문자열 리소스까지 비우기](/deploy/#문자열-리소스까지-비우기) : JDK 버전이 바뀌면 필드 이름이나 접근 제한 때문에 실패할 수 있는 것으로 보입니다.
- [커스텀 Java (src/)](/deploy/#커스텀-java-src) : 서블릿이나 필터를 직접 추가하면 제품 업데이트 때 다시 만들어지면서 사라질 수 있으므로 추가한 블록을 따로 보관해 둡니다.
- [커스텀 리소스 (resources/custom/)](/deploy/#커스텀-리소스-resources-custom) : 메일 템플릿 (`.vm`) : 엔진 캐시 설정에 따름
- [반영 순서](/deploy/#반영-순서) : 이 순서는 참조 관계에서 정리한 것이고 원본에 반영 절차서가 있는 것은 아닙니다.

## AMD 로딩 (5)

### 들어 있는 외부 라이브러리 (1)

- [React](/amd/libraries#react) : 한 창에서 둘을 같이 부르면 먼저 읽힌 React 가 쓰이는 것으로 보입니다

### 공통 유틸 (DS/Utilities, Logger ...) (3)

- [로그 수준](/amd/utilities#로그-수준) : sessionStorage 는 위젯 프레임의 출처(origin) 것이어야 하므로 3DDashboard 에서는 개발자 도구 콘솔의 대상 프레임을 위젯으로 바꾸고 넣는 것으로 보입니다
- [PointerEvents](/amd/utilities#pointerevents) : 브라우저가 펜 입력을 mouse 이벤트로도 보내므로 마우스와 같은 이벤트로 오는 것으로 보입니다
- [2026 변경](/amd/utilities#_2026-변경) : `KeyboardUtils` : 키 이름에 맞는 사용자 영역(PUA) 유니코드 글자를 돌려줌 (단축키 표시 글꼴용으로 보임

### WebappsUtils (1)

- [로드될 때 하는 일](/amd/webapps-utils#로드될-때-하는-일) : 3DDashboard 위젯 프레임에서는 AmdLoader 를 프레임이 먼저 읽으므로 webapps 주소도 프레임이 정하는 것으로 보입니다.

## 위젯과 플랫폼 (70)

### 3D / 2D 미리 보기 (3DPlay) (6)

- [타입별로 열리는 화면](/widget/3dplay#타입별로-열리는-화면) : 아래 두 행은 연결 모듈 이름과 코드 흐름으로 본 동작입니다
- [options](/widget/3dplay#options) : `loading` : 스플래시를 둔 채 화면을 미리 만듦
- [3DPlay 앱으로 열기 (TransientWidget)](/widget/3dplay#_3dplay-앱으로-열기-transientwidget) : 3DPlay 쪽에서 이 두 값을 어떻게 쓰는지는 확인하지 않았습니다
- [3DDashboard 밖에서](/widget/3dplay#_3ddashboard-밖에서) : `Player3DPlayWeb` : 3DSpace 데이터를 passport 인증으로 읽는 부분까지 동작하는지는 확인하지 않음
- [3DDashboard 밖에서](/widget/3dplay#_3ddashboard-밖에서) : 3DPlaySyndication.html : 대시보드 밖에서 그려지는지는 위와 같음
- [2026 에서 달라진 것](/widget/3dplay#_2026-에서-달라진-것) : 2026 의 두 앱 정의 중 대시보드가 실제로 어느 쪽을 쓰는지는 확인하지 않았습니다

### Compass 에 선택 객체 알리기 (i3DXCompassPubSub) (4)

- [Compass 가 객체로 하는 일](/widget/compass-pubsub#compass-가-객체로-하는-일) : 3DDashboard 위젯 앱 : 열린 앱은 위젯 값 `X3DContentId` 로 받는 것으로 보입니다
- [앱 실행 (launchApp)](/widget/compass-pubsub#앱-실행-launchapp) : `silent` : 안내 없이 처리하는 것으로 보입니다
- [네이티브 앱에 선택 넘기기 (setTypes)](/widget/compass-pubsub#네이티브-앱에-선택-넘기기-settypes) : 키 전체의 뜻은 webapps 에 없습니다
- [OpenWith 와의 관계](/widget/compass-pubsub#openwith-와의-관계) : 호환 앱 항목을 누름 : callback 은 응답에 `error` 가 있으면 Compass 를 열고 안내하는데, Compass 응답은 `error` 가 아니라 `response` 키라서 이 안내는 나오지 않는 것으로 보입니다

### Compass 서비스 (i3DXCompassPlatformServices) (1)

- [OpenWith](/widget/compass-services#openwith) : 열리는 앱은 이 `content` 를 위젯 값 `X3DContentId` (JSON 문자열)로 받는 것으로 보입니다

### 3DDashboard 에 위젯 올리기 (12)

- [배포 위치와 주소](/widget/dashboard-register#배포-위치와-주소) : 반영 : 정적 파일이라 서버를 다시 시작하지 않아도 되는 것으로 보입니다
- [배포 위치와 주소](/widget/dashboard-register#배포-위치와-주소) : 서버가 여러 대이면 모든 서버의 같은 위치에 넣어야 하는 것으로 보입니다.
- [Run Your App 으로 열기](/widget/dashboard-register#run-your-app-으로-열기) : Run Your App 이 앱 목록에 보이는지는 부여된 역할에 따라 다른 것으로 보입니다.
- [동작](/widget/dashboard-register#동작) : 바뀐 뒤에는 새 위젯의 설정 항목(`<widget:preferences>`)이 적용되고, 탭을 다시 열어도 바뀐 위젯으로 남는 것으로 보입니다.
- [Additional App 으로 등록](/widget/dashboard-register#additional-app-으로-등록) : 등록 버튼이 보이려면 플랫폼 관리자 권한이 있어야 하는 것으로 보입니다.
- [입력 항목](/widget/dashboard-register#입력-항목) : 위젯은 `Widget` 을 고르는 것으로 보입니다.
- [입력 항목](/widget/dashboard-register#입력-항목) : 위젯 설정 초기값을 담은 파일 주소인 것으로 보입니다.
- [입력 항목](/widget/dashboard-register#입력-항목) : Object Type Compatibility 는 그 type 의 객체에서 "다른 앱으로 열기" 를 했을 때 이 앱이 후보로 나오게 하는 값으로 보입니다.
- [저장 요청](/widget/dashboard-register#저장-요청) : Platform Management 의 다른 요청이 Compass(My Apps) 주소 뒤에 `/resources/AppsMngt/` 를 붙여 쓰므로 전체 주소는 아래와 같은 것으로 보입니다.
- [저장 요청](/widget/dashboard-register#저장-요청) : 수정은 `id` 를 넣은 같은 본문을 보내는 것으로 보입니다.
- [Internal 저장](/widget/dashboard-register#internal-저장) : 3DSpace `webapps/` 의 AMD 모듈을 상대 경로로 부르는 위젯은 주소가 달라져 모듈을 찾지 못하므로 External 로 등록하는 편이 안전한 것으로 보입니다.
- [등록한 뒤](/widget/dashboard-register#등록한-뒤) : 구성원은 Compass 에서 Short Name 으로 앱을 찾아 대시보드 탭에 올리는 것으로 보입니다.

### 언어와 사용자 환경설정 (I18n, MePreferences) (4)

- [지금 언어 얻기](/widget/i18n-preferences#지금-언어-얻기) : 3DDashboard 가 위젯 프레임에 Me 메뉴의 언어를 넣어 주는지는 webapps 원본에 없는 대시보드 쪽 일이라 확인하지 못했습니다
- [OOTB 가 읽는 저장소와 키](/widget/i18n-preferences#ootb-가-읽는-저장소와-키) : `LengthDisplay` 는 화면 표시용 자릿수로 보이나 `...CalcDisplay` 와의 차이는 원본에서 확인하지 못했습니다
- [값이 바뀔 때](/widget/i18n-preferences#값이-바뀔-때) : 3DDashboard 또는 서버 알림으로 보이며, 다른 탭에서 바꾼 경우에도 오는지는 확인하지 못했습니다
- [2026 변경](/widget/i18n-preferences#_2026-변경) : `getAppUserPreferences` 가 `openInNewTab` 말고 무엇을 돌려주는지는 확인하지 못했습니다

### 위젯 (2)

- [실행 환경](/widget/#실행-환경) : 3DDashboard : 대시보드의 위젯 프레임 (iframe, 주소에 `/api/widget/frame` 이 들어간 것으로 보임
- [실행 환경](/widget/#실행-환경) : 3DDashboard 는 위젯 HTML 을 읽어 제목, 메타, 설정 항목, 본문, 스크립트를 뽑아 다시 실행하는 것으로 보입니다

### PlatformAPI (1)

- [publish / subscribe](/widget/platform-api#publish-subscribe) : `targets` : 데스크톱 앱 안 위젯(Web-in-Win)용으로 보입니다

### 위젯 설정 (preferences) (2)

- [getValue 가 값을 찾는 순서](/widget/preferences#getvalue-가-값을-찾는-순서) : 대시보드에서는 프레임이 값을 대시보드로 보내 위젯마다 저장하는 것으로 보입니다.
- [설정 창 흐름](/widget/preferences#설정-창-흐름) : 2 : 대시보드가 `getPreferences()` 결과로 그리는 것으로 보임

### 3DSearch 에서 객체 골라 오기 (14)

- [socket_id 와 widget_id](/widget/search#socket-id-와-widget-id) : `widget_id` 에 실제 `widget.id` 를 넣고 해제하지 않으면, 그 위젯을 최대화했을 때 상단 검색창이 이 등록 정보로 "앱 안에서 찾기" 를 하는 것으로 보입니다
- [옵션](/widget/search#옵션) : `default_with_precond` : 아니면 검색어 없이 검색창에 포커스만 주는 것으로 보입니다
- [옵션](/widget/search#옵션) : `search_delegation` : `'3ddashboard'` 면 "이 탭에서 찾기" 쪽으로 가는 것으로 보입니다
- [옵션](/widget/search#옵션) : `closeTransient` : `false` 면 OK 뒤 창을 닫지 않는 것으로 보입니다
- [옵션](/widget/search#옵션) : 검색 조건도 저장된 값이 쓰여서, LifecycleWidget 처럼 등록은 빈 값으로 하고 `InContextSearch` 에만 조건을 주면 첫 검색에만 조건이 걸리는 것으로 보입니다
- [precond](/widget/search#precond) : `flattenedtaxonomies` 는 타입 계층을 펼친 값이라 하위 타입도 걸리는 것으로 보입니다
- [precond](/widget/search#precond) : OOTB 에서 쓰는 이름을 보고 추정한 규칙입니다
- [동작 방식](/widget/search#동작-방식) : 3DSpace 기본 화면 : 소켓은 바로 위 창에만 붙으므로 그 창이 상단 바를 가진 창일 때만 닿는 것으로 보입니다
- [동작 방식](/widget/search#동작-방식) : 대시보드와 origin 이 다른 iframe : InterCom 이 `postMessage` 대상 origin 을 자기 주소로 정해서 전달되지 않는 것으로 보입니다
- [주소](/widget/search#주소) : Compass 의 3DSearch 주소가 이미 `/federated` 로 끝나는 것으로 보입니다
- [요청 본문](/widget/search#요청-본문) : `label` : 기록용으로 보입니다
- [요청 본문](/widget/search#요청-본문) : `with_indexing_date`, `with_synthesis`, `with_nls` : 인덱스 날짜, 태그 집계(`facets`), 번역된 이름을 같이 받는 것으로 보입니다
- [요청 본문](/widget/search#요청-본문) : `login` 을 빼면 사용자 기본 SecurityContext 를 쓰는 것으로 보입니다
- [응답](/widget/search#응답) : `resourceid` 는 `select_predicate` 에 넣지 않아도 오는 것으로 보입니다

### 3DSpace 주소와 SecurityContext (2)

- [플랫폼 id](/widget/space-url#플랫폼-id) : 온프레미스 환경의 플랫폼 id 는 `OnPremise` 로 보입니다.
- [목록과 기본값 받기](/widget/space-url#목록과-기본값-받기) : 3DSpace 가 여러 플랫폼을 서비스하는 환경에서 필요한 것으로 보입니다.

### 6W 태그 연동 (TagNavigatorProxy) (7)

- [옵션](/widget/tagger#옵션) : `widgetId` : 태그 창이 이 값으로 위젯이 있는 context(탭으로 보임
- [옵션](/widget/tagger#옵션) : `pod` : 사용자에게 보이는 차이는 확인하지 않았습니다
- [행 id (주제)](/widget/tagger#행-id-주제) : 사용자 태그까지 쓰려면 OOTB 형식을 따르는 것이 안전합니다
- [메서드](/widget/tagger#메서드) : `focusOnSubjects(ids, persistTags, dataSources, options)` / `unfocus()` : 사용자가 그 행에 태그를 붙일 때 쓰는 것으로 보입니다
- [동작 방식](/widget/tagger#동작-방식) : context 가 대시보드 탭이라는 것은 이 함수 이름으로 본 추정입니다
- [숨길 때, 닫을 때](/widget/tagger#숨길-때-닫을-때) : 대시보드 탭을 바꿀 때 : 태그 창이 context 마다 따로 있는 것으로 보입니다
- [2026 변경](/widget/tagger#_2026-변경) : `configurePredicates` <Badge type="warning" text="2026" /> : 처음 보일 모양을 정하는 것으로 보입니다 (`'tag'`, `'people'`, `'freeInput'` 값이 보임)

### 대시보드 상단 바 (TopBarProxy) (5)

- [메서드](/widget/top-bar#메서드) : `addOnSubMenuDisplayedEvent({ 칸 id: fn })` : 그 칸의 메뉴가 열릴 때 부를 함수로 보입니다
- [동작 방식](/widget/top-bar#동작-방식) : 지금 보이는 위젯의 채널(`widget.id`)을 활성으로 하는 것으로 보입니다
- [주의](/widget/top-bar#주의) : 상단 바에는 채널의 proxy 를 한꺼번에 지우는 `_removeProvider(채널 id)` 도 있지만 webapps 안에서 부르는 곳이 없어, 대시보드가 위젯을 지울 때 대신 정리해 주는지는 확인하지 않았습니다
- [주의](/widget/top-bar#주의) : 같은 위젯에서 proxy 를 또 만들면 상단 바 쪽 등록이 초기화되거나 항목이 겹칠 수 있습니다
- [2026 변경](/widget/top-bar#_2026-변경) : `enovTasks` 칸 <Badge type="warning" text="2026" /> : 위젯 항목을 넣으면 보이는지는 확인하지 않았습니다

### 다른 앱을 창으로 열기 (TransientWidget) (4)

- [열기](/widget/transient-widget#열기) : <code>mode</code> : <code>'panel'</code> 은 크기를 준 창, <code>'transient'</code> 는 기본 미리보기 창으로 보입니다
- [창 안에서 또 열지 않기](/widget/transient-widget#창-안에서-또-열지-않기) : 등록하지 않고 Run Your App 으로 연 위젯에서 값이 있는지는 확인하지 않았습니다
- [창으로 열린 쪽에서 값 읽기](/widget/transient-widget#창으로-열린-쪽에서-값-읽기) : 설정에 정의하지 않은 키도 `getValue` 로 읽히는지는 확인하지 않았습니다
- [Dialog 와 고르는 기준](/widget/transient-widget#dialog-와-고르는-기준) : 내 위젯을 다른 화면에서 창으로 띄우기 : TransientWidget (내 위젯이 3DDashboard 에 앱으로 등록되어 있어야 함

### 실시간 통신 (WebSocket) (4)

- [인증](/widget/websocket#인증) : 4. 서버 : 3DPassport 로 토큰을 확인하는 것으로 보입니다
- [인증](/widget/websocket#인증) : `service=` 뒤의 이름은 3DPassport 에 등록된 서비스여야 하는 것으로 보입니다
- [서버와 네트워크](/widget/websocket#서버와-네트워크) : Origin : 3DDashboard 위젯 iframe 에서 연결할 때 `Origin` 이 어떤 주소가 되는지는 확인하지 않았습니다
- [서버와 네트워크](/widget/websocket#서버와-네트워크) : 콘텐츠 보안 정책 (CSP) : webapps 소스로는 확인할 수 없습니다

### widget 객체 (2)

- [이벤트](/widget/widget-api#이벤트) : `onDestroy` : 앱 코드나 대시보드가 보내는 것으로 보입니다
- [endEdit](/widget/widget-api#endedit) : 3DDashboard 의 설정 창은 대시보드가 그리는 것으로 보입니다.

## 화면 컨트롤 (25)

### 레이아웃 컨트롤 API (1)

- [Tab](/controls/api/layout#tab) : <code>responsiveFlag</code> <Badge type="warning" text="2026" /> : 폭이 모자라면 탭 글자를 숨기고 아이콘만 남기는 것으로 보입니다

### Windows API (1)

- [DockingElement.COLLAPSER_STYLE](/controls/api/windows#dockingelement-collapser-style) : <code>MOVABLE</code> : 로컬 실행에서는 영역 밖(x = -23)에 숨은 채 나타나지 않았음

### 목록, 트리, 타일 뷰 (1)

- [펼치기, 찾기](/controls/collection-views#펼치기-찾기) : `node.expandAll()` 은 이름과 달리 두 단계까지만 펼치는 것으로 보입니다

### 확장 컨트롤 (ControlsEx) (1)

- [툴바 버튼과 접기](/controls/controls-ex#툴바-버튼과-접기) : `titleIcon` 은 크기를 16px 로 덧붙여 `Dom.generateIcon` 으로 그립니다. 앱(ENOProjectMgmtCommonComponents)은 아이콘 주소 문자열을 그대로 넣지만, 소스가 이 값에 `Object.assign` 으로 크기 옵션을 덧붙이므로 `{ iconPath: '주소' }` 객체로 주는 편이 안전한 것으로 보입니다

### 분할 레이아웃 (DockingElement) (2)

- [한쪽 영역을 탭으로](/controls/docking-element#한쪽-영역을-탭으로) : 이 방식은 샘플로 실행하지 않았습니다
- [접기 막대 모양](/controls/docking-element#접기-막대-모양) : Skeleton 의 CSS 나 다른 조건이 필요한 것으로 보입니다

### ENOVIA 공용 화면 틀 (ENOX) (6)

- [옵션](/controls/enox-components#옵션) : `pinOptions` / `pinCallback` : `DS/W3DDComponents/Views/PinView` 옵션(`widgetAppId`, `widgetData` 등)으로 대시보드에 위젯을 고정하는 것으로 보입니다
- [옵션](/controls/enox-components#옵션) : `appNamePosition` : 1 이면 줄이지 않음
- [LinkManager API](/controls/enox-components#linkmanager-api) : 3DDashboard 밖에서는 실행하지 않았습니다
- [LinkManager API](/controls/enox-components#linkmanager-api) : PAD 앱이 아니면 연결 뒤 동기화 단계가 끝나지 않는 것으로 보입니다
- [WidgetLink 직접 쓰기](/controls/enox-components#widgetlink-직접-쓰기) : 커스텀 위젯이 대시보드에서 연결 대상으로 잡히려면 연결 능력(`x3dLinkability`)이 서로 맞아야 하는데, 이 조건은 대시보드 쪽(`DS/Dashboard/WidgetLinkManager`, webapps 에 없음)에 있어 확인하지 못했습니다
- [Skeleton](/controls/enox-components#skeleton) : 서버 목록(Collection 의 `url`, `fetch`)이 있어야 화면이 채워집니다

### 화면 컨트롤 개요 (1)

- [무엇을 쓸까](/controls/#무엇을-쓸까) : UIKIT 은 UWA 컨트롤(`UWA/Controls/Abstract`) 위에 만든 예전 계열로 보입니다.

### 입력 컨트롤 (숫자, 칩, 검색, 파일) (1)

- [직접 바꾸기와 보여 주기 (customValidator, customFormatter)](/controls/input-controls#직접-바꾸기와-보여-주기-customvalidator-customformatter) : 2026 은 화면 글자를 `NumberUtils.formatNumberToString` 으로 만들어 지역 형식이 늘 적용되는 것으로 보입니다

### 메뉴 (DS/Menu) (1)

- [키보드](/controls/menu#키보드) : 2025 에서 키보드 사용을 고려하면 메뉴를 열기 전에 버튼의 포커스를 빼 둡니다 (`document.activeElement.blur()`)

### 속성 패널 (EditPropWidget) (10)

- [보이는 모양 (typeOfDisplay)](/controls/properties-panel#보이는-모양-typeofdisplay) : `ONLY_IDENTITY_CARD` : 이름과 달리 탭 내용을 숨기는 코드는 찾지 못했습니다
- [선택을 따라갈지 (selectionType)](/controls/properties-panel#선택을-따라갈지-selectiontype) : `RESTRICTED_SELECTION` : 실제로 어떤 메시지가 통과하는지는 확인하지 않았습니다
- [객체 넣기 (initDatas)](/controls/properties-panel#객체-넣기-initdatas) : 직접 만든 탭을 넣었으면 샘플처럼 `initDatas(models, EditPropConstants.FACET_PROPERTIES)` 로 처음 탭을 줍니다
- [직접 만든 탭](/controls/properties-panel#직접-만든-탭) : 이 샘플 탭은 서버에서 실행해 보지 않았습니다
- [OOTB 정보 창으로 열기](/controls/properties-panel#ootb-정보-창으로-열기) : 이 중 무엇이 꼭 있어야 하는지는 확인하지 않았습니다
- [OOTB 정보 창으로 열기](/controls/properties-panel#ootb-정보-창으로-열기) : 브라우저로 `<3DSpace>/webapps/EditPropWidget/EditPropWidget.html?selected=<physicalid>` 를 열어도 되는지는 확인하지 않았습니다
- [팝업과 도킹 창](/controls/properties-panel#팝업과-도킹-창) : 이 두 모양은 실행해 보지 않았습니다
- [고르는 기준](/controls/properties-panel#고르는-기준) : 저장 뒤 내 화면 갱신 : 다른 위젯이므로 PlatformAPI `DS/PADUtils/PADCommandProxy/refresh` 구독
- [3DDashboard 밖에서](/controls/properties-panel#_3ddashboard-밖에서) : 단독 실행에서는 Compass 콜백이 오지 않을 수 있어([Compass 서비스](/widget/compass-services)), 그러면 탭과 속성이 끝내 나오지 않을 것으로 보입니다
- [주의](/controls/properties-panel#주의) : 없는 모듈은 그 탭만 비게 됩니다

## 이벤트, 선택, 끌어 놓기 (4)

### 끌어 놓기 (DataDragAndDrop, 3DXContent) (1)

- [items[] 항목](/events/drag-and-drop#items-항목) : 3DDashboard 셸 같은 webapps 밖에서 검사하는지는 확인하지 못했지만, 실제로는 필수 키만 지키면 통하는 것으로 보입니다.

### 이벤트, 선택, 끌어 놓기 개요 (1)

- [어떤 것을 쓰나](/events/#어떤-것을-쓰나) : 대시보드의 위젯은 보통 각자 iframe 에서 돌기 때문에, 위젯 A 에서 `Events.publish` 해도 위젯 B 의 `Events.subscribe` 는 받지 못하는 것으로 보입니다.

### 선택 (CSOManager, HSOManager, PSOManager) (2)

- [선택 (CSOManager, HSOManager, PSOManager)](/events/selection) : `DS/Selection/HSOManager` : 강조(highlight) 목록으로 보입니다
- [선택 (CSOManager, HSOManager, PSOManager)](/events/selection) : `DS/Selection/PSOManager` : 미리 선택(마우스 올림) 목록으로 보입니다

## 3DSpace REST API (29)

### 타입, 속성 정보 (dictionary) (3)

- [하위 타입 (getTypeInfo)](/rest-api/dictionary#하위-타입-gettypeinfo) : 어떤 타입이 빈 객체로 오는지는 확인하지 못했습니다
- [dsfl/metaTypes](/rest-api/dictionary#dsfl-metatypes) : 보낸 타입 아래의 하위 타입 목록으로 보입니다
- [주의](/rest-api/dictionary#주의) : 서버가 두 모양을 다 받는 것으로 보입니다

### 객체 정보, 사람과 객체 찾기 (e6w) (7)

- [버전과 주소](/rest-api/e6w#버전과-주소) : v3 는 `dataelements` 로 감싸지 않은 모양으로 보입니다 (FolderUpload, RDFFoundation 이 바로 읽음)
- [여러 객체 예](/rest-api/e6w#여러-객체-예) : 미리 보기가 없는 객체는 타입 기본 그림 주소가 오는 것으로 보입니다
- [객체 찾기 (ObjectSearch)](/rest-api/e6w#객체-찾기-objectsearch) : 이름 찾기도 부분 일치 결과가 섞일 수 있는 것으로 보입니다
- [찾기 조건](/rest-api/e6w#찾기-조건) : 3DSearch 와 같은 문법이라 e6w 찾기도 인덱스를 쓰는 것으로 보입니다
- [설정 값 읽기 (ExpresssionSearch)](/rest-api/e6w#설정-값-읽기-expresssionsearch) : `CHG_CHANGE_MATURITY`, `ISU_AUTO_DATES` 는 이 설정 정의 파일들에 없어 어디서 만들어지는지는 확인하지 못했습니다
- [결과 수](/rest-api/e6w#결과-수) : 이때 서버의 기본 개수는 확인하지 못했습니다
- [주의](/rest-api/e6w#주의) : `Content-Type` 을 `application/json` 으로 보내면 `$ids` 가 읽히지 않는 것으로 보입니다

### 3DSpace REST API 공통 규칙 (2)

- [URL 구성](/rest-api/#url-구성) : `tenant=` : 온프레미스에서는 생략해도 되는 것으로 보입니다
- [쿼리 파라미터](/rest-api/#쿼리-파라미터) : `$terse` : 서버가 어떤 객체를 줄여 보내는지는 확인하지 못했습니다

### 성숙도 변경, 개정 (lifecycle) (10)

- [갈 수 있는 state](/rest-api/lifecycle#갈-수-있는-state) : state 이름과 색만 필요하면 `POST /resources/lifecycle/maturity/getStatesAttributes` 본문 `{ policies: ['<policy 이름>'] }` 를 부르고 `policies[].policyName`, `policies[].states[]` (`stateSysName`, `stateUserName`, `activeColor`, `inactiveColor`) 를 읽습니다 (IPClassifyUXUtil, ENOXVersionExplorerController, ENOChgServices). ENONextGenFilterUX 는 `{ objectids: [id] }` 로 보내고 `policies` 를 객체 하나로 읽습니다
- [dslc (CAA) 성숙도 API](/rest-api/lifecycle#dslc-caa-성숙도-api) : 서버는 현재 state 와 policy 그래프로 promote 인지 demote 인지와 `tostate`, `fromstate`, `signature` 를 정한 뒤 lifecycle 과 같은 내부 함수(`maturityChange_internal`)를 부르는 것으로 보입니다
- [dslc (CAA) 성숙도 API](/rest-api/lifecycle#dslc-caa-성숙도-api) : `nextStates` 항목이 문자열인지 객체인지는 확인하지 못했습니다
- [오류 코드](/rest-api/lifecycle#오류-코드) : 코드 앞 세 자리가 HTTP 상태와 같은 것으로 보입니다
- [소유자 넘기기](/rest-api/lifecycle#소유자-넘기기) : 샘플의 이 버튼은 서버에서 실행해 보지 않았습니다
- [끝났을 때 알림](/rest-api/lifecycle#끝났을-때-알림) : 다른 OOTB 위젯이 새로 고치게 하려면 같은 모양으로 `Lifecycle.Modification` 을 보내면 될 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : 서버 클래스(`LifecycleServices_ChangeMaturity_PLMReference_default`, `_BusinessObject`)의 문자열로 보면 한 트랜잭션 안에서 아래 검사를 하고, 하나라도 실패하면 abort 하는 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : 서버 클래스에 context 의 client task(notice)를 읽어 메시지에 붙이는 문자열(`getClientTasks`, `UXMessage`, `#FSMP#`)이 있어서 `report[].error` 에 들어오는 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : dslc `changeState` 는 같은 실패를 `errorReport` (`LCERROR500002`, `Maturity Failed :` 뒤에 원인)로 돌려주는 것으로 보입니다
- [서버에서 일어나는 일 (트리거)](/rest-api/lifecycle#서버에서-일어나는-일-트리거) : 트리거 실패 때 실제로 어떤 문자열이 오는지는 서버에서 확인하지 않았습니다

### 관계 탐색 (enorelnav) (6)

- [getEcosystem 요청](/rest-api/navigate#getecosystem-요청) : `restrictedMode` : 뜻은 확인하지 못함
- [getEcosystem 요청](/rest-api/navigate#getecosystem-요청) : `trueREST` : 뜻은 확인하지 못함
- [getEcosystem 요청](/rest-api/navigate#getecosystem-요청) : `redirectQueryToSGI` : 인덱스 쪽으로 질의를 돌리는 옵션으로 보입니다
- [관계 패턴](/rest-api/navigate#관계-패턴) : 타입에 맞는 패턴을 서버가 고르는 것으로 보입니다
- [주의](/rest-api/navigate#주의) : 같은 `widgetId` 를 다른 화면이나 다른 용도에 쓰면 맡긴 설정이 섞일 수 있습니다
- [주의](/rest-api/navigate#주의) : 쓸 수 있는 패턴은 역할, 앱 설정에 따라 다른 것으로 보입니다 (`getProfiles` 가 `roles` 를 받음)

### 보안 컨텍스트 (SecurityContext) (1)

- [헤더에 넣기](/rest-api/security-context#헤더에-넣기) : 두 방식이 모두 동작하는 것으로 보입니다.

## DataGridView (2)

### 사용자 뷰와 화면 상태 저장 (1)

- [저장 위치](/datagridview/custom-views#저장-위치) : 위젯 설정에 저장한 값은 대시보드가 위젯마다 보관하므로 다른 브라우저에서 열어도 유지되는 것으로 보입니다.

### 서버 사이드 데이터 (1)

- [정렬, 필터, 찾기는 어떻게 되나](/datagridview/server-side#정렬-필터-찾기는-어떻게-되나) : 그 밖에 그룹 행의 키(제목, 합계 등)를 어떤 모양으로 넣어야 하는지는 호출 예가 없어 확인하지 못했습니다.
