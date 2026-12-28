---
outline: 2
---

# 하고 싶은 일로 찾기 <Badge type="info" text="원본 분석" />

자주 하는 일마다 바로 쓸 수 있는 문장을 모았습니다. 문장을 복사해 이름과 id 만 자기 환경의 값으로 바꿉니다. 한 코드 상자에 여러 문장이 있으면 필요한 문장만 씁니다. 이 페이지 안에서는 `Ctrl+F`, 문서 전체에서는 위쪽 검색으로 찾습니다. 여러 문장을 차례로 실행해 원인을 찾는 일은 [상황별 쿼리](/schema/api/cases) 에 있습니다.

- `1234.5678.9012.3456` 자리에는 객체 id, `5678.1234.9012.3456` 자리에는 연결 id 를 넣습니다. 모르면 [이름으로 찾기](#이름으로-찾기-id-알아내기) 부터 합니다.
- `dump |` 를 붙인 결과는 한 건이 한 행이고 값은 `|` 로 나뉩니다. `temp query` 는 앞에 세 열, `expand` 는 앞에 여섯 열이 자동으로 붙습니다 ([앞에 자동으로 붙는 열](/schema/api/output#앞에-자동으로-붙는-열)).
- 데이터를 바꾸는 문장은 [바꿔 보고 되돌리기](#바꿔-보고-되돌리기) 로 먼저 해 봅니다.

## 접속과 권한

### 지금 접속한 계정 확인하기

```text
print context;
```

결과가 `context vault ADMINISTRATION person userA` 면 `userA` 로 접속해 있습니다. 이름만 필요하면 `print context select user dump;` 입니다. → [print context](/schema/api/context#print-context)

### 지금 역할, 조직, 협업 공간

```text
print context select user role.role role.org role.project dump |;
```

`userA|VPLMProjectLeader|MyCompany|MyProject` 처럼 나옵니다.

### 다른 계정으로 접속

```text
set context user 'userA' password '********';
set context user 'userA' password '********' role 'ctx::VPLMProjectLeader.MyCompany.MyProject';
```

둘째는 역할까지 정합니다. → [set context](/schema/api/context#set-context)

### 다른 사용자로 임시 전환하기

```text
push context user 'userB';
print bus 1234.5678.9012.3456 select current.access dump;
pop context;
```

`userB` 가 이 객체에 가진 권한을 봅니다. 다 보면 반드시 `pop context` 로 원래 사용자로 돌아옵니다. 빠뜨리면 계속 `userB` 로 실행됩니다. → [push context](/schema/api/context#push-context)

### 이 사람이 가진 역할

```text
print person 'userA' select assignment dump |;
print person 'userA' select isassigned[VPLMProjectLeader] dump;
```

첫째는 모두, 둘째는 그 역할이 있는지(`TRUE` / `FALSE`)만 봅니다. → [print person](/schema/api/person#print-person)

### 이 역할을 가진 사람

```text
print role 'VPLMProjectLeader' select person dump |;
```

→ [role](/schema/api/person#role)

### 역할 할당, 회수

```text
mod person 'userA' assign role 'XXMyEngineer';
mod person 'userA' remove assign role 'XXMyEngineer';
```

이미 로그인한 화면에는 다시 로그인한 뒤에 보일 수 있습니다. → [modify person](/schema/api/person#modify-person)

### 이 객체를 고칠 권한이 있는지 확인하기

```text
print bus 1234.5678.9012.3456 select current.access[modify] current.access dump |;
```

첫 번째 열이 `TRUE` 면 고칠 수 있습니다. 두 번째 열은 가진 권한이고, 모든 권한이 있으면 `all` 입니다. → [내 권한 보기](/schema/api/access#내-권한-보기)

### 잠그거나 예약한 사람 확인하고 해제하기

```text
print bus 1234.5678.9012.3456 select locked locker reserved reservedby dump |;
```

잠금(lock) 이면 아래 첫째 문장으로 풀고, 예약(reserve) 이면 둘째 문장으로 해제합니다.

```text
unlock bus 1234.5678.9012.3456;
mod bus 1234.5678.9012.3456 unreserve;
```

→ [잠금](/schema/api/access#잠금), [예약](/schema/api/access#예약)

## 찾기

### 이름으로 찾기 (id 알아내기)

```text
temp query bus 'MyPart' 'MP-0000001' * select id current dump |;
temp query bus * 'MP-0000001' * select id current dump |;
```

`MyPart|MP-0000001|1|1234.5678.9012.3456|Release` 의 네 번째 열이 id 입니다. 타입을 모르면 둘째처럼 `*` 를 씁니다. → [temp query bus](/schema/api/query#temp-query-bus)

### 이름 일부로 찾기

```text
temp query bus 'MyPart' 'MP-00*' * select id dump |;
temp query bus 'MyPart' * * where "name ~~ '*bracket*'" select id dump |;
```

앞부분을 알면 첫째가 빠릅니다. 둘째는 대소문자를 가리지 않습니다.

### 상태로 찾기, 최신 리비전만

```text
temp query bus 'MyPart' * * where "current == 'Release' && revision == last" select id owner dump |;
```

### 속성 값으로 찾기

```text
temp query bus 'MyPart' * * where "attribute[MyColor] == 'RED'" select id dump |;
temp query bus 'MyPart' * * where "attribute[MyColor] ~~ '*RED*'" select id attribute[MyColor] dump |;
temp query bus 'MyPart' * * where "attribute[MyColor] == ''" select id dump |;
```

차례로 값이 `RED` 인 것, `RED` 가 들어 있는 것, 값이 비어 있는 것입니다. → [자주 쓰는 조건](/schema/api/where#자주-쓰는-조건)

### 소유자로 찾기

```text
temp query bus 'MyPart' * * where "owner == 'userA'" select id current dump |;
temp query bus 'MyPart' * * where "owner == context.user" select id current dump |;
```

둘째는 지금 접속한 사용자가 소유한 것입니다.

### 날짜로 찾기

```text
temp query bus 'MyPart' * * where "originated >= '12/01/2026' && originated < '01/01/2027'" select id originated dump |;
temp query bus 'MyPart' * * where "modified >= '12/23/2026'" select id modified dump |;
```

첫째는 12월에 만든 것, 둘째는 12월 23일부터 지금까지 수정한 것입니다. 날짜는 `월/일/연도` 입니다. → [날짜](/schema/api/where#날짜)

### 최근에 수정한 10개

```text
temp query bus 'MyPart' * * limit 10 orderby -modified select modified owner dump |;
```

### 상위 부품이 없는 것

```text
temp query bus 'MyPart' * * where "to[EBOM] == FALSE" select id owner dump |;
```

`EBOM` 의 부모가 없는 객체입니다. 맨 위 조립품이거나 BOM 에 연결되지 않은 부품입니다. 자식도 없는 것만 보려면 `&& from[EBOM] == FALSE` 를 더합니다.

### 파일이 있는 것, 없는 것

```text
temp query bus 'MyDoc' * * where "format[generic].hasfile == TRUE" select id dump |;
temp query bus 'MyDoc' * * where "format[generic].hasfile == FALSE" select id dump |;
```

### 하위 타입을 빼고 찾기

```text
temp query !expand bus 'Part' * * select id dump |;
```

`!expand` 가 없으면 `Part` 의 하위 타입까지 나옵니다.

### 결과를 집합에 저장해 다시 쓰기

```text
temp query bus 'MyPart' * * where "current == 'Release'" into set 'MySet';
print set 'MySet' select id name modified dump |;
delete set 'MySet';
```

집합은 화면의 컬렉션과 같은 것이고 지워도 객체는 남습니다. → [집합과 정렬](/schema/api/set)

### 조건에 맞는 연결 찾기

```text
query connection type 'EBOM' where "attribute[Quantity] > 10" select id from.name to.name dump |;
```

→ [query connection](/schema/api/query#query-connection)

## 개수와 합계

### 전체 개수 (count)

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * *;
```

`128` 처럼 숫자만 나옵니다. 하위 타입도 셉니다. → [count TRUE](/schema/api/eval#count-true)

### 조건에 맞는 객체의 개수

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "current == 'Release'";
```

### 자식의 개수, 연결의 개수

```text
eval expr 'count TRUE' on expand bus 1234.5678.9012.3456 from rel 'EBOM';
eval expr 'count TRUE' on query connection type 'EBOM';
```

첫째는 이 객체 바로 아래, 둘째는 서버 전체의 `EBOM` 연결입니다.

### 상태별 개수

상태 하나에 문장 하나를 씁니다. 한 문장으로 하는 방법은 [자주 쓰는 문장](/schema/api/eval#자주-쓰는-문장) 에 있습니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "current == 'In Work'";
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "current == 'Release'";
```

### 가장 최근에 만든 일시

```text
eval expr 'maximum originated' on temp query bus 'MyPart' * *;
```

날짜 하나가 나옵니다. 합계(`sum`), 평균(`average`) 은 [maximum](/schema/api/eval#maximum) 을 봅니다.

## 객체 하나 보기

### 모든 정보 보기

```text
print bus 1234.5678.9012.3456;
```

속성, 상태, 리비전, 이력이 나옵니다. 연결은 [BOM 과 연결](#bom-과-연결) 의 문장으로 봅니다. → [전체 보기](/schema/api/print#전체-보기)

### 속성 값 모두 보기

```text
print bus 1234.5678.9012.3456 select attribute.value;
```

`attribute[MyColor].value = RED` 처럼 이름과 함께 나옵니다.

### id 로 타입과 이름 알아내기

```text
print bus 1234.5678.9012.3456 select type name revision current dump |;
```

### 리비전 목록과 최신 리비전

```text
print bus 1234.5678.9012.3456 select revisions dump |;
print bus 1234.5678.9012.3456 select last last.id last.current dump |;
```

→ [리비전](/schema/api/select#리비전)

### 정책과 거치는 상태

```text
print bus 1234.5678.9012.3456 select policy current state dump |;
```

`MyPartPolicy|In Work|In Work|In Approval|Release|Obsolete` 에서 첫 번째 열이 정책, 두 번째 열이 지금 상태, 나머지가 정책의 모든 상태입니다.

### 있는 객체인지 보기

```text
print bus 'MyPart' 'MP-0000001' '1' select exists dump;
```

`TRUE` 또는 `FALSE` 입니다. → [없는 객체](/schema/api/print#없는-객체)

## BOM 과 연결

### 바로 아래 자식과 수량

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' select bus id current select rel id attribute[Quantity] dump |;
```

`1|EBOM|to|MyPart|MP-0000002|1|` 뒤에 객체 id, 상태, 연결 id, 수량이 이어집니다. → [결과](/schema/api/expand#결과)

### BOM 끝까지 전개하기

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all select bus id current select rel attribute[Quantity] dump |;
```

첫 번째 열이 단계입니다. 파일로 받으려면 끝에 `output 'C:/work/bom.txt'` 를 붙입니다.

### 이 부품의 사용처

```text
expand bus 1234.5678.9012.3456 to rel 'EBOM' select bus id current dump |;
expand bus 1234.5678.9012.3456 to rel 'EBOM' recurse to end select bus id dump |;
```

첫째는 바로 위 부모, 둘째는 맨 위 조립품만 나옵니다.

### 릴리스되지 않은 자식만 보기

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' select bus id current where "current != 'Release'" dump |;
```

→ [거르기](/schema/api/expand#거르기)

### 무엇이 연결되어 있는지 모를 때

```text
expand bus 1234.5678.9012.3456 limit 100;
print bus 1234.5678.9012.3456 select from.to.type to.from.type;
```

첫째는 연결된 객체, 둘째는 관계 이름과 반대편 객체의 타입입니다.

### 두 객체 사이의 연결 id

```text
query connection type 'EBOM' from 1234.5678.9012.3456 to 2345.6789.0123.4567 select id attribute[Quantity] dump |;
```

→ [연결 id 얻기](/schema/api/connection#연결-id-얻기)

### 연결 하나의 값

```text
print connection 5678.1234.9012.3456 select type from.name to.name attribute.value;
```

## 상태와 승인

### 다음 상태로 승급하기

```text
promote bus 1234.5678.9012.3456;
```

→ [promote bus](/schema/api/lifecycle#promote-bus)

### 승급되지 않는 이유 확인하기

```text
print bus 1234.5678.9012.3456 select current policy current.access[promote] current.satisfied dump |;
print bus 1234.5678.9012.3456 select current.signature.name current.signature.signed current.signature.rejected;
```

세 번째 열이 `FALSE` 면 권한이 없고, 네 번째 열이 `FALSE` 면 서명이 덜 됐습니다. 둘 다 `TRUE` 인데 안 되면 대개 트리거가 원인이고, 마지막 상태이거나 [승급을 막아 둔](/schema/api/lifecycle#enable-bus) 객체일 수도 있습니다. → [승급이 안 될 때](/schema/api/cases#승급이-안-될-때)

### 승인하기, 거부하기

```text
approve bus 1234.5678.9012.3456 signature 'MySignature' comment 'OK';
reject bus 1234.5678.9012.3456 signature 'MySignature' comment 'Missing drawing';
```

→ [approve bus](/schema/api/lifecycle#approve-bus)

### 서명한 사람 보기

```text
print bus 1234.5678.9012.3456 select state[In Approval].signature[MySignature].signer state[In Approval].signature[MySignature].comment dump |;
```

### 내 승인을 기다리는 객체

```text
temp query bus 'MyPart' * * where "current.signature.signed == FALSE && current.signature.hasapprove == TRUE" select id current owner dump |;
```

서명이 여럿인 상태에서는 내가 이미 승인한 것도 섞여 나올 수 있습니다.

### 승급하지 않고 상태를 바로 바꾸기

```text
mod bus 1234.5678.9012.3456 current 'Release';
```

이관이나 일회성 데이터 수정에만 씁니다. 서명과 트리거를 거치지 않는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> → [promote 와 다른 점](/schema/api/lifecycle#promote-bus)

## 바꾼 사람과 일시

### 마지막으로 바꾼 사람

```text
print bus 1234.5678.9012.3456 select modified history.user[-1] history.event[-1] dump |;
```

→ [이력 읽기](/schema/api/history#이력-읽기)

### 승급하거나 강등한 사람과 일시

```text
print bus 1234.5678.9012.3456 select history.promote history.demote;
```

### 릴리스한 일시

```text
print bus 1234.5678.9012.3456 select state[Release].actual dump;
temp query bus 'MyPart' * * where "state[Release].actual >= '12/01/2026'" select id state[Release].actual dump |;
```

둘째는 12월 1일부터 지금까지 릴리스된 것 모두입니다. → [일정](/schema/api/lifecycle#일정)

### 속성 값을 바꾼 사람

```text
print bus 1234.5678.9012.3456 select history.modify;
```

이력마다 `MyColor: BLUE  was: RED` 처럼 새 값과 옛 값이 나옵니다. 연결의 속성은 `print connection 연결id select history;` 로 봅니다.

## 파일

### 파일 목록 보기

```text
print bus 1234.5678.9012.3456 select format.file.name dump |;
```

→ [파일 목록](/schema/api/file#파일-목록)

### 파일 체크아웃

```text
checkout bus 1234.5678.9012.3456 client format 'generic' file 'a.txt' 'C:/work';
checkout bus 1234.5678.9012.3456 client format 'generic' file all 'C:/work';
```

`client` 는 명령을 실행한 PC 의 폴더, `server` 는 서버의 폴더입니다. → [checkout bus](/schema/api/file#checkout-bus)

### 파일 체크인

```text
checkin bus 1234.5678.9012.3456 client format 'generic' append 'C:/work/a.txt';
```

`append` 를 빠뜨리지 않습니다. 빠뜨리면 그 포맷에 있던 파일이 모두 없어집니다. `Document` 계열은 [문서에 체크인하기](/schema/api/file#문서에-체크인하기) 를 씁니다.

## 만들기, 수정, 삭제

### 바꿔 보고 되돌리기

```text
start transaction update;
mod bus 1234.5678.9012.3456 MyColor 'BLUE';
print bus 1234.5678.9012.3456 select attribute[MyColor] dump;
abort transaction;
```

처음 쓰는 문장은 이렇게 해 봅니다. 결과가 맞으면 `abort` 대신 `commit transaction;` 으로 다시 합니다. → [트랜잭션](/schema/api/session#트랜잭션)

### 객체를 만들고 id 받기

```text
add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production' MyColor 'RED' select id dump;
```

→ [add bus](/schema/api/bus#add-bus)

### 속성 값 바꾸기

```text
mod bus 1234.5678.9012.3456 MyColor 'BLUE' MyWeight '10' description 'Main bracket';
```

→ [modify bus](/schema/api/bus#modify-bus)

### 여러 객체를 한꺼번에 바꾸기

`mod bus` 는 객체 하나만 받습니다. 찾은 id 를 파일로 받아 문장을 만들거나 tcl 로 반복합니다.

```text
temp query bus 'MyPart' * * where "attribute[MyColor] == ''" select id dump | output 'C:/work/target.txt';
```

→ [여러 객체를 한 번에](/schema/api/bus#여러-객체를-한-번에)

### 새 리비전 만들기

```text
revise bus 1234.5678.9012.3456 select id revision dump |;
```

→ [revise bus](/schema/api/bus#revise-bus)

### 연결, 수량 변경, 연결 해제

```text
connect bus 1234.5678.9012.3456 rel 'EBOM' to 2345.6789.0123.4567 Quantity '2' select id dump;
mod connection 5678.1234.9012.3456 Quantity '3';
delete connection 5678.1234.9012.3456;
```

첫째 문장에서는 앞에 적은 객체가 부모입니다. → [connection](/schema/api/connection)

### 소유자 바꾸기

```text
mod bus 1234.5678.9012.3456 owner 'userB';
```

→ [소유자](/schema/api/access#소유자)

### 트리거와 이력 없이 바꾸기

```text
trigger off;
history off;
mod bus 1234.5678.9012.3456 MyColor 'BLUE';
history on;
trigger on;
```

끝나면 반드시 다시 켭니다. 업무 규칙과 이력을 건너뛰므로 일회성 데이터 수정에만 씁니다. → [트리거, 이력 끄기](/schema/api/session#트리거-이력-끄기)

### 삭제

```text
print bus 1234.5678.9012.3456 select type name revision current dump |;
eval expr 'count TRUE' on expand bus 1234.5678.9012.3456;
```

먼저 무엇인지, 함께 없어질 연결이 몇 개인지 봅니다. 맞으면 지웁니다. **지우면 되돌릴 수 없습니다.**

```text
delete bus 1234.5678.9012.3456;
```

→ [delete bus](/schema/api/bus#delete-bus)

## 스키마 보기

### 이 타입의 속성 모두

```text
print type 'MyPart' select attribute dump |;
print type 'MyPart' select immediateattribute dump |;
```

첫째는 부모 타입에서 물려받은 속성까지, 둘째는 이 타입에 직접 추가한 속성만 나옵니다. → [type](/schema/api/admin-schema#type)

### 이 속성을 쓰는 타입, 관계

```text
list type * where "attribute == 'MyColor'" select name dump;
list relationship * where "attribute == 'MyColor'" select name dump;
```

→ [속성을 쓰는 곳](/schema/api/tools#속성을-쓰는-곳)

### 속성의 자료형, 기본값, 고를 수 있는 값

```text
print attribute 'MyColor' select type default range dump |;
```

`string|RED|= RED|= BLUE` 처럼 나옵니다. → [attribute](/schema/api/admin-schema#attribute)

### 상위 타입, 하위 타입

```text
print type 'MyPart' select derived dump;
print type 'Part' select derivative dump |;
```

첫째는 바로 위 타입, 둘째는 하위 타입 모두입니다.

### 이 타입이 쓰는 정책과 그 상태

```text
print type 'MyPart' select policy dump |;
print policy 'MyPartPolicy' select state dump |;
```

### 상태별 권한 보기

```text
print policy 'MyPartPolicy' nothistory;
print policy 'MyPartPolicy' select state[Release].user[VPLMProjectLeader].access dump |;
```

첫째는 정책 전체, 둘째는 역할 하나의 권한입니다. → [print policy 읽기](/schema/api/admin-policy#print-policy-읽기)

### 이 관계로 연결할 수 있는 타입 보기

```text
print relationship 'EBOM' select fromtype totype attribute;
```

→ [relationship](/schema/api/admin-schema#relationship)

### 심볼릭 이름과 실제 이름

```text
print program eServiceSchemaVariableMapping.tcl select property[type_MyPart].to dump;
list property to type 'MyPart';
```

첫째는 심볼릭 이름으로 실제 이름을, 둘째는 실제 이름으로 심볼릭 이름을 찾습니다. → [property](/schema/api/admin#property)

### 이 JPO 를 호출하는 command, 이 command 가 속한 menu

```text
list command * where "href ~~ '*MyPartUtil*'" select name href dump |;
print command 'MyCommand' select parent dump |;
```

→ [command](/schema/api/admin-ui#command)

### 최근에 바뀐 정의

```text
list policy modified after '12/22/2026' '*' select name modified dump |;
```

`policy` 자리에 `type`, `command`, `program` 을 넣어 종류마다 봅니다. → [만들거나 바꾼 기록](/schema/api/admin#만들거나-바꾼-기록)

### 정의를 파일로 받기

```text
print type 'MyPart' nothistory output 'C:/work/MyPart.txt';
export type 'MyPart' xml into file 'C:/work/MyPart.xml';
```

첫째는 눈으로 볼 때, 둘째는 다른 서버로 옮길 때입니다. → [정의를 텍스트로 내보내기](/schema/api/admin#정의를-텍스트로-내보내기)

## 스키마 수정

### 속성을 만들어 타입에 추가하기

```text
add attribute 'MyColor' type string default 'RED' range = 'RED' range = 'BLUE';
mod type 'MyPart' add attribute 'MyColor';
add property attribute_MyColor on program eServiceSchemaVariableMapping.tcl to attribute 'MyColor';
```

셋째 문장은 심볼릭 이름을 등록합니다. 처음이면 [스키마 만들기](/schema/admin) 를 먼저 봅니다.

### 고를 수 있는 값 추가, 제거

```text
mod attribute 'MyColor' add range = 'GREEN';
```

값을 빼도 이미 저장된 값은 객체에 그대로 남습니다. 빼기 전에 그 값을 가진 객체가 몇 개인지 셉니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "attribute[MyColor] == 'BLUE'";
```

```text
mod attribute 'MyColor' remove range = 'BLUE';
```

### 상태의 권한 수정

```text
mod policy 'MyPartPolicy' state 'In Work' add user 'VPLMProjectLeader' read,show,modify;
mod policy 'MyPartPolicy' state 'In Work' remove user 'VPLMProjectLeader' modify;
```

→ [권한](/schema/api/admin-policy#권한)

## 서버와 세션

### 서버 버전

```text
version;
```

→ [서버 정보](/schema/api/server)

### 열린 트랜잭션이 있는지 확인하기

```text
print transaction;
```

`inactive` 면 열려 있지 않습니다. 잘못 연 트랜잭션이면 취소합니다. 그 안에서 바꾼 데이터도 모두 취소됩니다.

```text
abort transaction;
```

### MQL 파일 실행

```text
run 'C:/work/mig_1.mql';
```

→ [run](/schema/api/program#run)

### JPO 등록하고 실행하기

```text
insert program 'C:/work/MyPartUtil_mxJPO.java';
compile program 'MyPartUtil' force update;
execute program 'MyPartUtil' -method 'fixColor' 'RED';
```

→ [insert program](/schema/api/program#insert-program)

### JPO 에서 MQL 호출하기

```java
String current = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "current");
```

값은 문장에 이어 붙이지 않고 `$1`, `$2` 로 전달합니다. → [JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기)

### 실행한 MQL 을 파일로 남기기

```text
trace type mql filename 'my.log';
trace off;
```

켠 뒤부터 끌 때까지 이 세션이 실행한 문장이 남습니다. → [trace](/schema/api/program#trace)

### 결과를 파일로 받기

```text
temp query bus 'MyPart' * * select id current dump | output 'C:/work/parts.txt';
```

→ [output](/schema/api/output#output)

### 라이선스가 있는지 확인하기

```text
check product license 'ENO_BPS_TP' dump |;
```

→ [라이선스](/schema/api/server#라이선스)

### 모르는 문법 찾아보기

```text
help bus;
print bus selectable;
```

첫째는 `bus` 의 모든 명령, 둘째는 `select` 에 쓸 수 있는 이름입니다. → [문법 스스로 찾기](/schema/api/syntax#문법-스스로-찾기)
