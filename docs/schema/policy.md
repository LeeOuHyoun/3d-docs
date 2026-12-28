# Policy (상태와 권한) <Badge type="info" text="원본 분석" />

policy 는 객체의 **라이프사이클(lifecycle)** 규칙입니다. 어떤 상태(state)를 어떤 순서로 거치는지, 리비전 이름을 어떻게 붙이는지, 상태마다 누가 무엇을 할 수 있는지를 한 곳에 정합니다. 객체를 만들 때 policy 하나를 고릅니다. 그 뒤 policy 가 주는 권한은 객체의 **현재 state** 에 따라 달라집니다.

샘플: [02_policy.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/SchemaSample/02_policy.mql)


## 정의

```text
add policy 'MyPartPolicy'
    description 'My Part lifecycle'
    store 'STORE'
    type 'MyPart','MyAssembly'
    sequence '1,2,3,...'
    format 'generic'
    state 'In Work'
        revision  true
        version   false
        promote   true
        checkouthistory  false
        public   all
    state 'Release'
        revision  true
        version   false
        promote   false
        checkouthistory  false
        public   all
    property state_InWork value 'In Work'
    property state_Release value 'Release'
    property version value 'R2025x'
    property application value 'Framework'
    property installer value 'XX'
    property 'original name' value 'MyPartPolicy'
    property 'installed date' value '2025-01-01'
;
add property policy_MyPartPolicy on program 'eServiceSchemaVariableMapping.tcl' to policy 'MyPartPolicy';
```

| 절 | 뜻 |
| --- | --- |
| `type 'A','B'` | 이 policy 를 쓸 수 있는 type. 하위 type 도 됨. 쉼표로 여러 개 |
| `store 'STORE'` | 체크인한 파일을 저장할 store(파일 저장소) |
| `format 'generic'` | 체크인한 파일을 나눠 담는 구분. 파일을 체크인하는 객체에서 씀. 보통 `generic` |
| `sequence '...'` | 리비전 이름을 붙이는 규칙. 아래 표 |
| `state '이름'` | state 하나. **적은 순서가 승급(promote) 순서** |
| `property state_X value '이름'` | state 의 심볼릭 이름 등록 |
| `allstate ...` | 모든 state 에 공통으로 붙는 권한. [allstate](#allstate) |

### sequence

| 값 | 리비전 이름 |
| --- | --- |
| `'1,2,3,...'` | 1, 2, 3 ... |
| `'A,B,C,...'` | A, B, C ... |
| `'-'` | 리비전을 쓰지 않음 |

### state 안의 플래그

| 플래그 | `true` 일 때 |
| --- | --- |
| `revision` | 이 state 에서 개정(revise, 새 리비전 만들기) 가능 |
| `version` | 이 state 에서 파일을 체크인해 새 버전을 만들 수 있음. `false` 면 파일 체크인이 아예 막히는지는 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `promote` | 서명 같은 승급 조건이 모두 채워지면 다음 state 로 자동 승급 |
| `checkouthistory` | 파일 체크아웃 이력을 남김 |

예제의 `public all` 은 플래그가 아니라 권한 규칙입니다. 모든 사용자에게 모든 권한을 줍니다 ([기본 규칙 바꾸기](#기본-규칙-public-all-바꾸기)).

state 가 하나뿐인 policy(상태를 나눌 필요가 없는 데이터용)는 옮겨 갈 state 가 없으므로 `promote false`, `revision false` 로 둡니다.

## state 이름과 심볼릭 이름

state 는 policy 안의 property 로 심볼릭 이름을 붙입니다. 공백은 뺍니다.

```text
property state_InWork  value 'In Work'
property state_Release value 'Release'
```

코드에서는 policy 이름과 함께 찾습니다.

```java
String sRelease = PropertyUtil.getSchemaProperty(context, "policy", policyName, "state_Release");
String sComplete = FrameworkUtil.lookupStateName(context, policyName, "state_Complete");
```

::: warning 같은 뜻, 다른 이름
policy 에 따라 state 이름이 `'In Work'` 이기도 하고 `'InWork'` 이기도 합니다. 심볼릭 이름은 둘 다 `state_InWork` 입니다. 코드에 `"In Work"` 를 직접 쓰면 어떤 policy 에서는 맞지 않으므로 심볼릭 이름으로 찾습니다. 번역 키도 실제 이름 기준입니다 (`emxFramework.State.정책.In_Work`).
:::

## 권한 (access)

state 마다 **owner**, **public** 두 규칙이 기본으로 있고, 여기에 **user** 규칙(특정 role 이나 사용자)을 더합니다.

```text
mod policy 'MyPartPolicy' state 'In Work'
    add user VPLMCreator key MyPartCreatorInWorkOwner01
        read,show,checkout,checkin,modify,lock,unlock,fromconnect,toconnect,fromdisconnect,todisconnect,delete,promote
        single organization single project context owner
        filter "(type == 'MyPart')"
;
```

한 규칙은 **대상 + key + 권한 목록 + 조건** 입니다.

### 대상

| 형태 | 대상 |
| --- | --- |
| `owner 권한` | 객체 소유자 |
| `public 권한` | 모든 사용자 |
| `user 역할이나사용자 key 이름 권한` | 그 role 을 가진 모든 사용자, 또는 이름을 적은 사용자 한 명. 대부분 제품이 기본으로 제공하는(OOTB) role (`VPLMCreator`, `VPLMProjectLeader`)을 적음 |
| `revoke public key 이름 권한` | 권한을 **제거하는** 규칙. `owner`, `user` 앞에도 붙일 수 있음 |
| `login user ...` | 지금 로그인한 보안 컨텍스트의 role 만 봄 |

`key` 는 같은 role 에 규칙을 여러 개 둘 때 구별하는 이름입니다. 나중에 규칙을 고치거나 지울 때도 이 이름으로 가리킵니다.

### 권한 목록

쉼표로 이어 씁니다. 자주 쓰는 것만 추렸습니다.

| 권한 | 할 수 있는 것 |
| --- | --- |
| `read`, `show` | 속성 읽기, 목록 / 검색에 보이기. 보통 `checkout,show,read` 를 함께 줌 |
| `modify` | 속성 수정 |
| `checkin`, `checkout`, `lock`, `unlock` | 파일 체크인 / 체크아웃 / 잠금 / 잠금 해제 |
| `create`, `delete` | 생성, 삭제 |
| `revise` | 개정 (새 리비전 만들기) |
| `promote`, `demote` | 다음 state 로 승급 / 이전 state 로 강등 |
| `fromconnect`, `toconnect` | 이 객체를 from / to 로 연결 만들기 |
| `fromdisconnect`, `todisconnect` | 이 객체가 from / to 인 연결 해제 |
| `changeowner`, `changepolicy`, `changetype` | 소유자 / policy / type 변경 |
| `grant`, `revoke` | 다른 사람에게 권한 위임 / 회수 |
| `addinterface`, `removeinterface` | [interface](/schema/api/admin-schema#interface)(나중에 덧붙이는 속성 묶음) 붙이기 / 떼기 |
| `all`, `none` | 전부 / 없음 |

권한 앞에 `not` 을 붙이면 그 권한만 뺍니다 (`all,notmodify`). 전체 목록은 [사양서의 권한](/schema/api/admin-policy#권한) 에 있습니다.

::: tip 권한 묶음 이름
화면 코드(`AccessUtil`)는 권한을 묶음 이름으로 다룹니다. policy 를 짤 때 이 묶음을 기준으로 생각하면 편합니다.

| 묶음 | 권한 |
| --- | --- |
| Read | `checkout,show,read` |
| Read Write | Read + `checkin,modify,lock,unlock,revise` |
| Add | Read Write + `fromconnect,toconnect` |
| Remove | Read Write + `fromdisconnect,todisconnect,delete` |
| AddRemove | Add + Remove |
| WorkspaceLeadAccess | AddRemove + `promote,demote,grant,revoke` |
:::

### 조건

권한 목록 뒤에 붙여 "언제 이 규칙이 적용되는가" 를 좁힙니다.

| 조건 | 적용되는 경우 |
| --- | --- |
| `single organization` | 객체의 조직과 사용자 보안 컨텍스트의 조직이 같을 때로 보입니다 <Badge type="danger" text="검증 필요" /> |
| `single project` | 객체의 협업 공간(project)과 보안 컨텍스트의 협업 공간이 같을 때로 보입니다 <Badge type="danger" text="검증 필요" /> |
| `ancestor` / `descendant organization` | 객체의 조직과 내 조직이 상위 / 하위 관계일 때. 어느 쪽이 상위여야 하는지, 같은 조직도 되는지는 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `context owner` | 로그인한 사용자가 객체의 owner 일 때 |
| `filter "식"` | 식이 참일 때. 객체의 select 값을 쓸 수 있음 |

예약(`reserve`), 협업 공간의 공개 범위(`maturity`), `localfilter` 같은 나머지 조건은 [사양서의 권한](/schema/api/admin-policy#권한) 에 있습니다.

`filter` 에서 자주 쓰는 식입니다.

| 식 | 뜻 |
| --- | --- |
| `type == 'MyPart'` | policy 하나를 여러 type 이 쓸 때 type 별로 규칙을 나눔 |
| `owner != context.user` | 소유자가 아닐 때 |
| `context.user matchlist 'userA,userB' ','` | 로그인 사용자가 목록에 있을 때 |
| `program[MyAccessJPO -method isTeamLeader ${OBJECTID}] == 'true'` | JPO(서버에서 실행되는 자바 프로그램) 메서드를 호출해 결과로 판단 |

::: warning filter 안의 JPO 호출
`program[...]` 조건은 권한을 검사할 때마다 JPO 를 호출합니다. 목록 화면에서는 객체마다 호출되므로 메서드는 가볍게 만듭니다. `${OBJECTID}` 는 검사 대상 객체의 id 로 바뀝니다.
:::

### 기본 규칙 `public all` 바꾸기

state 에 `public all` 을 두면 **모든 사용자가 모든 권한** 을 가집니다. 처음 만들어 시험할 때는 편하지만, 실제로 쓸 policy 는 먼저 기본 규칙을 비우고 필요한 user 규칙을 더합니다.

```text
mod policy 'MyPartPolicy' add allstate public 'none' owner 'none';
mod policy 'MyPartPolicy' state 'In Work' public 'none' owner 'none';
mod policy 'MyPartPolicy' state 'Release' public 'none' owner 'none';
```

owner / public 기본 규칙은 지울 수 없고 `none` 으로 비활성화합니다.

### allstate

`allstate` 는 모든 state 에 **더해지는** 공통 규칙입니다. 관리자 전체 권한, 어느 state 에서나 읽기 같은 규칙을 둡니다.

```text
mod policy 'MyPartPolicy' allstate
    add rule 'XXAdminFullAccessRule' all
    add user VPLMCreator key MyPartAllStateRead01
        checkout,show,read single organization single project filter "(type == 'MyPart')"
;
```

규칙은 다음과 같이 평가합니다.

- allstate 규칙은 state 규칙을 대체하지 않고 합쳐집니다.
- revoke 규칙을 권한을 주는 규칙보다 먼저 평가합니다. 두 규칙이 모두 맞으면 revoke 가 우선합니다.
- allstate 에서 owner 를 적지 않으면 기본값 `all` 입니다.

### revoke

OOTB policy 에 "특정 조건이면 볼 수 없다" 는 규칙을 더할 때 씁니다. OOTB state 의 규칙은 고치지 않고 allstate 에 revoke 를 하나 넣습니다.

```text
copy policy 'Product' 'Product_OOTB';
mod policy 'Product'
    allstate
        add revoke public key MyRevokeRead checkout,read,show single organization single project
            filter "type != 'MyProduct' && owner != context.user"
;
```

`revoke` 로 뺀 권한을 객체의 [공유(ownership)](/schema/api/access#공유)로 다시 줄 수 있는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

## rule

rule 은 권한 규칙을 모아 이름을 붙인 관리 객체입니다. 여러 policy 에서 똑같은 권한 규칙을 쓰려면 rule 로 만들고 policy 에서 참조합니다.

```text
add rule 'XXAdminFullAccessRule'
    description 'Admin full access'
    public none
    owner none
    user "VPLMProjectLeader" key "XXAdminUserList" "all" filter "(context.user matchlist 'adminA,adminB' ',')"
property "application"    value "Framework"
property "installer"      value "XX"
property "original name"  value "XXAdminFullAccessRule"
property "version"        value "R2025x"
;
add property "rule_XXAdminFullAccessRule" on program 'eServiceSchemaVariableMapping.tcl' to rule "XXAdminFullAccessRule";

mod policy 'MyPartPolicy' allstate add rule 'XXAdminFullAccessRule' all;
```

`all` 은 rule 의 규칙을 전부 가져온다는 뜻입니다. 일부만 가져오는 `ruleuser ... rulekey ...` 문법도 있습니다.

::: tip 사용자 ID 를 식에 쓰지 않기
`matchlist` 나 `context.user == '...'` 로 사용자 ID 를 식에 직접 쓰면, 사람이 바뀔 때마다 그 ID 가 적힌 policy, rule, command 를 모두 찾아 고쳐야 합니다. 꼭 필요하면 rule 한 곳에 모으고, 가능하면 role 로 판단합니다.
:::

## 권한 규칙 수정

규칙을 지울 때는 `add` 대신 `remove` 를 쓰고, 권한 자리에 `all` 을 적습니다. 규칙을 바꿀 때는 기존 규칙을 지우고 새 규칙을 추가합니다.

```text
mod policy 'MyPartPolicy' state 'In Work'
    remove user VPLMCreator key MyPartCreatorInWorkOwner01 all;
```

| 바꾸려는 것 | 명령 |
| --- | --- |
| state 추가 | `mod policy P add state 'S' before 'Release' ...` |
| state 삭제 | `mod policy P remove state 'S'` |
| allstate 전체 삭제 | `mod policy P remove allstate` |
| 기본 규칙 | `mod policy P state 'S' public 'none' owner 'all'` |
| type 추가 | `mod policy P add type 'MyNewType'` |

## trigger

trigger 는 승급, 승인 같은 이벤트가 일어날 때 실행할 프로그램을 정하는 절입니다. policy 에서는 state 마다 붙입니다. 실행할 프로그램은 보통 공용 JPO `emxTriggerManager` 로 적고, `input` 에는 trigger 설정 객체(`eService Trigger Program Parameters`)의 이름을 적습니다. 여러 개는 공백으로 구분합니다.

```text
mod policy 'MyPartPolicy' state 'In Work'
    add trigger Promote Check "emxTriggerManager" input "MyPolicyInWorkPromoteCheck";
mod policy 'MyPartPolicy' state 'In Work'
    add trigger Promote Action "emxTriggerManager" input "MyPolicyInWorkPromoteAction MyNotifyAction";
```

| 종류 | 실행 시점 |
| --- | --- |
| `Check` | 이벤트 전. 실패하면 이벤트를 막음 |
| `Action` | 이벤트 후 |
| `Override` | `Check` 다음, 기본 동작 앞. 0 이 아닌 값으로 끝나면 기본 동작을 건너뜀 (예: type 의 `Delete override`). [trigger](/schema/api/admin-policy#trigger) |

이벤트는 `promote`, `demote`, `approve`, `reject` 등이 있습니다. type 에도 같은 방식으로 `Create`, `Delete`, `ModifyAttribute` 등의 trigger 를 붙입니다 (`mod type ... add trigger ...`).

`input` 에 적는 것은 아래처럼 만든 업무 객체(business object)의 이름입니다. 이 객체가 실제로 실행할 JPO 와 메서드를 정합니다.

```text
add bus 'eService Trigger Program Parameters' 'MyPolicyInWorkPromoteCheck' 'checkRequired'
    policy 'eService Trigger Program Policy'
    vault  'eService Administration'
    'eService Program Name'       'MyPartTrigger'
    'eService Method Name'        'checkRequired'
    'eService Program Argument 1' '${OBJECTID}'
    'eService Sequence Number'    '0'
    'eService Error Type'         'Error'
;
```

| 값 | 설명 |
| --- | --- |
| name | `input` 에 적는 이름. 예: `MyPolicyInWorkPromoteCheck` |
| revision | 정해진 규칙 없음. 실행할 메서드 이름을 적으면 알아보기 쉬움 |
| `eService Program Name` / `eService Method Name` | JPO 클래스와 메서드 |
| state | `Active` 여야 실행됨. 만든 뒤 `promote bus` 로 활성화하고, 비활성화할 때는 `demote bus` 를 씀 |

위젯에서 state 를 바꾸는 방법은 [성숙도 변경, 개정](/rest-api/lifecycle) 에 있습니다.

## 확인하기

```text
print policy 'MyPartPolicy';
print policy 'MyPartPolicy' select state dump |;
print policy 'MyPartPolicy' select state[In Work].name dump;
print bus 'MyPart' 'MP-0000001' '1' select current current.access dump |;
```

- `print policy` 만 실행하면 모든 state 와 권한 규칙이 나옵니다. 반영 후 이 결과로 확인합니다.
- `current.access` 는 **지금 로그인한 사용자** 가 그 객체에 가진 권한 목록입니다. 권한 문제를 볼 때 해당 사용자로 로그인해서 확인합니다.

## 문법에는 있지만 잘 쓰지 않는 절

| 절 | 내용 |
| --- | --- |
| `signature` | 다음 state 로 승급하기 전에 받아야 하는 서명. 승인(approve), 거부(reject), 건너뛰기(ignore)할 사람을 정함 |
| `notify`, `route` | 이 state 가 되면 정해 둔 사용자에게 메시지 보내기, 소유자를 정해 둔 사용자로 바꾸기 |
| `block`, `unblock` | state 를 숨기기, 다시 보이기. 숨긴 state 는 지워지지 않지만 검색, 승급, 강등 대상에서 빠짐 |
| `action`, `check` (state 절) | 예전 방식. trigger 로 대체 |
| `minorsequence`, `majorsequence` | 리비전을 마이너와 메이저 두 단계로 나눌 때 각각의 이름 규칙 |
| `published` (state 절) | state 를 공개된 상태로 표시하는 설정. 무엇이 달라지는지는 확인하지 못함 <Badge type="danger" text="검증 필요" />. OOTB policy 는 보통 `published false` 임 |
| `enforcereserveaccess` | 예약(reserve)한 사용자만 고칠 수 있게 하는 state 설정으로 보임 <Badge type="danger" text="검증 필요" /> |

결재는 보통 서명(`signature`) 대신 결재선(`Route`, 화면에는 "결재 라인")으로 처리합니다 ([결재](/data-model/route)).
