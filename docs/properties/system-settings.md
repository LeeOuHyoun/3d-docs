# 시스템 설정과 page 객체 <Badge type="info" text="원본 분석" />

언어와 상관없는 동작 설정은 `emxSystem.properties` 와 앱별 `.properties` 에 있고, 직접 정하는 값은 `emxFrameworkCustom.properties` 에 둡니다. 파일 대신 DB 에 두는 설정은 **page 객체** 를 씁니다.

샘플: [01_command_menu.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/01_command_menu.mql) (Registered Suite 설정)

## 파일

| 파일 | 내용 |
| --- | --- |
| `emxSystem.properties` | Framework 전체 설정. 아이콘, 팝업 크기, 앱(suite) 등록, 캐시, 검색 |
| `emx앱.properties` (`emxComponents`, `emxEngineeringCentral` ...) | 앱별 설정. `eServiceSuite앱.ApplicationPropertyFile` 로 등록 |
| `emxFrameworkCustom.properties` | 직접 정하는 설정. OOTB 에는 없는 파일이라 새로 만듦 |

`emxFramework.properties` 라는 파일은 없습니다. Framework 설정은 `emxSystem.properties` 에 모여 있습니다.

### emxSystem.properties 의 주요 키 묶음

| 접두어 | 내용 |
| --- | --- |
| `emxFramework.smallIcon.*` | type 의 작은 아이콘 |
| `emxFramework.largeIcon.*` | type 의 큰 아이콘 |
| `emxFramework.HelpAbout.*` | 제품 정보 창에 보이는 앱 이름 |
| `emxFramework.FullTextSearch.*` | 검색 화면 설정 (한 번에 찾을 개수 등) |
| `eServiceSuite*.StringResourceFileId` | 앱마다 쓰는 문자열 파일의 이름 |

### 자주 보는 키

| 키 | OOTB 값 | 쓰임 |
| --- | --- | --- |
| `emxFramework.smallIcon.type_Part` | `iconSmallPart.png` | `Part` 타입의 작은 아이콘. 키 끝에 타입의 심볼릭 이름을 적음 |
| `emxFramework.smallIcon.defaultType` | `iconSmallDefault.gif` | 아이콘을 따로 정하지 않은 타입에 쓰는 작은 아이콘 |
| `emxFramework.PopupSize` / `.Large` | `Small,Medium,...` / `965x700` | 팝업 크기의 이름 목록 / 그 이름의 크기(너비x높이) |
| `emxFramework.FullName.Format` | `<First Name> <Last Name>` | 사람 이름 표시 형식 |
| `emxFramework.Routes.EnableMails` | `false` | 3DSpace 가 결재선(`Route`)과 결재 작업의 메일을 보낼지 |
| `emxFramework.Lifecycle.MassPromoteDemote.Enable` | `true` | 목록에서 고른 여러 객체를 한꺼번에 승급, 강등하는 기능을 켤지 |
| `emxNavigator.UICache.ComponentAge` | `3600` | UI 정의 캐시의 수명(초). 트리거 설정 캐시도 이 값을 씀 |
| `emxFramework.RestoreRPE` | `FALSE` | 트리거가 끝난 뒤 RPE(실행 중인 프로그램끼리 값을 주고받는 메모리)를 실행 전 값으로 되돌릴지. [트리거](/trigger/jpo-args#트리거끼리-값-전달하기) |
| `emxFramework.CustomProperties.Filename` | `emxFrameworkCustom.properties` | Custom 파일 이름 |
| `emxFramework.PromoteTrigger.Validation.To.Rels.policy_정책.state_상태` | 관계의 심볼릭 이름 목록 | 트리거 검증 화면이 함께 검사할 연결 객체. `To.Rels` 는 이 객체가 from 쪽인 관계이고, 반대 방향은 `From.Rels` |

## emxFrameworkCustom.properties

Custom 파일의 이름은 `emxSystem.properties` 의 아래 키에 정해져 있습니다. 이 파일은 제품에 들어 있지 않으므로 `emxSystem.properties` 와 같은 폴더에 직접 만듭니다.

```text
emxFramework.CustomProperties.Filename=emxFrameworkCustom.properties
```

`emxSystem.properties` 에 있는 키와 **같은 키** 를 Custom 파일에 적으면 Custom 값이 쓰입니다. 서버는 `emxSystem` → Custom → `emxLogin` → 앱 설정 파일 순으로 읽어 한 묶음으로 합치고, 같은 키가 또 나오면 나중에 읽은 값으로 바꿉니다.

Custom 파일에 적어도 바뀌지 않는 키가 두 가지 있습니다. 이런 키는 원래 파일에서 직접 고치고, 업그레이드할 때 다시 적용합니다.

- 앱 설정 파일(`emxComponents.properties` 등)에 있는 키. Custom 보다 나중에 읽습니다.
- OOTB 코드가 `emxSystem` 파일을 정해서 읽는 키([코드에서 읽기](#코드에서-읽기)). 위 표의 트리거 검증 키가 그렇습니다.

`emxFramework.PopupSize`, `eServiceSuites.DisplayedSuites`, `emxFramework.ApplicationList` 처럼 값이 목록인 키는 OOTB 항목까지 모두 다시 적습니다. 추가할 항목만 적으면 OOTB 항목이 빠집니다.

```text
emxFramework.PopupSize = Small,Medium,Large,SmallTall,MediumTall,1250x720
emxFramework.PopupSize.1250x720 = 1250x720

myApp.Interface.Url.Prod = https://interface.example.com
myApp.Interface.Url.Dev  = https://interface-dev.example.com
```

| 규칙 | 이유 |
| --- | --- |
| 새 키는 내 앱 접두어(`myApp.`)로 시작함 | OOTB 키와 겹치지 않음 |
| OOTB 목록을 바꿀 때는 **전체** 를 적음 | 같은 키의 값은 통째로 바뀜. 원래 값을 복사하고 뒤에 추가할 항목을 적음 |
| 업그레이드한 뒤 OOTB 목록과 비교함 | OOTB 목록에 새 값이 생겨도 Custom 에 적은 예전 목록이 쓰임 |
| 운영 서버와 개발 서버의 값은 키를 나누어 적음 | 두 서버에 같은 파일을 배포할 수 있음 |
| 추가한 키의 시작과 끝을 주석으로 표시함 (`# 기능 [B]` ... `# 기능 [E]`) | 어느 기능에 쓰는 키인지 알 수 있음 |

::: warning emxSystem.properties 를 직접 고치지 않습니다
제품 파일이라 업그레이드하면 고친 내용이 사라집니다. 새 type 의 아이콘, OOTB 앱의 표 검증 스크립트 목록(`eServiceSuite앱.UIFreezePane.ValidationFile`), 앱의 첫 화면(`emxFramework.라이선스.HomePage`)도 모두 Custom 파일에 적어 바꿉니다. 위에 적은 두 가지 키만 예외입니다.
:::

## 앱 등록 키

앱(suite)을 직접 만들면 문자열 파일, 설정 파일, 폴더를 아래 키로 등록합니다. 키는 모두 Custom 파일에 둡니다.

```text
eServiceSuites.DisplayedSuites = eServiceSuiteCPGGSM, \
                                 ...기존 목록..., \
                                 eServiceSuiteMyApp
emxFramework.ApplicationList = Common, \
                               ...기존 목록..., \
                               MyApp

eServiceSuiteMyApp.Directory = myApp
eServiceSuiteMyApp.ApplicationPropertyFile = myApp.properties
eServiceSuiteMyApp.StringResourceFileId = myAppStringResource
eServiceSuiteMyApp.PropertyFileAlias = myAppProperties
eServiceSuiteMyApp.UIForm.ValidationFile = myAppFormValidation.js
eServiceSuiteMyApp.UIFreezePane.ValidationFile = myAppTableValidation.jsp
```

| 키 | 뜻 |
| --- | --- |
| `eServiceSuites.DisplayedSuites` | 앱 목록. 서버는 여기에 적힌 앱의 폴더와 설정 파일을 읽음 |
| `emxFramework.ApplicationList` | 타입과 Java class 를 잇는 매핑 파일(`emx앱MappingFile.properties`)을 찾을 앱 목록. 이런 파일을 만들지 않은 앱은 추가하지 않아도 됨. 있던 이름은 지우지 않음 |
| `.Directory` | `3dspace` 아래 앱 폴더. command 의 `href` 에 적은 `${SUITE_DIR}` 가 이 폴더로 바뀜 |
| `.ApplicationPropertyFile` | 앱 설정 파일의 이름 (예: `emxComponents.properties`) |
| `.StringResourceFileId` | 앱 문자열 파일의 이름. `Registered Suite` 와 별칭 조회가 이 값을 씀 |
| `.PropertyFileAlias` | 읽어 둔 앱 설정 파일을 JSP 의 application 영역에 담을 때 쓰는 이름 |
| `.UIForm.ValidationFile`, `.UIFreezePane.ValidationFile` | form / 표 편집 화면에서 함께 불러올 검증 스크립트 |
| `emx앱.UIForm.Create.ValidationFile` | create 화면(`emxCreate.jsp`)에서 불러올 검증 스크립트. 다른 키와 달리 앞이 `eServiceSuite앱` 이 아니라 `emx앱` 임 (OOTB 예: `emxEngineeringCentral.UIForm.Create.ValidationFile`) |
| `.LicensedProducts` | 앱에 속한 라이선스의 제품 코드 (예: `ENOBUPS_AP`). 화면 주소에 `appName=제품코드` 가 있는데 그 코드가 객체가 속한 앱의 이 목록에 없으면 객체 화면이 열리지 않음 |

라이선스별 첫 화면은 `emxFramework.<라이선스>.HomePage = command 이름` 으로 정합니다 (예: `emxFramework.ENOBUPS_AP.HomePage = AEFPowerViewHome`). 서버는 화면 주소의 `appName` 에 적힌 제품 코드로 이 키를 찾고, 그런 키가 없으면 `ENOBUPS_AP` 의 첫 화면을 엽니다.

::: warning Custom 에만 등록한 앱의 설정 파일은 합쳐지지 않습니다
서버는 `emxSystem.properties` 의 `eServiceSuites.DisplayedSuites` 에 적힌 앱의 설정 파일만 설정 묶음에 합칩니다. Custom 파일에서 목록에 추가한 앱은 여기에 들어가지 않습니다. 그래서 `myApp.properties` 에만 있는 키를 `getProperty(context, 키)` 로 읽으면 키가 없다는 예외가 납니다. 내 앱의 설정 값은 둘 중 한 방법으로 읽습니다.

- 값을 `emxFrameworkCustom.properties` 에 적고 `getProperty(context, 키)` 로 읽습니다.
- 값을 `myApp.properties` 에 적고 파일을 정해 `getProperty(context, "myApp", context.getLocale(), 키)` 로 읽습니다.

문자열 파일(`.StringResourceFileId`)과 폴더(`.Directory`)는 Custom 파일에만 등록해도 됩니다.
:::

OOTB 앱의 화면에 검증 스크립트를 추가할 때는 그 앱의 `.UIForm.ValidationFile` 이나 `.UIFreezePane.ValidationFile` 을 Custom 파일에 다시 적습니다. 원래 값을 모두 적고 쉼표 뒤에 내 파일을 추가합니다. 원래 파일을 빼면 그 앱의 검증이 동작하지 않습니다.

```text
eServiceSuiteProgramCentral.UIForm.ValidationFile = emxProgramCentralUIFormValidation.jsp,emxProgramCentralUIFormValidation.js,myAppProgramCentralValidation.js
```

## 코드에서 읽기

```java
String size = EnoviaResourceBundle.getProperty(context, "emxFramework.PopupSize.Large");
String dir  = EnoviaResourceBundle.getProperty(context, "eServiceSuite" + suite + ".Directory");
String age  = MessageUtil.getMessage(context, "emxNavigator.UICache.ComponentAge", null, null, null, "emxSystem");
String rels = EnoviaResourceBundle.getProperty(context, "emxSystem", context.getLocale(), key);
```

| 형태 | 쓰임 |
| --- | --- |
| `getProperty(context, 키)` | 기본 형태. 합친 설정 묶음에서 찾으므로 Custom 파일의 값이 반영됨 |
| `getProperty(context, "emxSystem", Locale, 키)` | 파일을 정해서 찾음. Custom 파일에 적은 같은 키는 반영되지 않음 |
| `FrameworkProperties.getProperty(context, 키)` <Badge type="warning" text="폐기" /> | 예전 방식. `EnoviaResourceBundle.getProperty(context, 키)` 와 결과가 같음. 새 코드는 `EnoviaResourceBundle` 을 씀 |
| `MessageUtil.getMessage(context, 키, null, null, null, "emxSystem")` | 파일을 정해서 찾는 다른 방법. OOTB 의 트리거 JPO 에서 볼 수 있음 |

- 키가 없으면 `getProperty(context, 키)` 는 `FrameworkException` 을 던집니다. 없을 수 있는 키는 이 예외를 처리해 기본값을 씁니다. 파일을 정하는 형태는 예외 없이 키 문자열을 그대로 반환합니다. [키가 없을 때](/properties/string-resource#코드에서-읽기)
- `getProperty(context, 키)` 는 값의 앞뒤 공백을 지워 반환합니다. 파일을 정하는 형태는 지우지 않으므로 필요하면 `trim()` 합니다.

## page 객체

설정을 파일이 아니라 DB 의 관리 객체 `page` 에 둘 수도 있습니다. 서버 파일을 배포하지 않아도 되고, MQL 로 바로 바꿀 수 있습니다.

```text
add page MyAppLeadTime
    content '{
  "TYPE_A": { "min": 5, "max": 7 },
  "TYPE_B": { "min": 3, "max": 5 }
}';
```

```java
String json = MqlUtil.mqlCommand(context, "print page $1 select content dump", "MyAppLeadTime");
```

| page (OOTB) | 내용 | 읽는 곳 |
| --- | --- | --- |
| `ECMConfig` | 변경 관리에 넣을 수 있는 타입, 정책마다 동결과 릴리스로 볼 상태 (XML) | [변경 관리](/data-model/change#설정) |
| `WhereUsedDefinition` | 사용처(Where Used) 화면에 보일 항목. 타입마다 따라갈 관계를 적음 (XML) | `WhereUsedBase` |
| `BOMUOMTypeMapping` | 단위 종류마다 고를 수 있는 단위 (XML) | `emxECPartBase` |
| `DomainAccess` | 객체를 공유할 때 고르는 권한 이름(`Read`, `Full` 등)이 어떤 권한을 묶은 것인지 정책마다 적음 (XML) | [`DomainAccess`](/jpo/api/util/access) 클래스 |
| `ConditionalQuestionnaireExpression` | CO(변경 지시)가 조건에 맞을 때 결재선 템플릿에 추가할 결재자 (XML) | `ENOConditionalQuestionnaireBase` |

| 비교 항목 | properties | page |
| --- | --- | --- |
| 저장 위치 | 서버 파일 | DB |
| 반영 | 서버 재시작 | 코드가 `print page` 로 매번 읽으면 바로. 이름이 `.properties` 로 끝나는 page 는 Reload Cache |
| 언어별 값 | 파일로 나눔 | 없음 |
| 형태 | 키 = 값 | 자유 (JSON, XML) |

::: tip OOTB page 를 고칠 때
먼저 복사본을 만듭니다.

```text
copy page ECMConfig ECMConfig_BACKUP;
mod page ECMConfig content '...';
```

`content` 는 통째로 바뀌므로 원래 내용을 `print page ECMConfig select content dump;` 로 받아 고친 뒤 넣습니다. 내용이 길면 파일로 저장하고 `mod page ECMConfig file 'C:/work/ECMConfig.xml';` 처럼 파일 경로를 적습니다.
:::
