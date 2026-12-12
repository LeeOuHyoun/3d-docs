# 객체, 연결 명령 <Badge type="info" text="원본 분석" />

객체 (business object) 와 연결 (connection) 을 만들고, 고치고, 지우는 명령입니다. 모두 데이터를 바꿉니다. 형태는 OOTB 코드가 실제로 쓰는 것으로 정리했습니다. JPO 에서 같은 일을 하는 메서드는 [쓰기](/jpo/api/write), [삭제](/jpo/api/delete) 에 있습니다.

## 명령 한눈에

| 명령 | 하는 일 | 대표 형태 |
| --- | --- | --- |
| `add bus` | 객체 만들기 | `add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production'` |
| `modify bus` | 속성, 소유자, 이름 등 바꾸기 | `mod bus 객체id MyColor 'BLUE'` |
| `copy bus` | 복사본 만들기 | `copy bus 객체id to 'MP-0000002' '1'` |
| `revise bus` | 다음 리비전 만들기 | `revise bus 객체id to '2'` |
| `delete bus` | 객체 지우기 | `delete bus 객체id` |
| `connect bus`, `disconnect bus` | 두 객체 잇기, 끊기 | `connect bus 객체id relationship 'EBOM' to 객체id` |
| `add connection` | 연결을 만들고 id 받기 | `add connection 'EBOM' from 객체id to 객체id select id dump` |
| `modify connection` | 연결의 속성, 끝 바꾸기 | `mod connection 연결id Quantity '2'` |
| `delete connection` | 연결 지우기 | `delete connection 연결id` |
| `promote bus`, `demote bus` | 상태 올리기, 내리기 | `promote bus 객체id` |
| `lock bus`, `unlock bus` | 잠그기, 풀기 | `lock bus 객체id` |
| `checkin bus`, `checkout bus` | 파일 넣기, 꺼내기 | `checkin bus 객체id format 'generic' 'C:/work/a.txt'` |

- `bus` 대신 `businessobject`, `modify` 대신 `mod`, `delete` 대신 `del` 로 써도 됩니다. OOTB 와 프로젝트 스크립트에 모두 쓰입니다.
- 명령마다 정책의 권한 검사와 트리거를 거칩니다. 권한이 없거나 트리거가 막으면 오류가 나고 바뀌지 않습니다. 트리거를 끄는 방법은 [트리거, 히스토리 끄기](/schema/api/session#트리거-히스토리-끄기) 에 있습니다.

## add bus

객체를 만듭니다.

```text
add bus 'MyPart' 'MP-0000001' '1'
    policy 'MyPartPolicy'
    vault 'eService Production'
    owner 'userA'
    description '설명'
    MyColor 'BLUE'
    MyWeight '10';
```

| 절 | 하는 일 |
| --- | --- |
| `type name revision` | 만들 객체. 셋이 같은 객체가 이미 있으면 만들어지지 않음 |
| `policy P` | 정책. OOTB 는 언제나 씀 |
| `vault V` | vault. OOTB 는 언제나 씀 |
| `owner U` | 소유자. 빼면 명령을 실행한 사용자 |
| `organization O`, `project P` | 조직, 협업 공간 |
| `description D` | 설명 |
| `속성이름 값` | 속성 값. 키워드 없이 이름과 값을 짝으로 이어 씀 |

- 인터페이스는 만들 때 붙이지 않습니다. 만든 뒤 [modify bus](#modify-bus) 의 `add interface` 로 붙입니다.
- 만든 객체의 id 는 `print bus 'MyPart' 'MP-0000001' '1' select id dump` 로 읽습니다.
- 소유자를 빼면 실행한 사용자가 되는 것과 셋이 같을 때 나는 오류의 글은 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- JPO 에서는 `DomainObject.createObject` 를 씁니다 ([생성](/jpo/api/write#생성), [createObject](/jpo/api/domain-object#createobject)).

## modify bus

객체의 값을 바꿉니다. 바꿀 항목을 여러 개 이어 써도 됩니다.

```text
mod bus 1234.5678.9012.3456 MyColor 'BLUE' MyWeight '10';
modify bus 1234.5678.9012.3456 owner 'userB';
modify bus 1234.5678.9012.3456 name 'MP-0000009' revision '2';
modify bus 1234.5678.9012.3456 add interface 'MyExtension';
modify bus 1234.5678.9012.3456 add history 'MyEvent' comment '설명';
```

| 항목 | 하는 일 |
| --- | --- |
| `속성이름 값` | 속성 값 바꾸기. 이름에 공백이 있으면 따옴표로 묶음 |
| `owner U` | 소유자 |
| `organization O`, `project P` | 조직, 협업 공간 |
| `description D` | 설명 |
| `name N`, `revision R` | 이름, 리비전 |
| `type T` | type |
| `policy P` | 정책 |
| `add interface I`, `remove interface I` | 인터페이스 붙이기, 떼기 |
| `add history '이벤트' comment '글'` | 이력에 한 줄 남기기 |
| `grant U access a,b key K` | U 에게 권한 a, b 를 위임. `key` 는 나중에 거둘 때 쓰는 이름표 |
| `revoke grantee U key K`, `revoke grantor A grantee U` | 위임한 권한 거두기 |
| `current S` | 상태를 S 로 바로 바꿈. 이관용 |
| `originated 'D'`, `modified 'D'` | 생성, 수정 일시를 바꿈. 이관용 |

- `current` 는 promote 처럼 단계를 밟지 않고 상태 이름만 바꿉니다. OOTB 는 복사한 객체의 상태를 원본과 맞출 때만 씁니다. 상태 트리거와 서명 확인을 거치는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- `originated`, `modified` 는 OOTB 가 데이터 이관 뒤 원래 일시를 되돌릴 때 씁니다. 날짜 꼴은 [where 식의 날짜](/schema/api/where#날짜) 와 같습니다.
- 속성 이름과 값을 `$` 인자로 넘기면 공백이 있어도 따옴표가 필요 없습니다 ([JPO 에서 부르기](/schema/api/session#jpo-에서-부르기)).
- JPO 에서 속성을 바꿀 때는 `setAttributeValue`, `setAttributeValues` 를 씁니다 ([값 수정](/jpo/api/write#값-수정)).

## copy, revise

```text
copy bus 1234.5678.9012.3456 to 'MP-0000002' '1';
revise bus 1234.5678.9012.3456 to '2';
revise bus 1234.5678.9012.3456 bus 2345.6789.0123.4567;
```

| 형태 | 하는 일 |
| --- | --- |
| `copy bus 객체id to 이름 리비전` | 같은 type 으로 새 이름, 새 리비전의 복사본을 만듦 |
| `revise bus 객체id to 리비전` | 그 리비전으로 다음 리비전을 만듦 |
| `revise bus 앞객체id bus 뒤객체id` | 이미 있는 뒤 객체를 앞 객체의 다음 리비전으로 이어 붙임 |

- OOTB 는 `copy bus 객체id to 이름 리비전 history` 처럼 끝에 `history` 를 붙여 씁니다. 이력도 함께 복사하는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- `revise` 에서 `to 리비전` 을 빼면 정책의 리비전 순서에서 다음 값을 쓰는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> OOTB 는 리비전을 직접 구해 `to` 로 넘깁니다.
- `revise bus A bus B` 는 OOTB 가 문서 이관에서 따로 만든 객체를 리비전 사슬에 끼울 때 씁니다.
- 복사본과 새 리비전의 id 는 `print bus` 를 type name revision 으로 다시 읽어 얻습니다.
- JPO 에서는 `DomainObject.cloneObject`, `reviseObject` 를 씁니다 ([clone](/jpo/api/business-object#clone), [revise](/jpo/api/business-object#revise)).

## delete bus

```text
delete bus 1234.5678.9012.3456;
delete bus 1234.5678.9012.3456 format 'generic' file 'a.txt';
```

| 형태 | 하는 일 |
| --- | --- |
| `delete bus 객체id` | 객체를 지움 |
| `delete bus 객체id format F file 파일이름` | 객체는 두고 그 포맷의 파일 하나만 지움 |

- 둘은 하는 일이 전혀 다릅니다. 파일만 지울 때 `format ... file ...` 을 빠뜨리지 않습니다.
- 객체를 지우면 그 객체에 붙은 연결도 함께 지워지는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- JPO 에서는 `deleteObject`, `deleteObjects` 를 씁니다 ([객체 삭제](/jpo/api/delete#객체-삭제)).

## 연결

### connect, disconnect

두 객체를 잇고 끊습니다. `A relationship R to B` 는 A 가 from 쪽, B 가 to 쪽입니다 (`A → B`).

```text
connect bus 1234.5678.9012.3456 relationship 'EBOM' to 2345.6789.0123.4567 Quantity '2';
connect bus 1234.5678.9012.3456 relationship 'EBOM' from 2345.6789.0123.4567;
connect bus 'MyPart' 'MP-0000001' '1' to 'MyPart' 'MP-0000002' '1' relationship 'EBOM';
disconnect bus 2345.6789.0123.4567 relationship 'EBOM' from 1234.5678.9012.3456;
```

| 형태 | 뜻 |
| --- | --- |
| `connect bus A relationship R to B` | `A → B` 로 이음 |
| `connect bus A relationship R from B` | `B → A` 로 이음 |
| 끝에 `속성이름 값` | 연결의 속성 값을 함께 넣음 |
| `connect bus A preserve relationship R to B` | `preserve` 를 붙임 ([MQL 문법과 조회의 preserve](/schema/mql#business-object-명령)) |
| `disconnect bus A relationship R from B` | `B → A` 연결을 끊음 |
| `disconnect bus A relationship R to B` | `A → B` 연결을 끊음 |

- 만든 연결의 id 가 필요하면 `select id dump` 를 받는 [add connection](#add-connection) 을 씁니다.
- 같은 두 객체 사이에 같은 관계가 여러 개면 `disconnect` 가 무엇을 끊는지 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 연결 id 를 알면 [delete connection](#delete-connection) 을 씁니다.
- JPO 에서는 `DomainRelationship.connect` 를 씁니다 ([연결](/jpo/api/write#연결)).

### add connection

연결을 만들고 `select id dump` 로 새 연결의 id 를 받습니다. 연결의 끝에 다른 연결을 두는 관계 (`fromrel`, `torel`) 도 이 명령으로 만듭니다.

```text
add connection 'EBOM' from 1234.5678.9012.3456 to 2345.6789.0123.4567 select id dump;
add connection 'MyRelToRel' fromrel 5678.1234.9012.3456 to 2345.6789.0123.4567 select id dump;
```

| 절 | 뜻 |
| --- | --- |
| `from 객체id`, `to 객체id` | 끝이 객체 |
| `fromrel 연결id`, `torel 연결id` | 끝이 연결 |
| `select id dump` | 새 연결의 id 를 돌려받음 |

- OOTB 는 거의 `fromrel`, `torel` 에만 이 명령을 쓰고, 객체끼리는 `connect bus` 를 씁니다.

### modify connection

```text
mod connection 5678.1234.9012.3456 Quantity '3';
modify connection 5678.1234.9012.3456 type 'MyEBOM';
modify connection 5678.1234.9012.3456 to 3456.7890.1234.5678;
```

| 항목 | 하는 일 |
| --- | --- |
| `속성이름 값` | 연결의 속성 값 |
| `type R` | 관계 종류를 바꿈 |
| `to 객체id` | to 쪽 객체를 바꿔 끼움 |
| `fromrel 연결id`, `torel 연결id` | 끝의 연결을 바꿈 |
| `owner U`, `organization O`, `project P` | 소유자, 조직, 협업 공간 |
| `add interface I`, `remove interface I` | 인터페이스 붙이기, 떼기 |

- `type` 을 바꿔도 연결 id 는 그대로인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

### delete connection

```text
delete connection 5678.1234.9012.3456;
```

연결 하나를 지웁니다. 양 끝 객체는 그대로입니다. 연결 id 는 `from[EBOM].id` select 나 `expand bus ... select rel id` 로 얻습니다 ([print connection](/schema/api/query#print-connection)).

## 상태 바꾸기

```text
promote bus 1234.5678.9012.3456;
demote bus 1234.5678.9012.3456;
approve bus 1234.5678.9012.3456 signature 'MySignature' comment '확인';
unsign bus 1234.5678.9012.3456 signature 'MySignature';
override bus 1234.5678.9012.3456;
```

| 명령 | 하는 일 |
| --- | --- |
| `promote bus` | 다음 상태로 한 단계 올림 |
| `demote bus` | 이전 상태로 한 단계 내림 |
| `approve bus ... signature S comment C` | 현재 상태의 서명 S 에 승인 |
| `unsign bus ... signature S` | 서명 S 를 지움 |
| `override bus` | 다음 promote 에서 현재 상태의 승인 조건을 건너뛰게 함 |

- promote, demote 에는 정책의 상태 트리거가 걸립니다. 확인 트리거가 막으면 오류가 나고 상태는 그대로입니다 ([라이프사이클과 promote](/trigger/lifecycle)).
- OOTB 는 `override bus` 바로 뒤에 `promote bus` 를 부릅니다. 건너뛰는 것이 서명뿐인지, 확인 트리거도 포함하는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- 여러 단계를 옮길 때 JPO 의 `setState` 는 promote 나 demote 를 되풀이합니다 ([상태 바꾸기](/jpo/api/write#상태-바꾸기)).

## 잠금

```text
lock bus 1234.5678.9012.3456;
unlock bus 1234.5678.9012.3456 comment '해제';
print bus 1234.5678.9012.3456 select locked locker dump |;
```

- 명령을 실행한 사용자가 잠근 사람이 됩니다. OOTB 는 다른 사용자로 잠그려고 `push context user` 로 바꾼 뒤 `lock bus` 를 부릅니다 ([context](/schema/api/session#context)).
- 잠긴 객체에는 잠근 사람만 파일을 넣을 수 있는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- `locked`, `locker` select 로 잠김 여부와 잠근 사람을 읽습니다 ([select 표현식](/schema/api/select)).

## 파일

```text
checkin bus 1234.5678.9012.3456 format 'generic' 'C:/work/a.txt';
checkin bus 1234.5678.9012.3456 unlock format 'generic' store 'STORE' append 'C:/work/b.txt';
checkout bus 1234.5678.9012.3456 format 'generic' file 'a.txt' 'C:/work/out';
print bus 1234.5678.9012.3456 select format.file.name dump |;
```

| 명령 | 절 |
| --- | --- |
| `checkin bus 객체id ... 경로` | `format F` 포맷. `store S` 저장소. `append` 이미 있는 파일을 두고 더함. `unlock` 넣은 뒤 잠금을 풂. 파일 경로는 맨 끝에 키워드 없이 씀 |
| `checkout bus 객체id format F file 이름 폴더` | 그 포맷의 파일 하나를 폴더로 꺼냄. 폴더는 맨 끝 |
| `delete bus 객체id format F file 이름` | 파일 하나를 지움 ([delete bus](#delete-bus)) |

- JPO 에서 부르면 경로는 서버의 경로입니다. OOTB 는 `context.createWorkspace()` 로 받은 서버 폴더를 씁니다.
- `append` 를 빼면 그 포맷의 기존 파일을 바꿔 넣는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- `checkout bus 객체id server format ...` 처럼 `server` 를 붙인 형태도 OOTB 에 있습니다. 경로가 서버에 있다는 뜻으로 보입니다. <Badge type="danger" text="검증 필요" />
- Document 계열 객체 (공통 문서 모델) 에 파일을 넣을 때 공식 문서는 `checkin bus` 대신 아래 프로그램을 부르라고 안내합니다. 이렇게 넣은 파일은 설치된 모든 앱에서 보입니다.

```text
execute program emxCommonDocument -method checkinBus 1234.5678.9012.3456 C:/work/ a.txt generic STORE false server '설명';
```

인자는 차례로 객체 id, 폴더, 파일 이름, 포맷, 저장소, 넣은 뒤 잠금을 풀지 (`true` / `false`), `server`, 설명입니다. `execute program` 은 [프로그램 실행](/schema/api/session#프로그램-실행) 에 있습니다.
