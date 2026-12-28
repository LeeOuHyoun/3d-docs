# 문자열 리소스 (다국어) <Badge type="info" text="원본 분석" />

화면에 보이는 라벨과 메시지는 `...StringResource.properties` 파일에서 키로 찾습니다. 스키마 이름(type, 속성, state)은 영어 그대로 저장되고, 화면에 보이는 이름만 이 파일에서 바꿉니다.

샘플: [MyPartTrigger_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/MyPartTrigger_mxJPO.java) (emxFrameworkStringResource 키를 로케일로 읽기), [XX_MyPartAction_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartAction_mxJPO.java) (앱 문자열 리소스 읽기)

## 파일 규칙

| 파일 | 형태 | 쓰임 |
| --- | --- | --- |
| `이름.properties` | 영어, ASCII | 기본. 언어 파일에 키가 없을 때 여기서 찾음 |
| `이름_ko.properties` | 한글을 `\uD310\uB2E8`(판단) 처럼 적은 ASCII | 실행 때 읽는 한국어 파일 |
| `이름_koNative.properties` | CP949 로 저장한 한글 원문 | 사람이 고치고 `_ko` 로 변환하는 원본. 서버는 읽지 않음 |
| `이름_en.properties` | 영어 | 영어 사용자. 없는 키는 기본 파일에서 찾음 |
| `emxFrameworkStringResource_kernel.properties` | 영어 | 플랫폼 내부 type(`VPLMtyp/...`)의 표시 이름 |

```text
emxFramework.Common.Name= \uC774\uB984
```

::: warning _ko 에는 \u 로 적습니다
`_ko` 파일의 한글은 `\uXXXX` 로 적습니다. 한글을 그대로 저장하면 깨질 수 있습니다. 고치는 방법은 두 가지입니다.

- `_ko` 를 직접 고칩니다. 편집기의 properties 모드나 변환 도구로 한글을 바꿔 적습니다.
- `_koNative` 를 고친 뒤 `_ko` 로 변환합니다. 공식 가이드가 안내하는 방법입니다. 변환은 JDK 8 까지 들어 있는 `native2ascii` 로 합니다. Java 에서는 CP949 를 `MS949` 로 적습니다.

```text
native2ascii -encoding MS949 emxFrameworkStringResource_koNative.properties emxFrameworkStringResource_ko.properties
```

두 방법을 섞지 않습니다. 변환하면 `_ko` 가 통째로 새로 만들어지므로 `_ko` 에만 적은 키는 사라집니다. 이미 `_ko` 를 직접 고친 적이 있으면 계속 첫 번째 방법으로 고칩니다.
:::

## 키 이름 규칙

### 스키마 표시 이름

| 키 | 예 |
| --- | --- |
| `emxFramework.Type.타입` | `emxFramework.Type.Part` |
| `emxFramework.Attribute.속성` | `emxFramework.Attribute.Metal_Composition` |
| `emxFramework.Range.속성.값` | `emxFramework.Range.Force_Part_Reuse.Yes` |
| `emxFramework.State.정책.상태` | `emxFramework.State.Route.In_Process` |
| `emxFramework.Policy.정책` | `emxFramework.Policy.eService_Trigger_Program_Policy` |
| `emxFramework.Relationship.관계` | `emxFramework.Relationship.Library_Representation` |
| `emxFramework.Interface.인터페이스` | `emxFramework.Interface.Structured_Element` |
| `emxFramework.Role.역할` | `emxFramework.Role.Request_Reviewer` |

- 이름 안의 **공백은 `_`** 로 바꿉니다. 괄호 같은 다른 문자는 그대로 둡니다 (`Disposition_(In_Field)`).
- **실제 이름** 기준입니다. 심볼릭 이름(`type_Part`)이 아닙니다.
- 이 키들은 `emxFrameworkStringResource` 에서만 찾습니다. 아래 메서드는 실제 이름을 받아 `emxFramework.종류.이름` 키를 만들고 이 파일에서 찾습니다. 그래서 직접 만든 타입이나 속성의 표시 이름도 이 파일에 둡니다.

```java
String lang = context.getLocale().getLanguage();

String typeLabel  = EnoviaResourceBundle.getTypeI18NString(context, typeName, lang);
String attrLabel  = EnoviaResourceBundle.getAttributeI18NString(context, attrName, lang);
String rangeLabel = EnoviaResourceBundle.getRangeI18NString(context, attrName, value, lang);
String stateLabel = EnoviaResourceBundle.getStateI18NString(context, policyName, stateName, lang);
```

### 라벨, 메시지

`앱접두어.영역.이름` 형태입니다.

```text
emxFramework.Common.Name
emxComponents.RouteDetails.UnAssignedTasksMessage
emxFramework.Trigger.emxTriggerManagerBase.TriggerFail
myApp.Msg.CannotDeleteReleased
myApp.Label.RequestTitle
```

## 코드에서 읽기

### Java

```java
String msg = EnoviaResourceBundle.getProperty(context, "emxComponentsStringResource",
        context.getLocale(), "emxComponents.RouteDetails.UnAssignedTasksMessage");

String label = EnoviaResourceBundle.getProperty(context, "Framework",
        "emxFramework.Common.Name", context.getLocale().getLanguage());

String text = EnoviaResourceBundle.getFrameworkStringResourceProperty(context,
        "emxFramework.Message.DesktopClient", new Locale(lang));
```

| 형태 | 인자 순서 |
| --- | --- |
| 파일 이름 | `(context, "파일이름", Locale, 키)` |
| 앱 별칭 | `(context, "Framework", 키, 언어문자열)`. 별칭은 `eServiceSuite별칭.StringResourceFileId` 로 파일을 찾음 |
| Framework 전용 | `getFrameworkStringResourceProperty(context, 키, Locale)` |
| 예전 방식 <Badge type="warning" text="폐기" /> | `i18nNow.getI18nString(키, "파일이름", 언어문자열)`. 예전 코드에서 볼 수 있음. 새 코드에는 위 형태를 씀 |

자주 쓰는 별칭과 파일입니다.

| 별칭 | 파일 | 들어 있는 문자열 |
| --- | --- | --- |
| `Framework` | `emxFrameworkStringResource` | 공통 화면, 타입과 속성의 표시 이름 |
| `Components` | `emxComponentsStringResource` | 결재, 사람, 문서 화면 |
| `ProgramCentral` | `emxProgramCentralStringResource` | 프로젝트 관리 화면 |
| `EngineeringCentral` | `emxEngineeringCentralStringResource` | 부품과 BOM 화면 |

::: warning 키가 없을 때
문자열을 읽는 위 형태들은 키가 없으면 예외 없이 **키 문자열을 그대로** 반환합니다. 화면에 키가 그대로 보이면 키를 잘못 적었거나 고친 파일이 서버에 반영되지 않은 것입니다. 설정 값을 읽는 `getProperty(context, 키)` 는 다릅니다. 키가 없으면 `FrameworkException` 을 던집니다 ([시스템 설정](/properties/system-settings#코드에서-읽기)).

키는 있는데 값이 비어 있으면 빈 문자열을 반환합니다. 화면이 비어 보이지 않게 하려면 이때 키를 대신 보여 줍니다.

```java
String label = EnoviaResourceBundle.getProperty(context, "myAppStringResource", context.getLocale(), key);
if (label.isEmpty()) {
    label = key;
}
```
:::

### JSP

`localize` 태그로 읽을 파일과 언어를 정하고, `i18n` 태그 안에 키를 적습니다. 태그를 쓰려면 `emxTagLibInclude.inc` 를 include 합니다.

```html
<emxUtil:localize id="i18nId" bundle="emxFrameworkStringResource" locale='<%= request.getHeader("Accept-Language") %>' />
<emxUtil:i18n localize="i18nId">emxFramework.Collections.OnlyCollection</emxUtil:i18n>
```

JSP 안의 Java 코드에서는 위 [Java](#java) 와 같은 방법으로 읽습니다.

```java
String s = EnoviaResourceBundle.getProperty(context, "emxFrameworkStringResource",
        context.getLocale(), "emxNavigator.UIMenu.ResetCacheMessage");
```

### command, table, form 의 label

관리 객체의 `label` 에는 키를 적고, `Registered Suite` 설정으로 어느 파일에서 찾을지 정합니다.

```text
add command 'MyPartCreate'
    label 'myApp.Command.CreatePart'
    setting 'Registered Suite' 'MyApp'
;
```

`Registered Suite` 값 `MyApp` → `eServiceSuiteMyApp.StringResourceFileId` → `myAppStringResource` 순서로 찾아갑니다. OOTB 앱의 값은 `ProductLine`, `ProgramCentral`, `Framework` 등입니다.

## 키 추가하기

### 내 문자열 파일 만들기

메시지, 버튼, 라벨은 내 앱 전용 파일에 둡니다. OOTB 파일과 섞이지 않아 업그레이드 때 안전합니다.

1. OOTB 문자열 파일과 [같은 폴더](/properties/#서버-위치)에 `myAppStringResource.properties`, `myAppStringResource_ko.properties` 를 만듭니다.
2. `emxFrameworkCustom.properties` 에 앱을 등록합니다. [앱 등록](/properties/system-settings#앱-등록-키)

```text
eServiceSuiteMyApp.StringResourceFileId = myAppStringResource
```

3. 코드에서는 파일 이름이나 별칭으로 읽습니다.

```java
EnoviaResourceBundle.getProperty(context, "myAppStringResource", context.getLocale(), "myApp.Msg.CannotDeleteReleased");
EnoviaResourceBundle.getProperty(context, "MyApp", "myApp.Msg.CannotDeleteReleased", lang);
```

### 스키마 표시 이름

type, 속성, range, state 의 표시 이름은 서버가 `emxFrameworkStringResource` 에서만 찾으므로 이 파일에 넣습니다. 기본 파일과 `_ko` 두 곳에 같은 키를 넣습니다. 추가한 키의 시작(`[B]`)과 끝(`[E]`)을 주석으로 표시해 두면, 업그레이드로 파일이 바뀐 뒤 다시 옮기기 쉽습니다.

```text
# MyPart [B]
emxFramework.Type.MyPart = My Part
emxFramework.Attribute.My_Category = Category
emxFramework.Range.My_Category.Standard = Standard
emxFramework.State.MyPartPolicy.In_Work = In Work
# MyPart [E]
```

| 확인할 것 | 설명 |
| --- | --- |
| 기본 파일에도 키를 넣음 | `_ko`, `_en` 같은 언어 파일에 키가 없으면 기본 파일의 값이 나옴 |
| `_ko` 에는 한글을 `\uXXXX` 로 적음 | 한글을 그대로 저장하면 깨질 수 있음 |
| 이름의 공백을 `_` 로 바꿈 | `My Category` → `My_Category` |
| range 값마다 키를 하나씩 넣음 | 속성에 range 값을 추가하면 키도 추가해야 함 |

고친 뒤에는 서버를 다시 시작합니다. Reload Cache 는 `.properties` 파일을 다시 읽지 않습니다 ([고친 뒤 반영](/properties/#고친-뒤-반영)).
