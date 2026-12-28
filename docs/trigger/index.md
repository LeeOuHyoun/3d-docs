# 트리거 개요 <Badge type="info" text="원본 분석" />

트리거는 **객체의 생성, 수정, 삭제, 연결, 파일 체크인, state 변경 같은 이벤트가 일어날 때** 서버가 정해 둔 프로그램을 자동으로 실행하는 장치입니다. 화면이 아니라 타입(type), 관계(relationship), 속성(attribute), 정책(policy)에 등록합니다. 그래서 어느 화면, 어느 API 로 데이터를 바꿔도 실행됩니다. `trigger off` 로 끈 동안만 실행되지 않습니다.

관리 객체에는 실행할 JPO(서버에서 실행되는 Java 클래스)를 직접 등록하지 않고 공용 JPO `emxTriggerManager` 를 등록한 뒤, 실제로 실행할 JPO 와 메서드를 **설정 객체** 에 적습니다. OOTB 트리거가 이 방식입니다.

샘플: [01_trigger_register.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/01_trigger_register.mql), [MyPartTrigger_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/MyPartTrigger_mxJPO.java)

## 세 층 구조

```text
관리 객체 (type / relationship / attribute / policy 의 state)
 └ trigger Delete Check  →  emxTriggerManager   input "TypeMyPartDeleteCheck"
      └ 업무 객체  'eService Trigger Program Parameters'  'TypeMyPartDeleteCheck'  'checkDelete'
           ├ eService Program Name          MyPartTrigger
           ├ eService Method Name           checkDelete
           └ eService Program Argument 1    ${OBJECTID}
                └ MyPartTrigger_mxJPO.checkDelete(context, args)
```

| 층 | 정하는 것 | 바꾸는 방법 |
| --- | --- | --- |
| 관리 객체의 trigger | 어느 이벤트에 어떤 설정 객체 이름들을 실행할지 | `mod type ... add trigger ...` |
| 설정 객체 | 어떤 JPO 의 어떤 메서드를, 어떤 인자로, 어떤 순서로. 켜기 / 끄기 | `add bus` / `modify bus` / `promote bus` / `demote bus` |
| JPO | 실제 로직 | JPO 수정 후 컴파일 |

인자, 순서, 켜기 / 끄기는 설정 객체만 고치면 되고 관리 객체는 다시 고치지 않아도 됩니다. [등록 방법](/trigger/register)

## 이벤트

| 붙이는 곳 | 이벤트 (예) | OOTB 설정 객체의 예 |
| --- | --- | --- |
| type | `Create`, `Modify`, `ModifyAttribute`, `Delete`, `Revision`, `Checkin`, `Checkout`, `Connect`, `Disconnect`, `Copy`, `ChangeOwner`, `ChangePolicy`, `Transaction` | `TypePartChangeOwnerAction`, `TypeChangeActionChangePolicyAction` |
| relationship | `Create`, `Delete`, `ModifyAttribute` | `RelationshipEBOMCreateCheck`, `RelationshipEBOMModifyAttributeAction` |
| attribute | `Modify` | `AttributeAllModifyAction` |
| policy 의 state | `Promote`, `Demote` (문법상 `Approve`, `Reject`, `Ignore`, `Override`, `Schedule`, `Enable`, `Disable`, `Unsign` 도 있음) | `PolicyECPartStateReviewPromoteAction` |

- type 의 Connect / Disconnect 는 그 type 의 객체가 연결되거나 연결이 해제될 때 실행됩니다. 특정 관계에만 맞는 규칙은 relationship 의 Create / Delete 에 두는 편이 분명합니다.
- 연결할 때는 from 객체의 `Connect` Check, to 객체의 `Connect` Check, 관계의 `Create` Check, 관계의 `Create` Override 순으로 실행되고, Action 도 from, to, 관계 순입니다. 객체의 `Connect` / `Disconnect` 에 붙인 Override 는 실행되지 않습니다.
- policy 트리거는 **떠나는 state** 에 붙입니다. `In Work` 의 Promote Action 은 `In Work` 에서 다음 state 로 승급(promote, 화면에는 '승격')한 직후에 실행됩니다. [라이프사이클](/trigger/lifecycle)
- type 과 relationship 의 `Modify`, `Transaction` 이벤트에는 Action 만 붙일 수 있습니다. 한 트랜잭션에서 여러 번 바꿔도 가장 바깥 트랜잭션이 끝날 때 한 번만 실행됩니다 (`Modify` 는 바뀐 객체나 연결마다 한 번).

## Check, Action, Override

| 종류 | 실행 시점 | JPO 가 1 을 반환하면 |
| --- | --- | --- |
| `Check` | 이벤트 직전 | 이벤트가 취소됨. 남은 트리거도 실행 안 됨 |
| `Action` | 이벤트 자신의 트랜잭션이 끝난 직후 | `emxTriggerManager` 가 예외 "Trigger program failed" 를 던짐. 호출한 쪽이 트랜잭션을 열어 두었으면 함께 되돌릴 수 있음 ([순서](/trigger/lifecycle)) |
| `Override` | Check 다음. 이벤트의 기본 동작을 대신할 수 있음 | 기본 동작을 건너뜀. 오류로 보지 않으므로 트랜잭션은 커밋되고 Action 도 실행됨 |

검사는 Check, 후처리(다른 객체 갱신, 알림, 인터페이스 호출)는 Action 에 둡니다. Override 는 OOTB 의 `TypeMessageDeleteOverride`, `RelationshipEBOMDeleteOverride` 같은 삭제 처리에서 드물게 씁니다. 기본 동작을 건너뛰게 되므로 직접 만드는 트리거는 Check 와 Action 으로 만듭니다.

## emxTriggerManager 가 하는 일

1. `input` 의 이름마다 같은 이름의 설정 객체들을 캐시에서 꺼냅니다. revision 만 다른 객체가 여러 개면 모두 실행합니다. 캐시에는 `Active` 이면서 `eService Error Type` 이 `Error` 인 객체만 `eService Sequence Number` 순으로 들어 있습니다.
2. `eService Target States` 가 있으면, Promote / Demote 이벤트일 때 다음 state 와 비교해서 다르면 건너뜁니다. 값은 state 의 [심볼릭 이름](/schema/#심볼릭-이름)을 **쉼표로만** 이어 적습니다 (`state_Review,state_Release`). 쉼표로 자르기만 하고 공백을 지우지 않으므로 `state_Review, state_Release` 처럼 쓰면 두 번째 이름을 찾지 못해, 그 state 로 바뀔 때 트리거를 건너뜁니다.
3. 인자 15 개의 `${...}` 를 현재 이벤트 값으로 바꿉니다. **JPO 일 때만** 바꿉니다. JPO 가 아닌 프로그램(tcl 등)은 `execute program 프로그램 '인자1' ... '인자15'` 로 인자를 적힌 그대로 전달하므로, 프로그램 안에서 MQL `get env` 로 값을 읽어야 합니다.
4. 프로그램이 JPO 면 `JPO.invoke` 로 메서드를 호출하고, 아니면 `execute program` 으로 실행합니다.
5. JPO 일 때만, `eService Run In Background` 가 `true` 면 `JPO.invoke` 대신 Job(백그라운드 작업)으로 등록하고 결과를 확인하지 않습니다. `execute program` 으로 실행하는 프로그램에는 이 값이 적용되지 않습니다.
6. 반환값이 1 이면 위 표대로 처리하고 멈춥니다.

::: tip 설정 객체는 Active 상태여야 실행됩니다
`add bus` 만 하고 `promote bus` 를 빠뜨리면 트리거가 실행되지 않습니다. `eService Error Type` 이 `Warning` 이어도 마찬가지로 실행되지 않습니다. OOTB 의 트리거 검증 화면도 `current == Active` 인 설정 객체만 찾습니다.
:::

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [시나리오로 따라 하기](/trigger/scenarios) | 기본값 채우기, 승급 막기, 문서 함께 승급하기, 중복 연결 막기, 삭제 막기 |
| [트리거 등록](/trigger/register) | 설정 객체 속성, 이름 규칙, 관리 객체에 연결하기, 끄기, 캐시 |
| [JPO 와 인자](/trigger/jpo-args) | 메서드 형태, `${...}` 치환 규칙, 이벤트별 값, 막기와 메시지 |
| [라이프사이클](/trigger/lifecycle) | 승급 / 강등 순서, 코드에서 state 바꾸기, 결재선(`Route`)과의 관계 |
| [채번기](/trigger/generator) | `eService Object Generator` 로 이름 자동 생성 |

JPO 자체(생성자, 컴파일, `pushContext`)는 [JPO](/jpo/), policy 문법은 [Policy](/schema/policy) 에 있습니다.
