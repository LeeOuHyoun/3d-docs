# 정책 (policy, state, 권한, signature) <Badge type="info" text="원본 분석" />

정책(policy)은 객체의 라이프사이클 규칙입니다. 객체가 거치는 상태와 순서, 리비전 이름, 상태마다 누가 무엇을 할 수 있는지를 정합니다. 이 페이지는 정책을 만들고, 고치고, 읽는 문장의 절을 모두 적습니다. 정책이 무엇이고 어떻게 짜는지는 [Policy](/schema/policy) 에 있습니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 상태 이름 보기 | <code>print policy 'MyPartPolicy' select state dump &#124;;</code> |
| 정의 전체 보기 | `print policy 'MyPartPolicy' nothistory;` |
| 타입 더하기 | `modify policy 'MyPartPolicy' add type 'MyDoc';` |
| 상태 끼워 넣기 | `modify policy 'MyPartPolicy' add state 'Review' before 'Release';` |
| 역할에 권한 더하기 | `modify policy 'MyPartPolicy' state 'In Work' add user VPLMCreator key MyWork read,show,modify;` |
| 권한 빼기 | `modify policy 'MyPartPolicy' state 'In Work' remove user VPLMCreator key MyWork all;` |
| 승인 서명 넣기 | `modify policy 'MyPartPolicy' state 'In Approval' add signature 'MySignature' approve VPLMProjectLeader;` |
| 트리거 걸기 | `modify policy 'MyPartPolicy' state 'In Approval' add trigger promote action emxTriggerManager input 'MyReleaseAction';` |
| 이 타입에 쓸 수 있는 정책 | `print type 'MyPart' select policy dump;` |

찾기, 복사, 지우기는 다른 관리 객체와 같습니다 ([관리 객체 공통](/schema/api/admin)). 표기는 [표기 약속](/schema/api/syntax#표기-약속) 을 따릅니다.

## policy

**문법**

```text
add policy 이름
    [description '설명']
    [type {타입,... | all}]
    [format {포맷,... | all}] [defaultformat 포맷] [store 스토어]
    [minorsequence '규칙'] [majorsequence '규칙'] [delimiter '구분자']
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
| `minorsequence` | 리비전 이름 규칙. 리비전을 두 단계로 나눌 때는 마이너 리비전의 규칙. `'1,2,3,...'`, `'A,B,C,...'`. `sequence` 로도 씀 |
| `majorsequence` | 리비전을 두 단계로 나눌 때 메이저 리비전의 이름 규칙 |
| `delimiter` | 메이저와 마이너 리비전을 잇는 문자. 예: `A.1` 의 `.` |
| `enforce` | 파일을 잠근 사람만 체크인하게 함 <Badge type="danger" text="검증 필요" /> |
| `allstate` | 모든 상태에 더해지는 권한. [권한](#권한) |
| `state` | 상태 하나. **적은 순서가 승급(promote) 순서**. [state](#state) |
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
        minorrevision false promote true
        public none owner read,show,demote
        user VPLMProjectLeader key MyApprover read,show,approve,reject
        signature 'MySignature' approve VPLMProjectLeader reject VPLMProjectLeader
    state 'Release'
        minorrevision true
        public read,show,checkout owner read,show,checkout,revise
    state 'Obsolete'
        minorrevision false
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
    [name 새이름] [description '설명'] [store 스토어]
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

**주의**

- **객체가 머물러 있는 상태는 지우지 않습니다.** 먼저 개수를 셉니다: `eval expr 'count TRUE' on temp query bus * * * where "policy == 'MyPartPolicy' && current == 'Review'";`
- **상태 이름을 바꾸면 `state_...` property 의 값도 바꿉니다.** `modify policy 'MyPartPolicy' property state_Review value 'In Review';` 화면 번역 키와 코드에 적은 이름도 함께 고칩니다.
- 상태를 끼워 넣은 뒤에는 이미 있는 객체의 상태를 따로 확인합니다. 지금 상태는 자동으로 바뀌지 않습니다. <Badge type="danger" text="검증 필요" />
- OOTB 정책은 고치기 전에 `export` 로 받아 두고, 상태를 더하거나 지우지 않습니다.

## state

상태(state)는 객체가 라이프사이클에서 거치는 한 단계입니다. 상태마다 할 수 있는 일, 권한, 서명, 트리거를 적습니다. `add policy`, `add state`, `state 이름` 뒤에 오는 절이 같습니다.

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
    [notify {사용자,... | signer} message '메시지'] [route 사용자 message '메시지']
    [action 프로그램] [check 프로그램]
    [block 상태] [unblock 상태]
    [stateproperty 이름 [value '값' | to 종류 이름]] [icon 파일]
```

**절**

| 절 | 뜻 |
| --- | --- |
| `minorrevision` | 이 상태에서 새 마이너 리비전을 만들 수 있는지. 적지 않으면 `true`. `revision` 으로도 씀 |
| `majorrevision` | 이 상태에서 새 메이저 리비전을 만들 수 있는지 |
| `version` | 이 상태에서 파일을 체크인해 새 버전을 만들 수 있는지. 적지 않으면 `true`. `false` 면 파일 체크인이 아예 막히는지는 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `promote` | 서명과 조건이 모두 채워지면 **자동으로** 다음 상태로 승급. 직접 하는 `promote` 를 막는 것이 아님 |
| `checkouthistory` | 파일을 체크아웃한 기록을 남김 |
| `published` | 이 상태를 공개된 상태로 표시함. 무엇이 달라지는지는 확인하지 못함 <Badge type="danger" text="검증 필요" />. OOTB policy 는 보통 `false` |
| `enforcereserveaccess` | 예약한 사람만 고치게 함 <Badge type="danger" text="검증 필요" /> ([예약](/schema/api/access#예약)) |
| `splitchangetypeinterfaceaccess` | 인터페이스를 붙이고 뗄 때 `addinterface`, `removeinterface` 권한을 검사함. 끄면 예전처럼 `changetype` 권한으로 검사함 |
| `notify` | 이 상태가 되면 적어 둔 사용자에게 메시지를 보냄 (255자까지). `signer` 는 서명할 사람 |
| `route` | 이 상태가 되면 소유자를 그 사용자로 바꾸고 메시지를 보냄 |
| `action`, `check` | 상태에 프로그램을 바로 지정하는 예전 방식. 지금은 [트리거](#trigger) 를 씀 |
| `block`, `unblock` | 상태를 숨기기, 다시 보이기. 숨긴 상태는 지워지지 않지만 검색, 승급, 강등 대상에서 빠짐. 그 상태에 있는 객체를 먼저 옮기고 씀 |
| `stateproperty` | 상태에 붙이는 이름과 값의 쌍. 값 대신 다른 관리 객체를 가리킬 수도 있음 |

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
| `state[Release].minorrevisionable` `.majorrevisionable` `.versionable` | 새 마이너 리비전, 새 메이저 리비전, 파일의 새 버전을 만들 수 있는지 |
| `state[Release].autopromote` | 자동으로 승급하는지 |
| `state[Release].checkouthistory` | 체크아웃한 기록을 남기는지 |
| `state[Release].access` | 권한 규칙 모두 |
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
[add | remove] [revoke] [login] 대상 [key 키이름] 권한,... [조건 ...]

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
| `key` | 같은 대상에 권한 규칙을 여러 개 둘 때 구별하는 이름. 정책 안에서 겹치지 않게 지음 |
| `revoke` | 권한을 주는 것이 아니라 **제거하는** 규칙. 주는 규칙보다 먼저 평가함 |
| `login` | 지금 로그인한 역할로만 판단. 가진 역할 전부를 보지 않음 |

**권한 이름**

| 분류 | 이름 |
| --- | --- |
| 전부, 없음 | `all` `none` |
| 보기 | `read` `show` `viewform` `execute` |
| 고치기 | `modify` `modifyform` `create` `delete` `addinterface` `removeinterface` |
| 파일 | `checkin` `checkout` `lock` `unlock` |
| 연결 | `fromconnect` `toconnect` `fromdisconnect` `todisconnect` `freeze` `thaw` |
| 상태 | `promote` `demote` `approve` `reject` `ignore` `override` `enable` `disable` `schedule` |
| 바꾸기 | `changename` `changeowner` `changepolicy` `changetype` `changevault` `changesov` |
| 리비전 | `revise` `majorrevise` |
| 예약 | `reserve` `unreserve` `contentreserve` `contentunreserve` |
| 위임, 위임 회수 | `grant` `revoke` |
| 브랜치(branch) | `branchinit` `branchfrom` `branchmerge` `branchmodify` `branchdelete` `branchrestore` `branchchangename` `branchactivate` `branchdeactivate` |

이름 앞에 `not` 을 붙이면 그것만 뺍니다: `all,notdelete`. 객체를 목록에 보이려면 `show`, 값을 읽으려면 `read` 가 필요하므로 보통 `read,show` 를 함께 줍니다. 화면에서 쓰는 묶음은 [권한 목록](/schema/policy#권한-목록) 에 있습니다.

**조건**

권한 뒤에 적습니다. 조건이 모두 맞을 때만 그 규칙이 적용됩니다.

| 조건 | 맞는 때 |
| --- | --- |
| <code>{any &#124; single &#124; ancestor &#124; descendant} organization</code> | 객체의 조직이 내 조직과 같을 때(`single`), 상위 / 하위 관계일 때(`ancestor` / `descendant`). 뒤의 둘은 어느 쪽이 상위여야 하는지, 같은 조직도 되는지 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| <code>{any &#124; single &#124; ancestor &#124; descendant} project</code> | 객체의 협업 공간을 같은 방식으로 봄 |
| <code>{any &#124; context} owner</code> | `context` 는 내가 소유자일 때 |
| <code>{any &#124; no &#124; context &#124; inclusive} reserve</code> | `no` 는 예약이 없을 때, `context` 는 내가 예약했을 때, `inclusive` 는 둘 가운데 하나 |
| <code>{any &#124; no &#124; context &#124; inclusive} contentreserve</code> | 객체의 내용(content)에 건 예약을 같은 방식으로 봄 |
| <code>{any &#124; no &#124; public &#124; protected &#124; private &#124; notprivate &#124; ppp} maturity</code> | 객체가 속한 협업 공간의 공개 범위. 객체의 상태를 말하는 성숙도(maturity)와는 다름 |
| `filter "식"` | [where 식](/schema/api/where) 이 참일 때 |
| `localfilter "식"` | 연결을 따라가지 않는 식. 검색 색인에서도 판단할 수 있음 <Badge type="danger" text="검증 필요" /> |


`any` 는 "따지지 않음" 이고 적지 않은 것과 같습니다. `single`, `maturity` 의 자세한 판단 기준은 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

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

지울 때는 `add` 를 `remove` 로 바꿉니다. 권한 자리에 `all` 을 적으면 그 규칙이 통째로 없어집니다.

```text
modify policy 'MyPartPolicy' state 'In Work' remove user VPLMCreator key MyWorkEdit all;
modify policy 'MyPartPolicy' allstate remove revoke public key MyHidePrivate all;
```

**판단 순서**

1. `revoke` 규칙을 먼저 봅니다. 맞는 규칙이 있으면 그 권한은 없습니다.
2. `allstate` 와 지금 상태의 규칙을 **합쳐서** 봅니다. 하나라도 맞으면 허락합니다.
3. 정책이 허락하지 않아도 객체에 직접 [공유](/schema/api/access#공유)하거나 [위임](/schema/api/access#위임)한 권한이 있으면 할 수 있습니다. 1번에서 뺀 권한도 이렇게 다시 줄 수 있는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

**조회**

| 항목 | 값 |
| --- | --- |
| `state[In Work].access` | 그 상태의 권한 규칙 |
| `state[In Work].publicaccess` / `.owneraccess` | `public`, `owner` 의 권한 |
| `state[In Work].user[VPLMCreator].access` | 그 역할의 권한. 뒤를 `.key`, `.login` 으로 바꿔 읽음 |
| `state[In Work].filter` | 필터 식 |
| `allstate.access` `.publicaccess` `.owneraccess` `.filter` | 모든 상태에 적용되는 것 |

```text
print policy 'MyPartPolicy' select state[In Work].access;
policy MyPartPolicy
    state[In Work].access[VPLMCreator] = read,show,modify,checkin,checkout,promote
```

특정 객체에서 지금 내가 할 수 있는 일은 정책이 아니라 객체에 묻습니다: `print bus 1234.5678.9012.3456 select current.access dump;` ([내 권한 보기](/schema/api/access#내-권한-보기))

**주의**

- **`allstate` 를 만들 때는 `allstate public none owner none` 을 먼저 적습니다.** `owner` 를 적지 않으면 소유자가 모든 권한을 가집니다.
- `public`, `owner` 규칙은 `none` 으로 비웁니다. 지울 수는 없습니다.
- `filter` 안에서는 연결의 속성 값을 조건으로 거는 `from[EBOM|attribute[Quantity] == '1']` 형식을 쓰지 않습니다. `#1500175` 오류가 납니다. `print bus`, `temp query` 에서는 되는 식이므로 헷갈리기 쉽습니다. 복잡한 조건은 `program[...]` 으로 JPO 에 맡기되, 권한을 볼 때마다 호출되므로 가볍게 만듭니다.
- 같은 역할에 권한 규칙을 여러 개 두면 `filter` 를 규칙마다 적습니다. `filter` 는 그 규칙에만 적용되고, 규칙이 둘이면 더 넓게 허락하는 쪽이 우선합니다.
- 사람 이름을 정책에 직접 적지 않습니다. 역할이나 [rule](#rule) 로 모읍니다.

## signature

서명(signature)은 다음 상태로 승급하기 전에 받아야 하는 승인입니다. 서명 하나마다 승인할 사람, 거부할 사람, 건너뛸 수 있는 사람을 정합니다.

**문법**

```text
signature 이름
    [approve 사용자,...] [reject 사용자,...] [ignore 사용자,...]
    [branch 상태] [filter "식"]
```

| 절 | 뜻 |
| --- | --- |
| `approve` | 승인할 수 있는 사람이나 역할 |
| `reject` | 거부할 수 있는 사람이나 역할 |
| `ignore` | 이 서명을 건너뛸 수 있는 사람이나 역할 |
| `branch` | 승인되면 갈 상태. 다음 상태가 둘 이상일 때 |
| `filter` | 누가 승인했는지와 상관없이 식이 참이면 승인된 것으로 봄 <Badge type="danger" text="검증 필요" /> |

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
print policy 'MyPartPolicy' select state[In Approval].signature[MySignature].approve dump;
VPLMProjectLeader
```

`approve`, `reject`, `ignore` 는 정책에 적힌 사람과 역할입니다. **지금 로그인한 사람** 이 할 수 있는지는 정책이 아니라 객체에서 `hasapprove`, `hasreject`, `hasignore` 로 봅니다 ([approve bus](/schema/api/lifecycle#approve-bus)). 갈 상태는 `signature[MySignature].branch` 로 봅니다.

**주의**

- 서명할 역할에는 그 상태의 권한 규칙에서 `approve`, `reject` 권한도 함께 줍니다. 서명 절에 이름을 적는 것과 별도로 필요합니다. <Badge type="danger" text="검증 필요" />
- 서명이 있는 상태에서 `promote` 가 안 되면 서명이 남았는지 먼저 봅니다 ([승급되지 않을 때](/schema/api/lifecycle#승급되지-않을-때)).
- `promote true` 인 상태에서는 마지막 승인 뒤에 `promote` 를 또 하지 않습니다. 마지막 승인과 함께 자동으로 승급합니다.
- 서명을 화면의 결재와 구별합니다. 화면의 결재는 결재선(`Route`)이고, 서명과 다른 기능입니다.

승인하고 거부하는 문장은 [approve bus](/schema/api/lifecycle#approve-bus) 에 있습니다.

## trigger

상태에서 승급이나 승인 같은 이벤트가 일어날 때 실행할 프로그램을 정합니다.

**문법**

```text
modify policy 정책 state 상태 add trigger 이벤트 {check | override | action} 프로그램 [input '값'];
modify policy 정책 state 상태 remove trigger 이벤트 {check | override | action};
```

| 이벤트 | 발생 시점 |
| --- | --- |
| `promote` / `demote` | 이 상태에서 다음 상태로 승급 / 이전 상태로 강등할 때 |
| `approve` / `reject` / `ignore` / `unsign` | 서명을 승인, 거부, 건너뛰기, 취소할 때 |
| `override` | 이 상태의 서명 조건을 건너뛸 때 |
| `enable` / `disable` | 객체 하나의 승급을 다시 허용할 때 / 막을 때 ([enable bus](/schema/api/lifecycle#enable-bus)) |
| `schedule` | 상태의 예정일을 넣을 때 |

| 종류 | 하는 일 |
| --- | --- |
| `check` | 맨 먼저 호출됨. 0 이 아닌 값으로 끝나면 이벤트를 막고 오류를 냄 |
| `override` | `check` 다음, 원래 동작 앞에 호출됨. 0 이 아닌 값이면 원래 동작을 건너뛰고, 0 이면 원래 동작도 함 |
| `action` | 이벤트가 끝난 뒤 호출됨 |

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

**주의**

- **`Release` 가 될 때 실행할 트리거는 `Release` 가 아니라 앞 상태에 답니다.** `promote` 는 떠나는 상태의 이벤트입니다.
- **OOTB 정책에는 이미 트리거가 있는지 먼저 봅니다.** `select state[...].trigger` 로 읽습니다. 이미 있으면 `add` 로 덧붙지 않을 수 있습니다. <Badge type="danger" text="검증 필요" /> `emxTriggerManager` 가 이미 등록되어 있으면 정책은 고치지 않고, `input` 에 적힌 이름과 **같은 이름, 다른 리비전** 의 `eService Trigger Program Parameters` 객체를 하나 더 만듭니다. 호출하는 순서는 그 객체의 순번으로 정합니다.
- 트리거를 잠깐 끄고 작업하려면 [트리거, 이력 끄기](/schema/api/session#트리거-이력-끄기) 를 봅니다.

## rule

권한 규칙을 모아 이름을 붙인 관리 객체입니다. 여러 정책, 속성, 관계, 프로그램에서 같이 씁니다. 한 곳을 고치면 쓰는 곳 모두에 적용됩니다.

**문법**

```text
add rule 이름
    [description '설명'] [권한절 ...]
    [enforcereserveaccess | notenforcereserveaccess]
    [splitchangetypeinterfaceaccess | notsplitchangetypeinterfaceaccess]
    [hidden | nothidden] [property 이름 [value '값']];
modify rule 이름 [name 새이름] [description '설명'] [{add | remove} 권한절] ...;
```

권한절은 [권한](#권한) 과 같습니다. 다만 `contentreserve` 조건은 쓸 수 없습니다.

정책에 붙이는 문장입니다.

```text
modify policy 정책 {allstate | state 상태} {add | remove} rule 규칙 [all | 골라쓰기 ...];

골라쓰기:
    ruleuser public {all | rulekey 키이름} [statekey 키이름]
    ruleuser owner rulekey 키이름 [statekey 키이름]
    ruleuser 이름 {all | rulekey 키이름} [stateuser 이름] [statekey 키이름]
```

| 부분 | 뜻 |
| --- | --- |
| `all` | rule 의 권한 규칙을 모두 가져옴 |
| `ruleuser`, `rulekey` | rule 에서 가져올 권한 규칙을 대상과 키로 고름 |
| `stateuser`, `statekey` | 정책에 넣을 때 쓸 대상과 키를 rule 과 다르게 정함 |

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

- `select policy` 는 이 rule 을 쓰는 정책입니다. rule 을 고치거나 지우기 전에 봅니다.
- `print policy` 에서는 rule 에서 가져온 권한 규칙 끝에 `rule MyAdminRule ruleuser VPLMAdmin rulekey "MyAdmin"` 이 붙습니다. 이런 권한 규칙은 정책이 아니라 rule 에서 고칩니다.

## format

체크인한 파일을 나눠 담는 구분입니다. `PDF`, `JT` 처럼 파일 형식으로 나눈 것과 `Shopper FRONT` 처럼 쓰임으로 나눈 것이 있고, 보통은 형식을 가리지 않는 `generic` 하나를 씁니다. 정책의 `format` 에 적은 것만 체크인할 수 있습니다.

```text
add format 이름 [description '설명'] [hidden | nothidden];
```

```text
add format 'MyFormat' description 'My files';
list format *;
print format 'generic';
modify policy 'MyPartPolicy' add format 'generic' defaultformat 'generic';
print policy 'MyPartPolicy' select format defaultformat dump |;
```

- 대부분 OOTB 의 `generic` 하나로 충분합니다. 확장자(`suffix`)나 여는 프로그램을 정하는 절도 있는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 파일을 체크인하고 체크아웃하는 문장은 [파일](/schema/api/file) 에 있습니다.

## print policy 읽기

`select` 없이 읽으면 정책 전체가 이런 형태로 나옵니다.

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
| `state allstate` | 상태가 아니라 모든 상태에 적용되는 권한 |
| `promote true` | 조건이 채워지면 자동으로 승급 |
| `user 이름 key 키이름 권한 조건` | 이름에 공백이 있어도 따옴표가 없음. `key` 앞까지가 이름 |
| `filter 식` | 따옴표 없이 줄 끝까지(또는 `rule` 앞까지)가 식 |
| `trigger 이벤트종류:프로그램(입력)` | 쉼표로 여럿이 이어짐 |

이 출력은 그대로 실행되지 않습니다. `add` 문장으로 바꾸는 규칙은 [정의를 텍스트로 내보내기](/schema/api/admin#정의를-텍스트로-내보내기) 에 있습니다.

## JPO 에서

```java
String states = MqlUtil.mqlCommand(context,
        "print policy $1 select $2 dump $3", "MyPartPolicy", "state", "|");
String release = PropertyUtil.getSchemaProperty(context, "policy", "MyPartPolicy", "state_Release");
```

값을 `$` 인자로 전달하는 규칙은 [JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기) 에 있습니다.
