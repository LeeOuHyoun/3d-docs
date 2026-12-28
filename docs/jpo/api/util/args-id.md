# 인자, JPO 호출, id <Badge type="info" text="원본 분석" />

JPO 가 받은 `args` 에서 값을 꺼내고, 다른 JPO 를 호출하고, 표 화면에서 전달된 행 값과 객체 id 를 다루는 메서드입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다.

샘플: [XX_UtilArgs_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilArgs_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 받은 `args` 를 Map 으로 되돌리기 | [`JPO.unpackArgs(args)`](#전달된-인자-꺼내기) |
| 다른 JPO 의 메서드를 이름으로 호출하기 | [`JPO.invoke(context, "이름", null, "메서드", JPO.packArgs(map), 반환형.class)`](#다른-jpo-호출하기) |
| 표, 구조 브라우저에서 고른 행의 objectId 꺼내기 | [`FrameworkUtil.getSplitTableRowIds(rowIds)`](#objectid-꺼내기) |
| 고른 행의 연결 id, 부모 id, 행 위치 꺼내기 | [`FrameworkUtil.split(rowId, "\|")` 로 나눠 값의 개수로 읽기](#연결-id-부모-id-까지-꺼내기) |
| 문자열이 객체 id 형식인지 확인 | [`FrameworkUtil.isObjectId(context, s)`](#id-형식-확인) |
| 객체 id 를 physicalid 로 바꾸기 | [`FrameworkUtil.getPIDfromOID(context, id)`](#physicalid-와-id-바꾸기) |
| physicalid 를 객체 id 로 바꾸기 | [`FrameworkUtil.getOIDfromPID(context, pid)`](#physicalid-와-id-바꾸기) |
| 연결 physicalid 를 연결 id 로 바꾸기 | [`FrameworkUtil.getRelIDfromPID(context, pid)`](#physicalid-와-id-바꾸기) |

## 전달된 인자 꺼내기

화면, 트리거, `JPO.invoke` 가 호출하는 JPO 메서드는 모두 `(Context context, String[] args)` 를 받습니다. 화면이나 다른 JPO 가 Map 을 `JPO.packArgs` 로 감싸 전달하므로 호출된 메서드는 `JPO.unpackArgs` 로 되돌립니다. 어떤 키가 들어 있는지는 호출한 곳마다 다릅니다 ([호출 종류별 인자 구조](/jpo/args)).

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `JPO.unpackArgs(args)` | `args`: 메서드가 받은 `String[]` 그대로 | `JPO.packArgs` 로 감쌌던 객체. 보통 `Map` (`HashMap`). 캐스팅해서 받음 |

| 호출 | 결과 |
| --- | --- |
| `JPO.unpackArgs(JPO.packArgs(map))` | `map`. 같은 스레드에서는 같은 객체 (`==` 가 `true`) |
| `JPO.unpackArgs(new String[0])`, `JPO.unpackArgs(new String[] {"1.2.3.4"})` | `Exception`: `The argument was not properly packed, count != 2` |
| `JPO.unpackArgs(new String[] {"1.2.3.4", "Part"})` | `ClassNotFoundException: 1.2.3.4`. 첫 번째 요소를 클래스 이름으로 읽음 |
| `JPO.unpackArgs(null)` | `NullPointerException` |

```java
Map programMap = (Map) JPO.unpackArgs(args);
String objectId = (String) programMap.get("objectId");
boolean hasObject = UIUtil.isNotNullAndNotEmpty(objectId);
```

- 메모리에서 꺼내기만 하고 서버를 호출하지 않습니다.
- 값은 대부분 `String` 이고 없는 키는 `null` 입니다. `"null"` 문자열이 오기도 하므로 [빈 값 확인](/jpo/api/util/string-list) 의 `UIUtil.isNullOrEmpty` 로 거릅니다.
- 트리거, MQL `execute program` (`mxMain`), `program[...]` select 로 호출된 메서드의 `args` 는 `packArgs` 로 감싸지 않은 값이 순서대로 들어 있는 배열입니다. `unpackArgs` 를 호출하면 위 예외가 나므로 `args[0]` 처럼 바로 읽습니다 ([트리거](/trigger/), [MQL 에서 실행](/jpo/#mql-에서-실행-mxmain)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `JPO.unpackArgs(args, retain)` | `unpackArgs(args)` 가 환경 변수 `MX_RETAIN_OBJECT_AFTER_UNPACK` 값 (없으면 `true`) 을 넣어 그대로 호출. `false` 면 꺼내면서 저장소에서 지워 같은 `args` 를 다시 꺼낼 수 없음 |
| `UIUtil.getValue(map, key)` | `null` 을 `""` 로 바꾸고 앞뒤 공백을 지움. `"null"` 문자열은 그대로라 `isNullOrEmpty` 확인이 또 필요함. 값이 `String` 이 아니면 `ClassCastException`. OOTB 는 검색 화면 JPO 에서만 씀 |

## 다른 JPO 호출하기

다른 JPO 의 메서드를 이름으로 호출할 때 씁니다. 전달할 값은 Map 에 담아 `JPO.packArgs` 로 감싸고, 호출된 메서드는 [전달된 인자 꺼내기](#전달된-인자-꺼내기) 처럼 꺼냅니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `JPO.invoke(context, "이름", null, "메서드", JPO.packArgs(map), 반환형.class)` | `"이름"`: 프로그램 이름. 클래스 이름에서 `_mxJPO` 를 뺀 것 (`"XX_UtilArgs"`). 세 번째: 생성자에 전달할 `String[]` (보통 `null`). `"메서드"`: 호출할 메서드 이름. 다섯 번째: 메서드에 전달할 `String[]` | 그 메서드가 반환한 객체. `반환형.class` 는 읽지 않으므로 호출한 코드에서 캐스팅함. 서버가 반환한 결과가 비면 `null` |
| `JPO.packArgs(map)` | `map`: 전달할 값. 보통 `HashMap` | 길이 2 인 `String[]`. 첫 번째 요소는 `$$MXRIP$$\|` 와 클래스 이름, 두 번째 요소는 저장소 키 |

| 호출 | 결과 |
| --- | --- |
| `JPO.packArgs(map)` | `["$$MXRIP$$\|java.util.HashMap", "113786060"]`. 키 숫자는 호출할 때마다 다름 |
| `JPO.packArgs(null)` | `NullPointerException` |
| 다른 스레드에서 그 결과로 `JPO.unpackArgs` | `null` |

```java
Map params = new HashMap();
params.put("objectId", objectId);
MapList children = (MapList) JPO.invoke(context, "XX_ObjectApi", null, "getChildParts", JPO.packArgs(params), MapList.class);
```

- 서버 (커널) 를 호출해 그 JPO 를 실행합니다. `packArgs` 는 서버를 호출하지 않습니다.
- 받은 `context` 를 그대로 전달합니다. 사용자와 트랜잭션은 [다른 사용자 / 다른 JPO 호출과 context](/jpo/transaction-context#다른-사용자-다른-jpo-호출과-context) 를 봅니다.
- 호출한 메서드가 예외를 던지면 그 메시지를 담은 `MatrixException` 이 납니다. 호출한 메서드가 남긴 `notice` 같은 메시지는 context 에 쌓였다가 화면에 나옵니다 ([사용자에게 메시지 띄우기](/jpo/api/util/mql#사용자에게-메시지-띄우기)).
- 호출 대상이 표나 폼에서 호출되는 메서드면 화면이 전달하는 Map 모양 (`objectList`, `paramList`, `paramMap` ...) 을 그대로 만들어야 합니다 ([다른 곳에서 JPO 호출하기](/jpo/#다른-곳에서-jpo-호출하기)).
- `packArgs` 는 Map 을 복사하지 않고 지금 스레드의 저장소에 넣은 뒤 키만 전달합니다. 호출된 메서드가 꺼내는 Map 은 호출한 곳의 Map 과 같은 객체이므로, 그 메서드가 Map 을 고치면 호출한 곳의 Map 도 바뀝니다. context 가 로컬이 아닐 때 (다른 서버에 접속한 context) 만 `invoke` 가 그 객체를 직렬화해 복사본을 전달합니다.
- 프로그램 이름에는 `_mxJPO` 를 붙이지 않습니다. OOTB 도 뺀 이름으로 호출합니다.
- 숫자는 `String` 으로 바꿔 반환하게 만듭니다. 공식 가이드에 따르면 3DSpace 는 `int` 와 `Integer` 를 값이 아니라 실행 상태 (`0` 이면 성공) 로 해석합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `JPO.invoke(context, "이름", null, "메서드", args)` (반환형 인자 없음) | 실행 결과를 나타내는 `int` (`status`) 만 반환함. `mxMain` 처럼 `int` 를 반환하는 메서드에만 씀 |
| `JPO.invoke(context, 클래스.class, 인자...)`, `JPO.invoke(context, 클래스.class, 반환형.class)`, `JPO.invoke(context, JPOInvocationParams)` | 클래스나 `JPOInvocationParams` 로 호출하는 형태. 앞의 둘은 `mxMain` 을 호출. OOTB 에서 쓰지 않음 |
| `JPO.invokeLocal(...)` (3 형태) | 서버 커널을 거치지 않고 지금 JVM 에서 JPO 객체를 만들어 호출. `throws Throwable` 로 선언되어 있음. OOTB 에서 드물게 씀 |
| `JPO.packArgsRemote(map)` | Map 을 직렬화한 복사본을 만듦. 공식 Javadoc 은 일반적인 JPO 호출에 쓰지 말라고 함. 다른 스레드 ([백그라운드 실행](/jpo/api/util/etc#백그라운드로-실행하기) 등) 로 Map 을 전달할 때만 씀. OOTB 에서 쓰지 않음 |
| `new XX_Other_mxJPO(context, args).method(context, args)`, `XX_Other_mxJPO.method(...)` | 컴파일할 때 그 클래스가 있어야 함 ([다른 JPO 에서](/jpo/#다른-jpo-에서)) |

## 표, 구조 브라우저에서 고른 행의 값 나누기

표나 [구조 브라우저](/ui-components/structure-browser/) (Structure Browser) 에서 행을 고르고 버튼을 누르면 JPO 는 고른 행마다 `emxTableRowId` 값을 받습니다. 값 하나에 연결 id, 객체 id, 부모 id, 행 위치가 `|` 로 이어져 있습니다.

### 행 값의 모양

| 화면 | 값 | 예 |
| --- | --- | --- |
| 표 (`emxTable.jsp`), 연결 id 가 없는 행 | `objectId` | `1.2.3.4` |
| 표, 연결 id 가 있는 행 | `relId\|objectId` | `5.6.7.8\|1.2.3.4` |
| 구조 브라우저 | `relId\|objectId\|parentId\|행위치` | `5.6.7.8\|1.2.3.4\|9.9.9.9\|0,1` |
| 구조 브라우저의 맨 위 행 | `\|objectId\|\|0` | `\|1.2.3.4\|\|0` |

- 구조 브라우저는 없는 연결 id 와 부모 id 를 `""` 로 채워 언제나 네 개의 값을 만듭니다.
- 행 위치는 상위 행의 위치 뒤에 그 아래에서 몇 번째 행인지 (`0` 부터) 를 쉼표로 이은 값입니다. 맨 위 행이 `0`, 그 아래 첫 번째 행이 `0,0`, 두 번째 행이 `0,1` 입니다. OOTB 는 행 위치가 `0` 이면 맨 위 행을 고른 것으로 봅니다.
- 값은 `programMap.get("emxTableRowId")` 로 꺼냅니다. 호출하는 JSP 에 따라 고른 행 모두가 `String[]` 로 오기도 하고 첫 행만 `String` 으로 오기도 합니다. `RequestValuesMap` 안에 `String[]` 로 들어 있기도 합니다 ([공통](/jpo/args#공통)).

### objectId 꺼내기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.getSplitTableRowIds(rowIds)` | `rowIds`: `emxTableRowId` 값 배열 | `String[]`. 행과 같은 순서의 objectId. `rowIds` 가 `null` 이거나 빈 배열이면 빈 배열 |

| 행 값 | 결과 |
| --- | --- |
| `1.2.3.4` | `1.2.3.4` |
| `5.6.7.8\|1.2.3.4` | `1.2.3.4` |
| `\|1.2.3.4\|\|0` | `1.2.3.4` |
| `\|1.2.3.4\|9.9.9.9\|0,0` | `1.2.3.4` |
| `5.6.7.8\|1.2.3.4\|9.9.9.9\|0,1` | `1.2.3.4` |
| `\|1.2.3.4` | `\|1.2.3.4`. 받은 값 그대로 |
| `a\|b\|c\|d\|e` | `a\|b\|c\|d\|e`. 받은 값 그대로 |

```java
Map programMap = (Map) JPO.unpackArgs(args);
String[] rowIds = (String[]) programMap.get("emxTableRowId");
String[] selectedIds = FrameworkUtil.getSplitTableRowIds(rowIds);
MapList selected = DomainObject.getInfo(context, selectedIds, StringList.create(DomainConstants.SELECT_NAME));
```

- 문자열만 자르고 서버를 호출하지 않습니다. 고른 행의 객체가 있는지는 확인하지 않습니다.
- 화면이 만들지 않는 모양 (`|1.2.3.4` 처럼 값이 둘인데 앞이 빈 경우) 은 그대로 반환하므로 결과도 id 가 아닙니다.

### 연결 id, 부모 id 까지 꺼내기

연결을 해제하거나 부모를 알아야 할 때는 행 값을 `FrameworkUtil.split(rowId, "|")` 로 잘라 값의 개수로 읽습니다. `split` 은 맨 앞의 빈 값 하나를 버리므로 구조 브라우저에서 연결 id 가 없는 행은 값이 세 개가 됩니다 ([문자열 자르기](/jpo/api/util/string-list)).

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.split(rowId, "\|")` | `rowId`: 행 값 하나 | `StringList`. 값의 개수에 따라 아래 표처럼 읽음 |

| 값 개수 | 행 | `[0]` | `[1]` | `[2]` | `[3]` |
| --- | --- | --- | --- | --- | --- |
| 1 | 표, 연결 id 없음 | objectId | | | |
| 2 | 표, 연결 id 있음 | relId | objectId | | |
| 3 | 구조 브라우저, 연결 id 없음 (맨 위 행 등) | objectId | parentId (맨 위 행은 `""`) | 행 위치 | |
| 4 | 구조 브라우저, 연결 id 있음 | relId | objectId | parentId | 행 위치 |

| 호출 | 결과 |
| --- | --- |
| `FrameworkUtil.split("1.2.3.4", "\|")` | `["1.2.3.4"]` |
| `FrameworkUtil.split("5.6.7.8\|1.2.3.4", "\|")` | `["5.6.7.8", "1.2.3.4"]` |
| `FrameworkUtil.split("\|1.2.3.4\|\|0", "\|")` | `["1.2.3.4", "", "0"]` |
| `FrameworkUtil.split("\|1.2.3.4\|9.9.9.9\|0,0", "\|")` | `["1.2.3.4", "9.9.9.9", "0,0"]` |
| `FrameworkUtil.split("5.6.7.8\|1.2.3.4\|9.9.9.9\|0,1", "\|")` | `["5.6.7.8", "1.2.3.4", "9.9.9.9", "0,1"]` |

```java
String rowId = "5.6.7.8|1.2.3.4|9.9.9.9|0,1";
StringList parts = FrameworkUtil.split(rowId, "|");
String rowRelId = "";
if (parts.size() == 2 || parts.size() == 4) {
    rowRelId = parts.get(0);
}
```

- OOTB 도 같은 방식으로 읽습니다 (`emxAEFUtilBase_mxJPO.java` 의 `getObjectIds`: 값이 세 개면 `[0]`, 아니면 `[1]`. `checkIsRootNodeSelected`: 값이 세 개면 `[2]`, 아니면 `[3]` 이 `"0"` 인지).
- Java 의 `rowId.split("\\|", -1)` 은 빈 값을 버리지 않아 구조 브라우저의 행이 언제나 네 개의 값 (`["", "1.2.3.4", "", "0"]`) 입니다.
- 샘플의 `splitTableRowIds` 가 이 표대로 행마다 `relId`, `objectId`, `parentId`, `rowPosition` 을 담은 Map 을 만듭니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.getTableRowRelId(rowId)` | 연결 id 가 없는 행이면 받은 값을 그대로 반환함. `"\|1.2.3.4\|\|0"` → `"\|1.2.3.4\|\|0"`, `"1.2.3.4"` → `"1.2.3.4"` (객체 id). 빈 값 대신 엉뚱한 값이 옴 |
| `UIUtil.parseRelAndObjectIds(context, rowIds, true)` | 첫 `\|` 에서만 나눔. 구조 브라우저의 행이면 objectId 자리에 `objectId\|parentId\|행위치` 가 들어감. `\|` 가 없는 행은 연결 id 목록에 넣지 않아 두 목록의 순서가 어긋남. 세 번째 인자가 `false` 면 연결 id 배열 뒤쪽이 `null` |
| 앱의 `TableRowId`, `EmxTableRowId` | 일부 앱이 따로 만든 앱 전용 클래스. 표에서 연결 id 가 있는 행 (`relId\|objectId`) 을 전달하면 예외가 나는 것도 있음 |

## id 형식 확인

전달된 문자열이 객체 id 인지, 이름이나 타입 같은 다른 값인지 구별할 때 씁니다. 객체가 실제로 있는지는 확인하지 않습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.isObjectId(context, s)` | `s`: 확인할 문자열 | `boolean`. 정수 네 개를 `.` 으로 이은 값 (객체 id 형식) 이거나 32 자 이상의 16 진수 (physicalid 형식) 이면 `true` |

| 호출 | 결과 |
| --- | --- |
| `FrameworkUtil.isObjectId(context, "1234.5678.9012.3456")` | `true` |
| `FrameworkUtil.isObjectId(context, "1234.5678.9012")`, `FrameworkUtil.isObjectId(context, "1.2.3.4.5")` | `false`. 정수가 네 개가 아님 |
| `FrameworkUtil.isObjectId(context, "A1B2C3D4E5F60718293A4B5C6D7E8F90")` | `true`. 32 자 16 진수 |
| `FrameworkUtil.isObjectId(context, "A1B2C3D4E5F60718293A4B5C6D7E8F9")` | `false`. 31 자 |
| `FrameworkUtil.isObjectId(context, "My Part")`, `FrameworkUtil.isObjectId(context, "")` | `false` |
| `FrameworkUtil.isObjectId(context, "1234.5678.9012.3456:x")` | `true`. `:` 부터 뒤는 빼고 확인함 |
| `FrameworkUtil.isObjectId(context, "5.6.7.8\|1.2.3.4")` | `false` |
| `FrameworkUtil.isObjectId(context, null)` | `FrameworkException` (`NullPointerException` 을 감쌈) |

```java
String value = "1234.5678.9012.3456";
DomainObject target = null;
if (UIUtil.isNotNullAndNotEmpty(value) && FrameworkUtil.isObjectId(context, value)) {
    target = DomainObject.newInstance(context, value);
}
```

- 형식만 보고 서버를 호출하지 않으므로 없는 id 도 `true` 입니다. 객체가 있는지는 `obj.exists(context)` 로 확인합니다 ([타입, 존재, 리비전](/jpo/api/read#타입-존재-리비전)).
- `DomainObject.newInstance(context, s)` 도 안에서 이 메서드로 id 인지 타입 이름인지 구별합니다 ([newInstance](/jpo/api/domain-object#newinstance)).
- `null` 을 전달하면 예외가 나므로 `UIUtil.isNullOrEmpty` 로 먼저 거릅니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.isObjectIdOnly(context, s)` | 첫 글자 뒤에 `.` 이 있는지만 봄. `"a.b"` 도 `true`, physicalid 는 `false`. OOTB 에서 쓰지 않음 |
| `FrameworkUtil.isRelId(context, type, id)` | 서버에 `temp query bus 타입 * * where "id ==값"` 을 보내 찾은 객체가 없거나 오류면 `true`. 없는 값, 잘못된 값도 `true`. OOTB 에서 쓰지 않음 |

## physicalid 와 id 바꾸기

객체와 연결에는 시스템이 붙인 `id` 와 `physicalid` 가 모두 있습니다. JPO 와 MQL 은 주로 `id` (`1234.5678.9012.3456` 형식) 를, REST 와 위젯은 주로 `physicalid` (32 자 16 진수) 를 씁니다. 한쪽 값으로 다른 쪽 값을 얻을 때 아래 메서드를 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.getPIDfromOID(context, id)` | `id`: 객체 id | `String`. 그 객체의 `physicalid` |
| `FrameworkUtil.getOIDfromPID(context, pid)` | `pid`: 객체의 physicalid | `String`. 그 객체의 `id` |
| `FrameworkUtil.getRelIDfromPID(context, pid)` | `pid`: 연결의 physicalid | `String`. 그 연결의 `id` |

```java
String physicalId = FrameworkUtil.getPIDfromOID(context, objectId);
String sameId = FrameworkUtil.getOIDfromPID(context, physicalId);
MapList rows = DomainObject.getInfo(context, ids, StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_PHYSICAL_ID));
```

- 셋 다 MQL 을 한 번 실행합니다 (`print bus $1 select physicalid dump`, `print bus $1 select id dump`, `print connection $1 select id dump`). 실패하면 `FrameworkException` 이 납니다.
- id 여러 개를 바꾸거나 다른 값도 함께 읽으면 select 에 `DomainConstants.SELECT_PHYSICAL_ID` (`physicalid`) 를 넣어 [여러 객체를 한 번에](/jpo/api/read#여러-객체를-한-번에) 읽습니다. 서버 호출이 한 번으로 끝납니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.getOIDfromPIDifExist(context, pid)` | 실패하면 예외 대신 받은 `pid` 를 그대로 반환함. 없는 객체인지 알 수 없음. OOTB 에서 쓰지 않음 |
| `DomainObject.newInstance(context, id).getInfo(context, DomainConstants.SELECT_PHYSICAL_ID)` | 같은 값을 읽지만 `newInstance(context, id)` 가 타입을 읽으려고 서버를 한 번 더 호출함 ([newInstance](/jpo/api/domain-object#newinstance)). 다른 값과 함께 읽을 때만 씀 |
| `FrameworkUtil.getPhysicalIdfromUUId(context, uuid)` | 사용자 그룹 URI 로 그룹 객체의 physicalid 를 찾는 앱 전용 메서드. 찾은 값을 `System.out` 에 출력함 |

## 샘플 JPO

[XX_UtilArgs_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilArgs_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getArgs` | `objectId`, `mode` | `Map` (`objectId`, `hasObjectId`, `mode`). `mode` 가 비면 `"view"` | [전달된 인자 꺼내기](#전달된-인자-꺼내기) |
| `getChildIds` | `objectId` | `StringList` (자식 부품 id) | `countChildren` 이 호출하는 메서드 |
| `countChildren` | `objectId` | `String` (자식 부품 수) | [다른 JPO 호출하기](#다른-jpo-호출하기). 같은 클래스의 `getChildIds` 를 `JPO.invoke` 로 호출 |
| `getSelectedObjectIds` | `emxTableRowId` (`String[]`) | `StringList` (고른 행의 objectId) | [objectId 꺼내기](#objectid-꺼내기) |
| `splitTableRowIds` | `emxTableRowId` (`String[]`) | `MapList` (행마다 `relId`, `objectId`, `parentId`, `rowPosition` 중 있는 것) | [연결 id, 부모 id 까지 꺼내기](#연결-id-부모-id-까지-꺼내기) |
| `isObjectId` | `value` | `Boolean`. 비면 `false` | [id 형식 확인](#id-형식-확인) |
| `toPhysicalId` | `objectId` | `String` (physicalid) | [physicalid 와 id 바꾸기](#physicalid-와-id-바꾸기) |
| `toObjectId` | `physicalId` | `String` (객체 id) | [physicalid 와 id 바꾸기](#physicalid-와-id-바꾸기) |

- 호출하는 법은 [호출해 보기](/jpo/api/#호출해-보기) 와 같습니다. 프로그램 이름은 `XX_UtilArgs` 입니다.
- `splitTableRowIds`, `getSelectedObjectIds` 는 `emxTableRowId` 를 `String[]` 로 받는 경우입니다. `String` 하나로 오는 화면이면 `new String[] {값}` 으로 감싸 씁니다.
- `splitTableRowIds` 는 맨 위 행 `"|1.2.3.4||0"` 을 받으면 `{objectId=1.2.3.4, parentId=, rowPosition=0}` 을 만듭니다.

::: details XX_UtilArgs_mxJPO.java

<<< @/../JPOSample/util/XX_UtilArgs_mxJPO.java

:::

::: warning
샘플의 관계 이름 (`relationship_MyPartStructure`) 은 예시입니다. 실제 스키마의 심볼릭 이름으로 바꿔야 합니다. 데이터를 바꾸는 메서드는 없습니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `JPO` | `getString` | 내부용 |
| `UIUtil` | `toQueryMap`, `toQueryString` | 화면용 |
| `FrameworkUtil` | `getObjectName` | 같은 일을 하는 다른 메서드가 있음 |
| `FrameworkUtil` | `getObjectNameWithRevision` | 화면용 |
| `FrameworkUtil` | `isNewBusObj` | 같은 일을 하는 다른 메서드가 있음 |
| `FrameworkUtil` | `validateMethodBeforeInvoke` (3 형태) | 내부용 |
| `FrameworkUtil` | `invokeMethodInClass`, `invokeMethodInObject` | OOTB 에서 쓰지 않음 |
:::
