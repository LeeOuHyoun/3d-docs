# 트랜잭션, 권한 전환 <Badge type="info" text="원본 분석" />

여러 변경을 한 트랜잭션으로 묶고, 로그인 사용자에게 권한이 없는 작업을 잠깐 슈퍼유저 (User Agent) 로 실행하는 방법입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다. Context 에서 꺼내는 값, 화면이 열어 주는 트랜잭션 같은 배경은 가이드 [Context, 트랜잭션, 권한 전환](/jpo/transaction-context) 에 있습니다.

샘플: [XX_UtilTransaction_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilTransaction_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 여러 변경을 한 트랜잭션으로 묶기 | [`ContextUtil.startTransaction(context, true)`, `commitTransaction`, `abortTransaction`](#여러-변경을-한-트랜잭션으로-묶기) |
| 트랜잭션 중인지 확인하기 | [`ContextUtil.isTransactionActive(context)`](#트랜잭션-중인지-확인하기) |
| 트랜잭션 안에서 일부만 되돌리기 | [`ContextUtil.setSavePoint(context, name)`, `abortSavePoint`](#트랜잭션-안에서-일부만-되돌리기) |
| 권한이 없는 작업을 슈퍼유저로 실행하기 | [`ContextUtil.pushContext(context)`, `popContext`](#권한이-없는-작업을-슈퍼유저로-실행하기) |
| 정해 둔 다른 사용자로 바꿔 실행하기 | [`ContextUtil.pushContext(context, user, null, null)`](#다른-사용자로-바꾸기) |
| 슈퍼유저로 바꾼 뒤 실제 사용자 알아내기 | [`PropertyUtil.getRPEValue(context, ContextUtil.MX_LOGGED_IN_USER_NAME, true)`](#바꾸기-전-사용자-알아내기) |
| context 를 받지 못한 코드에서 실행하기 | [`ContextUtil.runInAnonymousContext(callable)`](#context-없이-실행하기) |

## 여러 변경을 한 트랜잭션으로 묶기

값을 둘 이상 바꾸거나, 만들고 연결하는 것처럼 여러 변경이 함께 성공하거나 함께 취소되어야 할 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `ContextUtil.startTransaction(context, true)` | `true`: 쓰기 트랜잭션. `false`: 읽기 전용 | `boolean`. 새로 시작했거나, `ContextUtil` 로 이미 열려 있어 횟수만 늘렸으면 `true`. 다른 방법으로 연 트랜잭션이 있어 아무것도 하지 않았으면 `false` |
| `ContextUtil.commitTransaction(context)` | 없음 | `void`. 가장 바깥에서 호출한 한 번만 실제로 확정 |
| `ContextUtil.abortTransaction(context)` | 없음 | `void`. 가장 바깥에서 호출한 한 번만 실제로 되돌림. 예외를 던지지 않음 |

```java
ContextUtil.startTransaction(context, true);
try {
    part.setAttributeValue(context, attrStatus, "Approved");
    doc.setAttributeValue(context, attrStatus, "Approved");
    ContextUtil.commitTransaction(context);
} catch (Exception e) {
    ContextUtil.abortTransaction(context);
    throw e;
}
```

`ContextUtil` 은 트랜잭션을 몇 번 열었는지 세어 두고, 가장 바깥 한 쌍만 실제로 시작하고 끝냅니다.

| 상황 | `startTransaction` | `commitTransaction` | `abortTransaction` |
| --- | --- | --- | --- |
| 트랜잭션 없음 | 서버에서 시작, 횟수 1 | 횟수 1 → 0, 서버에서 확정 | 횟수 1 → 0, 서버에서 되돌림 |
| `ContextUtil` 로 연 트랜잭션 안 (횟수 n) | 횟수만 n+1 | 횟수만 1 줄임 | 횟수만 1 줄임 |
| 다른 방법으로 연 트랜잭션 안 (횟수 0) | 아무것도 안 하고 `false` | 아무것도 안 함 | 아무것도 안 함 |

- 예외가 나면 `catch` 에서 `abortTransaction` 을 호출하고 예외를 **다시 던집니다**. 안쪽의 abort 는 횟수만 줄이므로, 바깥이 예외를 받아 abort 해야 실제로 되돌아갑니다. 서버 오류가 아닌 예외를 바깥에서 삼키고 commit 하면 안쪽 변경까지 확정될 수 있습니다.
- 트랜잭션 안에서 서버 오류가 한 번이라도 나면, 그 예외를 잡고 넘어가도 확정할 수 없습니다. 이때 가장 바깥 `commitTransaction` 은 `Failed to commit` (한국어로는 `확약하지 못함`) 메시지의 `FrameworkException` 을 던지고 **횟수를 줄이지 않습니다**. 위 예제처럼 `catch` 에서 `abortTransaction` 을 호출해야 횟수가 0 이 되고 실제로 되돌아갑니다. 실패한 작업만 되돌리고 나머지를 확정하려면 [저장점](#트랜잭션-안에서-일부만-되돌리기) 을 씁니다.
- 이미 열린 트랜잭션 안에서는 두 번째 인자를 다시 보지 않습니다. 바깥이 읽기 전용 (`false`) 으로 열었으면 안쪽에서 `true` 로 호출해도 쓰기 트랜잭션으로 바뀌지 않습니다.
- 횟수는 그 `Context` 객체에 붙어 있습니다. 같은 `context` 로 시작하고 끝냅니다.
- 화면 처리 JSP 나 Check 트리거처럼 이미 트랜잭션이 열린 상태에서 JPO 가 호출되는 경우는 [가이드](/jpo/transaction-context#ui-가-열어-주는-트랜잭션) 를 봅니다.
- 서버는 가장 바깥에서만 호출합니다. `startTransaction` 은 상태 확인 한두 번과 시작, `commitTransaction` 은 상태 확인 한 번과 확정, `abortTransaction` 은 되돌리기 한 번입니다. 안쪽 호출은 횟수만 바꿉니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| [`part.startTransaction(context, update)`](/jpo/api/domain-object#starttransaction), [`commitTransaction`](/jpo/api/domain-object#committransaction), [`abortTransaction`](/jpo/api/domain-object#aborttransaction) <Badge type="warning" text="폐기" /> | 폐기. `DomainObject` 인스턴스 메서드로, 안에서 `ContextUtil` 의 같은 메서드를 그대로 호출 |
| `ContextUtil.startTransaction(context, update, historyOff)` | 세 번째 값이 `true` 면 이 트랜잭션 동안 이력을 남기지 않음. OOTB 에서 쓰지 않음 |
| `context.start(true)`, `context.commit()`, `context.abort()` | `ContextUtil` 의 횟수에 잡히지 않음. `ContextUtil` 로 연 트랜잭션 안에서 호출하면 횟수와 실제 상태가 어긋남. OOTB 에서 드물게 씀 |
| MQL `start transaction`, `commit transaction`, `abort transaction` | 위와 같이 횟수에 잡히지 않음. OOTB 에서 쓰지 않음 |

## 트랜잭션 중인지 확인하기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `ContextUtil.isTransactionActive(context)` | 없음 | `boolean`. 서버에 트랜잭션이 열려 있으면 `true`. 누가 열었는지는 보지 않음 |

```java
boolean inTransaction = ContextUtil.isTransactionActive(context);
```

- `startTransaction` 이 안에서 이 확인을 하므로, 시작 전에 따로 호출할 필요는 없습니다.
- 서버를 한두 번 호출합니다. 실패하면 `FrameworkException` 이 납니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `context.isTransactionActive()` | 같은 확인. `ContextUtil.isTransactionActive` 가 안에서 이것을 먼저 호출하고, `false` 면 MQL `print transaction` 으로 한 번 더 확인함 |

## 트랜잭션 안에서 일부만 되돌리기

트랜잭션 안에 저장점 (savepoint) 을 만들고, 나중에 그 저장점 뒤의 변경만 되돌립니다. [여러 변경을 한 트랜잭션으로 묶기](#여러-변경을-한-트랜잭션으로-묶기) 예제의 `try` 안에서 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `ContextUtil.setSavePoint(context, name)` | `name`: 저장점 이름. 영문자, 숫자, `_` 로 30 자까지 | `void`. MQL `set transaction savepoint $1` 실행 |
| `ContextUtil.abortSavePoint(context, name)` | `name`: 되돌아갈 저장점 이름 | `void`. MQL `abort transaction $1` 실행 |

```java
ContextUtil.setSavePoint(context, "BeforeDocument");
try {
    doc.setAttributeValue(context, attrStatus, "Approved");
} catch (Exception e) {
    ContextUtil.abortSavePoint(context, "BeforeDocument");
}
```

- 위 예제는 문서를 바꾸다 실패하면 문서의 변경만 되돌리고, 앞에서 바꾼 부품은 그대로 둔 채 계속합니다.
- 저장점은 실패할 수 있는 작업 **앞에** 만듭니다. 이미 오류가 난 트랜잭션에는 만들 수 없습니다 ([트랜잭션](/schema/api/session#트랜잭션)).
- 저장점으로 되돌려도 `ContextUtil` 의 횟수는 그대로입니다. 마지막에 `commitTransaction` 을 호출해야 남은 변경이 확정됩니다.
- 여러 객체를 한꺼번에 승급 (promote) 하는 OOTB 화면 (`emxMassPromoteDemoteProcess.jsp`) 도 이렇게 합니다. 객체마다 저장점을 만들어 승급에 실패한 객체만 되돌리고, 마지막에 나머지를 한 번에 확정합니다.
- 실패하면 MQL 오류로 `FrameworkException` 이 납니다 ([MQL 실행, 환경 변수](/jpo/api/util/mql)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| [`DomainObject.setSavePoint(context, name)`](/jpo/api/domain-object#setsavepoint) <Badge type="warning" text="폐기" /> | 폐기. 안에서 `ContextUtil.setSavePoint` 를 그대로 호출 |
| `MqlUtil.mqlCommand(context, "set transaction savepoint $1", name)`, `"abort transaction $1"` | `ContextUtil` 이 안에서 실행하는 명령 그대로 |

## 권한이 없는 작업을 슈퍼유저로 실행하기

로그인 사용자에게 권한이 없는 작업 (시스템이 관리하는 속성 수정, 다른 사람의 객체 연결 ...) 을 잠깐 슈퍼유저 (User Agent) 로 실행합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `ContextUtil.pushContext(context)` | 없음 | `void`. 지금 사용자를 쌓아 두고 User Agent (`person_UserAgent`) 로 바꿈 |
| `ContextUtil.popContext(context)` | 없음 | `void`. 바로 전 사용자로 되돌림. 꼭 `finally` 에서 호출 |

```java
String user = context.getUser();
ContextUtil.pushContext(context);
try {
    part.setAttributeValue(context, attrStatus, "Checked by " + user);
} finally {
    ContextUtil.popContext(context);
}
```

- push 와 pop 은 같은 수만큼 짝을 맞춥니다. 두 번 push 하면 두 번 pop 해야 처음 사용자로 돌아옵니다.
- push 안에서는 `context.getUser()` 가 User Agent 를 반환합니다. 실제 사용자 이름은 위처럼 push 전에 담아 둡니다. `PersonUtil` 처럼 `context.getUser()` 로 사용자를 정하는 메서드도 User Agent 기준이 됩니다 ([사용자, 조직, 보안 컨텍스트](/jpo/api/util/person)).
- push 없이 pop 하면 `The context has not been saved -use pushContext prior to calling popContext method` 메시지의 `FrameworkException` 이 납니다. pop 안에서 난 다른 오류도 모두 이 메시지로 바뀌고 원래 오류는 남지 않습니다. 한국어 메시지는 `컨텍스트가 저장되었습니다.` 로 시작해 뜻이 반대로 번역되어 있습니다.
- push 안에서 호출한 다른 JPO, MQL 도 User Agent 로 실행됩니다 (같은 `context`).
- MQL 명령 하나만 바꿔 실행하려면 `MqlUtil.mqlCommand(context, cmd, true, values...)` 를 씁니다 ([MQL 실행, 환경 변수](/jpo/api/util/mql)).
- push 한 번에 서버를 두 번에서 네 번, pop 한 번에 한두 번 호출합니다. 여러 객체를 처리할 때는 반복문 안이 아니라 바깥에서 한 번만 바꿉니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| [`DomainObject.pushContext(context)`](/jpo/api/domain-object#pushcontext), [`DomainObject.popContext(context)`](/jpo/api/domain-object#popcontext) <Badge type="warning" text="폐기" /> | 폐기, protected. 안에서 `ContextUtil` 의 같은 메서드를 그대로 호출 |
| `ContextUtil.pushContext(context, PropertyUtil.getSchemaProperty(context, "person_UserAgent"), DomainConstants.EMPTY_STRING, DomainConstants.EMPTY_STRING)` | 같은 User Agent 로 바뀜. 인자만 길어짐. OOTB 에서 많이 씀 |
| `ContextUtil.pushContext(context, null, null, null)` | 같은 User Agent 로 바뀜 |
| MQL `push context`, `pop context` | `ContextUtil` 이 쌓는 목록에 남지 않아 `popContext` 로 되돌릴 수 없음. OOTB 에서 드물게 씀 |
| `emxContextUtil_mxJPO` 의 `pushContext(context, args)`, `popContext(context, args)` | MQL 프로그램에서 호출하는 JPO 메서드. 안에서 `ContextUtil.pushContext(context, user, password, vault)`, `ContextUtil.popContext(context)` 를 호출 |

## 다른 사용자로 바꾸기

User Agent 가 아닌 정해 둔 사용자로 바꿔 실행합니다. OOTB 는 접근 권한을 줄 때 이렇게 합니다. 권한을 준 사람 (grantor) 으로 기록될 전용 사용자 (`DomainConstants.PERSON_WORKSPACE_ACCESS_GRANTOR` 등) 로 바꾼 뒤 권한을 줍니다 ([소유권 공유, 접근 권한](/jpo/api/util/access)).

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `ContextUtil.pushContext(context, user, null, null)` | `user`: 바꿀 사용자 이름. 비우면 User Agent. 비밀번호와 vault 는 보통 `null` | `void`. 되돌릴 때는 같은 `ContextUtil.popContext(context)` |

| 전달한 값 | 동작 |
| --- | --- |
| `password` 가 비었음 (`null`, `""`, 공백, `"null"`) | 먼저 User Agent 로 바꾼 뒤, `user` 가 User Agent 가 아니면 그 사용자로 비밀번호 없이 다시 바꿈 |
| `password` 가 있음 | 그 사용자와 비밀번호로 바로 바꿈 |
| `user` 가 비었음 | User Agent 와 그 비밀번호로 바꿈. 전달한 `password` 는 쓰지 않음 |
| `vault` 가 `null` | 지금 context 의 vault 를 그대로 씀 |

```java
ContextUtil.pushContext(context, DomainConstants.PERSON_WORKSPACE_ACCESS_GRANTOR, null, null);
try {
    MqlUtil.mqlCommand(context, "modify bus $1 grant $2 access $3,$4", objectId, "userB", "read", "show");
} finally {
    ContextUtil.popContext(context);
}
```

- 위 예제는 사용자 `userB` 에게 이 객체를 볼 권한을 줍니다. MQL `grant` 는 명령을 실행한 사용자를 준 사람으로 기록하므로, 누가 실행해도 준 사람은 `Workspace Access Grantor` 로 남습니다 ([위임](/schema/api/access#위임)).
- 비밀번호 없이 다른 사용자로 바꿀 수 있는 것은 User Agent 로 먼저 바꾼 뒤 그 권한으로 바꾸기 때문입니다.
- push 와 pop 의 짝을 맞추는 방법과 예외 메시지는 [권한이 없는 작업을 슈퍼유저로 실행하기](#권한이-없는-작업을-슈퍼유저로-실행하기) 와 같습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| [`DomainObject.pushContext(context, user, password, vault)`](/jpo/api/domain-object#pushcontext) <Badge type="warning" text="폐기" /> | 폐기, protected. 안에서 그대로 호출 |
| `context.resetContext(user, password, vault)` | 바꾸기 전 사용자를 쌓지 않아 `popContext` 로 돌아갈 수 없음 |

## 바꾸기 전 사용자 알아내기

슈퍼유저로 실행 중인 코드 (push 한 뒤 호출된 트리거, 다른 JPO) 에서 실제 로그인 사용자를 알아야 할 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PropertyUtil.getRPEValue(context, ContextUtil.MX_LOGGED_IN_USER_NAME, true)` | `ContextUtil.MX_LOGGED_IN_USER_NAME`: 상수 `"MX_LOGGED_IN_USER_NAME"`. `true`: global 환경 변수 | `String`. `pushContext` 가 남긴 사용자 이름 |

```java
String loggedInUser = PropertyUtil.getRPEValue(context, ContextUtil.MX_LOGGED_IN_USER_NAME, true);
```

- `pushContext` 는 이 global 환경 변수가 비어 있을 때 (`null`, `""`, `"null"`) 만 바꾸기 전 사용자 이름을 넣습니다. `popContext` 는 지우지 않습니다. 한 번 들어간 뒤의 push 는 값을 바꾸지 않습니다.
- 그래서 이 값은 그 세션에서 처음 push 했을 때의 사용자입니다. 처음 push 가 이미 User Agent 상태에서 일어났으면 User Agent 가 들어 있을 수 있어, OOTB 는 값이 User Agent 인 경우를 따로 처리합니다 (emxCommonCompleteTaskBase_mxJPO, emxRouteBase_mxJPO).
- 같은 메서드 안이라면 push 전에 `context.getUser()` 를 변수에 담아 두는 쪽이 확실합니다.
- 환경 변수 읽기 자체는 [MQL 실행, 환경 변수](/jpo/api/util/mql) 를 봅니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PropertyUtil.getGlobalRPEValue(context, ContextUtil.MX_LOGGED_IN_USER_NAME)` | 안에서 `getRPEValue(context, name, true)` 를 그대로 호출. OOTB 가 주로 쓰는 형태 |

## context 없이 실행하기

Context 를 인자로 받지 못한 코드 (표 정렬용 비교 클래스의 기본 생성자 같은 곳) 에서 MQL 이나 조회를 해야 할 때 씁니다. JPO 메서드는 받은 `context` 를 쓰면 되므로 쓸 일이 거의 없습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `ContextUtil.runInAnonymousContext(callable)` | `callable`: `ContextUtil.Callable` 을 구현한 객체. 실행할 코드를 `call(Context ctx)` 안에 적고, 그 안에서는 전달받은 `ctx` 를 씀 | `Object`. `call` 이 반환한 값. 예외는 `FrameworkException` 으로 감쌈 |

```java
String runAs = (String) ContextUtil.runInAnonymousContext(new ContextUtil.Callable() {
    public Object call(Context ctx) throws Exception {
        return ctx.getUser();
    }
});
```

- JPO 를 실행 중인 스레드에서는 새 context 를 만들지 않고 **그 JPO 가 받은 context** 를 전달합니다. 이름과 달리 로그인 사용자 그대로입니다.
- 그 밖의 스레드에서는 사용자 없이 `new Context("", host)` 로 서버에 연결하고, `call` 이 끝나면 (예외가 나도) 연결을 닫습니다. 공식 Javadoc 에 따르면 사용자 없는 context 로는 property 를 읽는 정도만 할 수 있습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `ContextUtil.getAnonymousContext()` <Badge type="warning" text="폐기" /> | 폐기. 얻은 context 를 반환하기만 하고 닫지 않음. JPO 스레드에서는 JPO 의 context 를 반환하므로 다 쓰고 닫으면 JPO 의 context 가 닫힘 |
| `PropertyUtil.getAnonymousContext()` | 안에서 폐기된 `ContextUtil.getAnonymousContext()` 를 호출하고, 예외는 출력만 하고 `null` 을 반환함 |
| `PropertyUtil.shutDownAnonymousContext(ctx)` | `ctx.shutdown()` 만 하고 `null` 을 반환함. JPO 의 context 를 전달하면 그것을 닫음 |

## 샘플 JPO

[XX_UtilTransaction_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilTransaction_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `setStatusTogether` | `objectId`, `documentId`, `status` | 없음 | **데이터를 바꿈.** 두 객체의 속성을 한 트랜잭션으로 바꾸고 실패하면 되돌리기 ([여러 변경을 한 트랜잭션으로 묶기](#여러-변경을-한-트랜잭션으로-묶기)) |
| `isInTransaction` | 없음 | `Boolean` | 트랜잭션 중인지 ([트랜잭션 중인지 확인하기](#트랜잭션-중인지-확인하기)) |
| `setCheckedByAsSystem` | `objectId` | 없음 | **데이터를 바꿈.** 실제 사용자 이름을 담아 두고 User Agent 로 속성 바꾸기 ([권한이 없는 작업을 슈퍼유저로 실행하기](#권한이-없는-작업을-슈퍼유저로-실행하기)) |
| `getUserDuringPush` | `userName` (비우면 User Agent) | `Map` (`before`, `during`, `loggedIn`, `after`) | push 전, 중, 후의 `context.getUser()` 와 `MX_LOGGED_IN_USER_NAME` ([다른 사용자로 바꾸기](#다른-사용자로-바꾸기), [바꾸기 전 사용자 알아내기](#바꾸기-전-사용자-알아내기)) |

::: details XX_UtilTransaction_mxJPO.java

<<< @/../JPOSample/util/XX_UtilTransaction_mxJPO.java

:::

::: warning
샘플의 타입, 관계, 속성 이름은 예시입니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `ContextUtil` | `setAttribute`, `getAttribute`, `removeAttribute` | 내부용 |
| `ContextUtil` | `restoreContext` | 내부용 |
| `ContextUtil` | `clearAgentCache` | 내부용 |
| `ContextUtil` | `getSuperUserName` (protected, 폐기) | 내부용 |
:::
