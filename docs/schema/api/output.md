# 결과 모양 정하기 (select, dump, tcl, json) <Badge type="info" text="원본 분석" />

`print`, `temp query`, `query connection`, `expand`, `list` 는 끝에 붙는 절이 거의 같습니다. `select` 로 읽을 값을 고르고, `dump` 로 구분자를 정하고, `output` 으로 파일에 씁니다. 이 쪽 하나로 모든 조회 명령의 결과를 읽을 수 있습니다.

## 한눈에

| 원하는 결과 | 끝에 붙이는 절 |
| --- | --- |
| 눈으로 볼 때. 이름표와 함께 | `select id current` (`dump` 없이) |
| 쉼표로 이은 값 | `select id current dump` |
| 원하는 구분자로 이은 값 | <code>select id current dump &#124;</code> |
| 줄도 나누지 않고 한 줄로 | <code>select name dump , recordsep &#124;</code> |
| 값에 구분자나 줄바꿈이 들어 있을 때 | `select name description json` 또는 `dump tcl` |
| 파일로 | <code>select id current dump &#124; output 'C:/work/result.txt'</code> |

순서는 `select 항목 ... dump 구분자 recordsep 구분자 output 파일` 입니다.

## select

읽을 값을 공백으로 이어 적습니다. 쓸 수 있는 항목은 [select 표현식](/schema/api/select) 에 있습니다.

```text
print bus 1234.5678.9012.3456 select type name current attribute[MyColor] from[EBOM].to.name dump |;
```

- 값은 적은 순서대로 나옵니다.
- 대괄호 안의 공백은 그대로 적습니다: `select attribute[Find Number] id`. 항목 전체를 `"attribute[Find Number]"` 로 감싸도 됩니다.
- `select` 뒤에는 `dump` 가 나올 때까지 모두 항목으로 읽습니다. `limit`, `where` 는 `select` 앞에 둡니다. `expand` 만 달라서 `where` 를 `select bus`, `select rel` 뒤에 적습니다 ([거르기](/schema/api/expand#거르기)).
- `select` 를 빼면 `print` 는 정의나 객체의 모든 정보를, `list` 는 이름만, `temp query` 는 타입, 이름, 리비전만 보여 줍니다.

## dump

값을 이름표 없이 한 줄로 잇습니다. 뒤에 구분자를 적고, 안 적으면 쉼표입니다.

```text
print bus 1234.5678.9012.3456 select current owner dump;
print bus 1234.5678.9012.3456 select current owner dump |;
print bus 1234.5678.9012.3456 select current owner dump '|~|';
```

```text
Release,userA
Release|userA
Release|~|userA
```

- 구분자는 여러 글자여도 됩니다. 값에 쉼표나 `|` 가 들어갈 수 있으면 `|~|` 처럼 값에 나올 일이 없는 것을 씁니다.
- **`dump #` 은 안 됩니다.** 공백 뒤의 `#` 은 [주석](/schema/api/syntax#주석) 이라 그 뒤가 모두 사라집니다. 꼭 써야 하면 `dump '#'` 로 감쌉니다.
- 값이 비어 있어도 자리는 남습니다. `Release||userA` 는 가운데 값이 빈 것입니다. 값이 아예 없는 항목(예: 연결이 하나도 없는 `from[EBOM].to.name`)도 빈 칸 하나로 나옵니다. <Badge type="danger" text="검증 필요" />

## 앞에 붙는 칸

`dump` 결과에서 select 한 값이 몇 번째 칸부터인지는 명령마다 다릅니다. 가장 많이 틀리는 곳입니다.

| 명령 | 앞에 저절로 붙는 칸 | select 값 |
| --- | --- | --- |
| `print bus`, `print connection` | 없음 | 1번째 칸부터 |
| `print type`, `print policy` 같은 관리 객체 | 없음 | 1번째 칸부터 |
| `list` | 없음 | 1번째 칸부터 |
| `print set` | 없음 | 1번째 칸부터 |
| `temp query bus`, `evaluate query` | 타입, 이름, 리비전 | 4번째 칸부터 |
| `query connection` | 관계 이름 | 2번째 칸부터 |
| `expand bus` | 단계, 관계, 방향, 타입, 이름, 리비전 | 7번째 칸부터 |
| `expand bus ... terse` | 단계, 관계, 방향, 객체 id | 5번째 칸부터 |

- `expand bus` 에서는 `select bus` 를 먼저, `select rel` 을 뒤에 적습니다. 결과도 `select bus` 값들 다음에 `select rel` 값들입니다. `select bus id select rel id` 면 7번째가 객체 id, 8번째가 연결 id 입니다.
- `eval expr` 는 값 하나만 줍니다 ([개수 세기와 식 계산](/schema/api/eval)).

## recordsep

여러 건일 때 한 건과 다음 건 사이를 나누는 글자입니다. 안 쓰면 줄바꿈입니다. `recordseparator` 로 길게 써도 됩니다.

```text
temp query bus 'MyPart' 'MP-*' * select id dump , recordsep |;
```

```text
MyPart,MP-0000001,1,1234.5678.9012.3456|MyPart,MP-0000002,1,2345.6789.0123.4567
```

설명처럼 값 안에 줄바꿈이 들어 있으면 줄 단위로 나눠 읽을 수 없습니다. 그때 `recordsep '~@~'` 처럼 줄바꿈이 아닌 것으로 바꿉니다.

## tcl

`dump tcl` 은 결과를 Tcl 목록으로 줍니다. 값을 중괄호로 싸므로 값에 구분자가 들어 있어도 섞이지 않습니다. Tcl 스크립트에서 바로 `foreach`, `lindex` 로 읽을 때 씁니다.

```text
print set 'MySet' select name attribute[MyColor] from[EBOM].to.name dump tcl;
```

```text
{{{MP-0000001}} {{RED}} {{MP-0000002} {MP-0000003}}}
{{{MP-0000004}} {{BLUE}} {{MP-0000005}}}
```

- 한 줄이 객체 하나이고 세 겹입니다. **객체 → 항목 → 값** 순서로 들어 있습니다. 값이 하나뿐이어도 값의 목록으로 옵니다.
- `temp query` 와 `query connection` 은 앞에 붙는 칸도 항목으로 들어 있습니다. select 한 첫 값은 `temp query` 면 넷째 항목입니다.

## json

`json` 은 결과를 JSON 으로 줍니다. 자바스크립트나 Java 에서 구분자 걱정 없이 읽을 수 있습니다. `dump` 없이 `json` 만 써도 됩니다.

```text
temp query bus 'MyPart' * * where "current == 'Release'" select id attribute[MyColor] json;
```

```text
[{"type":"MyPart","name":"MP-0000001","revision":"1","selectdata":{"id":"1234.5678.9012.3456","attribute[MyColor]":"RED"}}]
```

| 명령 | 모양 |
| --- | --- |
| `temp query bus`, `list` | 배열. 한 건마다 `selectdata` 안에 `"항목": 값` |
| `expand bus` | 배열. 한 건마다 `busselect` 안에 객체 값 |
| `print set` | 객체 하나. `memberList` 배열의 한 건마다 `selectdata` |

- 값은 모두 글자입니다. 숫자는 `"2.0"`, 참 거짓은 `"TRUE"` 로 옵니다. 값이 여러 개면 배열로 옵니다.
- `selectdata`, `busselect`, `memberList` 와 `name` 말고 다른 이름(`type`, `revision`, `relselect` 같은 것)은 서버에서 한 번 찍어 확인하고 씁니다. <Badge type="danger" text="검증 필요" />

## output

결과를 화면 대신 파일에 씁니다. 문장의 맨 끝에 둡니다.

```text
temp query bus 'MyPart' * * select id current dump | output 'C:/work/parts.txt';
```

- 경로는 `/` 로 씁니다. `\` 는 [escape](/schema/api/syntax#escape) 글자로 읽힐 수 있습니다.
- 파일은 **MQL 이 도는 컴퓨터** 에 생깁니다. MQL 창에서 치면 그 PC, JPO 에서 부르면 서버입니다.
- 있던 파일은 덮어씁니다. <Badge type="danger" text="검증 필요" />
- 폴더가 없으면 오류가 납니다. 먼저 만들어 둡니다.

## 값이 여러 개일 때

`from[EBOM].to.name` 처럼 값이 여러 개인 항목은 그 값이 **모두 나온 다음에** 다음 항목이 나옵니다. 그래서 칸 수가 객체마다 달라집니다.

```text
print bus 1234.5678.9012.3456 select from[EBOM].to.name current dump |;
```

```text
MP-0000002|MP-0000003|MP-0000004|Release
```

여기서 `Release` 가 몇 번째 칸인지는 자식 수에 따라 바뀝니다. 다음 가운데 하나로 피합니다.

- 값이 여러 개일 수 있는 항목은 **맨 뒤에 하나만** 둡니다: <code>select current from[EBOM].to.name dump &#124;</code>
- 한 줄에 하나씩 받고 싶으면 [expand bus](/schema/api/expand) 나 [query connection](/schema/api/query#query-connection) 으로 바꿉니다.
- `dump` 를 빼면 항목 이름이 붙어 나와 헷갈리지 않습니다. `dump tcl` 도 됩니다. `temp query`, `list`, `expand` 라면 `json` 도 됩니다.

어떤 항목이 값이 여러 개인지는 [select 표현식](/schema/api/select#값이-여러-개일-때) 에 있습니다.

## dump 를 안 쓰면

값마다 `항목 = 값` 줄로 나옵니다. 눈으로 볼 때 가장 편합니다.

```text
print bus 1234.5678.9012.3456 select current from[EBOM].to.name;
```

```text
business object  MyPart MP-0000001 1
    current = Release
    from[EBOM].to.name = MP-0000002
    from[EBOM].to.name = MP-0000003
```

`from.to.name` 처럼 관계 이름을 안 적으면 줄마다 **실제 관계 이름** 이 붙어 나옵니다. 어떤 관계의 값인지 모를 때 좋습니다.

```text
print bus 1234.5678.9012.3456 select from.to.name;
```

```text
business object  MyPart MP-0000001 1
    from[EBOM].to.name = MP-0000002
    from[XXRelMyPartToMyDoc].to.name = MD-0000001
```

## quote

`quote on` 을 켜면 결과의 값마다 따옴표를 붙여 줍니다. 결과 한 줄을 다른 명령의 객체 자리에 그대로 넣을 때 씁니다. 끝나면 끕니다.

```text
quote on;
temp query bus 'MyPart' 'MP-*' *;
quote off;
```

## 자주 하는 실수

- **결과의 마지막 줄바꿈까지 값으로 읽습니다.** JPO 의 `MqlUtil.mqlCommand` 는 끝의 줄바꿈 하나를 떼고 돌려줍니다. 줄 사이의 줄바꿈은 그대로이므로 여러 건이면 `\n` 으로 먼저 나눕니다.
- **빈 결과를 자릅니다.** 찾은 것이 없으면 빈 글자입니다. 자르기 전에 비었는지 봅니다.
- **Java 의 `split("|")` 로 자릅니다.** `split` 은 정규식이라 `|` 를 `\\|` 로 적어야 하고, 끝의 빈 칸도 버립니다. 빈 칸까지 지키려면 `line.split("\\|", -1)` 로 적습니다.
- **`FrameworkUtil.split` 의 맨 앞 빈 칸을 놓칩니다.** `FrameworkUtil.split(line, "|")` 는 가운데와 끝의 빈 칸은 지키지만 **맨 앞의 빈 칸 하나는 버려서** 뒤의 칸이 하나씩 당겨집니다. `id`, `name` 처럼 비지 않는 항목을 맨 앞에 둡니다. 구분자의 글자 하나하나를 따로 구분자로 보므로 `|~|` 같은 여러 글자 구분자에도 쓰지 않습니다 ([문자열 자르기](/jpo/api/util/string-list#문자열-자르기)).
