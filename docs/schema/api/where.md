# where 식 <Badge type="info" text="원본 분석" />

조건에 맞는 객체나 연결만 남기는 식입니다. `temp query bus`, `expand bus`, `list` 의 `where`, select 안의 `[관계|조건]`, JPO 의 `findObjects`, `getRelatedObjects` 가 모두 같은 식을 씁니다.

```text
temp query bus 'MyPart' '*' '*'
    where "current == 'Release' && attribute[MyColor] == 'RED'"
    select id dump |;
```

## 쓰는 곳

| 쓰는 곳 | 거르는 것 | 예 |
| --- | --- | --- |
| `temp query bus ... where` | 찾은 객체 | `where "current == 'Release'"` |
| `expand bus ... select bus ... where` | 반대편 객체 | `select bus id where "current != 'Obsolete'"` |
| `expand bus ... select rel ... where` | 연결 | `select rel id where "attribute[MySeq] == 1"` |
| `list 관리객체 ... where` | admin 객체 | `list person * where "assignment.org == 'Company A'"` |
| select 안의 <code>관계[이름&#124;조건]</code> | 그 관계의 연결 | <code>from[EBOM&#124;to.type == 'Part'].to.name</code> |
| policy 의 `filter` | 권한을 줄 객체 | `filter 'owner == context.user'` ([Policy](/schema/policy)) |
| JPO `findObjects`, `getRelatedObjects` | 객체 (busWhere), 연결 (relWhere) | [객체 조회](/jpo/api/read) |

`expand bus` 의 `where` 는 바로 앞의 `select bus` 또는 `select rel` 에 붙어 그쪽을 거르는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

## 기본 형태

`select식 연산자 값` 을 `&&`, `||` 로 잇습니다.

```text
current == 'Release'
attribute[MyColor] == 'RED' && revision == last
(type.kindof[Part] == TRUE) || (type.kindof[Document] == TRUE)
```

| 규칙 | 설명 |
| --- | --- |
| 왼쪽 | select 식 (`current`, `attribute[MyColor]`, `to[EBOM].from.id` ...). [select 표현식](/schema/api/select) 을 그대로 씀 |
| 값 | 글자는 `'...'` 또는 `"..."` 로 감쌈. 숫자, `TRUE` / `FALSE`, 공백 없는 낱말은 따옴표 없이도 씀 |
| 공백 | 연산자 앞뒤 공백은 있어도 없어도 됨 (`revision==last`) |
| 괄호 | OOTB 는 조건마다 괄호로 묶음. `&&` 와 `||` 를 섞을 때는 괄호로 순서를 정함 |
| 대괄호 안 이름 | 공백이 있어도 그대로 씀 (`attribute[Route Base Purpose]`) |
| 속성 값 | `attribute[MyColor]` 와 `attribute[MyColor].value` 둘 다 씀 |

## 비교

| 연산자 | 뜻 | 예 |
| --- | --- | --- |
| `==` | 같음 | `current == 'Release'` |
| `!=` | 다름 | `current != 'Closed'` |
| `<`, `>`, `<=`, `>=` | 크기 비교 (숫자, 날짜) | `attribute[MySeq] >= 10` |

## 글자 패턴

| 연산자 | 뜻 | 예 |
| --- | --- | --- |
| `~~` | `*` 와일드카드로 맞춤. 대소문자를 가리지 않음 | `name ~~ 'MP-*'` |
| `!~~` | `~~` 의 반대 | `name !~~ '*_OLD'` |
| `~=` | `*` 와일드카드로 맞춤. 대소문자를 가림 | `name ~= const'MP-*'` |
| `match`, `smatch` | 와일드카드로 맞춤. 어느 쪽이 대소문자를 가리는지는 원본마다 달라 정하지 못했습니다 <Badge type="danger" text="검증 필요" /> | `attribute[MyColor] match '*RED*'` |
| `matchlist` | 값이 목록 중 하나와 맞음. 목록과 구분자를 따로 씀 | `current matchlist 'Release,Obsolete' ','` |
| `smatchlist` | `matchlist` 와 같은 꼴. 차이는 대소문자로 보입니다 <Badge type="danger" text="검증 필요" /> | `to.name smatchlist 'userA,userB' ','` |

- `*` 는 패턴 연산자에서만 와일드카드입니다. OOTB 검색은 값에 `*` 가 있으면 `~~` 나 `~=` 를, 없으면 `==` 를 고릅니다. `==` 에서는 `*` 를 글자 그대로 비교하는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- `?` 도 한 글자 와일드카드로 보입니다. <Badge type="danger" text="검증 필요" />
- `matchlist` 의 반대는 `!(current matchlist 'Release,Obsolete' ',')` 처럼 괄호째 `!` 를 붙입니다.
- 같은 select 를 `||` 로 여러 번 잇는 것보다 `matchlist` 가 빠릅니다. OOTB 가 성능 때문에 바꿔 쓴 곳이 있습니다.

### 검색 화면의 "포함", "시작" 을 식으로

| 화면 조건 | 식 |
| --- | --- |
| 포함 | `name ~= const"*MP*"` |
| 시작 | `name ~= const"MP*"` |
| 끝 | `name ~= const"*MP"` |
| 같음 | `name == const"MP-0000001"` |
| 다름 | `name != const"MP-0000001"` |

OOTB 검색 화면이 사용자 입력을 이렇게 바꿉니다. 대소문자를 가리지 않으려면 `~=` 대신 `~~` 를 씁니다.

## 논리

| 연산자 | 뜻 | 예 |
| --- | --- | --- |
| `&&` | 그리고. `AND`, `and` 도 씀 | `current == 'Release' && revision == last` |
| <code>&#124;&#124;</code> | 또는. `or` 도 씀 | <code>(current == 'A') &#124;&#124; (current == 'B')</code> |
| `!` | 아님 | `!(to[EBOM].from.id == '1234')`, `!to[EBOM]` (EBOM 이 없음) |

OOTB 는 거의 모두 `&&`, `||` 를 씁니다. 낱말 형태 (`AND`, `or`) 는 드뭅니다.

## const

값 앞에 `const` 를 붙이면 그 값을 글자 그대로 비교하는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> `last`, `TRUE` 처럼 식에서 뜻이 있는 낱말이나 사용자가 입력한 값을 비교할 때 붙입니다. `const'Active'`, `const"Active"`, `const "Active"` 세 꼴이 모두 쓰입니다.

```text
current == const'Active'
name ~~ const"*bolt*"
```

## 자주 쓰는 조건

| 하고 싶은 일 | 식 |
| --- | --- |
| 상태로 거르기 | `current == 'Release'`, `current != 'Obsolete'` |
| 최신 리비전만 | `revision == last` |
| 어떤 type 이거나 그 자식 | `type.kindof[Part] == TRUE` |
| 속성 값 | `attribute[MyColor] == 'RED'` |
| 속성이 비었음 / 안 비었음 | `attribute[MyColor] == ''` / `attribute[MyColor] != ''` |
| 관계가 있음 / 없음 | `from[EBOM] == True` / `to[EBOM] == False`, `!to[EBOM]` |
| 연결된 객체 조건 | `to[EBOM].from.id == '1234.5678.9012.3456'` |
| 소유자 | `owner == 'userA'`, `owner == context.user` |
| 읽기 권한이 있는 것만 | `current.access[read] == TRUE` |
| interface 가 붙은 것 | `interface[MyInterface] == TRUE` |
| 여러 값 중 하나 | `current matchlist 'Release,Obsolete' ','` |
| 기간 | `originated >= '12/01/2026' && originated < '12/02/2026'` |

- 상태, type, 속성 이름은 화면 이름이 아니라 실제 이름입니다. 코드에서는 [심볼릭 이름](/schema/#심볼릭-이름) 으로 바꾼 값을 넣습니다.
- `TRUE`, `True`, `true` 와 따옴표 친 `'TRUE'` 가 모두 쓰입니다.
- JPO 에서는 `context.user` 대신 `context.getUser()` 값을 이어 붙이는 곳이 더 많습니다.

## 값이 여러 개인 select

`from[EBOM].to.name == 'A'` 처럼 값이 여러 개 나오는 select 는 그중 하나라도 맞으면 참이 되는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> policy 의 `filter` 에서는 그렇게 동작한다는 회사 스크립트 기록이 있습니다.

::: warning policy filter 에서는 [관계|조건] 안에 속성을 못 씁니다
<code>from[Object Route&#124;attribute[Route Base State] != 'Ad Hoc']</code> 처럼 select 안의 조건에 `attribute[...]` 를 넣으면 policy `filter` 에서는 오류 (`#1500175`) 가 납니다. 같은 식이 `print bus`, `temp query` 의 select 에서는 됩니다. 회사 스크립트에 따옴표 방식을 바꿔 가며 시험한 기록이 있습니다.
:::

## 날짜

OOTB 는 날짜를 `MM/dd/yyyy` 로, 시간까지 줄 때는 `MM/dd/yyyy hh:mm:ss AM` 꼴로 넣습니다.

```text
originated >= '12/01/2026' && originated < '12/02/2026'
modified > '12/01/2026 12:00:00 AM'
```

- 하루를 고를 때 OOTB 는 끝 날짜에 하루를 더하고 `<` 로 비교합니다.
- 서버의 날짜 입력 형식 설정을 따르는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> JPO 에서는 화면 날짜를 `eMatrixDateFormat` 으로 서버 형식으로 바꿔서 넣습니다.

## JPO 에서 값 넣기

**사용자가 입력한 값은 식 안의 값 자리에 `$` 인자로 넣습니다.** 그 값은 명령으로 해석되지 않고 글자 그대로 비교됩니다. 공식 문서가 권하는 방법입니다.

```java
String out = MqlUtil.mqlCommand(context,
        "temp query bus $1 $2 $3 where 'owner == $4' select $5 dump $6",
        typeName, "*", "*", userName, "id", "|");
```

OOTB 에서 가장 흔한 꼴은 Java 에서 만든 식 전체를 `$` 인자 하나로 넘기는 것입니다. 이때 `$4` 는 식을 한 덩어리로 넘길 뿐이라 식 안의 값은 직접 따옴표로 감쌉니다.

```java
String where = "current == 'Release' && attribute[" + attrColor + "] == 'RED'";
String out = MqlUtil.mqlCommand(context, "temp query bus $1 $2 $3 where $4 select $5 dump $6",
        typeName, "*", "*", where, "id", "|");
```

식에 이어 붙인 값에 `'` 가 들어갈 수 있으면 OOTB 처럼 `\` 를 `\\` 로, `'` 를 `\'` 로 바꾸고 식 앞에 `escape` 를 붙입니다.

```java
String safe = value.replace("\\", "\\\\").replace("'", "\\'");
String where = "escape attribute[" + attrTitle + "] == '" + safe + "'";
```

명령 전체에 붙이는 `escape` 는 [세션 명령](/schema/api/session) 에 있습니다.

## 성능

- 찾을 객체가 많을 때는 `where` 만으로 id 를 먼저 찾고, 값은 그 id 들로 `DomainObject.getInfo` 를 한 번 불러 읽습니다. 공식 문서는 `temp query` 가 찾은 객체 전부에 select 를 계산한 뒤 `where` 를 적용한다고 설명합니다.
- 같은 select 를 `||` 로 여러 번 잇는 대신 `matchlist` 를 씁니다.

## 프로그램 결과로 거르기

`program[JPO이름 -method 메서드 ${OBJECTID}] == true` 처럼 where 에서 JPO 를 부를 수 있습니다. OOTB 마이그레이션 코드가 찾은 객체마다 JPO 를 불러 id 를 파일에 적는 데 씁니다. 객체마다 JPO 가 돌아서 느리므로 일회성 작업에만 씁니다.

```text
temp query bus 'Document' '*' '*' vault 'eService Production' limit 1000
    where "program[XX_MyMigration -method writeOID ${OBJECTID}] == true";
```
