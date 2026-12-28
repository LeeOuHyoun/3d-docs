# 이력 (history) <Badge type="info" text="원본 분석" />

객체와 연결의 이력 (history) 을 읽고, 트리거에서 이번 트랜잭션의 이력을 Map 으로 바꾸고, 이력을 직접 남기거나 잠시 끄는 방법입니다. 화면에 보이는 방법부터 보려면 [이력 다루기](/jpo/history-guide) 를 봅니다. 예제의 `part`, `relId` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다.

샘플: [XX_UtilHistory_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilHistory_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 객체의 이력을 모두 읽기 | [`UINavigatorUtil.getHistoryData(context, objectId)`](#객체-이력-모두-읽기) |
| 가장 최근 이력 한 건 읽기 | [`getHistoryData` 결과 목록의 마지막 값](#가장-최근-이력-읽기) |
| 한 종류 이벤트 (소유자 변경 ...) 이력만 읽기 | [`obj.getInfoList(context, "history.changeowner")`](#한-종류-이벤트-이력만-읽기) |
| 연결의 이력 읽기 | [`new Relationship(relId).getHistory(context)`](#연결-이력-읽기) |
| 트리거에서 이번 트랜잭션의 이력을 Map 으로 바꾸기 | [`TransactionTriggerUtil.parseHistory(context, args[0])`](#트랜잭션-이력을-map-으로-바꾸기) |
| 이력 직접 남기기 | [`MqlUtil.mqlCommand(context, "modify bus $1 add history $2 comment $3", ...)`](#이력-남기기) |
| 이력을 남기지 않고 고치기 | [`history off` … `finally` 에서 `history on`](#이력-잠시-끄기) |
| 이벤트 이름을 사용자 언어로 바꾸기 | [`EnoviaResourceBundle.getHistoryI18NString(context, event, lang)`](#이벤트-이름-번역) |

## 이력 한 건의 모양

이력 한 건은 이벤트, 사용자, 시각, 상태, 설명이 한 줄로 이어진 문자열입니다. 예를 들면 아래와 같습니다.

```text
modify - user: Test Everything  time: 7/1/2008 4:36:51 PM  state: Preliminary  Design Purchase: Design  was:
change project - user: VPLMAdminUser  time: 6/18/2015 3:41:16 PM  state: Create  project:   was: Default
```

| 부분 | 값 (위 첫 줄) |
| --- | --- |
| 이벤트 | `modify` (` - user:` 앞) |
| 사용자 | `Test Everything` |
| 시각 | `7/1/2008 4:36:51 PM` |
| 상태 | `Preliminary` |
| 설명 | `Design Purchase: Design  was:` (상태 뒤 나머지) |

- 항목 사이는 공백 두 개입니다. OOTB 코드 (`TransactionTriggerUtil`, `UINavigatorUtil`) 도 `- user:`, `time:`, `state:`, 공백 두 개로 자릅니다.
- 이벤트 이름 뒤에 말이 더 붙는 것도 있습니다. 연결 이력은 `connect Active Version to` 처럼 관계 이름이 붙고, [직접 남긴 이력](#이력-남기기) 은 이벤트가 `(Review)` 처럼 괄호에 들어 있습니다.
- 시각은 서버의 날짜 형식으로 나오고, 설명의 모양은 이벤트마다 다릅니다. 문자열을 자르는 코드를 쓰기 전에 MQL 로 실제 이력을 출력해 봅니다 ([이력 읽기](/schema/api/history#이력-읽기)).

## 객체 이력 모두 읽기

객체 하나의 이력을 이벤트, 시각, 사용자, 상태, 설명 목록으로 받습니다. OOTB 이력 화면 (`emxHistorySummary.jsp`) 이 쓰는 메서드입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `UINavigatorUtil.getHistoryData(context, objectId)` | `objectId`: 객체 id | `HashMap`. 아래 키. 이력이 많으면 최근 `emxFramework.History.maxRecords` 건만 |

| 키 | 값 |
| --- | --- |
| `action` | `StringList`. 이력마다 이벤트 (`history.event`) |
| `time`, `user`, `state`, `description` | `StringList`. 이력마다 하나 (`history.time` ...) |
| `modifiedName` | `String`. 이벤트에 `change name` 이 있으면 지금 이름, 없으면 `""` |
| `MaxRecords` | `String`. 잘랐으면 최대 건수 (`"2000"`), 아니면 `"NoMessage"` |

```java
Map history = UINavigatorUtil.getHistoryData(context, objectId);
StringList actions = (StringList) history.get("action");
StringList times = (StringList) history.get("time");
StringList users = (StringList) history.get("user");
```

- 다섯 목록에서 순번이 같은 값끼리 이력 한 건입니다. 오래된 이력부터 순서대로 들어 있습니다.
- `time`, `user`, `state` 의 값 앞에는 `time: `, `user: `, `state: ` 가 붙어 있습니다. OOTB 이력 화면처럼 이 앞부분을 잘라 내고 씁니다. 샘플에서는 `valueAt` 이 이 일을 합니다.
- 최대 건수는 설정 `emxFramework.History.maxRecords` (OOTB 값은 `2000`, 0 이하로 적어도 `2000`) 입니다. 이력이 이보다 많으면 오래된 것은 빼고 최근 것만 읽습니다.
- 객체가 없거나, 설정 값이 숫자가 아니거나, 읽다가 실패하면 원래 예외의 메시지를 담은 `MatrixException` 이 납니다.
- 서버를 두 번 (이력이 최대 건수보다 많으면 세 번) 호출합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `UINavigatorUtil.getHistoryData(context, objectId, select)` | 최대 건수가 없어 이력이 많아도 모두 읽음. `select` 로 지정한 연결의 이력까지 뒤에 덧붙이는 형태라 OOTB 이력 화면이 연결 이력을 함께 보일 때만 씀. 덧붙인 이력은 상태가 없음 (`state` 값이 `state: ` 뿐) |
| `UINavigatorUtil.getHistoryData(context, type, name, revision)` | 객체 id 대신 타입, 이름, 리비전으로 찾음. 반환하는 키가 `history`, `user`, `time`, `state` 뿐이라 이벤트와 설명을 직접 잘라야 함. OOTB 에서 쓰지 않음 |
| `obj.getInfoList(context, "history.time")` 등 select 다섯 개 | `getHistoryData` 가 안에서 하는 일을 직접 하는 것. 최대 건수가 없어 이력이 많아도 모두 읽음 |
| `bo.getHistory(context)` (`BusinessObject`) | 이벤트, 사용자, 시각이 나뉘지 않은 문자열 목록만 반환함. OOTB 에서 쓰지 않음 |
| `bo.getFilteredHistory(context, events, excludeEvents, user, fromDate, toDate, last, state, descending, limit)` | 설명이 문장이 아니라 이름과 값의 목록 (`History.getInfo()`) 으로 나뉘어 와서 직접 이어 붙여야 함. OOTB 에서 드물게 씀 (`emxPlayButtonSummaryBase_mxJPO.java`). 이벤트, 사용자, 기간, 상태로 골라 읽을 때는 이것을 씀 |

`getFilteredHistory` 는 `History` 객체의 목록을 반환합니다 (`getEvent()`, `getUser()`, `getTime()`, `getState()`, `getInfo()`). 거르지 않을 조건에는 `null` 이나 `0` 을 넣습니다.

| 파라미터 | 뜻 (공식 Javadoc) |
| --- | --- |
| `events`, `excludeEvents` | 이벤트 이름 목록과, 그 이벤트를 뺄지 (`true`) 그것만 읽을지 (`false`). `connect` 를 넣으면 `disconnect` 도 포함 |
| `user`, `state` | 그 사용자가 남긴 이력만, 그 상태일 때 남은 이력만 |
| `fromDate`, `toDate` | 기간. 1970-01-01 00:00 GMT 부터의 밀리초 |
| `last` | `true` 면 조건에 맞는 마지막 한 건만 |
| `descending` | `true` 면 최근 이력부터. `false` 면 오래된 이력부터 |
| `limit` | 최대 건수. 5000 까지이고, 0 이하면 5000 |

## 가장 최근 이력 읽기

[객체 이력 모두 읽기](#객체-이력-모두-읽기) 의 `getHistoryData` 가 반환하는 목록은 오래된 이력부터 순서대로라서, 마지막 값이 가장 최근 이력입니다.

```java
Map history = UINavigatorUtil.getHistoryData(context, objectId);
StringList actions = (StringList) history.get("action");
StringList times = (StringList) history.get("time");
String lastAction = actions == null || actions.isEmpty() ? "" : (String) actions.get(actions.size() - 1);
String lastTime = times == null || times.isEmpty() ? "" : (String) times.get(times.size() - 1);
```

- 마지막으로 바꾼 사람처럼 값 하나만 필요하면 `part.getInfo(context, "history.user[-1]")` 로 읽습니다. `[-1]` 은 마지막 값이라는 뜻입니다 ([항목으로 고르기](/schema/api/history#항목으로-고르기)). 이 값도 앞에 `user: ` 가 붙어 있습니다.
- `getHistoryData` 는 마지막 한 건만 볼 때도 이력을 최근 2000 건 (설정 값) 까지 읽습니다. 한 종류 이벤트의 최근 값만 필요하면 [한 종류 이벤트 이력만 읽기](#한-종류-이벤트-이력만-읽기) 가 가볍습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `obj.getInfo(context, "history.count")` + `obj.getInfo(context, "history[" + n + "]")` | 첫 이력의 순번이 0 인지 1 인지 확인 못 함 <Badge type="danger" text="검증 필요" />. 마지막 한 건은 `history[-1]` 로 읽을 수 있어 순번을 계산할 필요가 없음 |
| `bo.getFilteredHistory(context, null, false, null, 0, 0, true, null, false, 0)` | `last` 가 `true` 라서 마지막 이력 한 건만 읽음. 설명이 이름과 값으로 나뉘어 와서 직접 이어 붙여야 함 |
| `history.time.between[시각\|]` 같은 범위 select | 그 시각 뒤의 이력을 모두 읽음. `[시작\|끝]` 으로 기간을 정할 수도 있음. 최근 한 건을 고르는 용도가 아님 |

## 한 종류 이벤트 이력만 읽기

소유자 변경, 연결처럼 한 종류 이벤트의 이력만 읽습니다. 이벤트 select 는 값이 여러 개라 `getInfoList` 로 받습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getInfoList(context, "history.changeowner")` | `history.` + 이벤트 select 이름 | `StringList`. 그 이벤트의 이력 한 건씩 ([이력 한 건의 모양](#이력-한-건의-모양)) |

| OOTB 가 쓰는 이벤트 select | 쓰는 곳 |
| --- | --- |
| `history.changeowner` | emxCPNNotificationUtilBase_mxJPO.java (직전 소유자) |
| `history.connect` | emxProgramObjectMigrationBase_mxJPO.java |
| `history.checkin` | emxCommonDocumentMigrationBase_mxJPO.java |
| `history.changeproject`, `history.changeorganization` | emxProgramMigrationRestorePOV_mxJPO.java (직전 협업 공간, 조직) |
| `history.custom` | enoECMChangeOrderBase_mxJPO.java |

```java
StringList ownerChanges = part.getInfoList(context, "history.changeowner");
String last = ownerChanges.isEmpty() ? "" : (String) ownerChanges.get(ownerChanges.size() - 1);
int index = last.lastIndexOf("was:");
String previousOwner = index < 0 ? "" : last.substring(index + "was:".length()).trim();
```

- `getInfo(context, "history.changeowner")` 는 첫 값만 반환합니다 ([getInfoList](/jpo/api/domain-object#getinfolist)).
- 값을 바꾼 이력의 설명은 `owner: 새값  was: 이전값` 모양이라서 마지막 `was:` 뒤가 직전 값입니다. 이전 값이 비어 있었으면 `was:` 로 끝납니다.
- 위 표에 없는 이벤트의 select 이름 (`history.` 뒤) 은 [이벤트로 고르기](/schema/api/history#이벤트로-고르기) 에 있습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "history.changeowner")` | 이력 여러 건을 한 문자열로 받아 직접 잘라야 함 |
| `ChangeUtil.getHistory(context, objectId, select)` (enterprisechangemgt.jar) | 변경 관리 (ECM) 앱 전용. 결과도 위와 같은 한 문자열 |

## 연결 이력 읽기

연결 하나의 이력을 읽습니다. 수량 같은 관계 속성을 바꾼 이력은 객체가 아니라 연결에 남습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `new Relationship(relId).getHistory(context)` | `relId`: 연결 id | `StringList`. 이력 한 건에 문자열 하나 |

```java
StringList relHistory = new Relationship(relId).getHistory(context);
```

- 문자열에 이력 한 건 전체가 들어 있는지, 설명만 들어 있는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />. 이벤트, 사용자, 시각을 나눠 받아야 하면 아래 표의 `getFilteredHistory` 를 씁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `rel.getFilteredHistory(context, events, excludeEvents, user, fromDate, toDate, last, descending, limit)` | 설명을 이름과 값의 목록으로 반환해 직접 이어 붙여야 함. 파라미터는 [객체의 것](#객체-이력-모두-읽기) 에서 `state` 만 뺀 것인데, 공식 Javadoc 은 이쪽의 `fromDate`, `toDate` 를 초 단위라고 적음 |
| `DomainRelationship.SELECT_HISTORY` (`"history[connection]"`) | 공식 Javadoc 에는 연결의 이력을 읽는 select 라고만 적혀 있음. OOTB 에서 쓰지 않음 |

## 트랜잭션 이력을 Map 으로 바꾸기

트랜잭션 트리거가 받는 `${TRANSHISTORY}` ([트리거 매크로](/trigger/jpo-args)) 는 이번 트랜잭션에서 객체와 연결에 생긴 이력을 모두 이어 붙인 문자열입니다. 이 문자열을 객체와 연결마다 이벤트 목록으로 나눠 Map 에 담습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `TransactionTriggerUtil.parseHistory(context, transHistory)` | `transHistory`: `${TRANSHISTORY}` 값 (트리거 인자 `args[0]`) | `HashMap`. 키는 `id_종류` (객체는 `1234.5678.9012.3456_businessobject`, 연결은 `..._connection`), 값은 `이벤트_시각` 을 `\|` 로 이은 문자열 |

| 전달한 값 | 결과 |
| --- | --- |
| `null`, `""` | 빈 `HashMap` |
| `id=` 가 없는 문자열 | 키 `null`, 값 `""` 하나 |
| `id=… type=… triggerName=… history=…` 가 이어진 문자열 | `id=` 마다 키 하나. `type=` 의 값이 종류, `history=` 의 값이 이벤트들. 이벤트 하나는 `modify_7/1/2008 4:36:51 PM` 처럼 이벤트 + `_` + 시각 (시각이 없으면 이벤트만) |

```java
HashMap parsed = TransactionTriggerUtil.parseHistory(context, args[0]);
for (Object key : parsed.keySet()) {
    String[] idAndKind = String.valueOf(key).split("_");
    StringList events = FrameworkUtil.split((String) parsed.get(key), "|");
}
```

- 종류는 대소문자를 가리지 않고 비교합니다 (`"businessobject".equalsIgnoreCase(idAndKind[1])`). 이력이 하나도 없는 문자열이면 키가 `null` 하나뿐이므로 먼저 `parsed.containsKey(null)` 로 거릅니다.
- `history=` 의 값은 `print bus ... select history` 의 결과와 같은 모양입니다 ([이력 한 건의 모양](#이력-한-건의-모양)). 시각도 서버의 날짜 형식으로 나옵니다.
- 이력을 꺼 두어도 (`history off`) `${TRANSHISTORY}` 는 전달됩니다.
- 실행하고 나면 세션이 끝날 때까지 남는 환경 변수 (global) `USER` 에 첫 이벤트의 사용자 이름이 들어갑니다. 다른 코드가 같은 이름을 쓰고 있으면 그 값을 덮어씁니다 ([환경 변수 읽고 쓰기](/jpo/api/util/mql#환경-변수-읽고-쓰기)).
- 실패하면 스택 추적을 콘솔에 출력하고 같은 예외를 다시 던집니다. 환경 변수를 읽고 쓰느라 서버를 호출합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `TransactionTriggerUtil.parseEvents(context, events)` | `parseHistory` 가 객체마다 호출하는 안쪽 메서드. 객체 하나의 `history=` 뒤 부분만 받음 |
| `emxTransactionNotificationUtil_mxJPO.parseHistory`, `parseEvents` | 같은 코드를 JPO 에 따로 둔 것. `emxClassificationTransactionNotificationBase`, `emxLibraryCentralSubscriptionBase` 에도 `parseEvents` 사본이 있음 |
| `MqlUtil.mqlCommand(context, "get env $1", "TRANSHISTORY")` | 트리거 인자로 받는 대신 같은 문자열을 환경 변수에서 읽는 것. Map 으로 나누는 일은 따로 해야 함 (`emxCommonDocumentBase_mxJPO.java`) |

## 이력 남기기

"검토함", "ERP 로 보냄" 처럼 ENOVIA 가 자동으로 남기지 않는 일을 객체의 이력에 한 건 남깁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MqlUtil.mqlCommand(context, "modify bus $1 add history $2 comment $3", objectId, event, comment)` | `event`: 이벤트 이름 (`"Review"`). `comment`: 설명 | `String` (보통 `""`) |

```java
MqlUtil.mqlCommand(context, "modify bus $1 add history $2 comment $3", objectId, "Review", "Checked by " + context.getUser());
```

- 사용자, 시각, 상태는 지금 값이 자동으로 들어갑니다. 이벤트는 `(Review)` 처럼 괄호에 들어간 채로 읽히고, OOTB 이력 화면은 괄호를 떼고 보여 줍니다.
- 이력을 지우는 명령은 [이력 삭제](/schema/api/history#이력-삭제) 에 있습니다.
- 이력을 남기는 데 필요한 권한은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />. OOTB 는 슈퍼유저로 실행하는 형태 (`mqlCommand(context, cmd, true, values...)`) 로도 남깁니다 ([명령 하나만 슈퍼유저로 실행하기](/jpo/api/util/mql#명령-하나만-슈퍼유저로-실행하기)).
- [pushContext](/jpo/api/util/transaction) 안에서 고친 내용은 이력의 사용자가 User Agent 로 남습니다. 그래서 OOTB 는 실제 사용자 이름을 설명에 적은 이력을 따로 남기기도 합니다 (`emxCPNProductDataLifecycleBase_mxJPO.java`).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `"modify bus " + id + " add history '…' comment '…'"` 이어 붙이기 | 값에 따옴표가 있으면 깨지고 MQL 인젝션 위험. OOTB 일부에 남아 있음 |
| `ChangeUtil.addHistory(context, …)` (enterprisechangemgt.jar) | 변경 관리 (ECM) 앱 전용 |

## 이력 잠시 끄기

여러 `DomainObject` 메서드로 고치는 동안 이력이 남지 않게 합니다. 명령 하나만 이력 없이 실행하려면 [트리거, 이력 없이 실행하기](/jpo/api/util/mql#트리거-이력-없이-실행하기) 의 형태를 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MqlUtil.mqlCommand(context, "history off", false, false)` … `finally` 에서 `"history on"` | 없음 | `String` |

```java
MqlUtil.mqlCommand(context, "history off", false, false);
try {
    part.setAttributeValue(context, attrStatus, "Checked");
} finally {
    MqlUtil.mqlCommand(context, "history on", false, false);
}
```

- 꼭 `finally` 에서 다시 켭니다. OOTB 도 `try` / `finally` 로 짝을 맞춥니다 (`emxCommonInitiateRouteBase_mxJPO.java`).
- 다시 켤 때까지 이 세션에서 실행하는 모든 명령에 적용됩니다 ([트리거, 이력 끄기](/schema/api/session#트리거-이력-끄기)). 시스템 관리자만 쓸 수 있는 명령인지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 뒤의 두 `false` 가 무엇인지와, OOTB 에 보이는 `mqlCommand(context, "history off;", true)`, `mqlCommand(context, "history on;")` 대신 쓰는 이유는 [값이 없는 명령 실행하기](/jpo/api/util/mql#값이-없는-명령-실행하기) 에 있습니다. 이 두 형태는 폐기되었습니다.

자세히: [트리거 / 이력 끄기](/jpo/mql-util#트리거-이력-끄기)

## 이벤트 이름 번역

`change owner` 같은 이벤트 이름을 화면에 보일 라벨로 바꿉니다. 이력을 표로 반환하는 JPO 에서 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `EnoviaResourceBundle.getHistoryI18NString(context, event, lang)` | `event`: 이벤트 이름. `lang`: 언어 (`ko`, `en` ...) | `String`. `emxFrameworkStringResource` 의 `emxFramework.History.<공백을 _ 로 바꾼 이름>` 값 |

| 호출 | 결과 |
| --- | --- |
| `getHistoryI18NString(context, "change owner", "ko")` | `소유자 변경` |
| `getHistoryI18NString(context, "change owner", "en")` | `Change Owner` |
| `getHistoryI18NString(context, "promote", "ko")` | `진행` |

```java
String label = EnoviaResourceBundle.getHistoryI18NString(context, "change owner", context.getLocale().getLanguage());
```

- 위 결과는 OOTB 리소스 파일의 값입니다. 값이 비어 있는 키면 전달한 이름을 그대로 반환합니다.
- 리소스에 없는 이벤트 이름이면 라벨 대신 키 (`emxFramework.History.Send_To_ERP`) 를 반환합니다. 직접 남긴 이력의 이벤트가 이런 경우이므로, OOTB 이력 화면처럼 반환값이 키와 같으면 원래 이름을 보여 줍니다. 라벨을 추가하는 방법은 [이력 직접 남기기](/jpo/history-guide#이력-직접-남기기) 에 있습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `i18nNow.getHistoryI18NString(event, lang)` | 같은 키를 context 없이 `i18nNow.GetString` 으로 찾는 예전 형태 |

## 샘플 JPO

[XX_UtilHistory_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilHistory_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getHistoryRows` | `objectId` | `MapList` (이력마다 `action`, `time`, `user`, `state`, `description`) | [getHistoryData](#객체-이력-모두-읽기) 의 다섯 목록을 행으로. `time: ` 같은 앞부분은 붙어 있을 때만 뗌 |
| `getLatestHistory` | `objectId` | `Map` (`action`, `time`, `user`, `state`, `description`). 이력이 없으면 값이 `""` | [가장 최근 이력 읽기](#가장-최근-이력-읽기) |
| `getPreviousOwner` | `objectId` | `String` (마지막 소유자 변경 직전의 소유자. 없으면 `""`) | [한 종류 이벤트 이력만 읽기](#한-종류-이벤트-이력만-읽기) |
| `addReviewHistory` | `objectId`, `comment` | 없음 | [이력 남기기](#이력-남기기). **이력을 더함** |
| `updateStatusWithoutHistory` | `objectId`, `status` | 없음 | [이력 잠시 끄기](#이력-잠시-끄기). **속성을 바꿈** |

::: details XX_UtilHistory_mxJPO.java

<<< @/../JPOSample/util/XX_UtilHistory_mxJPO.java

:::

::: warning
샘플의 속성 이름 (`attribute_MyStatus`) 은 예시입니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `UINavigatorUtil` | `getHistoryDescriptionDisplayString` (2 형태) | 화면용 |
:::
