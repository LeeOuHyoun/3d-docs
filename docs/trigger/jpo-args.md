# 트리거 JPO 와 인자 <Badge type="info" text="원본 분석" />

`emxTriggerManager` 가 호출하는 JPO 메서드의 형태, 인자가 채워지는 규칙, 이벤트를 막고 메시지를 보여 주는 방법입니다. JPO 기본(생성자, 이름 규칙)은 [JPO](/jpo/), 서버에 넣고 컴파일하는 방법은 [JPO 배포](/deploy/#jpo) 를 봅니다.

샘플: [MyPartTrigger_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/MyPartTrigger_mxJPO.java)

## 메서드 형태

```java
public int checkDelete(Context context, String[] args) throws Exception {
    String objectId = args[0];
    String type = args[1];
    return 0;
}
```

| 항목 | 내용 |
| --- | --- |
| 이름 | 설정 객체의 `eService Method Name`. 비우면 `mxMain` |
| `args` 길이 | **항상 15**. 쓰지 않은 인자는 빈 문자열. 트리거 검증 화면에서 호출할 때만 16 (`args[15]` = `"validate"`) |
| `args` 순서 | `eService Program Argument 1` 이 `args[0]` |
| 반환 | `0` 통과, `1` 실패. 다른 숫자는 실패로 보지 않음 |
| 생성자 | `(Context, String[])`. `eService Constructor Arguments` 값이 들어옴 (비면 길이 1, 값 `null`) |

OOTB 에는 `void` 메서드도 있습니다 (`emxCommonTask.triggerPromoteAction`). 이때 실패는 예외로만 알립니다.

## macro 치환

설정 객체의 인자에 `${이름}` 을 적으면, 실행 직전에 `get env 이름` 의 값으로 바뀝니다. 이벤트가 일어날 때 서버가 RPE 에 넣어 둔 변수입니다. RPE (runtime program environment) 는 실행 중인 프로그램들이 이름과 값으로 데이터를 주고받는 메모리입니다.

| 규칙 | 예 | 결과 |
| --- | --- | --- |
| 인자 **전체** 가 값으로 바뀜 | `id=${OBJECTID}` | `1234.5678...` (앞의 `id=` 사라짐) |
| 인자 하나에 macro 하나 | `${TYPE}/${NAME}` | `TYPE` 값만 |
| `${` 가 없으면 그대로 | `delete` | `delete` |
| 없는 변수 | `${NOTHING}` | 빈 문자열 |

값을 이어 붙여야 하면 인자를 나눠 받고 JPO 에서 합칩니다. 고정 문자열을 넣어 같은 메서드를 상황별로 나눠 쓰는 것도 흔합니다 (예: 3 번째 인자에 `create` / `delete`).

## 이벤트별 값

| macro | 뜻 | 이벤트 |
| --- | --- | --- |
| `${OBJECTID}` | 대상 객체 id | 업무 객체 이벤트 (`Modify`, `Transaction` 제외) |
| `${TYPE}`, `${NAME}`, `${REVISION}` | 대상 객체의 타입, 이름, 리비전 | 〃 |
| `${POLICY}`, `${VAULT}`, `${OWNER}` | 정책, vault, 소유자 | 〃 |
| `${USER}` | 실행한 사용자 | 업무 객체, 관계 이벤트 (`Transaction` 제외) |
| `${EVENT}` | `Promote`, `Demote`, `Create` ... | 업무 객체, 관계 이벤트 (`Modify`, `Transaction` 제외) |
| `${INVOCATION}` | 트리거 종류. `check`, `override`, `action` 가운데 하나 | 〃 |
| `${CURRENTSTATE}`, `${STATENAME}` | 현재 state (전이 전) | Promote / Demote |
| `${NEXTSTATE}` | 바뀔 state (전이 후) | Promote / Demote |
| `${AUTOPROMOTE}` | 자동 승급인지 | Promote |
| `${FROMOBJECTID}`, `${TOOBJECTID}` | 연결 양 끝의 객체 id | relationship 이벤트 |
| `${RELID}` | 연결 id | relationship 이벤트 |
| `${ATTRNAME}`, `${NEWATTRVALUE}` | 바뀌는 속성 이름, 새 값 | ModifyAttribute |
| `${PARENTEVENT}`, `${NEWRELID}` | 이 연결 이벤트를 일으킨 이벤트(`revise`, `clone`), 새로 생긴 연결의 id | 개정이나 복제로 연결이 함께 복사될 때 |
| `${TRANSHISTORY}` | 트랜잭션 동안 생긴 이력 | Modify, Transaction |

- type 과 relationship 의 `Modify`, `Transaction` 이벤트에는 위 값 대부분이 없습니다. `Modify` 는 `${ID}`(객체나 연결의 id), `${IDTYPE}`(그 id 가 객체 것인지 연결 것인지), `${TRANSHISTORY}`, `${USER}` 를 쓰고, `Transaction` 은 `${TRANSHISTORY}` 만 씁니다.

JPO 안에서 직접 읽을 수도 있습니다.

```java
String event = MqlUtil.mqlCommand(context, "get env $1", "EVENT");
String relId = PropertyUtil.getRPEValue(context, "RELID", false);
```

## 트리거끼리 값 전달하기

RPE 에 값을 넣어 두면 같은 요청에서 뒤에 실행되는 트리거가 읽을 수 있습니다. OOTB 는 "이번에는 검사하지 말라" 는 신호로 씁니다. 마지막 인자가 `false` 인 값(local)은 요청 처리가 끝나면 지워지고, `true` 인 값(global)은 지우거나 세션이 끝날 때까지 남습니다.

```java
PropertyUtil.setRPEValue(context, "MX_SKIP_PART_PROMOTE_CHECK", "true", false);
```

```java
String skip = PropertyUtil.getRPEValue(context, "MX_SKIP_PART_PROMOTE_CHECK", false);
if ("true".equals(skip)) {
    return 0;
}
```

`emxSystem.properties` 의 `emxFramework.RestoreRPE=FALSE` 라서 `emxTriggerManager` 가 트리거를 실행한 뒤 RPE 를 되돌리지 않습니다. 트리거가 끝나도 값이 남아 같은 요청의 다음 트리거가 읽게 되므로, 겹치지 않게 이름을 구체적으로 짓습니다.

## 작업을 막고 메시지 표시하기

### Check: notice 를 남기고 1 반환

OOTB 의 관용 방식입니다.

```java
public int checkDelete(Context context, String[] args) throws Exception {
    if (canDelete(context, args[0])) {
        return 0;
    }
    String msg = EnoviaResourceBundle.getProperty(context, "emxFrameworkStringResource",
            context.getLocale(), "emxFramework.MyPart.Msg.CannotDelete");
    emxContextUtil_mxJPO.mqlNotice(context, msg);
    return 1;
}
```

`emxContextUtil_mxJPO.mqlNotice` 는 `MqlUtil.mqlCommand(context, "notice $1", msg)` 한 줄입니다. 같은 클래스에 `mqlWarning` (`warning $1`), `mqlError` (`error $1`) 도 있습니다. 문구는 [문자열 리소스](/properties/string-resource) 에서 읽습니다.

### 예외 던지기

```java
throw new FrameworkException("Spec document is required.");
```

Check 에서 예외를 던지면 서버 커널이 `System Error: #5000001:` 뒤에 메시지를 붙여 반환합니다.

### 화면에 보이는 것

OOTB 라이프사이클 화면(`emxLifecycleProcess.jsp`)은 promote 실패를 이렇게 처리합니다.

| 순서 | 조건 | 보이는 메시지 |
| --- | --- | --- |
| 1 | notice 가 있음 (`MqlNoticeUtil.checkIfClientTaskMessageExists`) | 트리거가 남긴 notice |
| 2 | 오류 코드 `5000001` | 예외 메시지 (`#5000001:` 뒤) |
| 3 | 그 밖 | 공통 문구 "Promotion failed" 계열 |

Action 에서 1 을 반환하면 `emxTriggerManager` 가 `emxFramework.Trigger.emxTriggerManagerBase.TriggerFail` ("트리거 프로그램 실패") 로 예외를 던집니다. 원인을 보여 주려면 Action 에서는 1 을 반환하지 말고 **메시지를 담은 예외** 를 던집니다.

위젯의 OOTB 성숙도 창은 `1500168`, `all requirements not satisfied` 가 들어 있는 메시지를 권한 부족 메시지로 바꿔 보여 줍니다. 트리거가 막은 이유를 위젯에 보이려면 REST 를 직접 호출하고 응답의 `report[].error` 를 표시합니다 ([성숙도 변경, 개정](/rest-api/lifecycle#서버에서-일어나는-일-트리거)).

::: warning 화면이 아니라 트리거에서 막습니다
승급은 라이프사이클 화면, 작업 완료, 결재선 완료, 위젯, MQL 등 여러 경로로 일어납니다. 한 화면에서만 막으면 다른 경로로는 승급됩니다. 상태 규칙은 Check 트리거에 둡니다.
:::

## 권한과 재귀

### 슈퍼유저로 바꾸기

실행한 사용자에게 권한이 없는 객체를 바꿔야 하면 `pushContext` 로 잠깐 슈퍼유저(User Agent)가 되고, 반드시 `finally` 에서 `popContext` 로 돌아옵니다 ([슈퍼유저로 바꾸기](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext)).

```java
ContextUtil.pushContext(context);
try {
    child.setState(context, nextState);
} finally {
    ContextUtil.popContext(context);
}
```

### 같은 트리거가 다시 실행될 때

트리거 안에서 다른 객체를 바꾸면 그 객체의 트리거도 실행됩니다. 같은 policy 를 쓰는 하위 객체의 state 를 맞추는 Action 이라면 **같은 트리거가 하위 객체에 대해 다시** 실행됩니다.

이 동작은 `enovia.ini` 의 `MX_TRIGGER_RECURSION_DETECTION` 이 `Signature` 일 때의 것입니다. 공식 문서도 `emxTriggerManager` 를 쓸 때 이 값으로 두라고 안내합니다. 기본값 `name` 이면 이미 실행 중인 프로그램과 이름이 같은 것을 오류 없이 건너뛰므로, 트리거 안에서 다시 호출된 `emxTriggerManager` 가 실행되지 않습니다. 어느 값이든 결과가 같도록 아래 방법으로 다시 실행되는 것을 막습니다.

| 막는 방법 | 예 |
| --- | --- |
| `${TYPE}` 확인 | 상위 type 이 아니면 바로 `return 0` |
| RPE 플래그 | 위 `MX_SKIP_PART_PROMOTE_CHECK` 방식 |
| 이미 목표 상태면 건너뜀 | `setState` 전에 `current` 비교 |

### 트리거 끄기

```java
MqlUtil.mqlCommand(context, "trigger $1", true, "off");
try {
    ...
} finally {
    MqlUtil.mqlCommand(context, "trigger $1", true, "on");
}
```

`trigger off` 는 **모든** 트리거를 끕니다. OOTB 는 마이그레이션, 일괄 처리 같은 곳에서만 씁니다. 업무 화면 코드에서는 위의 재귀 방지 방법을 씁니다.
