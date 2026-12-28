# 3D MQL 도구가 쓰는 문장 <Badge type="info" text="원본 분석" />

3D MQL Console, 3D MQL Graph, 그리고 둘을 한 창에 담은 3D MQL Navigator 는 화면에 값을 보여 줄 때마다 뒤에서 MQL 문장을 실행합니다. 이 페이지는 화면의 값이 **어떤 문장으로 나온 것인지** 를 모았습니다. 같은 문장을 MQL 창이나 JPO 에 그대로 써도 됩니다.

## 한눈에 보기

| 화면에서 보는 것 | 문장 | 자세히 |
| --- | --- | --- |
| 접속한 사용자와 vault | `print context;` | [접속과 상태 표시](#접속과-상태-표시) |
| 접속한 서버 주소 | `list store select fcsurl;` | [접속과 상태 표시](#접속과-상태-표시) |
| 검색 결과의 전체 건수 | `eval expr "count TRUE" on temp query bus "MyPart" * *;` | [객체 찾기와 개수](#객체-찾기와-개수) |
| 객체의 기본 값과 속성 | `print bus 객체id select type name current attribute.value;` | [객체 하나 보기](#객체-하나-보기) |
| 내가 이 객체에 할 수 있는 일 | `print bus 객체id select current.access;` | [객체 하나 보기](#객체-하나-보기) |
| 연결의 종류와 개수 | `print bus 객체id select from.to.type to.from.type;` | [연결 개수 세기](#연결-개수-세기) |
| BOM 트리 | `expand bus 객체id from relationship "EBOM" ...` | [BOM 트리](#bom-트리) |
| 정책의 상태 목록 | `print policy "MyPartPolicy" select state;` | [상태와 서명](#상태와-서명) |
| 이 속성을 쓰는 타입 | `list type * where "attribute == 'MyColor'" ...` | [속성을 쓰는 곳](#속성을-쓰는-곳) |
| 이 타입에 연결할 수 있는 관계 | `print relationship "EBOM";` 을 관계마다 | [연결할 수 있는 관계](#연결할-수-있는-관계) |
| 심볼릭 이름 | `list property to type "MyPart";` | [심볼릭 이름](#심볼릭-이름) |
| 생성문 (`/ddl`) | `print type "MyPart";` | [생성문 보기](#생성문-보기) |
| 스키마를 수정하기 전 영향 건수 | `eval expr "count TRUE" on temp query bus ... where "..."` | [수정하기 전에 영향 확인](#수정하기-전에-영향-확인) |
| 열린 트랜잭션 끝내기 | `commit transaction;` `abort transaction;` | [트랜잭션 알림](#트랜잭션-알림) |

## 문장을 만드는 규칙

세 도구가 문장을 만들 때 지키는 규칙입니다. 직접 쓸 때도 그대로 따르면 잘못을 줄일 수 있습니다.

| 규칙 | 이유 |
| --- | --- |
| 객체는 타입 이름 리비전 대신 id 로 가리킴 | 이름에 공백이나 따옴표가 있어도 문장이 깨지지 않음 |
| 이름과 값은 모두 `"..."` 로 감쌈. 값에 `"` 가 있으면 `'...'` | 공백이 있는 이름도 이름 하나로 읽힘. 두 따옴표가 모두 들어 있는 값이면 문장을 만들지 않고 알려 줌 ([따옴표](/schema/api/syntax#따옴표)) |
| 공백이 있는 select 는 항목 전체를 감쌈: `"attribute[Find Number]"` | 안 감싸도 읽히지만, 이름과 값을 감싸는 규칙을 그대로 따름 |
| 한 줄에 값이 하나씩인 항목은 `dump` 로 받음 | 구분자로 나눠 순서대로 읽기만 하면 됨 |
| 값이 여러 개이거나 줄바꿈이 있는 항목은 `dump` 없이 받음 | `항목 = 값` 의 항목 이름을 보고 읽어야 어느 항목의 값인지 헷갈리지 않음 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)) |

이 페이지의 예는 구분자를 `|` 로 적습니다. 도구는 값에 `|` 가 들어 있어도 되도록 `dump "|~|"` 처럼 값에 나올 일이 없는 문자열을 씁니다.

## 접속과 상태 표시

| 화면 | 문장 |
| --- | --- |
| 창을 열 때, 다시 연결할 때 | 설정에 적은 접속 명령. 기본은 `set context user creator;` |
| 상태 줄의 사용자와 vault | `print context;` |
| Navigator 위쪽 표시줄의 서버 주소 | `list store select fcsurl;` |
| 다른 사용자의 권한 확인 | `push context user "userB";` ... `pop context;` |

사용자와 vault 는 `print context` 한 줄에서 읽습니다. `person` 뒤가 사용자, `vault` 뒤가 vault 입니다.

```text
print context;
```

```text
context vault ADMINISTRATION person creator
```

- **도구는 명령을 보낼 때마다 뒤에 `print context;` 를 하나 더 보냅니다.** 이 줄이 보이면 앞 명령의 결과가 끝난 것으로 판단합니다. 결과가 없는 `mod` 나 `connect` 도 끝난 때를 알 수 있고, `set context` 로 사용자를 바꾸면 화면 표시도 바로 바뀝니다. 완료 표시로 쓴 줄은 결과에서 빼고 보여 줍니다.
- 역할, 조직, 협업 공간은 이 한 줄에 나오지 않습니다. `select` 로 봅니다 ([print context](/schema/api/context#print-context)).
- 새 객체를 만드는 창은 지금 vault 를 미리 넣습니다. `ADMINISTRATION` 이면 업무 객체를 두는 곳이 아니므로 `eService Production` 을 넣습니다.

**서버 주소.** 접속한 서버의 이름을 바로 알려 주는 대신, 파일 저장소(store)에 적힌 주소를 읽어 가장 많은 호스트 이름을 보여 줍니다.

```text
list store select fcsurl;
```

결과는 store 마다 머리 줄과 `fcsurl = 주소` 줄로 나오는 것으로 보고 읽습니다. <Badge type="danger" text="검증 필요" /> store 의 다른 항목은 [vault, store, site](/schema/api/server#vault-store-site) 에 있습니다.

## 객체 찾기와 개수

### 검색

검색 입력란의 Type, Name, Rev, Where 를 그대로 `temp query bus` 에 넣습니다. 비운 입력란은 `*` 입니다.

```text
temp query bus "MyPart" "MP-*" "*"
    limit 100
    where "current == 'Release'"
    select id current dump |;
```

```text
MyPart|MP-0000001|1|1234.5678.9012.3456|Release
MyPart|MP-0000002|1|2345.6789.0123.4567|Release
```

- 앞의 세 열은 고르지 않아도 나오는 타입, 이름, 리비전입니다. 그래서 `select` 에는 `id current` 만 적습니다 ([앞에 자동으로 붙는 열](/schema/api/output#앞에-자동으로-붙는-열)).
- 검색 입력란에 `type_MyPart` 같은 심볼릭 이름을 넣으면 먼저 [실제 이름](#심볼릭-이름)으로 바꿔서 찾습니다. MQL 은 심볼릭 이름을 모릅니다.
- 객체의 값에서 "이 값으로 검색 조건 만들기" 를 고르면 `attribute[MyColor]=='RED'` 같은 식을 Where 에 더합니다.
- 연결 요약에서 "있는 것만", "없는 것만" 을 고르면 `from[EBOM]==TRUE`, `from[EBOM]==FALSE` 를 더합니다. 서버가 조건으로 먼저 거른 뒤 `limit` 을 적용하므로, 이미 받은 100건 안에서 고르는 것과 결과가 다릅니다.

### 전체 건수

검색 결과가 `limit` 에 걸리면 "전체 건수" 버튼이 나옵니다. 같은 조건을 `eval expr` 로 셉니다. Console 의 `count` 버튼과 `/count` 도 이 문장을 넣습니다.

```text
eval expr "count TRUE" on temp query bus "MyPart" "MP-*" "*" where "current == 'Release'";
```

- `limit` 을 빼고 세야 전체 개수가 나옵니다.
- 행을 모두 받아서 세지 않고 숫자 하나만 받습니다 ([count TRUE](/schema/api/eval#count-true)).
- 자동으로 세지 않고 누를 때만 셉니다. 서버는 조건에 맞는 객체를 모두 찾아야 해서 오래 걸릴 수 있고, 그동안 같은 세션의 다른 명령은 기다립니다.

### 이름과 리비전 후보

이름을 입력하는 동안 뜨는 후보도 검색 결과입니다. 입력한 문자열은 이름 자리가 아니라 `where` 에 넣습니다. 이름 자리의 `*` 패턴과 달리 `~~` 는 대소문자를 가리지 않습니다 ([문자열 패턴](/schema/api/where#문자열-패턴)).

```text
temp query bus "MyPart" * * limit 100 where "name ~~ '*0001*'" select id dump |;
temp query bus "MyPart" "MP-0000001" * limit 100 select id dump |;
```

새 객체를 만들 때 같은 이름이 있는지 보는 문장도 같은 형식입니다: `temp query bus "MyPart" "MP-0000001" "1" select id dump |;`

## 객체 하나 보기

객체를 고르면 오른쪽 상세 화면이 탭마다 다른 문장을 실행합니다.

| 탭, 화면 | 문장 |
| --- | --- |
| Properties | `print bus 객체id select type name revision current policy vault owner originated modified description id physicalid attribute.value;` |
| Properties 의 조직, 협업 공간 | `print bus 객체id select organization project;` |
| Revisions | `print bus 객체id select type name revisions.id revisions.revision ... dump` |
| History | `print bus 객체id select history;` |
| States | `print bus 객체id select current state;` 와 [서명, 권한](#상태와-서명) |
| 연결의 Properties | `print connection 연결id select type id from.type from.name from.revision from.id to.type to.name to.revision to.id originated modified physicalid attribute.value;` |
| 객체가 아직 있는지 | `print bus 객체id select id dump;` |

**속성은 이름을 몰라도 읽습니다.** `attribute.value` 는 그 객체의 모든 속성을 항목 이름과 함께 반환합니다 ([속성 값 모두 보기](/schema/api/print#속성-값-모두-보기)).

```text
print bus 1234.5678.9012.3456 select current owner attribute.value;
```

```text
business object  MyPart MP-0000001 1
    current = Release
    owner = userA
    attribute[MyColor].value = RED
    attribute[MyWeight].value = 12.5
```

**리비전 목록은 문장 하나로 모두 받습니다.** `revisions.항목` 은 모든 리비전의 값을 반환합니다. 첫째 항목의 값이 모두 나온 뒤 둘째 항목의 값이 모두 나옵니다. 앞의 타입과 이름을 뺀 값의 수를 `revisions` 항목 수로 나누면 리비전이 몇 개인지 알 수 있습니다.

```text
print bus 1234.5678.9012.3456
    select type name revisions.id revisions.revision revisions.current revisions.owner
    dump |;
```

```text
MyPart|MP-0000001|1234.5678.9012.3456|2345.6789.0123.4567|1|2|Release|In Work|userA|userB
```

위 결과는 리비전이 둘입니다. id 두 개, 리비전 이름 두 개, 상태 두 개, 소유자 두 개가 차례로 옵니다.

**없을 수 있는 항목은 문장을 따로 보냅니다.** 한 문장에 읽지 못하는 항목이 하나라도 있으면 문장 전체가 오류로 끝나 나머지 값도 받지 못합니다. 그래서 조직과 협업 공간, 서명, 권한은 문장을 나눠 실행하고, 실패한 것만 비워 둡니다.

**다른 사용자의 권한.** 그 사용자로 임시 전환해 읽고 바로 원래 사용자로 복귀합니다.

```text
push context user "userB";
print bus 1234.5678.9012.3456 select current.access;
pop context;
```

- 세 문장을 꼭 함께 실행합니다. `pop` 을 빠뜨리면 뒤의 명령이 모두 `userB` 로 실행됩니다. 도구는 가운데 문장이 실패해도 `pop` 을 보내고, `pop` 까지 실패하면 처음의 `set context` 를 다시 보냅니다 ([push context](/schema/api/context#push-context)).
- 결과의 뜻은 [내 권한 보기](/schema/api/access#내-권한-보기) 에 있습니다.

## 연결 개수 세기

"연결 요약" 과 Relations 탭은 연결을 펼치지 않고 셉니다. 연결 상대 객체의 타입만 읽어 방향, 관계, 타입마다 셉니다.

```text
print bus 1234.5678.9012.3456 select from.to.type to.from.type;
```

```text
business object  MyPart MP-0000001 1
    from[EBOM].to.type = MyPart
    from[EBOM].to.type = MyPart
    from[XXRelMyPartToMyDoc].to.type = MyDoc
    to[EBOM].from.type = MyPart
```

이 객체에서 나가는 `EBOM` 이 둘, 문서가 하나, 들어오는 `EBOM` 이 하나입니다. 관계 이름을 적지 않아도 `from[관계]` 로 풀려서 나오므로 어떤 관계로 연결되어 있는지 모를 때 좋습니다.

객체를 지우기 전에 보여 주는 연결 수는 연결 id 를 셉니다.

```text
print bus 1234.5678.9012.3456 select from.id to.id;
```

관계 하나만 셀 때는 `eval expr 'count TRUE' on expand bus ...` 가 더 간단합니다 ([한눈에 보기](/schema/api/eval#한눈에-보기)).

## 연결 펼치기

그래프에서 객체를 펼치면 방향마다 한 문장을 실행합니다. "양쪽" 이면 `from` 과 `to` 두 문장입니다.

```text
expand bus 1234.5678.9012.3456 from relationship "*"
    select bus type id current
    select rel type id from.id to.id
    dump | limit 51;
```

| Expand 옵션 | 문장에 더해지는 것 |
| --- | --- |
| 관계, 타입 | `relationship "EBOM"`, `type "MyPart"` |
| 단계 | `recurse to 2`, `recurse to all`, `recurse to end` |
| 객체 조건 | `select bus ...` 바로 뒤의 `where "current == 'Release'"` |
| 연결 조건 | `select rel ...` 바로 뒤의 `where "attribute[Quantity] > 1"` |

- **`limit` 은 보여 줄 개수보다 하나 크게 줍니다.** 50개를 보여 줄 때는 51개를 요청합니다. 51개가 오면 더 있다는 뜻입니다. 전체를 세는 문장을 따로 실행하지 않아도 됩니다.
- **`from.id to.id` 를 함께 읽습니다.** 여러 단계를 펼치면 행마다 부모가 누구인지 알아야 합니다. 단계 숫자로 짐작하는 것보다 확실하고, 객체 조건에 맞지 않아 가운데 객체가 빠졌을 때도 알 수 있습니다.
- `limit` 은 `dump` 뒤나 `select` 앞에 둡니다. `select rel` 의 항목 사이에 두면 읽을 항목으로 봅니다 ([문법](/schema/api/expand#문법)).

**`*` 가 있는 expand.** `expand bus` 는 객체 하나만 받습니다. 콘솔에 `expand bus MyPart MP-* * from relationship "EBOM"` 처럼 입력하면 도구가 먼저 객체를 찾고, 찾은 id 로 바꿔 실행합니다. 여럿이면 고르게 하고, 20개가 넘으면 이름을 좁히라고 알려 줍니다.

```text
temp query bus "MyPart" "MP-*" "*" limit 21 select id dump |;
expand bus 1234.5678.9012.3456 from relationship "EBOM";
```

**두 객체 사이의 연결 id.** 그래프의 선에서 복사하는 문장입니다. 두 끝의 id 를 알 때 씁니다.

```text
query connection type "EBOM"
    where "from.id==1234.5678.9012.3456 && to.id==2345.6789.0123.4567"
    select id;
```

연결한 뒤 정말 생겼는지 볼 때는 한쪽 객체에서 펼치면서 반대편 id 로 거릅니다.

```text
expand bus 1234.5678.9012.3456 from relationship "EBOM"
    select bus type id current where "id==2345.6789.0123.4567"
    select rel type id from.id to.id dump |;
```

## BOM 트리

트리와 BOM 비교, 집계는 `dump` 를 쓰지 않는 `expand` 한 문장으로 만듭니다.

```text
expand bus 1234.5678.9012.3456 from relationship "EBOM"
    recurse to all limit 2001
    select bus type name revision current from[EBOM]
    select rel id from.id to.id attribute[Quantity] attribute[MySeq];
```

```text
1  EBOM  to  MyPart MP-0000002 1
    type = MyPart
    name = MP-0000002
    revision = 1
    current = Release
    from[EBOM] = TRUE
    id = 5678.1234.9012.3456
    from.id = 1234.5678.9012.3456
    to.id = 2345.6789.0123.4567
    attribute[Quantity] = 2.0
    attribute[MySeq] = 1
```

- **`dump` 를 쓰지 않는 이유.** 관계마다 가진 속성이 다르고, 값에 줄바꿈이 있을 수도 있습니다. `dump` 로 받으면 값이 밀렸는지 알 수 없지만 항목 이름이 있으면 어느 값인지 분명합니다.
- **`from[EBOM]` 으로 아래가 더 있는지 압니다.** 값이 `TRUE` 면 펼침 표시를 붙입니다. 자식마다 문장을 더 실행하지 않아도 됩니다.
- 처음에는 한 단계만 받고 펼칠 때마다 그 객체로 다시 호출합니다. "모두 펼치기" 와 BOM 분석만 `recurse to all` 을 씁니다.
- BOM 분석은 `select bus` 에 `last` 를 더해 최신 리비전이 아닌 부품을 찾습니다. 타입에 따라 읽지 못할 수 있어, 먼저 맨 위 객체에서 `print bus 객체id select last revisions dump |;` 로 확인합니다.
- 여러 관계는 쉼표로 묶습니다: `relationship "EBOM,XXRelMyPartToMyDoc"`. 관계 이름 자리에 하위 관계가 나올 수 있습니다.

## 상태와 서명

States 탭과 객체 편집 화면이 읽는 문장입니다.

| 보는 것 | 문장 |
| --- | --- |
| 정책의 상태 순서 | `print policy "MyPartPolicy" select state;` |
| 객체의 지금 상태와 모든 상태 | `print bus 객체id select current state;` |
| 상태마다 도달한 날짜 | `print bus 객체id select state.actual;` |
| 서명이 끝났는지 | `print bus 객체id select state.signature.satisfied;` |
| 내가 할 수 있는 일 | `print bus 객체id select current.access;` |

```text
print bus 1234.5678.9012.3456 select state.actual state.signature.satisfied;
```

```text
business object  MyPart MP-0000001 1
    state[In Work].actual = 12/1/2026 4:06:05 PM
    state[In Approval].actual = 
    state[In Approval].signature[MySignature].satisfied = FALSE
```

버튼이 실행하는 문장은 다음과 같습니다.

| 버튼 | 문장 | 함께 주는 되돌리는 문장 |
| --- | --- | --- |
| promote | `promote bus 객체id;` | `demote bus 객체id;` |
| demote | `demote bus 객체id;` | `promote bus 객체id;` |
| approve, reject, ignore | `approve bus 객체id signature "MySignature";` | `unsign bus 객체id signature "MySignature";` |
| unsign | `unsign bus 객체id signature "MySignature";` | 없음 |

`demote` 는 상태만 되돌립니다. `promote` 할 때 트리거가 만든 것은 그대로 남고, 전에 한 서명도 남아 있을 수 있습니다 ([demote bus](/schema/api/lifecycle#demote-bus)). 명령의 뜻은 [상태와 서명](/schema/api/lifecycle) 에 있습니다.

## 트리거

Triggers 탭은 이 객체에서 실행될 수 있는 트리거를 찾으려고 타입, 정책, 관계의 정의를 읽습니다. 타입은 부모까지 올라가며 읽습니다. 부모 타입에 등록한 트리거도 이 객체에서 실행되기 때문입니다.

```text
print type "MyPart";
print type "Part";
print policy "MyPartPolicy";
print relationship "EBOM";
```

나온 줄에서 `PromoteCheck:emxTriggerManager(MyInWorkPromoteCheck)` 형식을 찾고, 괄호 안의 이름으로 트리거 객체를 찾습니다.

```text
temp query bus "eService Trigger Program Parameters" "MyInWorkPromoteCheck" *
    select id current
           "attribute[eService Program Name]"
           "attribute[eService Method Name]"
           "attribute[eService Sequence Number]"
    dump |;
```

- 이름이 여럿이면 쉼표로 묶어 한 번에 찾습니다: `"MyInWorkPromoteCheck,MyReleaseAction"`.
- 찾은 것은 `eService Sequence Number` 순서로 보여 줍니다. 이름이 같고 리비전만 다른 것끼리는 이 순서로 실행되고, 이름이 다르면 `input` 에 적은 순서를 따릅니다 ([트리거 등록](/trigger/register)).
- 상태가 `Active` 가 아니면 실행되지 않습니다. 화면에 함께 나오는 `current` 를 봅니다.

"트리거 추가 문장 복사" 는 지금 등록된 이름을 그대로 두고 새 이름만 뒤에 붙인 문장을 줍니다. 같은 이벤트에 트리거를 다시 등록하면 앞의 것을 덮어쓰는 것으로 보이기 때문입니다. <Badge type="danger" text="검증 필요" /> 문법은 [trigger](/schema/api/admin-policy#trigger) 에 있습니다.

```text
mod policy "MyPartPolicy" state "In Work"
    add trigger promote check emxTriggerManager input "MyInWorkPromoteCheck MyNewCheck";
```

## 스키마 목록과 상세

### 목록

스키마 찾아보기와 자동 완성 후보는 `list` 한 문장으로 받습니다.

```text
list type;
list policy;
list attribute;
```

`type` `person` `policy` `attribute` `relationship` `program` `vault` `role` `group` `association` `command` `menu` `form` `table` `channel` `portal` `page` 를 볼 수 있습니다. 하나를 고르면 `print 종류 "이름";` 을 실행합니다. table 은 시스템 table 이므로 끝에 `system` 을 붙입니다: `print table "MyTable" system;`

**`list attribute` 는 따로 연 세션에서 실행합니다.** 처음 실행할 때 30초 넘게 걸리기도 하는데, MQL 세션은 한 번에 문장 하나만 실행하므로 그동안 다른 조회가 모두 기다립니다. 도구는 같은 접속 정보로 mql 을 하나 더 열어 목록만 받고 닫습니다. 받은 목록은 캐시에 저장해 다시 씁니다.

### 속성의 타입과 범위

여러 속성을 한 문장으로 읽습니다. 이름을 쉼표로 묶으면 속성마다 머리 줄이 하나씩 나옵니다.

```text
list attribute "MyColor,MyWeight" select type default range multiline;
```

```text
attribute MyColor
    type = string
    default = RED
    range = = RED
    range = = BLUE
    multiline = FALSE
attribute MyWeight
    type = real
    default = 0.0
    multiline = FALSE
```

`range` 값의 앞 `=` 는 "이 값과 같음" 이라는 연산자입니다. `>=`, `match`, `program` 이 올 수도 있습니다. 목록에서 나오지 않은 속성은 `print attribute "MyColor" select type default range multiline;` 로 하나씩 다시 읽습니다.

### 타입의 상세

| 보는 것 | 문장 |
| --- | --- |
| 설명, 정책, 속성 | `print type "MyPart" select description policy attribute;` |
| 추상 타입인지 | `print type "MyPart" select abstract;` |
| 부모 타입 | `print type "MyPart" select derived dump;` 를 빈 값이 나올 때까지 되풀이 |
| 속성의 전체 이름 | <code>print type "MyPart" select attribute.name attribute.owner dump &#124;;</code> |
| 이 타입에 직접 추가한 속성 | `print type "MyPart" select immediateattribute;` |

**속성 이름은 `Owner.Name` 으로 만들어 씁니다.** 타입이나 관계에 딸린 속성은 전체 이름이 `MyPart.MyGrade` 형식입니다 ([딸린 속성](/schema/api/admin-schema#attribute)). `print type ... select attribute` 는 짧은 이름만 반환하는데, 짧은 이름으로 `print attribute` 를 실행하면 찾지 못합니다. 그래서 이름과 owner 를 함께 읽어 owner 가 있으면 붙입니다.

```text
print type "MyPart" select attribute.name attribute.owner dump |;
```

```text
MyColor|MyGrade||MyPart
```

앞 절반이 이름, 뒤 절반이 owner 입니다. `MyColor` 는 owner 가 비었으니 그대로, `MyGrade` 는 `MyPart.MyGrade` 입니다.

**속성을 물려준 타입.** `/attrs` 가 보여 주는 속성 표의 "정의" 열입니다. `attribute` 는 물려받은 것까지, `immediateattribute` 는 그 타입에 직접 추가한 것만 반환합니다. 부모를 하나씩 올라가며 `immediateattribute` 를 읽어, 처음 나온 타입을 적습니다.

## 속성을 쓰는 곳

`/usage MyColor` 가 넣어 주는 세 문장입니다. 속성을 고치거나 지우기 전에 봅니다.

```text
list type * where "attribute == 'MyColor'" select name immediateattribute[MyColor] dump |;
list relationship * where "attribute == 'MyColor'" select name immediateattribute[MyColor] dump |;
list interface * where "attribute == 'MyColor'" select name immediateattribute[MyColor] dump |;
```

```text
MyPart|TRUE
MySubPart|FALSE
```

- `TRUE` 는 속성을 직접 추가한 곳, `FALSE` 는 물려받은 곳입니다. 속성을 뺄 때는 `TRUE` 인 곳에서 뺍니다.
- `attribute` 는 값이 여러 개지만 `==` 로 비교하면 하나라도 같을 때 맞습니다 ([값이 여러 개인 select](/schema/api/where#값이-여러-개인-select)).
- 딸린 속성을 `attribute == 'MyPart.MyGrade'` 처럼 전체 이름으로 찾아야 하는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

## 연결할 수 있는 관계

Relations 탭은 지금 있는 연결과 함께 "이 타입에 이을 수 있는 관계" 를 보여 줍니다. 모든 관계의 정의를 읽어, 관계가 허용한 타입에 이 타입이나 그 상위 타입이 있는지 확인합니다.

```text
list relationship * select name modified;
print relationship "EBOM";
```

첫 문장으로 관계 이름과 수정 일시를 모두 받고, 둘째 문장을 관계마다 실행합니다.

- **`list relationship * select fromtype totype` 을 쓰지 않습니다.** 한 문장이라 빨라 보이지만, `all` 을 허용한 관계가 모든 타입으로 풀려 나와 수십 초가 걸립니다. `print relationship` 은 `all` 을 `all` 그대로 보여 줍니다.
- 다시 읽을 때는 `modified` 가 바뀐 관계만 `print` 합니다.
- 이 읽기도 따로 연 세션에서 합니다.

```text
relationship EBOM
  ...
  from
    type Part
    relationship none
    cardinality many
    ...
  to
    type Part
    relationship none
    cardinality many
    ...
```

`from` 과 `to` 아래의 `type` 줄이 허용한 타입이고, `cardinality`, `revision`, `clone` 도 여기서 읽습니다. 관계 만들기와 고치기는 [relationship](/schema/api/admin-schema#relationship) 에 있습니다.

## 심볼릭 이름

| 하는 일 | 문장 |
| --- | --- |
| 하나 찾기 | `list property to type "MyPart";` |
| 모두 받기 | `list property on program eServiceSchemaVariableMapping.tcl;` |

```text
type_MyPart on program eServiceSchemaVariableMapping.tcl to type MyPart
```

- 도구는 하나만 필요하면 첫째 문장을 씁니다. 다른 프로그램에 등록된 property 도 나올 수 있으므로 `eServiceSchemaVariableMapping.tcl` 이 적힌 줄만 봅니다.
- 모두 받는 문장은 서버에 따라 몇 분이 걸릴 수 있어 버튼을 눌렀을 때만 실행합니다.

콘솔에서 `add type`, `add attribute` 같은 문장을 실행했는데 심볼릭 이름이 없으면 등록 문장을 제안합니다. 이름은 `종류_` 뒤에 공백을 뺀 이름입니다 ([property](/schema/api/admin#property)).

```text
add property type_MyPart on program eServiceSchemaVariableMapping.tcl to type "MyPart";
```

## 생성문 보기

`/ddl type MyPart` 처럼 입력하면 지금 정의를 다시 실행할 수 있는 `add` 문장으로 바꿔 보여 줍니다. `attribute`, `type`, `relationship`, `policy` 를 다루고, 이름을 쉼표로 여러 개 적을 수 있습니다. 서버에는 읽는 문장만 보냅니다.

| 읽는 것 | 문장 |
| --- | --- |
| 정의 전체 | `print type "MyPart";` |
| 심볼릭 이름 | `list property to type "MyPart";` |
| 직접 추가한 속성 | `print type "MyPart" select immediateattribute attribute;` |
| 속성의 전체 이름 | <code>print type "MyPart" select attribute.name attribute.owner dump &#124;;</code> |

이것을 모아 아래처럼 만듭니다.

```text
add type "MyPart"
  description "My part"
  derived "Part"
  abstract false
  attribute "MyColor"
  attribute "MyPart.MyGrade";

add property "type_MyPart" on program "eServiceSchemaVariableMapping.tcl" to type "MyPart";
```

- `print type` 의 `attribute` 줄에는 물려받은 속성도 섞여 있습니다. 그대로 옮기면 부모의 속성을 다시 추가하게 되므로 `immediateattribute` 로 나온 것만 적습니다.
- 문장으로 바꾸지 못한 줄은 버리지 않고 맨 아래에 주석으로 남깁니다. 실행하기 전에 꼭 봅니다.
- 타입의 `policy` 줄은 `add type` 의 절이 아니므로 주석으로만 적습니다. 정책 쪽에서 `mod policy "MyPartPolicy" add type "MyPart";` 로 넣습니다.
- 바꿔 쓰는 규칙은 [print 를 add 로 옮길 때 바꿀 것](/schema/api/admin#print-를-add-로-옮길-때-바꿀-것) 에 있습니다.

## 만들기, 수정, 연결

화면에서 만든 문장은 실행하기 전에 미리 보여 주고, 되돌리는 문장도 함께 만듭니다.

| 하는 일 | 문장 | 되돌리는 문장 |
| --- | --- | --- |
| 객체 만들기 | `add bus "MyPart" "MP-0000001" "1" policy "MyPartPolicy" vault "eService Production" "MyColor" "RED" select id dump;` | `delete bus "MyPart" "MP-0000001" "1";` |
| 값 수정 | `modify bus 객체id description "New" "MyColor" "BLUE";` | 바꾸기 전 값으로 만든 `modify bus` |
| 이름 바꾸기 | `modify bus 객체id name "MP-0000009" revision "1";` | 바꾸기 전 이름으로 만든 `modify bus` |
| 객체 삭제 | `delete bus 객체id;` | 읽어 둔 값으로 만든 `add bus` |
| 연결하기 | `connect bus 객체id relationship "EBOM" to 객체id "Quantity" "2";` | `disconnect bus 객체id relationship "EBOM" to 객체id;` |
| 연결 속성 수정 | `modify connection 연결id "Quantity" "3";` | 바꾸기 전 값으로 만든 `modify connection` |
| 연결 해제 | `delete connection 연결id;` | `add connection "EBOM" from 객체id to 객체id "Quantity" "3";` |

- 만들 때 끝에 `select id dump` 를 붙이면 새 객체의 id 가 바로 나옵니다. 다시 찾지 않아도 됩니다.
- `current` 를 적어 만들면 그 상태에서 바로 시작합니다. `promote` 트리거와 서명은 거치지 않는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 이름과 리비전은 둘 중 하나만 바꿔도 `name ... revision ...` 을 함께 적습니다.
- **연결을 해제할 때는 `disconnect bus` 대신 연결 id 로 지웁니다.** 같은 두 객체가 같은 관계로 두 번 연결되어 있어도 고른 하나만 해제됩니다 ([delete connection](/schema/api/connection#delete-connection)).
- 연결의 한쪽 끝이 객체가 아니라 연결이면 `from 객체id` 대신 `fromrel 연결id` 를 씁니다. 도구는 `print connection 연결id select fromrel.id torel.id;` 로 먼저 확인합니다.
- **되돌리는 문장이 모두 되돌리지는 않습니다.** 지운 객체를 다시 만들면 id, 이력, 연결은 복구되지 않고 첫 상태에서 시작합니다. 확실히 되돌리려면 [트랜잭션](/schema/api/session#트랜잭션) 안에서 합니다.

Console 의 연결 서랍은 여러 객체를 연결할 때 이미 연결된 것이 있는지 먼저 봅니다.

```text
expand bus 1234.5678.9012.3456 from relationship "EBOM" select rel id from.id to.id dump | limit 2000;
```

## 스키마 수정

타입, 속성, 관계를 화면에서 고치면 **바뀐 것만** `mod` 문장으로 만듭니다.

| 하는 일 | 문장 |
| --- | --- |
| 타입에 속성 더하고 빼기 | `mod type "MyPart" add attribute "MyWeight" remove attribute "MyOld";` |
| 정책에 타입 더하고 빼기 | `mod policy "MyPartPolicy" add type "MyPart";` `... remove type "MyPart";` |
| 속성의 선택값, 기본값 | `mod attribute "MyColor" add range = "GREEN" remove range = "BLUE" default "GREEN";` |
| 관계의 허용 타입 | `mod relationship "EBOM" from add type "MyPart" remove type "Part";` |
| 관계의 개수, 복사 규칙 | `mod relationship "EBOM" to cardinality one revision float clone none;` |
| 등록 정보 | `mod type "MyPart" remove property "version" add property "version" value "R2026x";` |

- 어느 타입이 어느 정책을 쓰는지는 타입이 아니라 **정책** 에서 고칩니다.
- `all` 을 허용하던 관계를 몇 타입으로 좁힐 때는 `remove type all` 을 먼저 적고, 그 밖에는 `add` 를 먼저 적습니다.
- 절의 전체 목록은 [attribute](/schema/api/admin-schema#attribute), [type](/schema/api/admin-schema#type), [relationship](/schema/api/admin-schema#relationship) 에 있습니다.

### 수정하기 전에 영향 확인

저장하기 전에 이미 있는 데이터가 몇 건이나 영향을 받는지 셉니다. 직접 `mod` 를 쓸 때도 먼저 실행해 볼 만합니다.

| 수정할 내용 | 먼저 실행할 문장 |
| --- | --- |
| 타입에서 속성 빼기 | `eval expr "count TRUE" on temp query bus "MyPart" * * where "attribute[MyWeight] != ''";` |
| 정책에서 타입 빼기 | `eval expr "count TRUE" on temp query bus "MyPart" * * where "policy == 'MyPartPolicy'";` |
| 속성의 선택값 줄이기 | `eval expr "count TRUE" on temp query bus * * * where "attribute[MyColor] != '' && attribute[MyColor] != 'RED'";` |
| 관계의 허용 타입 줄이기 | `eval expr "count TRUE" on temp query bus * * * where "from[EBOM] == True && !(type.kindof[MyPart] == TRUE)";` |
| 관계에서 속성 빼기 | `query connection type "EBOM" limit 1001 where "attribute[MySeq] != ''" select id dump;` |

- 셋째 문장은 남길 값이 `RED` 하나일 때입니다. 남길 값마다 `!= '값'` 을 이어 적습니다.
- 넷째 문장은 `from` 쪽을 `MyPart` 로 좁힐 때 이미 어긋난 객체를 셉니다. `type.kindof[...]` 은 하위 타입까지 봅니다.
- `* * *` 로 세는 문장은 모든 객체를 보므로 오래 걸립니다.
- 마지막 문장은 행을 받아 세고 1000개가 넘으면 "1000개 넘음" 으로만 보여 줍니다. `eval expr 'count TRUE' on query connection ...` 으로 세어도 됩니다 ([count TRUE](/schema/api/eval#count-true)).

## 트랜잭션 알림

| 화면 | 문장 |
| --- | --- |
| 확인 창의 "트랜잭션 시작 후 실행" | `start transaction;` 을 먼저 보내고 그 문장을 보냄 |
| 알림 표시줄의 commit, abort 버튼 | `commit transaction;` `abort transaction;` |
| 시간이 지나 자동으로 끝냄 | `abort transaction;` |

- 트랜잭션을 열어 두면 그 안에서 고친 객체를 다른 세션이 고치지 못합니다. 그래서 작업 없이 1분이 지나면 알리고, 2분이 더 지나면 자동으로 `abort` 합니다. 시간은 설정에서 바꿀 수 있습니다.
- 도구는 서버에 묻지 않고 **보낸 문장을 보고** 트랜잭션이 열렸는지 판단합니다. 프로그램이나 파일 안에서 연 트랜잭션은 알지 못합니다. 직접 확인하려면 `print transaction;` 을 씁니다 ([트랜잭션](/schema/api/session#트랜잭션)).
- 세션을 다시 연결하거나 실행을 중단하면 열린 트랜잭션은 되돌려집니다.

## 자동 완성 후보

콘솔에서 입력하는 자리마다 뜨는 후보도 문장으로 받습니다.

| 입력하는 자리 | 후보를 받는 문장 |
| --- | --- |
| 타입, 정책, 관계 이름 | `list type;` `list policy;` `list relationship;` |
| 객체 이름, 리비전 | [이름과 리비전 후보](#이름과-리비전-후보) |
| `print bus 객체id select` 뒤의 속성 | `print bus 객체id select type dump;` 로 타입을 알아낸 뒤 `print type "MyPart" select attribute;` |
| `expand ... select rel` 뒤의 속성 | `print relationship "EBOM" select attribute;` |
| 새 객체의 정책 | `print type "MyPart" select policy;` |
| 새 객체의 vault | `list vault;` |
| `help` 다음 낱말 | `help all;` |

버튼과 `/` 명령이 넣어 주는 문장도 있습니다.

| 버튼, 명령 | 넣는 문장 |
| --- | --- |
| temp | `temp query bus * * *` |
| print | `print bus * * *` (`*` 자리를 채워서 실행) |
| expand | `expand bus * * * from relationship * recurse to 2 select bus id current` |
| `/count`, count | `eval expr "count TRUE" on temp query bus * * *` |
| +where | `where "attribute[???] == '???'"` (`???` 자리를 채워서 실행) |
| +limit | `limit 0 orderby id select name id description` |
| verb | `verb on;` 명령마다 결과 메시지를 봄 ([verbose](/schema/api/program#verbose)) |
| `/jpo` | `insert prog C:/work/MyPartUtil_mxJPO.java;` ([insert program](/schema/api/program#insert-program)) |

`limit 0` 은 개수를 제한하지 않는다는 뜻으로 씁니다. <Badge type="danger" text="검증 필요" /> 큰 타입에서는 `0` 을 `100` 같은 수로 바꿔 실행합니다.

## 실행 전에 막거나 묻는 것

콘솔에 입력한 문장은 그대로 보냅니다. 다만 아래는 먼저 막거나 묻습니다.

| 문장 | 도구가 하는 일 |
| --- | --- |
| `delete`, `disconnect`, `promote`, `demote`, `unlock`, `clear`, `run`, `execute program` | 실행할지 묻고, 트랜잭션 밖이면 "트랜잭션 시작 후 실행" 을 함께 권함 |
| `mod ... remove`, `mod ... revoke`, `mod ... name` | 위와 같음 |
| `trigger off`, `history off` | 위와 같음. 세션 동안 꺼진 채로 있으니 `trigger on`, `history on` 으로 되돌리라고 알림 ([트리거, 이력 끄기](/schema/api/session#트리거-이력-끄기)) |
| 따옴표 짝이 안 맞는 문장 | 보내지 않음. 보내면 뒤의 명령까지 문자열로 묶여 세션이 멈춤 |
| `tcl` | Graph 콘솔은 보내지 않음. Console 은 `exit` 로 닫은 것만 보냄. `tcl` 안에서는 결과가 끝난 때를 알 수 없음 ([tcl](/schema/api/program#tcl)) |
| 비밀번호가 있는 문장 | 보내지만 화면에는 `****` 로 보이고 명령 기록에는 남기지 않음 |
| 끝에 `;` 가 없는 문장 | `;` 를 붙여서 보냄 |

데이터를 고치는 문장인데 묻지 않고 바로 보내는 것도 많습니다. `mod bus 객체id "MyColor" "BLUE";` 는 확인 창이 뜨지 않으므로, 여러 건을 고칠 때는 `start transaction;` 을 먼저 실행합니다.
