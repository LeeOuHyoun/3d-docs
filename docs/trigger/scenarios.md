# 트리거 시나리오 <Badge type="info" text="원본 분석" />

자주 받는 요구 여섯 가지를 등록부터 확인까지 그대로 따라 할 수 있게 정리했습니다. 설정 객체와 인자가 처음이면 [트리거 개요](/trigger/) 를 먼저 봅니다.

샘플: [02_trigger_scenarios.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/02_trigger_scenarios.mql) (등록), [MyPartScenarioTrigger_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/MyPartScenarioTrigger_mxJPO.java) (로직)

## 요구를 이벤트로 바꾸기

| 요구 | 거는 곳 | 이벤트 | 종류 |
| --- | --- | --- | --- |
| [만들 때 완료 목표일을 채워 주세요](#만들-때-기본값-채우기) | type | `Create` | Action |
| [필수값이 비어 있으면 검토로 승급하지 못하게 해 주세요](#필수값-없으면-promote-막기) | policy 의 `In Work` | `Promote` | Check |
| [부품이 릴리스되면 연결된 문서도 함께 릴리스해 주세요](#promote-뒤-연결된-문서-승급하기) | policy 의 `Review` | `Promote` | Action |
| [같은 문서를 두 번 연결하지 못하게 해 주세요](#중복-연결-막기) | relationship | `Create` | Check |
| [다른 부품에 들어 있는 부품은 지우지 못하게 해 주세요](#사용-중인-객체-삭제-막기) | type | `Delete` | Check |
| [파일을 고치는 중인 문서는 승급하지 못하게 해 주세요](#ootb-메서드로-막기-코드-없이) | 문서 policy 의 `In Work` | `Promote` | Check |

고르는 기준은 두 가지입니다.

- **막는 일은 Check**, **이벤트 뒤에 할 일은 Action** 에 둡니다.
- state 규칙은 **떠나는 state** 에 붙입니다. "릴리스되면" 은 `Review` 의 Promote 입니다.

## 시작하기 전에

1. JPO 를 서버에 넣고 컴파일합니다 ([JPO 배포](/deploy/#jpo)). JPO 가 처음이면 [JPO 개요](/jpo/) 를 먼저 봅니다.
2. 메시지를 `emxFrameworkStringResource` 에 넣습니다. [문자열 리소스](/properties/string-resource)

```properties
emxFramework.MyPart.Msg.Required = Enter these values first:
emxFramework.MyPart.Msg.AlreadyLinked = Already linked:
emxFramework.MyPart.Msg.CannotDeleteUsed = Cannot delete. Used in:
```

3. 붙일 이벤트에 이미 트리거가 있는지 봅니다. 있으면 [기존 이름까지 함께](/trigger/register#_2-타입-관계-속성-정책에-트리거-연결하기) `input` 에 적습니다.

```text
print type 'MyPart' select trigger dump;
print policy 'MyPartPolicy' select state[In Work].trigger state[Review].trigger dump;
```

막는 시나리오의 JPO 는 모두 마지막에 아래 `block` 을 호출합니다. 막을 이유가 되는 이름 목록(`names`)이 비어 있으면 통과(`0`)하고, 있으면 그 이름을 메시지로 띄우고 막습니다(`1`).

<<< @/../TriggerSample/MyPartScenarioTrigger_mxJPO.java#block{java}

## 만들 때 기본값 채우기

**요구**: MyPart 를 만들면 설계 완료 목표일(`MyDueDate`)을 30 일 뒤로 채웁니다. 늘 같은 값이면 트리거 대신 [attribute 의 `default`](/schema/admin#attribute) 로 충분합니다. 날짜처럼 계산이 필요할 때 트리거를 씁니다.

**등록**

<<< @/../TriggerSample/02_trigger_scenarios.mql#defaults{text}

**JPO**

<<< @/../TriggerSample/MyPartScenarioTrigger_mxJPO.java#defaults{java}

**확인**

```text
add bus 'MyPart' 'TEST-0001' '1' policy 'MyPartPolicy' vault 'eService Production';
print bus 'MyPart' 'TEST-0001' '1' select attribute[MyDueDate] dump;
```

::: warning Create Action 은 속성이 들어가기 전에 실행됩니다
객체 생성은 "이름만 있는 객체를 만들기 → 속성 값 넣기" 두 단계이고, Create Action 은 그 사이에 실행됩니다. 그래서

- 사용자가 화면에 적은 속성 값은 여기서 아직 읽을 수 없습니다. 입력값으로 계산해야 하면 생성 화면의 처리 JPO 에서 합니다.
- 화면이 나중에 값을 넣으면 트리거가 채운 값을 덮어씁니다. 화면에 이 필드가 있는데 비워 두면 **빈 값으로 덮어쓸** 수 있습니다.
- Create **Check** 때는 객체가 아직 없어 `${OBJECTID}` 를 쓸 수 없습니다.
:::

개정과 복사는 `Revision`, `Copy` 이벤트가 따로 있습니다. 이때도 채워야 하면 그 이벤트에도 등록합니다. Create 트리거도 함께 실행되는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

## 필수값 없으면 promote 막기

**요구**: `Title` 이나 `MyDueDate` 가 비어 있으면 `In Work` 에서 승급하지 못합니다. 비어 있는 항목은 메시지 하나로 모두 알려 줍니다.

**등록**. 검사할 속성을 두 번째 인자로 전달해, 항목이 늘어도 JPO 를 고치지 않습니다.

<<< @/../TriggerSample/02_trigger_scenarios.mql#required{text}

**JPO**

<<< @/../TriggerSample/MyPartScenarioTrigger_mxJPO.java#required{java}

**확인**. 값을 비우고 승급하면 메시지가 나오고 state 는 그대로입니다.

```text
mod bus 'MyPart' 'TEST-0001' '1' MyDueDate '';
promote bus 'MyPart' 'TEST-0001' '1';
print bus 'MyPart' 'TEST-0001' '1' select current dump;
```

- type 을 먼저 확인하는 이유는 여러 type 이 policy 하나를 함께 쓸 수 있기 때문입니다. 확인하지 않으면 그 속성이 없는 type 의 승급까지 막습니다.
- 검사 항목만 바꿀 때는 설정 객체를 고칩니다. 반영되지 않으면 [캐시](/trigger/register#_4-캐시) 를 비웁니다.

```text
modify bus 'eService Trigger Program Parameters' 'PolicyMyPartStateInWorkPromoteCheck' 'checkRequired'
    'eService Program Argument 2' 'attribute_Title,attribute_MyDueDate,attribute_MyWeight';
```

## promote 뒤 연결된 문서 승급하기

**요구**: MyPart 가 `Release` 로 승급하면 연결된 문서 중 `Review` 에 있는 것도 함께 승급합니다.

**등록**

<<< @/../TriggerSample/02_trigger_scenarios.mql#documents{text}

**JPO**

<<< @/../TriggerSample/MyPartScenarioTrigger_mxJPO.java#documents{java}

**확인**

```text
promote bus 'MyPart' 'TEST-0001' '1';
expand bus 'MyPart' 'TEST-0001' '1' from relationship 'MyPartDocument' recurse to 1 select bus current dump |;
```

| 이 코드가 조심하는 것 | 이유 |
| --- | --- |
| `Review` 인 문서만 한 단계 승급함 | `setState` 로 `Release` 를 지정하면 이미 `Obsolete` 인 문서는 **강등** 되어 `Release` 로 돌아감 |
| state 이름을 문서의 policy 에서 찾음 | 문서마다 policy 가 다를 수 있음. `Review` 가 없는 policy 의 문서는 비교가 맞지 않아 건너뜀 |
| `pushContext` | 승인자에게 문서의 승급 권한이 없을 수 있음. 대신 문서의 이력에는 승인자가 아니라 슈퍼유저(User Agent)가 남음 |
| 예외를 잡지 않음 | 문서의 Check 가 막으면 그 오류가 promote 를 호출한 쪽에 그대로 전달됨 |

문서 자신의 트리거가 실행되지 않으면 재귀 감지 설정을 확인합니다. `enovia.ini` 의 `MX_TRIGGER_RECURSION_DETECTION` 이 기본값 `name` 이면 트리거 안에서 다시 호출한 `emxTriggerManager` 를 건너뜁니다. 공식 문서는 `emxTriggerManager` 를 쓸 때 `Signature` 로 두라고 안내합니다.

하위 객체를 상위와 **같은 state 로 맞추는** 요구라면 [같은 policy 를 상위 / 하위 객체가 함께 쓸 때](/trigger/lifecycle#같은-policy-를-상위-하위-객체가-함께-쓸-때) 의 `syncChildState` 를 씁니다.

::: warning 일부만 반영되지 않게
공식 문서는 Action 이 이벤트 자신의 트랜잭션이 끝난 **뒤** 실행된다고 설명합니다. 부품과 문서를 함께 성공하거나 함께 되돌려야 하면 promote 를 호출하는 쪽에서 [트랜잭션](/jpo/transaction-context) 을 열어 감쌉니다.
:::

## 중복 연결 막기

**요구**: MyPart 에 같은 문서를 두 번 연결하지 못합니다.

**등록**. relationship 의 `Create` 이벤트이고, 인자로 양 끝 id 를 받습니다.

<<< @/../TriggerSample/02_trigger_scenarios.mql#duplicate{text}

**JPO**

<<< @/../TriggerSample/MyPartScenarioTrigger_mxJPO.java#duplicate{java}

**확인**. 두 번째 `connect` 가 막히면 맞게 동작하는 것입니다.

```text
connect bus 'MyPart' 'TEST-0001' '1' relationship 'MyPartDocument' to 'MyDocument' 'DOC-0001' '1';
connect bus 'MyPart' 'TEST-0001' '1' relationship 'MyPartDocument' to 'MyDocument' 'DOC-0001' '1';
```

- Check 는 연결이 생기기 **전** 이라 `${RELID}` 를 쓸 수 없습니다. 연결 id 가 필요한 후처리는 Create Action 에 둡니다.
- BOM 처럼 같은 부품을 위치만 달리해 여러 번 넣는 관계에는 쓰지 않습니다.
- 이미 있는 연결의 끝을 다른 객체로 바꾸는 `modify connection ... to` 는 `Create` 가 아니라 `ModifyTo`, `ModifyFrom` 이벤트라 이 검사가 실행되지 않습니다.
- 연결 때는 from 객체의 `Connect` Check, to 객체의 `Connect` Check, 관계의 `Create` Check 순으로 실행됩니다.

## 사용 중인 객체 삭제 막기

**요구**: 다른 부품의 구조에 들어 있는 MyPart 는 지우지 못하고, 어느 부품에 들어 있는지 알려 줍니다.

**등록**

<<< @/../TriggerSample/02_trigger_scenarios.mql#used{text}

**JPO**

<<< @/../TriggerSample/MyPartScenarioTrigger_mxJPO.java#used{java}

**확인**

```text
delete bus 'MyPart' 'TEST-0002' '1';
print bus 'MyPart' 'TEST-0002' '1' select exists dump;
```

::: tip 검사를 하나 더할 때는 설정 객체만
[트리거 등록](/trigger/register) 의 예제 `TypeMyPartDeleteCheck` 를 이미 붙였다면 `mod type` 은 다시 하지 않아도 됩니다. **name 은 같고 revision 만 다른** 설정 객체를 더하면 함께 실행됩니다. 순서는 `eService Sequence Number`(여기서는 200)이고, 앞 검사가 막으면 뒤 검사는 실행되지 않습니다.
:::

## OOTB 메서드로 막기 (코드 없이)

**요구**: 누군가 파일을 잠그고 고치는 중인 문서는 승급하지 못합니다.

OOTB `emxCommonDocument` 에 이미 있는 메서드라 설정 객체만 만듭니다. 문서의 `Active Version` 중 하나라도 잠겨 있으면 "Promotion failed because document is locked" 를 띄우고 막습니다.

**등록**

<<< @/../TriggerSample/02_trigger_scenarios.mql#locked{text}

**확인**. 파일을 체크아웃해 잠근 뒤 문서를 승급해 봅니다.

`emxSystem.properties` 의 `emxFramework.Document.BlockPromotionWithoutFiles` 가 `false`(기본)면 파일이 잠겼는지만 확인합니다. `true` 로 바꾸면 **파일이 없는 문서** 도 막습니다. 파일과 잠금의 구조는 [파일 다루기](/jpo/files#문서-객체와-버전-객체) 에 있습니다.

## 되돌리기

시험이 끝나면 관리 객체에서 트리거를 먼저 제거하고 설정 객체를 삭제합니다. 잠깐 멈추기만 할 때는 설정 객체를 `demote bus` 로 `Inactive` 상태로 강등합니다. [끄기, 삭제](/trigger/register#_3-다시-배포-끄기-삭제)

```text
mod relationship 'MyPartDocument' remove trigger Create Check;
del bus 'eService Trigger Program Parameters' 'RelationshipMyPartDocumentCreateCheck' 'checkDuplicateLink';
```

## 자주 하는 실수

| 증상 | 원인과 해결 |
| --- | --- |
| 등록했는데 아무 일도 안 일어남 | 설정 객체가 `Active` 가 아니거나 `eService Error Type` 이 `Error` 가 아님. [상태](/trigger/register#상태) |
| 하위 type 에 트리거를 걸었더니 상위 type 의 OOTB 처리가 멈춤 | 같은 이벤트, 같은 종류면 하위 type 의 것이 **상위 것을 대신** 함. 하위 type 의 `input` 에 상위의 이름도 함께 적어야 함 |
| "릴리스되면" 이 동작하지 않음 | `Release` 의 Promote 에 붙인 것이 원인. 떠나는 state 인 `Review` 에 붙여야 함 |
| Create Action 에서 입력한 속성이 비어 있음 | 속성 값은 Create Action 이 끝난 뒤에 저장됨. [만들 때 기본값 채우기](#만들-때-기본값-채우기) |
| 막혔는데 "트리거 프로그램 실패" 만 나옴 | Action 에서 1 을 반환한 것이 원인. 막는 일은 Check 로 옮기거나 [예외에 메시지를](/trigger/jpo-args#화면에-보이는-것) 담아야 함 |
