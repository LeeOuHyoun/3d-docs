# 연결 따라 펼치기 (expand bus) <Badge type="info" text="원본 분석" />

객체 하나에서 연결을 따라가며 이어진 객체를 줄줄이 받습니다. BOM 을 내려가거나, 이 부품이 어디에 쓰였는지 올라가거나, 붙은 문서를 볼 때 씁니다. 찾는 조건으로 객체를 모으는 일은 [temp query bus](/schema/api/query#temp-query-bus) 가 합니다.

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| 바로 아래 자식 | `expand bus 객체id from rel 'EBOM' select bus id dump;` |
| 끝까지 내려가기 | `expand bus 객체id from rel 'EBOM' recurse to all select bus id dump;` |
| 이 부품이 쓰인 곳 | `expand bus 객체id to rel 'EBOM' select bus id dump;` |
| 맨 위 조립품만 | `expand bus 객체id to rel 'EBOM' recurse to end select bus id dump;` |
| 자식과 수량 | `expand bus 객체id from rel 'EBOM' select bus id select rel attribute[Quantity] dump;` |
| 붙은 문서만 | `expand bus 객체id from rel * type 'Document' select bus id dump;` |
| 연결이 있는지만 보기 | `expand bus 객체id to rel 'EBOM' terse limit 1;` |

## 문법

```text
expand bus 객체
    [from | to] [relationship 관계] [type 타입]
    [recurse to 단계 | recurse to all | recurse to end]
    [preventduplicates] [limit 개수] [terse]
    [into set 집합 | onto set 집합]
    [select bus 항목 ... [where "조건"]]
    [select rel 항목 ... [where "조건"]]
    [dump [구분자]] [recordsep 구분자] [tcl | json] [output 파일];
```

| 절 | 뜻 |
| --- | --- |
| `객체` | 시작할 객체 **하나**. id 또는 타입 이름 리비전. `*` 는 쓸 수 없음 |
| `from`, `to` | 따라갈 [방향](#방향). 안 쓰면 양쪽 |
| `relationship 관계` | 따라갈 관계. `rel` 로 줄여 씀. 쉼표로 여러 개, `*` 패턴도 됨. 안 쓰면 모든 관계 |
| `type 타입` | 반대편 객체의 타입. 쉼표로 여러 개 |
| `recurse to ...` | 몇 [단계](#단계) 까지 갈지. 안 쓰면 한 단계 |
| `preventduplicates` | 같은 객체가 여러 곳에 있어도 한 번만 |
| `limit 개수` | 그 수만큼만 받음 |
| `terse` | 반대편 객체를 타입 이름 리비전 대신 id 한 칸으로 |
| `select bus`, `select rel` | 반대편 **객체** 에서 읽을 값, **연결** 에서 읽을 값 |
| `where` | 바로 앞의 `select bus` 또는 `select rel` 을 거름. [거르기](#거르기) |
| `into set 집합` | 찾은 객체를 [집합](/schema/api/set) 에 넣음. `onto` 는 있던 것에 더함 |

- `select businessobject`, `select relationship` 으로 길게 써도 됩니다.
- `limit` 과 `terse` 는 `select` 앞이나 `dump` 뒤에 둡니다. `select rel id limit 10` 처럼 쓰면 `limit` 을 읽을 항목으로 보고 `Unknown field name 'limit'` 오류가 납니다.
- 설정(Configuration) 이 있는 제품 구조에서 쓰는 `filter 필터`, `activefilters`, `reversefilters`, `fixedpoints 연결id`, `withroots` 와, `recurse to rel`, `preventduplicates expression 식`, 결과를 나눠 받는 `size 개수` 도 문법에 있습니다.

## 방향

연결에는 앞(from)과 뒤(to)가 있습니다. `from` 은 "이 객체가 앞쪽인 연결", `to` 는 "이 객체가 뒤쪽인 연결" 을 따라갑니다.

```text
   조립품  ──── EBOM ────▶  부품
  (from 쪽)               (to 쪽)

expand bus 조립품 from rel 'EBOM'   →  부품 (자식)
expand bus 부품   to   rel 'EBOM'   →  조립품 (부모)
```

- 방향을 안 쓰면 부모와 자식이 함께 나옵니다. BOM 을 볼 때는 꼭 적습니다.
- 관계마다 어느 쪽이 앞인지는 `print relationship 'EBOM' select fromtype totype dump |` 로 봅니다.

## 단계

| 쓰는 꼴 | 받는 것 |
| --- | --- |
| (안 씀) | 바로 이어진 한 단계 |
| `recurse to 2` | 두 단계까지 모두 |
| `recurse to all` | 끝까지 모두. `recurse to 0` 도 같음 |
| `recurse to end` | 끝까지 가되 **맨 끝 객체만**. `to` 방향이면 맨 위 조립품, `from` 방향이면 맨 아래 부품 |

- 방향과 관계를 모두 안 쓰고 `recurse to all` 을 쓰지 않습니다. 문서, 결재, 사람까지 이어진 모든 연결을 양쪽으로 따라가 아주 오래 걸립니다.
- 처음에는 `recurse to 1` 이나 `limit 100` 으로 보고 넓힙니다.

## 거르기

`where` 는 바로 앞의 `select` 에 딸립니다. 객체의 값으로 거르려면 `select bus` 뒤에, 연결의 값으로 거르려면 `select rel` 뒤에 적습니다. 식은 [where 식](/schema/api/where) 과 같습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all
    select bus id current where "current != 'Release'"
    select rel attribute[Quantity] where "attribute[Quantity] > 1"
    dump |;
```

- 읽을 값 없이 거르기만 할 때는 항목을 비우고 `where` 만 씁니다: `select bus where "current == 'Release'"`.
- 여러 단계를 펼칠 때 조건에 안 맞는 객체의 **아래쪽은 더 따라가지 않는** 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 중간 조립품이 걸러지면 그 밑의 부품도 빠질 수 있으니, 전체에서 고르려면 모두 받은 뒤 거릅니다.
- `type` 도 반대편 객체를 거릅니다. 하위 타입도 맞는 것으로 봅니다.

## 결과

한 줄에 연결 하나입니다. 앞 여섯 칸은 언제나 같고 그 뒤로 `select bus` 값, `select rel` 값이 나옵니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all
    select bus id current select rel attribute[Quantity] dump |;
```

```text
1|EBOM|to|MyPart|MP-0000002|1|2345.6789.0123.4567|Release|2.0
2|EBOM|to|MyPart|MP-0000003|1|3456.7890.1234.5678|In Work|1.0
```

| 칸 | 값 |
| --- | --- |
| 1 | 단계. 1 이 바로 이어진 객체 |
| 2 | 관계 이름 |
| 3 | 반대편 객체가 연결의 어느 쪽인지. `from` 으로 내려가면 `to`, `to` 로 올라가면 `from` |
| 4, 5, 6 | 반대편 객체의 타입, 이름, 리비전 |
| 7 부터 | `select bus` 값들, 그다음 `select rel` 값들. 문장에도 이 순서로 적음 |

- `terse` 를 쓰면 4, 5, 6 칸 대신 객체 id 한 칸이 옵니다: `1|EBOM|to|2345.6789.0123.4567|...`
- 여러 단계를 펼치면 한 객체의 자식이 그 객체 바로 다음 줄부터 나옵니다. 앞 줄보다 단계가 1 크면 앞 줄의 자식입니다. 부모를 확실히 알아야 하면 `select rel from.id to.id` 를 함께 읽습니다.
- 같은 객체가 두 곳에 있으면 두 번 나옵니다.
- 하위 관계의 연결도 함께 나옵니다. 둘째 칸에는 그 연결의 실제 관계 이름이 옵니다.
- 이어진 것이 없으면 빈 결과입니다.

`dump` 를 안 쓰면 단계만큼 들여 쓴 줄로 나옵니다. 눈으로 볼 때 편합니다.

```text
1  EBOM  to  MyPart MP-0000002 1
    id = 2345.6789.0123.4567
  2  EBOM  to  MyPart MP-0000003 1
      id = 3456.7890.1234.5678
```

## 자주 쓰는 문장

**BOM 을 위치와 수량까지.**

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all
    select bus id current policy
    select rel id attribute[Quantity] attribute[Find Number]
    dump | output 'C:/work/bom.txt';
```

**쓰인 곳을 맨 위까지.** `recurse to all` 은 중간 조립품까지, `recurse to end` 는 맨 위만 줍니다.

```text
expand bus 1234.5678.9012.3456 to rel 'EBOM' recurse to all select bus id dump |;
expand bus 1234.5678.9012.3456 to rel 'EBOM' recurse to end select bus id dump |;
```

**무엇이 붙어 있는지 처음 볼 때.** 관계 이름을 모르면 한 단계만 모두 봅니다.

```text
expand bus 1234.5678.9012.3456 limit 100;
```

**여러 관계를 한 번에.**

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM,Part Specification' select bus id dump |;
```

**들어가는 부품을 겹치지 않게 모으기.**

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all preventduplicates select bus id dump |;
```

### 연결이 있는지만 보기

첫 줄 하나만 받아 비었는지 봅니다.

```text
expand bus 1234.5678.9012.3456 to rel 'EBOM' terse limit 1;
```

- 결과가 비어 있지 않으면 그 관계의 부모가 있습니다.
- 객체 하나라면 `print bus 객체id select to[EBOM] dump` 도 됩니다. 연결이 있으면 `TRUE` 가 옵니다.

## 자주 하는 실수

- **`expand bus 'MyPart' * *` 처럼 `*` 를 씁니다.** 시작 객체는 하나여야 해서 `No business object` 오류가 납니다. 먼저 `temp query bus` 로 id 를 찾습니다.
- **칸을 처음부터 세어 읽습니다.** select 를 바꾸면 뒤쪽 칸이 밀립니다. 값이 여러 개일 수 있는 항목은 맨 뒤에 하나만 둡니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)).
- **`select id` 만 씁니다.** `bus` 나 `rel` 을 적어 객체의 id 인지 연결의 id 인지 분명히 합니다.

## JPO 에서

`DomainObject.getRelatedObjects` 가 같은 일을 하고 결과를 `MapList` 로 줍니다 ([객체 조회](/jpo/api/read)). OOTB 는 MQL `expand` 보다 이쪽을 훨씬 많이 씁니다. MQL 이 필요하면 이렇게 부릅니다.

```java
String out = MqlUtil.mqlCommand(context,
        "expand bus $1 from rel $2 recurse to $3 select bus $4 select rel $5 dump $6",
        objectId, relEBOM, "1", "id", "attribute[Quantity]", "|");
```
