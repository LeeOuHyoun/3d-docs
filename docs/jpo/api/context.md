# Context 메서드 사양 <Badge type="info" text="원본 분석" />

`matrix.db.Context` 는 로그인한 사용자의 세션을 나타내는 객체입니다. JPO 메서드가 첫 인자로 받고, 서버를 호출하는 메서드에 그대로 전달합니다. 이 페이지는 다른 페이지에 없는 `Context` 메서드 (custom data, 작업 폴더, 플랫폼 id, 시간대) 와 폐기 메서드를 **하는 일, 파라미터, 반환값** 으로 정리합니다. 사용자, 보안 컨텍스트, vault, 언어, 트랜잭션은 [다른 페이지에 있는 메서드](#다른-페이지에-있는-메서드) 를 봅니다.

샘플: [XX_ContextApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_ContextApi_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 먼저 알아 둘 것

### 클래스 정보

| 항목 | 내용 |
| --- | --- |
| 패키지 | `matrix.db` (eMatrixServletRMI.jar) |
| 구현 | `java.io.Serializable`, `java.lang.AutoCloseable` |
| 세션 | `getUser()`, `getLocale()`, `getTenant()`, `getTimezone()` 같은 값은 `getSession()` 이 반환하는 세션 (`com.matrixone.jdl.MatrixSession`) 에서 읽습니다. 이 세션 클래스는 공식 Javadoc 에 없습니다 |
| 예외 | `matrix.util.MatrixException`. custom data 를 읽는 `getCustomData` 는 `RuntimeException` |

### 다른 페이지에 있는 메서드

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| 로그인 사용자의 아이디 | `context.getUser()` | [로그인 사용자의 아이디](/jpo/api/util/person#로그인-사용자의-아이디) |
| 지금 보안 컨텍스트 | `PersonUtil.getActiveSecurityContext(context)`. `context.getRole()` 은 앞에 `ctx::` 가 붙은 원래 값 | [지금 보안 컨텍스트](/jpo/api/util/person#지금-보안-컨텍스트) |
| 로그인 vault | `context.getVault().getName()` | [vault](/jpo/api/util/person#vault) |
| 사용자의 언어 | `context.getLocale()`. `context.getSession().getLanguage()` 에는 브라우저의 언어 헤더가 그대로 들어 있을 수 있음 | [언어 얻기](/jpo/api/util/resource#언어-얻기) |
| 역할을 가졌는지 확인 | `PersonUtil.hasAssignment(context, role)` | [역할을 가졌는지 확인](/jpo/api/util/person#역할을-가졌는지-확인) |
| 트랜잭션 | `context.start(true)`, `context.commit()`, `context.abort()`, `context.isTransactionActive()` | [트랜잭션](/jpo/api/util/transaction) |
| 슈퍼유저 (User Agent) 로 바꾸기 | `ContextUtil.pushContext(context)` | [슈퍼유저로 바꾸기](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) |

### 표시

| 표시 | 뜻 |
| --- | --- |
| <Badge type="warning" text="폐기" /> | `@Deprecated` 가 붙은 메서드. R2025x 에서도 호출되지만 아래에 적은 대로 동작합니다 |
| <Badge type="danger" text="검증 필요" /> | 확인하지 못해 추정으로 적은 동작 |

### 표 읽는 법

- **형태** 열의 `context` 는 JPO 메서드가 받은 `Context` 입니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| 플랫폼 id (tenant) | `context.getTenant()` | [getTenant](#gettenant) |
| 세션의 시간대 | `context.getTimezone()` | [getTimezone](#gettimezone) |
| 이어서 실행되는 코드에 값 전달하기 | `context.setCustomData(name, value)` | [setCustomData](#setcustomdata) |
| 전달받은 값 읽기 | `context.getCustomData(name)` | [getCustomData](#getcustomdata) |
| 전달한 값 지우기 | `context.removeFromCustomData(name)` | [removeFromCustomData](#removefromcustomdata) |
| 서버에 파일을 둘 작업 폴더 만들기 | `context.createWorkspace()` | [createWorkspace](#createworkspace) |
| 작업 폴더 지우기 | `context.deleteWorkspace()` | [deleteWorkspace](#deleteworkspace) |

## 플랫폼 id, 시간대

### getTenant

세션의 플랫폼 id (tenant) 를 읽습니다. 플랫폼 하나 (3DEXPERIENCE 서버 묶음) 를 가리키는 id 이고, 온프레미스는 보통 `OnPremise` 입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.getTenant()` | 없음 | `String`. 세션의 플랫폼 id. 없으면 `""` |

- 서버를 호출하지 않고 세션에 저장된 값을 반환합니다.
- OOTB 서버 캐시는 이 값이 비어 있으면 `_GLOBAL_NO_TENANT_` 로 바꿔 씁니다 ([서버 전체 캐시](/jpo/api/util/etc#서버-전체-캐시)).

### getTimezone

세션의 시간대를 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.getTimezone()` | 없음 | `String`. 세션의 시간대. 세션에 없으면 서버 JVM 의 기본 시간대 id (`TimeZone.getDefault().getID()`) |

- `context.getSession().getTimezone()` 과 같은 값입니다. OOTB 는 주로 이 긴 형태를 `TimeZone.getTimeZone(...)` 에 전달해 씁니다.
- 세션에 들어 있는 값의 모양 (예: `Asia/Seoul`) 은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.

## custom data

context 에 이름과 값 (둘 다 문자열) 의 쌍을 저장해 두는 곳입니다. 값은 서버의 context 에 저장되므로, 같은 context 로 이어서 실행되는 다른 메서드가 읽을 수 있습니다. OOTB 는 다른 처리를 호출하기 직전에 플래그 값을 넣고 `finally` 에서 지웁니다.

```java
context.setCustomData("XX_SKIP_CHECK", "TRUE");
try {
    part.promote(context);
} finally {
    context.removeFromCustomData("XX_SKIP_CHECK");
}
```

읽는 쪽 (이어서 실행되는 메서드) 은 이름으로 꺼냅니다.

```java
boolean skipCheck = "TRUE".equals(context.getCustomData("XX_SKIP_CHECK"));
```

- 이름은 다른 앱과 겹치지 않게 앞에 앱이나 회사 접두사를 붙입니다.

### setCustomData

값을 넣습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.setCustomData(name, value)` | `name`: 이름. `value`: 값. `null` 이면 그 이름을 지움 | `void` |
| `context.setCustomData(values)` | `values`: 이름 → 값 `Map`. 값이 `null` 인 이름은 지움 | `void` |

- 호출할 때마다 서버에 저장된 값을 전부 읽고, 전달한 값을 합친 뒤 통째로 다시 저장합니다. 다른 이름의 값은 그대로 남습니다.
- `setCustomData(name, value)` 는 이름이 `3DIndexKey` 면 custom data 에 넣지 않고 세션의 다른 필드에 넣습니다. 이 값은 `getCustomData` 로 읽히지 않습니다. `Map` 형태에는 이 처리가 없습니다.

### getCustomData

값을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.getCustomData(name)` | `name`: 이름 | `String`. 값. 없거나 빈 문자열로 넣었으면 `null` |
| `context.getCustomData()` | 없음 | `Map<String, String>`. 이름 → 값 전부 |

- 호출할 때마다 서버에서 읽습니다. 반환받은 `Map` 은 새로 만든 것이라 고쳐도 저장되지 않습니다. 저장은 [setCustomData](#setcustomdata) 로 합니다.
- 빈 문자열 (`""`) 로 넣은 값은 읽을 때 빠집니다. `getCustomData()` 의 `Map` 에도 그 이름이 없습니다.
- 서버에서 읽다가 오류가 나면 `MatrixException` 이 아니라 `RuntimeException` 으로 감싸 던집니다. 두 형태 모두 `throws` 가 없습니다.

### removeFromCustomData

값을 지웁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.removeFromCustomData(name)` | `name`: 이름 | `void` |
| `context.removeFromCustomData(names)` | `names`: 이름 배열 (`String[]`) | `void` |

- 전달한 이름이 하나도 없으면 서버에 저장하지 않습니다.

## 작업 폴더

서버에 파일을 쓰고 읽을 임시 폴더입니다. 파일을 체크인하거나 체크아웃할 때 씁니다 ([checkinFromServer](/jpo/api/domain-object#checkinfromserver), [checkoutFiles](/jpo/api/business-object#checkoutfiles)).

### createWorkspace

작업 폴더를 만듭니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.createWorkspace()` | 없음 | `String`. 서버에 만든 작업 폴더의 경로 |

- 폴더는 서버의 context 가 만들고, 메서드는 그 경로를 반환합니다. 같은 context 로 여러 번 호출해도 같은 폴더가 오는 것으로 보입니다 <Badge type="danger" text="검증 필요" />. OOTB 는 이 폴더에 파일을 써 둔 뒤 [checkinFromServer](/jpo/api/domain-object#checkinfromserver) 를 호출하는데, 그 메서드도 안에서 `createWorkspace()` 를 다시 호출해 파일을 찾습니다.
- OOTB 는 이 경로를 `checkoutFiles` 의 폴더로 전달합니다.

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

작업 폴더의 경로를 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.getWorkspacePath()` | 없음 | `String`. 서버 context 의 작업 폴더 경로 |

- 폴더를 만들지 않습니다. OOTB 의 일부 JPO 는 이 값 앞에 환경 변수 `MATRIXINSTALL` 값을 붙여 씁니다. 값이 전체 경로인지, 만들기 전에 호출하면 무엇이 오는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.

### deleteWorkspace

작업 폴더를 지웁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.deleteWorkspace()` | 없음 | `void` |

- 폴더는 서버의 context 가 지웁니다. OOTB 는 파일 작업을 마친 뒤 호출합니다.

## 폐기된 메서드

새 코드에서는 호출할 필요가 없습니다. OOTB 코드를 읽을 때 동작을 알아 두면 됩니다.

### isConnected

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다. 늘 `true` 라서 호출할 필요가 없습니다.

서버에 연결되어 있는지 확인하던 메서드입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.isConnected()` | 없음 | `boolean`. 늘 `true` |

- 메서드 몸체가 `true` 를 반환하는 한 줄입니다. `if (!context.isConnected())` 안의 코드는 실행되지 않습니다.

### setApplication, getApplication

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다.

앱 이름을 넣고 읽던 메서드입니다. 지금은 넣어도 아무 일도 하지 않고, 읽으면 늘 `"VPLM"` 입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.setApplication(name)` | `name`: 앱 이름 | `void`. 아무것도 하지 않음 |
| `context.getApplication()` | 없음 | `String`. 늘 `"VPLM"` |

## 다루지 않은 메서드

OOTB JPO 에서 거의 쓰지 않거나 JPO 에서 호출하면 안 되는 것은 이름만 남깁니다.

::: details 이름 목록
- 세션과 연결: `getSession(boolean)`, `getSession(boolean, boolean)`, `connect`, `disconnect` (폐기), `shutdown`, `close`, `getFrameContext`
- 사용자, 역할: `setUser` (연결된 context 에서는 `SecurityException`), `getPassword`, `setRole`, `resetRole`, `isAssigned` (역할 확인은 [PersonUtil.hasAssignment](/jpo/api/util/person#역할을-가졌는지-확인)), `setVault`, `resetVault`
- 언어: `setLocale`, `setLanguage`
- 트랜잭션: `start` 의 다른 형태, `getTransactionParams` ([트랜잭션](/jpo/api/util/transaction))
- 그 밖에: `getTenantUid`, `isTenant`, `getClientTasks`, `deleteWorkspaceFile`, `setTrace`, `printTrace`, `getProperties`, `setProperties`
:::

## 샘플 JPO

[XX_ContextApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_ContextApi_mxJPO.java) 에 이 페이지의 메서드를 담았습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getSessionInfo` | 없음 | `Map` (`user`, `tenant`, `timezone`) | [getTenant](#gettenant), [getTimezone](#gettimezone) |
| `useCustomData` | `value` | `String` (넣은 뒤 다시 읽은 값) | [setCustomData](#setcustomdata), [getCustomData](#getcustomdata), `finally` 에서 [removeFromCustomData](#removefromcustomdata) |

- 호출하는 법은 [호출해 보기](/jpo/api/#호출해-보기) 와 같습니다. 프로그램 이름은 `XX_ContextApi` 입니다.

::: details XX_ContextApi_mxJPO.java

<<< @/../JPOSample/XX_ContextApi_mxJPO.java

:::

::: warning
컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::
