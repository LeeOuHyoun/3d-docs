# person, role, group (사람, 역할, 그룹) <Badge type="info" text="원본 분석" />

접속하는 사람(person)과 그 사람에게 할당하는 역할(role), 그룹(group)을 보고 고치는 명령입니다. 이 셋과 [association](#association) 을 합쳐 user 라고 합니다. 역할이 권한에서 하는 일은 [role](/schema/admin#role) 과 [Policy](/schema/policy#권한-access) 에 있고, 이 페이지는 명령을 다룹니다.

3DEXPERIENCE 는 한 사람의 정보를 **두 군데** 에 둡니다. 여기서 다루는 관리 객체(admin object) person 과, 화면에 보이는 업무 객체(business object) `Person 이름 -` 입니다. 둘은 이름이 같습니다. 회사 소속, 이메일 같은 화면 정보는 업무 객체에 있으므로 `print bus Person 'userA' '-'` 로 봅니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이 사람의 역할 모두 | <code>print person 'userA' select assignment dump &#124;;</code> |
| 이 역할이 있는지 확인하기 | `print person 'userA' select isassigned[VPLMProjectLeader] dump;` |
| 이 역할을 가진 사람 모두 | <code>print role 'VPLMProjectLeader' select person dump &#124;;</code> |
| 이메일로 사람 찾기 | `list person email 'userA@example.com';` |
| 로그인을 막아 둔 사람 찾기 | `list person * where "inactive == TRUE";` |
| 역할 할당하기 | `mod person 'userA' assign role 'XXMyEngineer';` |
| 역할 빼기 | `mod person 'userA' remove assign role 'XXMyEngineer';` |
| 로그인 막기, 다시 열기 | `mod person 'userA' type inactive;` `mod person 'userA' type active;` |
| 이 이름이 사람인지 역할인지 확인하기 | <code>print user 'XXMyEngineer' select isaperson isarole isagroup dump &#124;;</code> |
| 협업 공간 모두 | `list role * where "isaproject";` |

## print person

한 사람의 정의를 봅니다.

**문법**

```text
print person 사용자 [!history];
print person 사용자 select 항목 ... [dump [구분자]];
```

`select` 없이 쓰면 정의 전체가 나옵니다. `!history` 를 붙이면 이력을 빼고 보여 줍니다.

**읽을 수 있는 항목**

| 항목 | 값 |
| --- | --- |
| `name`, `fullname`, `email` | 로그인 아이디, 전체 이름, 이메일 |
| `active`, `inactive` | 로그인할 수 있는 사람인지, 로그인을 막아 둔 사람인지. `TRUE` / `FALSE` |
| `system`, `business` | 시스템 관리자인지, 비즈니스 관리자인지 |
| `emailenabled`, `iconmailenabled` | 이메일, 3DSpace 내부 알림(IconMail)을 받는지 |
| `site` | 파일을 받을 때 쓰는 [site](/schema/api/server#vault-store-site) |
| `assignment` | 직접 할당된 역할과 그룹. 값이 여러 개 |
| `assignment[ctx::*]` | 그 가운데 이름이 패턴에 맞는 것 (여기서는 보안 컨텍스트) |
| `assignment.project`, `assignment.org`, `assignment.role` | 할당된 보안 컨텍스트의 협업 공간, 조직, 역할 |
| `assignment.roleassignment` | 사용자 그룹을 거쳐 받은 보안 컨텍스트. 뒤에 `.role`, `.org`, `.project` 를 이어 씀 |
| `assignment.isarole`, `assignment.isagroup` | 할당된 것이 역할인지 그룹인지 |
| `isassigned[이름]` | 그 역할이나 그룹이 있으면 `TRUE` |
| `product`, `casualhour[40].product` | 할당된 라이선스. 뒤는 시간제(casual) 라이선스 |
| `application` | 기본 application 의 이름 (예: `VPLM`) |
| `property[이름].value` | 사람에게 저장한 값. 화면의 개인 설정이 여기 들어 있음 |
| `object.id` | 같은 이름의 업무 객체 Person 의 id |

**예**

```text
print person 'userA' select name fullname email active dump |;
```

```text
userA|User A|userA@example.com|TRUE
```

```text
print person 'userA' select assignment dump |;
```

```text
ctx::VPLMProjectLeader.MyCompany.MyProject|XXMyEngineer
```

협업 공간 `MyProject` 에서 어떤 역할로 일하는지 봅니다.

```text
print person 'userA' select assignment[ctx::*.MyCompany.MyProject].role dump |;
```

관리자 권한이 있는지 봅니다. OOTB 의 이관 JPO 는 시작할 때 `system` 값으로 실행한 사람을 확인합니다.

```text
print person 'userA' select system business assignment[VPLMAdmin] dump |;
```

**주의**

- **역할이 있는지만 볼 때는 `isassigned[이름]` 을 씁니다.** `assignment[이름]` 도 할당되어 있으면 `TRUE` 를 줍니다. 없을 때 `FALSE` 인지 빈 값인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- **값이 여러 개인 항목은 한 번에 하나만 고릅니다.** 둘 이상 고르면 짝이 섞여 보입니다. `assignment[ctx::*].role assignment[ctx::*].project` 는 역할이 모두 나온 뒤 협업 공간이 모두 나옵니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)). 짝을 맞추려면 `assignment` 하나만 받아 보안 컨텍스트 이름을 점으로 나눕니다.

## list person

조건에 맞는 사람의 이름을 한 줄에 하나씩 보여 줍니다.

**문법**

```text
list person [이름패턴] [where "조건"] [select 항목 ...] [dump [구분자]] [recordsep 구분자];
list person email 이메일;
list person modified after 날짜;
```

**예**

```text
list person 'user*';
list person * where "system == TRUE" select name fullname dump |;
list person * where "emailenabled == FALSE";
list person email 'userA@example.com';
```

```text
userA
userB
```

- `where` 에는 위 표의 항목을 씁니다. 역할로 거를 수도 있습니다: `list person * where "assignment.project == 'MyProject'"`. OOTB 의 담당자 찾기가 이 형식입니다.
- 한 역할을 가진 사람만 필요하면 사람을 모두 훑는 것보다 [print role ... select person](#role) 이 빠릅니다.
- 있는 사람인지 볼 때도 씁니다. 없으면 오류가 아니라 빈 결과가 옵니다.

## modify person

**문법**

```text
modify person 사용자 절 [절 ...];

절:
    type active | inactive | system | !system
    assign role 역할
    remove assign role 역할
    assign group 그룹
    remove assign group 그룹
    enable email | disable email
    enable iconmail | disable iconmail
    name 새이름 | email 이메일 | password 비밀번호
    vault 볼트 | site 사이트 | application 이름
    add product 라이선스 | remove product 라이선스
    [add] property 이름 value 값 | remove property 이름
```

| 절 | 뜻 |
| --- | --- |
| `type active`, `type inactive` | 로그인을 허용함, 막음 |
| `type system`, `type !system` | 시스템 관리자로 지정, 지정 해제 |
| `assign role R` | 역할 할당하기. 한 문장에 여러 번 적을 수 있음 |
| `remove assign role R` | 역할 빼기 |
| `enable email`, `disable email` | 이메일 받기, 받지 않기. `iconmail` 은 3DSpace 내부 알림(IconMail) |
| `site S` | 파일을 가까운 저장소에서 받도록 정하기 |
| `add product P` | 라이선스 할당하기 ([라이선스](/schema/api/server#라이선스)) |

**예**

역할을 할당하고 확인합니다.

```text
mod person 'userA' assign role 'XXMyEngineer';
print person 'userA' select isassigned[XXMyEngineer] dump;
```

```text
TRUE
```

보안 컨텍스트를 할당합니다. 이름에 `ctx::` 를 붙입니다.

```text
mod person 'userA' assign role 'ctx::VPLMProjectLeader.MyCompany.MyProject';
```

퇴사한 사람을 막습니다. OOTB 는 업무 객체 Person 을 Active 에서 강등하면 첫째 문장을, Active 로 승급하면 둘째 문장을 실행합니다.

```text
mod person 'userA' type inactive disable email disable iconmail;
mod person 'userA' type active enable email enable iconmail;
```

비밀번호를 다시 정합니다. 3DPassport 로 로그인하는 환경에서는 화면 로그인 비밀번호가 3DPassport 에 있으므로 이 문장으로 바뀌지 않습니다. <Badge type="danger" text="검증 필요" />

```text
mod person 'userA' password '********';
```

**주의**

- **퇴사한 사람은 지우지 않고 `type inactive` 로 막습니다.** `delete person` 을 하면 그 이름으로 남은 소유자, 이력, 서명을 확인하기 어려워집니다. `type inactive` 는 로그인만 막고 기록은 그대로 둡니다. <Badge type="danger" text="검증 필요" />
- **보안 컨텍스트와 활성 여부는 화면에서 바꾸고, MQL 은 확인과 커스텀 역할에 씁니다.** 화면에서 보안 컨텍스트를 할당하면 업무 객체의 연결(`Assigned Security Context`)과 관리 객체의 할당이 함께 바뀝니다. MQL 로 `assign role` 만 하면 연결이 생기지 않아 화면과 어긋납니다.
- **역할을 바꾼 뒤에는 다시 로그인해서 확인합니다.** 트랜잭션 안에서는 시작할 때의 역할로 끝까지 권한을 따지고, 이미 로그인한 화면에는 새 역할이 보이지 않습니다. <Badge type="danger" text="검증 필요" />

### add person, delete person

```text
add person 'userB' enable email enable iconmail access all vault 'eService Production' email 'userB@example.com';
delete person 'userB';
```

`access all` 은 그 사람에게 허용할 권한의 최대 범위입니다. 실제 권한은 여전히 정책이 정합니다. <Badge type="danger" text="검증 필요" /> 이 문장은 관리 객체만 만듭니다. 화면에서 쓸 사용자는 3DPassport 와 사용자 관리 화면으로 만들고, 이 문장은 시스템 작업용 계정에만 씁니다.

## role

역할(role)은 권한을 사람마다 정하지 않으려고 사용자에게 할당하는 이름입니다. 3DEXPERIENCE 의 **조직, 협업 공간, 사용자 그룹, 보안 컨텍스트도 모두 role** 이고, 만들 때 붙인 표시로 구분합니다.

| 종류 | 만들 때 | 확인 | 이름 예 |
| --- | --- | --- | --- |
| 일반 역할 | (없음) | `isarole` | `VPLMProjectLeader`, `XXMyEngineer` |
| 조직 | `asanorg` | `isanorg` | `MyCompany` |
| 협업 공간 | `asaproject` | `isaproject` | `MyProject` |
| 사용자 그룹 | `asaprojectgroup` | `isaprojectgroup` | 그룹의 이름 |
| 보안 컨텍스트 | 부모로 역할, 조직, 협업 공간을 모두 둠 | `parent` 가 셋 | `ctx::VPLMProjectLeader.MyCompany.MyProject` |

`isarole` 은 사용자 그룹에서도 `TRUE` 입니다. 순수한 역할만 고르려면 나머지 셋이 `FALSE` 인지도 봅니다.

**문법**

```text
print role 역할 [select 항목 ...] [dump [구분자]];
list role [이름패턴] [where "조건"] [select 항목 ...] [dump [구분자]];
add role 역할 [description 설명] [parent 역할,역할...] [asanorg | asaproject | asaprojectgroup]
    [assign person 사용자] [maturity public | protected | private] [hidden] [onlyactiveacl] [property 이름 value 값];
modify role 역할 [name 새이름] [description 설명] [parent 역할,역할...] [remove parent [역할]]
    [child 역할] [remove child 역할] [assign person 사용자] [remove assign person 사용자]
    [maturity ...] [hidden] [property 이름 value 값] [remove property 이름];
delete role 역할;
```

| 항목 (select) | 값 |
| --- | --- |
| `person` | 이 역할을 가진 사람들 |
| `parent`, `child` | 바로 위, 바로 아래 역할 |
| `ancestor` | 위로 끝까지. `ancestor[VPLMViewer]` 는 그 역할을 물려받는지 |
| `isarole`, `isanorg`, `isaproject`, `isaprojectgroup` | 종류 |
| `maturity` | 협업 공간의 공개 범위 |
| `hidden`, `description` | 숨김 여부, 설명 |
| `property[Title].value` | 화면에 보이는 제목 |
| `person.object.id` | 그 사람들의 업무 객체 Person 의 id |

**예**

첫째 문장은 이 역할을 가진 사람 모두를, 둘째 문장은 그 가운데 로그인을 막아 둔 사람을 뺀 목록을 이메일과 함께 보여 줍니다. 아래는 첫째 문장의 결과입니다.

```text
print role 'XXMyEngineer' select person dump |;
list person * where "isassigned[XXMyEngineer] == TRUE && active == TRUE" select name fullname email dump |;
```

```text
userA|userB
```

협업 공간 `MyProject` 의 사람과 역할을 한 번에 봅니다. 보안 컨텍스트 하나가 한 행입니다.

```text
list role 'ctx::*.*.MyProject' select name person dump |;
```

```text
ctx::VPLMProjectLeader.MyCompany.MyProject|userA
ctx::VPLMViewer.MyCompany.MyProject|userA|userB
```

조직과 협업 공간 목록을 봅니다.

```text
list role * where "isanorg";
list role * where "isaproject" select name property[Title].value dump |;
```

커스텀 역할을 만들고 사람을 넣습니다. 이름 규칙과 `property` 블록은 [role](/schema/admin#role) 을 따릅니다.

```text
add role 'XXMyEngineer' description 'My data create, edit';
mod role 'XXMyEngineer' assign person 'userA';
```

`mod role R assign person U` 와 `mod person U assign role R` 은 하는 일이 같습니다.

**역할 물려받기**

부모(`parent`)를 두면 역할이 트리가 됩니다. 부모 역할에 준 권한은 자식 역할의 사람도 받습니다.

```text
print role 'VPLMProjectLeader' select parent child ancestor;
mod role 'XXMyLeadEngineer' parent 'XXMyEngineer';
mod role 'XXMyLeadEngineer' remove parent;
```

- 부모를 여럿 둘 수 있습니다. 쉼표로 잇습니다. `modify role ... parent` 는 부모 목록을 **통째로 바꾸므로** 남길 부모도 함께 적습니다. <Badge type="danger" text="검증 필요" />
- `print role ... select person` 이 자식 역할의 사람까지 보여 주는지는 확인하지 못했습니다. 빠진 사람이 없는지 볼 때는 `child` 로 내려가며 확인합니다. <Badge type="danger" text="검증 필요" />

**주의**

- **조직, 협업 공간, 보안 컨텍스트는 MQL 로 만들거나 지우지 않습니다.** 같은 이름의 업무 객체와 연결이 함께 있어야 화면이 동작합니다. 화면에서 만들고 MQL 로는 조회만 합니다.
- **역할을 지우기 전에 사용처를 확인합니다.** 정책, 규칙(rule), 화면의 `Access Expression`, 사람 할당에 이름이 남아 있을 수 있습니다. `print role R select person dump |` 가 비었는지부터 확인합니다.
- **`list role *` 에는 `where "!hidden"` 을 붙입니다.** 붙이지 않으면 개인용 역할까지 모두 나옵니다. `*_PRJ`, `Grant.*` 는 사용자마다 자동으로 생기는 개인 협업 공간과 그 보안 컨텍스트입니다.

## group

그룹(group)은 사람을 묶는 예전 방식입니다. 역할과 같은 명령 형태를 쓰며, 권한에서도 역할처럼 이름으로 적습니다. 새로 만드는 묶음에는 사용자 그룹(`asaprojectgroup` 역할)을 쓰는 것이 OOTB 의 방향입니다. OOTB 에는 예전 group 을 사용자 그룹으로 옮기는 이관 프로그램이 있습니다.

```text
list group *;
print group 'MyGroup' select person child dump |;
add group 'MyGroup' description 'Reviewers';
mod person 'userA' assign group 'MyGroup';
mod person 'userA' remove assign group 'MyGroup';
```

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이 그룹의 사람 모두 | <code>print group 'MyGroup' select person dump &#124;;</code> |
| 이 사람이 그룹에 속해 있는지 확인하기 | `print person 'userA' select isassigned[MyGroup] dump;` |
| 그룹에 이 사람이 있는지 확인하기 | `print group 'MyGroup' select person[userA] dump;` |
| 숨긴 그룹 | `list group * where "hidden";` |

## association

association 은 역할과 그룹을 **식으로 묶은 이름** 입니다. "이 역할이면서 저 그룹인 사람" 을 이름 하나로 나타낼 때 씁니다. 정책에서 사용자 자리에 이름을 적습니다.

```text
print association 'MyAssociation';
```

결과의 `definition` 줄이 식입니다. 이름은 큰따옴표로 감싸고, AND 는 `&&`, OR 는 `||` 로 잇습니다.

```text
  definition "XXMyEngineer" && "MyGroup" || "VPLMProjectLeader"
```

- 만들 때는 `add association 이름 definition '식'` 형식으로 보입니다. <Badge type="danger" text="검증 필요" />
- 새 권한에는 역할과 조직, 협업 공간 조건을 씁니다 ([Policy 권한](/schema/policy#권한-access)). association 은 OOTB 정의를 읽을 때 알아 두면 됩니다.

## 이름의 종류 알아보기 (print user)

소유자나 결재 담당자 자리에는 사람도 역할도 그룹도 들어갑니다. 이름만 보고 무엇인지 모를 때 `print user` 로 확인합니다.

```text
print user 'XXMyEngineer' select isaperson isarole isagroup dump |;
```

```text
FALSE|TRUE|FALSE
```

- `print user U select type dump` 는 `role`, `group` 같은 종류를 반환합니다.
- `list user 'XX*'` 는 사람, 역할, 그룹, association 을 가리지 않고 찾습니다. 새 이름을 정하기 전에 이미 있는지 볼 때 씁니다.
- 제목으로 조직이나 협업 공간 찾기: `list user * where "property[Title].value == 'My Company'"`.

## JPO 에서

```java
String result = MqlUtil.mqlCommand(context, "print person $1 select $2 dump",
        userName, "isassigned[" + roleName + "]");
boolean assigned = "TRUE".equalsIgnoreCase(result);

StringList users = FrameworkUtil.split(
        MqlUtil.mqlCommand(context, "print role $1 select person dump $2", roleName, "|"), "|");
```

지금 접속한 사람이면 `context.isAssigned(roleName)` 한 줄로 됩니다. 이름, 이메일, 보안 컨텍스트는 `PersonUtil` 에 준비되어 있습니다 ([현재 사용자](/jpo/utils#현재-사용자)).
