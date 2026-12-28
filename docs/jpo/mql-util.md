# MqlUtil <Badge type="info" text="원본 분석" />

`MqlUtil.mqlCommand` 는 JPO 안에서 MQL 명령을 그대로 실행합니다. `DomainObject` 에 없는 기능 (정책, 역할 목록, 환경 변수, 트리거 끄기 ...) 이 필요하거나, 결과를 문자열 한 줄로 받고 싶을 때 씁니다.

샘플: [XX_MyPartAction_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartAction_mxJPO.java) (mqlCommand 의 $1 인자, notice, print bus)

## 기본 형태

```java
String current = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "current");
String relType = MqlUtil.mqlCommand(context, "print connection $1 select $2 dump", relId, "name");
MqlUtil.mqlCommand(context, "modify bus $1 owner $2", objectId, newOwner);
```

- 명령 안의 `$1`, `$2` ... 를 뒤의 인자로 채웁니다. 값에 공백이나 따옴표가 있어도 안전합니다.
- 결과는 `String` 입니다. MQL 이 끝에 붙이는 줄바꿈을 빼려고 **마지막 한 글자를 잘라서** 반환합니다. 결과가 빈 문자열이면 그대로 반환합니다.
- 명령이 실패하면 MQL 오류 메시지 (마찬가지로 끝 한 글자를 자름) 를 담은 `FrameworkException` 을 던집니다.

::: warning 문자열을 이어 붙이지 않습니다
`"print bus " + id + " select name dump"` 처럼 값을 이어 붙이면 MQL 인젝션 위험이 있고, 이름에 공백이 있으면 명령이 잘못 해석됩니다. 값은 항상 `$1`, `$2` 로 전달합니다.
:::

## 오버로드

| 시그니처 | 설명 |
| --- | --- |
| `mqlCommand(Context, String cmd)` <Badge type="warning" text="폐기" /> | 인자 없는 명령. 대신 `mqlCommand(context, cmd, false, false)` |
| `mqlCommand(Context, String cmd, String... args)` | `$1` 채우기. 가장 많이 씀 |
| `mqlCommand(Context, String cmd, List args)` | 인자를 List 로 |
| `mqlCommand(Context, String cmd, boolean push)` <Badge type="warning" text="폐기" /> | `push` 가 `true` 면 슈퍼유저로 실행. 대신 `mqlCommand(context, cmd, push, false)` |
| `mqlCommand(Context, String cmd, boolean push, String... args)` | 슈퍼유저 + `$1` |
| `mqlCommand(Context, MQLCommand, String cmd)` <Badge type="warning" text="폐기" /> | MQLCommand 객체 재사용. 대신 `mqlCommand(context, cmd, ...)` |
| `mqlCommandStream(Context, String cmd)` | 결과를 `Reader` 로 받음. 실패해도 예외 없이 `null` 을 반환하고 OOTB 는 쓰지 않음 |

쓸 형태와 폐기 형태의 대체는 [MQL 실행, 환경 변수](/jpo/api/util/mql) 에 정리했습니다.

### boolean 인자

`String` 바로 뒤의 `boolean` 은 **`ContextUtil.pushContext` 로 슈퍼유저가 되어 실행할지** 를 정하는 값입니다. `true` 면 실행 전에 `pushContext(context)`, 끝나면 (예외가 나도) `popContext(context)` 합니다. `$1` 에 넣을 값이 없어 `boolean` 을 두 개 주는 형태에서, 두 번째는 한 번에 명령 여러 개를 실행하도록 허용할지를 정합니다. 보통 `false` 로 둡니다.

```java
MqlUtil.mqlCommand(context, "trigger off", true, false);
MqlUtil.mqlCommand(context, "list role $1", true, "*");
```

| 호출 | 실행 사용자 |
| --- | --- |
| `mqlCommand(context, cmd, args...)` | 현재 로그인 사용자 |
| `mqlCommand(context, cmd, true, args...)` | 슈퍼유저 (User Agent) |
| `mqlCommand(context, cmd, false, args...)` | 현재 로그인 사용자 |

::: warning true 를 습관처럼 넣지 않습니다
OOTB 소스에 `true` 형태가 많아 그대로 따라 쓰기 쉽습니다. `true` 를 주면 그 명령 하나를 슈퍼유저로 실행해 권한 검사를 건너뜁니다. 사용자 권한으로 해야 하는 수정 (`modify bus ...`) 에 넣으면 권한이 없는 사용자도 수정할 수 있게 됩니다.
:::

## 많이 쓰는 명령

OOTB JPO 가 많이 쓰는 순서입니다.

| 명령 | 용도 |
| --- | --- |
| `print bus $1 select ...` | 객체 값 읽기. `print bus $1 select $2 dump` 형태가 가장 많음 |
| `modify bus $1 ...` / `mod bus $1 ...` | 객체 수정 (속성, 소유자, `add interface` ...) |
| `notice $1` | 사용자에게 안내 메시지 보여 주기 |
| `temp query bus ...` | 검색. `temp query bus $1 $2 $3 select $4 dump $5` 형태가 많음 |
| `get env ...` | [환경 변수](#환경-변수-rpe) 읽기 (트리거 매크로 등) |
| `print connection $1 ...` | 연결 하나의 정보 |
| `print policy ...` | 정책 상태 목록 등 |
| `print type $1 select $2 dump` | 타입 정보 |
| `trigger off` / `trigger on` | 트리거 끄기 / 켜기 |
| `modify connection ...` / `mod connection ...` | 연결 수정 |
| `expand bus ...` | 관계를 따라 전개 |
| `print person ...` | 사람 정보 |
| `print role $1 select ...` / `list role ...` | 역할 정보, 역할 목록 |
| `disconnect ...` / `connect bus ...` | 연결 해제 / 연결하기 |
| `eval expr $1 on temp query bus ...` | 개수 세기 같은 식 계산 |
| `set env $1 ...` / `set env global $1 ...` | 환경 변수 쓰기 |
| `history off` / `history on` | 이력 남기기 끄기 / 켜기 |
| `print page $1 select content dump` | page 객체 (설정 파일) 내용 읽기 |

### 여러 값 받기

`dump` 뒤에 구분자를 지정하고, 결과를 그 구분자로 자릅니다.

```java
String out = MqlUtil.mqlCommand(context, "print bus $1 select $2 $3 dump $4", objectId, "name", "current", "|");
StringList values = FrameworkUtil.split(out, "|");
```

`FrameworkUtil.split` 은 `StringUtil` 에서 물려받은 메서드입니다.

`temp query` 처럼 결과가 여러 줄이면 한 줄이 객체 하나입니다. 줄바꿈으로 자른 뒤 줄마다 다시 구분자로 자릅니다.

## 사용자에게 메시지 보내기

| 방법 | 결과 |
| --- | --- |
| `MqlUtil.mqlCommand(context, "notice $1", msg)` | 안내 메시지. 창 첫머리에 '통지' 가 붙음 |
| `MqlUtil.mqlCommand(context, "warning $1", msg)` | 경고 메시지. 창 첫머리에 '경고' 가 붙음 |
| `MqlUtil.mqlCommand(context, "error $1", msg)` | 오류 메시지. 창 첫머리에 '오류' 가 붙음 |
| `emxContextUtil_mxJPO.mqlNotice(context, msg)` | 위 `notice $1` 을 그대로 실행하는 OOTB static 메서드. 새 코드에서는 위의 `mqlCommand` 를 바로 씀 |
| `emxContextUtil_mxJPO.mqlError(context, msg)` | 위 `error $1` 을 그대로 실행하는 OOTB static 메서드 |

- 메시지는 바로 뜨지 않고 context 의 클라이언트 작업 목록 (`context.getClientTasks()`) 에 쌓입니다. 화면 JSP 가 요청이 끝날 때 꺼내서 경고창으로 보여 줍니다 (`emxCreateProcess.jsp` 등).
- Check 트리거에서 이벤트를 막을 때는 `notice` 로 이유를 남기고 `1` 을 반환합니다 ([트리거](/trigger/)).

## 트리거 / 이력 끄기

```java
ContextUtil.pushContext(context);
try {
    MqlUtil.mqlCommand(context, "trigger off", false, false);
    MqlUtil.mqlCommand(context, "modify bus $1 $2 $3", objectId, attrName, value);
} finally {
    MqlUtil.mqlCommand(context, "trigger on", false, false);
    ContextUtil.popContext(context);
}
```

::: warning 꼭 finally 에서 다시 켭니다
`trigger off` 는 같은 세션의 이후 명령 전체에 적용됩니다. 공식 문서는 그 세션에만 적용되고 다른 사용자 세션은 영향을 받지 않는다고 설명합니다 ([트리거, 이력 끄기](/schema/api/session#트리거-이력-끄기)). 다시 켜지 않으면 같은 요청 안에서 다른 객체의 트리거 (검사, 알림) 도 건너뜁니다. OOTB 도 `try { trigger off } finally { trigger on }` 형태로 씁니다.
:::

## 환경 변수 (RPE)

RPE (runtime program environment) 는 실행 중인 프로그램들이 이름과 값으로 데이터를 주고받는 메모리입니다. 트리거 매크로의 값도 여기에 들어 있습니다. MQL 에서는 환경 변수 (`env`) 라고 부르지만 운영체제의 환경 변수와는 다릅니다.

| 메서드 | 실행 명령 |
| --- | --- |
| `PropertyUtil.setRPEValue(context, name, value, global)` | `set env $1 $2` / `set env global $1 $2`. 값이 `null` 이나 `""` 면 아무것도 안 함 |
| `PropertyUtil.getRPEValue(context, name, global)` | `get env $1` / `get env global $1` |
| `PropertyUtil.setGlobalRPEValue(context, name, value)` | `setRPEValue(..., true)` 와 같음. 새 코드에서는 `setRPEValue` 를 씀 |
| `MqlUtil.mqlCommand(context, "get env $1", "OBJECTID")` | 트리거 안에서 매크로 값 읽기 |

`global` 이 `false` 인 값은 요청 처리가 끝나면 지워집니다. `true` 인 값은 직접 지우거나 세션이 끝날 때까지 남습니다.

이 값은 뒤에 실행되는 코드에 신호를 보낼 때도 씁니다. 예를 들어 생성 화면 프레임워크는 연결 직전에 `MX_ALLOW_POV_STAMPING` 을 `"true"` 로 넣고, 연결이 끝나면 `"false"` 로 되돌립니다.

## DomainObject 와 나눠 쓰기

| 할 일 | 권장 |
| --- | --- |
| 객체 값 읽기 / 쓰기, 관계 따라가기 | `DomainObject` ([DomainObject](/jpo/domain-object)) |
| 연결 하나의 정보 (`print connection`) | `DomainRelationship.getInfo` 또는 MqlUtil |
| 정책 / 타입 / 역할 같은 관리 객체 정보 | MqlUtil (`print policy`, `list role`) |
| 트리거 / 이력 끄기, 환경 변수 | MqlUtil |
| 큰 결과 | `getRelatedObjects`, `findObjects` 의 개수 제한 |
