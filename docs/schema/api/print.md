# 객체와 연결 읽기 (print bus, print connection) <Badge type="info" text="원본 분석" />

객체 하나, 연결 하나의 값을 읽습니다. 가장 자주 쓰는 MQL 입니다. 어떤 값을 읽을 수 있는지는 [select 표현식](/schema/api/select), 타입이나 정책 같은 정의를 읽는 `print type`, `print policy` 는 [관리 객체](/schema/api/admin#print) 에 있습니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 값 몇 개 읽기 | `print bus 객체id select current owner modified dump;` |
| id 알아내기 | `print bus 'MyPart' 'MP-0000001' '1' select id dump;` |
| id 로 이름 알아내기 | `print bus 객체id select type name revision dump;` |
| 이 객체의 모든 것 보기 | `print bus 객체id;` |
| 속성 값 모두 보기 | `print bus 객체id select attribute.value;` |
| 연결의 값 읽기 | `print connection 연결id select type from.id to.id dump;` |
| 두 객체 사이 연결 id | `print connection bus 객체id to 객체id relationship 'EBOM' select id dump;` |
| 있는 객체인지 보기 | `print bus 'MyPart' 'MP-0000001' '1' select exists dump;` |

## print bus

**문법**

```text
print bus 객체 [select 항목 ...] [dump [구분자]] [tcl] [output 파일];
print bus selectable;
```

| 부분 | 뜻 |
| --- | --- |
| `객체` | id 하나, 또는 타입 이름 리비전 셋 ([객체를 가리키는 법](/schema/api/syntax#객체를-가리키는-법)) |
| `select 항목 ...` | 읽을 값. 빼면 객체의 모든 정보를 사람이 읽는 형식으로 보여 줌 |
| `dump`, `tcl`, `output` | [결과를 정하는 절](/schema/api/output) |
| `print bus selectable` | 쓸 수 있는 select 이름을 모두 보여 줌 |

`print businessobject` 로 길게 써도 됩니다.

**예**

```text
print bus 1234.5678.9012.3456 select current owner dump |;
print bus 'MyPart' 'MP-0000001' '1' select id attribute[MyColor] dump |;
print bus 1234.5678.9012.3456 select from[EBOM].to.name dump |;
```

**결과**

| 쓰는 형태 | 결과 |
| --- | --- |
| <code>select current owner dump &#124;</code> | <code>Release&#124;userA</code> 한 행 |
| `select current owner dump` | `Release,userA` 한 행 |
| `select current owner` | 객체 이름 행 아래에 `current = Release`, `owner = userA` |

`temp query` 와 달리 앞에 타입, 이름, 리비전이 붙지 않습니다. 필요하면 `select type name revision` 을 적습니다.

### 전체 보기

`select` 없이 실행하면 객체의 모든 정보가 나옵니다. 무엇이 들어 있는지 모를 때 먼저 봅니다.

```text
print bus 1234.5678.9012.3456;
```

```text
BusinessObject MyPart MP-0000001 1
  lattice eService Production
  policy MyPartPolicy
  description
  created 12/1/2026 9:10:00 AM
  modified 12/23/2026 4:53:00 PM
  owner userA
  unlocked
  locking not enforced
  MyColor RED
  MyWeight 1.5
  current state In Work
    status enabled
    attained 12/1/2026 9:10:00 AM
    minorrevisionable yes
    majorrevisionable yes
    published no
    versionable yes
    access all
  state In Approval
    ...
  promotable yes
  revision list
    MyPart MP-0000001 1
  history
    create - user: userA  time: 12/1/2026 9:10:00 AM  state: In Work  revisioned from:
```

- `lattice` 는 vault, `created` 는 select 의 `originated`, `attained` 는 그 상태에 들어간 일시입니다.
- 속성은 이름과 값만 나옵니다. 값이 비면 이름만 나옵니다.
- `access` 는 **지금 접속한 사용자** 가 그 상태에서 가진 권한입니다. <Badge type="danger" text="검증 필요" />
- 이력이 길면 결과도 깁니다. 필요한 것만 `select` 로 읽습니다.

### 속성 값 모두 보기

속성 이름을 몰라도 됩니다.

```text
print bus 1234.5678.9012.3456 select attribute.value;
```

```text
business object  MyPart MP-0000001 1
    attribute[MyColor].value = RED
    attribute[MyWeight].value = 1.5
```

이름만 필요하면 `select attribute`, 파일 이름은 `select format.file.name`, 이 객체의 연결은 `select from.id to.id` 처럼 씁니다. 관계 이름을 안 적으면 모든 관계의 값이 나옵니다.

## print connection

연결 하나의 값을 읽습니다. 연결 id 로 가리키거나, 양 끝 객체와 관계 이름으로 가리킵니다.

**문법**

```text
print connection 연결id [select 항목 ...] [dump [구분자]];
print connection bus 객체 to 객체 relationship 관계 [select 항목 ...] [dump [구분자]];
```

**예**

```text
print connection 5678.1234.9012.3456 select type from.id to.id attribute[Quantity] dump |;
print connection bus 1234.5678.9012.3456 to 2345.6789.0123.4567 relationship 'EBOM' select id dump;
print connection bus 'MyPart' 'MP-0000001' '1' to 'MyPart' 'MP-0000002' '1' relationship 'EBOM' select id dump;
```

**결과**

첫째 문장의 결과입니다. 둘째와 셋째는 연결 id 하나가 나옵니다.

```text
EBOM|1234.5678.9012.3456|2345.6789.0123.4567|2.0
```

- 결과 모양은 `print bus` 와 같습니다. 읽을 수 있는 값은 [연결의 select](/schema/api/select#연결) 에 있습니다.
- 앞의 객체가 from 쪽, `to` 뒤의 객체가 to 쪽입니다.
- 연결 id 는 `print bus 객체id select from[EBOM].id dump |` 나 [expand bus](/schema/api/expand) 의 `select rel id` 로 얻습니다.
- 같은 두 객체를 같은 관계로 여러 번 이었으면 양 끝으로 가리키는 형태는 어느 연결인지 정할 수 없습니다. 연결 id 로 씁니다.
- `print relationship 'EBOM'` 은 연결이 아니라 **관계의 정의** 를 보여 주는 다른 명령입니다 ([relationship](/schema/api/admin-schema#relationship)).

## 없는 객체

없는 객체를 읽으면 오류가 납니다. 있는지 모를 때는 `exists` 를 읽습니다.

```text
print bus 'MyPart' 'MP-9999999' '1' select exists dump;
```

```text
FALSE
```

- 타입 이름 리비전으로 조회하면 없을 때 `FALSE` 가 나옵니다.
- 없는 **id** 로 조회하면 `FALSE` 가 나오거나 오류가 날 수 있습니다. <Badge type="danger" text="검증 필요" /> JPO 에서는 두 경우를 모두 "없음" 으로 처리합니다.
- 오류 없이 찾기만 할 때는 `temp query bus 'MyPart' 'MP-9999999' '1' select id dump` 가 빈 결과를 줍니다.

## JPO 에서

```java
String current = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "current");
```

값 하나는 `DomainObject.getInfo`, 여러 개는 `getInfo(context, selects)` 가 같은 일을 합니다 ([객체 조회](/jpo/api/read)).
