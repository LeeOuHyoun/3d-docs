# MQL 명령 사양 <Badge type="info" text="원본 분석" />

OOTB 코드와 프로젝트 스크립트가 실제로 쓰는 MQL 명령을 **하는 일, 쓰는 형태, 돌려받는 결과** 로 정리한 사양서입니다. MQL 이 처음이면 [MQL 문법과 조회](/schema/mql) 를 먼저 읽습니다. type, policy 같은 admin 객체를 만드는 명령은 [Attribute, Type, Relationship, Role](/schema/admin), [Policy](/schema/policy) 에 있습니다.

서버에서 `help bus;` 처럼 치면 명령의 전체 문법이 나옵니다. 이 사양서는 help 를 옮기지 않고, 무엇을 할 때 어떤 형태로 쓰고 결과가 어떤 모양으로 오는지를 담습니다.

## 페이지

| 페이지 | 찾을 수 있는 것 |
| --- | --- |
| [조회 명령](/schema/api/query) | `print bus`, `print connection`, `temp query bus`, `expand bus`, `eval expr`, `list` 의 절과 결과 모양 |
| [select 표현식](/schema/api/select) | 객체, 연결, admin 객체에서 읽을 수 있는 값 |
| [where 식](/schema/api/where) | 비교, 패턴, 논리 연산자, 날짜, 자주 쓰는 조건 |
| [객체, 연결 명령](/schema/api/bus) | 만들기, 고치기, 개정, 연결, 상태 바꾸기, 파일, 지우기 |
| [세션, 트랜잭션, 환경](/schema/api/session) | context, 트랜잭션, 트리거 끄기, 환경 변수, 파일 실행, JPO 에서 부르기 |

## 먼저 알아 둘 것

### 객체는 id 나 type name revision 으로 가리킵니다

```text
print bus 1234.5678.9012.3456 select current dump;
print bus 'MyPart' 'MP-0000001' '1' select current dump;
```

코드에서는 거의 언제나 id 를 씁니다. 연결은 연결 id (`from[EBOM].id` 의 값) 로 가리킵니다.

### 읽을 값은 select, 조건은 where 로 씁니다

`print`, `temp query`, `expand`, `list` 가 같은 [select 표현식](/schema/api/select) 과 [where 식](/schema/api/where) 을 씁니다. 하나를 익히면 모든 조회 명령에 그대로 씁니다.

### 결과는 글자입니다

`dump 구분자` 를 붙이면 값만 구분자로 이어서 옵니다. 여러 건이면 한 줄에 하나씩 옵니다. `temp query` 는 앞 세 칸이 type, name, revision 이고, `expand` 는 앞 여섯 칸이 단계, 관계, 방향, type, name, revision 입니다 ([조회 명령의 결과](/schema/api/query#결과)).

### 코드에서는 값을 `$` 인자로 넘깁니다

```java
String current = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "current");
```

값을 명령 문자열에 이어 붙이지 않습니다. 이름에 공백이 있으면 깨지고, 입력한 값이 명령으로 해석될 수 있습니다 ([JPO 에서 부르기](/schema/api/session#jpo-에서-부르기)).

### 이름은 실제 이름입니다

type, 관계, 속성, 상태 이름은 화면에 보이는 이름이 아니라 스키마의 실제 이름입니다. 코드에서는 [심볼릭 이름](/schema/#심볼릭-이름) 으로 실제 이름을 얻어 넣습니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 명령 | 자세히 |
| --- | --- | --- |
| 객체 값 몇 개 읽기 | `print bus 객체id select current owner dump` | [print bus](/schema/api/query#print-bus) |
| 연결 하나의 값 읽기 | `print connection 연결id select from.id to.id dump` | [print connection](/schema/api/query#print-connection) |
| 조건으로 객체 찾기 | `temp query bus 'Part' '*' '*' where "..." select id dump` | [temp query bus](/schema/api/query#temp-query-bus) |
| 개수만 세기 | `eval expr 'count TRUE' on temp query bus ...` | [eval expr](/schema/api/query#eval-expr) |
| 자식, 부모 펼치기 | `expand bus 객체id from rel 'EBOM' recurse to 1 select bus id dump` | [expand bus](/schema/api/query#expand-bus) |
| 연결이 있는지만 보기 | `expand bus 객체id to rel 'EBOM' terse limit 1` | [연결이 있는지만 보기](/schema/api/query#연결이-있는지만-보기) |
| 최신 리비전만 찾기 | `where "revision == last"` | [자주 쓰는 조건](/schema/api/where#자주-쓰는-조건) |
| 정책의 상태 목록 | `print policy 'MyPartPolicy' select state dump` | [admin 객체](/schema/api/select#admin-객체) |
| type 의 속성, 부모 type | `print type 'MyPart' select attribute derived dump` | [admin 객체](/schema/api/select#admin-객체) |
| 객체 만들기 | `add bus 'MyPart' 'MP-0000001' '1' policy ... vault ...` | [add bus](/schema/api/bus#add-bus) |
| 속성 값 바꾸기 | `mod bus 객체id MyColor 'BLUE'` | [modify bus](/schema/api/bus#modify-bus) |
| 두 객체 연결, 끊기 | `connect bus 객체id relationship 'EBOM' to 객체id` | [연결](/schema/api/bus#연결) |
| 상태 올리기, 내리기 | `promote bus 객체id`, `demote bus 객체id` | [상태 바꾸기](/schema/api/bus#상태-바꾸기) |
| 새 리비전 만들기 | `revise bus 객체id to 2` | [copy, revise](/schema/api/bus#copy-revise) |
| 파일 넣기, 꺼내기 | `checkin bus ...`, `checkout bus ...` | [파일](/schema/api/bus#파일) |
| 여러 명령을 한 번에 되돌릴 수 있게 | `start transaction update` ... `commit transaction` | [트랜잭션](/schema/api/session#트랜잭션) |
| 트리거를 끄고 고치기 | `trigger off` ... `trigger on` | [트리거, 히스토리 끄기](/schema/api/session#트리거-히스토리-끄기) |
| 마이그레이션 파일 실행 | `set context ...`, `run 파일` | [파일 실행, 기록](/schema/api/session#파일-실행-기록) |
