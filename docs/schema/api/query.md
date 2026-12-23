# 조회 명령 <Badge type="info" text="원본 분석" />

객체, 연결, admin 객체를 읽는 명령입니다. 모두 `select` 로 읽을 값을 고르고 `dump` 로 값만 받습니다. 결과 모양은 OOTB 코드가 결과를 몇 번째 칸으로 나눠 읽는지와 코드에 남은 결과 예시로 정리했습니다.

## 명령 한눈에

| 명령 | 하는 일 | 대표 형태 |
| --- | --- | --- |
| `print bus` | 객체 하나의 값 | `print bus 객체id select current owner dump` |
| `print connection` | 연결 하나의 값 | `print connection 연결id select type from.id to.id dump` |
| `temp query bus` | 조건으로 객체 찾기 | `temp query bus 'Part' '*' '*' where "..." select id dump` |
| `expand bus` | 연결을 따라 펼치기 | `expand bus 객체id from rel 'EBOM' recurse to 1 select bus id dump` |
| `eval expr` | 개수 세기, 식 계산 | `eval expr 'count TRUE' on temp query bus 'Part' '*' '*' where "..."` |
| `list 관리객체` | admin 객체 이름 목록 | `list type 'XX*' select name dump` |
| `print 관리객체` | admin 객체 정의 | `print policy 'MyPartPolicy' select state dump` |

OOTB 코드에서 가장 많이 쓰는 것은 `print bus` (약 400 곳), `temp query bus` (약 170 곳), `print connection` (약 100 곳) 순서입니다.

## select, dump, recordsep

모든 조회 명령이 같이 씁니다.

| 절 | 하는 일 |
| --- | --- |
| `select 항목 ...` | 읽을 값. 항목은 [select 표현식](/schema/api/select) |
| `dump 구분자` | 이름표 없이 값만 구분자로 이어서 출력. 구분자를 빼면 쉼표 |
| `recordsep 구분자` | 결과가 여러 줄일 때 줄 사이 (기본은 줄바꿈) 를 구분자로 바꿈. `temp query`, `expand`, `list` 에 씀 |
| `tcl`, `output 파일` | 서버 help 문법에는 있음. OOTB 코드는 쓰지 않음 |

구분자는 값에 나오지 않을 글자로 고릅니다. OOTB 는 `|` 를 가장 많이 쓰고 `~` 도 씁니다. MQL 창이나 파일에서 `dump #` 처럼 그냥 적으면 `#` 부터 주석이 되므로 `#` 은 따옴표로 감쌉니다 (`dump '#'`).

### dump 가 없을 때

`dump` 를 빼면 사람이 읽는 꼴로 나옵니다. 첫 줄은 객체를 가리키는 머리 줄이고, 그 아래에 `select식 = 값` 줄이 select 순서대로 나옵니다. 값이 여러 개면 같은 select 줄이 값마다 반복됩니다. 코드에서 나눠 읽기 어려우므로 코드에서는 `dump` 를 씁니다.

```text
(머리 줄)
current = Release
from[EBOM].to.name = MP-0000002
from[EBOM].to.name = MP-0000003
```

머리 줄의 글자 모양과 들여쓰기는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

### 값이 여러 개인 select

`dump` 를 쓰면 첫 select 의 값이 전부 나온 뒤 다음 select 의 값이 나옵니다. 값이 번갈아 섞이지 않습니다.

```text
print bus 1234.5678.9012.3456 select from[EBOM].to.name from[EBOM].to.current dump |;
MP-0000002|MP-0000003|Release|In Work
```

OOTB 는 위 결과를 반으로 나눠 이름과 상태를 맞춥니다. 두 select 의 값 수가 같을 때만 맞으므로, 값이 여러 개인 select 는 따로 읽거나 하나만 맨 뒤에 둡니다.

## print bus

객체 하나의 값을 읽습니다. 객체는 id 로도, type name revision 으로도 가리킵니다.

```text
print bus 1234.5678.9012.3456 select current owner dump |;
print bus 'MyPart' 'MP-0000001' '1' select id dump;
```

```text
Release|userA
1234.5678.9012.3456
```

| 쓰는 꼴 | 결과 |
| --- | --- |
| <code>select 값1 값2 dump &#124;</code> | <code>값1&#124;값2</code> 한 줄 |
| `select 값1 값2 dump` | `값1,값2` 한 줄 |
| `select 값1 값2` (dump 없음) | 머리 줄과 `select식 = 값` 줄들 |

- OOTB 는 거의 다 id 로 가리킵니다 (약 390 곳, type name revision 은 약 30 곳).
- `print businessobject` 로 길게 써도 됩니다.
- 객체가 없으면 결과 대신 오류가 나는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> JPO 에서는 MQL 오류가 `FrameworkException` 이 됩니다 ([MqlUtil](/jpo/mql-util)).

## print connection

연결 하나의 값을 읽습니다. 연결은 연결 id 로 가리키거나, 양 끝 객체와 관계 이름으로 가리킵니다.

```text
print connection 5678.1234.9012.3456 select type from.id to.id attribute[Quantity] dump |;
print connection bus 1234.5678.9012.3456 to 2345.6789.0123.4567 relationship 'EBOM' select id dump;
```

결과 모양은 `print bus` 와 같습니다. 연결 id 는 `from[EBOM].id` select 나 `expand bus ... select rel id` 로 얻습니다.

## temp query bus

조건에 맞는 객체를 찾습니다.

```text
temp query bus 'MyPart' '*' '*'
    vault 'eService Production'
    where "current == 'Release'"
    limit 100
    select id attribute[MyWeight]
    dump |;
```

| 절 | 하는 일 |
| --- | --- |
| `type name revision` | 찾을 패턴. `*` 를 쓸 수 있고, type 은 쉼표로 여러 개 (`'Part,Document'`) |
| `vault V` | vault 로 좁힘. 쉼표로 여러 개 |
| `where "식"` | 조건. [where 식](/schema/api/where) |
| `limit n` | 최대 건수 |
| `select ...` / `dump` / `recordsep` | 위 공통 절 |
| `size n` | 결과를 나눠 받는 크기. 공식 문서에만 있고 OOTB 코드는 쓰지 않음 |

- OOTB 에서도 절 순서가 제각각입니다 (`vault ... limit ... where`, `where ... limit ... select ... dump`).
- 기본으로 자식 type 까지 찾는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> OOTB 는 자식 type 을 빼고 싶을 때 `temp query !expand bus ...` 를 씁니다.
- 많이 찾을 때는 `where` 만으로 id 를 찾고 값은 나중에 읽는 편이 빠릅니다 ([where 식의 성능](/schema/api/where#성능)).

### 결과

한 줄에 객체 하나이고, **앞 세 칸은 언제나 type, name, revision** 입니다. select 값은 넷째 칸부터 나옵니다.

| 쓰는 꼴 | 한 줄 |
| --- | --- |
| <code>select id dump &#124;</code> | <code>MyPart&#124;MP-0000001&#124;1&#124;1234.5678.9012.3456</code> |
| `select id dump` | `MyPart,MP-0000001,1,1234.5678.9012.3456` |
| <code>select dump &#124;</code> (항목 없음) | <code>MyPart&#124;MP-0000001&#124;1</code> |
| select, dump 없음 | `MyPart MP-0000001 1` (공백으로 구분) |
| <code>select id dump &#124; recordsep ~</code> | 객체 사이가 줄바꿈 대신 `~` |

- select, dump 를 모두 빼면 공백으로 나뉘므로 type 이름에 공백이 있으면 자르기 어렵습니다.
- 값이 여러 개인 select 는 같은 줄의 칸을 늘립니다. 그래서 **값이 여러 개일 수 있는 select 는 맨 뒤에 하나만** 둡니다. Dassault 코드 주석에 있는 규칙입니다.

```java
String out = MqlUtil.mqlCommand(context, "temp query bus $1 $2 $3 where $4 select $5 dump $6",
        typeName, "*", "*", "current == 'Release'", "id", "|");
for (String line : out.split("\n")) {
    StringList cols = FrameworkUtil.split(line, "|");
    String objectId = cols.get(3);
}
```

## expand bus

객체에서 연결을 따라 펼칩니다. BOM 이나 분류 트리를 읽을 때 씁니다.

```text
expand bus 1234.5678.9012.3456
    from relationship 'EBOM'
    type 'Part'
    recurse to 1
    select bus id current
    select rel attribute[Quantity]
    dump |;
```

| 절 | 하는 일 |
| --- | --- |
| `from` / `to` / 없음 | 방향. `from` 은 이 객체가 from 쪽인 연결 (자식 쪽), `to` 는 to 쪽인 연결 (부모 쪽), 없으면 양쪽 |
| `relationship R` / `rel R` | 따라갈 관계. 여러 개는 `rel 'EBOM,Part Specification'` |
| `type T` | 반대편 객체의 type |
| `recurse to n` | n 단계까지 |
| `recurse to all`, `recurse to end` | 끝까지. 둘의 차이는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" /> |
| `select bus ...` | 반대편 객체의 값 |
| `select rel ...` | 연결의 값. `select relationship` 도 씀 |
| `where "식"` | 바로 앞의 `select bus` 또는 `select rel` 쪽을 거름 <Badge type="danger" text="검증 필요" /> |
| `terse` | 반대편 type, name, revision 대신 객체 id 한 칸 |
| `limit n` | 최대 건수 |
| `dump` / `recordsep` | 위 공통 절 |

- `recurse` 를 빼면 한 단계만 펼치는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 연결만 거르는 따로 된 절은 OOTB 에 없습니다. 연결은 `select rel ... where "..."` 로 거릅니다.

### 결과

한 줄에 연결 하나입니다.

```text
1|EBOM|to|Part|MP-0000002|1|2345.6789.0123.4567|Release|2
```

| 칸 | 값 |
| --- | --- |
| 1 | 단계. 1 이 바로 연결된 객체 |
| 2 | 관계 이름 |
| 3 | 방향 (`to` / `from`) |
| 4, 5, 6 | 반대편 객체의 type, name, revision. `terse` 면 객체 id 한 칸 |
| 그 뒤 | `select bus` 값, 그다음 `select rel` 값 |

- `from` 으로 펼친 결과의 셋째 칸이 `to` 인 예가 OOTB 코드 주석에 있습니다. 반대편 객체가 연결의 어느 쪽에 있는지를 나타내는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- OOTB 의 예는 모두 `select bus` 를 `select rel` 앞에 씁니다. 순서를 바꾸면 칸 순서도 바뀌는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- `terse` 를 쓰면 `1|EBOM|to|2345.6789.0123.4567|...` 처럼 넷째 칸이 객체 id 입니다.

### 연결이 있는지만 보기

```text
expand bus 1234.5678.9012.3456 to rel 'EBOM' terse limit 1;
```

결과가 비어 있지 않으면 그 관계의 부모가 있습니다. OOTB 가 이렇게 씁니다.

## eval expr

결과 줄 대신 계산한 값 하나를 받습니다. 개수만 필요할 때 `temp query` 대신 씁니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' '*' '*' where "current == 'Release'";
eval expr 'count TRUE' on expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all;
eval expr 'maximum originated' on temp query bus 'MyPart' '*' '*';
eval expr "current == 'Release'" on bus 1234.5678.9012.3456;
```

| 대상 | 결과 |
| --- | --- |
| `on temp query bus ...` | `count TRUE` 면 개수 숫자 (`42`) |
| `on expand bus ...` | `count TRUE` 면 펼친 줄 수 <Badge type="danger" text="검증 필요" /> |
| `on query connection type R where "..."` | 조건에 맞는 연결 수 |
| `on bus 객체id` | 조건식이면 `TRUE` / `FALSE` |
| `maximum originated` | 가장 늦은 생성 일시 |

- `eval expr` 와 `evaluate expression` 이 같습니다. `count TRUE`, `count true` 모두 쓰입니다.
- JPO 에서는 결과를 바로 `Integer.parseInt` 로 바꿉니다.

## list, print (admin 객체)

```text
list type 'XX*';
list attribute 'XX*' where "type == 'string'" select name default dump |;
list role * where "isanorg";
print type 'MyPart' select attribute derived dump |;
print policy 'MyPartPolicy' select state dump |;
```

| 명령 | 받는 절 |
| --- | --- |
| `list 종류 [이름패턴]` | `where`, `select`, `dump`, `recordsep`. 이름 패턴은 빼도 되고 쉼표로 여러 개 |
| `print 종류 이름` | `select`, `dump`. `where` 는 없음 |

- `list` 결과는 한 줄에 admin 객체 하나입니다.
- `print 종류 이름` 에 select 를 빼면 정의 전체가 사람이 읽는 꼴로 나옵니다. 정의를 옮겨 적을 때 씁니다.
- 종류별로 읽을 수 있는 값은 [select 표현식의 admin 객체](/schema/api/select#admin-객체) 에 있습니다.
