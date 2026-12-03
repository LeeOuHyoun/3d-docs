# Context 메서드 사양 <Badge type="info" text="원본 분석" />

`matrix.db.Context` 는 JPO 메서드가 첫 인자로 받는 로그인 세션입니다. 이 페이지는 다른 페이지에 없는 `Context` 메서드 (custom data, 작업 폴더, 회사, 시간대) 와 폐기 메서드를 **하는 일, 넘기는 값, 돌려받는 것** 으로 정리합니다. 사용자, 보안 컨텍스트, vault, 언어, 트랜잭션은 [다른 페이지에 있는 메서드](#다른-페이지에-있는-메서드) 를 봅니다.

::: info 근거
enovia2025 `3dspace/WEB-INF/lib/eMatrixServletRMI.jar` 의 `Context` class 파일을 `javap` 로 읽어 시그니처, 폐기 표시 (`Deprecated`), 동작을 확인했습니다. 다룬 범위는 OOTB JPO (`emx*`, `ENO*`) 가 `context.` 로 부르는 메서드 가운데 다른 페이지에 없는 것입니다. 값은 대부분 세션 (`com.matrixone.jdl.MatrixSession`) 이나 서버 context 에서 오므로, 서버 안의 동작으로 정할 수 없는 것은 "검증 필요" 로 표시했습니다. 예제와 샘플은 같은 jar 로 컴파일해 확인했고, 서버에서 실행해 보지는 않았습니다.
:::

샘플: [XX_ContextApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_ContextApi_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 먼저 알아 둘 것

### 클래스 모양

| 항목 | 내용 |
| --- | --- |
| 패키지 | `matrix.db` (eMatrixServletRMI.jar) |
| 구현 | `java.io.Serializable`, `java.lang.AutoCloseable` |
| 세션 | `getUser()`, `getLocale()`, `getTenant()`, `getTimezone()` 같은 값은 `getSession()` 이 돌려주는 세션 (`com.matrixone.jdl.MatrixSession`) 에서 읽습니다. 이 세션 클래스는 Javadoc 범위 밖입니다 |
| 예외 | `matrix.util.MatrixException`. custom data 를 읽는 `getCustomData` 는 `RuntimeException` |

### 다른 페이지에 있는 메서드

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| 로그인 사용자 이름 | `context.getUser()` | [로그인 사용자 이름](/jpo/api/util/person#로그인-사용자-이름) |
| 지금 보안 컨텍스트 | `PersonUtil.getActiveSecurityContext(context)`. `context.getRole()` 은 앞에 `ctx::` 가 붙은 원래 값 | [지금 보안 컨텍스트](/jpo/api/util/person#지금-보안-컨텍스트) |
| 로그인 vault | `context.getVault().getName()` | [vault](/jpo/api/util/person#vault) |
| 사용자의 언어 | `context.getLocale()`, `context.getSession().getLanguage()` | [언어 얻기](/jpo/api/util/resource#언어-얻기) |
| 역할을 가졌는지 확인 | `PersonUtil.hasAssignment(context, role)` | [역할을 가졌는지 확인](/jpo/api/util/person#역할을-가졌는지-확인) |
| 트랜잭션 | `context.start(true)`, `context.commit()`, `context.abort()`, `context.isTransactionActive()` | [트랜잭션](/jpo/api/util/transaction) |
| 다른 사용자로 바꾸기 | `ContextUtil.pushContext(context)` | [슈퍼유저로 바꾸기](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) |

### 표시

| 표시 | 뜻 |
| --- | --- |
| <Badge type="warning" text="폐기" /> | class 파일에 `Deprecated` 가 붙은 메서드. 2025 jar 에서도 불리지만 아래에 적은 대로 동작합니다 |
| <Badge type="danger" text="검증 필요" /> | 원본으로 확인하지 못한 동작 |

### 표 읽는 법

- **형태** 열의 `context` 는 JPO 메서드가 받은 `Context` 입니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| 회사 (tenant) 이름 | `context.getTenant()` | [getTenant](#gettenant) |
| 세션의 시간대 | `context.getTimezone()` | [getTimezone](#gettimezone) |
| 이어서 도는 코드에 값 넘기기 | `context.setCustomData(name, value)` | [setCustomData](#setcustomdata) |
| 넘겨받은 값 읽기 | `context.getCustomData(name)` | [getCustomData](#getcustomdata) |
| 넘긴 값 지우기 | `context.removeFromCustomData(name)` | [removeFromCustomData](#removefromcustomdata) |
| 서버에 파일을 둘 작업 폴더 만들기 | `context.createWorkspace()` | [createWorkspace](#createworkspace) |
| 작업 폴더 지우기 | `context.deleteWorkspace()` | [deleteWorkspace](#deleteworkspace) |

## 회사, 시간대

### getTenant

세션의 tenant 이름을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.getTenant()` | 없음 | `String`. 세션의 tenant 이름. 없으면 `""` |

- 서버에 가지 않고 세션에 담긴 값을 돌려줍니다.
- OOTB 서버 캐시는 이 값이 비어 있으면 `_GLOBAL_NO_TENANT_` 로 바꿔 씁니다 ([서버 전체 캐시](/jpo/api/util/etc#서버-전체-캐시)).

### getTimezone

세션의 시간대를 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.getTimezone()` | 없음 | `String`. 세션의 시간대. 세션에 없으면 서버 JVM 의 기본 시간대 id (`TimeZone.getDefault().getID()`) |

- `context.getSession().getTimezone()` 과 같은 값입니다. OOTB 는 주로 이 긴 형태를 `TimeZone.getTimeZone(...)` 에 넘겨 씁니다.
- 세션에 들어 있는 값의 모양 (예: `Asia/Seoul`) 은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.

::: info 근거
eMatrixServletRMI.jar `Context` 바이트코드. `getTenant()`, `getTimezone()` 은 `getSession()` 의 `MatrixSession.getTenant()`, `getTimezone()`. `getSession()` 은 `getSession(false, false)` (세션이 있으면 그 세션). `MatrixSession.getTenant()` 는 `_tenant` 칸 (`null` 이면 `""`), `getTimezone()` 은 `_timezone` 칸 (`null` 이면 `TimeZone.getDefault().getID()`). OOTB 예: emxCommonDocumentBase_mxJPO.java:2223 (`context.getTenant()`), emxTemplateDrivenDashboardBase_mxJPO.java:1923 (`context.getTimezone()`), emxGateReportBase_mxJPO.java:918 (`TimeZone.getTimeZone(context.getSession().getTimezone())`)
:::

## custom data

context 에 이름 → 값 (문자열) 을 붙여 두는 곳입니다. 값은 서버의 context 에 저장되므로, 같은 context 로 이어서 도는 다른 메서드가 읽을 수 있습니다. OOTB 는 다른 처리를 부르기 직전에 표시를 넣고 `finally` 에서 지웁니다.

```java
context.setCustomData("XX_SKIP_CHECK", "TRUE");
try {
    part.promote(context);
} finally {
    context.removeFromCustomData("XX_SKIP_CHECK");
}
```

읽는 쪽 (이어서 도는 메서드) 은 이름으로 꺼냅니다.

```java
boolean skipCheck = "TRUE".equals(context.getCustomData("XX_SKIP_CHECK"));
```

- 이름은 다른 앱과 겹치지 않게 앞에 앱이나 회사 접두사를 붙입니다.

### setCustomData

값을 넣습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.setCustomData(name, value)` | `name`: 이름. `value`: 값. `null` 이면 그 이름을 지움 | `void` |
| `context.setCustomData(values)` | `values`: 이름 → 값 `Map`. 값이 `null` 인 이름은 지움 | `void` |

- 부를 때마다 서버에서 지금 값 전부를 읽어 넘긴 값을 합친 뒤 통째로 다시 저장합니다. 다른 이름의 값은 그대로 남습니다.
- `setCustomData(name, value)` 는 이름이 `3DIndexKey` 면 custom data 에 넣지 않고 세션의 다른 칸에 넣습니다. 이 값은 `getCustomData` 로 읽히지 않습니다. `Map` 형태에는 이 처리가 없습니다.

### getCustomData

값을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.getCustomData(name)` | `name`: 이름 | `String`. 값. 없거나 빈 문자열로 넣었으면 `null` |
| `context.getCustomData()` | 없음 | `Map<String, String>`. 이름 → 값 전부 |

- 부를 때마다 서버에서 읽습니다. 돌려받은 `Map` 은 새로 만든 것이라 고쳐도 저장되지 않습니다. 저장은 [setCustomData](#setcustomdata) 로 합니다.
- 빈 문자열 (`""`) 로 넣은 값은 읽을 때 빠집니다. `getCustomData()` 의 `Map` 에도 그 이름이 없습니다.
- 서버에서 읽다가 오류가 나면 `MatrixException` 이 아니라 `RuntimeException` 으로 감싸 던집니다. 두 형태 모두 `throws` 가 없습니다.

### removeFromCustomData

값을 지웁니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.removeFromCustomData(name)` | `name`: 이름 | `void` |
| `context.removeFromCustomData(names)` | `names`: 이름 배열 (`String[]`) | `void` |

- 넘긴 이름이 하나도 없으면 서버에 저장하지 않습니다.

::: info 근거
eMatrixServletRMI.jar `Context` 바이트코드. `setCustomData(String, String)` 은 이름이 `"3DIndexKey"` 면 `MatrixSession.set3DIndexKey(value)`, 아니면 `HashMap` 하나로 `setCustomData(Map)`. `setCustomData(Map)` 은 `getCustomData()` 에 넘긴 항목을 넣고 (값이 `null` 이면 `remove`) private `persistCustomData` → `getCustomDataAsString` 문자열을 `bosContext.set_customData` 로 저장 (연결 전이면 `connect()` 먼저). `getCustomData()` 는 `bosContext.get_customData()` 문자열을 `fillCustomDataHashtable` 로 나눠 새 `Map` (이름과 값으로 나뉘고 값이 비어 있지 않은 항목만). 예외는 `RuntimeException` 으로 감쌈 (`throws` 없음). `getCustomData(String)` 은 이름이 `"XML_ADK_CALL"` 상수면 안쪽 `Map` 을 먼저 보고, 아니면 `getCustomData().get(name)`. `removeFromCustomData(String)` 은 배열 형태로 넘기고, 배열 형태는 `containsKey` 인 이름만 `remove` 한 뒤 하나라도 지웠으면 `persistCustomData`. OOTB 예: emxECPartBase_mxJPO.java:20129-20137 (`setCustomData` 뒤 `finally` 에서 `removeFromCustomData`), emxCommonDocumentBase_mxJPO.java:2743, 2763 (한 메서드가 `"objectInfo"` 를 넣고 다른 메서드가 읽음)
:::

## 작업 폴더

서버에 파일을 쓰고 읽을 임시 폴더입니다. 파일을 체크인하거나 체크아웃할 때 씁니다 ([checkinFromServer](/jpo/api/domain-object#checkinfromserver), [checkoutFiles](/jpo/api/business-object#checkoutfiles)).

### createWorkspace

작업 폴더를 만듭니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.createWorkspace()` | 없음 | `String`. 서버에 만든 작업 폴더의 경로 |

- 서버 context 에 폴더를 만들게 하고 그 경로를 받습니다. 여러 번 부를 때 같은 폴더가 오는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- OOTB 는 이 경로를 `checkoutFiles` 의 폴더로 넘깁니다.

```java
String workspace = context.createWorkspace();
try {
    FileList files = new FileList();
    files.add(new matrix.db.File(fileName, format));
    bo.checkoutFiles(context, false, format, files, workspace);
} finally {
    context.deleteWorkspace();
}
```

### getWorkspacePath

작업 폴더의 경로를 묻습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.getWorkspacePath()` | 없음 | `String`. 서버 context 의 작업 폴더 경로 |

- 폴더를 만들지 않습니다. OOTB 의 몇 JPO 는 이 값 앞에 환경 변수 `MATRIXINSTALL` 값을 붙여 씁니다. 값이 전체 경로인지, 만들기 전에 부르면 무엇이 오는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.

### deleteWorkspace

작업 폴더를 지웁니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.deleteWorkspace()` | 없음 | `void` |

- 서버 context 에 작업 폴더를 지우게 합니다. OOTB 는 파일 작업을 마친 뒤 부릅니다.

::: info 근거
eMatrixServletRMI.jar `Context` 바이트코드. `createWorkspace()` 는 `synchronized (this)` 안에서 `bosContext.createWorkspace()` 의 경로 (세션이 없으면 `""`). `getWorkspacePath()` 는 `bosContext.getWorkspace()` (세션이 없으면 `""`). `deleteWorkspace()` 는 `TransactionParameters.VoidTask` 로 `bosContext.deleteWorkspace()`. OOTB 예: emxBatchCGRConversionBase_mxJPO.java:122, 239 (`createWorkspace` 로 시작해 끝에 `deleteWorkspace`), emxCommonDocumentBase_mxJPO.java:3181-3188 (`createWorkspace()` 경로로 `checkoutFiles`), ENOQuestionUIBase_mxJPO.java:5478 (`MATRIXINSTALL` 값 + `File.separator` + `getWorkspacePath()`)
:::

## 폐기된 메서드

새 코드에서는 부를 필요가 없습니다. OOTB 코드를 읽을 때 동작을 알아 두면 됩니다.

### isConnected

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다. 늘 `true` 라서 부를 필요가 없습니다.

연결되어 있는지 묻던 메서드입니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.isConnected()` | 없음 | `boolean`. 늘 `true` |

- 메서드 몸체가 `true` 를 돌려주는 한 줄입니다. `if (!context.isConnected())` 안의 코드는 실행되지 않습니다.

### setApplication, getApplication

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다.

앱 이름을 넣고 읽던 메서드입니다. 지금은 넣어도 아무 일도 하지 않고, 읽으면 늘 `"VPLM"` 입니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `context.setApplication(name)` | `name`: 앱 이름 | `void`. 아무것도 하지 않음 |
| `context.getApplication()` | 없음 | `String`. 늘 `"VPLM"` |

::: info 근거
eMatrixServletRMI.jar `Context` 바이트코드. `isConnected()` 는 `iconst_1`, `ireturn`. `setApplication(String)` 은 `return` 하나. `getApplication()` 은 문자열 상수 `"VPLM"` 을 돌려줌. 셋 다 폐기 표시 있음. OOTB 예: emxAEFActionLinkAccessBase_mxJPO.java:62 (`if (!context.isConnected())`), emxCommonMemberRelationshipBase_mxJPO.java:109 (`context.getApplication()`)
:::

## 다루지 않은 메서드

OOTB JPO 에서 거의 쓰지 않거나 JPO 에서 부르면 안 되는 것은 이름만 남깁니다.

::: details 이름 목록
- 세션과 연결: `getSession(boolean)`, `getSession(boolean, boolean)`, `connect`, `disconnect` (폐기), `shutdown`, `close`, `getFrameContext`
- 사용자, 역할: `setUser` (연결된 context 에서는 `SecurityException`), `getPassword`, `setRole`, `resetRole`, `isAssigned` (역할 확인은 [PersonUtil.hasAssignment](/jpo/api/util/person#역할을-가졌는지-확인)), `setVault`, `resetVault`
- 언어: `setLocale`, `setLanguage`
- 트랜잭션: `start` 의 다른 형태, `getTransactionParams` ([트랜잭션](/jpo/api/util/transaction))
- 그 밖에: `getTenantUid`, `isTenant`, `getClientTasks`, `deleteWorkspaceFile`, `setTrace`, `printTrace`, `getProperties`, `setProperties`
:::

## 샘플 JPO

[XX_ContextApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_ContextApi_mxJPO.java) 에 이 페이지의 메서드를 담았습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 돌려주는 값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getSessionInfo` | 없음 | `Map` (`user`, `tenant`, `timezone`) | [getTenant](#gettenant), [getTimezone](#gettimezone) |
| `useCustomData` | `value` | `String` (넣은 뒤 다시 읽은 값) | [setCustomData](#setcustomdata), [getCustomData](#getcustomdata), `finally` 에서 [removeFromCustomData](#removefromcustomdata) |

- 부르는 법은 [불러 보기](/jpo/api/#불러-보기) 와 같습니다. 프로그램 이름은 `XX_ContextApi` 입니다.

::: details XX_ContextApi_mxJPO.java

<<< @/../JPOSample/XX_ContextApi_mxJPO.java

:::

::: warning
컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::
