# 사용자, 조직, 보안 컨텍스트 <Badge type="info" text="원본 분석" />

로그인 사용자와 그 Person 객체, 회사와 조직, 보안 컨텍스트 (`역할.조직.협업 공간`), 역할, vault 를 알아내는 메서드입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다. 가장 많이 쓰는 것만 보려면 [현재 사용자](/jpo/utils#현재-사용자) 를 봅니다.

사용자 한 명의 정보는 두 곳에 나뉘어 있습니다. 관리 객체 `person` 에는 로그인 아이디, 할당된 역할, 메일 주소가 있고, 업무 객체 `Person` 에는 이름 (First Name, Last Name) 같은 속성과 회사, 조직 연결이 있습니다. 이 페이지에서 Person 객체는 업무 객체 `Person` 을 말합니다. `user` 파라미터에는 화면에 보이는 이름 (`Gildong Hong`) 이 아니라 로그인 아이디 (`gdhong`) 를 전달합니다.

샘플: [XX_UtilPerson_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilPerson_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 로그인 사용자의 아이디 | [`context.getUser()`](#로그인-사용자의-아이디) |
| 사용자의 Person 객체 id | [`PersonUtil.getPersonObjectID(context, user)`](#person-객체-id) |
| Person 객체의 속성, 연결 읽기 | [`Person.getPerson(context, user)`](#person-객체의-값-읽기) |
| 화면에 보이는 이름 (`Gildong Hong`) | [`PersonUtil.getFullName(context, user)`](#화면에-보이는-이름) |
| 메일 주소 | [`PersonUtil.getEmail(context, user)`](#메일-주소) |
| 로그인 사용자의 회사 | [`PersonUtil.getUserCompanyId(context)`](#회사) |
| `Member` 관계로 속한 조직 | [`PersonUtil.getMemberOrganizations(context, user)`](#소속-조직) |
| 지금 보안 컨텍스트와 그 조직, 협업 공간 | [`PersonUtil.getActiveSecurityContext(context)`](#지금-보안-컨텍스트) |
| 기본 보안 컨텍스트와 그 조직, 협업 공간 | [`PersonUtil.getDefaultSecurityContext(context, user)`](#기본-보안-컨텍스트) |
| 가진 보안 컨텍스트, 조직의 협업 공간 목록 | [`PersonUtil.getSecurityContextsNames(context, user)`](#가진-보안-컨텍스트-목록) |
| 그 역할을 가졌는지 확인 | [`PersonUtil.hasAssignment(context, role)`](#역할을-가졌는지-확인) |
| 가진 역할, 그룹 목록 | [`PersonUtil.getAssignments(context, user)`](#가진-역할-목록) |
| 보안 컨텍스트의 역할이 관리자인지, 읽기 전용인지 | [`PersonUtil.isVPLMAdmin(context, sc)`](#보안-컨텍스트의-역할-확인) |
| 그 역할을 가진 사람 목록 | [`PersonUtil.getPersonFromRole(context, role)`](#역할을-가진-사람-목록) |
| 사용자 그룹에 속한 사람 목록 | [`FrameworkUtil.getProjectGroupAssignees(context, group)`](#사용자-그룹의-사람-목록) |
| 로그인 vault, 검색할 vault | [`context.getVault().getName()`, `VaultUtil.getSearchVaultPattern(context)`](#vault) |

## 로그인 사용자의 아이디

지금 로그인한 사용자의 아이디입니다. 소유자나 메일 받는 사람을 정할 때 전달합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.getUser()` | 없음 | `String`. 로그인 아이디 (`gdhong`) |

```java
String user = context.getUser();
```

- [pushContext](/jpo/api/util/transaction) 를 호출한 뒤에는 로그인한 사람이 아니라 바뀐 사용자 (`pushContext(context)` 면 `User Agent`) 가 나옵니다. `user` 를 받지 않는 형태 (`getPersonObjectID(context)`, `getFullName(context)`, `getAssignments(context)`, `hasAssignment` ...) 도 이 값으로 사용자를 정하므로 모두 바뀐 사용자의 정보를 반환합니다. 로그인한 사람이 필요하면 `pushContext` 를 호출하기 전에 `context.getUser()` 의 값을 변수에 저장해 둡니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `Person.getPerson(context).getName()` | 같은 값을 얻으려고 Person 객체를 찾아 열기까지 함 (서버 호출) |

## Person 객체 id

로그인 아이디로 그 사람의 Person 객체 id 를 얻습니다. 객체를 사람과 연결하거나 [사람에게 공유](/jpo/api/util/access) 할 때 이 id 를 전달합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getPersonObjectID(context, user)` | `user`: 로그인 아이디 | `String`. Person 객체 id |
| `PersonUtil.getPersonObjectID(context)` | 없음. 로그인 사용자 | 위와 같음. 로그인 아이디가 비었으면 `""` |

```java
String personId = PersonUtil.getPersonObjectID(context, context.getUser());
```

- 처음 호출할 때 MQL `temp query bus` 로 타입이 `Person` 이고 이름이 `user` 인 객체를 찾아, 그 id 를 캐시 (앱 서버의 메모리) 에 사용자별로 저장합니다. 다음부터는 캐시의 값을 반환합니다. 이 페이지에서 캐시에 저장한다고 적은 값은 모두 [Reload Cache](/deploy/#reload-cache) 로 비워집니다.
- Person 객체가 없으면 `FrameworkException` 이 납니다. 메시지는 `Error: No person business object found with name ==` (키 `emxFramework.PersonUtil.Error_NoPersonBOFound`) 뒤에 로그인 아이디를 붙인 것입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `Person.getPerson(context, user).getObjectId()` | 안에서 `getPersonObjectID` 로 id 를 얻은 뒤 객체를 열기까지 함 |
| `PersonUtil.getPersonObject(context, user).getObjectId()` | 같은 캐시로 id 를 얻어 `DomainObject` 를 열기까지 함 |

## Person 객체의 값 읽기

Person 객체의 속성이나 연결 (회사 등) 은 객체를 얻어 [getInfo](/jpo/api/domain-object#getinfo) 로 읽습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `Person.getPerson(context, user)` | `user`: 로그인 아이디 | `com.matrixone.apps.common.Person` (pnocommon.jar). `DomainObject` 의 하위 클래스이고, 열린 (`open`) 상태로 반환함 |
| `Person.getPerson(context)` | 없음. 로그인 사용자 | 위와 같음 |

```java
Person person = Person.getPerson(context, context.getUser());
String companySelect = "to[" + DomainConstants.RELATIONSHIP_EMPLOYEE + "].from.name";
Map info = person.getInfo(context, StringList.create(DomainConstants.SELECT_NAME, companySelect));
String companyName = (String) info.get(companySelect);
```

- 안에서 `PersonUtil.getPersonObjectID(context, user)` 로 id 를 얻고 (캐시에 있으면 그 값) `new Person(id)` 를 엽니다.
- Person 객체가 없으면 `FrameworkException` 이 납니다. 메시지는 `Error: No person business object found.` 입니다 (키 `emxComponents.Person.NoPersonObject`).
- `com.matrixone.apps.common.Person` 을 import 합니다. `matrix.db.Person` 은 관리 객체 `person` 을 나타내는 다른 클래스입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PersonUtil.getPersonObject(context, user)` | 같은 객체를 `DomainObject` 로 반환함. `Person` 에만 있는 메서드 (`getCompanyId`, `hasRole` ...) 는 쓸 수 없음 |
| `Person.getPerson(context, user, false)` | `false` 면 캐시를 쓰지 않고 호출할 때마다 `temp query bus` 로 찾음. 결과는 같음 |
| `PersonUtil.getPersonProperty(context, user, key)` | 이름과 달리 Person 객체의 속성을 읽지 않음. 다른 메서드가 캐시에 저장한 값 (`id`, `full name`, `Email` ...) 만 반환하고, 없으면 `null` |

## 화면에 보이는 이름

로그인 아이디를 화면에 보여 줄 이름 (`Gildong Hong`) 으로 바꿉니다. 메일 본문이나 이력 설명에 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getFullName(context, user)` | `user`: 로그인 아이디 | `String`. `emxSystem.properties` 의 `emxFramework.FullName.Format` 형식으로 만든 이름. Person 객체가 없으면 `user` 그대로, `user` 가 비면 `""` |
| `PersonUtil.getFullName(context)` | 없음. 로그인 사용자 | 위와 같음 |

형식의 `<First Name>`, `<Last Name>`, `<User Name>` 자리에 그 사람의 값이 들어갑니다. First Name 이 `Gildong`, Last Name 이 `Hong`, 로그인 아이디가 `gdhong` 이면 결과는 아래와 같습니다.

| `emxFramework.FullName.Format` | 결과 |
| --- | --- |
| `<First Name> <Last Name>` (OOTB 기본값) | `Gildong Hong` |
| `<Last Name> <First Name>` | `Hong Gildong` |
| `<Last Name>, <First Name> (<User Name>)` | `Hong, Gildong (gdhong)` |

```java
String owner = part.getInfo(context, DomainConstants.SELECT_OWNER);
String ownerName = PersonUtil.getFullName(context, owner);
```

- 처음 호출할 때 `temp query bus Person <user> - limit 1 select id attribute[First Name] attribute[Last Name] dump |` 로 읽고 결과를 캐시에 저장합니다. Person 객체의 `First Name`, `Last Name` 속성을 바꾸면 OOTB 프로그램 (`emxPersonBase_mxJPO.java`) 이 캐시의 이름도 함께 바꿉니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `Person.getDisplayName(context, user)` | 안에서 `PersonUtil.getFullName(context, user)` 를 그대로 호출 |

## 메일 주소

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getEmail(context, user)` | `user`: 로그인 아이디 | `String`. 메일 주소. 메일이 비었으면 `""`. `user` 가 사람이 아니라 역할이나 그룹의 이름이면 `null` |
| `PersonUtil.getEmail(context)` | 없음. 로그인 사용자 | 위와 같음 |

```java
String mail = PersonUtil.getEmail(context, part.getInfo(context, DomainConstants.SELECT_OWNER));
```

- Person 객체의 `Email Address` 속성이 아니라 관리 객체 `person` 의 `email` 을 읽습니다 (`print person <user> select email dump`). 결과는 캐시에 저장합니다. Person 객체의 `Email Address` 속성을 바꾸면 OOTB 프로그램 (`emxPersonBase_mxJPO.java`) 이 관리 객체의 `email` 과 캐시를 함께 바꿉니다.
- 실패하면 `FrameworkException` 이 납니다. 메시지가 `Error: Unable to get Person Full Name.` (키 `emxFramework.PersonUtil.Error_GetPersonFullName`) 이라 이름을 읽다 난 오류로 보이지만, 메일 주소를 읽지 못한 것입니다.
- 메일 보내기는 [메일, 알림](/jpo/api/util/mail) 을 봅니다.

## 회사

로그인 사용자가 `Employee` 관계로 연결된 회사 (`Company`) 객체의 id 입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getUserCompanyId(context)` | 없음. 로그인 사용자 | `String`. 회사 객체 id (Person 의 `to[Employee].from.id`). 연결이 없으면 `null` |

```java
String companyId = PersonUtil.getUserCompanyId(context);
String companyName = DomainObject.newInstance(context, companyId).getInfo(context, DomainConstants.SELECT_NAME);
```

- 회사 이름만 필요하면 Person 객체에서 `to[Employee].from.name` 을 읽습니다. 회사 객체를 따로 읽지 않아도 됩니다 ([Person 객체의 값 읽기](#person-객체의-값-읽기)).
- 다른 사용자의 회사는 `Person.getPerson(context, user).getCompanyId(context)` 로 읽습니다. 회사가 연결되어 있지 않으면 `null` 을 반환하지 않고 `NullPointerException` 이 납니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `Person.getPerson(context).getCompanyId(context)` | 같은 값 (`to[Employee].from.id`) 을 읽지만, 회사가 연결되어 있지 않으면 `NullPointerException` 이 남 |
| `PersonUtil.getCompanyNameFromCompanyID(context, companyId)` | `companyId` 는 회사 객체의 id 가 아니라 회사의 `Company ID` 속성 값. 객체 id 를 전달하면 찾지 못해 예외가 남 |
| `FrameworkUtil.getOrganization(context, bo, rel)` | 관계 `rel` 로 연결된 상위 (`from`) 객체를 `BusinessObject` 로 반환함. id 만 필요하면 다시 읽어야 함. OOTB JPO 에서 쓰지 않음 |

## 소속 조직

사람이 `Member` 관계로 속한 조직 (회사, 부서 ...) 의 객체 id 목록입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getMemberOrganizations(context, user)` | `user`: 로그인 아이디 | `String[]`. 조직 객체 id (Person 의 `to[Member].from.id`). `user` 가 비면 `null`. 읽지 못하면 예외 없이 빈 배열 |
| `PersonUtil.getMemberOrganizations(context)` | 없음. 로그인 사용자 | 위와 같음 |

```java
String[] orgIds = PersonUtil.getMemberOrganizations(context, context.getUser());
```

- 결과를 캐시에 저장하고, 다음부터는 **캐시에 있는 그 배열** 을 반환합니다. 받은 배열의 값을 바꾸면 캐시의 값도 바뀌므로, 바꿔야 하면 복사해서 씁니다.
- 관계는 심볼릭 이름이 아니라 실제 이름 `Member` 로 코드에 적혀 있습니다.

## 지금 보안 컨텍스트

로그인 사용자가 지금 쓰는 보안 컨텍스트 (`역할.조직.협업 공간`, [형식](/rest-api/security-context#형식)) 와 그 조직, 협업 공간입니다. 새 객체의 조직, 협업 공간을 정하거나 권한을 판단할 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getActiveSecurityContext(context)` | 없음 | `String`. `context.getRole()` 에서 앞의 `ctx::` 를 뗀 값 |
| `PersonUtil.getActiveOrganization(context)` | 없음 | `String`. 그 보안 컨텍스트의 조직 이름. 보안 컨텍스트가 없거나 못 찾으면 `""` |
| `PersonUtil.getActiveProject(context)` | 없음 | `String`. 그 보안 컨텍스트의 협업 공간 이름. 보안 컨텍스트가 없거나 못 찾으면 `""` |

| `context.getRole()` | `getActiveSecurityContext` 결과 |
| --- | --- |
| `ctx::VPLMProjectLeader.MyOrg.MyCollabSpace` | `VPLMProjectLeader.MyOrg.MyCollabSpace` |
| `ctx::` 로 시작하지 않는 값 | 그 값 그대로 |
| `null`, `""` | `""` |

```java
String sc = PersonUtil.getActiveSecurityContext(context);
String organization = PersonUtil.getActiveOrganization(context);
String project = PersonUtil.getActiveProject(context);
part.setPrimaryOwnership(context, project, organization);
```

- `getActiveSecurityContext` 는 Context 에 들어 있는 값만 읽으므로 서버를 호출하지 않습니다. `getActiveOrganization`, `getActiveProject` 는 그 문자열을 자르는 것이 아니라, 이름이 같은 `Security Context` 객체를 검색해 (`DomainObject.findObjects`) 연결된 조직, 협업 공간의 이름을 읽습니다. 캐시에 저장하지 않으므로 호출할 때마다 검색합니다.
- 객체의 조직, 협업 공간을 바꾸는 `setPrimaryOwnership` 은 [소유권 공유, 접근 권한](/jpo/api/util/access) 을 봅니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `context.getRole()` | 앞에 `ctx::` 가 붙어 있음. 위 메서드는 이 값에서 `ctx::` 를 떼고 반환함 |
| `PersonUtil.getActiveProjectTitle(context)` | 협업 공간의 `Title` 속성 (비었으면 이름). 화면 표시용 |

## 기본 보안 컨텍스트

사용자가 로그인할 때 기본으로 쓰려고 저장해 둔 보안 컨텍스트와 그 조직, 협업 공간입니다. 로그인하지 않은 다른 사용자를 대신해 처리할 때 그 사람의 보안 컨텍스트로 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getDefaultSecurityContext(context, user)` | `user`: 로그인 아이디. `(context)` 형태는 로그인 사용자 | `String`. 보안 컨텍스트 이름 (`역할.조직.협업 공간`, `ctx::` 없음). 저장해 둔 것이 없거나, 그 보안 컨텍스트가 지금 그 사용자에게 할당되어 있지 않으면 `""` |
| `PersonUtil.getDefaultOrganization(context, user)` | `user`: 로그인 아이디 | `String`. 기본 보안 컨텍스트의 조직 이름. 못 찾으면 `""` |
| `PersonUtil.getDefaultProject(context, user)` | `user`: 로그인 아이디 | `String`. 기본 보안 컨텍스트의 협업 공간 이름. 못 찾으면 `""` |

```java
String user = context.getUser();
String defaultSc = PersonUtil.getDefaultSecurityContext(context, user);
if (UIUtil.isNotNullAndNotEmpty(defaultSc)) {
    String organization = PersonUtil.getDefaultOrganization(context, user);
    String project = PersonUtil.getDefaultProject(context, user);
}
```

- 관리 객체 `person` 의 property `preference_VPLMIntegVPLMContext` 를 읽습니다. 그 보안 컨텍스트가 그 사용자에게 직접, 또는 그룹을 거쳐 할당되어 있는지 슈퍼유저 권한으로 확인하고, 할당되어 있을 때만 반환합니다.
- 앞에 `ctx::` 가 없으므로, 역할을 바꾸는 `context.resetRole` 에는 `"ctx::" + 값` 을 전달합니다. OOTB 도 그렇게 씁니다 (`emxSubscriptionReplyHandlerBase_mxJPO.java`).
- `getDefaultOrganization`, `getDefaultProject` 는 안에서 `getDefaultSecurityContext` 를 다시 호출한 뒤 `Security Context` 객체를 검색합니다. 기본 보안 컨텍스트가 `""` 여도 멈추지 않고 이름 `""` 으로 검색하는데, 이때 무엇이 나오는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />. 위 예제처럼 기본 보안 컨텍스트가 비었는지 먼저 확인합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PersonUtil.getDefaultSCValues(context)` | 로그인 사용자의 값만 읽음. 역할, 조직, 협업 공간의 이름을 한 번에 검색해 Map (키 `Role`, `Org`, `CS`) 으로 반환하므로, 로그인 사용자의 세 값이 모두 필요할 때는 이것이 서버 호출이 적음 |
| `PersonUtil.getDefaultSCRole(context, user)` | 역할 이름만 반환함. 읽는 방법은 `getDefaultOrganization` 과 같음 |
| `DomainAccess.getDefaultProject(context)` | 이름과 달리 사용자의 기본 협업 공간이 아님. 심볼릭 이름 `role_GLOBAL` 의 실제 이름을 반환함 |

## 가진 보안 컨텍스트 목록

사용자가 고를 수 있는 보안 컨텍스트 전부와, 조직별 협업 공간 목록입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getSecurityContextsNames(context, user)` | `user`: 로그인 아이디 | `StringList`. 보안 컨텍스트 이름 (`역할.조직.협업 공간`, `ctx::` 없음). 직접 할당된 것과 그룹을 거쳐 할당된 것을 합치고 중복은 제거함. 순서는 정해져 있지 않음 |
| `PersonUtil.getProjects(context, user, organization)` | `organization`: 조직 이름. 비우면 모든 조직 | `StringList`. 그 조직의 보안 컨텍스트에 있는 협업 공간 이름 (중복 없음, 순서 없음) |
| `PersonUtil.getOrganizations(context, user, project)` | `project`: 협업 공간 이름. 비우면 모든 협업 공간 | `StringList`. 조직 이름 (중복 없음, 순서 없음) |

```java
String user = context.getUser();
StringList contexts = PersonUtil.getSecurityContextsNames(context, user);
boolean canUse = contexts.contains("VPLMProjectLeader.MyOrg.MyCollabSpace");
StringList projects = PersonUtil.getProjects(context, user, PersonUtil.getDefaultOrganization(context, user));
```

- 세 메서드 모두 Person 객체에서 `getInfo` 로 한 번에 읽습니다. 직접 할당된 보안 컨텍스트는 `from[Assigned Security Context].to`, 그룹을 거쳐 할당된 것은 `to[Group Member].from.from[Group Assigned Security Context].to` 로 찾습니다.
- `getProjects` 는 `TransferOwnership` 이 새 소유자의 협업 공간을 확인할 때도 씁니다 ([TransferOwnership](/jpo/api/domain-object#transferownership)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PersonUtil.getSecurityContexts(context, user, selects)` | 보안 컨텍스트마다 역할, 조직, 협업 공간을 담은 `MapList`. 키가 `from[Security Context Project].to.name` 같은 select 문자열이라 다루기 번거로움. 전달한 `selects` 목록에 기본 select 를 추가하므로 원래 목록이 바뀜 |
| `PersonUtil.hasSecurityContext(context, user)` | 하나라도 있는지만 반환함. 안에서 `getSecurityContextsNames` 를 호출함 |
| `PersonUtil.getSecurityContextAssignments(context)` | 로그인 사용자의 것만 읽음 (`ctx::` 를 뗀 이름의 `Vector`). OOTB 에서 쓰지 않음 |
| `PersonUtil.isValidSecurityContext(context, sc)` | 그 보안 컨텍스트가 할당되어 있는지를 로그인 사용자에 대해서만 확인함 |
| `PersonUtil.getProjectsWithTitleAndName(context, user, organization)` | `getProjects` 와 같은 목록을 `이름\|Title` 형식으로 반환함. 화면 표시용 |

## 역할을 가졌는지 확인

로그인 사용자가 그 역할을 가졌는지 확인합니다. `command` 를 보일지 정하는 접근 함수 (access function) 나 트리거에서 권한을 판단할 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.hasAssignment(context, role)` | `role`: 역할이나 그룹의 **실제 이름** (`PropertyUtil.getSchemaProperty(context, "role_...")` 로 바꾼 값) | `boolean`. 로그인 사용자가 그 역할이나 그 하위 역할을 가지면 `true` |
| `PersonUtil.hasAnyAssignment(context, "role_A,role_B")` | 역할의 **심볼릭 이름** 을 쉼표로 이은 문자열 | `boolean`. 하나라도 가지면 `true` |
| `Person.getPerson(context, user).hasRole(context, role)` | `user`: 확인할 사람의 로그인 아이디. `role`: 역할의 실제 이름 | `boolean`. 그 사람이 그 역할이나 그 하위 역할을 가지면 `true` |

```java
boolean isLeader = PersonUtil.hasAssignment(context, PropertyUtil.getSchemaProperty(context, "role_MyTeamLeader"));
boolean isReviewer = PersonUtil.hasAnyAssignment(context, "role_MyTeamLeader,role_MyReviewer");
```

- `hasAssignment` 는 먼저 [가진 역할 목록](#가진-역할-목록) 에 그 이름이 있는지 확인합니다. 없으면 그 역할의 하위 역할을 맨 아래까지 찾아 (MQL `print role <역할> select child`) 그중 하나라도 가졌는지 확인합니다. 하위 역할 목록도 캐시에 저장합니다.
- 두 메서드가 받는 이름이 다릅니다. `hasAssignment` 는 실제 이름을, `hasAnyAssignment` 는 심볼릭 이름을 받습니다. `hasAnyAssignment` 에 실제 이름을 전달하면 역할을 가진 사람이어도 오류 없이 `false` 가 나옵니다.
- `pushContext` 를 호출한 뒤에는 로그인한 사람이 아니라 바뀐 사용자 (`pushContext(context)` 면 `User Agent`) 의 역할로 판단합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PersonUtil.getAssignments(context).contains(role)` | 하위 역할을 가진 사람은 `false` 가 됨 |
| `PersonUtil.isLoggedInUserCRorAdmin(context)` | 역할 하나를 확인하는 메서드가 아님. 관리자 (`role_VPLMAdmin`) 이거나 서버를 운영하는 회사 (`role_CompanyName`) 의 대표일 때 `true`. 대표인지는 기본 보안 컨텍스트의 역할 (`role_CompanyRepresentative`, `role_OrganizationManager`) 과 회사 연결로 판단함 |

## 가진 역할 목록

사용자에게 할당된 역할과 그룹의 이름 목록입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getAssignments(context, user)` | `user`: 로그인 아이디. 비우면 로그인 사용자 | `Vector` (`String`). 할당된 역할, 그룹, 보안 컨텍스트 역할 (`ctx::역할.조직.협업 공간`) 의 이름. 맨 끝에는 그 사용자의 로그인 아이디가 들어 있음 |
| `PersonUtil.getAssignments(context)` | 없음. 로그인 사용자 | 위와 같음 |

```java
StringList assignments = new StringList(PersonUtil.getAssignments(context, context.getUser()));
```

- 할당된 역할의 상위 역할이나 하위 역할은 들어 있지 않습니다. 하위 역할을 가진 사람까지 인정하려면 [역할을 가졌는지 확인](#역할을-가졌는지-확인) 을 씁니다.
- 결과를 캐시에 저장하고 **캐시에 있는 그 `Vector`** 를 반환합니다. 값을 더하거나 빼려면 위 예제처럼 복사해서 씁니다. MQL 로 역할을 바꾼 뒤에도 이전 목록이 나오면 [Reload Cache](/deploy/#reload-cache) 를 실행합니다.
- 그룹을 거쳐 할당된 역할은 `user` 의 것이 아니라 로그인 사용자 (`context.getUser()`) 의 것이 들어갑니다. 그래서 다른 사용자의 목록을 읽으면 그 사람에게 없는 역할이 섞이거나 있는 역할이 빠질 수 있고, 그 목록이 그 사용자의 캐시에 저장되어 나중의 `hasAssignment` 결과에도 영향을 줍니다. 다른 사용자의 보안 컨텍스트는 [getSecurityContextsNames](#가진-보안-컨텍스트-목록) 로 읽습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PersonUtil.getUserRoles(context, user)` | 같은 목록을 캐시에 저장하지 않고 호출할 때마다 읽음. `getAssignments` 도 캐시에 없을 때 이것을 호출함 |
| `PersonUtil.getAllUserAssignments(context, user)` | 상위 역할까지 들어 있는 `Set`. 할당된 역할은 `matrix.db.User` 객체로, 상위 역할은 이름 (`String`) 으로 들어 있어 두 자료형이 섞임 |
| `PersonUtil.getAssignmentsMap(context, user, assignments)` | 전달한 이름마다 종류 (`role`, `group`, `org`, `projectgroup`) 를 적은 Map. 종류를 구분해야 할 때만 씀 |
| `Person.getRoleAssignments(context)` | 실제 이름이 아니라 심볼릭 이름 (`role_...`) 을 반환함. 그룹, 보안 컨텍스트 역할 (`ctx::`), 심볼릭 이름이 등록되지 않은 역할은 빠짐 |

## 보안 컨텍스트의 역할 확인

보안 컨텍스트의 역할이 관리자, 리더, 읽기 전용 같은 [OOTB 역할](/schema/admin#ootb-role) 인지 확인합니다. 보안 컨텍스트 문자열의 앞부분만 비교하고, 그 사람에게 실제로 할당되어 있는지는 확인하지 않습니다.

| 쓸 메서드 | `true` 인 경우 (`sc` 의 역할이 아래 심볼릭 이름의 실제 이름일 때) |
| --- | --- |
| `PersonUtil.isVPLMAdmin(context, sc)` | 관리자. `role_VPLMAdmin` |
| `PersonUtil.isVPLMLeader(context, sc)` | 리더. `role_VPLMProjectLeader` |
| `PersonUtil.isVPLMOwner(context, sc)` | 협업 공간의 소유자. `role_VPLMProjectAdministrator`, `role_3DSRestrictedOwner` |
| `PersonUtil.isVPLMAuthor(context, sc)` | 작성자. `role_VPLMCreator` |
| `PersonUtil.isVPLMContributor(context, sc)` | 기여자. `role_VPLMExperimenter`, `role_3DSRestrictedContributor` |
| `PersonUtil.isVPLMReader(context, sc)` | 독자 (읽기 전용). `role_VPLMViewer`, `role_3DSRestrictedReader`, `role_VPLMSecuredCrossAccess` |
| `PersonUtil.isVPLMAdminInHostCompany(context)` | 서버를 운영하는 회사 (`role_CompanyName`) 의 관리자. 지금 보안 컨텍스트가 `<role_VPLMAdmin>.<role_CompanyName>.Default` (`<...>` 는 실제 이름) 와 같을 때 |

```java
String sc = PersonUtil.getActiveSecurityContext(context);
boolean isAdmin = PersonUtil.isVPLMAdmin(context, sc);
boolean isReader = PersonUtil.isVPLMReader(context, sc);
```

- 두 번째 인자는 로그인 아이디가 아니라 보안 컨텍스트 문자열입니다. `ctx::` 가 붙은 `context.getRole()` 을 그대로 전달하면 늘 `false` 입니다. `getActiveSecurityContext` 나 `getDefaultSecurityContext` 결과를 전달합니다. `null` 을 전달하면 `NullPointerException` 이 납니다.
- OOTB JPO 에는 `loggedInRole.contains(역할이름)` 으로 비교하는 곳도 있지만 (`emxAEFUtilBase_mxJPO.java`) 따라 쓰지 않습니다. 조직이나 협업 공간의 이름에 역할 이름이 들어 있어도 `true` 가 되기 때문입니다.

## 역할을 가진 사람 목록

그 역할을 가진 사람 모두에게 알림을 보내거나 담당자를 고를 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PersonUtil.getPersonFromRole(context, role)` | `role`: 역할의 실제 이름 | `StringList`. 그 역할과 그 하위 역할 (끝까지) 에 할당된 사람의 로그인 아이디. 중복 없음 |

```java
StringList leaders = PersonUtil.getPersonFromRole(context, PropertyUtil.getSchemaProperty(context, "role_MyTeamLeader"));
```

- 역할과 그 하위 역할을 하나씩 열어 (`matrix.db.Role`) 할당된 사람을 모읍니다. 결과를 캐시에 저장하지 않으므로, 하위 역할이 많으면 호출할 때마다 그만큼 오래 걸립니다.
- 없는 역할 이름을 전달하는 등 읽지 못하면 `FrameworkException` 이 납니다. 메시지는 `Error: Unable to get people from Role.` 입니다 (키 `emxFramework.PersonUtil.Error_GetPersonFromRole`).

## 사용자 그룹의 사람 목록

사용자 그룹 (`Group Proxy` 객체) 에 속한 사람 목록입니다. OOTB 는 결재선 (`Route`) 의 담당자가 사용자 그룹일 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.getProjectGroupAssignees(context, group)` | `group`: 그룹 객체 id 또는 그룹 이름 | `MapList`. 사람마다 `name`, `id`. 그룹을 못 찾거나 읽다 실패하면 빈 목록 (예외 없음) |

```java
MapList members = FrameworkUtil.getProjectGroupAssignees(context, "MyReviewGroup");
StringList names = new StringList();
for (Object o : members) {
    names.add((String) ((Map) o).get(DomainConstants.SELECT_NAME));
}
```

- `group` 이 객체 id 가 아니면 `temp query bus "Group Proxy" <이름> * select id dump |` 로 id 를 찾습니다. 그다음 그룹에 `Group Member` 관계로 연결된 `Person` 을 읽습니다. 타입과 관계는 심볼릭 이름이 아니라 실제 이름으로 코드에 적혀 있습니다.
- 이름이 사용자 그룹의 이름인지만 확인하려면 `FrameworkUtil.isUserGroupObject(context, name)` 을 씁니다. 타입이 `type_GroupProxy` 이고 리비전이 `-` 인 그 이름의 객체가 있으면 `true` 입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.getPersonsMailListFromUserGroup(context, group)` | 메서드 이름과 달리 메일 주소가 아니라 로그인 아이디를 쉼표로 이은 문자열을 반환함. 안에서 위 메서드를 호출함 |

## vault

vault 는 업무 객체를 나눠 저장하는 구역입니다. 로그인한 vault 와, 검색할 때 쓸 vault 를 읽습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.getVault().getName()` | 없음 | `String`. 로그인한 vault 의 이름 |
| `VaultUtil.getSearchVaultPattern(context)` | 없음 | `String`. 검색할 vault 의 이름. 여러 개면 쉼표로 이어져 있고, OOTB 기본 설정에서는 모든 vault 를 뜻하는 `*`. `findObjects` 의 `vault` 에 그대로 전달할 수 있음 |

```java
String vault = context.getVault().getName();
String searchVaults = VaultUtil.getSearchVaultPattern(context);
```

- `DomainObject.findObjects` 는 `vault` 에 `null` 을 전달하면 안에서 `getSearchVaultPattern` 을 호출합니다 ([findObjects](/jpo/api/domain-object#findobjects)). 그래서 검색할 때는 이 메서드를 직접 호출하지 않고 `null` 을 전달하면 됩니다.
- 값은 `emxSystem.properties` 의 `emxFramework.DefaultSearchVaults` 로 정합니다. `ALL_VAULTS` (OOTB 기본값) 면 `*`, `DEFAULT_VAULT` 면 로그인한 vault, `LOCAL_VAULTS` 면 활성 상태인 DB 서버의 vault 이고, vault 이름을 쉼표로 적어 두면 그 이름들입니다. 다만 서버에 프로그램 `emxKweTypesBL` 이 있으면 그 `getSearchVaultsForType` 의 결과를 먼저 씁니다.
- 객체를 만들 때 vault 를 정하는 일은 [getDefaultVault](/jpo/api/domain-object#getdefaultvault) 를 봅니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PersonUtil.getDefaultVault(context)` | 안에서 `context.getVault().getName()` 을 그대로 호출 |
| `PersonUtil.getSearchVaults(context, boolean, option)` | 안에서 `VaultUtil.getSearchVaultPattern(context)` 를 그대로 호출. 두 인자는 쓰지 않음 (OOTB 는 `ALL_VAULTS` 같은 값을 전달하지만 결과가 같음) |
| `PersonUtil.getSearchDefaultVaults(context)` | 안에서 `VaultUtil.getSearchVaultPattern(context)` 를 그대로 호출 |
| `VaultUtil.getSearchVaults(context)` | 같은 값을 `,` 로 나눈 `List` 를 반환함 |
| `VaultUtil.getVaults(context)` | 모든 vault 의 `name`, `description` (`MapList`). vault 마다 열어 설명을 읽음 |
| `VaultUtil.getLocalVaults(context)` | 활성 상태인 DB 서버 (`list server * select active`) 의 vault 만 모음. 등록된 서버가 없으면 모든 vault |
| `Person.getPerson(context).getVaultName(context)` | 로그인한 vault 가 아니라 그 사람의 회사 객체가 있는 vault |

## 샘플 JPO

[XX_UtilPerson_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilPerson_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다. `userName` 을 비우면 로그인 사용자 (`context.getUser()`) 로 봅니다. 데이터를 바꾸는 메서드는 없습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getLoginUserInfo` | 없음 | `Map` (`userName`, `personId`, `fullName`, `email`) | [로그인 사용자의 아이디](#로그인-사용자의-아이디), [Person 객체 id](#person-객체-id), [화면에 보이는 이름](#화면에-보이는-이름), [메일 주소](#메일-주소) |
| `getPersonDetails` | `userName` | `Map` (`name`, `firstName`, `company`) | [Person 객체의 값 읽기](#person-객체의-값-읽기). 회사 이름을 select 로 함께 읽음 |
| `getCompanyId` | 없음 | `String` (회사 객체 id) | [회사](#회사) |
| `getMemberOrganizationIds` | `userName` | `StringList` (조직 객체 id) | [소속 조직](#소속-조직). `null` 이면 빈 목록 |
| `getCurrentSecurityContext` | 없음 | `Map` (`securityContext`, `organization`, `project`) | [지금 보안 컨텍스트](#지금-보안-컨텍스트) |
| `getDefaultSecurityContext` | `userName` | `Map` (같은 키) | [기본 보안 컨텍스트](#기본-보안-컨텍스트). 비었으면 조직, 협업 공간을 찾지 않음 |
| `getSecurityContextNames` | `userName` | `StringList` | [가진 보안 컨텍스트 목록](#가진-보안-컨텍스트-목록) |
| `getProjectsOfOrganization` | `userName`, `organization` (비우면 모든 조직) | `StringList` (협업 공간 이름) | `getProjects` ([가진 보안 컨텍스트 목록](#가진-보안-컨텍스트-목록)) |
| `hasTeamLeaderRole` | 없음 | `Boolean` | `hasAssignment` 에 실제 이름 ([역할을 가졌는지 확인](#역할을-가졌는지-확인)) |
| `hasAnyReviewRole` | 없음 | `Boolean` | `hasAnyAssignment` 에 심볼릭 이름 |
| `isTeamLeader` | `userName` | `Boolean` | 다른 사용자가 역할을 가졌는지 (`Person.hasRole`) |
| `getUserAssignments` | `userName` | `StringList` | [가진 역할 목록](#가진-역할-목록). 캐시의 `Vector` 를 복사 |
| `isAdminContext` | 없음 | `Boolean` | [보안 컨텍스트의 역할 확인](#보안-컨텍스트의-역할-확인) |
| `getTeamLeaders` | 없음 | `StringList` (로그인 아이디) | [역할을 가진 사람 목록](#역할을-가진-사람-목록) |
| `getGroupMembers` | `groupName` (그룹 이름이나 id) | `MapList` (`name`, `id`) | [사용자 그룹의 사람 목록](#사용자-그룹의-사람-목록) |
| `getVaults` | 없음 | `Map` (`loginVault`, `searchVaults`) | [vault](#vault) |

::: details XX_UtilPerson_mxJPO.java

<<< @/../JPOSample/util/XX_UtilPerson_mxJPO.java

:::

::: warning
샘플의 역할 이름 (`role_MyTeamLeader`, `role_MyReviewer`) 은 예시입니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| PersonUtil | `checkFDAAuthentication`, `getAssignmentsForDisplay`, `getCollaborativeSpaceCommands_New`, `getCompanyNameFromTitle`, `getCompanyTitleFromName`, `getHomePageURL`, `getJsonMxTableMenuSelection`, `getLastQuery`, `getMXTableProgramSelection`, `getOrganizationsForDisplay`, `getOrganizationsForDisplayForSCSelection`, `getProjectTitle`, `getSecurityContextAssignmentsForDisplay`, `getSecurityContextsNamesForDisplay`, `getUserRolesTitles`, `setAssignmentsForDisplay`, `setLastQuery`, `setLastQueryProperty`, `setSecurityContext`, `updateMxTableMenuSelection` | 화면용 |
| PersonUtil | `getActualTimeZonePreference`, `getAssignedTaskNotification`, `getCaseSensitivePreference`, `getChangeOwnerNotification`, `getChannelReports`, `getChoices`, `getCommand`, `getCurrency`, `getDateFormat`, `getDayLightTimeZoneValue`, `getDaylightSavingPreference`, `getDecimalSymbol`, `getDefault`, `getDiscussionSort`, `getDiscussionView`, `getEmailNotificationsPreference`, `getExportFormat`, `getExportFormatChoices`, `getExportFormatDefault`, `getFeatureNameDisplayPreference`, `getFieldSeparator`, `getFieldSeparatorChoices`, `getFieldSeparatorDefault`, `getImagesForms`, `getImagesFormsPreference`, `getImagesTables`, `getImagesTablesPreference`, `getLanguage`, `getLanguageChoices`, `getLanguageDefault`, `getLastContainedInSearchedTypePreference`, `getLastSearchedTypePreference`, `getLateTaskNotification`, `getMenu`, `getPagination`, `getPaginationPreference`, `getPaginationRange`, `getPaginationRangePreference`, `getPreferenceDateFormatString`, `getPreferenceDateFormatValue`, `getPreferenceDisplayTime`, `getPreferenceDisplayTimeValue`, `getProductConfigurationModePreference`, `getRecordSeparator`, `getRejectedTimesheetNotification`, `getRemoveCarriageReturnChoices`, `getRemoveCarriageReturns`, `getRemoveCarriageReturnsDefault`, `getRuleDisplay`, `getRuleDisplayPreference`, `getSearchDefaultSelection`, `getSelectedLayout`, `getSubmittedTimesheetNotification`, `getTimeDisplay`, `getTimeZonePreference`, `getToolbarPreference`, `getTreeDisplayPreference`, `getUnitOfMeasure`, `setAssignedTaskNotificationPreference`, `setCaseSensitivePreference`, `setChannelReports`, `setCommand`, `setCurrency`, `setDateFormat`, `setDaylightSavingPreference`, `setDefaultSecurityContext`, `setDiscussionSort`, `setDiscussionView`, `setEmailNotificationsPreference`, `setExportFormat`, `setFeatureNameDisplayPreference`, `setFieldSeparator`, `setImagesFormsPreference`, `setImagesTablesPreference`, `setLanguage`, `setLastContainedInSearchedTypePreference`, `setLastSearchedTypePreference`, `setLateTaskNotificationPreference`, `setMenu`, `setPaginationPreference`, `setPaginationRangePreference`, `setProductConfiguratorModePreference`, `setRecordSeparator`, `setRejectedTimesheetNotificationPreference`, `setRemoveCarriageReturns`, `setRuleDisplayPreference`, `setSearchDefaultVaults`, `setSelectedLayout`, `setSubmittedTimesheetNotificationPreference`, `setTimeDisplay`, `setTimeZonePreference`, `setToolbarPreference`, `setTreeNameDisplayPreference`, `setUnitOfMeasure` | 사용자 환경 설정 화면에서 쓰는 값 |
| PersonUtil | `clearCache`, `clearPersonCache`, `clearTenantCache`, `clearUserCacheProperty`, `getChildrenUser`, `getPersonMap`, `isPersonObjectSchemaExist`, `refreshUserAssignments`, `setAssignments`, `setFullName`, `setPersonProperty`, `updateLastLogin`, `updateUserAssignments` | 내부용 |
| PersonUtil | `getLicenseProductsBySuiteKey` | 라이선스 |
| PersonUtil | `addSecurityContextAssignment`, `removeSecurityContextAssignment`, `updateSecurityContextAssignments`, `getActiveSCRole`, `getPersonObjectPhysicalID`, `getRoles`, `getSCUserRoles`, `getSecurityContext`, `removeDuplicates`, `isLoggedInUserCR`, `getVPLMChildrenRoleList` <Badge type="warning" text="폐기" /> | OOTB JPO 에서 쓰지 않음 |
| PersonUtil | `isEnterpriseScopeVisible`, `isRaceProject` | 앱 전용 |
| Person (pnocommon.jar) | `getPersonsFromNames`, `getPersonsFromIds` | 여러 사람의 값을 한 번에 읽는 보조 메서드 |
| VaultUtil | `isMultiValutEnabled` | 내부용 |
:::
