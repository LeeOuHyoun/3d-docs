# where 식 (조건) <Badge type="info" text="원본 분석" />

조건에 맞는 객체나 연결만 남기는 식입니다. `temp query`, `expand`, `list` 의 `where`, select 안의 조건, `eval expr` 의 조건식, JPO 의 `findObjects` 와 `getRelatedObjects` 가 모두 **같은 식** 을 씁니다.

```text
temp query bus 'MyPart' * *
    where "current == 'Release' && attribute[MyColor] == 'RED'"
    select id dump |;
```

## 한눈에 보기

| 하고 싶은 일 | 식 |
| --- | --- |
| 같음, 다름 | `current == 'Release'`, `current != 'Obsolete'` |
| 크기, 기간 | `attribute[MyWeight] >= 10`, `originated >= '12/01/2026'` |
| 문자열이 들어 있음 (대소문자 안 가림) | `name ~~ '*bolt*'` |
| 문자열이 들어 있음 (대소문자 가림) | `name ~= '*BOLT*'` |
| 여럿 중 하나 | `current matchlist 'Release,Obsolete' ','` |
| 비었음, 비어 있지 않음 | `attribute[MyColor] == ''`, `attribute[MyColor] != ''` |
| 최신 리비전만 | `revision == last` |
| 이 타입이거나 하위 타입 | `type.kindof[Part] == TRUE` |
| 연결이 있음, 없음 | `from[EBOM] == TRUE`, `to[EBOM] == FALSE` |
| 내가 소유한 것 | `owner == context.user` |

## 쓰는 곳

| 쓰는 곳 | 거르는 것 | 예 |
| --- | --- | --- |
| [temp query bus](/schema/api/query#temp-query-bus) | 찾은 객체 | `where "current == 'Release'"` |
| [query connection](/schema/api/query#query-connection) | 찾은 연결 | `where "attribute[Quantity] > 1"` |
| [expand bus](/schema/api/expand#거르기) `select bus` 뒤 | 반대편 객체 | `select bus id where "current != 'Obsolete'"` |
| `expand bus` `select rel` 뒤 | 연결 | `select rel id where "attribute[MySeq] == 1"` |
| [list](/schema/api/admin#list) | 관리 객체 | `list type * where "attribute == 'MyColor'"` |
| select 안의 조건 | 그 관계의 연결 | <code>from[EBOM&#124;to.current == 'Release'].to.name</code> |
| [eval expr](/schema/api/eval#조건식), `evaluate[…]` | 참, 거짓 계산 | `eval expr "current == 'Release'" on bus 객체id;` |
| policy 의 `filter` | 권한을 줄 객체 | `filter 'owner == context.user'` ([권한](/schema/api/admin-policy#권한)) |
| JPO `findObjects`, `getRelatedObjects` | 객체 (busWhere), 연결 (relWhere) | [객체 조회](/jpo/api/read) |

- `expand bus` 의 `where` 는 **바로 앞에 쓴** `select bus` 또는 `select rel` 에만 적용됩니다. 객체와 연결을 모두 거르려면 `where` 를 각각 씁니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id where "current == 'Release'"
    select rel id where "attribute[Quantity] > 1"
    dump |;
```

## 기본 형태

```text
select식 연산자 값
select식 연산자 값 && select식 연산자 값
(조건) || (조건)
!(조건)
```

```text
current == 'Release'
attribute[MyColor] == 'RED' && revision == last
(type.kindof[Part] == TRUE) || (type.kindof[Document] == TRUE)
```

| 자리 | 쓰는 것 |
| --- | --- |
| 왼쪽 | [select 표현식](/schema/api/select) 그대로. `current`, `attribute[MyColor]`, `to[EBOM].from.id` |
| 오른쪽 | 문자열은 `'...'` 나 `"..."` 로 감쌈. 숫자, `TRUE`, `FALSE` 는 따옴표 없이도 됨 |
| 오른쪽에 select 식 | `revision == last`, `owner == context.user` 처럼 두 값을 서로 비교 |
| 대괄호 안 이름 | 공백이 있어도 따옴표 없이 그대로 (`attribute[Route Status]`) |

- 연산자 앞뒤 공백은 있어도 없어도 됩니다 (`revision==last`). 영어 단어로 된 연산자(`match`, `gt`)는 앞뒤에 공백을 둡니다.
- 전체 식을 `"..."` 로 감싸면 안의 값은 `'...'` 로 감쌉니다. 반대도 됩니다 ([따옴표](/schema/api/syntax#따옴표)).
- `TRUE`, `True`, `true`, `'TRUE'` 가 모두 쓰입니다.
- 참, 거짓을 주는 select 는 비교 없이 그것만 써도 됩니다: `!to[EBOM]`, `!hidden`.

## 비교

| 연산자 | 단어로 쓰면 | 뜻 | 예 |
| --- | --- | --- | --- |
| `==` | `eq` | 같음 | `current == 'Release'` |
| `!=` | `neq` | 다름 | `current != 'Obsolete'` |
| `>` | `gt` | 큼. 날짜면 더 늦은 때 | `attribute[MyWeight] > 10` |
| `>=` | `ge` | 크거나 같음 | `originated >= '12/01/2026'` |
| `<` | `lt` | 작음. 날짜면 더 이른 때 | `modified < '12/01/2026'` |
| `<=` | `le` | 작거나 같음 | `attribute[MySeq] <= 100` |

- `==` 는 대소문자를 가립니다. 가리지 않으려면 `~~` 를 씁니다.
- 숫자로 비교하려면 속성의 자료형이 `integer` 나 `real` 이어야 합니다. `string` 속성은 문자열 순서로 비교하므로 `'9'` 가 `'10'` 보다 큰 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 단위가 있는 속성은 저장된 기준 단위의 값으로 비교하는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

## 문자열 패턴

| 연산자 | 단어로 쓰면 | 대소문자 | 반대 |
| --- | --- | --- | --- |
| `~~` | `smatch` | **안 가림** | `!~~`, `nsmatch` |
| `~=` | `match` | **가림** | `!~=`, `nmatch` |

```text
name ~~ 'mp-*'
name ~= 'MP-*'
description ~~ '*bracket*'
name !~~ '*_OLD'
```

| 패턴 문자 | 뜻 |
| --- | --- |
| `*` | 아무 글자 여러 개 (없어도 됨) |
| `?` | 아무 글자 하나 |

- 패턴에는 `==` 를 쓰지 않습니다. `==` 는 `*` 를 와일드카드가 아니라 문자 그대로 비교하는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> OOTB 검색도 값에 `*` 나 `?` 가 있을 때만 `~~`, `~=` 를 고르고 없으면 `==` 를 씁니다.
- 앞부분이 정해진 패턴(`'MP-*'`)이 `'*001*'` 보다 빠를 가능성이 큽니다. 이름만으로 거를 때는 `where` 보다 `temp query` 의 이름 자리에 적습니다 ([이름 패턴](/schema/api/syntax#이름-패턴)).

**화면의 조건을 식으로**

| 화면 조건 | 식 |
| --- | --- |
| 포함 | `name ~~ '*MP*'` |
| 시작 | `name ~~ 'MP*'` |
| 끝 | `name ~~ '*MP'` |
| 같음, 다름 | `name == 'MP-0000001'`, `name != 'MP-0000001'` |

### matchlist (여럿 중 하나)

값이 목록 가운데 하나와 맞으면 참입니다. **목록과 구분자를 따로** 적습니다.

```text
select식 matchlist '값1,값2,값3' ','
select식 smatchlist '값1,값2,값3' ','
```

```text
current matchlist 'Release,Obsolete' ','
owner smatchlist 'usera,userb' ','
name matchlist 'MP-0001*,MP-0002*' ','
!(current matchlist 'Release,Obsolete' ',')
```

- `matchlist` 는 대소문자를 가리고 `smatchlist` 는 가리지 않습니다.
- 목록의 값에도 `*` 를 쓸 수 있습니다. OOTB 검색이 이렇게 씁니다.
- 값에 쉼표가 들어 있으면 구분자를 바꿉니다: <code>name matchlist 'A,1&#124;B,2' '&#124;'</code>.
- 구분자 뒤에 공백을 넣지 않습니다. `'Release, Obsolete'` 의 둘째 값은 앞에 공백이 붙은 문자열이 됩니다. <Badge type="danger" text="검증 필요" />
- 같은 select 를 `||` 로 여러 번 잇는 것보다 짧고 빠릅니다. OOTB 가 성능 때문에 바꿔 쓴 곳이 있습니다.
- 값이 수백 개면 나눠서 찾습니다. OOTB 는 한 목록에 256개나 500개까지만 넣습니다.

**값을 왼쪽에 쓰기.** 속성 하나에 `A|B|C` 처럼 여러 값이 이어져 있을 때, 그 안에 어떤 값이 있는지 보려면 값을 왼쪽에, 속성을 목록 자리에 적습니다.

```text
const 'BLUE' smatchlist attribute[MyColors] '|'
```

### 긴 문자열 (matchlong)

`matchlong`, `smatchlong` 과 반대인 `nmatchlong`, `nsmatchlong` 이 있습니다. OOTB 검색은 `description` 과 길이 제한이 254자를 넘는 속성에 이것을 씁니다. 대소문자 규칙은 `match`, `smatch` 와 같습니다.

```text
description smatchlong '*bracket*'
```

- 긴 문자열에 `~~` 를 쓰면 무엇이 달라지는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 긴 설명에 있는 문자열이 `~~` 로 안 찾아지면 `smatchlong` 으로 바꿔 봅니다.

## 논리

| 연산자 | 단어로 쓰면 | 뜻 | 예 |
| --- | --- | --- | --- |
| `&&` | `AND`, `and` | 그리고 | `current == 'Release' && revision == last` |
| <code>&#124;&#124;</code> | `OR`, `or` | 또는 | <code>(current == 'A') &#124;&#124; (current == 'B')</code> |
| `!` | `NOT`, `not` | 아님 | `!(to[EBOM].from.id == '1234.5678.9012.3456')` |

- `&&` 와 `||` 를 섞을 때는 **반드시 괄호로** 순서를 정합니다.
- `if (조건) then (값) else (값)` 으로 조건에 따라 다른 값을 만들 수 있습니다 ([조건식](/schema/api/eval#조건식)).

## const

값 앞에 `const` 를 붙이면 그 값을 **식이 아니라 문자열로만** 읽습니다. `const'값'`, `const"값"`, `const '값'` 세 형태가 모두 됩니다.

식에는 `last`, `current`, `owner`, `name`, `start` 같은 예약어가 수백 개 있습니다. 비교할 값이 우연히 예약어와 같으면 따옴표로 감싸도 select 식으로 읽힐 수 있습니다. 그때 `const` 를 붙입니다.

```text
attribute[MyColor] == const'Current'
name ~~ const"*bolt*"
current matchlist const'Active,Complete' ','
```

- **사용자가 입력한 값에는 언제나 붙입니다.** 어떤 값이 들어올지 모르기 때문입니다. OOTB 의 조건식 만들기 기능도 값이 예약어와 같으면 `const` 를 붙입니다. 이때 대소문자는 가리지 않습니다.
- 와일드카드는 그대로 동작합니다. `const` 는 `*` 를 막지 않습니다.
- 두 값을 서로 비교할 때는 붙이지 않습니다. `revision == const'last'` 는 최신 리비전이 아니라 이름이 문자열 `last` 인 리비전을 찾습니다.

## 자주 쓰는 조건

**객체**

| 하고 싶은 일 | 식 |
| --- | --- |
| 최신 리비전만 | `revision == last` |
| 최신이 아닌 것 | `revision != last` |
| 이 타입이거나 하위 타입 | `type.kindof[Part] == TRUE` |
| 이 타입만 (하위 타입 빼고) | `type == 'MyPart'` |
| 정책으로 | `policy == 'MyPartPolicy'` |
| 소유자, 협업 공간, 조직 | `owner == 'userA'`, `project == 'MyProject'`, `organization == 'MyCompany'` |
| 잠긴 것, 내가 잠근 것 | `locked == TRUE`, `locker == context.user` |
| 인터페이스가 붙은 것 | `interface[MyExtension] == TRUE` |
| 파일이 있는 것 | `format.hasfile == TRUE` |

**권한과 상태**

| 하고 싶은 일 | 식 |
| --- | --- |
| 내가 고칠 수 있는 것만 | `current.access[modify] == TRUE` |
| 어떤 상태에 들어간 일시로 | `state[Release].actual > '12/01/2026'` |
| 승인이 안 끝난 것 | <code>current.signature.signed == FALSE &#124;&#124; current.signature.rejected == TRUE</code> |

**연결**

| 하고 싶은 일 | 식 |
| --- | --- |
| 자식이 있음, 없음 | `from[EBOM] == TRUE`, `from[EBOM] == FALSE` |
| 상위 부품이 없는 것 (최상위) | `to[EBOM] == FALSE` |
| 특정 부모 아래에 있는 것 | `to[EBOM].from.id == '1234.5678.9012.3456'` |
| 자식 가운데 폐기된 것이 있음 | `from[EBOM].to.current == 'Obsolete'` |
| 수량이 2 이상인 연결이 있음 | `from[EBOM].attribute[Quantity] >= 2` |
| 두 조건을 **같은 연결** 에 걸기 | <code>from[EBOM&#124;attribute[Quantity] &gt;= 2 &amp;&amp; to.current == 'Release'] == TRUE</code> |

**지금 로그인한 사람 (`context`)**

| 식 | 값 |
| --- | --- |
| `context.user` | 로그인한 사용자 이름 |
| `context.user.object` | 사용자와 이름이 같은 객체 (Person 객체). `.` 뒤에 그 객체의 select 를 이어 씀 |
| `context.user.object[Person]` | 이름이 같은 객체가 여럿이면 타입으로 고름 |

```text
temp query bus 'MyPart' * * where "owner == context.user" select id current dump |;
```

- 상태, 타입, 속성은 화면에 보이는 이름이 아니라 **실제 이름** 입니다. 코드에서는 [심볼릭 이름](/schema/#심볼릭-이름) 으로 바꾼 값을 넣습니다.

## 값이 여러 개인 select

`from[EBOM].to.current` 처럼 값이 여러 개인 select 는 **하나라도 맞으면 참** 입니다.

| 식 | 뜻 |
| --- | --- |
| `from[EBOM].to.current == 'Obsolete'` | 자식 가운데 `Obsolete` 가 하나라도 있음 |
| `!(from[EBOM].to.current == 'Obsolete')` | `Obsolete` 인 자식이 하나도 없음 |
| `from[EBOM].to.current != 'Obsolete'` | `Obsolete` 가 아닌 자식이 하나라도 있음 <Badge type="danger" text="검증 필요" /> |
| `attribute == 'MyColor'` | 속성 목록에 `MyColor` 가 있음 (`list type * where`) |

- "하나도 없다" 는 `!=` 가 아니라 **`!( … == … )`** 로 씁니다. `!=` 로 쓰면 다른 상태의 자식이 하나만 있어도 참이 됩니다.
- 조건 두 개를 `&&` 로 이으면 서로 다른 연결이 하나씩 맞아도 참이 될 수 있습니다. 한 연결이 두 조건을 모두 만족해야 하면 대괄호 안에 함께 적습니다: <code>from[EBOM&#124;조건1 &amp;&amp; 조건2]</code>.

::: warning policy filter 에서는 [관계|조건] 안에 속성을 못 씁니다
<code>from[EBOM&#124;attribute[Quantity] == '1']</code> 처럼 select 안의 조건에 `attribute[...]` 를 넣으면 policy `filter` 에서는 오류 (`#1500175`) 가 납니다. 따옴표를 바꿔도 같습니다. 같은 식이 `print bus`, `temp query` 에서는 됩니다.
:::

## 날짜

날짜는 `월/일/연도`, 시간까지 줄 때는 `월/일/연도 시:분:초 AM` 형식으로 적습니다.

```text
originated >= '12/23/2026' && originated < '12/24/2026'
modified > '12/01/2026 12:00:00 AM'
state[Release].actual >= '12/01/2026' && state[Release].actual < '01/01/2027'
```

| 날짜 select | 뜻 |
| --- | --- |
| `originated`, `modified` | 생성 일시, 수정 일시 |
| `state[Release].actual` | 그 상태에 들어간 일시 ([일정](/schema/api/lifecycle#일정)) |
| `attribute[MyDate]` | 날짜 속성 (자료형 `date`, `timestamp`) |

- 하루를 고를 때는 **그날 이상, 다음 날 미만** 으로 씁니다. `<= '12/23/2026'` 은 23일 0시까지라 그날 낮에 만든 것이 빠집니다.
- 날짜를 적는 형식은 서버의 날짜 형식 설정을 따르는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 결과가 이상하면 `print bus 객체id select originated dump` 로 그 서버가 보여 주는 형식을 먼저 보고 같은 형식으로 적습니다.
- **오늘 날짜는 호출하는 쪽(JPO, tcl)에서 계산해 문자열로 넣습니다.** `$TODAY` 처럼 오늘을 뜻하는 키워드는 OOTB 에서 찾지 못했습니다. "7일 전" 도 같은 방법으로 넣습니다.

```java
SimpleDateFormat format = new SimpleDateFormat(eMatrixDateFormat.getEMatrixDateFormat(), Locale.US);
Calendar day = Calendar.getInstance();
day.add(Calendar.DATE, -7);
String where = "modified >= '" + format.format(day.getTime()) + "'";
```

## JPO 에서 값 넣기

**값을 `$` 인자로 넣습니다.** 식 안의 값 자리에 `$4` 를 적으면 그 값은 명령으로 읽히지 않습니다. 사용자가 입력한 값은 언제나 이렇게 넣습니다.

```java
String out = MqlUtil.mqlCommand(context,
        "temp query bus $1 $2 $3 where 'owner == $4' select $5 dump $6",
        typeName, "*", "*", userName, "id", "|");
```

**식 전체를 인자 하나로 전달합니다.** OOTB 에서 가장 흔한 형태입니다. 이때 식 안의 값은 직접 따옴표로 감쌉니다.

```java
String where = "current == 'Release' && attribute[" + attrColor + "] == 'RED'";
String out = MqlUtil.mqlCommand(context, "temp query bus $1 $2 $3 where $4 select $5 dump $6",
        typeName, "*", "*", where, "id", "|");
```

**이어 붙인 값에 `'` 가 있을 수 있으면** `\` 를 `\\` 로, `'` 를 `\'` 로 바꾸고 식 앞에 `escape` 를 붙입니다 ([escape](/schema/api/syntax#escape)).

```java
String safe = value.replace("\\", "\\\\").replace("'", "\\'");
String where = "escape attribute[" + attrTitle + "] == const'" + safe + "'";
```

## 성능

- **이름과 타입을 먼저 좁힙니다.** `temp query bus * * *` 에 `where` 만 거는 것보다 타입과 이름 패턴을 적는 편이 훨씬 빠릅니다.
- **찾을 것이 많으면 id 만 먼저 찾습니다.** 공식 가이드는 `temp query` 가 찾은 객체 전부에 select 를 계산한 뒤 `where` 를 적용한다고 설명합니다. 값은 찾은 id 로 `DomainObject.getInfo` 를 한 번 호출해 읽습니다.
- **`||` 를 여러 번 잇지 말고** `matchlist` 를 씁니다.
- **연결을 여러 단계 따라가는 조건은 느립니다.** 부모가 정해져 있으면 `temp query` 대신 [expand bus](/schema/api/expand) 로 그 부모에서 시작합니다.
- **개수만 필요하면** [count TRUE](/schema/api/eval#count-true) 를 씁니다.

## 프로그램 결과로 거르기

식에서 JPO 를 호출해 그 결과로 거를 수 있습니다. `${OBJECTID}` 자리에 지금 보는 객체의 id 가 들어갑니다.

```text
temp query bus 'MyPart' * * vault 'eService Production' limit 1000
    where "program[MyPartUtil -method isTarget ${OBJECTID}] == true"
    select id dump |;
```

```java
public String isTarget(Context context, String[] args) throws Exception {
    DomainObject part = DomainObject.newInstance(context, args[0]);
    return part.getInfo(context, "current").equals("In Work") ? "true" : "false";
}
```

- `${TYPE}` 도 쓸 수 있고, `-method 메서드` 뒤에 인자를 더 이어 적을 수 있습니다.
- **객체마다 JPO 가 한 번씩 실행됩니다.** 느리므로 이관 같은 일회성 작업에만 씁니다.
- select 자리에도 쓸 수 있습니다: `select program[MyPartUtil -method getLabel ${OBJECTID}]`.

## 주의

- **식을 감싼 따옴표와 안의 값을 감싼 따옴표를 다르게 씁니다.** 식을 `"..."` 로 감쌌으면 안의 값은 `'...'` 로 감쌉니다. 같은 따옴표를 쓰면 식이 중간에서 끝납니다.
- **같음은 `==` 로 씁니다.** `=` 하나만 쓰지 않습니다.
- **화면의 라벨이 아니라 실제 이름을 씁니다.** 상태가 화면에 "릴리스됨" 으로 보여도 식에는 `Release` 를 씁니다. 속성도 같습니다.
- **`where` 를 `dump` 뒤에 쓰지 않습니다.** `temp query` 는 `select` 앞에, `expand` 는 `select bus` 나 `select rel` 바로 뒤에 둡니다. 자세한 순서는 [query](/schema/api/query#temp-query-bus), [expand](/schema/api/expand#거르기) 에 있습니다.
- **결과가 비어 있으면 조건을 하나씩 확인합니다.** 조건을 하나씩 빼 보거나, 결과에 있어야 할 객체 하나로 `eval expr "조건" on bus 객체id;` 를 실행해 어느 조건이 `FALSE` 인지 찾습니다.
