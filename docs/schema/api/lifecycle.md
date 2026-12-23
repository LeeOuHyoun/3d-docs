# 상태와 서명 (promote, approve) <Badge type="info" text="원본 분석" />

객체의 상태를 올리고 내리는 명령, 서명(결재)을 다루는 명령, 상태마다의 날짜를 넣고 읽는 방법입니다. 상태와 서명을 정의하는 방법은 [policy](/schema/api/admin-policy#policy), 상태가 바뀔 때 도는 트리거는 [라이프사이클과 promote](/trigger/lifecycle) 에 있습니다.

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| 지금 상태와 전체 상태 보기 | <code>print bus 객체id select current state dump &#124;;</code> |
| 다음 상태로 올리기 | `promote bus 객체id;` |
| 이전 상태로 내리기 | `demote bus 객체id;` |
| 서명 승인 | `approve bus 객체id signature 'MySignature' comment '확인함';` |
| 서명 거부 | `reject bus 객체id signature 'MySignature' comment '도면 누락';` |
| 서명 하나 건너뛰기 | `ignore bus 객체id signature 'MySignature' comment '긴급';` |
| 해 둔 서명 모두 지우기 | `unsign bus 객체id signature all;` |
| 상태의 조건 건너뛰기 | `override bus 객체id;` |
| 못 올라가게 막기, 풀기 | `disable bus 객체id;`, `enable bus 객체id;` |
| 예정일 넣기 | `mod bus 객체id state 'Release' schedule '12/31/2026';` |
| 언제 릴리스됐나 | `print bus 객체id select state[Release].actual dump;` |
| 왜 안 올라가나 | [올라가지 않을 때](#올라가지-않을-때) |

문법에서 `객체` 는 id 하나 또는 `타입 이름 리비전` 입니다 ([객체를 가리키는 법](/schema/api/syntax#객체를-가리키는-법)).

## promote bus

객체를 **다음 상태로 한 단계** 올립니다.

**문법**

```text
promote bus 객체;
```

**예**

```text
promote bus 1234.5678.9012.3456;
promote bus 'MyPart' 'MP-0000001' '1';
print bus 1234.5678.9012.3456 select current dump;
```

**어떻게 움직이나**

- 상태 이름을 적는 자리가 없습니다. 언제나 정책에 적힌 순서의 다음 상태로 갑니다. 서명으로 갈래를 나눈 정책이면 **서명 조건이 채워진 쪽** 으로 갑니다.
- 지금 상태의 `promote` 권한이 있어야 하고, 서명이 있으면 모두 채워져야 합니다.
- 지금 상태에 붙은 Promote Check, Override, Action 트리거가 돕니다 ([promote 한 번에 일어나는 일](/trigger/lifecycle#promote-한-번에-일어나는-일)).
- 정책의 상태에 `promote true` 가 있으면 서명이 모두 채워지는 순간 **저절로** 올라갑니다. `approve` 뒤에 또 `promote` 를 하면 두 단계가 올라갈 수 있으므로 먼저 `current` 를 봅니다.

**여러 단계 올리기.** 한 번에 여러 상태를 건너는 문법은 없습니다. 한 단계씩 되풀이합니다.

```text
start transaction;
promote bus 1234.5678.9012.3456;
promote bus 1234.5678.9012.3456;
print bus 1234.5678.9012.3456 select current dump;
commit transaction;
```

- JPO 에서는 `obj.setState(context, "Release")` 가 목표 상태까지 한 단계씩 대신 올리고 내립니다 ([코드에서 state 바꾸기](/trigger/lifecycle#코드에서-state-바꾸기)).

**`mod bus … current` 와 다른 점**

| | `promote bus` | `mod bus … current 'Release'` |
| --- | --- | --- |
| 가는 곳 | 다음 상태 하나 | 적은 상태로 바로 |
| 권한 | 지금 상태의 `promote` | 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| 서명, 트리거 | 거침 | 거치지 않는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| 쓰는 때 | 언제나 | 이관, 데이터 바로잡기 ([이관용 항목](/schema/api/bus#이관용-항목)) |

**실수**

- **마지막 상태에서 올렸습니다.** `is in a final state` 가 든 오류가 납니다. 올리기 전에 `current` 를 봅니다.
- **첫 줄만 봤습니다.** `promote business object failed` 는 실패했다는 뜻뿐입니다. 진짜 까닭은 그 아래 줄에 있습니다 ([오류](/schema/api/syntax#오류)).

## demote bus

객체를 **이전 상태로 한 단계** 내립니다.

```text
demote bus 객체;
```

```text
demote bus 1234.5678.9012.3456;
```

- 지금 상태의 `demote` 권한이 있어야 하고, 지금 상태의 Demote Check, Action 트리거가 돕니다.
- 내린 뒤에도 전에 한 서명이 남아 있으면 다시 올릴 때 결재 없이 지나갈 수 있습니다. <Badge type="danger" text="검증 필요" /> OOTB 는 **내리기 전에 서명을 먼저 지웁니다.**

```text
unsign bus 1234.5678.9012.3456 signature all;
demote bus 1234.5678.9012.3456;
```

## approve bus

지금 상태의 서명 하나를 승인합니다.

**문법**

```text
approve bus 객체 signature 서명이름 [comment 글];
```

| 절 | 뜻 |
| --- | --- |
| `signature 서명이름` | 정책의 상태에 정의한 서명 이름 |
| `comment 글` | 남길 의견. 이력과 `state[S].signature[G].comment` 에 남음 |

**예**

```text
approve bus 1234.5678.9012.3456 signature 'MySignature';
approve bus 1234.5678.9012.3456 signature 'MySignature' comment '검토 완료';
```

- 정책에서 그 서명의 `approve` 에 적힌 사람(또는 역할)만 할 수 있습니다 ([signature](/schema/api/admin-policy#signature)).
- 승인했다고 상태가 바로 바뀌지는 않습니다. `promote bus` 를 따로 합니다. 상태에 `promote true` 가 있을 때만 저절로 올라갑니다.
- 서명 이름을 틀리면 `has no signature` 가 든 오류가 납니다.
- 승인한 뒤에 마음이 바뀌면 `reject` 로 거부하거나 `unsign` 으로 지웁니다.

**서명 현황 보기**

```text
print bus 1234.5678.9012.3456 select current current.signature;
print bus 1234.5678.9012.3456
    select state[In Approval].signature[MySignature].signed
           state[In Approval].signature[MySignature].approved
           state[In Approval].signature[MySignature].signer
           state[In Approval].signature[MySignature].comment
    dump |;
```

```text
TRUE|TRUE|userA|검토 완료
```

| select (`state[S].signature[G].` 뒤) | 값 |
| --- | --- |
| `signed` | 서명을 했으면 `TRUE`. 거부한 것도 들어갈 수 있어 `rejected` 를 함께 봄 |
| `approved`, `rejected`, `ignored` | 승인, 거부, 무시했으면 `TRUE` |
| `signer` | 서명한 사람 |
| `comment` | 남긴 의견 |
| `hasapprove`, `hasreject`, `hasignore` | **지금 로그인한 사람** 이 승인, 거부, 무시할 수 있으면 `TRUE` |

- `current.signature.signed` 처럼 `state[S]` 대신 `current` 를 쓰면 지금 상태의 서명을 봅니다.
- **누가 서명할 수 있는지** 는 정책에서 봅니다.

```text
print policy 'MyPartPolicy' select state[In Approval].signature[MySignature].approve dump;
```

**승인을 기다리는 객체 찾기**

```text
temp query bus 'MyPart' * *
    where "current == 'In Approval' && current.signature.signed == FALSE"
    select id owner dump |;
```

## reject bus

지금 상태의 서명 하나를 거부합니다. 거부된 서명이 있으면 올라가지 못합니다.

```text
reject bus 객체 signature 서명이름 [comment 글];
```

```text
reject bus 1234.5678.9012.3456 signature 'MySignature' comment '도면 번호가 다릅니다';
```

- 정책에서 그 서명의 `reject` 에 적힌 사람만 할 수 있습니다.
- 이전 상태로 내려가지는 않는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 반려하면서 내리려면 `demote bus` 를 따로 합니다.
- 승인한 서명도 거부할 수 있습니다. 반대로 **거부한 서명은 `ignore` 로 건너뛸 수 없습니다.**
- 고친 뒤 다시 결재받으려면 `unsign` 으로 지우고 `approve` 합니다.
- 결재 화면과 의견 기록이 필요한 업무는 서명 대신 Route 로 하는 경우가 많습니다 ([Route 로 결재하고 promote](/trigger/lifecycle#route-로-결재하고-promote)).

## ignore bus

서명 **하나** 를 승인 없이 건너뜁니다.

```text
ignore bus 객체 signature 서명이름 [comment 글];
```

```text
ignore bus 1234.5678.9012.3456 signature 'MySignature' comment '담당자 부재, 팀장 승인';
```

- 정책에서 그 서명의 `ignore` 에 적힌 사람만 할 수 있습니다.
- 누가 왜 건너뛰었는지 남도록 `comment` 를 꼭 적습니다.

## unsign bus

해 둔 서명을 지워 서명하기 전으로 돌립니다.

```text
unsign bus 객체 signature { 서명이름 | all } [comment 글];
```

```text
unsign bus 1234.5678.9012.3456 signature 'MySignature';
unsign bus 1234.5678.9012.3456 signature all;
```

- `all` 은 서명을 모두 지웁니다. 지금 상태의 서명만인지 지나온 상태까지인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- OOTB 는 다시 결재할 때 `unsign … all` → `approve` → `promote` 순서로 부릅니다.

## override bus

상태의 **조건 전체** 를 건너뛰고 올라갈 수 있게 합니다.

```text
override bus 객체 [state 상태];
```

```text
override bus 1234.5678.9012.3456;
promote bus 1234.5678.9012.3456;
```

- `override` 만으로는 상태가 바뀌지 않습니다. 이어서 `promote` 를 합니다. OOTB 는 Route 를 끝낼 때 이 순서로 부릅니다.
- `state` 를 안 적으면 지금 상태에 하는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 지금 상태의 `override` 권한이 있어야 합니다.
- 건너뛰는 것은 서명 조건입니다. Promote Check 트리거까지 건너뛰지는 않는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

| | 건너뛰는 것 |
| --- | --- |
| `ignore` | 서명 하나 |
| `override` | 그 상태의 조건 전체 |

## enable bus

객체 하나가 어떤 상태로 올라가는 것을 막거나(`disable`) 다시 엽니다(`enable`). 정책은 그대로 두고 **그 객체만** 묶어 둘 때 씁니다.

```text
disable bus 객체 [state 상태];
enable bus 객체 [state 상태];
```

```text
disable bus 1234.5678.9012.3456 state 'Release';
enable bus 1234.5678.9012.3456 state 'Release';
```

- `state` 를 안 적으면 모든 상태에 적용되는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 지금 상태의 `disable`, `enable` 권한이 있어야 합니다.
- OOTB 가 쓰는 곳은 없습니다. 업무 조건으로 막는 일은 Promote Check 트리거로 하고 까닭을 메시지로 알려 줍니다.

## 일정

객체는 **상태마다** 예정일과 실제 날짜를 가집니다. 실제 날짜는 상태가 바뀔 때 서버가 넣고, 예정일은 사람이 넣습니다.

### 읽기

```text
print bus 1234.5678.9012.3456 select current policy state;
print bus 1234.5678.9012.3456 select state[Release].actual dump;
print bus 1234.5678.9012.3456 select state.name state.actual;
```

```text
12/23/2026 10:15:42 AM
```

| select | 값 |
| --- | --- |
| `current` | 지금 상태 이름 |
| `state` | 정책의 상태 이름 모두 (여러 값) |
| `state[S].actual` | 상태 S 에 들어간 일시 |
| `state[S].start` | 상태 S 가 시작된 일시. 들어간 적이 없으면 빈 값 |
| `state[S].end` | 상태 S 를 떠난 일시 |
| `state[S].duration` | 상태 S 에 머문 기간. 단위는 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `state[S].scheduled` | 넣어 둔 예정일 <Badge type="danger" text="검증 필요" /> |
| `current.actual`, `current.duration` | 지금 상태의 것 |

- `actual` 과 `start` 는 보통 같은 때입니다. 내렸다가 다시 올렸을 때 둘이 어떻게 달라지는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- 상태를 여러 번 드나든 기록이 모두 필요하면 [이력](/schema/api/history#이력-읽기) 의 `history.promote`, `history.demote` 를 봅니다. 여기에는 상태마다 하나만 남습니다.

**이번 달에 릴리스된 것**

```text
temp query bus 'MyPart' * *
    where "state[Release].actual >= '12/01/2026' && state[Release].actual < '01/01/2027'"
    select id state[Release].actual dump |;
```

### 넣기

```text
mod bus 객체 state 상태 { schedule | actual | start | end } 날짜;
mod bus 객체 state 상태 duration 숫자;
```

| 절 | 뜻 |
| --- | --- |
| `schedule 날짜` | 예정일 |
| `actual 날짜` | 실제로 들어간 일시 |
| `start 날짜`, `end 날짜` | 시작, 끝 일시 |
| `duration 숫자` | 기간 |

```text
mod bus 1234.5678.9012.3456 state 'Release' schedule '12/31/2026';
mod bus 1234.5678.9012.3456
    state 'Release' start '01/15/2020' end '03/02/2021' actual '01/15/2020' duration '10';
```

- `schedule` 은 업무에서도 씁니다. 나머지는 서버가 넣는 값이라 **옛 데이터를 옮길 때만** 고칩니다.
- `state 상태` 하나 뒤에 여러 항목을 이어 씁니다. OOTB 의 이관 JPO 도 이 꼴로 넣습니다.
- 날짜를 적는 꼴은 [where 식의 날짜](/schema/api/where#날짜) 와 같습니다.
- 상태가 여럿이면 `state 'A' schedule '…' state 'B' schedule '…'` 처럼 이어 쓸 수 있는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

### updatestate

```text
updatestate bus 객체;
```

정책의 상태가 늘거나 줄었을 때 객체가 가진 상태 정보를 정책에 맞추는 명령으로 보입니다. <Badge type="danger" text="검증 필요" /> OOTB 가 쓰는 곳은 없습니다.

## 올라가지 않을 때

오류 글이 분명하지 않으면 아래 순서로 봅니다. **실패한 그 사용자로 접속해서** 봅니다.

**1. 지금 상태와 권한**

```text
print bus 1234.5678.9012.3456 select current policy current.access[promote] dump |;
```

```text
In Approval|MyPartPolicy|FALSE
```

`FALSE` 면 그 사람에게 이 상태의 `promote` 권한이 없습니다 ([내 권한 보기](/schema/api/access#내-권한-보기)).

**2. 서명**

```text
print bus 1234.5678.9012.3456 select current.satisfied current.signature.name current.signature.signed current.signature.rejected;
```

`current.satisfied` 는 지금 상태의 승인 조건을 채웠는지입니다. OOTB 는 Route 가 끝나고 결재 대상을 올리기 전에 이 값을 봅니다. `signed` 가 `FALSE` 거나 `rejected` 가 `TRUE` 인 서명이 막고 있습니다.

**3. 트리거**

```text
print policy 'MyPartPolicy' select state[In Approval].trigger dump |;
```

붙어 있는 Promote Check 트리거의 이름이 나옵니다. 트리거가 막으면 JPO 가 만든 메시지가 오류에 함께 나옵니다 ([trigger](/schema/api/admin-policy#trigger)).

**4. 연결된 객체.** 자식이나 부모의 상태를 보는 OOTB 트리거가 막는 일이 많습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' select bus current dump |;
```

**5. 되돌리면서 해 보기.** 까닭을 보려고 한 번 올려 보고 취소합니다.

```text
start transaction;
promote bus 1234.5678.9012.3456;
abort transaction;
```

데이터는 돌아가지만 트리거가 보낸 메일이나 다른 시스템 호출은 돌아가지 않습니다.

| 오류에 든 글 | 까닭 |
| --- | --- |
| `is in a final state` | 마지막 상태라 다음이 없음 |
| `has no signature` | 그 이름의 서명이 지금 상태에 없음 |
| `No privilege for operation`, `#1500028` | 권한 없음 |
| `#5000001: java.lang.Exception: …` | 트리거 JPO 가 막음. 뒤의 글이 까닭 |

## JPO 에서

| MQL | JPO |
| --- | --- |
| `promote bus`, `demote bus` | `obj.promote(context)`, `obj.demote(context)` |
| 목표 상태까지 | `obj.setState(context, "Release")` |
| 상태의 날짜 읽기 | `obj.getInfo(context, "state[Release].actual")` |
| 서명 명령 | `MqlUtil.mqlCommand(context, "approve bus $1 signature $2 comment $3", id, name, comment)` |

상태 이름은 코드에 바로 적지 않고 심볼릭 이름으로 찾습니다. 예제는 [코드에서 state 바꾸기](/trigger/lifecycle#코드에서-state-바꾸기) 에 있습니다.
