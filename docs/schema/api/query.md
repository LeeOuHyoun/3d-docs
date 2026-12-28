# 찾기 (temp query, query connection) <Badge type="info" text="원본 분석" />

조건에 맞는 객체나 연결을 찾아 목록으로 받습니다. 객체의 id 를 이미 알면 [print bus](/schema/api/print#print-bus), 연결을 따라가며 읽을 때는 [expand bus](/schema/api/expand), 개수만 필요하면 [eval expr](/schema/api/eval) 를 씁니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이름으로 찾기 | `temp query bus 'MyPart' 'MP-0000001' * select id current dump;` |
| 이름 앞부분으로 찾기 | `temp query bus 'MyPart' 'MP-00*' * select id dump;` |
| 상태로 찾기 | `temp query bus 'MyPart' * * where "current == 'Release'" select id dump;` |
| 최신 리비전만 찾기 | `temp query bus 'MyPart' * * where "revision == last" select id dump;` |
| 최근에 수정한 순서로 10건 | `temp query bus 'MyPart' * * limit 10 orderby -modified select modified owner dump;` |
| 여러 타입에서 찾기 | `temp query bus 'MyPart,MyDoc' * * where "owner == 'userA'" select id dump;` |
| 연결 찾기 | `query connection type 'EBOM' where "attribute[Quantity] > 10" select id from.name to.name dump;` |

## temp query bus

**문법**

```text
temp query [!expand] bus 타입 이름 리비전
    [vault 볼트] [owner 사용자]
    [where "조건"]
    [limit 개수] [orderby [+ | -]항목]
    [into set 집합 | onto set 집합]
    [select 항목 ...] [dump [구분자]] [recordsep 구분자] [tcl | json] [output 파일];
```

| 절 | 뜻 |
| --- | --- |
| `타입 이름 리비전` | 찾을 [패턴](/schema/api/syntax#이름-패턴). `*` 는 아무거나, 쉼표로 여러 개. 셋 다 꼭 적음 |
| `!expand` | 하위 타입을 빼고 적은 타입만 찾음. 안 쓰면 **하위 타입까지** 찾음 |
| `vault 볼트` | 찾을 vault 를 좁힘. 쉼표로 여러 개 |
| `owner 사용자` | 소유자를 좁힘. `where "owner == 'userA'"` 와 같은 조건 |
| `where "조건"` | [where 식](/schema/api/where) |
| `limit 개수` | 그 수만큼만 받음 |
| `orderby 항목` | 정렬할 [select 항목](/schema/api/select). `-` 를 붙이면 큰 것부터, `+` 를 붙이거나 부호가 없으면 작은 것부터. `limit` 과 함께 쓰면 전체를 정렬한 뒤 앞에서부터 자르는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `into set 집합` | 결과를 화면 대신 [집합](/schema/api/set) 에 넣음. `onto` 는 있던 것에 더함 |
| `select` 부터 끝까지 | [결과를 정하는 절](/schema/api/output) |

- `select` 앞의 절은 순서를 바꿔도 됩니다. OOTB 도 `limit ... where` 와 `where ... limit` 을 섞어 씁니다.
- **`select` 뒤에는 `limit`, `where`, `orderby` 를 쓰지 않습니다.** `dump` 가 나올 때까지는 모두 읽을 항목 이름으로 봅니다.
- 결과를 나눠 받는 `size 개수` 도 문법에 있습니다.
- `temp query businessobject` 로 길게 써도 됩니다.

**예**

```text
temp query bus 'MyPart' * *
    vault 'eService Production'
    where "current == 'Release' && attribute[MyColor] == 'RED'"
    limit 100
    select id attribute[MyWeight] owner
    dump |;
```

차례로 속성 값에 `RED` 가 들어 있는 것, 상위 부품이 없는 것, 정해진 기간에 만든 것을 찾습니다.

```text
temp query bus 'MyPart' * * where "attribute[MyColor] ~~ '*RED*'" select id dump |;
temp query bus 'MyPart' * * where "to[EBOM] == FALSE" select id owner dump |;
temp query bus 'MyPart' * * where "originated >= '12/01/2026' && originated < '01/01/2027'" select id originated dump |;
```

타입을 모를 때는 `*` 로 찾습니다. 모든 타입을 보므로 이름이나 이름의 앞부분을 꼭 함께 적습니다.

```text
temp query bus * 'MP-0000001' * select id current policy dump |;
```

### 결과

한 행이 객체 하나입니다. **앞 세 열은 언제나 타입, 이름, 리비전** 이고 select 값은 네 번째 열부터 나옵니다. 아래는 맨 앞 예문의 결과입니다.

```text
MyPart|MP-0000001|1|1234.5678.9012.3456|1.5|userA
MyPart|MP-0000002|1|2345.6789.0123.4567|2.0|userB
```

| 쓰는 형태 | 객체 하나의 결과 |
| --- | --- |
| <code>select id dump &#124;</code> | <code>MyPart&#124;MP-0000001&#124;1&#124;1234.5678.9012.3456</code> |
| `select id dump` | `MyPart,MP-0000001,1,1234.5678.9012.3456` |
| <code>dump &#124;</code> (select 없음) | <code>MyPart&#124;MP-0000001&#124;1</code> |
| select, dump 둘 다 없음 | `MyPart MP-0000001 1` |
| `select id` (dump 없음) | `businessobject MyPart MP-0000001 1` 행 아래에 `id = 1234.5678.9012.3456` 행 |

- 하위 타입의 객체는 첫 번째 열에 **자기 타입 이름** 이 나옵니다. `'Part'` 로 찾아도 `MyPart` 로 나옵니다.
- 찾은 것이 없으면 빈 결과입니다. 오류가 아닙니다.
- 읽을 권한이 없는 객체는 나오지 않습니다. <Badge type="danger" text="검증 필요" />
- 값이 여러 개인 select 를 쓰면 그 행의 열이 늘어납니다. **값이 여러 개일 수 있는 항목은 맨 뒤에 하나만** 둡니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)).

### 많이 찾을 때

- 먼저 `limit 10` 을 붙여 원하는 객체가 나오는지 확인하고, [개수](/schema/api/eval#count-true) 를 센 다음 전체를 받습니다.
- select 는 찾은 객체마다 모두 계산합니다. 연결을 여러 번 따라가는 항목은 꼭 필요할 때만 넣습니다 ([성능](/schema/api/where#성능)).
- 타입, 이름, `vault` 로 좁힐 수 있는 조건은 `where` 보다 그 자리에 먼저 적습니다. `* * *` 에 `where` 만 붙이면 서버의 모든 객체를 훑습니다.
- 결과를 파일로 받으려면 끝에 `output 'C:/work/parts.txt'` 를 붙입니다 ([output](/schema/api/output#output)).

### querytrigger

`querytrigger` 를 붙이면 서버에 등록된 `ValidateQuery` 프로그램이 조회 전에 실행되어 찾는 조건을 검사하거나 바꿉니다. 그 프로그램이 없으면 조회만 합니다. 트리거를 꺼 두어도 이 절이 있으면 실행됩니다.

```text
temp query bus * * * querytrigger vault 'eService Production' limit 10;
```

## query connection

연결을 찾습니다. 양 끝 객체의 값도 `from.`, `to.` 로 함께 읽습니다.

**문법**

```text
query connection [type 관계] [vault 볼트]
    [from 객체id] [to 객체id]
    [where "조건"] [limit 개수]
    [select 항목 ...] [dump [구분자]] [recordsep 구분자] [tcl | json];
```

| 절 | 뜻 |
| --- | --- |
| `type 관계` | 관계 이름이나 패턴. `rel`, `relationship` 으로 써도 같음 |
| `vault 볼트` | **from 쪽 객체** 의 vault 로 좁힘. to 쪽만 그 vault 에 있는 연결은 안 나옴 |
| `from 객체id`, `to 객체id` | from 쪽, to 쪽이 이 객체인 연결만 |
| `where "조건"` | 연결의 값으로 거름. `attribute[Quantity] > 10`, `from.current == 'Release'` |

**예**

```text
query connection type 'EBOM' where "attribute[Quantity] > 10"
    select id from.name to.name attribute[Quantity] dump |;
query connection type 'EBOM' from 1234.5678.9012.3456 to 2345.6789.0123.4567 select id dump;
query connection type 'EBOM' where "from.current == 'Release' && to.current != 'Release'"
    select from.name to.name to.current dump |;
```

**결과**

한 행이 연결 하나이고 **첫 번째 열은 언제나 관계 이름** 입니다. select 값은 두 번째 열부터 나옵니다. 아래는 첫째 문장의 결과입니다.

```text
EBOM|5678.1234.9012.3456|MP-0000001|MP-0000002|12.0
```

- 객체 하나의 연결만 볼 때는 [expand bus](/schema/api/expand) 나 `print bus ... select from[EBOM].id` 를 씁니다. `query connection` 은 그 관계의 연결 전체에서 찾습니다.
- 두 객체가 이어져 있는지만 볼 때는 [연결이 있는지만 보기](/schema/api/expand#연결이-있는지만-보기) 를 봅니다.

## 저장한 query

찾는 조건에 이름을 붙여 저장해 두고 다시 실행합니다. 저장한 query 는 만든 사용자의 것입니다. 한 번만 찾을 때는 `temp query` 를 씁니다.

```text
add query 'MyReleasedParts' bus 'MyPart' * * vault 'eService Production' where "current == 'Release'";
evaluate query 'MyReleasedParts' limit 50;
evaluate query 'MyReleasedParts' into set 'MySet';
list query;
print query 'MyReleasedParts';
delete query 'MyReleasedParts';
```

| 명령 | 하는 일 |
| --- | --- |
| `add query 이름 bus 타입 이름 리비전 ...` | 저장. 절은 `temp query` 와 같음 |
| `evaluate query 이름 [limit 개수]` | 실행. `eval query` 로 줄여 씀 |
| `evaluate query 이름 over set A into set B` | 집합 A 안에서만 찾아 집합 B 에 넣음 |
| `modify query 이름 ...`, `copy query 이름 새이름 [overwrite]` | 고치기, 복사 |
| `list query`, `print query 이름`, `delete query 이름` | 목록, 내용, 지우기 |

- 결과는 `temp query` 처럼 한 행이 객체 하나입니다.
- 코드에서는 저장한 query 대신 `temp query` 나 `DomainObject.findObjects` 를 씁니다. 저장한 query 는 만든 사용자에게만 있어 다른 사용자가 실행하면 찾지 못하고, 찾는 조건이 소스에 보이지 않습니다.

## JPO 에서

```java
String out = MqlUtil.mqlCommand(context,
        "temp query bus $1 $2 $3 where $4 select $5 dump $6",
        typeName, "*", "*", "current == 'Release'", "id", "|");
for (String line : out.split("\n")) {
    if (line.isEmpty()) continue;
    StringList cols = FrameworkUtil.split(line, "|");
    String objectId = cols.get(3);
}
```

찾은 것이 없으면 `out` 은 빈 문자열이고, `\n` 으로 나누면 빈 문자열 하나가 든 배열이 됩니다. 그래서 빈 행을 건너뜁니다.

`DomainObject.findObjects` 가 같은 일을 하고 결과를 `MapList` 로 줍니다 ([객체 조회](/jpo/api/read)). OOTB 는 이쪽을 더 많이 씁니다.
