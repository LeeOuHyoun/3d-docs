# 정책 (policy, state, 권한, signature) <Badge type="info" text="원본 분석" />

정책은 객체가 거치는 상태, 리비전 이름, 상태마다 누가 무엇을 할 수 있는지를 정합니다. 이 쪽은 정책을 만들고, 고치고, 읽는 문장의 절을 모두 적습니다. 정책이 무엇이고 어떻게 짜는지는 [Policy](/schema/policy) 에 있습니다.

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| 상태 이름 보기 | <code>print policy 'MyPartPolicy' select state dump &#124;;</code> |
| 정의 전체 보기 | `print policy 'MyPartPolicy' nothistory;` |
| 타입 더하기 | `modify policy 'MyPartPolicy' add type 'MyDoc';` |
| 상태 끼워 넣기 | `modify policy 'MyPartPolicy' add state 'Review' before 'Release';` |
| 역할에 권한 주기 | `modify policy 'MyPartPolicy' state 'In Work' add user VPLMCreator key MyWork read,show,modify;` |
| 권한 빼기 | `modify policy 'MyPartPolicy' state 'In Work' remove user VPLMCreator key MyWork all;` |
| 승인 서명 넣기 | `modify policy 'MyPartPolicy' state 'In Approval' add signature 'MySignature' approve VPLMProjectLeader;` |
| 트리거 걸기 | `modify policy 'MyPartPolicy' state 'Release' add trigger promote action emxTriggerManager input 'MyReleaseAction';` |
| 이 타입에 쓸 수 있는 정책 | `print type 'MyPart' select policy dump;` |

찾기, 복사, 지우기는 다른 관리 객체와 같습니다 ([관리 객체 공통](/schema/api/admin)). 표기는 [표기 약속](/schema/api/syntax#표기-약속) 을 따릅니다.

## policy

**문법**

```text
add policy 이름
    [description '글']
    [type {타입,... | all}]
    [format {포맷,... | all}] [defaultformat 포맷] [store 스토어]
    [minorsequence '규칙'] [majorsequence '규칙'] [delimiter '글자']
    [enforce | notenforce]
    [allstate 권한절 ...]
    [state 이름 상태절 ...] ...
    [excludesecurityindex | notexcludesecurityindex]
    [hidden | nothidden] [property 이름 [value '값']];
```

**절**

| 절 | 뜻 |
| --- | --- |
| `type` | 이 정책을 쓸 수 있는 타입. 하위 타입도 됨 |
| `format`, `defaultformat` | 체크인할 수 있는 [포맷](#format) 과 기본 포맷 |
| `store` | 파일을 둘 [스토어](/schema/api/server#vault-store-site) |
| `minorsequence` | 리비전 이름 규칙. `'1,2,3,...'`, `'A,B,C,...'`. `sequence` 로도 씀 |
| `majorsequence` | 리비전을 두 단계로 나눌 때 앞 단계의 규칙 |
| `delimiter` | 두 단계를 잇는 글자. 예: `A.1` 의 `.` |
| `enforce` | 파일을 잠근 사람만 체크인하게 함 <Badge type="danger" text="검증 필요" /> |
| `allstate` | 모든 상태에 더해지는 권한. [권한](#권한) |
| `state` | 상태 하나. **적은 순서가 승격 순서**. [state](#state) |
| `excludesecurityindex` | 이 정책의 객체를 권한 색인에서 뺌 <Badge type="danger" text="검증 필요" /> |

DesignSync 연동에 쓰는 `mibpolicy` 같은 절도 있으나 직접 만드는 정책에서는 쓰지 않습니다.

**예**

```text
add policy 'MyPartPolicy'
    description 'My Part lifecycle'
    type 'MyPart'
    format 'generic' defaultformat 'generic'
    minorsequence '1,2,3,...'
    allstate public none owner none
        user VPLMAdmin key MyAdmin all
    state 'In Work'
        minorrevision false promote false checkouthistory false
        public none owner read,show,modify,checkin,checkout,delete,promote,fromconnect,toconnect,fromdisconnect,todisconnect
    state 'In Approval'
        promote true
        public none owner read,show,demote
        signature 'MySignature' approve VPLMProjectLeader reject VPLMProjectLeader
    state 'Release'
        minorrevision true
        public read,show,checkout owner read,show,checkout,revise
    state 'Obsolete'
        public read,show owner read,show
    property state_InWork value 'In Work'
    property state_InApproval value 'In Approval'
    property state_Release value 'Release'
    property state_Obsolete value 'Obsolete';
add property policy_MyPartPolicy on program eServiceSchemaVariableMapping.tcl to policy 'MyPartPolicy';
```

**고칠 때**

```text
modify policy 이름
    [name 새이름] [description '글'] [store 스토어]
    [{add | remove} type {타입,... | all}]
    [{add | remove} format {포맷,... | all}] [defaultformat 포맷]
    [minorsequence '규칙' | remove minorsequence] [majorsequence '규칙' | remove majorsequence]
    [add allstate 권한절 | allstate 고칠권한절 | remove allstate]
    [add state 이름 [before 상태] 상태절 | state 이름 고칠상태절 | remove state 이름]
    [property 이름 value '값' | add property ... | remove property ...];
```

```text
modify policy 'MyPartPolicy' add type 'MyDoc' add format 'generic';
modify policy 'MyPartPolicy' add state 'Review' before 'Release' public read,show owner read,show,promote;
modify policy 'MyPartPolicy' state 'Review' name 'In Review';
modify policy 'MyPartPolicy' remove state 'In Review';
copy policy 'MyPartPolicy' 'MyPartPolicy2' description 'Copy of MyPartPolicy';
list policy * where "type == 'MyPart'" select name state dump |;
```

**실수**

- **객체가 머문 상태를 지우면 안 됩니다.** 먼저 개수를 셉니다: `eval expr 'count TRUE' on temp query bus * * * where "policy == 'MyPartPolicy' && current == 'Review'";`
- **상태 이름을 바꾸면 `state_...` property 의 값도 바꿉니다.** `modify policy 'MyPartPolicy' property state_Review value 'In Review';` 화면 번역 키와 코드에 적은 이름도 함께 고칩니다.
- 상태를 끼워 넣어도 이미 있는 객체의 지금 상태는 그대로입니다. <Badge type="danger" text="검증 필요" />
- OOTB 정책은 고치기 전에 `export` 로 받아 두고, 상태를 더하거나 지우지 않습니다.

## state

상태 하나의 성질, 권한, 서명, 트리거를 적습니다. `add policy`, `add state`, `state 이름` 뒤에 오는 절이 같습니다.

**문법**

```text
state 이름
    [minorrevision {true | false}] [majorrevision {true | false}] [version {true | false}]
    [promote {true | false}] [checkouthistory {true | false}] [published {true | false}]
    [enforcereserveaccess | notenforcereserveaccess]
    [splitchangetypeinterfaceaccess | notsplitchangetypeinterfaceaccess]
    [권한절 ...]
    [rule 규칙 ...]
    [signature 이름 서명절 ...]
    [trigger 이벤트 {check | override | action} 프로그램 [input '값']]
    [notify {사용자,... | signer} message '글'] [route 사용자 message '글']
    [action 프로그램] [check 프로그램]
    [block 상태] [unblock 상태]
    [stateproperty 이름 [value '값' | to 종류 이름]] [icon 파일]
```

**절**

| 절 | 뜻 |
| --- | --- |
| `minorrevision` | 이 상태에서 새 리비전을 만들 수 있는지. `revision` 으로도 씀 |
| `majorrevision` | 이 상태에서 앞 단계 리비전을 올릴 수 있는지 |
| `version` | 이 상태에서 파일 버전을 올릴 수 있는지 |
| `promote` | 서명과 조건이 다 차면 **스스로** 다음 상태로 넘어감. 손으로 하는 `promote` 를 막는 것이 아님 |
| `checkouthistory` | 파일을 내려받은 기록을 남김 |
| `published` | 공개된 상태라는 표시. OOTB 는 `false` 로 둠 |
| `enforcereserveaccess` | 예약한 사람만 고치게 함 <Badge type="danger" text="검증 필요" /> ([예약](/schema/api/access#예약)) |
| `splitchangetypeinterfaceaccess` | 타입 바꾸기와 인터페이스 붙이기 권한을 나눠 검사함 <Badge type="danger" text="검증 필요" /> |
| `notify` | 이 상태가 되면 메일을 보냄. `signer` 는 서명할 사람 |
| `route` | 이 상태가 되면 소유자를 그 사용자로 바꾸고 알림 <Badge type="danger" text="검증 필요" /> |
| `action`, `check` | 상태에 거는 옛 프로그램. 지금은 [트리거](#trigger) 를 씀 |
| `block`, `unblock` | 갈 수 있는 상태를 막고 엶 <Badge type="danger" text="검증 필요" /> |
| `stateproperty` | 상태에 붙이는 property |

값을 켜고 끄는 절은 이름만 적으면 `true` 입니다 (`version` = `version true`).

**고칠 때**

```text
modify policy 'MyPartPolicy' state 'In Work' promote false minorrevision false;
modify policy 'MyPartPolicy' state 'Release' minorrevision true checkouthistory true;
modify policy 'MyPartPolicy' state 'Release' add notify userA message 'Released';
modify policy 'MyPartPolicy' state 'Release' remove notify userA;
```

권한, 규칙, 서명, 트리거, `notify`, `route` 는 `add`, `remove` 를 붙이고 나머지는 그대로 다시 적습니다.

**조회**

| 항목 | 값 |
| --- | --- |
| `state` | 상태 이름. 순서대로 |
| `state[Release].minorrevisionable` `.majorrevisionable` `.versionable` | 리비전, 버전을 만들 수 있는지 |
| `state[Release].autopromote` | 스스로 넘어가는지 |
| `state[Release].checkouthistory` | 내려받은 기록을 남기는지 |
| `state[Release].access` | 권한 줄 모두 |
| `state[Release].signature` | 서명 이름 |
| `state[Release].trigger` | 트리거 |

```text
print policy 'MyPartPolicy' select state[Release].minorrevisionable state[Release].autopromote dump |;
TRUE|FALSE
print policy 'MyPartPolicy' select state.minorrevisionable dump |;
FALSE|FALSE|TRUE|FALSE
```

객체의 지금 상태를 옮기는 문장(`promote`, `demote`)은 [상태](/schema/api/lifecycle#promote-bus) 에 있습니다.

## 권한

누구에게 어떤 일을 허락하는지 적는 절입니다. `allstate` 와 `state` 안, [rule](#rule) 안에서 똑같이 씁니다.

**문법**

```text
[add | remove] [revoke] [login] 대상 [key 열쇠] 권한,... [조건 ...]

대상:
    public
    owner
    user 이름
```

| 부분 | 뜻 |
| --- | --- |
| `public` | 모든 사용자 |
| `owner` | 객체 소유자 |
| `user 이름` | 사람, 역할, 그룹. 역할은 하위 역할도 포함 |
| `key` | 같은 대상에 줄을 여러 개 둘 때 구별하는 이름. 정책 안에서 겹치지 않게 지음 |
| `revoke` | 주는 것이 아니라 **빼앗는** 줄. 주는 줄보다 먼저 봄 |
| `login` | 지금 로그인한 역할로만 판단. 가진 역할 전부를 보지 않음 |

**권한 이름**

| 갈래 | 이름 |
| --- | --- |
| 묶음 | `all` `none` |
| 보기 | `read` `show` `viewform` `execute` |
| 고치기 | `modify` `modifyform` `create` `delete` `addinterface` `removeinterface` |
| 파일 | `checkin` `checkout` `lock` `unlock` |
| 연결 | `fromconnect` `toconnect` `fromdisconnect` `todisconnect` `freeze` `thaw` |
| 상태 | `promote` `demote` `approve` `reject` `ignore` `override` `enable` `disable` `schedule` |
| 바꾸기 | `changename` `changeowner` `changepolicy` `changetype` `changevault` `changesov` |
| 리비전 | `revise` `majorrevise` |
| 예약 | `reserve` `unreserve` `contentreserve` `contentunreserve` |
| 나눠 주기 | `grant` `revoke` |
| 갈래(branch) | `branchinit` `branchfrom` `branchmerge` `branchmodify` `branchdelete` `branchrestore` `branchchangename` `branchactivate` `branchdeactivate` |

이름 앞에 `not` 을 붙이면 그것만 뺍니다: `all,notdelete`. 객체를 목록에 보이려면 `show`, 값을 읽으려면 `read` 가 필요하므로 보통 `read,show` 를 함께 줍니다. 화면에서 쓰는 묶음은 [권한 목록](/schema/policy#권한-목록) 에 있습니다.

**조건**

권한 뒤에 적으면 조건이 모두 맞을 때만 그 줄이 살아납니다.

| 조건 | 맞는 때 |
| --- | --- |
| <code>{any &#124; single &#124; ancestor &#124; descendant} organization</code> | 객체의 조직이 내 조직과 같음(`single`), 위(`ancestor`), 아래(`descendant`) |
| <code>{any &#124; single &#124; ancestor &#124; descendant} project</code> | 객체의 협업공간을 같은 방식으로 봄 |
| <code>{any &#124; context} owner</code> | `context` 는 내가 소유자일 때 |
| <code>{any &#124; no &#124; context &#124; inclusive} reserve</code> | `no` 는 예약이 없을 때, `context` 는 내가 예약했을 때, `inclusive` 는 둘 가운데 하나 |
| <code>{any &#124; no &#124; context &#124; inclusive} contentreserve</code> | 내용 예약을 같은 방식으로 봄 |
| <code>{any &#124; no &#124; public &#124; protected &#124; private &#124; notprivate &#124; ppp} maturity</code> | 협업공간의 공개 정도 |
| `filter "식"` | [where 식](/schema/api/where) 이 참일 때 |
| `localfilter "식"` | 연결을 따라가지 않는 식. 검색 색인에서도 판단할 수 있음 <Badge type="danger" text="검증 필요" /> |
| `branch 상태` | 갈래가 있는 정책에서 그 갈래일 때 |

`any` 는 "가리지 않음" 이고 적지 않은 것과 같습니다. `single`, `reserve`, `maturity` 의 자세한 판단 기준은 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

**예**

```text
modify policy 'MyPartPolicy' state 'In Work' public none owner none;

modify policy 'MyPartPolicy' state 'In Work'
    add user VPLMCreator key MyWorkEdit
        read,show,modify,checkin,checkout,promote
        single organization single project context owner;

modify policy 'MyPartPolicy' state 'Release'
    add user VPLMViewer key MyReleaseRead read,show,checkout single project
        filter "attribute[MyColor] == 'RED'";

modify policy 'MyPartPolicy' allstate
    add revoke public key MyHidePrivate read,show,checkout
        filter "attribute[MyColor] == 'BLUE' && owner != context.user";
```

지울 때는 `add` 를 `remove` 로 바꿉니다. 권한 자리에 `all` 을 적으면 그 줄이 통째로 없어집니다.

```text
modify policy 'MyPartPolicy' state 'In Work' remove user VPLMCreator key MyWorkEdit all;
modify policy 'MyPartPolicy' allstate remove revoke public key MyHidePrivate all;
```

**판단 순서**

1. `revoke` 줄을 먼저 봅니다. 맞는 줄이 있으면 그 권한은 없습니다.
2. `allstate` 와 지금 상태의 줄을 **합쳐서** 봅니다. 한 줄이라도 맞으면 허락합니다.
3. 정책에서 빠져도 객체에 직접 [공유](/schema/api/access#공유)하거나 [위임](/schema/api/access#위임)한 권한으로 열릴 수 있습니다.

**조회**

| 항목 | 값 |
| --- | --- |
| `state[In Work].access` | 그 상태의 권한 줄 |
| `state[In Work].publicaccess` / `.owneraccess` | `public`, `owner` 의 권한 |
| `state[In Work].user[VPLMCreator].access` | 그 역할의 권한. 뒤를 `.key`, `.login` 으로 바꿔 읽음 |
| `state[In Work].filter` | 필터 식 |
| `allstate.access` `.publicaccess` `.owneraccess` `.filter` | 모든 상태에 걸린 것 |

```text
print policy 'MyPartPolicy' select state[In Work].access;
policy MyPartPolicy
    state[In Work].access[VPLMCreator] = read,show,modify,checkin,checkout,promote
```

특정 객체에서 지금 내가 할 수 있는 일은 정책이 아니라 객체에 묻습니다: `print bus 1234.5678.9012.3456 select current.access dump;` ([내 권한 보기](/schema/api/access#내-권한-보기))

**실수**

- **`allstate` 를 만들고 `owner` 를 적지 않으면 소유자가 모든 권한을 가집니다.** `allstate public none owner none` 을 먼저 적습니다.
- `public`, `owner` 줄은 지울 수 없습니다. `none` 으로 비웁니다.
- `filter` 안에서 연결의 속성 값을 조건으로 거는 `from[EBOM|attribute[Quantity] == '1']` 꼴은 `#1500175` 오류가 납니다. `print bus`, `temp query` 에서는 되는 식이므로 헷갈리기 쉽습니다. 복잡한 조건은 `program[...]` 으로 JPO 에 맡기되, 권한을 볼 때마다 불리므로 가볍게 만듭니다.
- `filter` 는 줄마다 따로입니다. 같은 역할의 줄이 둘이면 넓은 쪽이 이깁니다.
- 사람 이름을 정책에 직접 적지 않습니다. 역할이나 [rule](#rule) 로 모읍니다.

## signature

상태를 넘어가기 전에 받아야 하는 승인입니다. 서명 하나마다 승인할 사람, 거절할 사람, 건너뛰게 할 사람을 정합니다.

**문법**

```text
signature 이름
    [approve 사용자,...] [reject 사용자,...] [ignore 사용자,...]
    [branch 상태] [filter "식"]
```

| 절 | 뜻 |
| --- | --- |
| `approve` | 승인할 수 있는 사람이나 역할 |
| `reject` | 거절할 수 있는 사람이나 역할 |
| `ignore` | 이 서명 없이 넘어가게 할 수 있는 사람이나 역할 |
| `branch` | 승인되면 갈 상태. 다음 상태가 둘 이상일 때 |
| `filter` | 누가 눌렀는지와 상관없이 식이 참이면 승인된 것으로 봄 <Badge type="danger" text="검증 필요" /> |

**예**

```text
modify policy 'MyPartPolicy' state 'In Approval'
    add signature 'MySignature' approve VPLMProjectLeader reject VPLMProjectLeader;
modify policy 'MyPartPolicy' state 'In Approval' signature 'MySignature' add approve userA,userB;
modify policy 'MyPartPolicy' state 'In Approval' signature 'MySignature' remove ignore VPLMProjectLeader;
modify policy 'MyPartPolicy' state 'In Approval' signature 'MySignature' add branch 'Release';
modify policy 'MyPartPolicy' state 'In Approval' signature 'MySignature' name 'MyApproval';
modify policy 'MyPartPolicy' state 'In Approval' remove signature 'MyApproval';
```

**조회**

```text
print policy 'MyPartPolicy' select state[In Approval].signature dump |;
MySignature
print policy 'MyPartPolicy' select state[In Approval].signature[MySignature].hasapprove dump;
TRUE
```

`hasapprove`, `hasreject`, `hasignore` 는 **지금 로그인한 사람** 이 그 일을 할 수 있는지입니다. 갈 상태는 `signature[MySignature].branch` 로 봅니다.

**실수**

- 승인 단추를 누르는 권한도 따로 필요합니다. 그 상태의 권한 줄에 `approve`, `reject` 를 함께 줍니다. <Badge type="danger" text="검증 필요" />
- 서명이 있는 상태에서 `promote` 가 안 되면 서명이 남았는지 먼저 봅니다 ([올라가지 않을 때](/schema/api/lifecycle#올라가지-않을-때)).
- `promote true` 인 상태는 마지막 승인과 함께 바로 넘어갑니다.
- 화면의 결재(Route)는 서명과 다른 기능입니다.

승인하고 거절하는 문장은 [approve bus](/schema/api/lifecycle#approve-bus) 에 있습니다.

## trigger

상태에서 일이 일어날 때 부를 프로그램을 겁니다.

**문법**

```text
modify policy 정책 state 상태 add trigger 이벤트 {check | override | action} 프로그램 [input '값'];
modify policy 정책 state 상태 remove trigger 이벤트 {check | override | action};
```

| 이벤트 | 언제 |
| --- | --- |
| `promote` / `demote` | 이 상태에서 다음 / 이전으로 갈 때 |
| `approve` / `reject` / `ignore` / `unsign` | 서명을 승인, 거절, 건너뛰기, 취소할 때 |
| `override` | 조건을 무시하고 넘길 때 |
| `enable` / `disable` | 상태를 쓰게, 못 쓰게 할 때 |
| `schedule` | 일정을 정할 때 |

| 종류 | 하는 일 |
| --- | --- |
| `check` | 맨 먼저 불림. 0 이 아닌 값으로 끝나면 일이 일어나지 않고 오류가 남 |
| `override` | `check` 다음, 원래 동작 앞에 불림. 0 이 아닌 값이면 원래 동작을 건너뛰고, 0 이면 원래 동작도 함 |
| `action` | 일이 끝난 뒤 불림 |

**예**

```text
modify policy 'MyPartPolicy' state 'In Work'
    add trigger promote check emxTriggerManager input 'MyInWorkPromoteCheck';
modify policy 'MyPartPolicy' state 'In Approval'
    add trigger promote action emxTriggerManager input 'MyReleaseAction MyNotifyAction';
modify policy 'MyPartPolicy' state 'In Work' remove trigger promote check;
print policy 'MyPartPolicy' select state[In Approval].trigger dump |;
```

```text
PromoteAction:emxTriggerManager(MyReleaseAction MyNotifyAction)
```

`input` 에는 `eService Trigger Program Parameters` 객체의 이름을 공백으로 이어 적습니다. 그 객체를 만드는 법은 [Policy 의 trigger](/schema/policy#trigger) 에 있습니다.

**실수**

- **`Release` 가 될 때 하는 일은 `Release` 가 아니라 앞 상태에 겁니다.** `promote` 는 떠나는 상태의 이벤트입니다.
- **OOTB 정책에 이미 트리거가 있으면 `add` 로 덧붙지 않을 수 있습니다.** <Badge type="danger" text="검증 필요" /> 먼저 `select state[...].trigger` 로 읽습니다. `emxTriggerManager` 가 이미 걸려 있으면 정책은 고치지 않고, `input` 에 적힌 이름과 **같은 이름, 다른 리비전** 의 `eService Trigger Program Parameters` 객체를 하나 더 만듭니다. 부르는 순서는 그 객체의 순번으로 정합니다.
- 잠깐 끄고 돌리려면 [트리거, 히스토리 끄기](/schema/api/session#트리거-히스토리-끄기) 를 봅니다.

## rule

권한 줄을 모아 이름을 붙인 것입니다. 여러 정책, 속성, 관계, 프로그램에서 같이 씁니다. 한 곳을 고치면 쓰는 곳 모두에 적용됩니다.

**문법**

```text
add rule 이름
    [description '글'] [권한절 ...]
    [enforcereserveaccess | notenforcereserveaccess]
    [splitchangetypeinterfaceaccess | notsplitchangetypeinterfaceaccess]
    [hidden | nothidden] [property 이름 [value '값']];
modify rule 이름 [name 새이름] [description '글'] [{add | remove} 권한절] ...;
```

권한절은 [권한](#권한) 과 같습니다. 다만 `contentreserve` 와 `branch` 조건은 쓸 수 없습니다.

정책에 붙이는 문장입니다.

```text
modify policy 정책 {allstate | state 상태} {add | remove} rule 규칙 [all | 골라쓰기 ...];

골라쓰기:
    ruleuser public {all | rulekey 열쇠} [statekey 열쇠]
    ruleuser owner rulekey 열쇠 [statekey 열쇠]
    ruleuser 이름 {all | rulekey 열쇠} [stateuser 이름] [statekey 열쇠]
```

| 부분 | 뜻 |
| --- | --- |
| `all` | 규칙의 줄을 모두 가져옴 |
| `ruleuser`, `rulekey` | 규칙에서 가져올 줄을 고름 |
| `stateuser`, `statekey` | 정책 쪽에서 쓸 대상과 열쇠를 바꿔 붙임 <Badge type="danger" text="검증 필요" /> |

**예**

```text
add rule 'MyAdminRule' description 'Admin access'
    public none owner none
    user VPLMAdmin key MyAdmin all;
modify rule 'MyAdminRule' add user VPLMProjectLeader key MyLeader read,show,changeowner;
modify policy 'MyPartPolicy' allstate add rule 'MyAdminRule' all;
modify policy 'MyPartPolicy' state 'Release' add rule 'MyAdminRule' ruleuser VPLMProjectLeader rulekey MyLeader;
modify policy 'MyPartPolicy' allstate remove rule 'MyAdminRule' all;
print rule 'MyAdminRule' select policy dump |;
print relationship 'EBOM' select rule dump;
list rule * select name user.user user.key dump |;
```

- `select policy` 는 이 규칙을 쓰는 정책입니다. 고치거나 지우기 전에 봅니다.
- `print policy` 에서는 규칙에서 온 줄 끝에 `rule MyAdminRule ruleuser VPLMAdmin rulekey "MyAdmin"` 이 붙습니다. 이 줄은 정책이 아니라 규칙에서 고칩니다.

## format

체크인하는 파일의 종류입니다. 정책의 `format` 에 적은 것만 체크인할 수 있습니다.

```text
add format 이름 [description '글'] [hidden | nothidden];
```

```text
add format 'MyFormat' description 'My files';
list format *;
print format 'generic';
modify policy 'MyPartPolicy' add format 'generic' defaultformat 'generic';
print policy 'MyPartPolicy' select format defaultformat dump |;
```

- 대부분 OOTB 의 `generic` 하나로 충분합니다. 확장자(`suffix`)나 여는 프로그램을 정하는 절도 있는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 파일을 올리고 내리는 문장은 [파일](/schema/api/file) 에 있습니다.

## print policy 읽기

`select` 없이 읽으면 정책 전체가 이런 꼴로 나옵니다.

```text
policy MyPartPolicy
  description My Part lifecycle
  type MyPart
  format generic
  defaultformat generic
  locking not enforced
  minor sequence 1,2,3,...
  state allstate
    public none
    owner none
    user VPLMAdmin key MyAdmin all  rule MyAdminRule ruleuser VPLMAdmin rulekey "MyAdmin"
  state In Work
    minorrevisionable false
    majorrevisionable false
    versionable true
    promote false
    checkout history false
    published false
    public none
    owner none
    login user VPLMCreator key MyWorkEdit read,show,modify single organization single project context owner filter (type == 'MyPart')
    trigger PromoteCheck:emxTriggerManager(MyInWorkPromoteCheck)
  nothidden
  property state_InWork value In Work
  created 12/1/2026 11:56:05 AM
  modified 12/23/2026 10:15:42 AM
```

| 줄 | 읽는 법 |
| --- | --- |
| `state allstate` | 상태가 아니라 모든 상태에 걸린 권한 |
| `promote true` | 조건이 차면 스스로 넘어감 |
| `user 이름 key 열쇠 권한 조건` | 이름에 공백이 있어도 따옴표가 없음. `key` 앞까지가 이름 |
| `filter 식` | 따옴표 없이 줄 끝까지(또는 `rule` 앞까지)가 식 |
| `trigger 이벤트종류:프로그램(입력)` | 쉼표로 여럿이 이어짐 |

이 글은 그대로 실행되지 않습니다. `add` 문장으로 바꾸는 규칙은 [정의를 글로 뽑기](/schema/api/admin#정의를-글로-뽑기) 에 있습니다.

## JPO 에서

```java
String states = MqlUtil.mqlCommand(context,
        "print policy $1 select $2 dump $3", "MyPartPolicy", "state", "|");
String release = PropertyUtil.getSchemaProperty(context, "policy", "MyPartPolicy", "state_Release");
```

값을 `$` 인자로 넘기는 규칙은 [JPO 에서 부르기](/schema/api/program#jpo-에서-부르기) 에 있습니다.
