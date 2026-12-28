# JPO 개요 <Badge type="info" text="원본 분석" />

JPO (Java Program Object) 는 소스를 DB 의 program 객체에 넣어 두고, 3DSpace 서버가 컴파일해 이름으로 호출하는 Java 클래스입니다. 표(table), 폼(webform), 메뉴와 버튼(command), 검색, 트리거가 JPO 메서드를 이름으로 호출합니다. 업무 로직 대부분이 여기에 들어갑니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 쓰는 것 | 문서 |
| --- | --- | --- |
| 표의 행 목록을 만들기 | `getRelatedObjects` → `MapList` | [표 program](/jpo/args#표-program) |
| 표 열 값을 채우기 | `DomainObject.getInfo(context, ids, selects)` → `Vector` | [표 열 function](/jpo/args#표-열-function) |
| command, 열, 필드를 숨기기 | `Access Function` → `Boolean` | [접근](/jpo/args#접근-access-function) |
| 콤보 목록 만들기 | `field_choices`, `field_display_choices` | [범위](/jpo/args#범위-range-function) |
| 편집한 값을 저장하기 | `paramMap.get("New Value")` | [저장](/jpo/args#저장-update-function) |
| 생성 화면에서 객체를 만들고 후처리하기 | `createJPO`, `postProcessJPO` | [생성 폼](/jpo/args#생성-폼-createjpo-postprocessjpo) |
| 객체 값 읽기, 쓰기, 연결 | `getInfo`, `setAttributeValue`, `DomainRelationship.connect` | [DomainObject](/jpo/domain-object) |
| 메서드가 받는 값과 반환값을 찾아보기 | 조회, 생성 / 수정, 삭제, 유틸리티 레퍼런스 | [API 레퍼런스](/jpo/api/) |
| 객체 삭제, 연결 해제 | `deleteObject`, `DomainRelationship.disconnect` | [객체 삭제, 연결 해제](/jpo/api/delete) |
| 여러 변경을 함께 되돌릴 수 있게 묶기 | `ContextUtil.startTransaction` | [트랜잭션](/jpo/transaction-context#트랜잭션) |
| 사용자 권한 밖의 작업 | `ContextUtil.pushContext` / `popContext` | [슈퍼유저로 바꾸기](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) |
| MQL(스키마와 데이터를 다루는 ENOVIA 명령어) 실행 | `MqlUtil.mqlCommand(context, "... $1", 값)` | [MqlUtil](/jpo/mql-util) |
| 화면 문구 다국어, 오류 알리기 | `EnoviaResourceBundle.getProperty`, `throw new FrameworkException(msg)` | [다국어, 예외, 로그](/jpo/i18n-exception) |
| 로그인 사용자, 날짜, HTML 이스케이프 | `PersonUtil`, `eMatrixDateFormat`, `XSSUtil` | [자주 쓰는 유틸리티](/jpo/utils) |
| MQL 에서 실행하는 일회성 배치 | `execute program`, `mxMain` | [MQL 에서 실행](#mql-에서-실행-mxmain) |
| 파일 체크인, 체크아웃 | `checkinBus`, `checkoutFiles` | [파일 다루기](/jpo/files) |
| 구독한 사람에게 알리기 | `Notification` 객체, `SubscriptionUtil` | [구독과 알림](/jpo/subscription) |
| 이력을 보여 주거나 직접 이력 남기기 | `emxHistory.jsp`, `modify bus ... add history` | [이력 다루기](/jpo/history-guide) |
| 고친 JPO 를 서버에 반영하기 | `insert program`, `compile program` | [JPO 배포](/deploy/#jpo) |

## 소스 위치

| 위치 | 내용 |
| --- | --- |
| DB 의 program 객체 | JPO 소스. [`extract program`](/schema/api/program#extract-program) 으로 받으면 `이름_mxJPO.java` 파일이 됨. OOTB(제품에 들어 있는 것)는 `emx*`, `ENO*`, `eno*` 등으로 시작하고, 직접 만든 JPO 에는 회사 접두어를 붙임 |
| table, webform, command 정의 (MQL) | JPO 를 호출하는 쪽. `setting "program"` / `"function"`, href 의 `program=JPO:method` |
| 트리거 설정 객체 (MQL) | 트리거가 호출하는 JPO 이름과 메서드 ([트리거](/trigger/)) |
| policy 정의 (MQL) | 접근 조건 `program[이름 -method 메서드 ${OBJECTID}]` 에서 JPO 를 호출 ([Policy](/schema/policy)) |
| `3dspace/common/*.jsp` | JSP 에서 `JPO.invoke` 로 직접 호출하는 곳 |
| `3dspace/WEB-INF/lib/*.jar` | `DomainObject`, `MqlUtil` 같은 API 클래스. 소스는 없고 class 파일만 있음 |

## 서버에 들어 있는 JPO 종류

서버에 들어 있는 JPO 를 모두 화면에서 호출하는 것은 아닙니다. 아래처럼 나눠 보면 읽을 대상을 좁힐 수 있습니다.

| 종류 | 알아보는 법 | 읽을 때 |
| --- | --- | --- |
| OOTB 앱 JPO | `emx*`, `ENO*`, `eno*` 이름과 `이름Base` 짝 | 화면, 트리거가 호출하는 JPO. 이 섹션이 다루는 대상 |
| EKL(3DEXPERIENCE 의 업무 규칙 언어) Completion JPO | `public final class ... extends CompletionJPOEvaluator`. 이름에 `Export`, `Completion`, `Exchange` 가 많음 | 데이터를 내보내거나 교환할 때 함께 보낼 객체를 찾아 채우는 규칙의 코드. `evaluate(Context, PLMIDSet, PLMIDSet)` 하나와 자동 생성된 이름의 상수 (`_STRING_0__...`) 만 있고 화면에서 호출하지 않음 |
| CAD 연동 | `IEF*`, `MCAD*`, `DSC*`, `DEC*` 이름, `com.matrixone.MCADIntegration` import | CAD 통합 전용. 일반 화면 개발에서는 볼 일이 적음 |
| 마이그레이션 | 이름에 `Migration` | 버전을 업그레이드할 때 MQL 에서 한 번 실행하는 배치 ([MQL 에서 실행](#mql-에서-실행-mxmain)) |
| 패키지 JPO | `package` 선언이 있고 프로그램 이름에 패키지가 붙음 | [패키지가 있는 JPO](#패키지가-있는-jpo) |
| 직접 만든 JPO | 회사마다 정한 접두어 | OOTB 를 고치지 않고 따로 만든 코드. Base / 파생으로 나누지 않음 |
| 그 밖의 단일 클래스 | `emxTypeAhead`, `emxTriggerUtil` 같은 이름 | Base / 파생으로 나뉘지 않은 OOTB 유틸리티 |

## 이름 규칙

| 구분 | 형태 | 예 |
| --- | --- | --- |
| 프로그램 이름 (DB, 설정, `JPO.invoke`) | `이름` | `emxPart` |
| Java 클래스 이름 | `이름_mxJPO` | `emxPart_mxJPO` |
| 파일 이름 | `이름_mxJPO.java` | `emxPart_mxJPO.java` |

설정과 호출에는 **`_mxJPO` 를 뺀 이름** 을 씁니다. `setting "program" "emxDomainAccess"`, `JPO.invoke(context, "emxLifecycle", ...)` 처럼 씁니다.

### `${CLASSNAME}`, `${CLASS:이름}`

DB 에 저장된 JPO 소스에는 클래스 이름 대신 매크로를 쓸 수 있습니다. 컴파일할 때 `이름_mxJPO` 로 바뀝니다.

| 매크로 | 바뀌는 값 | 쓰는 곳 |
| --- | --- | --- |
| `${CLASSNAME}` | 자기 클래스 이름 | `public class ${CLASSNAME}`, 생성자 이름 |
| `${CLASS:emxPartBase}` | `emxPartBase_mxJPO` | `extends`, `new`, static 호출 |

```java
public class ${CLASSNAME} extends ${CLASS:emxPartBase} {
    public ${CLASSNAME}(Context context, String[] args) throws Exception {
        super(context, args);
    }
}
```

서버에서 추출한 소스 파일은 매크로가 `_mxJPO` 이름으로 바뀐 형태이고, 주석에만 `${CLASSNAME}`, `${CLASS:...}` 가 남아 있습니다. 직접 만드는 JPO 는 두 방식 가운데 어느 쪽으로 써도 동작합니다. IDE 에서 컴파일 오류 없이 다루려면 `_mxJPO` 이름을 직접 쓰는 것이 좋습니다.

### 패키지가 있는 JPO

OOTB JPO 가운데 일부는 Java 패키지 안에 있습니다. 설정과 호출에는 **패키지까지 붙인 이름** 에서 `_mxJPO` 를 뺀 것을 씁니다.

```java
package jpo.plmprovider;

public class Connect_mxJPO extends jpo.plmprovider.ConnectBase_mxJPO {
```

| 구분 | 예 |
| --- | --- |
| 소스 파일 | `jpo/plmprovider/Connect_mxJPO.java` |
| Java 클래스 | `jpo.plmprovider.Connect_mxJPO` |
| 프로그램 이름 (설정, 호출) | `jpo.plmprovider.Connect` |
| 설정에 쓴 예 | `chooserJPO="jpo.materialscompliance.Part:getReferenceDocs"`, `program[jpo.materialscompliance.Part -method getCompliances ${OBJECTID}]` |

- 패키지가 다르면 같은 클래스 이름을 함께 쓸 수 있습니다 (`jpo.componentcentral.sep.Part`, `jpo.manufacturerequivalentpart.Part`).
- 상속도 패키지까지 적습니다 (`extends com.dassault_systemes.enovia.geographyconfiguration.ui.CountryBase_mxJPO`).

## Base / 파생 구조

OOTB 앱의 JPO 는 대부분 Base 클래스와 파생 클래스 두 개가 짝을 이룹니다.

| 클래스 | 역할 |
| --- | --- |
| `emxPartBase_mxJPO` | 실제 구현. 업그레이드 때 교체됨 |
| `emxPart_mxJPO extends emxPartBase_mxJPO` | 비어 있음. 생성자만 있음. 설정은 이 이름(`emxPart`)을 가리킴 |

```java
public class emxPart_mxJPO extends emxPartBase_mxJPO {
    public emxPart_mxJPO(Context context, String[] args) throws Exception {
        super(context, args);
    }
}
```

- OOTB 동작을 바꿀 때는 파생 클래스에서 메서드를 재정의 (override) 합니다. 업그레이드는 Base 를 새것으로 바꾸므로 Base 를 직접 고치면 고친 내용이 사라집니다. 이미 있는 파생 JPO 는 업그레이드가 덮어쓰지 않습니다.
- 새로 만드는 JPO 는 Base / 파생으로 나누지 않고 한 클래스로 두는 경우가 많습니다. 공통 로직은 일반 Java 패키지(jar)로 빼고 JPO 에서 호출합니다.

## 기본 골격

```java
import java.util.Map;

import com.matrixone.apps.domain.util.MapList;

import matrix.db.Context;
import matrix.db.JPO;

public class XX_MyPartUI_mxJPO {

    public XX_MyPartUI_mxJPO(Context context, String[] args) throws Exception {
    }

    @com.matrixone.apps.framework.ui.ProgramCallable
    public MapList getMyPartList(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String objectId = (String) programMap.get("objectId");
        return new MapList();
    }
}
```

| 요소 | 규칙 |
| --- | --- |
| 생성자 | `(Context context, String[] args)`. 할 일이 없어도 만들어 둠. `args` 에는 `JPO.invoke` 의 세 번째 인자가 들어옴. 프레임워크는 표 목록 메서드를 호출할 때 빈 배열 (`new String[0]`) 을 전달하고, 직접 호출하는 코드는 `null` 을 많이 전달함 |
| 메서드 | `public 반환형 이름(Context context, String[] args) throws Exception` |
| 인자 | `args` 는 `JPO.packArgs` 가 만든 문자열 배열 (클래스 이름과, 객체를 찾는 키). `JPO.unpackArgs(args)` 로 Map 을 꺼냄 ([인자 구조](/jpo/args)) |
| 반환형 | 호출하는 쪽이 정함. 표 목록은 `MapList`, 열은 `Vector` / `StringList`, 접근 검사는 `Boolean` |
| static | static 메서드도 호출됨 (`emxDomainAccessBase.getAccesses` 등) |
| `mxMain` | 메서드 이름 없이 실행할 때 호출되는 기본 메서드 |

### 반환형과 용도

`(Context, String[])` 을 받는 public 메서드의 반환형과 주로 쓰는 곳입니다.

| 반환형 | 주 용도 |
| --- | --- |
| `void` | 처리만 하는 메서드 |
| `String` | 폼 필드 값, HTML, 숫자 |
| `MapList` | 표 / 구조 목록 |
| `int` | 트리거 (`0` 이면 통과, `1` 이면 실패. Check 는 `1` 로 이벤트를 막음). 3DSpace 가 `int`, `Integer` 를 실행 상태로 해석하므로 숫자를 반환할 때는 `String` 을 씀 |
| `boolean` / `Boolean` | 접근 검사 |
| `Vector` / `StringList` | 표 열 값, 검색 포함 / 제외 id |
| `Map` / `HashMap` | 범위 값, 생성 결과 |

### 호출 표시 어노테이션

UI 에서 호출되는 메서드에는 `@com.matrixone.apps.framework.ui.ProgramCallable` 같은 어노테이션을 붙입니다.

| 어노테이션 | 붙이는 곳 |
| --- | --- |
| `ProgramCallable` | 표 program, 폼 / 표 함수 대부분 |
| `PostProcessCallable` | 생성 / 편집 후처리 (`postProcessJPO`) |
| `ExcludeOIDProgramCallable` / `IncludeOIDProgramCallable` | 검색 제외 / 포함 id |
| `CreateProcessCallable` | 생성 폼 `createJPO` |
| `ConnectionProgramCallable` | 구조 편집에서 행 추가, 잘라내기, 순서 변경을 저장 (`connectionProgram`) |
| `PreProcessCallable` | 편집 모드에 들어가기 전 (`preProcessJPO`) |
| `CancelProcessCallable` | 편집 취소 (`cancelProcessJPO`) |
| `LookUpCallable` | 입력한 이름으로 객체 찾기 (`lookupJPO`) |

`FrameworkUtil.validateMethodBeforeInvoke` 는 `emxFramework.securityMode` 가 `true` 일 때만 이 어노테이션이 있는지 검사하고, 없으면 "Invalid method Passed" 오류를 냅니다. `emxSystem.properties` 의 기본값이 `emxFramework.securityMode= false` 라서, 이 값을 바꾸지 않은 서버에서는 어노테이션이 없어도 호출됩니다.

::: tip
지금은 검사하지 않지만 보안 모드를 켜면 어노테이션이 없는 메서드는 URL 로 호출할 수 없습니다. UI 에서 호출하는 메서드에는 처음부터 붙여 둡니다.
:::

## 호출 흐름

표 하나를 열 때를 예로 들면 아래 순서입니다.

```
URL  emxIndentedTable.jsp?program=XX_MyPartUI:getMyPartList&table=XX_MyPartTable
  │
  ├─ UITableIndented / UITable
  │    FrameworkUtil.validateMethodBeforeInvoke(...)
  │    JPO.invoke(context, "XX_MyPartUI", new String[0], "getMyPartList", JPO.packArgs(요청 Map), MapList.class)
  │      └─ new XX_MyPartUI_mxJPO(context, new String[0]).getMyPartList(context, args)
  │           └─ JPO.unpackArgs(args) → Map → MapList [{id=...}, {id=...}]
  │
  └─ 표 열마다 (setting "program" / "function" 이 있는 열)
       JPO.invoke(..., "getStatusColumn", { objectList, paramList, columnMap })
         └─ Vector ["작업중", "승인", ...]   행과 같은 순서, 같은 길이
```

- 프레임워크는 요청 값을 담은 `HashMap` 을 `JPO.packArgs` 로 감싸 문자열 배열로 전달합니다. 받는 쪽은 `JPO.unpackArgs` 로 그 Map 을 꺼냅니다.
- 반환값의 자료형은 `JPO.invoke` 의 마지막 인자 (`MapList.class` 등) 로 적습니다. 실제 반환값이 그 자료형인지는 검사하지 않으므로, 다르면 반환값을 변수에 넣을 때 `ClassCastException` 이 발생합니다.
- 메서드가 예외를 던지면 화면에 오류 메시지로 나옵니다 ([예외](/jpo/i18n-exception#예외)).

### JPO 를 호출하는 곳

| 호출하는 곳 | 설정 | 인자 / 반환 |
| --- | --- | --- |
| 표 목록 | href `program=JPO:method` | [표 program](/jpo/args#표-program) |
| 구조 (Structure Browser) 펼치기 | href `expandProgram=` | [펼치기](/jpo/args#구조-펼치기-program) |
| 표 열 | `setting "program"` + `"function"` | [열 function](/jpo/args#표-열-function) |
| 폼 필드 | `setting "program"` + `"function"` | [폼 필드](/jpo/args#폼-필드-function) |
| 범위 (선택 목록) | `"Range Program"` + `"Range Function"` | [범위](/jpo/args#범위-range-function) |
| 값 저장 | `"Update Program"` + `"Update Function"` | [저장](/jpo/args#저장-update-function) |
| 보이기 / 숨기기 | `"Access Program"` + `"Access Function"` | [접근](/jpo/args#접근-access-function) |
| 생성 폼 | href `createJPO=`, `postProcessJPO=` | [생성](/jpo/args#생성-폼-createjpo-postprocessjpo) |
| 검색 | href `includeOIDprogram=`, `excludeOIDprogram=` | [검색](/jpo/args#검색-포함-제외-program) |
| 트리거 | `eService Trigger Program Parameters` 객체 | [트리거](/trigger/) |
| policy 접근 조건, select 식 | `program[이름 -method 메서드 ${OBJECTID}]` | 위치 인자 (`args[0]` ...) 를 받고 `String` 을 반환함. 반환한 값이 그 select 의 값 ([Policy](/schema/policy)) |
| MQL 명령 | `execute program 이름 -method 메서드 인자...` | [MQL 에서 실행](#mql-에서-실행-mxmain) |
| JSP, 다른 JPO | `JPO.invoke` | [아래](#다른-곳에서-jpo-호출하기) |

설정 키 자체 (`Column Type`, `Editable` 등) 는 [UI 설정](/ui-components/settings) 에 정리되어 있습니다.

## 다른 곳에서 JPO 호출하기

### JSP 에서

```jsp
<%
HashMap programMap = new HashMap();
programMap.put("objectId", objectId);
Map result = (Map) JPO.invoke(context, "XX_MyPartAction", null, "createDocumentForPart",
        JPO.packArgs(programMap), Map.class);
%>
```

### 다른 JPO 에서

| 방법 | 예 | 특징 |
| --- | --- | --- |
| `JPO.invoke` | `JPO.invoke(context, "emxLifecycle", null, "getAllTaskSignaturesOnObject", JPO.packArgs(programMap), MapList.class)` | 이름 문자열로 호출. 받는 쪽은 UI 에서 호출될 때와 같음 |
| 직접 생성 | `new IEFGetRegistrationDetails_mxJPO(context, null)` | 컴파일 시점에 클래스가 있어야 함 |
| static 호출 | `emxContextUtil_mxJPO.mqlNotice(context, msg)` | 가장 간단 |
| 매크로 | `${CLASS:emxContextUtil}.mqlNotice(context, msg)` | DB 소스 방식 |

`JPO.invoke` 오버로드 (eMatrixServletRMI.jar `matrix.db.JPO`):

| 시그니처 | 반환값 |
| --- | --- |
| `invoke(Context, String 프로그램, String[] 생성자인자, String 메서드, String[] 인자, Class<T> 반환형)` | `반환형` 에 적은 자료형. 실제 값이 그 자료형인지는 검사하지 않음 |
| `invoke(Context, String, String[], String, String[])` | `int` (`mxMain` 처럼 `int` 를 반환하는 메서드용) |
| `invokeLocal(...)` | 위의 두 형태와 같음. 서버 커널을 거치지 않고 지금 JVM 에서 JPO 객체를 바로 만들어 호출함 |
| `packArgs(Object)` / `unpackArgs(String[])` | 직렬화하지 않고 지금 스레드의 저장소에 객체를 넣어 둔 뒤 키만 전달 / 그 키로 객체를 꺼냄 ([인자, JPO 호출, id](/jpo/api/util/args-id)) |

::: warning 받는 쪽 인자 형태를 맞춥니다
UI 용 메서드를 다른 곳에서 호출할 때는 UI 가 전달하는 Map 모양 (`objectList`, `paramList`, `paramMap` ...)을 그대로 만들어야 합니다. 키 하나가 빠지면 받는 쪽에서 `NullPointerException` 이 납니다.
:::

## MQL 에서 실행 (mxMain)

마이그레이션이나 한 번만 실행하는 정리 작업은 MQL 의 `execute program` 으로 JPO 를 바로 실행합니다.

```text
execute program emxCommonMigration 'C:/Temp/oids/' 1 n;
execute program emxCommonMigration -method customMigration 'C:/Temp/oids/' file1.txt;
execute program emxTriggerManager -method resetCache;
```

| 형태 | 호출되는 메서드 | 인자 |
| --- | --- | --- |
| `execute program 이름 인자...` | `public int mxMain(Context, String[])` | 공백으로 나눈 값이 `args[0]`, `args[1]` ... 로 그대로 들어옴 (`unpackArgs` 하지 않음) |
| `execute program 이름 -method 메서드 인자...` | 그 메서드 | 위와 같음 |

```java
public int mxMain(Context context, String[] args) throws Exception {
    BufferedWriter writer = new BufferedWriter(new MatrixWriter(context));
    if (args.length < 1) {
        writer.write("Usage: execute program XX_MyMigration directory\n");
        writer.flush();
        return 0;
    }
    String directory = args[0];
    writer.write("start: " + directory + "\n");
    writer.flush();
    return 0;
}
```

- `MatrixWriter` 로 출력한 텍스트는 MQL 창에 나옵니다. 위처럼 `BufferedWriter` 로 감싸면 `flush` 나 `close` 를 해야 보입니다.
- OOTB 마이그레이션은 시작할 때 `context.isConnected()` <Badge type="warning" text="폐기" /> 를 확인하고 (늘 `true` 라 새 코드에는 필요 없음), `print person ... select system dump` 로 실행한 사람이 관리자인지 확인합니다.
- 화면용 메서드 (`unpackArgs` 로 Map 을 받는 메서드) 는 인자 형태가 달라서 `execute program` 으로 바로 호출할 수 없습니다. 같은 로직이 필요하면 위치 인자를 받는 메서드를 따로 둡니다.
- 트리거와 `program[...]` select 도 같은 위치 인자 형태입니다 ([트리거 JPO 와 인자](/trigger/jpo-args)).

## 자주 틀리는 것

| 틀린 생각 | 실제 | 문서 |
| --- | --- | --- |
| 설정에 `XX_MyPartUI_mxJPO` 를 씀 | `_mxJPO` 를 뺀 `XX_MyPartUI` | [이름 규칙](#이름-규칙) |
| 열 function 은 행 하나씩 호출됨 | 한 번에 `objectList` 전체를 받고 같은 길이의 목록을 반환함 | [열 function](/jpo/args#표-열-function) |
| 폼 저장 값은 `programMap.get("New Value")` | `programMap` 안의 `paramMap` 에 있음 | [저장](/jpo/args#저장-update-function) |
| `mqlCommand(context, cmd, true, ...)` 의 `true` 는 결과 옵션 | 슈퍼유저로 실행 (`pushContext`) | [MqlUtil](/jpo/mql-util#boolean-인자) |
| `startTransaction` 을 호출하면 항상 새 트랜잭션 | 이미 열려 있으면 참조 카운트만 늘림. 가장 바깥에서만 commit | [트랜잭션](/jpo/transaction-context#트랜잭션) |
| 값이 여러 개인 select 도 `getInfo` 로 다 받을 수 있음 | 읽는 메서드마다 다름. `getInfo` 는 첫 값만, 여러 객체 `getInfo` 와 `findObjects` 는 `\u0007` 로 이은 문자열, `getRelatedObjects` 는 여럿일 때만 `StringList`. 전부 받으려면 `getInfoList` 나 `multiSelects` | [값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select) |
| 접근 함수가 `null` 을 반환하면 숨김 처리됨 | "JPO Access Program Returns NULL" 오류 | [접근](/jpo/args#접근-access-function) |
| 저장 함수에는 언제나 이전 값 (`Old value`) 이 옴 | 편집 폼만 전달. 표 셀 저장과 생성 폼에는 없음 | [저장](/jpo/args#저장-update-function) |
| `UIUtil.isNullOrEmpty` 뒤에 `"null"` 도 따로 검사해야 함 | `"null"` (대소문자 무시) 과 공백도 이미 빈 값으로 봄 | [빈 값과 문자열](/jpo/utils#빈-값과-문자열) |
| HTML 열에는 이름, 제목을 그대로 이어 붙이면 됨 | `XSSUtil.encodeForHTML` 로 감싸야 함 | [HTML 이스케이프](/jpo/utils#html-이스케이프) |
| 날짜 속성은 `new SimpleDateFormat(형식)` 으로 읽고 쓰면 됨 | `Locale.US` 도 지정해야 `AM` / `PM` 을 제대로 읽고 씀 | [날짜](/jpo/utils#날짜) |

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [호출 종류별 인자 구조](/jpo/args) | 표, 폼, command, 접근 함수가 받는 `args` 의 내용 |
| [DomainObject 와 select](/jpo/domain-object) | 객체 조회, 관계 탐색, 값 저장, select 문법 |
| [MqlUtil](/jpo/mql-util) | JPO 안에서 MQL 명령 실행 |
| [자주 쓰는 유틸리티](/jpo/utils) | 빈 값 검사, HTML 이스케이프, 현재 사용자, 날짜, 타입 / 상태 이름, 캐시 |
| [Context, 트랜잭션, 권한 전환](/jpo/transaction-context) | 트랜잭션 시작 / 끝, `pushContext` |
| [다국어, 예외, 로그](/jpo/i18n-exception) | 문자열 리소스 읽기, 예외로 실패 알리기, 서버 로그 |
| [파일 다루기](/jpo/files) | 파일 체크인과 체크아웃, 업로드 창, 내려받기, 잠금 |
| [구독과 알림](/jpo/subscription) | 새 구독 이벤트 등록, 구독한 사람에게 알림 보내기 |
| [이력 다루기](/jpo/history-guide) | 이력을 화면에 보이기, 직접 남기기, 원하는 이력만 찾기 |
| [API 레퍼런스 개요](/jpo/api/) | 레퍼런스. 먼저 알아 둘 것, 하고 싶은 일로 찾기, 샘플 JPO 전체 소스 |
| [객체 조회](/jpo/api/read) | 레퍼런스. `getInfo`, `getRelatedObjects`, `findObjects` 의 인자와 반환, select 상수 |
| [객체 생성, 수정](/jpo/api/write) | 레퍼런스. 생성, 개정, 값 수정, 상태 바꾸기, 연결, 연결 수정 |
| [객체 삭제, 연결 해제](/jpo/api/delete) | 레퍼런스. `deleteObject`, `deleteObjects`, `DomainRelationship.disconnect` |
| [유틸리티](/jpo/api/utilities) | 레퍼런스. 인자, 문자열, 목록, 스키마 이름, MQL, 트랜잭션, 사용자, 날짜, 다국어 |

## 샘플

| 샘플 | 내용 |
| --- | --- |
| [XX_MyPartUI_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartUI_mxJPO.java) | 표 program, 구조 펼치기, 열 function, 접근, 범위, 저장 (객체 / 연결) |
| [XX_MyPartAction_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartAction_mxJPO.java) | 트랜잭션 안에서 생성 + 연결, `pushContext`, `MqlUtil`, 다국어 메시지 |
| [XX_ObjectApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_ObjectApi_mxJPO.java) | API 레퍼런스의 예: 조회, 여러 객체 조회, 검색, 생성 + 연결, 수정, 상태 바꾸기, 개정, 삭제, 연결 해제, 유틸리티 |

::: warning
샘플의 타입, 관계, 속성 (`type_MyPart`, `relationship_MyPartDocument` ...) 은 예시 이름입니다. 실제 스키마의 [심볼릭 이름](/schema/#심볼릭-이름)으로 바꿔야 합니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::
