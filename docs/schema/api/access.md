# access (소유자, 잠금, 예약, 위임, 공유) <Badge type="info" text="원본 분석" />

**객체 하나** 를 누가 보고 고칠 수 있는지 확인하고 바꾸는 문장입니다. 상태마다의 기본 권한은 정책이 정합니다 ([Policy 의 권한](/schema/policy#권한-access)). 여기서는 정책의 권한에 더해 객체마다 따로 정하는 것을 다룹니다.

| 이름 | 뜻 | 바꾸거나 해제하는 방법 |
| --- | --- | --- |
| 소유자, 조직, 협업 공간 | 객체를 소유한 사용자와, 그 객체가 속한 조직, 협업 공간. 객체마다 하나씩 | 다른 값으로 바꿈 |
| 잠금 (lock) | 파일을 고치는 동안 다른 사람이 덮어쓰지 못하게 함 | 파일을 다시 체크인하거나 `unlock` |
| 예약 (reserve) | 객체를 고치는 중이라고 표시해 둠. 예약한 사람과 사유를 남길 수 있음 | `unreserve` |
| 위임 (grant) | 사람이나 역할에게 이 객체의 권한 몇 개를 줌 | `revoke` |
| 공유 (ownership, access) | 조직, 협업 공간, 사람, 다른 객체와 함께 씀 | `remove ownership`, `remove access` |

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 소유자 바꾸기 | `mod bus 객체id owner 'userB';` |
| 조직, 협업 공간 바꾸기 | `mod bus 객체id organization 'MyCompany' project 'MyProject';` |
| 잠그기, 잠금 해제 | `lock bus 객체id;` `unlock bus 객체id;` |
| 잠겨 있는지와 잠근 사람 | `print bus 객체id select locked locker dump;` |
| 예약, 예약 해제 | `mod bus 객체id reserve comment '수정 중';` `mod bus 객체id unreserve;` |
| 예약한 사람 보기 | `print bus 객체id select reserved reservedby reservedstart reservedcomment dump;` |
| 위임, 위임 회수 | `mod bus 객체id grant 'userB' access read,show key 'K1';` `mod bus 객체id revoke grantee 'userB' key 'K1';` |
| 협업 공간과 공유 | `mod bus 객체id add ownership 'MyCompany' 'MyProject' for 'Multiple Ownership For Object' as read,show;` |
| 내가 가진 권한 보기 | `print bus 객체id select current.access dump;` |
| 고칠 권한이 있는지 확인하기 | `print bus 객체id select current.access[modify] dump;` |

## 소유자

객체에는 소유자(`owner`), 조직(`organization`), 협업 공간(`project`)이 하나씩 있습니다. 정책의 `owner` 규칙과 `single organization`, `single project` 조건이 이 값을 봅니다 ([조건](/schema/policy#조건)).

**문법**

```text
modify bus 객체 [owner 사용자] [organization 조직] [project 협업공간];
```

| 절 | 뜻 |
| --- | --- |
| `owner U` | 새 소유자. 사람 이름. `changeowner` 권한이 필요 |
| `organization O` | 조직. 조직인 역할(role)의 이름. `changesov` 권한이 필요한 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `project P` | 협업 공간. 프로젝트인 역할(role)의 이름. 위와 같음 |

**예**

```text
mod bus 1234.5678.9012.3456 owner 'userB';
mod bus 1234.5678.9012.3456 organization 'MyCompany' project 'MyProject' owner 'userB';
print bus 1234.5678.9012.3456 select owner organization project dump |;
```

**결과**

```text
userB|MyCompany|MyProject
```

조직과 협업 공간을 비우려면 빈 값을 줍니다.

```text
mod bus 1234.5678.9012.3456 project '' organization '';
```

**퇴사자가 소유한 객체의 소유자 바꾸기.** 먼저 몇 개인지 세고 목록을 받아 문장을 만듭니다 ([여러 객체를 한 번에](/schema/api/bus#여러-객체를-한-번에)). `* * *` 는 모든 타입을 훑으므로 타입을 나눠서 실행합니다.

```text
eval expr 'count TRUE' on temp query bus 'MyPart' * * where "owner == 'userA'";
temp query bus 'MyPart' * * where "owner == 'userA'" select id current dump | output 'C:/work/owner.txt';
```

**주의**

- **조직과 협업 공간은 화면에 보이는 제목이 아니라 역할(role)의 이름으로 적습니다.** `print role 'MyProject' select isaproject isanorg dump |` 가 `TRUE|FALSE` 면 협업 공간입니다.
- **소유자를 바꿀 때는 협업 공간도 맞는지 확인합니다.** 새 소유자가 그 협업 공간에 속하지 않으면, `context owner` 와 `single project` 를 함께 쓰는 권한 규칙이 적용되지 않아 소유자인데도 고치지 못합니다.
- `changeowner` 트리거 프로그램 안에서는 `owner` 를 다시 바꾸지 않습니다. 소유자를 바꾸면 이 트리거가 실행되므로 끝없이 되풀이될 수 있습니다.

JPO 에서는 [setPrimaryOwnership](/jpo/api/domain-object#setprimaryownership), [TransferOwnership](/jpo/api/domain-object#transferownership) 을 씁니다.

## 잠금

파일을 체크아웃해 고치는 동안 다른 사람이 같은 파일을 덮어쓰지 않도록 객체를 잠급니다.

**문법**

```text
lock bus 객체;
unlock bus 객체 [comment 설명];
```

| 절 | 뜻 |
| --- | --- |
| `lock bus` | 명령을 실행한 사용자가 잠근 사람이 됨. 다른 사람 이름을 주는 절은 없음 |
| `comment 설명` | 잠금을 해제한 사유. 이력에 남는 것으로 보임 <Badge type="danger" text="검증 필요" /> |

`checkin bus … unlock` 은 체크인하면서 잠금을 풀고, `checkout bus … lock` 은 체크아웃하면서 잠급니다 ([파일](/schema/api/file)).

**예**

```text
lock bus 1234.5678.9012.3456;
print bus 1234.5678.9012.3456 select locked locker dump |;
unlock bus 1234.5678.9012.3456;
```

**결과**

```text
TRUE|userA
```

| select | 값 |
| --- | --- |
| `locked` | `TRUE` / `FALSE` |
| `locker` | 잠근 사람 이름. 안 잠겨 있으면 빈 값 |

**잠긴 채 남은 것 찾기**

```text
temp query bus 'MyDoc' * * where "locked == TRUE && locker == 'userA'" select id modified dump |;
```

**다른 사람이 잠근 것 풀기.** 잠근 사람이 휴가 중일 때 씁니다. 잠근 사람이 아니면 `unlock` 권한이 있어야 하므로, 권한이 있는 관리자가 풉니다. 먼저 누가 잠갔는지 기록해 둡니다.

```text
print bus 1234.5678.9012.3456 select type name revision locker dump |;
unlock bus 1234.5678.9012.3456 comment 'Released by admin';
```

잠근 사람으로 context 를 바꿔 푸는 방법도 있습니다 ([push context](/schema/api/context#push-context)).

**주의**

- **Document 계열은 문서가 아니라 버전 객체에서 잠금을 확인합니다.** 화면에서 파일을 잠그면 파일마다 딸린 버전 객체가 잠깁니다. 문서의 `locked` 는 `FALSE` 입니다 ([문서 객체와 버전 객체](/jpo/files#문서-객체와-버전-객체)). 버전 객체는 이렇게 찾습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'Active Version' recurse to 1
    select bus id attribute[Title] locked locker dump |;
```

- **속성 수정을 막으려고 잠금을 쓰지 않습니다.** 잠금은 파일을 위한 것입니다. 정책에 `enforce`(잠금 강제)가 켜져 있으면 잠근 사람만 체크인할 수 있는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> `print policy 'MyPartPolicy'` 에 `locking not enforced` 라고 나오면 꺼진 것입니다.

JPO 에서는 `bo.lock(context)`, `bo.unlock(context)` 를 씁니다 ([lock, unlock](/jpo/api/business-object#lock-unlock)).

## 예약

"지금 내가 고치는 중" 이라고 객체나 연결에 표시합니다. 3DEXPERIENCE 앱의 자물쇠(Lock)가 이 예약입니다. MQL 의 `lock` 과는 다른 것이고, select 도 따로입니다.

**문법**

```text
modify bus 객체 reserve [user 사용자] [comment 설명];
modify bus 객체 {unreserve | !reserve};
modify connection 연결id reserve [user 사용자] [comment 설명];
```

| 절 | 뜻 |
| --- | --- |
| `reserve` | 예약. `reserve` 권한이 필요 |
| `user U` | 예약한 사람을 U 로 적음. 빼면 명령을 실행한 사용자. OOTB 는 다른 사람을 대신해 예약할 때 씀 |
| `comment 설명` | 예약한 사유 |
| `unreserve`, `!reserve` | 예약 해제. `unreserve` 권한이 필요 |

**예**

```text
mod bus 1234.5678.9012.3456 reserve comment 'Editing BOM';
mod bus 1234.5678.9012.3456 reserve user 'userB' comment 'Editing BOM';
print bus 1234.5678.9012.3456 select reserved reservedby reservedstart reservedcomment dump |;
mod bus 1234.5678.9012.3456 unreserve;
```

**결과**

```text
TRUE|userB|12/23/2026 10:15:42 AM|Editing BOM
```

| select | 값 |
| --- | --- |
| `reserved` | `TRUE` / `FALSE` |
| `reservedby` | 예약한 사람 |
| `reservedstart` | 예약한 일시 |
| `reservedcomment` | 예약한 사유 |

연결에서도 같은 select 를 씁니다: `print connection 연결id select reserved reservedby dump |`.

**어떤 사람이 예약해 둔 것 모두 찾기**

```text
temp query bus 'MyPart' * * where "reserved == TRUE && reservedby == 'userA'" select id reservedstart dump |;
```

**예약이 실제로 막는 것은 정책이 정합니다.** 정책 규칙에 예약 조건을 붙여 "예약한 사람만 고친다" 를 만듭니다 ([정책 문법](/schema/api/admin-policy#권한)).

| 정책 규칙의 조건 | 규칙이 적용되는 때 |
| --- | --- |
| `no reserve` | 아무도 예약하지 않았을 때 |
| `context reserve` | 내가 예약했을 때 |
| `inclusive reserve` | 내가 예약했거나 아무도 예약하지 않았을 때 |
| `any reserve` | 예약을 따지지 않음 |

상태에 `enforcereserveaccess` 를 켜는 방법도 있습니다. 예약한 사람만 고치게 하는 설정으로 보입니다. <Badge type="danger" text="검증 필요" /> 둘 다 없는 정책이면 예약은 표시일 뿐 다른 사람을 막지 않는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

## 위임

위임(grant)은 사람이나 역할에게 이 객체의 권한 몇 개를 주는 것입니다. 정책을 고치지 않고 객체 하나만 열어 줄 때 씁니다.

**문법**

```text
modify bus 객체 grant 사용자,... access 권한,... [key 키이름];
modify bus 객체 revoke [all] [grantor 준사람] [grantee 받은사람] [key 키이름];
```

| 절 | 뜻 |
| --- | --- |
| `grant U,...` | 받는 사람이나 역할. 여럿이면 쉼표로 이음 |
| `access A,...` | 줄 권한. 쉼표로 이음. 이름은 [권한 목록](/schema/policy#권한-목록) |
| `key K` | 위임을 구별하는 이름(key). 준 사람, 받은 사람, key 셋이 하나의 위임을 가리킴. 나중에 이것만 골라 회수함 |
| `revoke all` | 이 객체의 위임을 모두 회수함 |
| `revoke grantor G` | G 가 준 위임만 회수함 |
| `revoke grantee U` | U 가 받은 위임만 회수함 |
| `revoke … key K` | key 가 K 인 위임만 회수함. 앞의 조건과 함께 써서 좁힘 |

준 사람(grantor)은 적지 않습니다. **명령을 실행한 사용자** 가 준 사람이 됩니다. 위임하려면 그 객체에 `grant` 권한이 있어야 합니다.

**예**

```text
mod bus 1234.5678.9012.3456 grant 'userB' access read,show,checkout key 'REVIEW-001';
print bus 1234.5678.9012.3456 select grantor grantee granteeaccess dump |;
mod bus 1234.5678.9012.3456 revoke grantee 'userB' key 'REVIEW-001';
```

**결과**

```text
userA|userB|read,show,checkout
```

`print bus` 문장의 결과입니다. 위임이 여러 개면 `grantor` 값이 모두 나온 뒤 `grantee` 값이 모두 나옵니다. 위임이 둘이면 `준1|준2|받은1|받은2|권한1|권한2` 순서입니다.

| select | 값 |
| --- | --- |
| `grantor`, `grantee`, `granteeaccess` | 준 사람, 받은 사람, 받은 권한(쉼표로 이음). 위임마다 하나씩 |
| `grantor[userA]`, `grantee[userB]` | 그 사람이 준 것, 받은 것이 있으면 `TRUE` |
| `grant[userA,userB]` | userA 가 userB 에게 준 것이 있으면 `TRUE` |
| `grant[userA,userB].granteeaccess` | 그 위임의 권한 |

**내가 위임받은 객체 찾기**

```text
temp query bus 'MyPart' * * where "grantee == 'userB'" select id dump |;
```

**주의**

- **모두 회수할 때는 `revoke all` 이라고 적습니다.** 조건 없이 `revoke` 만 썼을 때의 동작은 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- **OOTB 가 준 위임까지 회수하지 않습니다.** 결재선(`Route`)이나 Workspace 기능도 위임을 쓰고, 이때 준 사람은 `Workspace Access Grantor` 같은 시스템 사용자입니다. 이런 객체에서는 `revoke all` 대신 `grantor` 나 `key` 로 내가 준 것만 회수합니다.
- 새로 만들 기능에는 위임보다 [공유](#공유) 를 권합니다. OOTB 에는 문서, 회의, 이슈의 권한을 공유로 옮기는 이관 JPO(`emxCommonDocumentOwnershipMigration` 등)가 들어 있습니다.

JPO 에서는 [revokeAccess](/jpo/api/domain-object#revokeaccess), [grantAccessRights](/jpo/api/business-object#grantaccessrights) 를 씁니다.

## 공유

공유는 객체에 공유 항목을 더해 다른 조직, 협업 공간, 사람도 쓰게 하는 것입니다. 항목은 여러 개 더할 수 있습니다. 화면의 "공유(Sharing)" 탭이 보여 주는 것이 이 항목입니다.

**문법**

```text
modify bus 객체 add ownership 공유대상 [as 권한,...];
modify bus 객체 remove ownership 공유대상 [as 권한,...];

modify bus 객체 add access 연결대상 [as 권한,...];
modify bus 객체 remove access 연결대상 [as 권한,...];

공유대상:
    조직 협업공간 [for 항목이름]
    bus 객체 [for 항목이름]
    relationship 연결id [for 항목이름]

연결대상:
    bus 객체 [for 항목이름]
    relationship 연결id [for 항목이름]
```

| 절 | 뜻 |
| --- | --- |
| `조직 협업공간` | 이 조직, 이 협업 공간으로 일하는 사람에게 줌. 한쪽을 따지지 않으려면 그 자리에 `-` 를 적음 |
| `- '이름_PRJ'` | 사람 한 명. 사람마다 있는 개인 협업 공간 `userB_PRJ` 를 씀 |
| `bus 객체` | 다른 객체의 권한을 **물려받음**. 폴더 안의 문서가 폴더의 권한을 따르게 할 때 |
| `for 항목이름` | 공유 항목을 구별하는 이름. 조직과 협업 공간이 같아도 이 이름이 다르면 다른 항목. 화면이 만드는 항목은 `Multiple Ownership For Object` |
| `as 권한,...` | 줄 권한. `as all` 도 됨. `remove` 에 쓰면 그 권한만 빼고, `remove` 에서 `as` 를 빼면 항목을 통째로 뺌 |

`ownership inherit` 라는 절은 없습니다. 물려받기는 `add ownership bus 부모` 로 합니다.

**예**

```text
mod bus 1234.5678.9012.3456 add ownership 'MyCompany' 'MyProject' for 'Multiple Ownership For Object' as read,show;
mod bus 1234.5678.9012.3456 add ownership - 'userB_PRJ' for 'Multiple Ownership For Object' as read,show,modify;
mod bus 1234.5678.9012.3456 add ownership bus 2345.6789.0123.4567 for 'Inherited Access' as read,show;
mod bus 1234.5678.9012.3456 add access bus 2345.6789.0123.4567 for 'Inherited Access' as read,show;
```

첫째는 협업 공간과, 둘째는 사람 한 명과 공유합니다. 셋째와 넷째는 객체 `2345.6789.0123.4567` 에 권한이 있는 사람이 이 객체도 읽게 합니다. 부모의 권한 가운데 `as` 에 적은 것만 물려받는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

**결과 읽기**

```text
print bus 1234.5678.9012.3456 select ownership dump;
print bus 1234.5678.9012.3456 select ownership.access dump |;
```

```text
MyCompany|MyProject|Multiple Ownership For Object,-|userB_PRJ|Multiple Ownership For Object,2345.6789.0123.4567|Inherited Access
```

`ownership` 의 값 하나는 `조직|협업공간|항목이름` 세 부분이고, 물려받은 항목은 `객체id|항목이름` 두 부분입니다. **값 안에 `|` 가 들어 있으므로** 이 select 는 `dump |` 대신 쉼표로 받습니다.

| select | 값 |
| --- | --- |
| `ownership` | 공유 항목 전체. 위 형식 |
| `ownership.organization`, `ownership.project` | 조직, 협업 공간 |
| `ownership.access` | 권한. 쉼표로 이음 |
| `ownership.comment` | `for` 에 적은 공유 항목 이름 |
| `ownership.businessobject`, `ownership.relationship` | 물려받은 객체, 연결의 id |
| <code>ownership[MyCompany&#124;MyProject&#124;항목이름]</code> | 그 항목이 있으면 `TRUE` |
| <code>ownership[MyCompany&#124;MyProject&#124;항목이름].access</code> | 그 항목의 권한 |
| `access`, `access.businessobject`, `access.comment` | `add access` 로 더한 항목 |

객체 자신의 조직과 협업 공간은 `organization`, `project` 로 따로 읽습니다.

**이 협업 공간에 공유된 객체 찾기**

```text
temp query bus 'MyPart' * * where "ownership.project == 'MyProject'" select id dump |;
```

**권한 바꾸기.** 고치는 문장은 없습니다. 빼고 다시 더합니다. 한 문장에 이어 써도 됩니다.

```text
mod bus 1234.5678.9012.3456
    remove ownership 'MyCompany' 'MyProject' for 'Multiple Ownership For Object' as all
    add ownership 'MyCompany' 'MyProject' for 'Multiple Ownership For Object' as read,show,modify,checkout;
```

**ownership 과 access 의 차이**

| | `ownership` | `access` |
| --- | --- | --- |
| 대상 | 조직과 협업 공간, 사람, 객체, 연결 | 객체, 연결 |
| 화면의 접근 권한 표 | 보임 | 보이지 않는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| OOTB 가 쓰는 곳 | 공유 화면, 폴더와 내용물, 담당자 | 분류, 산출물, 변경 관리에서 상위 객체의 권한을 따르게 할 때 |

둘 다 **권한을 더하는** 것입니다. 정책이 준 권한을 줄이는 데는 쓰지 못하는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

**주의**

- **항목을 뺄 때는 더할 때와 똑같은 `for` 이름을 적습니다.** 먼저 `ownership.comment` 로 이름을 읽습니다.
- **`read` 와 `show` 를 함께 줍니다.** `show` 가 없으면 목록과 검색에 보이지 않습니다 ([권한 목록](/schema/policy#권한-목록)).
- **사람 한 명과 공유할 때는 `userB` 가 아니라 `userB_PRJ` 를 적습니다.**
- 공유 항목을 더하거나 빼려면 `changesov` 권한이 필요합니다. OOTB 코드도 먼저 `current.access[changesov]` 를 확인합니다.

JPO 에서는 `DomainAccess.createObjectOwnership`, `deleteObjectOwnership` 을 씁니다. `Reader`, `Author` 같은 권한 묶음 이름도 여기서 씁니다 ([소유권 공유, 접근 권한](/jpo/api/util/access)).

## 내 권한 보기

지금 로그인한 사용자가 이 객체에 무엇을 할 수 있는지 봅니다. 정책, 소유자, 위임, 공유를 모두 따진 결과입니다.

**문법**

```text
print bus 객체 select current.access [current.access[권한]] dump [구분자];
```

| select | 값 |
| --- | --- |
| `current.access` | 지금 상태에서 내가 가진 권한. 쉼표로 이음. 전부면 `all` |
| `current.access[modify]` | 그 권한이 있으면 `TRUE`, 없으면 `FALSE` |
| `from[EBOM].to.current.access[modify]` | 연결된 상대 객체에 대한 내 권한 |

**예**

```text
print bus 1234.5678.9012.3456 select current current.access dump |;
print bus 1234.5678.9012.3456 select current.access[modify] current.access[promote] current.access[delete] dump |;
```

**결과**

```text
In Work|read,modify,checkout,checkin,lock,unlock,promote,fromconnect,toconnect,show
TRUE|TRUE|FALSE
```

권한 이름은 [권한 목록](/schema/policy#권한-목록) 의 것을 씁니다.

**내가 고칠 수 있는 것만 찾기.** `where` 에도 쓸 수 있습니다. 객체마다 권한을 따지므로 다른 조건으로 먼저 줄입니다.

```text
temp query bus 'MyPart' * * where "current == 'In Work' && current.access[modify] == TRUE" select id dump |;
```

**연결할 권한이 있는지 확인하기.** 양쪽 객체의 권한을 모두 봅니다.

```text
print bus 1234.5678.9012.3456 select current.access[fromconnect] dump;
print bus 2345.6789.0123.4567 select current.access[toconnect] dump;
```

**다른 사람의 권한 보기.** `current.access` 에 사람 이름을 넣는 형식은 없습니다. 그 사람으로 context 를 바꿔서 봅니다. OOTB 의 `AccessUtil.hasAccess` 도 사람마다 이렇게 합니다 ([push context](/schema/api/context#push-context)).

```text
push context user 'userB';
print bus 1234.5678.9012.3456 select exists dump;
print bus 1234.5678.9012.3456 select current.access dump;
pop context;
```

- `exists` 가 `FALSE` 면 그 사람에게는 객체가 **보이지도 않습니다.** `show` 권한이 없다는 뜻입니다.
- 역할에 따라 권한이 달라지므로 `role` 까지 맞춰 확인합니다. 역할을 빼면 화면에서 보는 것과 다를 수 있습니다.

**권한이 없는 원인을 찾는 순서**

| 볼 것 | 문장 |
| --- | --- |
| 1. 지금 접속한 사용자 | `print context;` |
| 2. 객체의 상태와 소유자 | <code>print bus 객체id select policy current owner organization project dump &#124;;</code> |
| 3. 내 권한 | `print bus 객체id select current.access dump;` |
| 4. 그 상태의 규칙 | `print policy 'MyPartPolicy';` 에서 그 상태의 `owner`, `public`, `user` 권한 규칙 |
| 5. 예약, 잠금 | <code>print bus 객체id select reserved reservedby locked locker dump &#124;;</code> |

**주의**

- **권한은 관리자가 아니라 실제 사용자로 접속해 확인합니다.** 관리자(`User Agent` 등)로 접속하면 거의 모든 권한이 `TRUE` 입니다.
- **권한이 `TRUE` 인데 실패하면 오류 메시지를 끝까지 읽습니다.** 권한은 있어도 트리거가 막았을 수 있습니다 ([오류](/schema/api/syntax#오류)).

JPO 에서는 `FrameworkUtil.hasAccess(context, obj, "modify")` 를 씁니다 ([로그인 사용자의 권한 확인](/jpo/api/util/access#로그인-사용자의-권한-확인)).
