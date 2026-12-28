# 설정값, 다국어 문구 <Badge type="info" text="원본 분석" />

시스템 설정 값 (`emxSystem.properties` 등) 과 사용자 언어의 문구 (`*StringResource*.properties`) 를 읽고, 타입, 정책, 상태 같은 관리 객체 이름을 화면 이름으로 바꾸는 메서드입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다.

샘플: [XX_UtilResource_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilResource_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 시스템 설정 값 읽기 (`emxSystem.properties` 등) | [`EnoviaResourceBundle.getProperty(context, key)`](#설정-값-읽기) |
| 쉼표로 이어진 설정 값을 목록으로 읽기 | [`FrameworkProperties.getTokenizedProperty(context, key, ",")`](#목록으로-읽기) |
| 사용자 언어로 문구 읽기 | [`EnoviaResourceBundle.getProperty(context, resourceFile, locale, key)`](#다국어-문구-읽기) |
| 문구의 `{0}`, `{1}` 자리에 값 넣기 | [`MessageUtil.substituteMessageArgs(context, text, args, locale)`](#문구에-값-넣기) |
| 타입, 속성, 정책 이름을 화면 이름으로 바꾸기 | [`EnoviaResourceBundle.getAdminI18NString(context, kind, name, language)`](#타입-속성-정책-이름) |
| 상태 이름을 화면 이름으로 바꾸기 | [`EnoviaResourceBundle.getStateI18NString(context, policy, state, language)`](#상태-이름) |
| 속성 범위 값을 화면 이름으로 바꾸기 | [`EnoviaResourceBundle.getRangeI18NString(context, attribute, value, language)`](#범위-값) |
| 로그인 사용자의 언어 얻기 | [`context.getLocale()`](#언어-얻기) |
| `"ko"` 같은 언어 문자열을 Locale 로 바꾸기 | [`MessageUtil.getLocale(language)`](#언어-문자열을-locale-로) |

## 설정 값 읽기

언어와 상관없는 시스템 설정 (`emxSystem.properties` 같은 파일에 있는 값) 을 읽을 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `EnoviaResourceBundle.getProperty(context, key)` | `key`: 설정 키 (`emxFramework.FullName.Format`) | `String`. 앞뒤 공백을 제거한 값. 키가 없으면 `FrameworkException` (메시지 `Missing resource for key '키'`) |

| 키 | OOTB 값 |
| --- | --- |
| `emxFramework.FullName.Format` | `<First Name> <Last Name>` |
| `eServiceSuiteFramework.StringResourceFileId` | `emxFrameworkStringResource` |
| `emxFramework.Routes.ShowUserNameForFDA` | `true` (문자열) |

```java
String format = EnoviaResourceBundle.getProperty(context, "emxFramework.FullName.Format");
String checkTypes;
try {
    checkTypes = EnoviaResourceBundle.getProperty(context, "emxMyApp.Release.CheckTypes");
} catch (FrameworkException e) {
    checkTypes = "";
}
```

- 없을 수 있는 키는 `FrameworkException` 을 처리해 기본값을 씁니다. OOTB 도 `emxFramework.smallIcon.<타입>` 이 없으면 예외를 처리해 `emxFramework.smallIcon.defaultType` 을 읽습니다.
- 값은 모두 문자열입니다. 참 / 거짓은 `"true".equalsIgnoreCase(값)` 으로 비교합니다.
- 값은 DB 의 [page 객체](/properties/system-settings#page-객체) (`emxSystem.properties` 처럼 이름이 `.properties` 로 끝나는 page) 에서 먼저 찾고, 없으면 서버 클래스패스의 `.properties` 파일에서 찾습니다. page 의 내용은 처음 읽을 때 캐시 (앱 서버의 메모리) 에 저장하므로, page 를 고친 뒤에는 [Reload Cache](/deploy/#reload-cache) 를 실행해야 새 값이 나옵니다.
- 회사마다 다른 값을 정해 둘 수 있습니다. 로그인 사용자가 회사에 속해 있으면 `키.회사이름` (이름의 공백은 `_`) 을 먼저 찾고, 없으면 `키` 를 읽습니다. 회사 이름은 처음 한 번 읽어 사용자별로 캐시에 저장합니다.
- 문구처럼 언어마다 다른 값은 [다국어 문구 읽기](#다국어-문구-읽기) 를 씁니다.
- `PropertyUtil.getEnvironmentProperty(context, name)` 는 properties 설정이 아니라 서버의 환경 변수를 읽는 다른 메서드입니다. 한 번 읽은 값은 서버를 다시 시작할 때까지 바뀌지 않습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkProperties.getProperty(context, key)` <Badge type="warning" text="폐기" /> | 안에서 `EnoviaResourceBundle.getProperty(context, key)` 를 그대로 호출 |
| `FrameworkProperties.getProperty(key)` <Badge type="warning" text="폐기" /> | context 없이 읽으므로 DB 의 page 객체와 회사별 값은 읽지 못하고, 서버 클래스패스의 파일만 읽음 |
| `FrameworkProperties.getProperty(key, value)` <Badge type="warning" text="폐기" /> | 두 번째 인자를 쓰지 않고 `FrameworkProperties.getProperty(key)` 와 같은 일을 함 |
| `UINavigatorUtil.getSystemProperty(context, key)` | 안에서 `EnoviaResourceBundle.getProperty(context, key)` 를 호출하고, 키가 없으면 예외를 던지지 않고 `""` 를 반환함 (예외는 서버 표준 출력에 출력) |
| `PersonUtil.getDefault(context, key)` | 안에서 `EnoviaResourceBundle.getProperty(context, key)` 를 호출하고, 키가 없거나 값이 공백뿐이면 `""` 를 반환함 |
| `EnoviaResourceBundle.getBundle(context, "emxSystem", language)` | 서버 클래스패스의 설정 파일을 모은 `ResourceBundle` 을 반환함. DB 의 page 객체와 회사별 값은 읽지 않음 |

### 목록으로 읽기

`a, b, c` 처럼 구분자로 이어 둔 설정 값을 목록으로 받을 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkProperties.getTokenizedProperty(context, key, delimiter)` | `key`: 설정 키. `delimiter`: 구분자 한 글자 (`","`) | `StringList`. 항목마다 앞뒤 공백을 제거함. 빈 항목은 `""` 로 남음. 키가 없으면 `FrameworkException` |

| 키 | OOTB 값 | 반환받는 목록 |
| --- | --- | --- |
| `emxFramework.Preferences.Language.Choices` | `en, ja, it, fr, de, zh_cn` | `[en, ja, it, fr, de, zh_cn]` |

```java
StringList languages = FrameworkProperties.getTokenizedProperty(context, "emxFramework.Preferences.Language.Choices", ",");
```

- 값은 [설정 값 읽기](#설정-값-읽기) 와 같은 메서드로 읽은 뒤 자르므로, 읽는 곳과 키가 없을 때의 동작이 같습니다.
- 자르는 규칙은 `FrameworkUtil.split` 과 같습니다 ([문자열, 목록](/jpo/api/util/string-list)). 예를 들어 값이 `" a , b ,, c "` 이고 구분자가 `","` 이면 `[a, b, , c]` 가 나옵니다.
- `FrameworkProperties` 의 다른 메서드는 폐기지만 이 형태 (context 를 받는 것) 는 폐기가 아닙니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkProperties.getTokenizedProperty(key, delimiter)` <Badge type="warning" text="폐기" /> | context 없이 `FrameworkProperties.getProperty(key)` 로 읽음 (서버 클래스패스의 파일만) |

## 다국어 문구 읽기

오류 메시지, 메일 제목처럼 사람이 읽는 문구를 사용자 언어로 읽을 때 씁니다. 기본 사용법만 보려면 [다국어](/jpo/i18n-exception#다국어) 를 봅니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `EnoviaResourceBundle.getProperty(context, resourceFile, locale, key)` | `resourceFile`: 리소스 파일 이름. 언어 코드 (`_ko` 등) 와 `.properties` 를 뺀 이름 (`emxFrameworkStringResource`). `null` 이나 `""` 이면 `emxFrameworkStringResource`. `locale`: 보통 `context.getLocale()`. `key`: 문구 키 | `String`. 사용자 언어에 없으면 영어 값, 어디에도 없으면 **키 문자열 그대로**. 키가 없어도 예외는 나지 않음. `locale` 이나 `key` 가 `null` 이면 `NullPointerException` |

| 파라미터 | 반환값 (OOTB 리소스) |
| --- | --- |
| `("emxFrameworkStringResource", Locale.KOREAN, "emxFramework.Basic.Policy")` | `정책` |
| `("emxFrameworkStringResource", Locale.ENGLISH, "emxFramework.Basic.Policy")` | `Policy` |
| `("emxFrameworkStringResource", Locale.KOREAN, "emxFramework.Common.NotUniqueMsg")` | `개체 유형 이름 개정이 고유하지 않습니다.` |
| `("emxFrameworkStringResource", locale, "emxMyApp.NoSuchKey")` | `emxMyApp.NoSuchKey` (키 그대로) |

```java
String label = EnoviaResourceBundle.getProperty(context, "emxFrameworkStringResource", context.getLocale(),
        "emxFramework.Basic.Policy");
String msg = EnoviaResourceBundle.getProperty(context, "emxMyAppStringResource", context.getLocale(),
        "emxMyApp.Error.CannotRelease");
```

한국어 사용자가 위 예제를 실행하면 `label` 은 `정책` 입니다.

- 찾는 순서는 DB 의 page 객체 `<파일>_<언어>.properties` (`emxFrameworkStringResource_ko.properties`) → 영어 page 객체 `<파일>_en.properties` → 서버 클래스패스의 파일입니다. 어디에도 없으면 키를 반환합니다. page 의 내용은 [설정 값 읽기](#설정-값-읽기) 와 같은 캐시에 저장합니다.
- 화면에 `emxMyApp.Error.NoPart` 같은 키가 그대로 보이면 키 이름이나 리소스 파일 이름이 틀린 것입니다. 코드에서 확인하려면 반환받은 값을 키와 비교합니다 (OOTB 도 `contains("emxFramework.Attribute.")` 로 확인).
- 리소스 파일은 서버의 [`managed/properties/`](/properties/#서버-위치) 폴더에 언어별로 있습니다 (`emxFrameworkStringResource_ko.properties`). 값은 `\uc815\ucc45` (`정책`) 같은 유니코드 이스케이프로 적혀 있습니다.
- 읽은 문구로 오류를 알리는 방법은 [사용자에게 오류 보여 주기](/jpo/i18n-exception#사용자에게-오류-보여-주기) 에 있습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `EnoviaResourceBundle.getProperty(context, suite, key, language)` | 리소스 파일 이름이 아니라 suite 이름 (`"Framework"`, `"ProgramCentral"`) 을 받음. 설정 `<suite>.StringResourceFileId` (없으면 `eServiceSuite<suite>.StringResourceFileId`) 에서 리소스 파일 이름을 얻은 뒤 같은 순서로 찾음. `suite` 에 리소스 파일 이름을 전달하면 문구를 찾지 못해 키가 그대로 나옴. `language` 가 `null` 이면 `NullPointerException` |
| `EnoviaResourceBundle.getProperty(context, suite, key, locale)` | 위와 같음 (언어를 `Locale` 로 받음) |
| `EnoviaResourceBundle.getFrameworkStringResourceProperty(context, key, locale)` | `emxFrameworkStringResource` 만 읽음. 회사 이름을 붙인 키를 먼저 찾음 |
| `MessageUtil.getString(context, resourceFile, key, value, locale)` | 안에서 `EnoviaResourceBundle.getProperty(context, resourceFile, locale, key)` 를 호출. 네 번째 인자 (회사 이름) 는 쓰지 않음 |
| `MessageUtil.getString(resourceFile, key, value, locale)`, `MessageUtil.getString(key, value, locale)` | context 없이 읽으므로 DB 의 page 객체는 읽지 못하고, 서버 클래스패스의 파일만 읽음 |
| `i18nNow.getI18nString(key, resourceFile, language)` <Badge type="warning" text="폐기" /> | context 없이 서버 클래스패스의 파일만 읽음. 키가 없으면 키를 반환함 |
| `new i18nNow().GetString(resourceFile, language, key)` <Badge type="warning" text="폐기" /> | 읽는 곳은 `i18nNow.getI18nString` 과 같음. 키가 없으면 `""` 를 반환함 |
| `UINavigatorUtil.getI18nString(key, resourceFile, language)` <Badge type="warning" text="폐기" /> | `i18nNow.getI18nString` 과 같은 일을 함 |
| `UINavigatorUtil.getI18NstringForSuite(suite, key, language)` <Badge type="warning" text="폐기" /> | context 없이 suite 이름을 받는 `getProperty` 를 호출. DB 의 page 객체는 읽지 못함 |
| `FrameworkUtil.i18nStringNow(key, language)` | `emxFrameworkStringResource` 를 폐기된 `GetString` 으로 읽음. 키가 없으면 키를 반환함 |
| `ComponentsUtil.i18nStringNow(key, language)` (pnocommon.jar) | `emxComponentsStringResource` 를 폐기된 `GetString` 으로 읽음. 키가 없으면 `""` 를 반환함 |
| `FrameworkStringResource.getString(key, value, locale)` <Badge type="warning" text="폐기" /> | context 없이 `getFrameworkStringResourceProperty` 를 호출. DB 의 page 객체는 읽지 못함 |
| `MessageUtil.getTranslatedMessage(resourceFile, language, key)` | 폐기된 `GetString` 을 그대로 호출 |
| `EnoviaResourceBundle.getBundle(context, resourceFile, language)` | 서버 클래스패스의 파일로 `ResourceBundle` 을 만들어 반환함. DB 의 page 객체는 읽지 않고, 키가 없으면 `getString` 에서 `MissingResourceException` 이 남 |
| `UINavigatorUtil.getStringResourceFileId(context, suite)` | suite 이름을 리소스 파일 이름으로 바꾸기만 함. 리소스 파일 이름을 알고 있으면 필요 없음 |
| `MessageUtil.getBundleName(context)` | 늘 `"emxFrameworkStringResource"` 를 반환함 |

## 문구에 값 넣기

`{0}`, `{1}` 자리가 있는 문구에 값을 넣을 때 씁니다. 문구는 [다국어 문구 읽기](#다국어-문구-읽기) 로 읽습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MessageUtil.substituteMessageArgs(context, text, args, locale)` | `text`: `{0}`, `{1}` 자리가 있는 문구. `args`: 넣을 값 (`Object[]`). 0 번째가 `{0}`. `locale`: 숫자를 적는 형식을 정할 언어. `context` 는 쓰지 않음 | `String`. 값이 모자라면 그 자리는 `{1}` 처럼 그대로 남음. `args` 가 `null` 이면 문구를 그대로 반환함. `text` 가 `null` 이면 `NullPointerException` |

| 호출 | 결과 |
| --- | --- |
| `MessageUtil.substituteMessageArgs(null, "{0} 부품이 {1} 상태입니다.", new Object[] {"P-0001", "릴리스됨"}, Locale.KOREAN)` | `P-0001 부품이 릴리스됨 상태입니다.` |
| `MessageUtil.substituteMessageArgs(null, "Can't release {0}", new Object[] {"P-0001"}, Locale.ENGLISH)` | `Can't release P-0001` |
| `MessageUtil.substituteMessageArgs(null, "'{0}' is locked", new Object[] {"P-0001"}, Locale.ENGLISH)` | `'P-0001' is locked` |
| `MessageUtil.substituteMessageArgs(null, "Qty {0}", new Object[] {Integer.valueOf(1234)}, Locale.ENGLISH)` | `Qty 1,234` |
| `MessageUtil.substituteMessageArgs(null, "Qty {0}", new Object[] {"1234"}, Locale.ENGLISH)` | `Qty 1234` |
| `MessageUtil.substituteMessageArgs(null, "{0} and {1}", new Object[] {"A"}, Locale.ENGLISH)` | `A and {1}` |
| `MessageUtil.substituteMessageArgs(null, "{0}{0}", new Object[] {"A"}, null)` | `AA` |
| `MessageUtil.substituteMessageArgs(null, "Total {COUNT} for {0}", new Object[] {"A"}, Locale.ENGLISH)` | `IllegalArgumentException` (`can't parse argument number: COUNT`) |

```java
Locale locale = context.getLocale();
String text = EnoviaResourceBundle.getProperty(context, "emxFrameworkStringResource", locale,
        "emxFramework.Policy.InvalidPolicyMsg");
String message = MessageUtil.substituteMessageArgs(context, text, new Object[] {"My Policy"}, locale);
```

한국어 사용자가 위 예제를 실행하면 `text` 는 `"{0}" 정책이 존재하지 않습니다.`, `message` 는 `"My Policy" 정책이 존재하지 않습니다.` 입니다.

- 문구 안의 `'` 는 그대로 나옵니다. 안에서 `'` 를 `''` 로 바꾼 뒤 `java.text.MessageFormat` 으로 넣기 때문입니다.
- `{` 뒤에 숫자가 아닌 문자가 오면 (`{COUNT}`) `IllegalArgumentException` 이 납니다. 직접 만드는 문구에는 숫자 자리만 씁니다.
- `Integer`, `Double` 같은 숫자 객체는 `locale` 의 형식으로 적힙니다 (`1234` → `1,234`). 쉼표 없이 넣으려면 문자열로 바꿔 전달합니다.
- OOTB 문구에는 `{0}` 대신 `<NAME>` 이나 `$<name>` 으로 값이 들어갈 자리를 적은 것도 있습니다. 그런 문구에는 아래 표의 `MessageUtil.getMessage` 로 값을 넣습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `MessageFormat.format(text, args...)` (Java 표준) | `'` 를 특수 문자로 처리함. `"Can't release {0}"` 를 전달하면 `'` 가 없어지고 값도 들어가지 않음 (`Cant release {0}`) |
| `MessageUtil.getMessage(context, objectId, key, args, null, locale, resourceFile)` (값 배열 형태) | 문구를 읽고 값을 넣는 일을 한 번에 하지만, 문구에 있는 `$` 가 없어짐 (`Cost: $5` → `Cost: 5`). 안에서 `substituteValues` 를 먼저 거치기 때문임 |
| `MessageUtil.getMessage(context, key, names, values, null[, resourceFile])` 외 이름 / 값 배열 형태 | `{0}` 이 아니라 `<이름>` 자리에 값을 넣음 (`StringResource.format`). 같은 자리가 두 번 있으면 첫 번째에만 들어감 |
| `StringResource.format(text, names, values)` (eMatrixServletRMI.jar) | `<이름>` 자리의 첫 번째에만 값을 넣음. `"<NAME> rev <REV> (<NAME>)"` → `P-0001 rev A (<NAME>)` |
| `MessageUtil.substituteValues(context, text, objectId, language)` | `$<select>` 자리에는 그 객체의 값을, `${이름}` 자리에는 MQL `get env global` 의 값을 넣음. `{0}` 에는 값을 넣지 않고, 문구에 있는 `$` 가 없어짐. `objectId` 를 전달하면 `getInfo` 로 서버를 호출함 |
| `FrameworkUtil.findAndReplace(text, "{0}", value)` | 자리마다 한 번씩 호출해야 함 |
| `ComponentsUIUtil.getI18NString(context, ...)` (pnocommon.jar) | 안에서 `MessageUtil.getMessage` (값 배열 형태) 를 호출. 파일은 `emxComponentsStringResource` |

## 관리 객체 이름 번역

타입, 속성, 정책의 화면 이름은 `emxFrameworkStringResource` 에 `emxFramework.<종류>.<이름>` 키로 들어 있습니다. 상태는 `emxFramework.State.<정책>.<상태>`, 범위 값은 `emxFramework.Range.<속성>.<값>` 입니다. 메서드는 전달한 이름의 공백을 `_` 로 바꿔 키를 만들고 [다국어 문구 읽기](#다국어-문구-읽기) 와 같은 곳에서 읽습니다.

### 타입, 속성, 정책 이름

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `EnoviaResourceBundle.getAdminI18NString(context, kind, name, language)` | `kind`: `"Type"`, `"Attribute"`, `"Relationship"`, `"Policy"`, `"Role"`, `"Interface"`, `"Format"`, `"Vault"`, `"Basic"` (`Owner`, `Policy` 같은 기본 항목). `name`: 실제 이름 (`Part`). `language`: `"ko"` 같은 언어 문자열 ([언어 얻기](#언어-얻기)) | `String`. 화면 이름. 번역 값이 비었거나 `language` 가 `null` 이면 전달한 이름. 번역 키가 없으면 키 문자열 (`emxFramework.Type.My_Part`) |

| 파라미터 | 읽는 키 | OOTB 값 (`ko` / `en`) |
| --- | --- | --- |
| `("Type", "Part", ...)` | `emxFramework.Type.Part` | `부품` / `Part` |
| `("Attribute", "Originator", ...)` | `emxFramework.Attribute.Originator` | `작성자` / `Originator` |
| `("Policy", "EC Part", ...)` | `emxFramework.Policy.EC_Part` | `EC 부품` / `EC Part` |
| `("Role", "Employee", ...)` | `emxFramework.Role.Employee` | `직원` / `Employee` |
| `("Basic", "Policy", ...)` | `emxFramework.Basic.Policy` | `정책` / `Policy` |
| `("Type", "My Part", ...)` | `emxFramework.Type.My_Part` | 없음. 리소스 파일에 이 키를 추가해야 번역됨 |

```java
String language = context.getLocale().getLanguage();
String typeLabel = EnoviaResourceBundle.getAdminI18NString(context, "Type", "Part", language);
String attrLabel = EnoviaResourceBundle.getAdminI18NString(context, "Attribute", attrStatus, language);
```

한국어 사용자가 위 예제를 실행하면 `typeLabel` 은 `부품` 입니다.

- 이 메서드들은 `emxFrameworkStringResource` 만 읽습니다. 로그인 사용자가 회사에 속해 있으면 `키.회사이름` 을 먼저 찾습니다.
- 번역 키가 없으면 화면에 `emxFramework.Type.My_Part` 가 그대로 보입니다. 타입, 속성, 정책을 새로 만들면 이 형식의 키를 `emxFrameworkStringResource` 의 언어별 파일에 추가합니다.
- 반환값은 화면에 보여 줄 이름이고 실제 이름이 아닙니다. select 나 MQL 에는 원래 이름을 씁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `EnoviaResourceBundle.getTypeI18NString(context, type, language)` | `getAdminI18NString(context, "Type", type, language)` 와 같은 키를 읽음 |
| `EnoviaResourceBundle.getAttributeI18NString`, `getRoleI18NString`, `getFormatI18NString`, `getBasicI18NString` | 종류를 `Attribute`, `Role`, `Format`, `Basic` 으로 정해 둔 같은 메서드 |
| `EnoviaResourceBundle.getMXI18NString(context, name, middle, language, kind)` | 위 메서드들이 안에서 호출하는 메서드. 종류와 이름에 더해 키의 가운데 부분 (상태의 정책 이름, 범위 값의 속성 이름) 까지 직접 전달해야 함 |
| `EnoviaResourceBundle.getAdminI18NStringList(context, kind, names, language)` | `getAdminI18NString` 을 이름마다 호출한 목록 |
| `EnoviaResourceBundle.getI18NForSymbolicTypes(context, "type_Part,type_Document", language)` | 심볼릭 이름을 실제 이름으로 바꾼 뒤 `getAdminI18NString(context, "Type", ...)` 을 호출한 목록 |
| `EnoviaResourceBundle.getI18NVaultNames(context, "vault1,vault2", language)` | `getAdminI18NString(context, "Vault", ...)` 결과를 `, ` 로 이어 붙임 |
| `i18nNow.getTypeI18NString(type, language)` 외 `i18nNow` 의 같은 이름 메서드 (`getAdminI18NString`, `getAttributeI18NString`, `getRoleI18NString`, `getAdminI18NStringList`, `getMXI18NString`, `getViewerI18NString` ...) | context 없이 폐기된 `GetString` 으로 서버 클래스패스의 파일만 읽음. 번역이 없으면 전달한 이름 |
| `UINavigatorUtil.getAdminI18NString(context, kind, name, language)`, `getAdminI18NStringList(context, ...)` | 번역 키가 없을 때 키가 아니라 전달한 이름을 반환하지만, 안에서 폐기된 `UINavigatorUtil.getMXI18NString` 을 호출함 |
| `UINavigatorUtil.getAdminI18NString(kind, name, language)`, `getAdminI18NStringList(kind, names, language)` | context 없이 폐기된 `getMXI18NString` → `getI18nString` (서버 클래스패스의 파일만) |

### 상태 이름

상태 이름은 정책마다 따로 번역되어 있어서 정책 이름을 함께 전달합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `EnoviaResourceBundle.getStateI18NString(context, policy, state, language)` | `policy`: 정책 실제 이름. `state`: 상태 실제 이름 (`current` 의 값) | [타입, 속성, 정책 이름](#타입-속성-정책-이름) 과 같음 |

| 파라미터 | 읽는 키 | OOTB 값 (`ko` / `en`) |
| --- | --- | --- |
| `("EC Part", "Preliminary", ...)` | `emxFramework.State.EC_Part.Preliminary` | `작업 중` / `In Work` |
| `("EC Part", "Release", ...)` | `emxFramework.State.EC_Part.Release` | `릴리스됨` / `Released` |

```java
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_POLICY, DomainConstants.SELECT_CURRENT));
String stateLabel = EnoviaResourceBundle.getStateI18NString(context, (String) info.get(DomainConstants.SELECT_POLICY),
        (String) info.get(DomainConstants.SELECT_CURRENT), context.getLocale().getLanguage());
```

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `EnoviaResourceBundle.getStateI18NStringList(context, policies, states, language)` | `getStateI18NString` 을 상태마다 호출한 목록 |
| `EnoviaResourceBundle.getStateI18NStringList(policy, states, language)` | context 없이 `i18nNow.getStateI18NString` 을 상태마다 호출 |
| `i18nNow.getStateI18NString(policy, state, language)`, `i18nNow.getStateI18NStringList` | context 없이 폐기된 `GetString` 으로 서버 클래스패스의 파일만 읽음 |
| `UINavigatorUtil.getStateI18NString(policy, state, language)`, `UINavigatorUtil.getStateI18NStringList` | context 없이 폐기된 `getMXI18NString` 을 호출 |

### 범위 값

속성에 정해 둔 범위 값 (선택 목록) 의 화면 이름입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `EnoviaResourceBundle.getRangeI18NString(context, attribute, value, language)` | `attribute`: 속성 실제 이름. `value`: 범위 값 | [타입, 속성, 정책 이름](#타입-속성-정책-이름) 과 같음 |
| `EnoviaResourceBundle.getAttrRangeI18NStringList(context, attribute, values, language)` | `values`: 범위 값 목록 (`StringList`) | `StringList`. 같은 순서의 화면 이름. `values` 가 `null` 이면 빈 목록 |

| 파라미터 | 읽는 키 | OOTB 값 (`ko` / `en`) |
| --- | --- | --- |
| `("Unit of Measure", "EA (each)", ...)` | `emxFramework.Range.Unit_of_Measure.EA_(each)` | `EA(낱개)` / `EA (each)` |

```java
String language = context.getLocale().getLanguage();
String statusValue = part.getAttributeValue(context, attrStatus);
String statusLabel = UIUtil.isNullOrEmpty(statusValue) ? ""
        : EnoviaResourceBundle.getRangeI18NString(context, attrStatus, statusValue, language);
StringList values = FrameworkUtil.getRanges(context, attrStatus);
StringList labels = EnoviaResourceBundle.getAttrRangeI18NStringList(context, attrStatus, values, language);
```

- 속성 값이 비어 있으면 번역하지 않습니다. 빈 값을 그대로 전달하면 `emxFramework.Range.My_Status.` 같은 키가 화면에 나옵니다.
- 범위 값 목록은 `FrameworkUtil.getRanges` 로 읽습니다 ([스키마 이름, 타입·정책·속성 정보](/jpo/api/util/schema)).
- `labels` 는 화면에 보여 줄 이름이고 `values` 는 저장할 값입니다. 속성 값을 바꿀 때는 `values` 의 값을 씁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `i18nNow.getRangeI18NString(attribute, value, language)`, `i18nNow.getAttrRangeI18NStringList(attribute, values, language)` | context 없이 폐기된 `GetString` 으로 서버 클래스패스의 파일만 읽음 |
| `UINavigatorUtil.getAttrRangeI18NString(attribute, value, language)`, `UINavigatorUtil.getAttrRangeI18NStringList(attribute, values, language)` | context 없이 폐기된 `getMXI18NString` 을 호출 |
| `UINavigatorUtil.getAttrRangeI18NStringList(context, attribute, values, language)` | 폐기된 `UINavigatorUtil.getMXI18NString` 을 값마다 호출 |

## 언어 얻기

번역 메서드에 전달할 로그인 사용자의 언어를 얻습니다. 화면에서 호출된 JPO 가 언어를 받는 방법은 [언어 얻기](/jpo/i18n-exception#언어-얻기) 에 있습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `context.getLocale()` | 없음 | `Locale`. 웹으로 로그인할 때 브라우저의 언어 설정 (`Accept-Language` 헤더) 으로 정해짐 (`ko-KR,...` → `ko_KR`). 정하지 않은 context 는 서버 JVM 의 기본 Locale. [다국어 문구 읽기](#다국어-문구-읽기), [문구에 값 넣기](#문구에-값-넣기) 에 전달 |
| `context.getLocale().getLanguage()` | 없음 | 언어 문자열 (`ko`, `en`). [관리 객체 이름 번역](#관리-객체-이름-번역) 처럼 언어 문자열을 받는 메서드에 전달 |

```java
Locale locale = context.getLocale();
String language = locale.getLanguage();
```

- `context.getLocale()` 과 `context.getSession().getLanguage()` 의 값은 세션에 따로 저장되므로 서로 다를 수 있습니다. `context.setLocale(locale)` 은 둘 다 바꾸고, `context.setLanguage(s)` 는 언어 문자열만 바꿉니다.
- 웹 로그인 서블릿은 언어 문자열에 `Accept-Language` 헤더를 그대로 넣습니다 (`ko-KR,ko;q=0.9,en-US;q=0.8`). 언어를 직접 비교할 때는 `context.getLocale().getLanguage()` 를 씁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `context.getSession().getLanguage()` | 웹 로그인 서블릿이 `Accept-Language` 헤더를 그대로 넣어 `ko-KR,ko;q=0.9,...` 같은 값일 수 있음 (뒤에 `setLocale` 이 호출되면 `ko`). 비었으면 JVM 기본 언어 |
| `MessageUtil.getLocale(context)` | `context.getSession().getLanguage()` 의 문자열로 Locale 을 다시 만듦. `context.getLocale()` 이면 바로 얻음 |
| `UIUtil.getLanguage(s)` | 사용자 언어를 얻는 메서드가 아님. 전달한 문자열에서 쉼표 앞의 첫 값만 반환함 (`"ko-KR,ko;q=0.9"` → `"ko-KR"`). 비면 `"en"`, `null` 이면 `NullPointerException` |
| `PersonUtil.getLanguage(context)` | 로그인 언어가 아니라, 3DSpace 내부 알림 (IconMail) 을 받을 때 쓰려고 사용자가 고른 언어. 고르지 않았으면 설정 `emxFramework.Preferences.Language.Default` (OOTB 값 `en`) |

### 언어 문자열을 Locale 로

`"ko"` 같은 언어 문자열만 있을 때 (받는 사람의 언어로 메일을 쓸 때 등) Locale 로 바꿉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MessageUtil.getLocale(language)` | `language`: `"ko"`, `"ko-KR"`, `Accept-Language` 헤더 형식 (`"ko-KR,ko;q=0.9"`) | `Locale`. 비었거나 `null` 이면 `en_US` |

| 호출 | 결과 |
| --- | --- |
| `MessageUtil.getLocale("ko")` | `ko` (국가 코드 없음) |
| `MessageUtil.getLocale("ko-KR")` | `ko_KR` |
| `MessageUtil.getLocale("ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7")` | `ko_KR` |
| `MessageUtil.getLocale("en-US,en;q=0.9")` | `en_US` |
| `MessageUtil.getLocale("")`, `MessageUtil.getLocale((String) null)` | `en_US` |

```java
Locale locale = MessageUtil.getLocale("ko");
String label = EnoviaResourceBundle.getProperty(context, "emxFrameworkStringResource", locale, "emxFramework.Basic.Policy");
```

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `i18nNow.getLocale(s)` | 비었거나 `null` 이면 언어가 없는 빈 Locale 을 반환함 (`MessageUtil.getLocale` 은 `en_US`) |
| `new Locale(s)` (Java 표준) | 문자열을 언어와 국가로 나누지 않음. `"ko-KR,ko;q=0.9"` 를 전달하면 language 가 `ko-kr,ko;q=0.9` 가 됨 |

## 샘플 JPO

[XX_UtilResource_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilResource_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다. 데이터를 바꾸는 메서드는 없습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `readSetting` | `key`, `defaultValue` | `String` | 설정 값. 키가 없으면 `defaultValue` ([설정 값 읽기](#설정-값-읽기)) |
| `readSettingList` | `key` | `StringList` | 쉼표로 이어진 설정 값을 목록으로 읽기 ([목록으로 읽기](#목록으로-읽기)) |
| `readMessage` | `key` | `String` | 로그인 사용자 언어의 문구 ([다국어 문구 읽기](#다국어-문구-읽기)) |
| `readMessageInLanguage` | `key`, `language` (`ko` ...) | `String` | 정한 언어의 문구 ([언어 문자열을 Locale 로](#언어-문자열을-locale-로)) |
| `getDuplicateNameMessage` | `objectId` | `String` | 문구의 `{0}` 에 타입 화면 이름 넣기 ([문구에 값 넣기](#문구에-값-넣기)) |
| `getDisplayNames` | `objectId` | `Map` (`type`, `policy`, `current`) | 타입, 정책, 상태 이름 번역 ([관리 객체 이름 번역](#관리-객체-이름-번역)) |
| `getStatusLabel` | `objectId` | `String` | 속성 범위 값 하나 번역 ([범위 값](#범위-값)) |
| `getStatusChoices` | 없음 | `Map` (`values`, `labels`) | 범위 값 목록과 화면 이름 ([범위 값](#범위-값)) |
| `getUserLanguage` | 없음 | `Map` (`locale`, `language`) | 로그인 사용자의 언어 ([언어 얻기](#언어-얻기)) |

::: details XX_UtilResource_mxJPO.java

<<< @/../JPOSample/util/XX_UtilResource_mxJPO.java

:::

::: warning
샘플의 타입, 관계, 속성 이름은 예시입니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `EnoviaResourceBundle` | `getHelpProperty` | 화면용 |
| `EnoviaResourceBundle` | `getViewerI18NString` | 화면용 |
| `EnoviaResourceBundle` | `getAttributeTypeI18NString` | 화면용 |
| `EnoviaResourceBundle` | `getCalendarI18NString` | OOTB 에서 쓰지 않음 |
| `EnoviaResourceBundle` | `getHistoryI18NString` | [이력](/jpo/api/util/history#이벤트-이름-번역) 에서 다룸 |
| `EnoviaResourceBundle` | `getRoleDescriptionI18NString`, `getAdminDescriptionI18NString`, `getDefaultAttributeValueI18NString` | OOTB 에서 쓰지 않음 |
| `EnoviaResourceBundle` | `getDimensionI18NString`, `getDimensionI18NStringList` | OOTB 에서 쓰지 않음 |
| `EnoviaResourceBundle` | `getProperties`, `getI18nKey` | OOTB 에서 쓰지 않음 |
| `EnoviaResourceBundle` | `getAutomationString`, `getAutoTestString`, `getCompanyName`, `getProperty(Context, String, boolean)` | 내부용 |
| `FrameworkProperties` | `getProperty(Context, String, String)`, `getProperty(String, String, String)` | 화면용 |
| `FrameworkProperties` | `getCompanyName`, `getSuiteKeyFromSuiteDir`, `populateSuiteKeyCache` | 내부용 |
| `i18nNow` | `setkey`, `setbundle`, `setlocal`, `getLocale()`, `getAutomationString`, `getAutoTestString` | 내부용 |
| `i18nNow` | `getKey` | OOTB 에서 쓰지 않음 |
| `MessageUtil` | `replaceSymbolicTokens`, `lookupSymbolicToken` | 내부용 |
| `MessageUtil` | `searchDiscussionsOnKeywords`, `getTempQueryResult` | 앱 전용 |
| `UINavigatorUtil` | `getI18NstringForSuite(ServletContext, ...)`, `getSystemProperty(ServletContext, String)`, `getStringResourceFileId(ServletContext, String)` | 화면용 |
| `UINavigatorUtil` | `getStringResourceFileId(String)` | context 없이 같은 일을 함 |
| `UINavigatorUtil` | `getTypeIconProperty`, `getRegisteredDirectory`, `getDirectoryProperty` | 화면용 |
| `UINavigatorUtil` | `notificationLanguages` | 화면용 |
| `UINavigatorUtil` | `getI18nKey` | 내부용 |
| `UIUtil` | `getLanguageForSpellChecker` | 화면용 |
| `PersonUtil` | `getLanguageDefault`, `getLanguageChoices`, `setLanguage` | 사용자 환경 설정 화면에서 쓰는 값 |
| `PersonUtil` | `getDefault(ServletContext, String)` | 화면용 |
| `PropertyUtil` | `getProperty(String)` <Badge type="warning" text="폐기" /> | `EnoviaResourceBundle.getProperty(context, key)` 를 씀 |
| `Context` | `setLocale`, `setLanguage` | 내부용 |
| `EngineeringUtil` | `i18nStringNow` | 앱 전용 |
| `ProgramCentralUtil` | `getLocale` | 앱 전용 |
:::
