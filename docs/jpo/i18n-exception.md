# 다국어, 예외, 로그 <Badge type="info" text="원본 분석" />

화면에 보이는 문구는 문자열 리소스 (`*StringResource*.properties`) 에서 읽습니다. 실패는 예외로 알리고, 처리 과정은 서버 로그에 남깁니다.

샘플: [XX_MyPartAction_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartAction_mxJPO.java) (FrameworkException 과 문자열 리소스 메시지), [MyPartTrigger_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/MyPartTrigger_mxJPO.java) (트리거 차단 메시지)

## 다국어

### 문자열 리소스

```java
String msg = EnoviaResourceBundle.getProperty(context, "emxFrameworkStringResource",
        context.getLocale(), "emxFramework.Common.NotUniqueMsg");
String label = EnoviaResourceBundle.getProperty(context, "Framework", "emxFramework.Basic.Policy", language);
String icon = EnoviaResourceBundle.getProperty(context, "emxFramework.smallIcon.type_Part");
```

| 형태 | 읽는 곳 | 예 |
| --- | --- | --- |
| `getProperty(context, 리소스파일, Locale, 키)` | 지정한 문자열 리소스 | `"emxEngineeringCentralStringResource"`, `context.getLocale()` |
| `getProperty(context, suite, 키, 언어)` | 시스템 설정 `<suite>.StringResourceFileId`, 없으면 `eServiceSuite<suite>.StringResourceFileId` 값 (예: `eServiceSuiteFramework.StringResourceFileId = emxFrameworkStringResource`) 을 리소스 파일 이름으로 써서 읽음 | `"Framework"`, `"ProgramCentral"`, `"EngineeringCentral"` |
| `getProperty(context, 키)` | 시스템 설정 (`emxSystem.properties` 등). 언어 없음 | `"emxFramework.securityMode"` |
| `getFrameworkStringResourceProperty(context, 키, Locale)` | `emxFrameworkStringResource` 에서 읽음. 회사 이름을 붙인 키 (`키.회사이름`) 를 먼저 찾음 | |

- 새 코드에서는 문구를 첫 번째 형태로, 시스템 설정을 세 번째 형태로 읽습니다. 나머지 두 형태도 같은 문구를 읽지만 OOTB 코드에 남아 있는 다른 방법입니다 ([비교](/jpo/api/util/resource#다국어-문구-읽기)).
- 리소스 파일은 서버의 [`managed/properties/`](/properties/#서버-위치) 폴더에 언어별로 있습니다. 한국어는 `_ko.properties` 이고, 값은 `\ud68c` (`회`) 같은 유니코드 이스케이프로 적혀 있습니다.
- **문구를 읽는 형태** 는 사용자 언어에 키가 없으면 영어 값을 찾고, 어디에도 없으면 **키 문자열을 그대로** 반환합니다. 키가 없어도 예외는 나지 않습니다. 다만 `locale` 이나 키가 `null` 이면 `NullPointerException` 이 납니다. 화면에 `emxMyApp.Error.NoPart` 같은 키가 그대로 보이면 키 이름이나 리소스 파일 이름이 틀린 것입니다.
- **시스템 설정을 읽는 형태** (`getProperty(context, 키)`) 는 키가 없으면 `FrameworkException` 이 납니다. 없을 수 있는 설정은 예외를 처리하고 기본값을 씁니다.
- `postProcessJPO` 가 반환한 `Message` 는 화면이 문자열 키로 보고 번역합니다. 그런 키가 없으면 적은 문장이 그대로 보입니다.

### 스키마 이름 번역

타입, 속성, 범위 값, 상태는 스키마 이름과 화면에 보일 번역 이름이 따로 있습니다.

| 메서드 | 예 |
| --- | --- |
| `EnoviaResourceBundle.getTypeI18NString(context, type, lang)` | `Part` → 부품. 아래 `getAdminI18NString` 에 `"Type"` 을 전달한 것과 같음 |
| `EnoviaResourceBundle.getAttributeI18NString(context, attr, lang)` | 속성 이름. 아래 `getAdminI18NString` 에 `"Attribute"` 를 전달한 것과 같음 |
| `EnoviaResourceBundle.getRangeI18NString(context, attr, value, lang)` | 속성 범위 값 하나 |
| `EnoviaResourceBundle.getAttrRangeI18NStringList(context, attr, values, lang)` | 범위 값 목록 (범위 function 에서 씀) |
| `EnoviaResourceBundle.getStateI18NString(context, policy, state, lang)` | 상태 이름 |
| `EnoviaResourceBundle.getAdminI18NString(context, "Type", name, lang)` | 타입, 속성, 정책, 역할 이름. 두 번째 인자로 종류를 지정. 새 코드에서는 이것을 씀 |

`i18nNow.getTypeI18NString(type, lang)` 처럼 context 없는 예전 static 메서드도 많이 남아 있습니다 (`i18nNow.getRangeI18NString` 등). 새 코드는 context 를 받는 `EnoviaResourceBundle` 쪽을 씁니다.

### 언어 얻기

| 상황 | 방법 |
| --- | --- |
| 표 열 function | `paramList.get("languageStr")` |
| 폼, 범위, 저장 | `paramMap.get("languageStr")` 또는 `requestMap.get("languageStr")` |
| 모든 메서드 | `context.getLocale()`. 언어 문자열은 `context.getLocale().getLanguage()`. `context.getSession().getLanguage()` 는 `ko-KR,ko;q=0.9` 같은 브라우저 헤더 값이 그대로 올 수 있음 |

## 예외

### 계층

| 클래스 | 상속 | 생성자 |
| --- | --- | --- |
| `matrix.util.MatrixException` | `java.lang.Exception` | `(String)`, `(Throwable)`, `(String, Throwable)`, `(MatrixException)` |
| `com.matrixone.apps.domain.util.FrameworkException` | `MatrixException` | `()`, `(String)`, `(Exception)` |

`DomainObject`, `MqlUtil`, `ContextUtil` 의 메서드는 대부분 `FrameworkException` 을 던집니다. JPO 메서드는 보통 `throws Exception` 으로 선언합니다.

### 사용자에게 오류 보여 주기

JPO 가 던진 예외의 메시지는 화면 처리 JSP 가 받아서 경고창으로 보여 줍니다.

```java
if (!canRelease) {
    String msg = EnoviaResourceBundle.getProperty(context, "emxMyAppStringResource",
            context.getLocale(), "emxMyApp.Error.CannotRelease");
    throw new FrameworkException(msg);
}
```

- `JPO.invoke` 를 거친 예외 메시지에는 `System Error: #5000001: java.lang.Exception:` 같은 앞부분이 붙습니다. 생성 / 편집 처리 JSP 는 이 앞부분을 잘라서 보여 줍니다.
- 이름 중복 같은 커널 오류는 코드 (`1500789`) 로 구분해 다른 메시지로 바꿔 보여 줍니다.
- Check 트리거에서는 예외를 던지지 않고, MQL [`notice`](/jpo/mql-util#사용자에게-메시지-보내기) 로 이유를 알린 뒤 `1` 을 반환해 이벤트를 막는 방식이 일반적입니다 ([트리거](/trigger/)).

### 많이 쓰는 형태

```java
try {
    ...
} catch (Exception e) {
    ContextUtil.abortTransaction(context);
    throw new FrameworkException(e);
}
```

::: warning 예외를 삼키지 않습니다
`catch (Exception e) { e.printStackTrace(); }` 로 끝내고 진행하면 화면에는 성공처럼 보입니다. 트랜잭션 안이었다면 커널이 "aborting" 상태가 되어 나중 commit 에서 엉뚱한 오류가 납니다 ([트랜잭션](/jpo/transaction-context#트랜잭션)). 로그를 남기더라도 다시 던집니다.
:::

::: warning 오류 메시지에 HTML 이나 따옴표가 있을 때
경고창에 보일 메시지는 JSP 가 만드는 JavaScript 의 문자열 안에 들어갑니다. 직접 만든 JSP 에서 예외 메시지를 `alert` 로 보여 줄 때는 `XSSUtil.encodeForJavaScript` 로 감쌉니다. 감싸지 않으면 메시지에 들어 있는 따옴표나 줄바꿈 때문에 스크립트 오류가 납니다.
:::

## 로그

| 방법 | 출력 |
| --- | --- |
| `e.printStackTrace()` | 서버 표준 출력 / 오류 로그 |
| `System.out.println` | 서버 표준 출력 로그 |
| `DebugUtil.debug(msg)` | `DebugUtil.setDebug(true)` 일 때만 표준 출력 |
| slf4j `Logger` / `XLogger` | 서버의 로그 설정을 따름 |

```java
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class XX_MyPartUI_mxJPO {
    private static final Logger LOG = LoggerFactory.getLogger(XX_MyPartUI_mxJPO.class);
}
```

- OOTB 일부와 직접 만든 JPO 는 slf4j 를 씁니다. 3dspace 의 `WEB-INF/lib` 에 `slf4j-api.jar`, `slf4j-ext.jar` (`XLogger`), `logback-classic.jar` 가 들어 있어 따로 jar 를 넣지 않아도 됩니다. 로그 파일의 위치와 레벨은 서버의 logback 설정에서 정합니다.
- `System.out.println` 은 레벨 구분 없이 항상 출력되어 운영 서버의 로그가 커집니다. 새 코드는 slf4j 를 씁니다.
- 열 function 처럼 행 수만큼 반복하는 코드에서는 행마다 로그를 남기지 않습니다.
