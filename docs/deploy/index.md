# 서버 반영 절차 <Badge type="info" text="원본 분석" />

고친 것의 종류에 따라 서버에 해야 하는 일이 다릅니다. MQL 로 고친 스키마는 바로 적용되지만 UI 정의는 캐시를 비워야 보이고, 커스텀 Java 와 `.properties` 파일은 서버를 다시 시작해야 합니다. 이 페이지에 종류별 방법을 모았습니다.

## 한눈에 보기

| 고친 것 | 반영 방법 | 재시작 |
| --- | --- | --- |
| 스키마 (attribute, type, policy, relationship, role) | MQL 실행. 타입이나 정책을 추가했으면 → [Reload Cache](#reload-cache) | 필요 없음 |
| UI 정의 (command, menu, table, webform, portal, channel) | MQL 실행 → [Reload Cache](#reload-cache) | 필요 없음 |
| 심볼릭 이름 등록 (`add property ... on program eServiceSchemaVariableMapping.tcl`) | MQL 실행 → [Reload Cache](#reload-cache) | 필요 없음 |
| 트리거 설정 객체, 알림 설정 객체(`Notification`) | MQL 실행 → [Reload Cache](#reload-cache) | 필요 없음 |
| JPO | `insert program` 으로 등록하고 컴파일 | 필요 없음 |
| properties 파일 (문자열, 시스템 설정) | 파일 교체 | 필요. Reload Cache 로는 반영되지 않음 |
| 이름이 `.properties` 로 끝나는 page 객체 | MQL 실행 → [Reload Cache](#reload-cache) | 필요 없음 |
| 커스텀 Java (`src/`) | class 파일을 `WEB-INF/classes` 에 교체 | 필요 |
| 커스텀 리소스 (`resources/custom/`) | `WEB-INF/classes/custom` 에 교체 | [읽는 방식에 따라 다름](#커스텀-리소스-resources-custom) |
| `web.xml` (서블릿, 필터) | 파일 교체 | 필요 |
| 검색 색인 설정 (XML) | 서버의 설정 XML 에 항목 추가 | [설정 XML](/schema/api/server#설정-xml) 참고 |

## MQL (스키마, UI 정의)

참조되는 것부터 실행합니다. type 은 attribute 를, policy 는 type 을, command 는 role 을 참조하기 때문입니다.

| 단계 | 내용 |
| --- | --- |
| 1. 개발 서버 | 실행해서 확인. 이미 있는 것은 `add` 가 아니라 `mod` 로 고침 |
| 2. 운영 서버 | 확인한 문장을 같은 순서로 실행 |
| 3. 캐시 | UI 정의, 심볼릭 이름, 트리거 설정을 바꿨거나 타입, 정책을 추가했으면 [Reload Cache](#reload-cache) |

- 스키마(type, attribute, policy)는 MQL 실행 직후부터 새 정의가 적용됩니다. 다만 타입 선택 창에 나오는 타입 목록과 타입마다 쓸 수 있는 정책 목록은 서버가 캐시에 저장하므로, 타입이나 정책을 추가했으면 Reload Cache 를 실행합니다.
- UI 정의도 서버가 캐시에 저장해 두므로 Reload Cache 전에는 이전 화면이 보입니다.

### OOTB program 을 고칠 때

program 객체에는 JPO 뿐 아니라 CSS 같은 리소스도 들어 있습니다. OOTB program (예: 화면 스타일 CSS) 을 고치기 전에 같은 이름에 `_OOTB` 를 붙여 복사해 두고, 그 다음에 `code` 를 통째로 바꿉니다. 되돌릴 때는 복사본의 코드를 다시 넣습니다.

```text
copy prog emxSomeStyle.css emxSomeStyle.css_OOTB ;
mod prog emxSomeStyle.css code '...';
```

## JPO

JPO 소스는 파일이 아니라 **DB 의 program 객체** 에 들어 있습니다 ([JPO 개요](/jpo/#classname-class-이름)). `이름_mxJPO.java` 를 고친 뒤에는 그 코드를 program 객체에 등록하고 컴파일합니다. 컴파일한 class 도 DB 에 저장되고 서버가 거기서 읽으므로, 서버를 다시 시작하지 않아도 새 코드가 실행됩니다.

MQL 두 문장으로 합니다. 절은 [insert program](/schema/api/program#insert-program), [compile program](/schema/api/program#compile-program) 에 있습니다.

```text
insert program [작업폴더]/jpo/MyPartUI_mxJPO.java;
compile program 'MyPartUI' force update;
```

- 컴파일 결과 메시지를 꼭 확인합니다. 컴파일하지 않은 JPO 는 처음 호출될 때 서버가 자동으로 컴파일하므로, 여기서 확인하지 않은 오류는 그 기능을 쓰는 사용자의 화면에서 납니다.
- 다른 JPO 가 `${CLASS:MyPartUI}` 로 참조하는 JPO 를 고쳤으면 `update` 를 붙여 의존 관계를 새로 맞춥니다.
- JPO 가 커스텀 Java (`src/`) 의 class 를 쓰면 그 class 가 먼저 서버에 있어야 컴파일됩니다. Java → JPO 순서로 반영합니다.
- 트리거에서 호출하는 JPO 는 컴파일만 하면 됩니다. 설정 객체(프로그램 이름, 메서드 이름)를 바꿨을 때만 Reload Cache 로 [트리거 캐시](/trigger/register#_4-캐시) 를 비웁니다.

## Reload Cache

서버의 캐시를 비워 UI 정의, 심볼릭 이름, 트리거 설정, 알림 설정, 사람 정보를 다시 읽게 하는 관리자 기능입니다. DB 의 page 객체에서 읽는 문자열과 설정도 다시 읽습니다. **`.properties` 파일은 다시 읽지 않습니다.** 파일을 고쳤으면 서버를 다시 시작합니다.

| 항목 | 내용 |
| --- | --- |
| JSP | `common/emxReloadCache.jsp` |
| 실행 권한 | `role_AdministrationManager`, `role_VPLMAdmin` 중 하나. 없으면 아무것도 하지 않고 끝남 (오류 없음) |
| 메뉴 | Collaboration and Approvals 앱의 Utilities > Reload Cache (한글 화면에는 '캐시 다시 로드'). 버튼을 직접 만들 때는 command 의 `href` 에 `emxReloadCache.jsp`, `Target Location` 에 `hiddenFrame` 을 적음 |
| 성공 메시지 | `emxNavigator.UIMenu.ResetCacheMessage` ("UI Configuration Cache Reset Successfully...", 한글 화면에는 "UI 사양 캐시 재설정 완료...") |
| 실패 메시지 | `emxNavigator.UIMenu.ResetRemoteCacheFailedMessage` 뒤에 실패한 서버 이름 |

JSP 가 하는 일은 아래 순서입니다.

| 순서 | 호출 | 내용 |
| --- | --- | --- |
| 1 | `PropertyUtil.clearAdminPropertyCache()` | 관리 객체의 property 캐시 (`PropertyUtil.getAdminProperty` 로 읽은 값) |
| 2 | `UICache.loadUserRoles(context, session)` | 세션에 저장된 현재 사용자의 역할 목록 다시 읽기 |
| 3 | `UICache.clearTenantCache(context)` | 이름이 `.properties` 로 끝나는 [page 객체](/properties/system-settings#page-객체) 에서 읽은 문자열과 설정의 캐시 |
| 4 | `CacheManager.resetRemoteAPPServerCache(context, pageContext)` | 지금 서버의 UI 정의, 심볼릭 이름, 트리거 설정, 사람 정보 캐시. 서버 목록이 있으면 다른 앱 서버의 캐시도 비우고, 실패한 서버 이름 목록을 반환함 |
| 5 | `CacheManager.resetRMIServerCache(context)` | 트리거 설정, 알림 설정, 사람 정보, 심볼릭 이름의 캐시를 비우는 [JPO](#캐시-하나만-비우기-jpo) 를 실행. RMI 서버 목록이 있으면 그 서버마다, 없으면 지금 서버에서 실행 |

::: warning 서버가 여러 대일 때
4, 5 번은 서버 목록이 설정되어 있을 때만 다른 서버의 캐시까지 비웁니다. 설정이 없으면 Reload Cache 는 **지금 접속한 서버 하나** 만 비웁니다. 로드 밸런서 뒤에 서버가 여러 대면 서버마다 실행하거나 서버 목록을 설정해야 합니다.

- 앱 서버 목록(4 번)은 이름이 `MCS_InstanceNumber_*` 인 page 객체의 내용에서 읽습니다. 그런 page 가 없으면 `emxReloadCacheServerInfo` JPO 의 `getAppServerList` 를 씁니다.
- RMI 서버 목록(5 번)은 같은 JPO 의 `getRMIServerList` 입니다. RMI 서버는 ENOVIA 서버를 웹앱과 다른 프로세스로 실행하는 구성에서만 씁니다. `web.xml` 의 `ematrix.server.host` 가 비어 있으면 웹앱 안에서 함께 실행되므로 이 목록은 필요 없습니다.
- OOTB `emxReloadCacheServerInfo_mxJPO` 는 두 목록을 빈 배열로 둡니다. 목록이 비면 단일 서버로 보고 지금 서버만 비웁니다.
:::

### 캐시 하나만 비우기 (JPO)

캐시 하나만 비울 때는 그 캐시를 맡은 OOTB JPO 메서드를 호출합니다. 캐시는 서버의 메모리에 있으므로 서버에서 실행되는 JPO 나 JSP 에서 호출해야 합니다.

```java
JPO.invoke(context, "emxTriggerManager", null, "resetCache", null);
JPO.invoke(context, "emxUtil", null, "clearPersonCache", null);
```

| JPO 메서드 | 하는 일 |
| --- | --- |
| `emxTriggerManager` `resetCache` | 트리거 설정 객체와 트리거 프로그램 정보의 캐시 (`TRIGGEROBJECTS`, `TRIGGERPROGRAM`) 를 비움 ([트리거 캐시](/trigger/register#_4-캐시)) |
| `emxUtil` `clearPersonCache` | 사람 정보 캐시 전체 (`PersonUtil.clearCache`) |
| `emxUtil` `clearPersonCacheProperty` | 사람 한 명의 캐시에서 값 하나. 인자는 `userName` 과 `propertyName` 을 담은 Map 을 `JPO.packArgs` 로 바꾼 것 |
| `emxPropertyUtil` `cacheSymbolicNames` | 심볼릭 이름 캐시를 비움. 다음에 읽을 때 새 값이 저장됨 (`PropertyUtil.cacheSymbolicNames`) |
| `emxNotificationUtil` `resetCache` | 알림 설정 객체(`Notification`)의 캐시를 비움 ([구독과 알림](/jpo/subscription)) |
| `emxUtil` `loadFrameworkProperty` | 비우는 메서드가 아님. 설정 값을 하나 읽어 설정 캐시를 미리 채움. 고친 properties 를 다시 읽게 하지 못함 |

- 호출한 서버의 캐시만 비웁니다. 서버가 여러 대면 서버마다 호출합니다.
- 개발자 PC 의 MQL 창은 서버와 다른 프로세스입니다. MQL 창에서 `execute program emxTriggerManager -method resetCache;` 를 실행하면 그 창의 캐시만 비워지고 서버의 캐시는 그대로입니다.
- 여러 대가 서로 Reload Cache 를 요청할 때는 `common/emxReloadRemoteAppServerCache.jsp` 가 요청을 받습니다. 요청 헤더로 무엇을 비울지 정합니다. `PersonCache` 가 있으면 그 사람의 캐시, `TriggerCache: true` 면 위 `emxTriggerManager` `resetCache`, `IconPath` 가 있으면 사용자 아이콘 파일, `AdminProperty` 가 있으면 그 관리 객체의 property 만, 모두 없으면 앱 서버 캐시 전체입니다.

### properties 파일까지 다시 읽게 하기

`.properties` 파일에서 읽은 문자열과 설정은 Java 의 `ResourceBundle` 이 캐시에 저장합니다. Reload Cache 는 이 캐시를 비우지 않아서 파일을 고치면 재시작해야 합니다. 개발 서버에서 재시작을 줄이고 싶으면, `emxReloadCache.jsp` 를 다른 이름으로 복사하고 캐시를 비우는 곳에 아래 한 줄을 추가합니다.

```java
ResourceBundle.clearCache(EnoviaResourceBundle.class.getClassLoader());
```

- 괄호 안에는 3DSpace 의 class 를 읽은 클래스 로더를 넣습니다. JSP 는 다른 클래스 로더를 쓰므로 인자 없는 `ResourceBundle.clearCache()` 로는 비워지지 않습니다.
- `WEB-INF/classes` 의 class 가 `ResourceBundle.getBundle` 로 직접 읽은 properties 도 함께 비워집니다.
- `static` 변수에 이미 옮겨 담은 값은 이 방법으로도 바뀌지 않습니다 ([아래](#커스텀-리소스-resources-custom)).

## properties

| 파일 | 위치 | 반영 |
| --- | --- | --- |
| OOTB / 앱 properties (`emxSystem.properties`, `*StringResource*.properties`) | `<설치 폴더>/3DSpace/managed/properties/` | 재시작 |
| 커스텀 properties (`resources/custom/*.properties`) | `WEB-INF/classes/custom/` | [아래](#커스텀-리소스-resources-custom) |

자세한 내용은 [properties 개요](/properties/#고친-뒤-반영) 를 봅니다.

## 커스텀 Java (src/)

JPO 가 아닌 Java (REST 서비스, 스케줄러, 유틸리티, 메일 → [서버 Java](/server-java/)) 는 컴파일한 class 를 웹앱에 배포합니다.

`src/` 와 `resources/custom/` 은 ENOVIA 가 정한 폴더가 아니라 예로 든 이름입니다. 정해진 곳은 웹앱의 `WEB-INF/classes` 와 `WEB-INF/lib` 입니다.

```text
<TomEE>/
├─ lib/                          서버 공통 jar
└─ webapps/3dspace/
   └─ WEB-INF/
      ├─ web.xml
      ├─ lib/                    웹앱 jar (OOTB, 외부 라이브러리)
      └─ classes/
         ├─ com/example/...      src/ 를 컴파일한 class
         └─ custom/...           resources/custom/ 을 그대로 복사
```

- class 를 교체한 뒤에는 서버(웹앱)를 다시 시작합니다. 이미 로딩된 class 는 파일을 바꿔도 그대로 쓰입니다.
- 새 라이브러리(jar)가 필요하면 `WEB-INF/lib` 에 넣습니다. OOTB jar 와 같은 라이브러리의 다른 버전을 넣으면 충돌하므로 먼저 `WEB-INF/lib` 과 `<TomEE>/lib` 에 이미 있는지 확인합니다.
- `web.xml` 은 제품이 여러 조각 파일(`*.web.xml.part`)을 합쳐 만든 파일입니다. 완성된 `web.xml` 에 서블릿이나 필터를 직접 추가하면, 제품을 업데이트하거나 웹앱을 다시 만들 때 새로 합친 파일로 바뀌면서 사라질 수 있습니다. 추가한 블록을 따로 보관하거나, 공식 가이드처럼 조각 파일 쪽을 고친 뒤 웹앱을 다시 만듭니다.

## 커스텀 리소스 (resources/custom/)

`resources/custom/` 아래 파일은 `WEB-INF/classes/custom/` 에 같은 구조로 복사되고 Java 가 클래스패스에서 읽습니다.

| 파일 (예) | 읽는 방식 | 고친 뒤 |
| --- | --- | --- |
| 설정 properties (접속 정보, 계정, 환경 이름) | class 의 `static { }` 블록에서 한 번 읽어 `Map` 에 담음 | 재시작 |
| 메일 문구 properties | class 로딩 때 한 번 읽음 | 재시작 |
| MyBatis 설정, mapper XML | `SqlSessionFactory` 를 처음 만들 때 한 번 읽음 | 재시작 |
| 메일 템플릿 (`.vm`) | 메일을 보낼 때마다 Velocity 가 다시 읽음 (템플릿 캐시를 켜지 않았을 때) | 필요 없음 |

::: warning Reload Cache 로는 바뀌지 않습니다
`static` 블록에서 읽은 값은 class 가 다시 로딩될 때까지 그대로입니다. Reload Cache 를 눌러도, properties 파일을 바꿔도 반영되지 않습니다. 이런 properties 의 머리말에는 "수정 후 서버 재시작 필요" 라고 적어 둡니다.
:::

## 독립 실행 프로그램 (이관)

대량 데이터 이관처럼 서버 밖에서 따로 실행하는 Java 프로그램은 웹앱의 class 와 jar 를 클래스패스로 지정합니다.

```text
java -cp "<classes>;<WEB-INF/lib>\*;<TomEE/lib>\*" -Xmx1024m -Dfile.encoding=UTF-8 com.example.migration.MyMigrationApp <종류> "<입력 JSON 경로>" <abort|commit>
```

| 인자 | 내용 |
| --- | --- |
| 종류 | 이관할 데이터 종류 |
| 입력 JSON 경로 | 이관할 데이터를 담은 파일 |
| `abort` | 끝까지 실행한 뒤 트랜잭션을 되돌림. 저장하지 않고 오류만 확인할 때 씀 |
| `commit` | 실제로 저장 |

`java` 명령에는 세 인자를 모두 적습니다. 명령을 담은 [bat 파일](/server-java/migration#실행-bat) 을 만들 때는 뒤의 두 인자를 생략하면 기본 입력 파일과 `abort` 를 쓰게 합니다.

::: tip abort 로 먼저 실행합니다
bat 의 기본값을 `abort` 로 두면 인자를 빠뜨리고 실행해도 데이터가 바뀌지 않습니다. 로그에서 오류가 없는 것을 확인한 뒤 `commit` 으로 다시 실행합니다. 트랜잭션을 열지 않는 프로그램은 `abort` 를 줘도 저장되므로, 처음 쓰는 이관 프로그램은 테스트 서버에서 먼저 실행합니다 ([이관 프로그램의 주의](/server-java/migration#실행-bat)).
:::

## MQL 로 하는 이관

객체와 연결을 만드는 MQL 문장을 파일에 모아 실행합니다.

```text
verb on;
set context user 'adminUser' role 'ctx::VPLMProjectLeader.Company Name.MySpace';
trace type mql filename 'my_migration.log';
add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production' description 'Migration data' MyColor 'RED';
connect bus 'MyPart' 'MP-0000001' '1' relationship 'MyRel' to 'MyDoc' 'MD-0000001' '1';
trace off;
```

- 이름은 채번기를 거치지 않고 직접 적습니다. 이관한 뒤에는 채번기의 `eService Next Number` 를 이관한 번호 다음으로 맞추거나, 처음부터 번호 구간을 나눕니다. 채번기는 이미 있는 이름을 만나면 다음 번호로 다시 시도하는데, 겹치는 번호가 많아 `eService Processing Time Limit`(초)을 넘기면 오류가 납니다 ([채번기](/trigger/generator)).
- 비밀번호는 파일에 적지 않습니다. 위 예의 `set context` 줄에서도 뺐습니다. 비밀번호가 있는 계정이면 `filename` 절로 비밀번호를 담은 파일을 가리키거나, MQL 창에서 먼저 접속한 뒤 이 줄을 빼고 실행합니다 ([비밀번호를 적지 않고 접속](/schema/api/context#비밀번호를-적지-않고-접속)).
- 한글 값이 있으면 파일의 문자 인코딩을 서버와 맞춥니다. 다르면 한글이 깨진 채 저장됩니다.
- UI 정의나 심볼릭 이름도 함께 넣었으면 [Reload Cache](#reload-cache) 를 실행합니다.
- 넣은 뒤 확인하는 문장은 [이관한 뒤에](/schema/api/cases#이관한-뒤에) 에 있습니다.

## 반영 순서

여러 종류를 함께 반영할 때는 참조되는 쪽을 먼저 넣습니다.

| 순서 | 대상 | 이유 |
| --- | --- | --- |
| 1 | 외부 DB 테이블 (`sql/`) | Java, JPO 가 조회함 |
| 2 | 커스텀 Java, 리소스, properties, `web.xml` → 재시작 | JPO 가 이 class 를 import 하고, UI 정의의 label 이 문자열 키를 참조함. 모두 재시작해야 반영되므로 한 번에 배포 |
| 3 | MQL (스키마, UI 정의, 트리거 설정 객체) | JPO 와 화면이 이 정의를 씀. 안에서는 참조되는 것부터 |
| 4 | JPO 등록, 컴파일 | UI 정의, 트리거가 호출 |
| 5 | Reload Cache | UI 정의, 심볼릭 이름, 트리거 설정을 서버가 캐시에 저장해 두고 씀 |
| 6 | 화면에서 확인 | [트리거 확인하기](/trigger/register#_5-확인하기) |

ENOVIA 가 정한 절차가 아니라, 참조되는 쪽을 먼저 넣도록 정리한 순서입니다. 고친 것이 한두 가지면 해당하는 단계만 합니다.
