# 집합과 정렬 (set) <Badge type="info" text="원본 분석" />

집합(set)은 객체를 이름 하나로 묶어 둔 목록입니다. 찾은 결과를 담아 두고 다시 읽거나, 정렬하거나, 그 안에서만 다시 찾을 때 씁니다. 3DSpace 화면의 **컬렉션(Collection)** 이 바로 이 집합입니다. 집합은 만든 사용자의 것이라 다른 사람에게는 보이지 않습니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 찾은 결과를 집합에 넣기 | `temp query bus 'MyPart' * * where "current == 'Release'" into set 'MySet';` |
| 집합에 든 객체 읽기 | `print set 'MySet' select id name current dump;` |
| 정렬하기 | `sort set 'MySet' select -modified;` |
| 하나 넣기, 빼기 | `modify set 'MySet' add bus 객체id;`, `modify set 'MySet' remove bus 객체id;` |
| 내 집합(컬렉션) 목록 | `list set;` |
| 지우기 | `delete set 'MySet';` |

집합을 지워도 집합에 들어 있던 객체는 지워지지 않습니다. 목록만 없어집니다.

## 결과를 집합으로

찾기(`temp query`)와 전개(`expand`) 끝에 `into set` 을 붙이면 결과를 화면 대신 집합에 넣습니다.

```text
temp query bus 'MyPart' * * where "current == 'Release'" into set 'MySet';
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all into set 'MySet';
expand bus 2345.6789.0123.4567 from rel 'EBOM' recurse to all onto set 'MySet';
```

| 절 | 하는 일 |
| --- | --- |
| `into set 이름` | 집합을 이 결과로 채움. 집합에 있던 객체는 목록에서 빠짐 |
| `onto set 이름` | 집합에 있던 객체는 두고 이 결과를 더함 |

- 집합이 없으면 만들어집니다.
- 같은 객체는 한 번만 들어갑니다. 여러 경로로 모은 부품을 겹치지 않게 세거나 읽을 때 좋습니다. <Badge type="danger" text="검증 필요" />
- 저장한 query 를 집합 안에서만 실행하려면 `evaluate query 이름 over set A into set B` 를 씁니다 ([저장한 query](/schema/api/query#저장한-query)).

## add set, modify set

```text
add set 이름 [hidden] [member bus 객체id] ...;
modify set 이름 add bus 객체id ...;
modify set 이름 remove bus 객체id ...;
copy set 이름 새이름;
delete set 이름;
```

```text
add set 'MySet' member bus 1234.5678.9012.3456 member bus 2345.6789.0123.4567;
modify set 'MySet' add bus 3456.7890.1234.5678 remove bus 1234.5678.9012.3456;
```

- `member`, `add`, `remove` 를 객체마다 한 번씩 적습니다.
- `hidden` 을 붙이면 화면의 컬렉션 목록에 보이지 않습니다. OOTB 는 임시로 쓰는 집합의 이름을 `.` 으로 시작하게 짓습니다 (`.emxTempSet`).
- 연결을 담는 집합은 `member connection 연결id` 로 만듭니다.

## print set

```text
print set 이름 [select 항목 ...] [dump [구분자]] [recordsep 구분자] [tcl | json];
```

```text
print set 'MySet' select id name current dump |;
```

```text
1234.5678.9012.3456|MP-0000001|Release
2345.6789.0123.4567|MP-0000002|In Work
```

한 행에 객체 하나입니다. `temp query` 와 달리 **앞에 타입, 이름, 리비전이 붙지 않습니다.** 필요하면 `select type name revision` 을 적습니다.

집합의 목록과 생성 일시는 `list set` 으로 봅니다.

```text
list set;
list set 'My*' select name originated modified dump |;
list set user 'userA';
```

## 정렬

`sort set` 은 집합 안의 순서를 바꿔 저장합니다. 그 뒤의 `print set` 이 그 순서로 나옵니다.

```text
sort set 'MySet' select -modified;
print set 'MySet' select name modified dump |;
```

- 항목은 [select 표현식](/schema/api/select) 입니다. 앞에 `-` 를 붙이면 내림차순(큰 값부터), `+` 를 붙이면 오름차순(작은 값부터)입니다. 안 붙이면 오름차순으로 보입니다. <Badge type="danger" text="검증 필요" />
- 한 번만 정렬해 볼 때는 `temp query bus` 의 [orderby](/schema/api/query#temp-query-bus) 가 간단합니다.
- 속성 값은 숫자 속성이면 숫자로 비교합니다. <Badge type="danger" text="검증 필요" /> 이름처럼 문자열인 값은 오름차순에서 `10` 이 `9` 보다 앞에 옵니다.

## 주의

- **프로그램에서 만든 집합은 끝에 `delete set` 으로 지웁니다.** 지우지 않으면 사용자마다 쌓이고 화면의 컬렉션 목록에도 보입니다.
- **집합은 만든 사용자로 접속해서 찾습니다.** `push context` 로 사용자를 바꾸면 바꾼 사용자의 집합만 보입니다.

## JPO 에서

`matrix.db.Set` 이 같은 일을 합니다. 화면의 컬렉션을 다룰 때 OOTB 는 `com.matrixone.apps.domain.util.SetUtil` 을 씁니다.
