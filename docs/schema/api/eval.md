# eval expr (개수, 최댓값, 조건 검사) <Badge type="info" text="원본 분석" />

찾은 줄을 받는 대신 **서버가 계산한 값 하나** 를 받는 명령입니다. 몇 개인지만 알면 될 때, 가장 늦은 날짜 하나만 필요할 때, 객체가 조건에 맞는지만 볼 때 씁니다. `temp query` 로 하면 줄을 모두 받아서 세어야 하지만 `eval expr` 는 숫자 하나만 옵니다.

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이 타입이 몇 개인가 | `eval expr 'count TRUE' on temp query bus 'MyPart' * *;` |
| 조건에 맞는 것이 몇 개인가 | `eval expr 'count TRUE' on temp query bus 'MyPart' * * where "current == 'Release'";` |
| 이 관계로 이어진 연결이 몇 개인가 | `eval expr 'count TRUE' on query connection type 'EBOM';` |
| 바로 아래 자식이 몇 개인가 | `eval expr 'count TRUE' on expand bus 객체id from rel 'EBOM';` |
| 가장 늦게 만든 것은 언제인가 | `eval expr 'maximum originated' on temp query bus 'MyPart' * *;` |
| 이 객체가 조건에 맞나 | `eval expr "current == 'Release'" on bus 객체id;` |

## 문법

영어는 그대로 치고 한글은 바꿔 넣습니다. `[ ]` 는 없어도 되는 부분입니다 ([표기 약속](/schema/api/syntax#표기-약속)).

```text
eval expr '식' on 대상;

대상:
    bus 객체
    relationship 연결id
    temp query [!expand] bus 타입 이름 리비전 [vault 볼트] [where "조건"] [limit 개수]
    query connection type 관계 [vault 볼트] [where "조건"]
    expand bus 객체 [from | to] [rel 관계] [type 타입] [recurse to 단계] [select bus where "조건"]
```

| 부분 | 뜻 |
| --- | --- |
| `eval` | `evaluate` 의 줄임말 |
| `expr` | `expression` 의 줄임말 |
| `'식'` | 계산할 식. 세는 식 (`count TRUE`), 고르는 식 (`maximum originated`), 조건식 (`current == 'Release'`) |
| `on 대상` | 어디에 대고 계산할지. 객체 하나, 연결 하나, 또는 찾는 문장 하나 |

- 대상 자리에는 [temp query bus](/schema/api/query#temp-query-bus), [query connection](/schema/api/query#query-connection), [expand bus](/schema/api/expand) 문장을 `;` 없이 그대로 씁니다. 절의 뜻도 같습니다.
- 대상을 괄호로 감싸도 됩니다: `on ( temp query bus 'MyPart' * * )`.
- 결과를 `select` 로 고르지 않습니다. 돌아오는 값은 식의 값 하나입니다. 끝에 `dump` 를 붙여도 되지만 필요하지 않습니다.

## 식의 종류

| 식 | 받는 값 | 대상 |
| --- | --- | --- |
| `count TRUE` | 개수 | 찾는 문장 |
| `maximum 항목` | 가장 큰 값. 날짜면 가장 늦은 때 | 찾는 문장 |
| `조건식` | `TRUE` / `FALSE` | `bus`, `relationship` |

### count TRUE

찾은 것이 모두 몇 개인지 셉니다. `count true`, `Count TRUE`, `count(TRUE)` 도 같습니다.

세고 싶은 조건은 `count` 뒤가 아니라 `where` 에 적습니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * *
    where "current == 'Release' && revision == last";
```

```text
128
```

- 결과는 **숫자 하나** 입니다. 콤마나 이름표가 없어 JPO 에서 바로 숫자로 바꿉니다.
- `count` 뒤에 `current == 'Release'` 같은 조건식을 바로 적는 꼴도 될 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 하나도 없으면 `0` 이 옵니다.

### maximum

찾은 것 가운데 항목의 값이 가장 큰 하나를 돌려줍니다. 항목은 [select 표현식](/schema/api/select) 입니다.

```text
eval expr 'maximum originated' on temp query bus 'MyPart' * *;
```

```text
12/23/2026 10:15:42 AM
```

- 값만 옵니다. **어느 객체의 값인지는 알려 주지 않습니다.** 객체까지 필요하면 받은 값으로 한 번 더 찾습니다.
- 최솟값 `minimum`, 평균 `average`, 합계 `sum` 도 같은 꼴로 쓸 수 있는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 숫자 속성에 씁니다: `eval expr 'sum attribute[Quantity]' on query connection type 'EBOM';`

### 조건식

객체나 연결 하나가 조건에 맞는지 봅니다. [where 식](/schema/api/where) 을 그대로 씁니다.

```text
eval expr "current == 'Release' && attribute[MyColor] == 'RED'" on bus 1234.5678.9012.3456;
eval expr "type.kindof[Part]" on bus 'MyPart' 'MP-0000001' '1';
eval expr "current.access[modify]" on bus 1234.5678.9012.3456;
```

```text
TRUE
```

- `TRUE` 또는 `FALSE` 가 옵니다. OOTB 는 "이 사용자가 이 객체를 고칠 수 있나" 를 화면에 단추를 보일지 정할 때 이렇게 확인합니다.
- `if (조건) then (값) else (값)` 으로 두 값 가운데 하나를 받습니다. select 안에서는 같은 식을 `evaluate[...]` 에 넣습니다 ([evaluate](/schema/api/select#evaluate)).

```text
eval expr "if (current == 'Release') then ('Done') else ('Open')" on bus 1234.5678.9012.3456;
```

## 자주 쓰는 문장

**타입 하나의 전체 개수.** 하위 타입도 함께 셉니다. 그 타입만 세려면 `!expand` 를 붙입니다.

```text
eval expr 'count TRUE' on temp query bus 'Part' * *;
eval expr 'count TRUE' on temp query !expand bus 'Part' * *;
```

**상태마다 몇 개인가.** 상태 하나에 문장 하나를 씁니다. 상태 이름 목록은 `print policy 'MyPartPolicy' select state dump` 로 봅니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "current == 'In Work'";
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "current == 'Release'";
```

한 문장으로 값마다 세려면 `temp webreport` 를 씁니다. `searchcriteria` 에 찾는 문장을, `groupby value` 에 묶을 [select 항목](/schema/api/select) 을 적습니다. OOTB 는 조건식 하나로 묶을 때 이 문장을 쓰고, 상태나 소유자로 묶는 것은 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

```text
temp webreport searchcriteria "temp query bus 'MyPart' * *" count groupby value current;
```

**오늘 만든 것.** 날짜 꼴은 [where 식의 날짜](/schema/api/where#날짜) 를 봅니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * *
    where "originated >= '12/23/2026' && originated < '12/24/2026'";
```

**아무 데도 연결되지 않은 것.**

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "to[EBOM] == FALSE && from[EBOM] == FALSE";
```

**끝까지 펼친 줄 수.** 같은 객체가 두 곳에 있으면 두 번 셉니다. <Badge type="danger" text="검증 필요" />

```text
eval expr 'count TRUE' on expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all;
```

**이 정책을 쓰는 객체, 이 상태에 머문 객체.** 정책이나 상태를 지우기 전에 봅니다. 모든 타입을 보므로 오래 걸립니다.

```text
eval expr 'count TRUE' on temp query bus * * * where "policy == 'MyPartPolicy' && current == 'In Approval'";
```

## 자주 하는 실수

- **식과 조건의 따옴표가 겹칩니다.** 식은 `'...'`, `where` 는 `"..."` 로 감싸고 그 안의 값은 다시 `'...'` 로 감쌉니다. 조건식을 `on bus` 로 볼 때는 식을 `"..."` 로 감쌉니다.
- **개수를 세는 일도 서버가 모두 훑습니다.** 줄을 보내지 않을 뿐입니다. `* * *` 처럼 넓게 세면 오래 걸리고, 그동안 같은 세션의 다른 명령은 기다립니다.
- **권한이 없는 객체는 세지 않습니다.** 사람마다 숫자가 다르게 나올 수 있습니다. <Badge type="danger" text="검증 필요" />
- **화면 표에 보이는 개수와 다를 수 있습니다.** `temp query` 의 `limit` 에 걸린 화면은 앞부분만 보여 줍니다. 전체 개수는 `limit` 없이 셉니다.

## JPO 에서

```java
String count = MqlUtil.mqlCommand(context,
        "eval expr $1 on temp query bus $2 $3 $4 where $5",
        "count TRUE", typeName, "*", "*", "current == 'Release'");
int total = Integer.parseInt(count);
```

값을 `$` 인자로 넘기는 규칙은 [JPO 에서 부르기](/schema/api/program#jpo-에서-부르기) 에 있습니다.
