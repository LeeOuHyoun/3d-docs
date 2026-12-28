# 자주 쓰는 유틸리티 <Badge type="info" text="원본 분석" />

JPO 에서 `DomainObject`, `MqlUtil` 다음으로 자주 쓰는 보조 클래스입니다. 빈 값 검사, HTML 이스케이프, 로그인 사용자 정보, 날짜 변환, 타입과 상태 이름 처리, 서버 캐시를 모았습니다.

## 한눈에 보기

| 하고 싶은 일 | 쓰는 것 |
| --- | --- |
| 값이 비었는지 확인 | `UIUtil.isNullOrEmpty(s)` / `isNotNullAndNotEmpty(s)` |
| 문자열 자르기, 붙이기, 바꾸기 | `FrameworkUtil.split`, `join`, `findAndReplace` |
| HTML 열에 값 넣기 | `XSSUtil.encodeForHTML(context, s)` 외 4 개 |
| 로그인 사용자 정보 | `PersonUtil`, `Person.getPerson(context)` |
| 날짜 속성 읽기, 쓰기, 화면 표시 | `eMatrixDateFormat` |
| 객체 없이 타입 상속 확인 | `mxType.isOfParentType(context, type, parentType)` |
| 실제 이름을 심볼릭 이름으로 | `FrameworkUtil.getAliasForAdmin` |
| 서버 전체에서 같이 쓰는 캐시 | `CacheUtil` |

## 빈 값과 문자열

```java
String objectId = (String) programMap.get("objectId");
if (UIUtil.isNullOrEmpty(objectId)) {
    return new MapList();
}
StringList ids = FrameworkUtil.split(idList, ",");
String joined = FrameworkUtil.join(ids, "|");
```

| 메서드 | 내용 |
| --- | --- |
| `UIUtil.isNullOrEmpty(s)` | `null`, 공백뿐인 문자열, `"null"` (대소문자 무시) 이면 `true` |
| `UIUtil.isNotNullAndNotEmpty(s)` | 위의 반대 |
| `FrameworkUtil.split(s, sep)` | `StringList` 로 자름 ([여러 값 받기](/jpo/mql-util#여러-값-받기)) |
| `FrameworkUtil.join(list, sep)` | `StringList` 나 `String[]` 를 구분자로 이어 붙임 |
| `FrameworkUtil.findAndReplace(s, from, to)` | 문자열 바꾸기 |

- 요청 값에는 `"null"` 문자열이 들어오는 경우가 있습니다 ([공통](/jpo/args#공통)). `UIUtil.isNullOrEmpty` 는 이것까지 빈 값으로 보므로 `"null".equals` 를 따로 확인하지 않아도 됩니다.
- `split`, `join` 은 `FrameworkUtil` 의 상위 클래스 `StringUtil` 에 있는 메서드입니다.

## HTML 이스케이프

`programHTMLOutput` 열이나 필드처럼 JPO 가 HTML 을 만들어 반환할 때, 값을 넣는 자리에 맞는 함수로 감쌉니다.

| 메서드 | 넣는 자리 |
| --- | --- |
| `XSSUtil.encodeForHTML(context, s)` | 태그 사이의 텍스트 |
| `XSSUtil.encodeForHTMLAttribute(context, s)` | `title="..."`, `value="..."` 같은 속성 값 |
| `XSSUtil.encodeForURL(context, s)` | URL 의 인자 값 (`?objectId=...`) |
| `XSSUtil.encodeForJavaScript(context, s)` | `onclick` 이나 `<script>` 안의 문자열 |
| `XSSUtil.encodeForXML(context, s)` | XML 로 반환하는 값 |

```java
String name = (String) row.get(DomainConstants.SELECT_NAME);
String title = (String) row.get(selectTitle);
result.add("<span title=\"" + XSSUtil.encodeForHTMLAttribute(context, title) + "\">"
        + XSSUtil.encodeForHTML(context, name) + "</span>");
```

- 내보내기와 인쇄 중에는 HTML 을 만들지 않고 텍스트만 반환합니다 ([표 열 function](/jpo/args#표-열-function)).
- 직접 만든 JSP 에서 예외 메시지를 `alert` 로 보여 줄 때도 `encodeForJavaScript` 를 씁니다 ([예외](/jpo/i18n-exception#예외)).

## 현재 사용자

```java
String personId = PersonUtil.getPersonObjectID(context);
String fullName = PersonUtil.getFullName(context);
boolean isLeader = PersonUtil.hasAssignment(context, PropertyUtil.getSchemaProperty(context, "role_MyTeamLeader"));
```

| 메서드 | 반환값 | 내용 |
| --- | --- | --- |
| `PersonUtil.getPersonObjectID(context)` | `String` | 로그인 사용자의 Person 객체 id. `(context, 로그인아이디)` 형태도 있음 |
| `PersonUtil.getFullName(context)` | `String` | 화면에 보이는 이름. `(context, 로그인아이디)` 형태도 있음 |
| `PersonUtil.hasAssignment(context, 역할)` | `boolean` | 그 역할이나 그 하위 역할을 가졌는지 |
| `PersonUtil.getAssignments(context)` | `Vector` | 가진 역할, 그룹, `ctx::` 로 시작하는 보안 컨텍스트 역할, 사용자 자신의 로그인 아이디. 캐시에 저장된 `Vector` 를 그대로 반환하므로, 값을 더하거나 빼려면 복사해서 씀 |
| `PersonUtil.getActiveSecurityContext(context)` | `String` | 지금 보안 컨텍스트. `context.getRole()` 에서 앞의 `ctx::` 를 뗀 값 |
| `PersonUtil.getActiveOrganization(context)`, `getActiveProject(context)` | `String` | 지금 보안 컨텍스트의 조직, 협업 공간 |
| `PersonUtil.getDefaultOrganization(context, 로그인아이디)` | `String` | 기본 조직 |
| `PersonUtil.getEmail(context)` | `String` | 메일 주소 |
| `Person.getPerson(context)` | `Person` | 로그인 사용자의 Person 객체. `DomainObject` 의 하위 클래스라 `getInfo` 등을 바로 씀 |

::: warning pushContext 안에서는 슈퍼유저(User Agent) 기준입니다
`getPersonObjectID(context)`, `getFullName(context)`, `getAssignments(context)` 는 `context.getUser()` 로 사용자를 정합니다. `pushContext` 안에서 호출하면 슈퍼유저인 User Agent 의 값이 나옵니다. 실제 사용자 정보는 push 전에 구해 둡니다 ([pushContext](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext)).
:::

## 날짜

JPO 에서 읽고 쓰는 날짜 속성 값은 `Date` 가 아니라 서버 설정 형식의 **문자열** 입니다. 형식은 `emxSystem.properties` 에서 읽습니다.

| 설정 | 값 | 읽는 메서드 |
| --- | --- | --- |
| `eServiceSuites.eMatrixDateFormat` | `MM/dd/yyyy hh:mm:ss a` | `eMatrixDateFormat.getEMatrixDateFormat()` |
| `eServiceSuites.eMatrixInputDateFormat` | `MM/dd/yyyy hh:mm:ss a` | `eMatrixDateFormat.getInputDateFormat()` |
| `emxFramework.DateTime.DisplayFormat` | `MEDIUM` | `eMatrixDateFormat.getEMatrixDisplayDateFormat()`. `DateFormat.MEDIUM` 같은 `int` |

### DB 값 읽고 쓰기

```java
SimpleDateFormat mxFormat = new SimpleDateFormat(eMatrixDateFormat.getEMatrixDateFormat(), Locale.US);
Date due = mxFormat.parse(obj.getAttributeValue(context, attrDueDate));
obj.setAttributeValue(context, attrDueDate, mxFormat.format(new Date()));
```

`eMatrixDateFormat.getJavaDate(value)` 도 같은 형식의 문자열을 `Date` 로 바꿉니다.

::: warning SimpleDateFormat 은 Locale.US 로 만듭니다
형식 끝의 `a` 는 `AM` / `PM` 입니다. `new SimpleDateFormat(형식)` 처럼 Locale 을 주지 않으면 서버 기본 Locale 을 써서, 한국어 Locale 서버에서는 `오후` 로 만들어지고 `PM` 이 든 DB 값은 읽지 못합니다. OOTB 도 대부분 `Locale.US` 를 줍니다.
:::

### 화면 표시와 입력 변환

화면에는 사용자의 시간대와 언어에 맞춘 날짜를 보여 줍니다. 시간대는 요청의 `timeZone` (UTC 와의 차이를 시간 단위로 담은 문자열. 한국은 `"-9"`), Locale 은 `localeObj` 로 옵니다.

```java
double tz = Double.parseDouble((String) requestMap.get("timeZone"));
Object localeObj = requestMap.get("localeObj");
Locale locale = localeObj instanceof Locale ? (Locale) localeObj : context.getLocale();
String display = eMatrixDateFormat.getFormattedDisplayDateTime(context, dbValue, false,
        eMatrixDateFormat.getEMatrixDisplayDateFormat(), tz, locale);
String dbInput = eMatrixDateFormat.getFormattedInputDate(context, userValue, tz, locale);
```

| 메서드 | 내용 |
| --- | --- |
| `getFormattedDisplayDate(값, tz, locale)` | DB 값 → 화면 날짜. 사용자가 정한 시간대 설정을 보지 않으므로 새 코드에서는 아래 것을 씀 |
| `getFormattedDisplayDateTime(context, 값, 시간표시, 형식, tz, locale)` | DB 값 → 화면 날짜. `시간표시` 가 `true` 면 시간까지, `false` 면 날짜만. 형식은 `getEMatrixDisplayDateFormat()` |
| `getFormattedInputDate(context, 값, tz, locale)` | 화면에서 입력한 날짜 → DB 형식 |
| `getFormattedInputDateTime(context, 날짜, 시간, tz, locale)` | 날짜와 시간 입력 → DB 형식 |

- `timeZone` 은 폼과 생성 / 편집 처리에서는 `requestMap`, 표 열 function 에서는 `paramList` 에서 꺼냅니다.
- `localeObj` 는 보통 `Locale` 객체이지만 `emxCreate.jsp` 처럼 문자열을 넣는 화면도 있어 `instanceof Locale` 로 확인합니다. 없으면 `context.getLocale()` 을 씁니다.

## 타입과 상태 이름

| 메서드 | 내용 |
| --- | --- |
| `mxType.isOfParentType(context, type, parentType)` | 타입 이름만으로 상속 확인. 객체가 있으면 `obj.isKindOf(context, type)` ([DomainObject](/jpo/domain-object#정보-읽기)) |
| `FrameworkUtil.getAliasForAdmin(context, "type", 실제이름, true)` | 실제 이름 → 심볼릭 이름 (`Part` → `type_Part`). 두 번째 인자에 `"policy"` 등도 씀. 네 번째 인자가 `true` 면 캐시에서 찾고, `false` 면 DB 에서 다시 읽음 |
| `FrameworkUtil.lookupStateName(context, policy, "state_Release")` | 심볼릭 상태 이름 → 실제 상태 이름 ([Policy](/schema/policy)). 새 코드에서는 `PropertyUtil.getSchemaProperty(context, "policy", policy, "state_Release")` 를 씀 |
| `FrameworkUtil.reverseLookupStateName(context, policy, 상태)` | 위의 반대 |
| `FrameworkUtil.isSuiteRegistered(context, "appVersionProgramCentral", false, null, null)` | 그 앱 (suite) 이 설치되어 있는지. 뒤의 세 인자는 트리 메뉴를 바꿀 때 쓰는 값이라, 설치 여부만 볼 때는 `false, null, null` |
| `FrameworkUtil.getRanges(context, attr)` | 속성 범위 값 ([범위](/jpo/args#범위-range-function)) |
| `FrameworkUtil.autoName(...)` | 번호를 새로 매겨 객체를 만듦. 이름만 받는 형태도 있음 ([채번기](/trigger/generator)) |

- `mxType.isOfParentType` 은 두 이름이 같으면 바로 `true`, 다르면 `print type` MQL 로 확인합니다. 반복문 안에서 같은 타입을 여러 번 확인하면 그만큼 MQL 을 실행합니다.
- 심볼릭 이름이 무엇인지는 [심볼릭 이름](/jpo/domain-object#심볼릭-이름) 에 있습니다.

## 서버 전체 캐시 (CacheUtil)

```java
Object icons = CacheUtil.getCacheObject(context, "MyApp.TypeIcons");
if (icons == null) {
    icons = loadTypeIcons(context);
    CacheUtil.setCacheObject(context, "MyApp.TypeIcons", icons);
}
```

| 메서드 | 내용 |
| --- | --- |
| `CacheUtil.getCacheObject(context, key)` | 캐시에 있는 값을 읽음. 없으면 `null` |
| `CacheUtil.setCacheObject(context, key, value)` | 캐시에 값을 넣음 |
| `CacheUtil.removeCacheObject(context, key)` | 캐시에서 값을 지움 |

::: warning 모든 사용자가 같이 씁니다
값은 서버 (JVM) 의 static Map 에 테넌트 (클라우드에서 회사를 나누는 단위. 직접 설치한 서버는 하나) 별로 들어갑니다. 요청이나 사용자에 따라 달라지는 값 (권한, 언어별 문구) 을 넣으면 다른 사용자에게 그대로 보입니다. 서버를 여러 대로 운영하면 캐시도 서버마다 따로 있습니다. 바뀔 수 있는 값은 `removeCacheObject` 로 비울 때를 정해 둡니다.
:::

## 그 밖에

| 클래스 / 메서드 | 내용 |
| --- | --- |
| `BusinessObject.getSelectBusinessObjectData` | 여러 객체의 select 를 한 번에 ([DomainObject](/jpo/domain-object#정보-읽기)) |
| `DomainAccess.createObjectOwnership` / `deleteObjectOwnership` | 객체를 다른 조직·협업 공간, 사람과 공유하거나 다른 객체의 소유권을 물려받게 함 / 그렇게 만든 항목을 지움 ([소유권 공유, 접근 권한](/jpo/api/util/access)) |
| `MailUtil.sendNotification`, `sendMessage` | OOTB 알림. SMTP 로 직접 보내는 구성의 예는 [메일](/server-java/mail) |
| `FrameworkProperties.getProperty(context, 키)` <Badge type="warning" text="폐기" /> | 안에서 `EnoviaResourceBundle.getProperty(context, 키)` 를 그대로 호출 |
| `ComponentsUtil.i18nStringNow(키, 언어)` | context 없이 `i18nNow` 로 문자열 리소스를 읽는 예전 형태. 새 코드는 [EnoviaResourceBundle](/jpo/i18n-exception#문자열-리소스) |
