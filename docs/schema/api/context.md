# context (접속 계정 확인, 바꾸기) <Badge type="info" text="원본 분석" />

MQL 창과 JPO 는 언제나 **어떤 사용자로** 접속해 있습니다. 접속한 사용자, 역할, vault 를 묶어 컨텍스트(context)라고 합니다. 권한 검사, 새 객체의 소유자, 이력에 남는 이름이 모두 컨텍스트를 따릅니다. 이 페이지는 지금 컨텍스트를 보고, 바꾸고, 다른 사용자로 임시 전환했다가 원래 사용자로 복귀하는 명령을 다룹니다.

지금 접속한 사용자는 아래 문장으로 확인합니다.

```text
print context;
```

```text
context vault ADMINISTRATION person guest
```

`person` 뒤가 사용자, `vault` 뒤가 기본 vault 입니다. 위 결과는 `guest` 로 접속해 있다는 뜻입니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 지금 접속한 사용자 보기 | `print context;` |
| 사용자 이름만 받기 | `print context select user dump;` |
| 지금 역할, 조직, 협업 공간 | <code>print context select role.role role.org role.project dump &#124;;</code> |
| 관리자인지 확인하기 | <code>print context select user.system user.business dump &#124;;</code> |
| 다른 사용자로 접속 | `set context user 'userA' password '********';` |
| 역할까지 정해서 접속 | `set context user 'userA' password '********' role 'ctx::VPLMProjectLeader.MyCompany.MyProject';` |
| 다른 사용자로 임시 전환, 원래 사용자로 복귀 | `push context user 'userB';` ... `pop context;` |
| 내가 가진 역할 모두 | <code>print person 'userA' select assignment dump &#124;;</code> |
| 이 객체에 내가 할 수 있는 일 | [내 권한 보기](/schema/api/access#내-권한-보기) |

## print context

지금 컨텍스트를 보여 줍니다. 아무것도 바꾸지 않습니다.

**문법**

```text
print context;
print context select 항목 ... [dump [구분자]];
```

**읽을 수 있는 항목**

| 항목 | 값 |
| --- | --- |
| `user` | 사용자 이름 |
| `user.system` | 시스템 관리자면 `TRUE` |
| `user.business` | 비즈니스 관리자면 `TRUE` |
| `role.role` | 지금 보안 컨텍스트의 역할 (`VPLMProjectLeader`) |
| `role.org` | 조직 (`MyCompany`) |
| `role.project` | 협업 공간 (`MyProject`) |
| `role.role.ancestor` | 지금 역할이 물려받는 상위 역할들. 값이 여러 개 |
| `role` | 보안 컨텍스트 전체 이름 (`ctx::역할.조직.협업 공간`) <Badge type="danger" text="검증 필요" /> |
| `vault` | 기본 vault |
| `tenant` | 클라우드의 테넌트 이름. 회사 서버에 직접 설치한 환경이면 빈 값 |
| `sandbox` | 지금 쓰는 sandbox. 보통 빈 값 |

- `user.` 뒤에는 [사람의 select](/schema/api/person#print-person) 를, `role.role.`, `role.org.`, `role.project.` 뒤에는 [역할의 select](/schema/api/person#role) 를 이어 씁니다. 협업 공간의 제목은 `role.project.property[Title].value` 입니다.
- 정책 filter 나 화면의 `Access Expression` 에서 쓰는 `context.user`, `context.user.isassigned[...]` 이 같은 값입니다 ([권한 식](/schema/policy#권한-access)).

**예**

```text
print context select user dump;
```

```text
userA
```

```text
print context select user role.role role.org role.project vault dump |;
```

```text
userA|VPLMProjectLeader|MyCompany|MyProject|eService Production
```

`dump` 를 빼면 한 줄에 하나씩 `항목 = 값` 으로 나옵니다.

```text
print context select role.org role.project vault;
```

```text
    role.org = MyCompany
    role.project = MyProject
    vault = eService Production
```

**주의**

- **역할, 조직, 협업 공간이 비어 있으면 [set context](#set-context) 에 `role` 을 붙여 다시 접속합니다.** `role` 없이 접속한 것이 원인입니다. 이대로 두면 역할로 권한을 따지는 정책에서 권한이 없다고 나올 수 있습니다.
- **역할은 `select` 로 봅니다.** `print context` 한 줄에는 역할이 나오지 않습니다.
- **`push context` 중에 나온 사용자를 화면에 로그인한 사람으로 보지 않습니다.** 이때는 임시로 전환한 사용자가 나옵니다.

JPO 에서는 `context.getUser()`, `context.getRole()` 로 읽습니다 ([Context 에서 얻는 값](/jpo/transaction-context#context-에서-얻는-값)).

## set context

이 세션의 사용자를 정합니다. MQL 창을 열면 가장 먼저 하는 일입니다.

**문법**

```text
set context user 사용자 [password 비밀번호 | filename 비밀번호파일] [role 보안컨텍스트] [vault 볼트];
```

| 절 | 뜻 |
| --- | --- |
| `user U` | 접속할 사용자. 클라우드에서는 `사용자@@테넌트` 형식도 씀 |
| `password P` | 비밀번호. 비밀번호가 없는 사용자면 빼도 됨 |
| `filename F` | 비밀번호를 담은 파일. 스크립트에 비밀번호를 적지 않으려고 씀 ([아래](#비밀번호를-적지-않고-접속)) |
| `role R` | 보안 컨텍스트. `ctx::역할.조직.협업 공간` 형식 |
| `vault V` | 기본 vault <Badge type="danger" text="검증 필요" /> |
| `profile P`, `sandbox S` | CATIA 브랜치, 버전 기능이 쓰는 절. 일반 업무에서는 쓰지 않음 |

**예**

관리 작업을 하려고 접속합니다. 공식 문서의 스키마 예제는 모두 이 줄로 시작합니다.

```text
set context user creator;
print context;
```

일반 사용자로 접속해 그 사람에게 무엇이 보이는지 확인합니다.

```text
set context user 'userA' password '********' role 'ctx::VPLMProjectLeader.MyCompany.MyProject';
print context select user role.role role.project dump |;
print bus 'MyPart' 'MP-0000001' '1' select current.access dump |;
```

이관 파일의 첫머리에도 이 형식을 둡니다 ([MQL 로 하는 이관](/deploy/#mql-로-하는-이관)). 누구로 넣었는지가 새 객체의 소유자와 이력에 남습니다.

**role 에 적는 값**

- `ctx::` 뒤에 역할, 조직, 협업 공간을 점으로 잇습니다. 공백이 있으면 전체를 따옴표로 묶습니다: `'ctx::VPLMProjectLeader.My Company.MyProject'`.
- 그 사람에게 **할당된** 보안 컨텍스트만 쓸 수 있습니다. 목록은 [내 역할 보기](#내-역할-보기) 로 봅니다. <Badge type="danger" text="검증 필요" />
- 새로 만드는 객체의 조직과 협업 공간도 여기서 온 값이 됩니다. <Badge type="danger" text="검증 필요" />

**주의**

- **비밀번호를 스크립트에 적어 두지 않습니다.** 저장소에 올린 스크립트에 그대로 남습니다. 직접 입력하거나 `filename` 을 씁니다.
- **사용자를 바꾼 바로 뒤에 `print context;` 로 확인합니다.** 접속에 실패하면 이전 사용자로 남고, 스크립트 중간이면 그다음 명령이 엉뚱한 사용자로 실행됩니다. <Badge type="danger" text="검증 필요" />
- **권한은 관리자가 아니라 실제 사용자와 역할로 접속해 확인합니다.** 관리자에게는 정책 권한이 적용되지 않는 일이 많습니다.

### 비밀번호를 적지 않고 접속

비밀번호를 파일에 한 번 저장해 두고 그 파일로 접속합니다. OOTB 의 검색 색인 작업이 이 방법으로 MQL 을 실행합니다.

```text
add password filename 'C:/work/mql.pwd' user 'userA' password '********';
set context user 'userA' filename 'C:/work/mql.pwd';
```

이 파일이 있으면 누구나 그 사용자로 접속할 수 있습니다. 읽을 수 있는 사람을 제한하고 저장소에 올리지 않습니다.

## push context

지금 사용자를 저장해 두고 다른 사용자로 임시 전환합니다. `pop context` 로 원래 사용자로 복귀합니다. 권한이 없는 작업 몇 줄만 관리자로 할 때 씁니다.

**문법**

```text
push context user 사용자 [password 비밀번호];
pop context;
```

**예**

`userA` 로 접속한 채로 소유자 바꾸기만 `userB` 로 합니다.

```text
push context user 'userB' password '********';
mod bus 'MyPart' 'MP-0000001' '1' owner 'userA';
pop context;
print context;
```

- `push` 한 번에 `pop` 한 번이 짝입니다. 중간에 오류가 나도 `pop context` 는 꼭 실행합니다. 빠뜨리면 그 뒤의 명령이 모두 전환한 사용자로 실행됩니다.
- 그 사이에 만든 객체의 소유자와 이력에는 전환한 사용자가 남습니다.
- 관리자로 접속해 있으면 `password` 없이 바꿀 수 있습니다. OOTB 의 서버 작업은 `push context user U` 만 씁니다.
- 로그인할 때 비밀번호를 검사하는 트리거(`ValidatePasswordCheck`, `ValidatePasswordAction`) 안에서는 `print context` 가 **전환하기 전** 사용자를 보여 줍니다. 전환할 사용자는 트리거 인자로 받습니다.

JPO 에서는 MQL 로 하지 않고 `ContextUtil.pushContext`, `popContext` 를 `try`, `finally` 로 짝지어 씁니다 ([슈퍼유저로 바꾸기](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext)). 명령 하나만이면 `MqlUtil.mqlCommand(context, 명령, true, ...)` 로 충분합니다.

### 다른 사람의 저장한 집합 다루기

[집합(set)](/schema/api/set) 과 저장한 query 는 사람마다 따로 있습니다. 접속한 사람은 그대로 두고 **누구의 것을 다룰지** 만 바꿀 때 `set workspace user` 를 씁니다.

```text
list set user 'userB';
set workspace user 'userB';
delete set 'MySet';
set workspace user 'userA';
```

- `list set user U` 는 바꾸지 않고 그 사람의 집합 이름만 봅니다.
- 다 쓰면 자기 이름으로 되돌립니다. 되돌리지 않으면 자기 집합을 찾지 못합니다.
- 다른 사용자의 집합을 다루려면 관리자여야 합니다. <Badge type="danger" text="검증 필요" />

## 내 역할 보기

**지금 쓰고 있는 역할 하나** 는 컨텍스트에서, **내가 가진 역할 전부** 는 사람 정의에서 봅니다.

```text
print context select role.role role.org role.project dump |;
print person 'userA' select assignment dump |;
```

```text
VPLMProjectLeader|MyCompany|MyProject
ctx::VPLMProjectLeader.MyCompany.MyProject|ctx::VPLMViewer.MyCompany.MyProject|XXMyEngineer
```

| 알고 싶은 것 | 문장 |
| --- | --- |
| 보안 컨텍스트만 | <code>print person 'userA' select assignment[ctx::*] dump &#124;;</code> |
| 내 협업 공간 목록 | <code>print person 'userA' select assignment[ctx::*].project dump &#124;;</code> |
| 내 조직 목록 | <code>print person 'userA' select assignment[ctx::*].org dump &#124;;</code> |
| 사용자 그룹을 거쳐 받은 것 | <code>print person 'userA' select assignment.roleassignment dump &#124;;</code> |
| 이 역할이 있는지 확인하기 | `print person 'userA' select isassigned[XXMyEngineer] dump;` |

- `assignment` 는 직접 할당된 역할과 그룹입니다. 사용자 그룹에 들어 있어서 얻은 보안 컨텍스트는 `assignment.roleassignment` 에 나옵니다. 빠진 역할이 있어 보이면 둘 다 봅니다.
- `isassigned` 는 `TRUE` / `FALSE` 하나를 줍니다. JPO 의 `context.isAssigned("XXMyEngineer")` 와 같은 확인입니다.
- 사람과 역할의 나머지 조회는 [사람, 역할, 그룹](/schema/api/person) 에 있습니다.

역할이 맞는데도 객체를 고칠 수 없으면 그 객체의 상태, 조직, 협업 공간, 소유자가 권한 조건에 맞지 않거나 다른 사람이 예약한 객체일 수 있습니다. [내 권한 보기](/schema/api/access#내-권한-보기) 로 그 객체에 가진 권한을 확인합니다.
