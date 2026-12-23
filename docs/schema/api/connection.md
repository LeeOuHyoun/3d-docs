# connection (잇기, 끊기, 연결 고치기) <Badge type="info" text="원본 분석" />

두 객체를 관계(relationship)로 잇고, 끊고, 연결의 속성과 끝을 바꾸는 명령입니다. 연결도 객체처럼 **자기 id** 를 가집니다. 만들 때는 `connect bus` 로 양 끝 객체를 적고, 고치거나 지울 때는 연결 id 를 씁니다.

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| A 아래에 B 를 잇기 (`A → B`) | `connect bus A의id relationship 'EBOM' to B의id;` |
| 이으면서 속성 넣고 연결 id 받기 | `connect bus A의id relationship 'EBOM' to B의id Quantity '2' select id dump;` |
| 상대의 수정 일시를 바꾸지 않고 잇기 | `connect bus A의id preserve relationship 'EBOM' to B의id;` |
| 두 객체 사이의 연결 id 알아내기 | `query connection type 'EBOM' from A의id to B의id select id dump;` |
| 연결의 속성 바꾸기 | `mod connection 연결id Quantity '3';` |
| 아래 부품을 다른 것으로 바꿔 끼우기 | `mod connection 연결id to 새객체id;` |
| 관계 종류 바꾸기 | `mod connection 연결id type 'MyEBOM';` |
| 연결 하나 지우기 | `delete connection 연결id;` |
| 두 객체 사이 끊기 | `disconnect bus A의id relationship 'EBOM' to B의id;` |

연결의 값을 읽는 문장은 [print connection](/schema/api/print#print-connection), 조건으로 찾는 문장은 [query connection](/schema/api/query#query-connection), 트리로 펼치는 문장은 [expand](/schema/api/expand) 에 있습니다.

## 방향

관계에는 **from** 쪽과 **to** 쪽이 있습니다. 보통 부모가 from, 자식이 to 입니다. `A → B` 는 A 가 from, B 가 to 라는 뜻입니다.

| 쓴 꼴 | 만들어지는 방향 |
| --- | --- |
| `connect bus A relationship R to B` | `A → B` |
| `connect bus B relationship R from A` | `A → B` (같은 결과) |

`to` 와 `from` 은 **뒤에 적은 객체** 가 어느 쪽인지를 말합니다. 관계 정의가 허용한 타입이 아닌 쪽에 놓으면 이어지지 않습니다. 허용한 타입은 이렇게 봅니다.

```text
print relationship 'EBOM' select fromtype totype dump |;
```

## connect bus

두 객체를 잇습니다.

**문법**

```text
connect bus 객체 [preserve] relationship 관계 {to | from} 상대객체 [preserve]
    [owner 사용자] [organization 조직] [project 협업공간]
    [physicalid UUID] [logicalid UUID]
    [속성이름 값 ...]
    [select 값 ... dump [구분자]];
```

| 절 | 뜻 |
| --- | --- |
| `relationship R` | 관계 이름. `rel` 로 줄여 씀. `상대객체` 뒤에 적어도 됨: `connect bus A to B relationship R` |
| `to B`, `from B` | 상대 객체가 어느 쪽인지 ([방향](#방향)) |
| `preserve` | 이어도 객체의 **수정 일시(`modified`)를 바꾸지 않음**. 관계 앞이나 문장 끝에 씀 ([preserve](#preserve)) |
| `owner U`, `organization O`, `project P` | 연결의 소유자, 조직, 협업공간. 관계 권한을 따로 관리하는 경우에 씀 |
| `physicalid`, `logicalid` | 식별 번호를 직접 지정. 이관과 복제 도구용 |
| `속성이름 값` | 관계의 속성 값. 이름과 값을 짝으로 이어 씀 |
| `select id dump` | 새 연결의 id 를 받음 |

DesignSync 파일과 잇는 `connect bus … vcfile`, `vcfolder`, `vcmodule` 도 있습니다.

**예**

```text
connect bus 1234.5678.9012.3456 relationship 'EBOM' to 2345.6789.0123.4567;
connect bus 'MyPart' 'MP-0000001' '1' relationship 'EBOM' to 'MyPart' 'MP-0000002' '1';
connect bus 1234.5678.9012.3456 relationship 'EBOM' to 2345.6789.0123.4567 Quantity '2' MySeq '10' select id dump;
```

**결과**

`select` 를 붙인 문장은 새 연결의 id 를 줍니다.

```text
5678.1234.9012.3456
```

**한 부모에 여러 자식 잇기.** `connect bus` 는 한 번에 하나만 잇습니다. 자식마다 문장을 쓰고 트랜잭션으로 묶습니다. 하나가 실패하면 모두 되돌릴 수 있습니다.

```text
start transaction;
connect bus 'MyPart' 'MP-0000001' '1' relationship 'EBOM' to 'MyPart' 'MP-0000002' '1' Quantity '2' MySeq '10';
connect bus 'MyPart' 'MP-0000001' '1' relationship 'EBOM' to 'MyPart' 'MP-0000003' '1' Quantity '1' MySeq '20';
connect bus 'MyPart' 'MP-0000001' '1' relationship 'EBOM' to 'MyPart' 'MP-0000004' '1' Quantity '4' MySeq '30';
commit transaction;
```

**이미 이어져 있으면 건너뛰기.** 같은 관계를 두 번 이으면 연결이 두 개 생길 수 있습니다. 먼저 셉니다. `0` 일 때만 잇습니다.

```text
eval expr 'count TRUE' on query connection type 'EBOM' from 1234.5678.9012.3456 to 2345.6789.0123.4567;
```

관계 정의에 `preventduplicates` 가 있으면 두 번째가 막힙니다 ([relationship](/schema/api/admin-schema#relationship)).

### preserve

연결을 만들면 객체의 `modified` 도 지금으로 바뀝니다. 바꾸지 않으려면 `preserve` 를 붙입니다. 이관처럼 원래 수정 일시를 지켜야 할 때, 자주 고쳐지는 상위 객체를 다른 사람과 부딪치지 않게 할 때 씁니다.

```text
connect bus 1234.5678.9012.3456 preserve relationship 'EBOM' to 2345.6789.0123.4567;
connect bus 1234.5678.9012.3456 relationship 'EBOM' to 2345.6789.0123.4567 preserve;
```

- 두 문장은 같습니다. OOTB 는 앞 꼴을 많이 씁니다.
- JPO 의 `DomainRelationship.connect(context, fromId, rel, toId, true)` 가 `preserve` 를 붙여 실행합니다. 공식 설명은 "from 쪽 객체의 수정 일시를 지킨다" 입니다. to 쪽도 지키는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- 이력(history)은 `preserve` 를 써도 남는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 이력까지 끄려면 [트리거, 히스토리 끄기](/schema/api/session#트리거-히스토리-끄기) 를 봅니다.

### connect bus 의 실수

- **방향을 거꾸로 적습니다.** 두 타입이 양쪽에 모두 허용된 관계(`EBOM` 처럼 부품과 부품)는 오류 없이 거꾸로 이어집니다. 이은 뒤 `expand bus 부모 from rel 'EBOM' recurse to 1 dump |` 로 봅니다.
- **권한은 양쪽에 다 있어야 합니다.** from 쪽 객체에는 `fromconnect`, to 쪽 객체에는 `toconnect` 권한이 필요합니다 ([권한 목록](/schema/policy#권한-목록)).
- **개수 제한이 있습니다.** 관계 정의의 `cardinality one` 이면 그쪽에는 하나만 이을 수 있습니다. 이미 있으면 [바꿔 끼웁니다](#modify-connection).

JPO 에서는 `DomainRelationship.connect` 를 씁니다 ([연결](/jpo/api/write#연결)).

## 연결 id 얻기

고치고 지우는 명령은 모두 연결 id 를 받습니다. 아는 것에 따라 고릅니다.

| 아는 것 | 문장 |
| --- | --- |
| 양 끝 객체 | `query connection type 'EBOM' from A의id to B의id select id dump;` |
| 양 끝 객체 (다른 꼴) | `print connection bus A의id to B의id relationship 'EBOM' select id dump;` |
| 부모 | `expand bus A의id from rel 'EBOM' recurse to 1 select rel id dump;` |
| 자식 | `expand bus B의id to rel 'EBOM' recurse to 1 select rel id dump;` |
| 연결의 속성 값 | `query connection type 'EBOM' where "attribute[MySeq] == '10'" select id dump;` |

`expand` 로 받으면 상대 객체와 연결 id 가 한 줄에 짝지어 나옵니다. 여러 개를 다룰 때 가장 안전합니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to 1 select rel id attribute[Quantity] dump |;
```

```text
1|EBOM|to|MyPart|MP-0000002|1|5678.1234.9012.3456|2
1|EBOM|to|MyPart|MP-0000003|1|6789.1234.9012.3456|1
```

`print bus … select from[EBOM].id from[EBOM].to.name` 은 id 가 모두 나온 뒤 이름이 모두 나옵니다. 짝을 맞추기 어려우므로 id 만 필요할 때 씁니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)).

## add connection

연결을 만듭니다. `connect bus` 와 달리 **연결의 끝에 다른 연결** 을 둘 수 있습니다.

**문법**

```text
add connection 관계 [owner 사용자]
    {from 객체 | fromrel 연결id} {to 객체 | torel 연결id}
    [속성이름 값 ...]
    [select 값 ... dump [구분자]];
```

| 절 | 뜻 |
| --- | --- |
| `관계` | 관계 이름. `add connection` 바로 뒤에 `relationship` 없이 씀 |
| `from 객체`, `to 객체` | 끝이 객체 |
| `fromrel 연결id`, `torel 연결id` | 끝이 연결. 관계 정의에서 그쪽에 관계를 허용한 경우만 됨 |
| `owner U` | 연결의 소유자. OOTB 는 관계 이름 바로 뒤에 씀 |
| `속성이름 값` | 관계의 속성 값 |
| `select id dump` | 새 연결의 id |

**예**

```text
add connection 'EBOM' from 1234.5678.9012.3456 to 2345.6789.0123.4567 Quantity '2' select id dump;
```

연결에 객체를 답니다. 예를 들어 `EBOM` 연결 하나에 대체 부품을 붙이는 관계입니다.

```text
add connection 'MySubstitute' fromrel 5678.1234.9012.3456 to 2345.6789.0123.4567 select id dump;
```

연결에서 연결로 잇습니다.

```text
add connection 'MyRelToRel' fromrel 5678.1234.9012.3456 torel 6789.1234.9012.3456 select id dump;
```

**어느 것을 쓰나**

| 하려는 일 | 명령 |
| --- | --- |
| 객체와 객체 | `connect bus`. OOTB 도 대부분 이것 |
| 끝 하나라도 연결 | `add connection` |
| `preserve` 가 필요 | `connect bus` |

연결에 달린 것은 select `frommid[관계]`, `tomid[관계]` 로 읽습니다: `print connection 5678.1234.9012.3456 select frommid[MySubstitute].to.name dump |` ([연결](/schema/api/select#연결)).

## modify connection

있는 연결을 고칩니다. 끊고 다시 잇지 않으므로 **연결 id 와 속성 값이 그대로 남습니다.**

**문법**

```text
modify connection 연결id 항목 [항목 ...] [select 값 ... dump [구분자]];
modify connection bus 객체 to 객체 relationship 관계 항목 [항목 ...];
```

| 항목 | 하는 일 |
| --- | --- |
| `속성이름 값` | 속성 값 |
| `to 객체`, `from 객체` | 그쪽 끝의 객체를 바꿔 끼움 |
| `torel 연결id`, `fromrel 연결id` | 그쪽 끝을 이 연결로 바꿈 |
| `type 관계` | 관계 종류를 바꿈. 연결 id 는 그대로 |
| `add interface I`, `remove interface I` | 인터페이스 붙이기, 떼기 |
| `owner U`, `organization O`, `project P` | 소유자, 조직, 협업공간 |
| `reserve [user U] [comment C]`, `unreserve` | 예약, 예약 풀기. 뜻은 객체의 [예약](/schema/api/access#예약) 과 같음. 연결에서 `unreserve` 가 되는지는 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `add ownership …` | 연결에 공유 항목 더하기 ([공유](/schema/api/access#공유)) |
| `originated D`, `modified D` | 만든 일시, 고친 일시. 이관용 |
| `updatestamp UUID` | 동기화 도장. 직접 쓸 일 없음 |

둘째 꼴은 연결 id 없이 양 끝 객체와 관계 이름으로 가리킵니다. 같은 두 객체 사이에 같은 관계가 여러 개면 어느 것인지 정할 수 없으므로 id 를 쓰는 첫째 꼴을 권합니다.

**예**

```text
mod connection 5678.1234.9012.3456 Quantity '3';
mod connection 5678.1234.9012.3456 Quantity '3' MySeq '20' select attribute[Quantity] attribute[MySeq] dump |;
mod connection bus 1234.5678.9012.3456 to 2345.6789.0123.4567 relationship 'EBOM' Quantity '3';
```

**바꿔 끼우기.** `EBOM` 의 아래 부품을 새 리비전으로 바꿉니다. 수량과 순번은 그대로 남습니다.

```text
mod connection 5678.1234.9012.3456 to 3456.7890.1234.5678;
```

이 부품을 쓰는 모든 상위 부품에서 바꾸려면, 먼저 이 부품으로 들어오는 연결 id 를 모두 받습니다.

```text
expand bus 2345.6789.0123.4567 to rel 'EBOM' recurse to 1 select rel id dump |;
```

```text
1|EBOM|from|MyPart|MP-0000001|1|5678.1234.9012.3456
1|EBOM|from|MyPart|MP-0000009|1|6789.1234.9012.3456
```

일곱째 칸의 id 마다 한 문장씩 만들어 실행합니다 ([여러 객체를 한 번에](/schema/api/bus#여러-객체를-한-번에) 와 같은 방법).

```text
start transaction;
mod connection 5678.1234.9012.3456 to 3456.7890.1234.5678;
mod connection 6789.1234.9012.3456 to 3456.7890.1234.5678;
commit transaction;
```

**관계 종류 바꾸기.** 새 관계가 양 끝 타입을 허용해야 합니다. 두 관계에 다 있는 속성의 값은 남고, 새 관계에 없는 속성의 값은 없어지는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

```text
mod connection 5678.1234.9012.3456 type 'MyEBOM';
```

**실수**

- **`mod bus` 와 섞어 씁니다.** 관계의 속성(`Quantity`)은 `mod bus` 로 못 바꿉니다. `mod connection` 에 연결 id 를 줍니다. 객체 id 와 연결 id 는 생김새가 같아 헷갈립니다.
- **`modify relationship` 은 다른 명령입니다.** 관계의 **정의** 를 고칩니다 ([relationship](/schema/api/admin-schema#relationship)). 데이터는 `modify connection` 입니다.
- **끝을 바꿀 때도 권한과 트리거를 거칩니다.** 관계에 `modifyto`, `modifyfrom` 트리거가 있으면 이때 돕니다.

JPO 에서는 `DomainRelationship.setAttributeValue`, `setToObject`, `setType` 을 씁니다 ([관계 수정](/jpo/api/write#관계-수정)).

## disconnect bus

양 끝 객체와 관계 이름으로 끊습니다. 연결만 없어지고 두 객체는 남습니다.

**문법**

```text
disconnect bus 객체 relationship 관계 {to | from} 상대객체 [preserve];
disconnect connection 연결id [preserve];
```

| 절 | 뜻 |
| --- | --- |
| `to B`, `from B` | 이을 때와 같은 방향으로 적음. 반대로 적으면 찾지 못함 |
| `preserve` | 객체의 수정 일시를 바꾸지 않음 |

**예**

```text
disconnect bus 1234.5678.9012.3456 relationship 'EBOM' to 2345.6789.0123.4567;
disconnect bus 2345.6789.0123.4567 relationship 'EBOM' from 1234.5678.9012.3456;
disconnect connection 5678.1234.9012.3456 preserve;
```

첫째와 둘째는 같은 연결을 끊습니다. 셋째는 연결 id 로 끊으면서 수정 일시를 지킵니다. JPO 의 `DomainRelationship.disconnect(context, 연결id, true)` 가 실행하는 문장입니다.

**실수**

- 같은 두 객체 사이에 같은 관계가 여러 개면 하나만 끊는지 모두 끊는지 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 이럴 때는 연결 id 로 [delete connection](#delete-connection) 을 씁니다.
- 끊으면 연결의 속성 값(수량, 순번)도 없어집니다. 이 연결을 끝으로 하는 다른 연결(`fromrel`, `torel`)도 함께 지워지는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 상대만 바꿀 때는 끊지 말고 [바꿔 끼웁니다](#modify-connection).

## delete connection

연결 id 로 연결 하나를 지웁니다. 양 끝 객체는 남습니다.

**문법**

```text
delete connection 연결id;
```

**예**

```text
print connection 5678.1234.9012.3456 select type from.name to.name dump |;
delete connection 5678.1234.9012.3456;
```

```text
EBOM|MP-0000001|MP-0000002
```

지우기 전에 첫 문장으로 맞는 연결인지 봅니다. 한 부모의 `EBOM` 을 모두 지우려면 id 를 받아 한 문장씩 만듭니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to 1 select rel id dump | output 'C:/work/ebom.txt';
```

`disconnect connection 연결id` 와 하는 일이 같습니다. `preserve` 가 필요하면 `disconnect connection` 을 씁니다.

**실수**

- **`fromdisconnect`, `todisconnect` 권한이 필요합니다.** 연결 권한(`fromconnect`, `toconnect`)과 따로입니다.
- **지운 id 를 다시 씁니다.** 끊고 다시 이으면 연결 id 가 새로 생깁니다. 연결 id 를 다른 시스템에 저장해 두었다면 바꿔 끼우기를 씁니다.

JPO 에서는 `DomainRelationship.disconnect` 를 씁니다 ([연결 끊기](/jpo/api/delete#연결-끊기)).
