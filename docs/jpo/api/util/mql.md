# MQL 실행, 환경 변수 <Badge type="info" text="원본 분석" />

JPO 안에서 MQL 명령을 실행하고, MQL 환경 변수 (RPE, Runtime Program Environment) 를 읽고 쓰는 방법입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다. 언제 `DomainObject` 대신 MQL 을 쓰는지, 자주 쓰는 명령 목록 같은 배경은 가이드 [MqlUtil](/jpo/mql-util) 에 있습니다.

샘플: [XX_UtilMql_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilMql_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| MQL 명령 실행하기 (값은 `$1` 로) | [`MqlUtil.mqlCommand(context, cmd, values...)`](#mql-명령-실행하기) |
| 값 개수가 실행 때 정해지는 명령 실행하기 | [`MqlUtil.mqlCommand(context, cmd, list)`](#mql-명령-실행하기) |
| 값이 없는 명령 실행하기 | [`MqlUtil.mqlCommand(context, cmd, false, false)`](#값이-없는-명령-실행하기) |
| 명령 하나만 슈퍼유저로 실행하기 | [`MqlUtil.mqlCommand(context, cmd, true, values...)`](#명령-하나만-슈퍼유저로-실행하기) |
| 트리거, 이력 없이 명령 하나 실행하기 | [`MqlUtil.mqlCommand(context, historyOff, triggerOff, cmd, push, values...)`](#트리거-이력-없이-실행하기) |
| 처음 보는 `mqlCommand` 형태 읽기 | [mqlCommand 13 가지 형태](#mqlcommand-13-가지-형태) |
| 사용자에게 안내, 경고, 오류 메시지 띄우기 | [`MqlUtil.mqlCommand(context, "notice $1", msg)`](#사용자에게-메시지-띄우기) |
| 환경 변수 (RPE) 읽기 | [`PropertyUtil.getRPEValue(context, name, global)`](#환경-변수-읽고-쓰기) |
| 환경 변수 쓰기 | [`PropertyUtil.setRPEValue(context, name, value, global)`](#환경-변수-읽고-쓰기) |
| 환경 변수 지우기 | [`PropertyUtil.unsetRPEValue(context, name, global)`](#환경-변수-읽고-쓰기) |

## MQL 명령 실행하기

`DomainObject` 에 없는 기능 (연결 하나의 정보, 정책, 역할 목록 ...) 이 필요하거나 결과를 문자열로 바로 받고 싶을 때 씁니다. 명령 안의 `$1`, `$2` ... 자리에 뒤의 값이 차례로 들어갑니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MqlUtil.mqlCommand(context, cmd, values...)` | `cmd`: `$1`, `$2` ... 를 넣은 MQL 명령. `values`: `$1` 부터 차례로 들어갈 값 | `String`. 명령이 출력한 문자열에서 마지막 한 글자를 뺀 것. 출력이 없으면 `""` |
| `MqlUtil.mqlCommand(context, cmd, list)` | `list`: 값을 담은 `List<String>`. 값 개수가 실행 때 정해질 때 | 위와 같음 |

| 호출 (예시) | 결과 (예시) |
| --- | --- |
| `mqlCommand(context, "print bus $1 select $2 dump", objectId, "current")` | `Release` |
| `mqlCommand(context, "print bus $1 select $2 $3 dump $4", objectId, "name", "current", "\|")` | `P-0001\|Release` |

```java
String current = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "current");

String both = MqlUtil.mqlCommand(context, "print bus $1 select $2 $3 dump $4", objectId, "name", "current", "|");
StringList nameAndCurrent = FrameworkUtil.split(both, "|");

List<String> values = new ArrayList<String>();
values.add(objectId);
values.add("owner");
String owner = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", values);
```

- 값은 명령 문자열에 이어 붙이지 않고 `$1` 로 전달합니다. 값은 명령과 따로 서버에 전달됩니다. 이어 붙이면 이름의 공백이나 따옴표 때문에 명령이 잘못 해석되고 MQL 인젝션 위험이 있습니다. OOTB 도 이 형태를 씁니다.
- `$1` 을 쓸 때는 명령을 하나만 적습니다. `;` 로 이은 여러 명령은 거부됩니다. 명령 문자열에는 `print`, `select`, `dump` 같은 키워드만 적고 이름, 값, 식은 모두 `$1` 로 전달합니다 ([JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기)).
- 결과는 마지막 한 글자를 잘라서 반환합니다. MQL 이 끝에 붙이는 줄바꿈을 빼려는 것인데, 그 글자가 줄바꿈인지는 확인하지 않습니다.
- 결과가 여러 줄 (`temp query bus`, `list role` ...) 이면 줄 사이의 `\n` 은 남습니다. 줄바꿈으로 자른 뒤 다시 구분자로 자릅니다 ([문자열, 목록](/jpo/api/util/string-list)).
- 명령이 실패하면 `FrameworkException` 이 납니다. `getMessage()` 는 MQL 오류 메시지에서 마지막 한 글자를 뺀 것입니다.
- `mqlCommand` 한 번이 서버 호출 한 번입니다. 반복문 안에서 객체마다 호출하면 그만큼 느려집니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `MqlUtil.mqlCommand(context, cmd)` <Badge type="warning" text="폐기" /> | 값 자리 없이 명령 문자열만 받아 값을 이어 붙이게 됨. 값이 없는 명령이면 [값이 없는 명령 실행하기](#값이-없는-명령-실행하기) 의 형태를 씀 |
| `MqlUtil.mqlCommand(context, mql, cmd)` <Badge type="warning" text="폐기" />, `MqlUtil.getMQL(context)` <Badge type="warning" text="폐기" /> | `getMQL` 은 `new MQLCommand()` 를 반환할 뿐이고, 그 객체를 전달해도 하는 일은 `mqlCommand(context, cmd, false, false)` 와 같음 |
| `new MQLCommand()` + `mql.executeCommand(context, cmd, values...)` + `mql.getResult()` | `executeCommand`, `getResult`, `getError` 가 모두 폐기. 성공 여부를 `boolean` 으로 받아 오류를 직접 꺼내야 하고 결과 끝 줄바꿈도 남음. `MqlUtil` 이 안에서 이렇게 호출 |
| `MQLCommand.exec(context, cmd, values...)` (eMatrixServletRMI.jar) | OOTB 에서 드물게 씀. `MatrixException` 을 던지고, 슈퍼유저로 실행하는 인자가 없음. 끝 글자는 줄바꿈일 때만 자름 |
| `MqlUtil.mqlCommandStream(context, cmd)`, `mqlCommandStream(context, cmd, value, values...)` | 결과를 `Reader` 로 받음. OOTB 에서 쓰지 않음. 실패해도 예외 없이 `null` 을 반환함 |

## 값이 없는 명령 실행하기

`print transaction`, `trigger off` 처럼 값이 없는 명령도 있습니다. 이때 `MqlUtil.mqlCommand(context, "print transaction")` 로 쓰면 폐기된 `mqlCommand(Context, String)` 가 호출됩니다. 같은 일을 하면서 폐기되지 않은 형태는 `mqlCommand(context, cmd, false, false)` 입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MqlUtil.mqlCommand(context, cmd, false, false)` | `cmd`: 값 자리 (`$1`) 가 없는 명령. 첫 `false`: 슈퍼유저로 실행하지 않음 (`true` 면 슈퍼유저). 두 번째 `false`: `;` 로 이은 명령 여러 개를 한 번에 실행하도록 허용하지 않음 | `String`. [MQL 명령 실행하기](#mql-명령-실행하기) 와 같음 |

```java
String transaction = MqlUtil.mqlCommand(context, "print transaction", false, false);
```

- 폐기된 `mqlCommand(context, cmd)` 와 이 형태는 안에서 같은 메서드를 같은 값으로 호출합니다. 결과도, 실패할 때의 예외도 같습니다.
- 두 번째 값이 `true` 면 `;` 로 이은 명령 여러 개를 한 번에 실행할 수 있습니다. `false` 면 서버 설정 `MX_ALLOW_MULTIPLE_MQL_COMMAND_EXECUTION` 을 따르는데, 이 설정이 없으면 허용하지 않습니다. 보통 `false` 를 넣습니다.
- 값이 있는 명령에는 쓰지 않습니다. 값을 이어 붙이게 됩니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `MqlUtil.mqlCommand(context, cmd)` <Badge type="warning" text="폐기" /> | 폐기. 안에서 `mqlCommand(context, cmd, false, false)` 와 같은 일을 함 |
| `MqlUtil.mqlCommand(context, cmd, true)` <Badge type="warning" text="폐기" /> | 폐기. `mqlCommand(context, cmd, true, false)` 와 같은 일을 함 |
| `MQLCommand.exec(context, cmd)` (eMatrixServletRMI.jar) | OOTB 에서 드물게 씀. `MatrixException` 을 던짐 |

## 명령 하나만 슈퍼유저로 실행하기

로그인 사용자에게 권한이 없는 명령 하나만 슈퍼유저 (User Agent) 로 실행합니다. 명령 문자열 바로 뒤에 `true` 를 넣습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MqlUtil.mqlCommand(context, cmd, true, values...)` | `true`: 실행 전에 `ContextUtil.pushContext(context)`, 끝나면 (실패해도) `ContextUtil.popContext(context)`. `false` 면 지금 사용자 | `String`. [MQL 명령 실행하기](#mql-명령-실행하기) 와 같음 |

```java
String owner = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", true, objectId, "owner");
```

- 그 명령 하나만 권한 검사를 건너뜁니다. 사용자 권한으로 해야 하는 수정 (`modify bus ...`) 에 넣으면 권한이 없는 사용자도 수정할 수 있게 됩니다. OOTB 가 많이 쓰는 형태라도 습관처럼 따라 쓰지 않습니다.
- 값을 `List` 로 전달하는 `mqlCommand(context, cmd, true, list)` 도 같은 일을 합니다.
- 명령 여러 개를 슈퍼유저로 하려면 `ContextUtil.pushContext` 로 감쌉니다 ([트랜잭션, 권한 전환](/jpo/api/util/transaction)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `MqlUtil.mqlCommand(context, cmd, true)` <Badge type="warning" text="폐기" /> | 폐기. 값 자리가 없는 형태. 같은 일은 `mqlCommand(context, cmd, true, false)` |
| `MqlUtil.mqlCommand(context, mql, cmd, true)` <Badge type="warning" text="폐기" /> | 폐기. `MQLCommand` 객체를 받을 뿐 `mqlCommand(context, cmd, true, false)` 와 같음 |
| `ContextUtil.pushContext(context)` + `mqlCommand(context, cmd, values...)` + `finally` 의 `popContext(context)` | 명령 하나를 실행하는 코드가 길어짐. `true` 형태가 안에서 같은 일을 함 |

## 트리거, 이력 없이 실행하기

트리거를 실행하지 않거나 이력을 남기지 않고 명령 하나를 실행합니다. 명령 문자열 **앞** 에 boolean 두 개를 넣습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MqlUtil.mqlCommand(context, historyOff, triggerOff, cmd, push, values...)` | `historyOff`: `true` 면 이력을 남기지 않음. `triggerOff`: `true` 면 트리거를 실행하지 않음. `push`: 명령 뒤의 boolean. 슈퍼유저로 실행할지 | `String`. [MQL 명령 실행하기](#mql-명령-실행하기) 와 같음 |

```java
MqlUtil.mqlCommand(context, false, true, "modify bus $1 $2 $3", true, objectId, attrStatus, "Approved");
```

- 공식 Javadoc 에 따르면 그 명령을 실행하는 동안에만 꺼집니다. 다시 켜는 명령은 필요 없습니다.
- 세션 명령 `trigger off` / `trigger on` 으로 끄는 방법도 있습니다. 그때는 [가이드](/jpo/mql-util#트리거-이력-끄기) 처럼 꼭 `finally` 에서 다시 켭니다.
- `push` 에도 `true` 를 넣습니다. 트리거를 끄는 것은 시스템 관리자만 할 수 있기 때문이고, OOTB JPO 도 모두 이렇게 호출합니다. 대신 권한 검사도 하지 않으므로, 사용자에게 수정 권한이 있는지는 [먼저 확인](/jpo/api/util/access#로그인-사용자의-권한-확인)합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `MqlUtil.mqlCommand(context, historyOff, cmd, push, values...)` | 트리거 값을 받지 않음. 위 형태의 `triggerOff` 에 `false` 를 넣은 것과 같음 |
| `MqlUtil.mqlCommand(context, historyOff, cmd, push, list)` | 위와 같은데 값이 `List` |
| `MqlUtil.mqlCommand(context, historyOff, cmd, push)` | 값 자리가 없는 형태. 트리거 값을 받지 않음 |
| `mqlCommand(context, "trigger off", false, false)` ... `"trigger on"` | 끄고 켜는 두 명령을 `finally` 로 짝 맞춰야 함 |

## mqlCommand 13 가지 형태

`mqlCommand` 는 public 형태가 13 개입니다. boolean 의 뜻은 자리로 정해집니다.

- 명령 문자열 **바로 뒤** 의 boolean: 슈퍼유저로 실행할지 (`push`)
- 명령 문자열 **앞** 의 boolean: 첫째 이력 끄기 (`historyOff`), 둘째 트리거 끄기 (`triggerOff`)
- 값 자리가 없는 `(context, cmd, push, b)` 의 두 번째 boolean: `;` 로 이은 명령 여러 개를 한 번에 실행하도록 허용할지 (`allowMultipleOverride`)

| 형태 | 이 페이지에서 |
| --- | --- |
| `mqlCommand(context, cmd, values...)` | [쓸 메서드](#mql-명령-실행하기) |
| `mqlCommand(context, cmd, list)` | [쓸 메서드](#mql-명령-실행하기). 값이 `List` |
| `mqlCommand(context, cmd, push, values...)` | [쓸 메서드](#명령-하나만-슈퍼유저로-실행하기) |
| `mqlCommand(context, cmd, push, list)` | 위와 같음. 값이 `List` |
| `mqlCommand(context, historyOff, triggerOff, cmd, push, values...)` | [쓸 메서드](#트리거-이력-없이-실행하기) |
| `mqlCommand(context, historyOff, cmd, push, values...)` | 위 형태의 `triggerOff` 가 `false` |
| `mqlCommand(context, historyOff, cmd, push, list)` | 위와 같음. 값이 `List` |
| `mqlCommand(context, cmd, push, allowMultipleOverride)` | [값이 없는 명령](#값이-없는-명령-실행하기) |
| `mqlCommand(context, historyOff, cmd, push)` | 값이 없는 명령 + 이력 끄기 |
| `mqlCommand(context, cmd)` <Badge type="warning" text="폐기" /> | `mqlCommand(context, cmd, false, false)` 와 같음 |
| `mqlCommand(context, cmd, push)` <Badge type="warning" text="폐기" /> | `mqlCommand(context, cmd, push, false)` 와 같음 |
| `mqlCommand(context, mql, cmd)` <Badge type="warning" text="폐기" /> | `MQLCommand` 객체를 받음. `mqlCommand(context, cmd, false, false)` 와 같음 |
| `mqlCommand(context, mql, cmd, push)` <Badge type="warning" text="폐기" /> | `mqlCommand(context, cmd, push, false)` 와 같음 |

- `mqlCommand(context, "trigger off", true)` 처럼 값 없이 `true` 하나만 넣으면 폐기 형태가 호출됩니다. Java 는 가변 인자 (`values...`) 형태보다 인자 수가 딱 맞는 형태를 먼저 고릅니다.
- 값 자리가 있는 형태 (`values...`, `list`) 는 값을 명령과 따로 서버에 전달하고, 값 자리가 없는 형태는 명령 문자열을 그대로 전달합니다.

## 사용자에게 메시지 띄우기

트리거나 화면에서 호출한 JPO 가 사용자에게 안내, 경고, 오류 메시지를 보여 줄 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MqlUtil.mqlCommand(context, "notice $1", msg)` | `msg`: 보여 줄 메시지. 경고는 `"warning $1"`, 오류는 `"error $1"` | `String` |

```java
MqlUtil.mqlCommand(context, "notice $1", "My Status must be Approved.");
```

- 메시지는 바로 뜨지 않고 context 의 클라이언트 작업 목록에 쌓입니다. 화면 JSP 가 요청이 끝날 때 꺼내 보여 줍니다 ([가이드](/jpo/mql-util#사용자에게-메시지-보내기)).
- Check 트리거에서 진행을 막을 때는 `notice` 로 이유를 남기고 `1` 을 반환합니다 ([트리거](/trigger/)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `emxContextUtil_mxJPO.mqlNotice(context, msg)` | 다른 JPO 의 static 메서드. 안에서 `MqlUtil.mqlCommand(context, "notice $1", msg)` 를 그대로 호출 |
| `emxContextUtil_mxJPO.mqlWarning(context, msg)`, `mqlError(context, msg)` | 위와 같이 `"warning $1"`, `"error $1"` 을 그대로 호출 |

## 환경 변수 읽고 쓰기

MQL 환경 변수 (RPE) 는 한 요청 안의 JPO, 트리거, MQL 프로그램이 문자열 값을 주고받는 곳입니다. 다른 코드에 신호를 보낼 때 (`MX_SKIP_PART_PROMOTE_CHECK` 를 `true` 로 두고 트리거가 읽음) 와 트리거 매크로 (`EVENT`, `OBJECTID` ...) 를 읽을 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PropertyUtil.getRPEValue(context, name, global)` | `name`: 변수 이름. `global`: `true` 면 세션이 끝날 때까지 남는 global 변수, `false` 면 요청이 끝날 때까지만 남는 변수 | `String`. MQL `get env` 의 결과 ([MQL 명령 실행하기](#mql-명령-실행하기) 처럼 마지막 한 글자를 뺀 것) |
| `PropertyUtil.setRPEValue(context, name, value, global)` | `value`: 넣을 값. `null` 이나 `""` 이면 아무것도 하지 않음 | `void` |
| `PropertyUtil.unsetRPEValue(context, name, global)` | `name`, `global`: 위와 같음 | `void` |

| 호출 | 실행하는 MQL |
| --- | --- |
| `getRPEValue(context, name, false)` / `(…, true)` | `get env $1` / `get env global $1` |
| `setRPEValue(context, name, value, false)` / `(…, true)` | `set env $1 $2` / `set env global $1 $2` |
| `unsetRPEValue(context, name, false)` / `(…, true)` | `unset env $1` / `unset env global $1` |

```java
PropertyUtil.setRPEValue(context, "XX_SKIP_STATUS_CHECK", "true", false);
try {
    part.setAttributeValue(context, attrStatus, "Approved");
} finally {
    PropertyUtil.unsetRPEValue(context, "XX_SKIP_STATUS_CHECK", false);
}

String skip = PropertyUtil.getRPEValue(context, "XX_SKIP_STATUS_CHECK", false);
String event = PropertyUtil.getRPEValue(context, "EVENT", false);
```

- 예제의 마지막 두 줄은 `try` 안의 수정으로 실행되는 트리거가 값을 읽는 코드입니다.
- `global` 이 `false` 인 변수는 그 요청에서 실행되는 프로그램과 트리거가 모두 볼 수 있고, 요청이 끝나면 서버가 지웁니다. `true` 인 변수는 직접 지우거나 세션이 끝날 때까지 남으므로, 지우지 않으면 다음 요청에도 영향을 줍니다 ([환경 변수](/schema/api/session#환경-변수)). 쓸 때와 읽을 때 같은 `global` 값을 넣습니다.
- OOTB 는 프로그램이 호출한 쪽에 값을 반환할 때와, `pushContext` 가 바꾸기 전 사용자 이름 (`MX_LOGGED_IN_USER_NAME`) 을 남길 때 global 변수를 씁니다.
- 위 예제처럼 값을 넣은 쪽은 `finally` 에서 지우고, 읽는 쪽 (트리거) 은 `"true".equalsIgnoreCase(값)` 으로 비교합니다. OOTB 의 `MX_SKIP_PART_PROMOTE_CHECK` 도 이렇게 신호를 보내지만, 지우지 않고 요청이 끝날 때 지워지게 둡니다.
- `setRPEValue` 에 `""` 를 넣어도 지워지지 않고 앞 값이 남습니다. 지울 때는 `unsetRPEValue` 를 씁니다. OOTB 에도 `""` 로 지우려다 아무 일도 하지 않는 곳이 있습니다 (emxTaskBase_mxJPO, `updateConstraintDate_NoticeGiven`).
- 넣은 적이 없는 이름을 읽으면 오류 없이 빈 문자열이 나옵니다. OOTB 의 `pushContext` 도 `MX_LOGGED_IN_USER_NAME` 을 먼저 읽어 보고, 비어 있을 때만 사용자 이름을 넣습니다. 변수가 있는지만 알아보려면 MQL `exists env` 를 씁니다 (있으면 `1`, 없으면 `0`).
- 값은 문자열만 넣을 수 있습니다. 읽기, 쓰기, 지우기는 저마다 MQL 명령 하나를 실행합니다.
- 서버의 환경 변수 (`MATRIXINSTALL` 같은 `enovia.ini` 의 값) 는 RPE 가 아닙니다. `PropertyUtil.getEnvironmentProperty(context, name)` 로 읽습니다 ([설정 값 읽기](/jpo/api/util/resource#설정-값-읽기)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PropertyUtil.getGlobalRPEValue(context, name)` | 안에서 `getRPEValue(context, name, true)` 를 그대로 호출 |
| `PropertyUtil.setGlobalRPEValue(context, name, value)` | 안에서 `setRPEValue(context, name, value, true)` 를 그대로 호출 |
| `PropertyUtil.unsetGlobalRPEValue(context, name)` | 안에서 `unsetRPEValue(context, name, true)` 를 그대로 호출 |
| `MqlUtil.mqlCommand(context, "get env $1", name)`, `"set env $1 $2"`, `"unset env $1"` (`global` 을 붙인 것 포함) | `PropertyUtil` 이 안에서 실행하는 명령 그대로. `global` 과 이름, 값 순서를 문자열로 맞춰야 함 (OOTB emxECRBase_mxJPO 에 이름과 값이 바뀐 `set env global $1 $2` 호출이 있음) |

## 샘플 JPO

[XX_UtilMql_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilMql_mxJPO.java) 의 메서드입니다. `checkStatus` 를 뺀 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getCurrentState` | `objectId` | `String` (현재 상태) | `$1` 로 값 전달하기 ([MQL 명령 실행하기](#mql-명령-실행하기)) |
| `getNameAndState` | `objectId` | `Map` (`name`, `current`) | `dump $4` 의 구분자로 여러 값 받아 자르기 ([MQL 명령 실행하기](#mql-명령-실행하기)) |
| `getSelectValues` | `objectId`, `selects` (쉼표로 이은 select. 값이 하나인 select 만) | `Map` (select → 값) | 값 개수가 실행 때 정해질 때 `List` 로 전달하기 ([MQL 명령 실행하기](#mql-명령-실행하기)) |
| `getTransactionStatus` | 없음 | `String` (`print transaction` 결과) | 값이 없는 명령 ([값이 없는 명령 실행하기](#값이-없는-명령-실행하기)) |
| `getOwnerAsSystem` | `objectId` | `String` (소유자) | 명령 하나만 슈퍼유저로 ([명령 하나만 슈퍼유저로 실행하기](#명령-하나만-슈퍼유저로-실행하기)) |
| `setStatusWithoutTrigger` | `objectId`, `status` | 없음 | **데이터를 바꿈.** 트리거 없이 속성 바꾸기 ([트리거, 이력 없이 실행하기](#트리거-이력-없이-실행하기)) |
| `setStatusWithFlag` | `objectId`, `status` | 없음 | **데이터를 바꿈.** 환경 변수로 트리거에 신호를 주고 `finally` 에서 지우기 ([환경 변수 읽고 쓰기](#환경-변수-읽고-쓰기)) |
| `checkStatus` | 없음 (My Status 속성의 수정 Check 트리거로 등록) | `int` (`0` 통과, `1` 막음) | 환경 변수 읽기, `notice` 로 막는 이유 남기기 ([사용자에게 메시지 띄우기](#사용자에게-메시지-띄우기)) |

::: details XX_UtilMql_mxJPO.java

<<< @/../JPOSample/util/XX_UtilMql_mxJPO.java

:::

::: warning
샘플의 타입, 관계, 속성, 환경 변수 이름은 예시입니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `MQLCommand` (eMatrixServletRMI.jar) | `execList`, `lExec`, `lExecList`, `execWithBind`, `execWithBindList`, `execWithStreaming`, `execWithArgs`, `execWithArgsExpanded`, `runCommandStream`, `stringToMyCaller`, `buildSpec`, `getKernelDateString`, `open`, `close`, `setResult`, `setError` | OOTB 에서 쓰지 않음 |
:::
