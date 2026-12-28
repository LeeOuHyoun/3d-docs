# 메일, 알림 <Badge type="info" text="원본 분석" />

JPO 에서 사용자에게 3DSpace 내부 알림 (IconMail) 과 메일을 보내는 방법입니다. 받는 사람, 제목, 본문, 객체 링크를 전달하는 법과 보내는 사람을 정하는 법을 다룹니다. 구독한 사람에게 알리는 것은 [구독과 알림](/jpo/subscription) 에 있습니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다. 화면에 안내 메시지 창을 띄우는 `notice` 는 메일이 아니라 [MQL 실행, 환경 변수](/jpo/api/util/mql) 에 있습니다.

샘플: [XX_UtilMail_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilMail_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 제목, 본문을 그대로 전달해 알림 보내기 | [`MailUtil.sendMessage(context, toList, ccList, bccList, subject, message, objectIdList)`](#알림-보내기) |
| 받는 사람마다 그 사람의 언어로 보내기 | [`MailUtil.sendNotification(context, toList, ..., objectIdList, companyName, bundle)`](#받는-사람-언어로-알림-보내기) |
| 보내는 사람 정하기 | [`MailUtil.setAgentName(context, name)`](#보내는-사람-정하기) |
| 본문에 넣을 객체 링크 주소 만들기 | [`MailUtil.getObjectLinkURI(context, MailUtil.getBaseURL(context), objectId)`](#객체-링크-주소-만들기) |
| 알림이 3DSpace 내부 알림으로 가는지 메일로 가는지 확인하기 | [알림이 가는 곳](#알림이-가는-곳) |

## 알림이 가는 곳

`MailUtil.sendMessage` 와 `sendNotification` 은 모두 OOTB JPO `emxMailUtil` 의 `sendMail` 로 보냅니다. 서버가 클라우드인지 ([`UINavigatorUtil.isCloud`](/jpo/api/util/etc)) 와 `emailAlso` 값에 따라 보내는 것이 다릅니다.

| 서버 | `emailAlso` | 하는 일 |
| --- | --- | --- |
| 직접 설치한 서버 (온프레미스) | `true` (기본) | 3DSpace 내부 알림 (`IconMail`) 과 메일을 함께 보냄. `IconMail.send(context, subject, true)` |
| 직접 설치한 서버 (온프레미스) | `false` | 알림만 보냄. `IconMail.send(context, subject, false)` |
| 클라우드 | `true` | 알림 없이 메일만 보냄. `MxMessage.sendJavaMail(context, false)` |
| 클라우드 | `false` | 아무것도 보내지 않고 끝남. 예외도 나지 않음 |

- 메일 주소는 받는 사람의 person 에 등록된 `email` 값입니다. 메일 서버는 3DSpace 서버의 설정 `MX_SMTP_HOST` 로 정합니다 ([print system](/schema/api/server#print-system)).
- 사람마다 메일과 알림을 받지 않게 설정할 수 있습니다 (`disable email`, `disable iconmail`. [modify person](/schema/api/person#modify-person)). 보냈는데 오지 않으면 메일 주소와 이 설정부터 확인합니다.
- OOTB 를 쓰지 않고 SMTP 로 직접 보내는 구성의 예는 [메일](/server-java/mail) 에 있습니다.

## 알림 보내기

제목과 본문을 코드에서 만들어 그대로 보냅니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MailUtil.sendMessage(context, toList, ccList, bccList, subject, message, objectIdList)` | `toList`: 받는 사람 이름 (로그인 아이디) 의 `StringList`. `ccList`, `bccList`: 참조, 숨은 참조. 없으면 `null`. `subject`: 제목. `message`: 본문 (문자열 그대로). `objectIdList`: 알림에 붙일 객체 id 의 `StringList`. 없으면 `null` | 없음 (`void`) |
| `MailUtil.sendMessage(context, toList, ccList, bccList, subject, message, objectIdList, emailAlso)` | `emailAlso`: `false` 면 메일 없이 알림만 ([알림이 가는 곳](#알림이-가는-곳)). 앞 형태는 `true` | 없음 |

`objectIdList` 를 전달하면 객체를 알림에 붙이고, 본문 끝에 객체마다 링크를 한 줄씩 붙입니다. 링크 앞부분은 [getBaseURL](#객체-링크-주소-만들기) 값입니다.

| `message` 와 `objectIdList` | 실제 본문 (예시) |
| --- | --- |
| `"Please review."`, `[1234.5678.9012.3456]` | `Please review.` 다음 빈 줄, 그다음 `https://plm.example.com/3dspace/common/emxNavigator.jsp?objectId=1234.5678.9012.3456` |
| 위와 같고 `getBaseURL` 이 `""` | `Please review.` (링크 없음) |

주소는 예시입니다.

```java
StringList toList = FrameworkUtil.split("user01,user02", ",");
MailUtil.setAgentName(context, context.getUser());
MailUtil.sendMessage(context, toList, null, null, "Review request: P-0001", "Please review.", new StringList(objectId));
```

- 제목이 `null` 이나 `""` 이면 아무것도 보내지 않고 끝납니다. 예외도 나지 않습니다.
- 제목이 UTF-8 로 255 byte 를 넘으면 250 byte 로 자르고 `...` 를 붙입니다.
- 보내는 동안 슈퍼유저 (User Agent) 로 바꿔서 실행합니다. 그래서 [보내는 사람](#보내는-사람-정하기) 을 정하지 않으면 User Agent 가 보낸 것으로 보입니다. 로그인 사용자가 보낸 것으로 보이게 하려면 바로 앞에 `MailUtil.setAgentName(context, context.getUser())` 를 호출합니다. OOTB 도 이렇게 합니다.
- `toList` 가운데 메일 주소가 없고 알림도 꺼 둔 사람 (`iconmailenabled` 가 `FALSE`) 은 받는 사람에서 뺍니다. `ccList`, `bccList` 는 거르지 않습니다.
- `objectIdList` 에 없는 객체의 id 가 있으면 예외가 나고 보내지 않습니다.
- 테넌트 (클라우드에서 회사를 나누는 단위. 직접 설치한 서버는 하나) 값이 있는 서버에서는 링크 끝에 `&tenant=...` 가 두 번 붙습니다.
- 실패하면 원래 예외를 담은 `FrameworkException` 이 납니다. [보내는 사람](#보내는-사람-정하기) 을 정해 두었으면 보내는 동안 context 의 사용자가 그 사람으로 바뀌는데, 보내다 실패하면 원래 사용자로 돌아오지 않고 슈퍼유저로 남을 수 있습니다. 예외를 처리하고 계속 진행할 때는 `context.getUser()` 를 보내기 전과 비교하고, 다르면 `ContextUtil.popContext(context)` 로 되돌립니다.
- 받는 사람마다 MQL 을 실행하고 객체도 하나씩 엽니다. 여러 사람에게 같은 내용을 보낼 때는 반복문에서 한 명씩 보내지 않고 `toList` 에 모아 한 번만 호출합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `emxNotificationUtil_mxJPO.sendJavaMail(context, toList, ccList, bccList, subject, text, html, fromAgent, replyTo)` | JPO 클래스라서 다른 JPO 안에서만 호출할 수 있음. 안에서 난 예외를 콘솔에 출력만 하고 끝나서 실패를 알 수 없음. HTML 본문이 꼭 필요할 때만 씀 |
| `emxNotificationUtil_mxJPO.objectNotification(context, objectId, notificationName, payload)` | 관리자가 만든 `Notification` 객체 (받는 사람, 제목, 본문을 속성으로 둠) 가 있어야 함. 받는 사람과 내용을 코드에서 정하지 않음 |
| `emxMailUtil_mxJPO.sendMail(context, args)` | 폐기된 메서드 (`@deprecated`). 대신 `sendNotificationToUser` 를 쓰게 되어 있음 |
| `new IconMail()` + `create`, `setToList`, `send` | `MailUtil` 이 안에서 하는 일. 받는 사람 거르기, 링크 붙이기, 보내는 사람 바꾸기를 직접 해야 함 |
| `new MxMessage()` + `sendJavaMail(context, false)` | 알림 없이 메일만 보냄. OOTB 는 클라우드에서 씀 |
| MQL `send mail` | OOTB 에서 쓰지 않음. `MailUtil` 이 하는 받는 사람 거르기, 링크 붙이기, 보내는 사람 바꾸기를 직접 해야 함 |
| `MessageUtil` | 보내는 메서드가 없음. 보낼 문장을 만드는 메서드 (`getMessage`, `getString`) 만 있음 |

## 받는 사람 언어로 알림 보내기

제목과 본문을 문자열 리소스의 키로 전달합니다. 받는 사람마다 언어 설정을 읽어, 그 언어의 리소스에 있는 문장으로 보냅니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MailUtil.sendNotification(context, toList, ccList, bccList, subjectKey, subjectKeys, subjectValues, messageKey, messageKeys, messageValues, objectIdList, companyName, bundle)` | `subjectKey`, `messageKey`: 리소스 키. 없는 키면 키 문자열을 그대로 씀. `subjectKeys` / `subjectValues`: 문구 안 `<키>` 를 바꿀 이름과 값 (같은 길이의 `String[]`. 바꿀 것이 없으면 `null`). `messageKeys` / `messageValues`: 본문용. `companyName`: 문구를 찾을 때 쓰지 않으므로 `null` 을 전달함. `bundle`: 리소스 파일 이름 (`emxMyAppStringResource`). 나머지는 [sendMessage](#알림-보내기) 와 같음 | 없음 (`void`) |
| `MailUtil.sendNotification(context, toList, ..., objectIdList, companyName)` | `bundle` 없이 `emxFrameworkStringResource` 에서 찾음 | 없음 |

문구 안의 `<키>` 는 아래처럼 값으로 바뀝니다.

| 리소스 문구 / 키 / 값 | 결과 |
| --- | --- |
| `Route <Name> can not be started` / `Name` / `R-0001` | `Route R-0001 can not be started` |
| `<type> <name> was released` / `type`, `name` / `My Part`, `P-0001` | `My Part P-0001 was released` |
| `<Name> / <Name>` / `Name` / `P-0001` | `P-0001 / <Name>`. 키마다 처음 한 곳만 바꿈 |
| `<NAME> was released` / `name` / `P-0001` | `<NAME> was released`. 대소문자를 가림 |
| `<name>` / `name` / `null` | `NullPointerException` |

```text
emxMyApp.Mail.ReviewSubject=Review request: <name>
emxMyApp.Mail.ReviewBody=Please review <name> by <date>.
```

```java
String name = part.getInfo(context, DomainConstants.SELECT_NAME);
MailUtil.sendNotification(context, new StringList("user01"), null, null,
        "emxMyApp.Mail.ReviewSubject", new String[] {"name"}, new String[] {name},
        "emxMyApp.Mail.ReviewBody", new String[] {"name", "date"}, new String[] {name, "2026-12-01"},
        new StringList(objectId), null, "emxMyAppStringResource");
```

본문은 언어마다 아래 순서로 만듭니다.

1. `objectIdList` 가 있으면 `emxFramework.IconMail.ObjectDetails.CheckBusinessObjects` 문구 (`Please check following Business Object(s):`) 와 객체마다 `"타입 표시 이름" "이름" "리비전"` 한 줄
2. `messageKey` 문구 (`<키>` 를 바꾼 것)
3. 객체마다 링크 한 줄 (`getBaseURL` 값 + `?objectId=` + id, 테넌트가 있으면 `&tenant=`)

- 받는 사람의 언어는 그 사람이 환경 설정에서 고른 알림 언어 (`IconMailLanguagePreference`) 이고, 고르지 않았으면 설정 `emxFramework.Preferences.Language.Default` 의 언어입니다. OOTB 값이 `en` 이므로, 화면을 한국어로 쓰는 사람에게도 알림은 영어로 갑니다. 한국어로 보내려면 이 설정을 `ko` 로 바꿉니다. 언어가 같은 사람끼리 묶어 한 번씩 보냅니다.
- `sendMessage` 와 달리 슈퍼유저 (User Agent) 로 바꾸지 않습니다. 호출한 사용자의 권한으로 객체 정보를 읽고 보냅니다. 보내는 사람은 [보내는 사람 정하기](#보내는-사람-정하기) 를 따릅니다.
- 받는 사람 거르기와 제목 255 byte 자르기는 [sendMessage](#알림-보내기) 와 같습니다. 제목이 비어 있는지는 확인하지 않으므로, 비어 있어도 보냅니다.
- `objectIdList` 에 결재 작업 (`Inbox Task`) 이 있으면 그 작업부터는 객체 링크를 붙이지 않습니다. 대신 그 작업의 지시 사항과 기한, 작업과 결재선의 링크를 붙입니다.
- `emailAlso` 를 고르려면 `bundle` 대신 마지막에 `boolean` 을 넣는 형태를 씁니다. 그때 리소스 파일은 `emxFrameworkStringResource` 입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `MailUtil.sendNotification(context, toList, ..., objectIdList, companyName, emailAlso)` | `bundle` 을 받지 않음. 메일을 빼야 할 때만 |
| `emxMailUtil_mxJPO.sendNotification(context, ...)` (static) | `MailUtil.sendNotification` 이 안에서 호출하는 JPO 메서드. JPO 클래스라서 다른 JPO 안에서만 호출할 수 있음 |
| `emxMailUtil_mxJPO.sendNotificationToUser(context, args)` | 쉼표로 이은 받는 사람, 키와 값 개수를 `String[]` 에 차례로 담아 전달하는 형태. 안에서 `sendNotification` 을 호출 |
| `MessageUtil.getMessage(...)` 로 만든 문장 + [sendMessage](#알림-보내기) | 받는 사람의 언어를 따르지 않음. 한 언어로 보내도 될 때는 이쪽이 단순함 |

## 보내는 사람 정하기

알림을 보낸 사람으로 표시할 사용자를 정합니다. `sendMessage` 는 슈퍼유저 (User Agent) 로 보내므로, 로그인 사용자의 이름으로 보이게 하려면 먼저 호출합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MailUtil.setAgentName(context, name)` | `name`: 보내는 사람의 로그인 아이디. `null` 이나 `""` 면 정해 둔 값을 지움 | 없음 |
| `MailUtil.getAgentName(context)` | 없음 | `String`. 정해 둔 값, 없으면 설정 `emxFramework.NotificationAgent` 값 |

```java
MailUtil.setAgentName(context, context.getUser());
String agent = MailUtil.getAgentName(context);
```

- 값은 `context` 에 저장됩니다. 지우지 않으면 같은 context 로 보내는 다음 알림에도 쓰입니다.
- 보낼 때 이 값이 있고 지금 사용자와 다르면 그 사용자로 바꿔 (`pushContext`) 보내고 되돌립니다.
- 설정 `emxFramework.NotificationAgent` (`emxSystem.properties`) 의 OOTB 값은 비어 있습니다. 그래서 정하지 않으면 지금 context 의 사용자 (`sendMessage` 는 User Agent) 가 보낸 것으로 보입니다.
- 클라우드에서는 설정 `emxFramework.NotificationAgent` 에 값이 있으면 `setAgentName` 으로 정한 값보다 그 값을 먼저 씁니다.

## 객체 링크 주소 만들기

본문에 넣을 객체 화면 주소를 만듭니다. 앞부분 (base URL) 은 서버 캐시에 저장된 값을 읽습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `MailUtil.getBaseURL(context)` | 없음 | `String`. 링크 앞부분 (`…/common/emxNavigator.jsp`). 아직 없으면 `""` |
| `MailUtil.getObjectLinkURI(context, baseURL, objectId)` | `baseURL`: 링크 앞부분. `objectId`: 객체 id. 비면 `?objectId=` 를 붙이지 않음 | `String`. 서버를 호출하지 않음 |

| 호출 (예시) | 결과 |
| --- | --- |
| `getObjectLinkURI(context, "https://plm.example.com/3dspace/common/emxNavigator.jsp", "1234.5678.9012.3456")`, 테넌트 없음 | `https://plm.example.com/3dspace/common/emxNavigator.jsp?objectId=1234.5678.9012.3456` |
| 위와 같고 테넌트 `OI000000001` | `…emxNavigator.jsp?objectId=1234.5678.9012.3456&tenant=OI000000001` |
| `objectId` 가 `""`, 테넌트 `OI000000001` | `…emxNavigator.jsp?tenant=OI000000001` |
| `baseURL` 이 `""` | `?objectId=1234.5678.9012.3456`. 쓸 수 없는 주소 |

```java
String baseURL = MailUtil.getBaseURL(context);
String link = UIUtil.isNullOrEmpty(baseURL) ? "" : MailUtil.getObjectLinkURI(context, baseURL, objectId);
```

- base URL 은 서버를 시작한 뒤 사용자가 처음 화면에 들어올 때 저장됩니다 (`common/emxClientSideInfoProcessing.jsp`). 그 전에는 `""` 이므로, 서버를 다시 시작한 직후나 화면 없이 실행되는 스케줄러 JPO 에서는 비어 있을 수 있습니다.
- 설정 `emxFramework.EnableURLNotification` 이 `false` 면 base URL 이 `""` 라서 알림에 링크가 붙지 않습니다. OOTB 값은 `true` 입니다.
- 위 표의 서버 주소와 테넌트 값은 예시입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `emxNotificationUtil_mxJPO.getObjectLink(context, objectId)` | 안에서 `MailUtil.getObjectLinkURI` 를 그대로 호출함. JPO 클래스라서 다른 JPO 안에서만 호출할 수 있음 |
| `emxNotificationUtil_mxJPO.getObjectLinkHTML(context, text, objectId)` | 위 링크를 `<a href='…'>text</a>` 로 감쌈. `text` 를 HTML 이스케이프하지 않음 |
| 주소를 `"…?objectId=" + id` 로 직접 이어 붙이기 | 테넌트 값을 빠뜨림 |

## 샘플 JPO

[XX_UtilMail_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilMail_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `sendReviewRequest` | `objectId`, `toUsers` (쉼표로 이은 사용자 이름), `message` | 없음 | 보내는 사람을 로그인 사용자로 정하고 [sendMessage](#알림-보내기). **알림을 보냄** |
| `sendReviewRequestByKey` | `objectId`, `toUsers` | 없음 | 리소스 키와 `<name>` 값으로 [sendNotification](#받는-사람-언어로-알림-보내기). **알림을 보냄** |
| `getObjectLink` | `objectId` | `String` (링크. base URL 이 없으면 `""`) | [getBaseURL, getObjectLinkURI](#객체-링크-주소-만들기) |
| `getMailSettings` | 없음 | `Map` (`baseURL`, `agentName`) | 지금 서버의 base URL 과 보내는 사람 ([보내는 사람 정하기](#보내는-사람-정하기)) |

::: details XX_UtilMail_mxJPO.java

<<< @/../JPOSample/util/XX_UtilMail_mxJPO.java

:::

::: warning
샘플의 타입, 리소스 키 (`emxMyApp.Mail.ReviewSubject` ...) 는 예시입니다. `sendReviewRequestByKey` 는 `emxMyAppStringResource` 에 두 키가 있어야 문구가 번역됩니다 (없으면 키 문자열이 그대로 나감). 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `MailUtil` | `setBaseURL` | 내부용 |
| `MailUtil` | `setMailConfigurations` | 내부용 |
| `MailUtil` | `setLanguages`, `getLanguages` | 내부용 |
| `MailUtil` | `setTreeMenuName`, `unsetTreeMenuName`, `getTreeMenuName` | 화면용 |
| `MailUtil` | `sendNotificationWhenObjectBlockedFromPromoting` | 앱 전용 |
| `UINavigatorUtil` | `notificationURL`, `notificationAgentName`, `notificationLanguages` | 화면용 |
:::
