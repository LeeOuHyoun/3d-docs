# 라이프사이클과 promote <Badge type="info" text="원본 분석" />

객체의 state 가 바뀔 때 무엇이 어떤 순서로 실행되는지와, 코드에서 state 를 바꾸는 방법입니다. 다음 state 로 옮기는 것이 승급(promote, 화면에는 '승격'), 앞 state 로 되돌리는 것이 강등(demote)입니다. policy 정의(state, 권한, 플래그)는 [Policy](/schema/policy) 에 있습니다.

## promote 한 번에 일어나는 일

`In Work` → `Review` → `Release` 인 policy 에서 `In Work` 객체를 promote 하면:

| 순서 | 내용 | 실패하면 |
| --- | --- | --- |
| 1 | `In Work` 의 **Promote Check** 트리거들 | 이벤트 취소. 메시지 표시 |
| 2 | promote 조건 확인 (권한, 서명 등) | 이벤트 취소 |
| 3 | state 가 `Review` 로 바뀜 | |
| 4 | promote 트랜잭션 commit | |
| 5 | `In Work` 의 **Promote Action** 트리거들 | promote 를 호출한 쪽에 예외 |

- 트리거는 **떠나는 state** 기준입니다. `Review` 진입 시 할 일은 `In Work` 의 Promote Action 에 둡니다.
- demote 도 같습니다. `Review` → `In Work` 반려 처리는 `Review` 의 Demote Check / Action 에 둡니다.
- Check 는 promote 트랜잭션 **안**, Action 은 그 트랜잭션이 끝난 **뒤** 에 실행됩니다. 그래서 Action 이 예외를 던져도 이미 바뀐 state 는 되돌아가지 않습니다. 함께 되돌려야 하면 promote 를 호출하는 쪽에서 [트랜잭션](/jpo/transaction-context) 을 열고, 예외가 나면 abort 합니다. 이때는 Action 도 그 트랜잭션 안에서 실행됩니다.

::: tip 진입 후 처리와 Target States
다음 state 가 하나뿐인 policy 에서는 Target States 가 거의 필요 없습니다. 한 state 에서 승급할 수 있는 state 가 둘 이상인 policy (`VPLM_SMB_Definition` 은 `IN_WORK` 에서 `FROZEN` 과 `RELEASED`) 에서 한쪽으로 바뀔 때만 실행하려면 씁니다. OOTB 의 `PolicyAllStateAllTransitionControlCheck` 처럼 **같은 설정 객체를 여러 state 에 붙여 두고** 특정 전이에서만 실행할 때도 씁니다. [Target States](/trigger/register#target-states)
:::

## 코드에서 state 바꾸기

| 방법 | 동작 |
| --- | --- |
| `obj.promote(context)` | 다음 state 로. 트리거 실행 |
| `obj.demote(context)` | 이전 state 로. 트리거 실행 |
| `obj.setState(context, "Release")` | 목표 state 까지 한 번에. 안에서 `promote` / `demote` 를 한 단계씩 반복하므로 단계마다 트리거 실행. 2 인자 호출은 `setState(context, state, true)` 와 같아, 끝나지 않은 결재선이 있는지 보는 검사 (`LifeCycleUtil.checksToPromoteObject`) 는 건너뜀 |
| `obj.promoteWithBL(context)` / `obj.demoteWithBL(context)` | `promote` / `demote` 를 하면서 앞뒤로 PLM 업무 규칙 (`PLMCheckMaturity`, `PLMActionMaturity` 등) 도 실행. OOTB 라이프사이클 화면이 온프레미스에서 씀 (클라우드에서는 `promote` / `demote` 를 호출) |
| `MqlUtil.mqlCommand(context, "promote bus $1", id)` | MQL 로 promote |
| `MqlUtil.mqlCommand(context, "override bus $1", id)` | 다음 promote 의 서명 요건을 건너뜀 (OOTB 는 Route 객체에 사용) |

```java
DomainObject obj = DomainObject.newInstance(context, objectId);
obj.promote(context);
```

state 이름은 policy 마다 다를 수 있으므로 심볼릭 이름으로 찾습니다.

```java
String release = PropertyUtil.getSchemaProperty(context, "policy", policyName, "state_Release");
obj.setState(context, release);
```

위젯에서 state 를 바꾸는 방법(REST, OOTB 성숙도 창)은 [성숙도 변경, 개정](/rest-api/lifecycle) 에 있습니다. 이때도 같은 트리거가 실행됩니다.

## 결재선(Route)으로 결재하고 승급하기

결재는 보통 policy 의 서명 대신 결재선(`Route`, 화면에는 '결재 라인')으로 처리합니다.

1. 결재 대상 객체를 결재선의 콘텐츠(content)로 연결합니다 (`Object Route` 관계).
2. 결재선의 완료 동작이 `Promote Connected Object` 면, 마지막 결재 작업이 끝날 때 OOTB 가 콘텐츠 객체를 승급합니다.
3. 이때도 대상 객체의 Promote Check / Action 이 그대로 실행됩니다.

그래서 "결재 완료 시 처리" 는 결재선이 아니라 **대상 객체 policy 의 Promote Action** 에 둡니다. 결재선에 콘텐츠로 연결하지 않은 하위 객체는 승급되지 않습니다. 하위 객체의 state 도 맞춰야 하면 상위 객체의 Promote Action 에서 바꿉니다 (아래).

승인 버튼을 누를 때부터 대상이 승급할 때까지 바뀌는 것은 [마지막 승인 뒤](/data-model/route-actions#마지막-승인-뒤) 에 있습니다.

## 같은 policy 를 상위 / 하위 객체가 함께 쓸 때

상위(헤더)와 하위(항목)가 같은 policy 를 쓰고, 상위의 state 가 바뀌면 하위도 같은 state 로 맞추는 경우가 많습니다.

```text
mod policy 'MyRequestPolicy' state 'In Work'
    add trigger Promote Action emxTriggerManager input 'PolicyMyRequestStateInWorkPromoteAction';
mod policy 'MyRequestPolicy' state 'Review'
    add trigger Demote Action emxTriggerManager input 'PolicyMyRequestStateReviewDemoteAction';
```

| 주의 | 이유 |
| --- | --- |
| 재진입 막기 | 하위 객체의 state 를 바꾸면 **같은 트리거** 가 하위 객체에 대해 다시 실행될 수 있음. `${TYPE}` 이 상위 type 이 아니면 바로 끝냄 |
| 슈퍼유저로 바꾸기 | 요청자에게 하위 객체의 promote 권한이 없을 수 있음. 결재선의 반려로 강등할 때는 결재선 소유자의 권한으로 실행됨. 그래서 `pushContext` 가 필요함 |
| 이미 같은 state 면 건너뛰기 | `setState` 를 호출하면 하위 객체의 트리거도 실행되므로 불필요한 호출을 줄임 |
| 실패하면 예외 | 하위의 state 를 바꾸지 못했는데 그냥 끝내면 상위와 하위의 state 가 어긋난 채로 남음. 예외를 던져 호출한 쪽에 알림. 상위까지 되돌리려면 promote 를 호출하는 쪽에서 트랜잭션을 열고 abort 해야 함 |

샘플 JPO 의 `syncChildState` 가 이 형태입니다. [MyPartTrigger_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/MyPartTrigger_mxJPO.java)

## 서명과 자동 promote

| 기능 | 내용 |
| --- | --- |
| state 의 `promote true` | 조건을 다 채우면 다음 state 로 자동 승급 |
| `signature` | 승급하려면 받아야 하는 서명 (approve / reject / ignore). 결재선(`Route`)과는 다른 기능 |
| `${AUTOPROMOTE}` | 자동 승급인지 알려 주는 [RPE](/jpo/mql-util#환경-변수-rpe) 변수. OOTB 트리거 검증 화면은 보통 승급을 시험할 때 `False` 를 넣음. 자동 승급일 때의 값은 확인하지 못함 <Badge type="danger" text="검증 필요" /> |

자세한 문법은 [Policy](/schema/policy#문법에는-있지만-잘-쓰지-않는-절) 를 봅니다.

## 트리거 없이 state 바꾸기

데이터 보정, 마이그레이션처럼 트리거를 건너뛰어야 할 때만 씁니다.

```java
MqlUtil.mqlCommand(context, "trigger $1", true, "off");
try {
    obj.setState(context, release);
} finally {
    MqlUtil.mqlCommand(context, "trigger $1", true, "on");
}
```

::: danger trigger off 는 전부 끕니다
내 트리거뿐 아니라 OOTB 트리거(알림, 이력, 하위 객체 갱신)도 모두 건너뜁니다. 업무 기능에서는 RPE 플래그나 `${TYPE}` 검사로 필요한 트리거만 피합니다. [재귀 막기](/trigger/jpo-args#같은-트리거가-다시-실행될-때)
:::
