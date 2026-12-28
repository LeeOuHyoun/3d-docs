# PlatformAPI <Badge type="info" text="원본 분석" />

`DS/PlatformAPI/PlatformAPI` 는 3DDashboard 가 가진 정보(로그인 사용자, 현재 테넌트, 대시보드 설정)를 위젯에 전달하고, 위젯끼리 메시지를 주고받게(publish / subscribe) 하는 모듈입니다. OOTB 위젯이 많이 씁니다.

## 동작 방식

대부분의 함수는 **대시보드 최상위 창** 에 이미 로드된 `DS/UWPClientCode/PublicAPI` 를 동기 `require` 로 꺼내 그 결과를 복사(`UWA.clone`)해 반환합니다.

| 상황 | 결과 |
| --- | --- |
| 3DDashboard 안 위젯 | 대시보드 정보가 나옴 |
| 단독 실행, 다른 도메인 iframe | 최상위 창에 PublicAPI 가 없어 `undefined`. 콘솔에 RequireJS `notloaded` 로그가 남을 수 있음 |

- 결과는 복사본이라 바꿔도 대시보드에 영향이 없습니다.
- 정보를 읽는 함수는 동기라 콜백이 없습니다 (`getContextRoles` 만 콜백으로 받음). 값이 없으면 `undefined` 입니다. 늘 `if (user)` 처럼 확인합니다.

## 함수

| 함수 | 결과 | 출처 |
| --- | --- | --- |
| `getUser()` | 로그인 사용자 객체. `login`, `firstName`, `lastName` 등 | PublicAPI |
| `getUserProperty(name)` | 사용자 속성 하나 | PublicAPI |
| `getUserTrigram()` <Badge type="warning" text="2026" /> | 사용자의 짧은 이름(`user.trigram`). 없으면 `login`, `id`, `''` 순으로 대신함 | `getUser()` |
| `getTenant()` | 대시보드의 현재 테넌트(플랫폼 id) | `DS/Tenant/Tenant` 값, 없으면 `window.dsTenantId` |
| `getWidgetTenant()` | `widget.getValue('x3dPlatformId')`. 위젯이 속한 플랫폼 | 위젯 값 |
| `setTenant(id)` | 대시보드 테넌트 값 바꾸기 | `DS/Tenant/Tenant` |
| `getApplicationConfiguration(key)` | 대시보드 설정 값 하나 (아래 표) | PublicAPI |
| `getApplicationConfigurationBoolean(key)` <Badge type="warning" text="2026" /> | 위 값이 대소문자 상관없이 `'true'` 면 `true` (`'TRUE'` 도). 값이 없으면 `false`. 값이 문자열이 아니면(예: `true`) `toLowerCase` 가 없어 예외가 발생함 | PublicAPI |
| `getAllApplicationConfigurations()` | 설정 전체 | PublicAPI |
| `getContextRoles(...)` / `setContextRoles(...)` | 대시보드를 공유한 사람들의 역할 조회 / 설정 (보안 컨텍스트의 역할과 다름). 인자는 `{ modelId, type, success, failure }`, 설정할 때는 `roles` 도. 결과는 반환하지 않고 `success` 콜백에 전달함 | PublicAPI |
| `getUserDashboardTemplates()` <Badge type="warning" text="2026" /> | 대시보드 템플릿 배열 `[{ name, modelId, type, templateType }]`. `templateType` 은 `'platform_template'` 또는 `'user_template'` | PublicAPI |
| `getContextShareInfo()` <Badge type="warning" text="2026" /> | 지금 열린 대시보드의 공유 정보 `{ userRole, membersCount }` (내 역할, 구성원 수) | PublicAPI |
| `publish(topic, data, targets?)` | 다른 위젯에 메시지 보내기 | MessageBus |
| `subscribe(topic, callback)` | 메시지 받기. `Subscription` 을 반환함 | MessageBus |
| `unsubscribe(subscription 또는 topic)` | 구독 해제 | MessageBus |
| `patchWidgetData({ widget, patches })` | 위젯 값을 JSON Patch 형식으로 바꾸고 대시보드에 알림. Promise | 위젯 환경 |

```js
require(['DS/PlatformAPI/PlatformAPI'], function (PlatformAPI) {
  const user = PlatformAPI.getUser();
  const login = user ? user.login : null;
  const tenant = PlatformAPI.getTenant();
  const platformId = PlatformAPI.getWidgetTenant() || tenant;
});
```

::: tip getTenant 와 getWidgetTenant
`getTenant()` 는 대시보드 전체의 현재 테넌트이고, `getWidgetTenant()` 는 이 위젯 값 `x3dPlatformId` 입니다. 여러 플랫폼을 쓰는 환경에서는 위젯마다 다를 수 있으므로 서버 주소를 찾을 때는 `x3dPlatformId` 를 먼저 씁니다. 2026 에서는 `getTenant()` 가 마지막으로 주소의 `?tenant=` 값도 확인합니다.
:::

::: warning getWidgetConstant 는 없습니다
OOTB 코드에 나오는 `getWidgetConstant` 는 Foundation, CollaborativeTasks 앱이 자기 객체에 따로 만든 함수입니다. PlatformAPI 에는 없습니다.
:::

### getApplicationConfiguration 키

ENOVIA 코드가 읽는 키를 자주 쓰는 순서로 적었습니다.

| 키 | 내용 |
| --- | --- |
| `app.urls.myapps` | Compass(My Apps) 서비스 주소. Compass 서비스들이 내부에서 씀 |
| `app.urls.registry` | 플랫폼별 서비스 주소를 알려 주는 레지스트리 서버의 주소 |
| `app.urls.passport` | 3DPassport 주소 |
| `app.build.isCloud` | 클라우드 여부. 문자열 `'true'` 와 비교함 |
| `app.mp.tenant` | MPF(Marketplace) 모듈이 기본 테넌트로 읽는 플랫폼 id |
| `app.build.name` | 빌드 이름. 사용 기록 모듈이 서비스 이름으로 씀 |

3DSpace 주소는 여기에 없습니다. [Compass 서비스](/widget/compass-services#getserviceurl) 로 얻습니다.

## publish / subscribe

```js
const sub = PlatformAPI.subscribe('myapp.part.selected', function (data, message) {
  console.log(data.id, message.topic);
});

PlatformAPI.publish('myapp.part.selected', { id: 'PRT-0001' });

sub.unsubscribe();
```

| 항목 | 동작 |
| --- | --- |
| 채널 | 모두 `'Widgets'` 채널 |
| 범위 | 같은 창 + 모든 하위 iframe + 부모 창으로 전달 (`crossFrame`). 받은 창이 다시 이웃 창에 전달해서 대시보드 전체에 퍼짐 |
| 자기 자신 | 보낸 위젯 안의 구독자도 받음 |
| 데이터 | `JSON.stringify` 했다가 수신 측에서 `JSON.parse`. 함수, DOM 요소, 자기 자신을 참조하는 객체는 보낼 수 없음. `undefined` 는 `{}` 로 전달됨 |
| 콜백 인자 | `(data, message)`. `message` 는 `{ channel, topic, timestamp, data(문자열) }` |
| 호출 시점 | 비동기 (`setTimeout 0`). 콜백에서 발생한 오류는 다른 구독자에 영향을 주지 않음 |
| 와일드카드 | 점(`.`)으로 나눈 topic 에서 `*` 는 한 단계, `#` 은 여러 단계. `'myapp.*'`, `'myapp.#'` |
| 신뢰 출처 | 플랫폼 서비스 주소(`getPlatformServices` 결과의 `http...` 값)와 같은 origin 의 창 메시지만 받음 |
| `targets` | 메시지를 보낼 대상 배열. 기본값 `['web']` 은 적은 topic 그대로 보냄. `'web-in-win'` 이 들어 있으면 `webinwin:web:notification` topic 으로 보내고 원래 topic 은 `message.originalTopic` 에 넣음. 둘 다 넣으면 두 번 보냄. `'web-in-win'` 은 데스크톱 앱 안의 위젯(Web-in-Win)용으로 보임 <Badge type="danger" text="검증 필요" /> |

::: warning unsubscribe 에 topic 문자열을 전달하면 모두 해제됩니다
`PlatformAPI.unsubscribe('myapp.part.selected')` 는 이 프레임의 `Widgets` 채널에서 그 topic 에 맞는 **모든** 구독을 지웁니다. 같은 프레임의 다른 모듈 구독도 사라집니다. `subscribe` 가 반환한 객체로 해제합니다.
:::

ENOVIA 코드의 topic 예: `common.3DNotification.topic` (알림), `im.ds.com` (메신저). 한 위젯 안에서만 쓰는 이벤트는 [widget.dispatchEvent](/widget/widget-api#사용자-정의-이벤트) 가 더 간단합니다.

- OOTB 성숙도, 개정 명령은 끝난 뒤 `Lifecycle.Modification` topic 으로 JSON 문자열을 보냅니다 ([성숙도 변경, 개정](/rest-api/lifecycle)).
- Compass 와 주고받는 메시지는 `Widgets` 채널이 아니라 `com.ds.compass` 채널입니다 ([Compass 에 선택 객체 알리기](/widget/compass-pubsub)).
- Me 설정 변경 알림 `com.ds.mep:onPrefUpdate` 는 [언어와 사용자 환경설정](/widget/i18n-preferences#값이-바뀔-때) 을 봅니다.
- 사용자가 연결한 위젯끼리만 보내려면 [WidgetLink](/controls/enox-components#widgetlink-직접-쓰기) 를 씁니다.

## 2026 변경

| 항목 | 2025 | 2026 |
| --- | --- | --- |
| `getUserTrigram`, `getApplicationConfigurationBoolean`, `getUserDashboardTemplates`, `getContextShareInfo` | 없음 | 추가 |
| `getTenant()` 값이 없을 때 | `window.dsTenantId` | `window.dsTenantId` → 주소의 `?tenant=` |
| `setTenant()` | 값만 바꿈 | `DS/PubSub/PubSub` 로 `PlatformAPI:setTenant` 도 보냄 |
