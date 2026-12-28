# 소유권 공유, 접근 권한 <Badge type="info" text="원본 분석" />

객체를 다른 조직, 협업 공간, 사람과 함께 쓰게 하는 소유권 공유 (multiple ownership) 와, 로그인 사용자나 다른 사용자가 객체에 어떤 권한을 가졌는지 확인하는 메서드입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다.

샘플: [XX_UtilAccess_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilAccess_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 객체를 다른 조직, 협업 공간과 공유 | [`DomainAccess.createObjectOwnership(context, id, org, project, access, comment)`](#조직-협업-공간과-공유) |
| 객체를 사람 한 명과 공유 | [`DomainAccess.createObjectOwnership(context, id, personId, access, comment)`](#사람과-공유) |
| 다른 객체의 권한을 물려받게 하기 | [`DomainAccess.createObjectOwnership(context, id, fromId, comment)`](#다른-객체의-권한-물려받기) |
| 공유 하나 해제하기 | [`DomainAccess.deleteObjectOwnership(...)`](#공유-해제하기) |
| 공유했는지 확인 | [`DomainAccess.hasObjectOwnership(...)`](#공유했는지-확인) |
| 공유 목록 읽기 | [`DomainAccess.getAccessSummaryList(context, id)`](#공유-목록-읽기) |
| 모든 공유 해제하기 | [`DomainAccess.clearMultipleOwnership(context, id)`](#모든-공유-해제하기) |
| 공유할 때 전달할 수 있는 권한 이름과 실제 권한 보기 | [`DomainAccess.getLogicalNames`, `getPhysicalAccessMasks`](#쓸-수-있는-권한-이름) |
| 로그인 사용자에게 권한이 있는지 확인 | [`FrameworkUtil.hasAccess(context, obj, "modify")`](#로그인-사용자의-권한-확인) |
| 다른 사용자에게 권한이 있는지 확인 | [`AccessUtil.hasAccess(context, id, persons, accesses)`](#다른-사용자의-권한-확인) |
| 객체 자체의 조직, 협업 공간, 소유자 바꾸기 | [`obj.setPrimaryOwnership`, `obj.TransferOwnership`](#객체의-조직-협업-공간-소유자-바꾸기) |
| 위임한 권한 (grant) 회수하기 | [`obj.revokeAccess(context, grantor, grantee)`](#위임한-권한-회수하기) |

## 먼저 알아 둘 것

객체에 대한 권한은 아래 네 가지로 정해집니다. 이 페이지의 `DomainAccess` 는 세 번째인 소유권 공유를 다룹니다.

| 권한을 정하는 것 | 내용 | 다루는 곳 |
| --- | --- | --- |
| 정책 규칙 | 상태마다 소유자 (`owner`), 모든 사용자 (`public`), 지정한 역할이나 사용자 (`user`) 에게 주는 권한. 보안 컨텍스트의 조직, 협업 공간으로 조건을 붙일 수 있음 | [Policy 권한](/schema/policy#권한-access) |
| 객체의 조직, 협업 공간 | 객체마다 하나씩 있는 값 (select `organization`, `project`). 정책 규칙의 `single organization`, `single project` 조건이 이 값을 봄 | [객체의 조직, 협업 공간, 소유자 바꾸기](#객체의-조직-협업-공간-소유자-바꾸기) |
| 소유권 공유 | 객체에 공유 항목을 더해 다른 조직, 협업 공간, 사람에게도 권한을 줌 (MQL `add ownership`). 여러 개를 더할 수 있고, 다른 객체의 권한을 물려받게 하는 항목도 있음 | 이 페이지 |
| 권한 위임 (grant) | 정책을 고치지 않고 객체 하나에 대해 사람이나 역할에게 권한 몇 개를 줌. 명령을 실행한 사용자가 준 사람 (grantor) 이 됨 | [위임한 권한 회수하기](#위임한-권한-회수하기) |

소유권 공유 항목 하나는 아래 네 부분으로 이루어집니다.

| 부분 | 값 | 값이 없을 때 |
| --- | --- | --- |
| 조직 | 조직 이름 (`MyOrg`) | `null` 이나 `""` 를 전달. MQL 에는 `-` 로 들어감 (조직을 따지지 않는다는 뜻). `"ADMINISTRATION"` 도 `-` 로 바뀜 |
| 협업 공간 | 협업 공간 이름 (`MyCollabSpace`). 사람이면 개인 협업 공간 `<로그인 아이디>_PRJ`, 사용자 그룹이면 그룹 이름 | 위와 같음 |
| comment | 공유 항목 이름 (MQL 의 `for`). 조직과 협업 공간이 같은 항목끼리 구별할 때 씀. 보통 `DomainAccess.COMMENT_MULTIPLE_OWNERSHIP` 를 전달함 | `null` 은 `""` 로 바뀜 |
| 권한 | `Read` 같은 논리 이름, 또는 `read,show` 같은 실제 권한 목록 ([쓸 수 있는 권한 이름](#쓸-수-있는-권한-이름)) | 반드시 전달 |

- 조직, 협업 공간이 같아도 comment 가 다르면 다른 항목입니다. 공유를 확인하거나 해제할 때는 공유할 때와 같은 comment 를 전달합니다.
- 공유 항목은 그 조직, 협업 공간으로 일하는 사용자에게 정책이 준 권한에 더해 권한을 줍니다. 정책의 `revoke` 규칙으로 뺀 권한을 공유로 다시 줄 수 있는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" /> ([revoke](/schema/policy#revoke)).
- 공유 항목을 더하거나 빼려면 그 객체에 `changesov` 권한이 필요합니다. OOTB 도 먼저 select `current.access[changesov]` 를 확인합니다. 이 페이지의 메서드는 대부분 로그인 사용자로 실행합니다. 슈퍼유저로 실행하려면 `pushContext` 나 `runAsUserAgent` 를 받는 형태를 쓰거나 [pushContext](/jpo/api/util/transaction) 로 감쌉니다.

공유 항목 이름 (comment) 으로 쓰는 OOTB 상수입니다. 직접 만든 코드에서는 보통 첫 번째 상수를 씁니다.

| 상수 | 값 | OOTB 가 쓰는 경우 |
| --- | --- | --- |
| `DomainAccess.COMMENT_MULTIPLE_OWNERSHIP` | `Multiple Ownership For Object` | 화면에서 공유할 때, 결재선이나 회의에 사람을 넣을 때 |
| `DomainAccess.COMMENT_OWNER_ACCESS` | `Owner Access` | 결재선 (`Route`) 의 소유자에게 권한을 줄 때 |
| `DomainAccess.COMMENT_GRANTING_ACCESS` | `Granting Access For Object` | 공동 소유자에게 권한을 줄 때 |
| `DomainAccess.COMMENT_MULTIPLE_OWNERSHIP_GRANTED` | `Access Granted Through` | 이슈 담당자에게 권한을 줄 때. 결재선에 연결된 객체의 권한을 결재할 사람에게 줄 때도 쓰며, 이때는 뒤에 결재선 이름을 이어 붙임 |

## 조직, 협업 공간과 공유

다른 조직이나 협업 공간의 사람들도 객체를 쓸 수 있게 공유 항목을 더합니다. 데이터를 바꿉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.createObjectOwnership(context, objectId, organization, project, access, comment)` | `objectId`: 공유할 객체의 id. `organization`, `project`: 조직, 협업 공간 이름. 한쪽만 정하려면 다른 쪽에 `""` 를 전달. `access`: 권한 ([권한 이름](#쓸-수-있는-권한-이름)). `comment`: 공유 항목 이름 | `void` |
| `DomainAccess.createObjectOwnership(context, objectId, organization, project, access, comment, replace)` | `replace`: `true` 면 같은 항목이 이미 있을 때 권한을 바꿈. 위 형태는 `false` | `void` |

```java
DomainAccess.createObjectOwnership(context, objectId, "MyOrg", "MyCollabSpace", "Read",
        DomainAccess.COMMENT_MULTIPLE_OWNERSHIP);
```

- 실행하는 MQL 은 `modify bus <objectId> add ownership <조직> <협업 공간> for <comment> as <권한1>, <권한2> ...` 입니다. `access` 가 논리 이름이면, 객체의 정책에 정해 둔 실제 권한 목록으로 바꿔 넣습니다.
- `replace` 가 `true` 이고 같은 `조직 | 협업 공간 | comment` 항목이 있으면, MQL 하나로 지금 권한을 빼고 (`remove ownership`) 새 권한을 더합니다 (`add ownership`). 이때 `read`, `show` 는 빼지도 더하지도 않습니다. 그래서 원래 있던 `read`, `show` 는 남고, 없던 `read`, `show` 는 새 권한에 있어도 들어가지 않습니다.
- `replace` 가 `false` 면 같은 항목이 이미 있어도 그대로 `add ownership` 합니다. 지금 권한을 빼지 않으므로, 권한을 줄일 때는 `true` 를 전달합니다.
- 로그인 사용자로 실행하고 트랜잭션은 열지 않습니다. 여러 객체를 함께 바꾸면 [트랜잭션](/jpo/api/util/transaction) 으로 묶습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainAccess.createObjectOwnershipForUserGroups(context, objectId, group, access, comment)` | 사용자 그룹과 공유할 때만 씀. 그룹 이름 (`group`) 을 협업 공간 자리에 넣어 위 메서드를 호출함 |
| `DomainAccess.createObjectOwnershipMultiple(context, objectId, rows, replace, policy, ownerships)` | 공유 항목 여러 개를 한 번에 더하는 형태. `rows` 는 항목마다 Map 하나이고 키는 `org`, `proj`, `comment`, `access`. OOTB 에서 드물게 씀 |
| `DomainAccess.createObjectOwnership(context, objectId, organization, project, access, comment, replace, policy, ownerships)` | 객체의 정책 이름과 지금 있는 공유 항목 목록을 함께 전달해 조회를 줄이는 형태. OOTB 에서 드물게 씀 |
| `obj.setPrimaryOwnership(context, project, organization)` | 공유를 더하지 않고 객체 자체의 협업 공간, 조직을 바꿈 ([setPrimaryOwnership](/jpo/api/domain-object#setprimaryownership)) |

## 사람과 공유

객체를 사람 한 명과 공유합니다. 담당자, 검토자에게 권한을 줄 때 OOTB 가 가장 많이 쓰는 형태입니다. 데이터를 바꿉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.createObjectOwnership(context, objectId, personId, access, comment)` | `personId`: 사람의 `Person` 객체 id ([Person 객체 id](/jpo/api/util/person)). 나머지는 [위](#조직-협업-공간과-공유) 와 같음 | `void` |
| `DomainAccess.createObjectOwnership(context, objectId, personId, access, comment, pushContext, replace)` | **`pushContext` 가 `replace` 앞**. `pushContext`: `true` 면 슈퍼유저로 실행하고 끝나면 되돌림. `replace`: `true` 면 같은 항목이 이미 있을 때 권한을 바꿈 | `void` |

```java
String personId = PersonUtil.getPersonObjectID(context, "gdhong");
DomainAccess.createObjectOwnership(context, objectId, personId, "Read", DomainAccess.COMMENT_MULTIPLE_OWNERSHIP);
```

- 안에서 `Person` 객체의 이름 (로그인 아이디) 을 읽고, 조직 없이 개인 협업 공간 `<로그인 아이디>_PRJ` 로 [조직, 협업 공간과 공유](#조직-협업-공간과-공유) 의 형태를 호출합니다. 그래서 공유를 확인하거나 해제할 때는 협업 공간에 `<로그인 아이디>_PRJ` 를 전달합니다 ([공유 해제하기](#공유-해제하기)).
- 사용자 그룹과 공유한 항목은 협업 공간 자리에 `_PRJ` 없이 그룹 이름만 들어 있습니다. 확인하거나 해제할 때도 그룹 이름을 그대로 전달합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainAccess.createObjectOwnership(context, objectId, personId, access, comment, replace)` | 로그인 사용자로만 실행하는 형태. 위 7 개 인자 형태가 안에서 이것을 호출함 |
| `DomainAccess.createObjectOwnership(context, new String[] {objectId, personId, access, comment})` | 값을 배열로 전달하는 형태. 배열 길이가 4 가 아니면 예외 없이 아무것도 하지 않음 |
| `DomainAccess.createObjectOwnership(context, objectId, "", userName + "_PRJ", access, comment)` | 결과가 같음. 로그인 아이디를 이미 알면 `Person` 객체를 조회하지 않아도 됨 |

## 다른 객체의 권한 물려받기

객체가 다른 객체 (`fromId`) 의 권한을 물려받게 합니다. 폴더 안의 문서가 폴더의 권한을 따르게 할 때 씁니다. 이 객체에 `fromId` 를 가리키는 공유 항목이 더해집니다. 데이터를 바꿉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.createObjectOwnership(context, objectId, fromId, comment)` | `objectId`: 권한을 물려받을 객체의 id. `fromId`: 권한을 물려줄 객체의 id. `comment`: 공유 항목 이름 (`null` 은 `""` 로 바뀜) | `void` |
| `DomainAccess.createObjectOwnership(context, objectId, fromId, comment, runAsUserAgent)` | `runAsUserAgent`: `true` 면 슈퍼유저로 실행. 위 형태는 `false` | `void` |

```java
DomainAccess.createObjectOwnership(context, doc.getObjectId(context), objectId, DomainAccess.COMMENT_MULTIPLE_OWNERSHIP);
```

- 위 예제에서는 문서 (`doc`) 가 부품의 권한을 물려받습니다.
- 실행하는 MQL 은 `modify bus <objectId> add ownership bus <fromId> for <comment>` 입니다. `DomainAccess` page ([쓸 수 있는 권한 이름](#쓸-수-있는-권한-이름)) 에 이 객체의 정책이 물려받을 수 있는 권한 (`accessMasksInheritanceLimit`) 이 정해져 있으면 끝에 `as <그 권한>` 을 붙입니다.
- `fromId` 객체에 권한이 있는 사람이 이 객체도 쓰게 됩니다. `as` 가 붙으면 그 가운데 `as` 에 적은 권한만 물려받는 것으로 보입니다 <Badge type="danger" text="검증 필요" />.
- [사람과 공유](#사람과-공유) 하는 5 개 인자 형태에서 `access` 를 빠뜨리면 컴파일 오류 없이 이 4 개 인자 형태가 호출됩니다. 그러면 그 사람과 공유되지 않고, `Person` 객체의 권한을 물려받는 항목이 생깁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainAccess.createObjectOwnershipwithPolicy(context, objectId, fromId, comment, policy)` | 객체의 정책 이름을 함께 전달해 정책 조회를 줄이는 형태. OOTB 에서 드물게 씀 |

## 공유 해제하기

공유 항목 하나를 지웁니다. 데이터를 바꿉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.deleteObjectOwnership(context, objectId, organization, project, comment)` | 공유할 때와 같은 조직, 협업 공간, comment. 사람이면 조직 `""`, 협업 공간 `<로그인 아이디>_PRJ` | `void` |
| `DomainAccess.deleteObjectOwnership(context, objectId, fromId, comment)` | [물려받기](#다른-객체의-권한-물려받기) 항목을 지울 때 씀. 항목을 더할 때와 같은 `fromId`, comment | `void` |

```java
DomainAccess.deleteObjectOwnership(context, objectId, "", "gdhong_PRJ", DomainAccess.COMMENT_MULTIPLE_OWNERSHIP);
DomainAccess.deleteObjectOwnership(context, doc.getObjectId(context), objectId, DomainAccess.COMMENT_MULTIPLE_OWNERSHIP);
```

- 먼저 [공유했는지 확인](#공유했는지-확인) 하고, 항목이 있을 때만 지웁니다. 없으면 예외 없이 끝납니다.
- 실행하는 MQL 은 `modify bus <id> remove ownership <조직> <협업 공간> for <comment>` 이고, 물려받기 항목이면 `modify bus <id> remove ownership bus <fromId> for <comment>` 입니다.
- 두 형태 모두 마지막에 `boolean` 을 더 받는 형태가 있습니다. `true` 면 지우는 MQL 만 슈퍼유저로 실행합니다. 위 두 형태는 로그인 사용자로 실행합니다.
- 물려받기 항목을 지우는 형태는 MQL 결과를 서버 로그 (`System.out`) 에 출력합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `obj.removePrimaryOwnership(context)` | 공유 항목이 아니라 객체 자체의 조직, 협업 공간을 비움 ([removePrimaryOwnership](/jpo/api/domain-object#removeprimaryownership)) |

## 공유했는지 확인

객체에 공유 항목이 있는지 확인합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.hasObjectOwnership(context, objectId, organization, project, comment)` | 공유할 때와 같은 조직, 협업 공간, comment | `boolean`. 그 항목이 있으면 `true` |
| `DomainAccess.hasObjectOwnership(context, objectId, fromId, comment)` | [물려받기](#다른-객체의-권한-물려받기) 항목을 확인할 때 씀. 항목을 더할 때와 같은 `fromId`, comment | `boolean` |

```java
boolean shared = DomainAccess.hasObjectOwnership(context, objectId, "", "gdhong_PRJ",
        DomainAccess.COMMENT_MULTIPLE_OWNERSHIP);
```

- 실행하는 MQL 은 `print bus <id> select ownership[<조직>|<협업 공간>|<comment>] dump` 이고, 물려받기 항목이면 select 가 `ownership[<fromId>|<comment>]` 입니다. 결과가 `TRUE` 면 항목이 있는 것입니다.
- 그 항목이 준 권한을 보려면 select `ownership[<조직>|<협업 공간>|<comment>].access` 를 읽습니다. MQL 에 직접 적을 때는 없는 조직, 협업 공간 자리에 `-` 를 적습니다.
- 로그인 사용자로 실행합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainAccess.getObjectOwnershipAccess(context, objectId, organization, project, comment)` | 항목이 있는지가 아니라 그 항목이 준 권한 (위의 `.access` 값) 을 반환함. OOTB 에서 쓰지 않음 |

## 공유 목록 읽기

객체의 공유 항목을 읽습니다. 화면의 공유 (Sharing) 탭에 나오는 목록과 같으며, 다른 객체에서 물려받은 권한도 들어 있습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.getAccessSummaryList(context, objectId)` | `objectId`: 객체 id | `MapList`. 목록의 행마다 Map 하나. 객체가 없거나 로그인 사용자에게 보이지 않으면 빈 목록 |

| 행 Map 의 키 | 값 |
| --- | --- |
| `id` | `객체id:조직:협업 공간:comment`. `:` 로 잘라 [deleteObjectOwnership](#공유-해제하기) 에 전달하면 그 공유가 해제됨. 물려받은 권한의 행은 객체 id 가 권한을 물려준 객체의 것이므로, 그대로 전달하면 그 객체의 공유가 해제됨 |
| `org`, `project` | 조직, 협업 공간 이름. 사람과 공유한 행이면 `project` 는 `<로그인 아이디>_PRJ` 가 아니라 그 사람의 화면 이름이고, 로그인 아이디는 `username` 에 있음 |
| `orgTitle`, `projectTitle` | 조직, 협업 공간의 화면 표시 이름 (`Title` 속성, 비었으면 이름) |
| `name` | 조직과 협업 공간 이름을 `.` 로 이은 값 (`MyOrg.MyCollabSpace`). 한쪽만 있으면 그 이름 (`gdhong_PRJ`) |
| `access` | 권한. 정책의 논리 이름으로 바꿀 수 있으면 논리 이름, 아니면 실제 권한 목록 |
| `comment` | 공유 항목 이름. 비어 있는 항목은 `Multi-Ownership` 으로 나옴 |
| `TYPE` | 공유한 대상의 종류. `Person` (사람), `CollabSpace` (협업 공간), `SecurityContext` (조직과 협업 공간). 사용자 그룹이면 그 타입 (`Group`, `Group Proxy`). 조직하고만 공유했으면 이 키가 없음 |
| `username` | 사람과 공유한 행일 때 그 사람의 로그인 아이디 |
| `inheritedId`, `inheritedName`, `inheritedAccess` | 물려받은 권한일 때 권한을 물려준 객체의 id, 화면 표시 이름과 물려받은 권한. 여러 객체에서 물려받았으면 `\|` 로 이음 |
| `level`, `hasChildren`, `disableSelection`, `accessLen`, `accessId` | 화면의 표를 그릴 때 쓰는 값 |

```java
MapList rows = DomainAccess.getAccessSummaryList(context, objectId);
for (Object o : rows) {
    Map row = (Map) o;
    String org = (String) row.get(DomainAccess.KEY_ACCESS_ORG);
    String project = (String) row.get(DomainAccess.KEY_ACCESS_PROJECT);
    String access = (String) row.get(DomainAccess.KEY_ACCESS_GRANTED);
}
```

- 키 이름 대신 상수 `DomainAccess.KEY_ACCESS_ID` (`id`), `KEY_ACCESS_ORG` (`org`), `KEY_ACCESS_PROJECT` (`project`), `KEY_ACCESS_GRANTED` (`access`), `KEY_ACCESS_COMMENT` (`comment`) 를 써도 됩니다.
- 객체 자신의 조직, 협업 공간도 comment `Primary`, 권한 `All` 인 행으로 들어 있습니다. 목록은 `name` 순서입니다.
- 조직과 협업 공간이 같은 항목이 여럿이면 comment 가 달라도 실제 권한 목록이 가장 긴 하나만 남습니다. 그래서 행 수가 항목 수와 다를 수 있습니다.
- 행마다 화면 표시 이름을 찾느라 MQL 을 더 실행하므로, 공유 항목이 많으면 느립니다. 이 객체에 직접 더한 항목만 필요하면 MQL `print bus <id> select ownership dump ,` 를 실행합니다. 결과는 항목마다 `조직|협업 공간|comment` (물려받기 항목은 `fromId|comment`) 이고 `,` 로 이어집니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainAccess.getAccessSummaryList(context, objectId, boolean)` | 위 형태는 `false` 와 같음. `true` 면 직접 더한 항목과 물려받은 항목이 겹칠 때, 권한 목록의 길이와 관계없이 직접 더한 항목을 남김 |
| `DomainAccess.getOwnershipAccessBasedOnOneLevel(context, objectId)` | 이 객체에 직접 더한 항목 가운데 사람과 공유한 것만 반환함. 조직, 협업 공간과 공유한 항목과 물려받은 권한은 빠짐. OOTB 에서 드물게 씀 |

## 모든 공유 해제하기

객체의 공유 항목을 물려받기 항목까지 모두 지웁니다. 데이터를 바꿉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.clearMultipleOwnership(context, objectId)` | `objectId`: 객체 id | `void` |

```java
DomainAccess.clearMultipleOwnership(context, objectId);
```

- 트랜잭션을 열고, 공유 항목을 하나씩 [deleteObjectOwnership](#공유-해제하기) 로 지웁니다. 로그인 사용자로 실행합니다. 하나라도 실패하면 모두 되돌리고 `FrameworkException` 이 납니다.
- 객체 자신의 조직, 협업 공간은 그대로 둡니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainAccess.clearInheritedOwnership(context, objectId)` | 물려받기 항목만 지움. 조직, 협업 공간, 사람과 공유한 항목은 남음 |

## 쓸 수 있는 권한 이름

공유할 때 전달하는 권한은 보통 `Read`, `Full`, `Project Lead` 같은 **논리 이름** 입니다. 논리 이름은 `read,show,checkout` 처럼 실제 권한 여러 개를 묶어 부르는 이름입니다. 어떤 이름이 있고 어떤 권한을 묶는지는 정책마다 다르며, DB 의 [page 객체](/properties/system-settings#page-객체) `DomainAccess` 에 XML 로 적혀 있습니다. MQL `print page DomainAccess select content dump;` 로 볼 수 있습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainAccess.getLogicalNames(context, objectId)` | `objectId`: 객체 id | `StringList`. 객체의 정책에 정해 둔 논리 이름 목록. page 에 그 정책이 없으면 `Default` 의 목록 |
| `DomainAccess.getReaderAccessName(context, objectId)` | 위와 같음 | `String`. 읽기만 하는 사람에게 줄 권한의 이름. 위 목록의 첫 이름을 반환함 |
| `DomainAccess.getOwnerAccessName(context, objectId)` | 위와 같음 | `String`. 소유자에게 줄 권한의 이름. 위 목록의 마지막 이름을 반환함 |
| `DomainAccess.getPhysicalAccessMasks(context, objectId, access)` | `access`: 논리 이름 | `String`. 실제 권한 목록 (`read,show,...`). 정책에 없는 이름이면 전달한 값을 그대로 반환함 (`", "` 는 `","` 로 바꿈) |

```java
String readerAccess = DomainAccess.getReaderAccessName(context, objectId);
String masks = DomainAccess.getPhysicalAccessMasks(context, objectId, readerAccess);
DomainAccess.createObjectOwnership(context, objectId, "MyOrg", "MyCollabSpace", readerAccess, DomainAccess.COMMENT_MULTIPLE_OWNERSHIP);
```

- 논리 이름 대신 실제 권한 목록 (`"read,show"`) 을 전달해도 됩니다. 정책에 없는 이름은 실제 권한 목록으로 보기 때문입니다. OOTB 도 `"read,show,modify"` 를 전달하는 곳이 있습니다 (ENOControlledPrintBase_mxJPO.java).
- page 의 내용은 처음 쓸 때 한 번 읽어 캐시에 저장합니다. 이 캐시는 [Reload Cache](/deploy/#reload-cache) 로 비워지지 않으므로, page 를 고친 뒤에는 서버를 다시 시작합니다.
- `Workspace`, `Workspace Vaults`, `Workspace Template`, `Template Workspace Vault`, `Document Release`, `Document` 정책과, page 에 `Controlled Folder` 와 함께 묶여 있는 정책에서는 예전 논리 이름을 아래처럼 새 이름으로 바꿔 찾습니다.

| 전달한 이름 | 바꿔 찾는 이름 |
| --- | --- |
| `Full` | `Owner` |
| `Read Write`, `Add`, `Remove`, `Add Remove` | `Author` |
| `Read` | `Reader` |
| `Basic` | `Viewer` |
| 그 밖의 이름 (`Project Lead` 등), 실제 권한 목록 | 바꾸지 않음. 대소문자를 구별하므로 `FULL` 도 바꾸지 않음 |

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainAccess.getObjectLogicalAccessRange(context, objectId)` | `getLogicalNames` 와 같은 목록을 `List` 로 반환함. 정해 둔 논리 이름이 없으면 빈 목록 |
| `DomainAccess.getLogicalNamesForPolicy(context, policy)` | 객체 id 대신 정책 이름을 전달하는 형태. `getLogicalNames` 가 안에서 호출함 |
| `DomainAccess.getPhysicalAccessMasksForPolicy(context, policy, access)`, `getPhysicalAccessMasks(context, objectId, access, policy)` | 정책 이름을 전달하는 형태. `getPhysicalAccessMasks` 가 안에서 호출함 |
| `DomainAccess.getLogicalName(context, objectId, masks)` | 반대로 실제 권한 목록 (`masks`) 을 논리 이름으로 바꿈 |

## 로그인 사용자의 권한 확인

객체의 현재 상태에서 로그인 사용자에게 권한 (`modify`, `fromconnect` 등) 이 있는지 확인합니다. 정책, 소유자, 위임, 공유를 모두 따진 결과입니다. 권한 이름은 [Policy 권한 목록](/schema/policy#권한-목록) 에 있습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.hasAccess(context, obj, access)` | `obj`: 객체 (`DomainObject` 도 됨). `access`: 권한 이름 하나 (`"modify"`) | `boolean` |
| select `current.access[modify]` | 목록을 읽을 때 select 에 더함 | `TRUE` / `FALSE` 문자열 |

```java
boolean canModify = FrameworkUtil.hasAccess(context, part, "modify");

MapList children = part.getRelatedObjects(context, relStructure, "*",
        StringList.create(DomainConstants.SELECT_ID, "current.access[modify]"), null, false, true, (short) 1, null, null, 0);
```

- `FrameworkUtil.hasAccess` 는 MQL `print bus <id> select current.access[<권한>] dump` 하나를 실행하고 결과가 `TRUE` 인지 확인합니다. 권한 이름은 소문자로 바꿔 넣습니다.
- 객체 하나만 확인할 때는 `hasAccess` 를 씁니다. [getRelatedObjects](/jpo/api/domain-object#getrelatedobjects), [getInfo](/jpo/api/domain-object#getinfo) 로 객체를 읽을 때는 이 select 를 함께 전달합니다. 그러면 서버 호출이 늘지 않습니다. 값은 문자열이므로 `"true".equalsIgnoreCase(값)` 으로 비교합니다.
- [pushContext](/jpo/api/util/transaction) 한 뒤에 확인하면 로그인 사용자가 아니라 바뀐 사용자 (보통 슈퍼유저 `User Agent`) 의 권한이 나옵니다. 권한을 먼저 확인하고 `pushContext` 합니다.
- `obj` 를 타입, 이름, 리비전으로 만들어 객체 id 가 없으면, 첫 조회가 실패한 뒤 객체를 열고 다시 조회합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.hasAccess(context, obj, accessList)` | 권한 여러 개를 한 번에 확인하는 형태. `current.access[read,modify]` 하나로 조회하고, 모두 있어야 `true` |
| `FrameworkUtil.hasAccessForStateName(context, obj, state, access)` | 현재 상태가 아니라 지정한 상태 (`state`) 의 권한을 확인함 (select `state[상태].access`). OOTB JPO 에서 쓰지 않음 |
| `AccessUtil.hasReadAccess(obj.getAccessMask(context))` 등 (`hasReadWriteAccess`, `hasAddAccess`, `hasRemoveAccess`, `hasAddRemoveAccess`, `hasWorkspaceLeadAccess`, `hasContentRemoveAccess`) | 권한 이름 하나가 아니라 Workspace 에서 쓰는 권한 묶음을 확인함. 묶음의 권한이 모두 있어야 `true`. 예: `hasReadWriteAccess` 는 `read`, `show`, `checkout`, `checkin`, `modify`, `lock` |
| `AccessUtil.checkAccess(access)` | 가지고 있는 권한 묶음 가운데 가장 큰 것의 이름을 반환함 (`Workspace Lead`, `Add Remove`, `Remove`, `Add`, `Read Write`, `Read`, `None`) |

## 다른 사용자의 권한 확인

여러 사람에게 객체의 권한이 있는지 한 번에 확인합니다. 객체를 읽을 수 없는 사람을 알림 대상에서 뺄 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `AccessUtil.hasAccess(context, objectId, persons, accesses)` | `persons`: 로그인 아이디의 `ArrayList`. `accesses`: 권한 이름의 `ArrayList` (`"read"` 등) | `ArrayList`. 권한이 하나라도 **없는** 사람의 로그인 아이디. 모두 권한이 있으면 빈 목록 |

```java
ArrayList persons = new ArrayList(FrameworkUtil.split("gdhong,kslee", ","));
ArrayList accesses = new ArrayList();
accesses.add("read");
ArrayList withoutRead = AccessUtil.hasAccess(context, objectId, persons, accesses);
```

- 사람마다 `pushContext` 로 사용자를 그 사람으로 바꿔 권한을 확인하고 `popContext` 로 되돌립니다. 한 사람에 MQL 을 두 번까지 실행하므로 사람이 많으면 느립니다.
- 객체가 보이지 않으면 (`exists` 가 `FALSE`) 권한이 없는 것으로, `current.access` 가 `all` 이면 모두 있는 것으로 봅니다. 그 밖에는 `current.access` 값에 권한 이름이 들어 있는지 찾습니다.
- 권한 이름을 부분 문자열로 찾으므로, 다른 권한 이름에 들어 있는 이름은 전달하지 않습니다. `lock` 을 전달하면 `unlock` 만 있는 사람도 권한이 있는 것으로 봅니다.
- 없는 로그인 아이디를 전달하는 등 도중에 예외가 나면 `popContext` 를 하지 않아, context 가 다른 사용자로 바뀐 채 남습니다. 예외를 잡아 작업을 계속하면 그 뒤의 처리가 바뀐 사용자로 실행되므로, 오류를 그대로 던져 작업을 끝냅니다.

## 객체의 조직, 협업 공간, 소유자 바꾸기

공유 항목이 아니라 객체 자체의 조직, 협업 공간 (primary ownership) 이나 소유자를 바꿉니다. `DomainObject` 의 메서드를 씁니다. 데이터를 바꿉니다.

| 하고 싶은 일 | 쓸 메서드 | MQL |
| --- | --- | --- |
| 조직, 협업 공간 바꾸기 | [`obj.setPrimaryOwnership(context, project, organization)`](/jpo/api/domain-object#setprimaryownership) | `mod bus <id> project <협업 공간> organization <조직>`. 슈퍼유저로 실행 |
| 조직, 협업 공간 비우기 | [`obj.removePrimaryOwnership(context)`](/jpo/api/domain-object#removeprimaryownership) | 위 MQL 에 협업 공간과 조직을 빈 값 (`""`) 으로 전달. 로그인 사용자로 실행 |
| 소유자, 협업 공간, 조직을 한 번에 바꾸기 | [`obj.TransferOwnership(context, owner, project, organization)`](/jpo/api/domain-object#transferownership) | `mod bus <id> project <협업 공간> organization <조직> owner <소유자>`. 로그인 사용자로 실행 |

```java
String user = context.getUser();
part.setPrimaryOwnership(context, PersonUtil.getDefaultProject(context, user), PersonUtil.getDefaultOrganization(context, user));
```

- 인자 순서는 협업 공간이 먼저입니다. 값은 [지금 보안 컨텍스트](/jpo/api/util/person), [기본 보안 컨텍스트](/jpo/api/util/person) 에서 얻습니다.
- 현재 값은 select `organization`, `project` (`DomainConstants.SELECT_ORGANIZATION`, `SELECT_PROJECT`) 로 읽습니다.

## 위임한 권한 회수하기

소유권 공유가 아니라 위임 (grant) 으로 준 권한은 `DomainObject.revokeAccess` 로 회수합니다. 데이터를 바꿉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| [`obj.revokeAccess(context, grantor, grantee)`](/jpo/api/domain-object#revokeaccess) | `grantor`: 권한을 준 사람. `grantee`: 권한을 받은 사람. 한쪽이 `null` 이면 다른 쪽만으로 찾고, 둘 다 `null` 이면 이 객체의 위임을 모두 회수함 | `void`. 회수할 권한이 없으면 아무것도 하지 않음 |

- 결재선 (`Route`) 이나 Workspace 같은 OOTB 기능도 권한을 위임합니다. 둘 다 `null` 로 전달하면 이런 위임까지 회수되므로, 보통 `grantor` 나 `grantee` 를 정합니다.
- 권한을 위임할 때는 [BusinessObject.grantAccessRights](/jpo/api/business-object#grantaccessrights) 를 씁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `AccessUtil.revokeAccess(context, objects, grantees)` | 여러 객체에서 정한 사람들 (`grantees`) 이 받은 위임을 회수함. 슈퍼유저로 실행. OOTB 에서 쓰지 않음 |
| `AccessUtil.grantAccess(context, objects, accessList, grantor)` | 회수가 아니라 위임하는 메서드. `grantor` 로 사용자를 바꿔 (비었으면 슈퍼유저로) `BusinessObject.grantAccessRights` 를 호출함. OOTB 에서 쓰지 않음 |

## 샘플 JPO

[XX_UtilAccess_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilAccess_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다. comment 는 모두 `DomainAccess.COMMENT_MULTIPLE_OWNERSHIP` 입니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `shareWithCollabSpace` | `objectId`, `organization`, `project`, `access` | 없음 | [조직, 협업 공간과 공유](#조직-협업-공간과-공유). 데이터를 바꿈 |
| `shareWithPerson` | `objectId`, `userName`, `access` | 없음 | [사람과 공유](#사람과-공유). Person 객체 id 를 구해 전달. 데이터를 바꿈 |
| `inheritAccess` | `objectId`, `fromId` | 없음 | [다른 객체의 권한 물려받기](#다른-객체의-권한-물려받기). 데이터를 바꿈 |
| `unshareWithCollabSpace` | `objectId`, `organization`, `project` | 없음 | [공유 해제하기](#공유-해제하기). 데이터를 바꿈 |
| `unshareWithPerson` | `objectId`, `userName` | 없음 | 협업 공간 `<로그인 아이디>_PRJ` 로 공유 해제하기. 데이터를 바꿈 |
| `stopInheritingAccess` | `objectId`, `fromId` | 없음 | 물려받기 항목 지우기. 데이터를 바꿈 |
| `isSharedWithPerson` | `objectId`, `userName` | `Boolean` | [공유했는지 확인](#공유했는지-확인) |
| `getSharingList` | `objectId` | `MapList` | [공유 목록 읽기](#공유-목록-읽기) |
| `clearSharing` | `objectId` | 없음 | [모든 공유 해제하기](#모든-공유-해제하기). 데이터를 바꿈 |
| `getAccessNames` | `objectId` | `Map` (`names`, `reader`, `owner`, `ownerMasks`) | [쓸 수 있는 권한 이름](#쓸-수-있는-권한-이름) |
| `canModify` | `objectId` | `Boolean` | [로그인 사용자의 권한 확인](#로그인-사용자의-권한-확인) (`FrameworkUtil.hasAccess`) |
| `getChildPartsWithAccess` | `objectId` | `MapList` (`id`, `name`, `current.access[modify]`) | 목록을 읽으면서 select 로 권한도 읽기 |
| `findUsersWithoutRead` | `objectId`, `userNames` (쉼표로 이은 로그인 아이디) | `ArrayList` (읽을 수 없는 사람) | [다른 사용자의 권한 확인](#다른-사용자의-권한-확인) |
| `moveToCollabSpace` | `objectId`, `project`, `organization` | 없음 | [객체의 조직, 협업 공간, 소유자 바꾸기](#객체의-조직-협업-공간-소유자-바꾸기) (`setPrimaryOwnership`). 데이터를 바꿈 |

::: details XX_UtilAccess_mxJPO.java

<<< @/../JPOSample/util/XX_UtilAccess_mxJPO.java

:::

::: warning
샘플의 관계 이름 (`relationship_MyPartStructure`), 조직, 협업 공간, 권한 이름은 예시입니다. `share...`, `unshare...`, `inheritAccess`, `stopInheritingAccess`, `clearSharing`, `moveToCollabSpace` 는 데이터를 바꿉니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| DomainAccess | `init`, `createSecurityContext`, `needOperationalOrg`, `deleteSecurityContextObjectifConnectedToOrg`, `allowTypeInheritOwnership`, `updateLogicalMappingforDefaultTypes` | 내부용 |
| DomainAccess | `getObjectLogicalAccessRangeNLS` | 화면용 |
| DomainAccess | `getReportedAgainstObject` | 앱 전용 |
| DomainAccess | `inheritObjectOwnership`, `createRelObjectOwnership`, `deleteRelObjectOwnership`, `copyDirectSOV`, `updateOwnershipOnClone`, `getLogicalNameForPolicy` | OOTB 에서 쓰지 않음 |
| DomainAccess | `getDefaultProject` | 사용자의 기본 협업 공간이 아니라 심볼릭 이름 `role_GLOBAL` 의 실제 이름을 반환함 ([사용자, 조직, 보안 컨텍스트](/jpo/api/util/person)) |
| AccessUtil | `isOwnerWorkspaceLead`, `setRead`, `getReadAccess`, `setAccess`, `setMemberRead`, `getMemberReadAccess`, `setReadWrite`, `getReadWriteAccess`, `setAdd`, `getAddAccess`, `setRemove`, `getRemoveAccess`, `setAddRemove`, `getAddRemoveAccess`, `setWorkspaceMember`, `setWorkspaceLead`, `getWorkspaceLeadAccess`, `setGlobalRead`, `setNoGlobalRead`, `setNoneAccess`, `getAccessList`, `compareAccess` | 앱 전용 |
| FrameworkUtil | `isAuthorized` | OOTB 에서 쓰지 않음 |
:::
