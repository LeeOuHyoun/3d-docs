# Context, 트랜잭션, 권한 전환 <Badge type="info" text="원본 분석" />

`Context` 는 서버에 접속한 세션 하나를 나타내는 객체입니다. 지금 사용자, 보안 컨텍스트, 진행 중인 트랜잭션이 여기에 들어 있습니다. JPO 메서드는 항상 이 객체를 첫 인자로 받습니다. 이 페이지는 Context 에서 꺼내 쓰는 값, 트랜잭션 (`ContextUtil.startTransaction`), 슈퍼유저 (User Agent) 로 잠시 바꾸기 (`pushContext` / `popContext`) 를 정리합니다.

샘플: [XX_MyPartAction_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartAction_mxJPO.java) (startTransaction / commit / abort, pushContext / popContext)

## Context 에서 얻는 값

| 메서드 | 값 |
| --- | --- |
| `context.getUser()` | 지금 사용자의 로그인 아이디. `pushContext` 중이면 바뀐 사용자 |
| `context.getRole()` | 현재 보안 컨텍스트. `ctx::역할.조직.협업 공간` 형태 ([형식](/rest-api/security-context#형식)). `PersonUtil.getActiveSecurityContext(context)` 는 여기서 `ctx::` 를 뗀 값 |
| `context.getLocale()` | 사용자의 `Locale`. 다국어 문구를 읽을 때 씀 |
| `context.getLocale().getLanguage()` | 언어 코드 (`ko`, `en` ...). `context.getSession().getLanguage()` 는 `ko-KR,ko;q=0.9` 같은 브라우저 헤더 값이 그대로 올 수 있어 쓰지 않음 |
| `context.getVault().getName()` | 기본 vault |
| `context.isConnected()` | <Badge type="warning" text="폐기" /> 늘 `true` 라 새 코드에서는 호출할 필요 없음. OOTB `mxMain` 첫 줄에 보이는 확인 |
| `context.isTransactionActive()` | 트랜잭션 진행 중인지 |
| `context.getApplication()` | <Badge type="warning" text="폐기" /> 늘 `"VPLM"`. 대신 쓸 메서드 없음 |
| `context.getClientTasks()` | 쌓인 `notice` / `error` 메시지 ([MqlUtil](/jpo/mql-util#사용자에게-메시지-보내기)) |

- 로그인 사용자의 Person 객체 id, 전체 이름, 역할, 조직, 보안 컨텍스트는 `PersonUtil` 로 얻습니다 ([현재 사용자](/jpo/utils#현재-사용자)).
- JSP 에서는 공통 include (`emxNavigatorInclude.inc` 등) 가 `context` 변수를 만들어 둡니다. 직접 얻을 때는 `Framework.getFrameContext(session)` 를 씁니다.
- Context 를 static 변수나 캐시에 담아 두지 않습니다. 요청마다 사용자와 트랜잭션이 다르기 때문입니다.

## 트랜잭션

트랜잭션은 여러 변경을 한 묶음으로 처리하는 단위입니다. 묶음 전체를 확정 (commit) 하거나 전체를 되돌립니다 (abort). 여러 객체를 함께 바꿀 때, 하나라도 실패하면 전부 되돌려야 하는 작업을 트랜잭션으로 묶습니다.

```java
ContextUtil.startTransaction(context, true);
try {
    DomainObject doc = DomainObject.newInstance(context);
    doc.createObject(context, typeDoc, null, null, null, null);
    DomainRelationship.connect(context, part, relName, doc);
    ContextUtil.commitTransaction(context);
} catch (Exception e) {
    ContextUtil.abortTransaction(context);
    throw e;
}
```

| 메서드 | 설명 |
| --- | --- |
| `startTransaction(context, true)` | 쓰기 트랜잭션 시작. `false` 를 주면 읽기 전용 |
| `commitTransaction(context)` | 확정 |
| `abortTransaction(context)` | 되돌리기 |
| `isTransactionActive(context)` | 진행 중인지 |
| `setSavePoint(context, name)` / `abortSavePoint(context, name)` | 저장점을 만들고, 그 저장점 뒤에 바꾼 것만 되돌림. 생성 화면이 `"CreateObject"` 저장점을 씀 |

### 중첩 호출은 참조 카운트로 처리

`ContextUtil` 은 트랜잭션을 몇 번 열었는지 context 에 세어 둡니다. **가장 바깥 한 쌍만 실제로 시작 / 확정** 합니다.

| 상황 | `startTransaction` | `commitTransaction` | `abortTransaction` |
| --- | --- | --- | --- |
| 아무 트랜잭션 없음 | 실제 시작, 카운트 1 | 카운트 1 → 실제 commit | 카운트 1 → 실제 abort |
| `ContextUtil` 로 이미 시작됨 (카운트 n) | 카운트만 n+1 | 카운트만 -1 | 카운트만 -1 |
| 다른 곳에서 이미 시작됨 (카운트 0, 트랜잭션 활성) | 아무것도 안 하고 `false` 반환 | 아무것도 안 함 | 아무것도 안 함 |

::: warning 안쪽 abort 만으로는 되돌아가지 않습니다
안쪽에서 `abortTransaction` 을 호출해도 카운트만 줄어듭니다. 바깥에서 예외를 잡고 `commitTransaction` 을 호출하면 안쪽 변경까지 확정될 수 있습니다. 안쪽에서 실패하면 **예외를 다시 던져** 바깥도 abort 하게 합니다.
:::

::: warning commit 이 실패할 수 있습니다
가장 바깥 `commitTransaction` 은 먼저 MQL `print transaction` 으로 상태를 확인합니다. 트랜잭션 중간에 MQL 오류가 나서 "aborting" 상태면 `emxFramework.ContextUtil.ErrorCommit` 메시지의 `FrameworkException` 을 던집니다 (쓰기 트랜잭션일 때). 이때 열린 횟수를 줄이지 않으므로 catch 에서 꼭 `abortTransaction` 을 호출합니다. catch 에서 오류를 삼키고 계속 진행하면 이 지점에서 실패합니다. 실패한 작업만 되돌리고 계속하려면 [저장점](/jpo/api/util/transaction#트랜잭션-안에서-일부만-되돌리기) 을 씁니다.
:::

### UI 가 열어 주는 트랜잭션

아래 경우에는 화면 처리 JSP 가 이미 트랜잭션을 열어 둔 상태에서 JPO 를 호출합니다. JPO 에서 `startTransaction` 을 호출해도 카운트만 늘어나고, 예외를 던지면 화면 처리 전체가 abort 됩니다.

| 화면 | 처리 JSP | 안에서 호출되는 JPO |
| --- | --- | --- |
| 생성 폼 | `emxCreateProcess.jsp` | `createJPO`, 연결, `postProcessJPO` |
| 편집 폼 | `emxFormEditProcess.jsp` | 필드별 `Update Function`, `postProcessJPO` |

[트리거](/trigger/) JPO 는 종류에 따라 다릅니다.

- **Check** 는 이벤트의 트랜잭션 안에서 실행됩니다. 트랜잭션을 따로 열 필요가 없습니다. 이벤트를 막으려면 `1` 을 반환합니다.
- **Action** 은 이벤트의 트랜잭션이 커밋된 뒤에 실행됩니다. 여러 객체를 함께 바꾸면 트랜잭션을 직접 엽니다. 이벤트를 일으킨 쪽이 바깥에서 트랜잭션을 열어 두었으면 Action 도 그 트랜잭션 안에서 실행됩니다.

## 슈퍼유저로 바꾸기 (pushContext)

로그인한 사용자에게 권한이 없는 작업 (시스템이 관리하는 속성 수정, 다른 사람의 객체 연결 ...) 을 잠시 슈퍼유저 (User Agent) 로 실행합니다.

```java
ContextUtil.pushContext(context);
try {
    DomainObject.newInstance(context, objectId).setAttributeValue(context, attrName, value);
} finally {
    ContextUtil.popContext(context);
}
```

| 호출 | 바뀌는 사용자 |
| --- | --- |
| `ContextUtil.pushContext(context)` | User Agent (`person_UserAgent`) |
| `ContextUtil.pushContext(context, user, password, vault)` | 지정한 사용자. `user` 가 비면 User Agent |
| `ContextUtil.pushContext(context, PropertyUtil.getSchemaProperty(context, "person_UserAgent"), DomainConstants.EMPTY_STRING, DomainConstants.EMPTY_STRING)` | User Agent. 인자 없는 `pushContext(context)` 와 같음. OOTB 에 흔한 형태 |
| `ContextUtil.popContext(context)` | 바로 전 사용자로 복귀 |

- 바꾸기 전 사용자를 context 의 `"context-stack"` 에 쌓습니다. `push` 를 두 번 하면 `pop` 도 두 번 해야 합니다.
- global [RPE](/jpo/mql-util#환경-변수-rpe) 변수 `MX_LOGGED_IN_USER_NAME` 이 비어 있을 때만 지금 사용자의 로그인 아이디를 넣습니다. `popContext` 는 이 값을 지우지 않으므로 그 세션에서 처음 바꿀 때의 사용자가 남습니다. 슈퍼유저로 실행 중인 트리거에서 실제 사용자를 알아야 할 때 이 값을 읽습니다 (`PropertyUtil.getRPEValue(context, "MX_LOGGED_IN_USER_NAME", true)`).
- MQL 명령 하나만 슈퍼유저로 실행하려면 `MqlUtil.mqlCommand(context, cmd, true, ...)` 를 씁니다 ([MqlUtil](/jpo/mql-util#boolean-인자)).

::: warning popContext 는 꼭 finally 에서
`pushContext` 뒤에 예외가 나서 `popContext` 를 호출하지 못하면, 그 요청의 나머지 처리가 슈퍼유저로 실행됩니다. 이력 (history) 의 사용자도 User Agent 로 남습니다. OOTB 도 대부분 `finally` 에서 `popContext` 를 호출해 짝을 맞춥니다.
:::

::: warning pushContext 중에는 context.getUser() 가 바뀝니다
`pushContext` 안에서 `context.getUser()` 는 User Agent 를 반환합니다. 소유자 지정, 메일 수신자처럼 실제 사용자가 필요하면 push 전에 변수에 담아 둡니다.
:::

## 다른 사용자 / 다른 JPO 호출과 context

- `JPO.invoke(context, ...)` 로 다른 JPO 를 호출하면 **같은 context** 를 전달합니다. 같은 사용자, 같은 트랜잭션입니다.
- `pushContext` 안에서 다른 JPO 를 호출하면 그 JPO 도 슈퍼유저로 실행됩니다.
- Context 를 받지 못한 코드에서는 `ContextUtil.runInAnonymousContext` 로 로그인 사용자 없이 실행할 수 있습니다. JPO 안에서 호출하면 새 context 를 만들지 않고 JPO 가 받은 context 를 그대로 씁니다. `getAnonymousContext` 는 폐기되었습니다 ([트랜잭션, 권한 전환](/jpo/api/util/transaction)).
