# MQL 문법과 조회 <Badge type="info" text="원본 분석" />

MQL (Matrix Query Language) 은 3DSpace 의 명령 언어입니다. 스키마 정의(`add type` ...)도, 데이터 조작(`add bus` ...)도, 조회(`print`, `temp query`, `expand`)도 모두 MQL 입니다. 파일로 저장해 실행하는 `.mql` 과 JPO(서버에서 실행되는 자바 프로그램)의 `MqlUtil.mqlCommand(...)` 가 같은 문법을 씁니다.

이 페이지는 처음 읽는 짧은 입문입니다. 명령마다 쓰는 절, 예, 결과 모양은 [MQL 명령 사양](/schema/api/) 에 있고, 바로 복사해 쓸 문장은 [하고 싶은 일로 찾기](/schema/api/recipes) 에 있습니다.

샘플: [01_attribute_type.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/SchemaSample/01_attribute_type.mql) (attribute, type 정의), [02_policy.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/SchemaSample/02_policy.mql) (policy 정의)

## 기본 규칙

| 규칙 | 설명 |
| --- | --- |
| 끝 | 명령 하나는 `;` 로 끝남. 그 전까지는 여러 줄로 나눠 써도 됨 |
| 따옴표 | 이름은 `'...'` 또는 `"..."`. 공백이 있는 이름(`'EC Part'`)은 반드시 감쌈 |
| 주석 | 줄 맨 앞이나 **공백 뒤** 의 `#` 부터 줄 끝까지. 그래서 `dump #` 은 구분자가 아니라 주석이 됨. 구분자는 `dump \|` 를 씀 |
| 줄임말 | `mod` = `modify`, `del` = `delete`, `rel` / `relation` = `relationship`, `bus` = `businessobject` |
| 대소문자 | 명령과 절 이름은 가리지 않음 (`add Trigger Delete Check`, `type String`). 타입, 속성 같은 이름과 값은 가림. 가리지 않게 설정한 서버도 있음 |
| 한글 | 파일의 문자 인코딩이 서버와 다르면 값이 깨짐. 확실하지 않으면 주석에만 씀 |

따옴표, 이름 패턴, 줄임말, 오류 읽는 법까지 모두 [문장 쓰는 법](/schema/api/syntax) 에 있습니다.

## 명령 형태

```text
동사 객체종류 '이름' [절 ...];
```

| 동사 | 용도 | 예 |
| --- | --- | --- |
| `add` | 만들기 | `add type 'MyPart' derived 'Part';` |
| `modify` (`mod`) | 고치기. `add` / `remove` 로 목록 항목을 넣고 뺌 | `mod type 'MyPart' add attribute 'MyColor';` |
| `copy` | 복사. 제품이 기본으로 제공하는(OOTB) 정의를 고치기 전에 백업할 때 씀 | `copy policy 'EC Part' 'EC Part_OOTB';` |
| `delete` (`del`) | 삭제 | `del attribute 'MyColor';` |
| `list` | 이름 목록 | `list type 'XX*';` |
| `print` | 정의 전체 또는 select 한 값 | <code>print type 'MyPart' select attribute dump &#124;;</code> |

객체 종류는 `attribute`, `type`, `policy`, `relationship`, `role`, `rule`, `command`, `menu`, `table`, `form`, `channel`, `portal`, `program`, `person` 등입니다. 종류가 달라도 같은 문장은 [관리 객체 공통](/schema/api/admin) 에 있습니다.

### property

property 는 관리 객체에 붙이는 이름과 값의 쌍입니다. 버전 정보를 적거나 심볼릭 이름을 등록할 때 씁니다 ([property](/schema/api/admin#property)).

```text
add property type_MyPart on program eServiceSchemaVariableMapping.tcl to type 'MyPart';
mod type 'MyPart' property version value 'R2025x';
```

## list 와 print

```text
list type 'XX*';
list role '*_PRJ';
list role 'XXMy*' select name description dump |;

print type 'MyPart';
print attribute 'MyColor' select range dump |;
print attribute 'MyColor' select property[installer].value dump;
print policy 'MyPartPolicy' select state dump |;
print person 'userA' select assignment dump |;
```

| 절 | 뜻 |
| --- | --- |
| 이름 패턴 | `*` 와일드카드 |
| `where '식'` | 조건 |
| `select 항목 ...` | 읽을 값. 없으면 정의 전체를 사람이 읽는 형태로 출력 |
| `dump 구분자` | select 결과를 항목 이름 없이 값만 이어 한 줄로 출력. 코드에서 나누기 쉬움 |
| `recordseparator 구분자` | 여러 건일 때 건 사이 구분자 (`recordsep`) |
| `output 파일` | 결과를 파일로 |

## 업무 객체(business object) 명령

업무 객체(business object)와 연결을 다루는 명령입니다. 이관(migration) 파일은 대부분 `add bus`, `mod bus`, `connect bus` 로 이루어집니다. 절 전체는 [bus](/schema/api/bus), [connection](/schema/api/connection) 에 있습니다.

```text
add bus 'MyPart' 'MP-0000001' '1'
    policy 'MyPartPolicy'
    vault  'eService Production'
    description 'Migration data'
    MyColor 'RED'
    MyWeight '1.5';

mod bus 'MyPart' 'MP-0000001' '1' MyColor 'BLUE';

connect bus 'MyPart' 'MP-0000001' '1'
    relationship 'XXRelMyPartToMyDoc'
    to 'MyDoc' 'MD-0000001' '1'
    MySeq '1';
```

| 명령 | 설명 |
| --- | --- |
| `add bus T N R policy P vault V 속성 값 ...` | 생성. attribute 는 `이름 값` 을 이어 씀 |
| `mod bus T N R 속성 값 ...` | attribute 수정. id 를 알면 `mod bus 객체id ...` |
| `mod bus ... owner 사용자`, `type 새타입`, `name N revision R` | 소유자 / type / 이름과 리비전 변경 |
| `mod bus ... add interface I` / `remove interface I` | interface(나중에 덧붙이는 속성 묶음) 붙이기 / 떼기 |
| `mod bus ... add history 'event' comment '...'` | 이력 남기기 |
| `connect bus T N R relationship REL to T2 N2 R2 [속성 값 ...]` | 연결. `from` 을 쓰면 방향 반대 |
| `mod connection 연결id 속성 값` | 연결 attribute 수정 |
| `disconnect bus ... relationship REL to ...` | 연결 해제 |
| `del bus T N R` | 삭제 |
| `promote bus id` / `demote bus id` | 다음 state 로 승급 / 이전 state 로 강등 |

::: tip preserve
JPO 에는 `connect bus $1 preserve relationship ...` 처럼 `preserve` 를 붙인 호출이 있습니다. `DomainRelationship.connect(context, fromId, relName, toId, true)` 도 안에서 `connect businessobject $1 preserve relationship $2 to $3` 를 실행합니다. 이어도 from 쪽 객체의 수정 일시(`modified`)를 바꾸지 않습니다 ([preserve](/schema/api/connection#preserve)).
:::

## 조회

### print bus

객체 하나의 값을 읽습니다. 코드에서 가장 많이 쓰는 MQL 입니다.

```text
print bus 'MyPart' 'MP-0000001' '1' select id current owner attribute[MyColor] dump |;
print bus 12345.67890.12345.67890 select from[XXRelMyPartToMyDoc].to.name dump |;
```

### temp query bus

조건에 맞는 객체를 찾습니다. type, name, revision 자리에 `*` 를 쓸 수 있습니다.

```text
temp query bus 'MyPart' '*' '*'
    vault 'eService Production'
    where "current == 'Release' && attribute[MyColor] == 'RED'"
    limit 100
    select id name attribute[MyWeight]
    dump | recordsep ,;
```

| 절 | 뜻 |
| --- | --- |
| `T N R` | type, name, revision 패턴. 적은 type 의 하위 type 도 함께 찾음 |
| `vault V` | vault 로 좁히기 |
| `where "식"` | 조건 |
| `limit n` | 최대 건수 |
| `select ...` / `dump` / `recordsep` | `print` 와 같음 |

개수만 필요하면 [eval expr](/schema/api/eval) 로 셉니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' '*' '*' where "current == 'Release'";
```

### expand bus

객체 하나에서 시작해 연결을 따라가며 이어진 객체를 읽습니다(전개). BOM(부품 구성표)이나 하위 분류처럼 트리를 읽을 때 씁니다.

```text
expand bus 'MyPart' 'MP-0000001' '1'
    from relationship 'XXRelMyPartToMyDoc'
    recurse to 1
    select bus id name
    where "current == 'Release'"
    select rel attribute[MySeq]
    dump |;
```

| 절 | 뜻 |
| --- | --- |
| `from` / `to` | 방향. 이 객체가 from 쪽인 연결만 / to 쪽인 연결만. 없으면 양쪽 |
| `relationship R1,R2` | 따라갈 관계 |
| `type T` | 반대편 객체의 type |
| `recurse to n` / `recurse to all` | 몇 단계까지 |
| `select bus ...` / `select rel ...` | 반대편 객체 값 / 연결 값 |
| `where "식"` | 바로 앞이 `select bus` 면 반대편 객체, `select rel` 이면 연결을 거름 |
| `terse` | 반대편 type / name / revision 대신 객체 id 하나를 출력 |
| `limit n` | 최대 건수 |

출력은 한 행에 연결 하나이고, 단계, 관계, 방향, 반대편 type / name / revision, select 값이 차례로 나옵니다 ([expand bus 의 결과](/schema/api/expand#결과)). 방향은 나온 객체가 연결의 어느 쪽인지입니다. 그래서 `from` 으로 전개하면 `to` 로 나옵니다. 코드에서는 `dump` 구분자로 잘라 씁니다. JPO 에서는 MQL `expand` 보다 같은 일을 하는 `getRelatedObjects` 를 훨씬 많이 씁니다. `temp query` 도 `findObjects` 로 대신하는 경우가 많습니다.

### select 표현식

`print`, `temp query`, `expand`, policy `filter` 에서 같이 씁니다.

| 식 | 값 |
| --- | --- |
| `id`, `type`, `name`, `revision` | 기본 정보 |
| `policy`, `current`, `owner`, `vault` | policy, 현재 state, 소유자, vault |
| `attribute[MyColor]` | attribute 값 |
| `type.kindof[Part]` | Part 이거나 그 하위 type 이면 `TRUE` |
| `from[REL].to.name` | 이 객체가 from 쪽인 REL 연결에서 반대편 객체의 이름 |
| `to[REL].from.id` | 이 객체가 to 쪽인 REL 연결에서 반대편 객체의 id |
| `to[REL].from.current` | 반대편 객체의 state |
| `current.access` | 로그인 사용자가 이 객체에 가진 권한 |
| `state[Release].actual` | 그 state 에 들어간 날짜 |

## 실행 환경

파일로 실행할 때 앞에 붙이는 명령입니다.

```text
verb on;
set context user 'adminUser' password '********' role 'ctx::VPLMProjectLeader.Company Name.MySpace';
trace type mql filename 'my_migration.log';
run 'C:\work\MyColor.mql';
trace off;
```

| 명령 | 설명 |
| --- | --- |
| `verb on` | 명령마다 성공했는지 실패했는지 메시지를 보여 줌 ([verbose](/schema/api/program#verbose)) |
| `set context user ... role 'ctx::역할.조직.협업 공간'` | 실행 사용자와 보안 컨텍스트. 권한은 이 역할, 조직, 협업 공간으로 따짐 ([set context](/schema/api/context#set-context)) |
| `trace type mql filename ...` / `trace off` | 그 사이 실행한 MQL 을 파일에 남김 ([trace](/schema/api/program#trace)) |
| `run 파일` | 다른 `.mql` 파일을 이어서 실행 ([run](/schema/api/program#run)) |

지금 누구로 접속해 있는지는 `print context;` 로 봅니다 ([print context](/schema/api/context#print-context)).

::: warning 비밀번호를 파일에 남기지 않기
저장소에 커밋하는 파일에는 `set context ... password` 처럼 비밀번호를 적지 않습니다. 실행할 때 직접 `set context` 를 입력합니다.
:::

## Java 에서 MQL 호출하기

```java
String result = MqlUtil.mqlCommand(context,
        "temp query bus $1 $2 $3 where $4 select $5 dump $6",
        typeName, "*", "*", "current == 'Release'", "id", "|");

String states = MqlUtil.mqlCommand(context,
        "print policy $1 select $2 dump $3", policyName, "state", "|");
```

- `$1`, `$2` ... 자리에 인자가 차례로 들어갑니다. 값은 값으로만 읽히므로 공백이 있는 이름도 따옴표 없이 그대로 전달합니다 ([JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기)).
- 사용자가 입력한 값을 문자열 이어 붙이기로 명령에 넣지 않습니다. 값이 명령으로 해석될 수 있습니다.
- type, policy, state 이름은 `PropertyUtil.getSchemaProperty` 로 얻은 값을 전달합니다. [심볼릭 이름](/schema/#심볼릭-이름)
