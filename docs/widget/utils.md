---
title: 위젯 보조 함수 모음 (WidgetUtils)
---

# 위젯 보조 함수 모음 (WidgetUtils) <Badge type="tip" text="로컬 실행 확인" />

위젯이 3DSpace 를 부르기까지 매번 되풀이되는 처리(플랫폼 id, 3DSpace 주소, SecurityContext, CSRF 토큰, WAFData 를 Promise 로 감싸기, 오류 문구, 알림, 위젯 설정 값)를 함수 21개로 묶은 보조 모듈입니다.

- ENOVIA 원본에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/WidgetUtils.js` 파일 하나를 프로젝트 webapps 에 넣어서 씁니다.
- 안에서는 원본의 `WAFData`, `i3DXCompassPlatformServices`, 전역 `widget`, 알림 모듈만 부릅니다. 원본 함수를 직접 쓰는 방법은 [서버 호출 (WAFData)](/uwa/request), [3DSpace 주소와 SecurityContext](/widget/space-url) 에 있고, 이 페이지는 그것을 한 줄로 줄여 쓰는 방법입니다.

소스: [WidgetUtils.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/WidgetUtils.js) ([전체 소스](#전체-소스))

::: info 근거
Recipes/WidgetUtils.js 와 그 안에서 부르는 원본 함수. WAFData/WAFData.js (`authenticatedRequest` 의 `onFailure` / `onTimeout` / `onPassportError`, `invalid_grant` 재전송, `license:error`), i3DXCompass.js 의 `getServiceUrl`, WidgetServices/WidgetServices.js (`getTenantID`, `getLanguage`, `getUrlParameter`, `__getServiceUrlAsync`, `SecurityContextServices`), ENOXWidgetPreferences.js (자격 목록 요청, 라벨, 정렬), UWA2/js/Widget.js 와 Environment.js (`setValue` 의 `onUpdateValue`, `isEdit`, 설정 창의 `endEdit`), Notifications.js, UWAUtils/UWAUtils.js (`WUXUWAUtils2` 의 `singleton`, 속성 setter). 동작은 2025, 2026 원본 webapps 를 내 PC 에서 띄우고 가짜 Compass, 가짜 3DSpace 응답으로 함수 21개를 모두 실행해 확인했습니다 ([확인 상태](#확인-상태)).
:::

## 불러오기

`WidgetUtils.js` 를 `<3DSpace>/webapps/Recipes/` 에 넣으면 모듈 이름이 `DS/Recipes/WidgetUtils` 가 됩니다 ([모듈 이름과 파일](/amd/#모듈-이름과-파일)). 화면 모듈의 의존성에 넣어 받습니다.

```js
define('DS/MyApp/DocumentView', ['DS/Recipes/WidgetUtils'], function (WidgetUtils) {
  'use strict';

  function load(docId) {
    return WidgetUtils.get('/resources/v1/modeler/documents/' + docId);
  }

  return { load: load };
});
```

| 이 모듈이 불러오는 모듈 | 비고 |
| --- | --- |
| `DS/lodash-4.18.1/lodash` | lodash. **원본 webapps 에는 없습니다.** 프로젝트에 넣어 둔 lodash 의 모듈 이름으로 바꿉니다 |
| `DS/WAFData/WAFData`, `DS/i3DXCompassPlatformServices/i3DXCompassPlatformServices`, `DS/WebappsUtils/WebappsUtils`, `DS/PubSub/PubSub` | 원본 모듈 |
| `DS/Notifications/NotificationsManagerUXMessages`, `DS/Notifications/NotificationsManagerViewOnScreen` | 원본 모듈. [`notify`](#오류-처리와-알림) 를 처음 부를 때 불러옵니다 |

- 전역 `widget` 을 씁니다. 함수는 위젯의 `onLoad` 뒤에 부릅니다. 그 전에는 위젯 값(`x3dPlatformId` 등)이 준비되지 않았을 수 있습니다 ([widget 객체](/widget/widget-api#onload)).
- 다른 폴더에 두면 파일 첫 줄 `define('DS/Recipes/WidgetUtils', ...)` 의 이름도 폴더에 맞게 바꿉니다. 이름이 맞지 않으면 오류 없이 `undefined` 가 들어옵니다 ([define / require 쓰는 법](/amd/#define-require-쓰는-법)).
- 파일을 따로 두면 처음 한 번 `Recipes/Recipes.js` 를 찾는 404 가 콘솔에 남습니다. 동작에는 문제가 없습니다 ([로더가 묶음 파일을 찾는 방법](/amd/#로더가-묶음-파일을-찾는-방법)).

## 먼저 알아 둘 것

### 3DSpace 는 상대 경로로 부릅니다

서버 호출 함수(`get`, `post`, `put`, `patch`, `del`, `request`)는 첫 인자의 모양으로 "어디를 부르는지" 를 정합니다.

| 넘기는 경로 | 부르는 곳 | 자동으로 넣는 것 |
| --- | --- | --- |
| `'/resources/v1/modeler/documents'` 같은 상대 경로 | 3DSpace 주소 + 경로 | `SecurityContext`, `Accept-Language`, 쓰기 요청이면 `ENO_CSRF_TOKEN`, 본문이 객체면 `Content-Type: application/json` |
| `'https://...'` 로 시작하는 전체 주소 | 그 주소 그대로 | `Accept-Language`, 본문이 객체면 `Content-Type: application/json`. `SecurityContext` 와 CSRF 토큰은 [옵션](#호출-옵션) 으로 줄 때만 |

- 쓰기 요청은 POST, PUT, PATCH, DELETE 입니다.
- 3DSpace 주소를 직접 이어 붙인 전체 주소를 넘기면 `SecurityContext` 와 CSRF 토큰이 빠집니다. 3DSpace 는 `/resources/...` 로 시작하는 상대 경로로 넘깁니다. 앞의 `/` 는 없어도 됩니다.

### 처음 한 번만 받는 값

| 값 | 받는 곳 | 다시 받는 때 |
| --- | --- | --- |
| 서비스 주소 | Compass 의 `getServiceUrl` | 받지 못해 실패한 뒤의 다음 호출 |
| SecurityContext 목록, 사용자 기본값 | `<3DSpace>/resources/modeler/pno/person` | 요청이 실패한 뒤의 다음 호출 |
| CSRF 토큰 | `<3DSpace>/resources/v1/application/CSRF` | 쓰기 요청이 실패한 뒤의 다음 쓰기 요청. 응답에 `csrf` 가 들어 있으면 그 값으로 바꿔 둠 |

- 여러 함수가 동시에 처음 불려도 요청은 한 번만 나갑니다.
- 값은 플랫폼 id 별로 보관하고, 페이지를 새로 읽으면 다시 받습니다.
- **어떤 SecurityContext 를 쓸지는 요청마다 다시 정합니다.** 목록은 한 번만 받지만 위젯 값은 매번 읽으므로, 사용자가 설정에서 바꾼 자격은 다음 요청부터 바로 쓰입니다.

### 실패는 RequestError 로 옵니다

서버 호출 함수가 돌려준 Promise 는 실패하면 `Error` 로 reject 됩니다. `Error` 에 아래 값이 더 들어 있습니다.

| 키 | 값 |
| --- | --- |
| `message` | 서버가 보낸 메시지. 없으면 종류별 기본 문구이고, HTTP 오류는 뒤에 상태 코드가 붙음 |
| `kind` | 실패 종류. 아래 표 |
| `status` | HTTP 상태 코드. 서버가 오류 상태로 답했을 때만 있고, 서버에 닿지 못했으면 `0` |
| `data` | 서버가 보낸 응답 본문 (JSON 이면 해석한 객체) |
| `cause` | WAFData 가 준 원래 오류 |

| `kind` | 상황 | 기본 문구 | 원본 WAFData 를 직접 쓸 때 |
| --- | --- | --- | --- |
| `'http'` | HTTP 4xx, 5xx, 서버에 닿지 못함, JSON 이 아닌 응답 | 서버 요청이 실패했습니다. (404) | `onFailure` |
| `'timeout'` | 시간 초과 (기본 25초) | 서버 응답 시간이 초과되었습니다. | `onTimeout` |
| `'session'` | 로그인 세션 만료 | 로그인 세션이 만료되었습니다. 화면을 새로 고친 뒤 다시 시도하세요. | `onPassportError`. 안 넣으면 **아무 콜백도 오지 않음** |
| `'license'` | 라이선스 오류 (403 `license_error`) | 라이선스가 없어 요청이 거부되었습니다. | **아무 콜백도 오지 않음** |
| `'server'` | HTTP 200 인데 응답이 `{ success: false }` | 서버가 요청을 처리하지 못했습니다. | `onComplete` |

- 서버 메시지는 응답 본문에서 `error.message`, `message`, `errorMessage`, `error` (문자열), `errorReport[].errorMessage` 순서로 찾습니다.
- A 계열 서비스(`documents` 등)는 실패해도 HTTP 200 에 `{ success: false, error: '...' }` 를 보내는 경우가 있습니다 ([오류](/rest-api/#오류)). 이 모듈은 그것도 실패로 처리하므로 `.then` 안에서 `res.success` 를 다시 볼 필요가 없습니다.
- 기본 문구는 소스 위쪽의 `ERROR_MESSAGES` 에 있습니다. 프로젝트 문구로 바꿔 씁니다.

### 자격(SecurityContext)을 고르는 순서

3DSpace 요청에 넣는 `SecurityContext` 는 아래 순서로 찾은 첫 값입니다.

| 순서 | 값 | 비고 |
| --- | --- | --- |
| 1 | [`addSecurityContextPreference`](#자격-securitycontext) 로 넣은 설정 항목의 값 | 넣었을 때만 |
| 2 | 위젯 값 `SC` | |
| 3 | 위젯 값 `xPref_CREDENTIAL` | OOTB `ENOXWidgetPreferences` 가 만드는 자격 설정. `ctx::` 없이 저장됨 |
| 4 | 위젯 값 `pad_security_ctx`, `securityContext` | |
| 5 | 사용자 기본값 (`pno/person` 응답의 `preferredcredentials`) | |
| 6 | 할당된 목록의 첫 번째 | 목록은 라벨순 |

- 어느 값이든 **로그인 사용자에게 할당된 목록에 있을 때만** 씁니다. 역할이 바뀌었거나 다른 플랫폼에서 복사해 온 위젯의 저장값처럼 목록에 없는 값은 건너뜁니다.
- `ctx::` 가 없는 값은 붙여서 비교합니다.
- 프로젝트가 자격을 다른 위젯 값에 둔다면 소스 위쪽의 `securityContextPrefs` 배열에 그 이름을 더합니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 함수 |
| --- | --- |
| 3DSpace REST 조회 | [`get`](#조회) |
| 3DSpace 에 만들기, 고치기, 지우기 (CSRF 토큰 자동) | [`post`, `put`, `patch`, `del`](#만들기-고치기-지우기) |
| 메서드, 헤더, 시간 제한을 정해서 부르기 | [`request`](#호출-옵션) |
| 3DSearch 같은 다른 서비스 부르기 | [`getServiceUrl` + `post`](#다른-서비스-부르기) |
| 실패를 화면에 알리기 | [`notify`](#오류-처리와-알림) |
| 세션 만료, 라이선스 오류, 상태 코드에 따라 다르게 처리 | [`error.kind`, `error.status`](#오류-처리와-알림) |
| WAFData 를 직접 부른 코드의 오류를 같은 모양으로 | [`toError`](#오류-처리와-알림) |
| 3DSpace 주소, 플랫폼 id, 언어, 주소의 쿼리 값 | [`getSpaceUrl`, `getPlatformId`, `getLanguage`, `getUrlParam`](#주소-플랫폼-id-언어) |
| 지금 쓰는 SecurityContext, 고를 수 있는 목록 | [`getSecurityContext`, `getSecurityContexts`](#자격-securitycontext) |
| 설정 창에서 사용자가 자격을 고르게 하기 | [`addSecurityContextPreference`](#자격-securitycontext) |
| OOTB 컴포넌트에 주소와 자격 넘기기 | [`getContext`](#ootb-컴포넌트에-넘기기) |
| 설정 값이 바뀌었을 때만 다시 그리기 | [`onPrefChange`](#위젯-설정-값) |
| 객체를 위젯 값에 저장하기, 넘겨받은 `X3DContentId` 읽기 | [`setJson`, `getJson`](#위젯-설정-값) |

## 상황별 사용법

예제는 위젯의 `onLoad` 뒤에 실행된다고 가정합니다. `WidgetUtils` 는 [불러오기](#불러오기) 처럼 받은 모듈입니다.

### 조회

```js
const docId = 'A1B2C3D4E5F60718A1B2C3D4E5F60718';

WidgetUtils.get('/resources/v1/modeler/documents/' + docId, { $include: 'versions' }).then(function (res) {
  const doc = res.data[0];
  console.log(doc.id, doc.dataelements.title);
});
```

`documents` 는 아래 모양으로 답하고 ([응답 형식 A](/rest-api/#응답-형식-a-업무-객체)), Promise 의 값은 이 응답 본문 그대로입니다.

```js
const response = {
  success: true,
  data: [
    { id: 'A1B2C3D4E5F60718A1B2C3D4E5F60718', type: 'Document', dataelements: { title: '브라켓 도면' } }
  ]
};
```

| 함수 | 하는 일 | 돌려받는 값 |
| --- | --- | --- |
| `get(path, query?, options?)` | GET 으로 부름. `query` 는 주소 뒤에 붙일 값 | Promise. 값은 응답 본문 (JSON 을 해석한 값) |

- `query` 의 이름과 값은 인코딩해서 붙입니다. `{ $fields: 'none,title' }` 은 `?%24fields=none%2Ctitle` 로 나갑니다.
- 값이 배열이면 같은 이름으로 여러 번 붙입니다 (`{ select: ['a', 'b'] }` → `select=a&select=b`). 쉼표로 이어 보내는 `$fields`, `$include` 는 `'none,title'` 처럼 문자열로 넘깁니다.
- 값이 `null`, `undefined` 인 항목은 붙이지 않습니다. 경로에 이미 `?` 가 있으면 `&` 로 이어 붙입니다.
- 응답 본문이 비어 있으면 값은 `null` 입니다.

### 만들기, 고치기, 지우기

```js
WidgetUtils.post('/resources/v1/modeler/documents', {
  data: [{ type: 'Document', tempId: 'temp_1', dataelements: { title: '시험 문서', policy: 'Document Release' } }]
}).then(function (res) {
  const newId = res.data[0].id;
  return WidgetUtils.put('/resources/v1/modeler/documents/' + newId, {
    data: [{ id: newId, dataelements: { description: '설명' } }]
  }).then(function () {
    return WidgetUtils.del('/resources/v1/modeler/documents/' + newId);
  });
});
```

| 함수 | 하는 일 | 돌려받는 값 |
| --- | --- | --- |
| `post(path, body?, options?)` | POST | Promise. 값은 응답 본문 |
| `put(path, body?, options?)` | PUT | 위와 같음 |
| `patch(path, body?, options?)` | PATCH | 위와 같음 |
| `del(path, body?, options?)` | DELETE | 위와 같음 |

- CSRF 토큰은 첫 쓰기 요청 때 한 번 받아 헤더 `ENO_CSRF_TOKEN` 에 넣습니다. 따로 받을 필요가 없습니다.
- `body` 가 객체나 배열이면 JSON 문자열로 바꾸고 `Content-Type: application/json` 을 넣습니다. 원본 WAFData 는 객체를 form 형식으로 바꿔 보내는데 ([JSON 보내기](/uwa/request#json-보내기)), 그 처리가 들어 있습니다.
- `body` 가 문자열이면 그대로 보냅니다. POST 는 WAFData 가 `Content-Type` 을 `application/x-www-form-urlencoded` 로 넣으므로, 여러 건을 form 본문으로 읽는 요청은 아래처럼 씁니다. `FormData`, `Blob` 도 그대로 보냅니다.

```js
const ids = ['A1B2C3D4E5F60718A1B2C3D4E5F60718', 'B2C3D4E5F60718A1B2C3D4E5F60718A1'];

WidgetUtils.post('/resources/v1/modeler/documents', '$ids=' + ids.join(','), { query: { $include: 'versions' } }).then(function (res) {
  console.log(res.data.length);
});
```

- 본문 최상위에 `csrf` 객체를 넣어야 하는 서비스는 [`getCsrfToken`](#호출-옵션) 으로 받은 값을 `{ csrf: { name: 'ENO_CSRF_TOKEN', value: token }, data: [...] }` 처럼 넣습니다 ([A 계열은 본문에 csrf 를 넣습니다](/rest-api/#헤더)).

### 호출 옵션

`get` 의 세 번째, `post` / `put` / `patch` / `del` 의 세 번째 인자와 `request` 의 두 번째 인자입니다.

```js
WidgetUtils.request('/resources/v1/modeler/documents/search', {
  method: 'GET',
  query: { searchStr: '브라켓' },
  headers: { 'Accept-Language': 'en' },
  tenant: true,
  timeout: 60000
}).then(function (res) {
  console.log(res.data.length);
});
```

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| `method` | `'GET'` | `request` 에서만 씀. 소문자도 됨 |
| `query` | - | 주소 뒤에 붙일 값 ([조회](#조회) 의 규칙) |
| `body` | - | 보낼 본문 ([만들기, 고치기, 지우기](#만들기-고치기-지우기) 의 규칙) |
| `headers` | - | 더 넣을 헤더. 자동으로 넣는 헤더와 이름이 같으면 이 값이 쓰임 |
| `securityContext` | 자동 | 문자열이면 그 값을 넣음 (`ctx::` 가 없으면 붙임). `false` 면 헤더를 넣지 않음 |
| `csrf` | 자동 | `true` 면 토큰을 받아 넣고, 문자열이면 그 값을 넣음. `false` 면 넣지 않음 |
| `tenant` | - | `true` 면 `tenant=<플랫폼 id>` 를 주소에 붙임. 문자열이면 그 값을 붙임 |
| 그 밖의 키 | - | `timeout`, `type`, `responseType` 등. WAFData 에 그대로 넘김 ([옵션](/uwa/request#옵션)) |

| 함수 | 하는 일 | 돌려받는 값 |
| --- | --- | --- |
| `request(path, options?)` | 위 옵션으로 서버를 부름 | Promise. 값은 응답 본문 |
| `getCsrfToken()` | CSRF 토큰. 처음 한 번만 서버에서 받음 | Promise. 값은 토큰 문자열 |

- `SecurityContext` 헤더는 `ctx::역할.조직.협업공간` 그대로 넣습니다. 한글처럼 헤더에 그대로 넣을 수 없는 글자가 들어 있을 때만 `encodeURIComponent` 로 바꿔 넣습니다 ([헤더에 넣기](/rest-api/security-context#헤더에-넣기)).
- `type` 의 기본값은 `'json'` 입니다. 글자 그대로 받으려면 `{ type: 'text' }` 를 줍니다.
- `tenant` 는 붙이지 않는 것이 기본입니다. 자격 목록을 받는 `pno/person` 요청에는 플랫폼 id 가 있으면 붙입니다 (원본 `WidgetServices` 와 같음).

### 다른 서비스 부르기

```js
Promise.all([WidgetUtils.getServiceUrl('3DSearch'), WidgetUtils.getSecurityContext()]).then(function (values) {
  const searchUrl = (values[0].endsWith('/federated') ? values[0] : values[0] + '/federated') + '/search';
  return WidgetUtils.post(searchUrl, {
    query: '[ds6w:label]:(*브라켓*)',
    select_predicate: ['ds6w:label', 'ds6w:identifier'],
    source: ['3dspace'],
    nresults: 20,
    login: { '3dspace': { SecurityContext: values[1] } }
  });
}).then(function (res) {
  console.log(res);
});
```

- `getServiceUrl` 로 받은 주소는 전체 주소이므로 그대로 넘깁니다. 이런 요청에는 `SecurityContext` 헤더와 CSRF 토큰을 자동으로 넣지 않습니다. 헤더로 받는 서비스면 옵션에 `{ securityContext: '...' }` 를 주고, 3DSearch 는 위처럼 본문의 `login` 에 넣습니다.
- 3DSearch 의 주소 규칙과 요청 본문은 [화면 없이 검색](/widget/search#주소) 에 있습니다.

### 오류 처리와 알림

```js
const docId = 'A1B2C3D4E5F60718A1B2C3D4E5F60718';

WidgetUtils.put('/resources/v1/modeler/documents/' + docId, {
  data: [{ id: docId, dataelements: { title: '새 제목' } }]
}).then(function () {
  WidgetUtils.notify('저장했습니다.', 'success');
}).catch(WidgetUtils.notify);
```

`.catch(WidgetUtils.notify)` 는 [RequestError](#실패는-requesterror-로-옵니다) 의 `message` 를 `error` 알림으로 띄웁니다. 종류에 따라 다르게 처리하려면 `kind`, `status` 를 봅니다.

```js
const docId = 'A1B2C3D4E5F60718A1B2C3D4E5F60718';

WidgetUtils.get('/resources/v1/modeler/documents/' + docId).catch(function (error) {
  if (error.kind === 'session') {
    WidgetUtils.notify(error, 'warning', { sticky: true });
  } else if (error.status === 404) {
    WidgetUtils.notify('문서를 찾을 수 없습니다.', 'warning');
  } else {
    WidgetUtils.notify(error);
  }
});
```

| 함수 | 하는 일 | 돌려받는 값 |
| --- | --- | --- |
| `notify(message, level?, options?)` | 화면 오른쪽 위에 알림을 띄움. `message` 는 문자열 또는 `Error` | Promise. 값은 알림 번호 |
| `toError(error, data?, kind?)` | WAFData 의 `onFailure(error, data)` 인자를 [RequestError](#실패는-requesterror-로-옵니다) 로 바꿈 | RequestError |

- `level` 은 `'info'`, `'success'`, `'warning'`, `'error'` 입니다. 빼면 `Error` 는 `'error'`, 문자열은 `'info'` 로 띄웁니다. 등급별 모양과 사라지는 방식은 [알림 메시지](/controls/notifications#addnotif-옵션) 에 있습니다.
- 알림을 그리는 쪽과 연결(`setNotificationManager`)하는 처리가 들어 있습니다. 원본은 이 연결을 빼먹으면 아무것도 보이지 않습니다.
- 글자를 **HTML 로 해석하지 않습니다** (`allowUnsafeHTML: false`). 서버 메시지를 그대로 띄워도 태그가 실행되지 않습니다. 원본의 기본값은 HTML 해석입니다.
- `options` 는 `addNotif` 에 더 넘길 값입니다 (`title`, `sticky`, `allowUnsafeHTML` ...).
- 알림 모듈은 `notify` 를 처음 부를 때 불러오므로 Promise 를 돌려줍니다. 알림 번호가 필요 없으면 기다리지 않아도 됩니다.

WAFData 를 직접 부르는 기존 코드에서는 `toError` 로 같은 모양의 오류를 만듭니다.

```js
define('DS/MyApp/LegacyCall', ['DS/WAFData/WAFData', 'DS/Recipes/WidgetUtils'], function (WAFData, WidgetUtils) {
  'use strict';

  function load(url) {
    WAFData.authenticatedRequest(url, {
      type: 'json',
      onComplete: function (data) { console.log(data); },
      onFailure: function (error, data) {
        const failure = WidgetUtils.toError(error, data);
        console.log(failure.status, failure.message);
      }
    });
  }

  return { load: load };
});
```

### 주소, 플랫폼 id, 언어

```js
const platformId = WidgetUtils.getPlatformId();
const lang = WidgetUtils.getLanguage();
const debug = WidgetUtils.getUrlParam('debug');

WidgetUtils.getSpaceUrl().then(function (spaceUrl) {
  console.log(spaceUrl);
});
WidgetUtils.getServiceUrl('3DSwym').then(function (swymUrl) {
  console.log(swymUrl);
});
```

| 함수 | 돌려받는 값 |
| --- | --- |
| `getPlatformId()` | 위젯이 속한 플랫폼 id. 위젯 값 `x3dPlatformId`, 주소의 `tenant`, 서버가 넣은 `enoviaServerCAWidget.tenant` 순서로 찾음. 없으면 `undefined` |
| `getLanguage()` | 화면 언어. `COMPASS_CONFIG.lang`, `widget.lang`, 위젯 값 `lang` 순서로 찾고 없으면 `'en'` |
| `getUrlParam(name)` | 주소의 쿼리 값 (디코딩한 문자열). 지금 창(위젯 프레임)을 먼저 보고, 없으면 최상위 창. 없으면 `undefined` |
| `getServiceUrl(serviceName?)` | Promise. 값은 서비스 주소 (끝의 `/` 를 뗌). `serviceName` 을 빼면 `'3DSpace'` |
| `getSpaceUrl()` | Promise. 값은 3DSpace 주소. `getServiceUrl('3DSpace')` 와 같음 |

- 플랫폼 id 가 없으면 Compass 가 준 플랫폼 목록에서 그 서비스가 있는 첫 플랫폼의 주소를 씁니다.
- Compass 가 **5초** 안에 답하지 않거나 주소를 주지 않으면, 3DSpace 는 지금 webapps 주소에서 `webapps/` 를 뗀 값을 씁니다. 위젯을 3DSpace 의 webapps 에 두었다면 이 값이 3DSpace 주소입니다. 대시보드 밖에서 위젯 html 을 직접 열었을 때가 이 경우입니다 ([단독 실행에서 getServiceUrl](/widget/space-url#서버-주소-3dspace)).
- 3DSpace 가 아닌 서비스는 대신 쓸 주소가 없으므로 `<서비스 이름> 주소를 얻지 못했습니다.` 로 실패합니다.
- 최상위 창이 다른 출처(대시보드와 3DSpace 의 주소가 다른 경우)면 `getUrlParam` 은 최상위 창을 읽지 못하고 지금 창만 봅니다.

### 자격 (SecurityContext)

```js
WidgetUtils.getSecurityContext().then(function (securityContext) {
  console.log(securityContext);
});

WidgetUtils.getSecurityContexts().then(function (contexts) {
  console.log(contexts.list, contexts.preferred);
});
```

`getSecurityContexts` 의 값은 아래 모양입니다.

```js
const contexts = {
  list: [
    { value: 'ctx::VPLMProjectLeader.Company Name.Common Space', label: 'Common Space ● Leader' },
    { value: 'ctx::VPLMViewer.Company Name.Common Space', label: 'Common Space ● Reader' }
  ],
  preferred: 'ctx::VPLMProjectLeader.Company Name.Common Space'
};
```

| 함수 | 하는 일 | 돌려받는 값 |
| --- | --- | --- |
| `getSecurityContext()` | [위 순서](#자격-securitycontext-을-고르는-순서) 로 고른, 지금 요청에 쓰이는 값 | Promise. 값은 `'ctx::역할.조직.협업공간'` |
| `getSecurityContexts()` | 로그인 사용자에게 할당된 목록과 사용자 기본값 | Promise. 값은 `{ list, preferred }` |
| `addSecurityContextPreference(name?, label?)` | 설정 창에 자격을 고르는 목록 항목을 넣음 | Promise. 값은 지금 쓰는 SecurityContext |

- `label` 은 `협업공간 ● 역할` 이고, 목록에 조직이 둘 이상이면 `협업공간 ● 조직 ● 역할` 입니다. 표시 이름(`title`, 역할의 `nls`)이 있으면 그것을 쓰고, 라벨순으로 정렬합니다. 원본 `ENOXWidgetPreferences` 의 자격 목록과 같은 모양입니다.
- `preferred` 는 사용자가 기본값을 정해 두지 않았으면 `undefined` 입니다.
- 할당된 SecurityContext 가 하나도 없으면 `getSecurityContext` 와 3DSpace 호출은 `사용할 수 있는 SecurityContext 가 없습니다.` 로 실패합니다.

사용자가 위젯 설정에서 자격을 고르게 하려면 `onLoad` 에서 한 번 부릅니다.

```js
widget.addEvent('onLoad', function () {
  WidgetUtils.addSecurityContextPreference('securityContext', '자격').catch(WidgetUtils.notify);
});
```

- 설정 창에 `자격` 목록 항목이 생기고, 지금 쓰는 값이 그 항목에 저장됩니다. `name` 을 빼면 `'securityContext'`, `label` 을 빼면 `'Credentials'` 입니다.
- 그 뒤로는 사용자가 이 항목에서 고른 값이 다른 위젯 값(`SC`, `xPref_CREDENTIAL` ...)보다 먼저 쓰입니다.
- 원본으로 직접 만드는 방법은 [어떤 값을 쓸지](/widget/space-url#어떤-값을-쓸지) 에 있습니다.

### OOTB 컴포넌트에 넘기기

```js
WidgetUtils.getContext().then(function (context) {
  console.log(context.platformId, context.spaceUrl, context.securityContext);
});
```

`getContext()` 의 값은 아래 모양입니다. 3DSpace 주소나 SecurityContext 를 옵션으로 받는 OOTB 컴포넌트(정보 패널, 3DPlay 등)에 넘길 때 씁니다.

```js
const context = {
  platformId: 'OnPremise',
  spaceUrl: 'https://<서버>/3dspace',
  securityContext: 'ctx::VPLMProjectLeader.Company Name.Common Space'
};
```

### 위젯 설정 값

```js
const off = WidgetUtils.onPrefChange('pageSize', function (value, oldValue) {
  console.log('pageSize', oldValue, '→', value);
});
off();

WidgetUtils.setJson('filter', { status: ['완료'], owner: null });
const filter = WidgetUtils.getJson('filter', {});
const received = WidgetUtils.getJson('X3DContentId');
```

| 함수 | 하는 일 | 돌려받는 값 |
| --- | --- | --- |
| `onPrefChange(name, fn)` | 위젯 값 `name` 이 실제로 바뀌었을 때만 `fn(새 값, 옛 값)` 을 부름 | 해제 함수 |
| `getJson(name, defaultValue?)` | JSON 문자열로 저장된 위젯 값을 객체로 읽음. 값이 없거나 JSON 이 아니면 `defaultValue` | 객체 또는 `defaultValue` |
| `setJson(name, value)` | 객체를 JSON 문자열로 바꿔 위젯 값에 저장. `null`, `undefined` 를 넘기면 저장된 값을 지움 | 없음 |

- `onPrefChange` 는 설정 창에서 바꾼 값을 **설정 창을 닫을 때 한 번** 알립니다. 여러 값을 바꾸면 바뀐 값마다 한 번씩 부르고, 바꿨다가 되돌린 값은 알리지 않습니다. `endEdit` 는 무엇이 바뀌었는지 알려 주지 않는데 ([endEdit](/widget/widget-api#endedit)), 이 함수는 바뀐 값만 골라 줍니다.
- 코드에서 `widget.setValue` 로 바꾼 값도 알립니다. 이때는 바로 부르지 않고 그 코드가 끝난 직후에 한 번 부릅니다. 같은 값을 연달아 여러 번 바꿔도 마지막 값으로 한 번입니다.
- `fn` 이 받는 값은 `widget.getValue(name)` 의 값 그대로입니다. `range` 는 `'50'` 같은 문자열이고 ([값의 형태](/widget/preferences#값의-형태)), `setJson` 으로 넣은 값은 JSON 문자열입니다.
- 설정을 바꾸면 플랫폼이 `onRefresh` 도 보냅니다 ([설정 창 흐름](/widget/preferences#설정-창-흐름)). `onRefresh` 에서 화면 전체를 다시 그린다면 같은 일을 `onPrefChange` 에 또 달 필요는 없습니다. 값 하나에 딸린 처리(자격이 바뀌면 다시 조회, 보기 방식이 바뀌면 배치만 바꾸기)에 씁니다.
- 이 모듈은 `onRefresh` 핸들러를 달지 않습니다. `onRefresh` 핸들러가 없을 때 `onLoad` 가 다시 불리는 [기본 동작](/widget/widget-api#onrefresh) 은 그대로입니다.
- `getJson('X3DContentId')` 는 다른 앱이 이 위젯을 열면서 넘긴 객체 정보를 객체로 돌려줍니다 ([플랫폼이 넣어 주는 값](/widget/preferences#플랫폼이-넣어-주는-값)).

## 함수 목록

| 함수 | 돌려받는 값 | 하는 일 |
| --- | --- | --- |
| `getUrlParam(name)` | 문자열 또는 `undefined` | 주소의 쿼리 값 |
| `getPlatformId()` | 문자열 또는 `undefined` | 위젯이 속한 플랫폼 id |
| `getLanguage()` | 문자열 | 화면 언어 |
| `getServiceUrl(serviceName = '3DSpace')` | Promise (주소) | 플랫폼 서비스 주소 |
| `getSpaceUrl()` | Promise (주소) | 3DSpace 주소 |
| `getSecurityContexts()` | Promise (`{ list, preferred }`) | 할당된 SecurityContext 목록과 사용자 기본값 |
| `getSecurityContext()` | Promise (`'ctx::...'`) | 요청에 쓰는 SecurityContext |
| `addSecurityContextPreference(name = 'securityContext', label = 'Credentials')` | Promise (`'ctx::...'`) | 설정 창에 자격 목록 항목 넣기 |
| `getContext()` | Promise (`{ platformId, spaceUrl, securityContext }`) | 주소와 자격을 한 번에 |
| `getCsrfToken()` | Promise (토큰) | 3DSpace CSRF 토큰 |
| `request(path, options?)` | Promise (응답 본문) | 서버 호출 |
| `get(path, query?, options?)` | Promise (응답 본문) | GET |
| `post(path, body?, options?)` | Promise (응답 본문) | POST |
| `put(path, body?, options?)` | Promise (응답 본문) | PUT |
| `patch(path, body?, options?)` | Promise (응답 본문) | PATCH |
| `del(path, body?, options?)` | Promise (응답 본문) | DELETE |
| `toError(error, data?, kind?)` | RequestError | WAFData 오류를 RequestError 로 |
| `notify(message, level?, options?)` | Promise (알림 번호) | 알림 띄우기 |
| `onPrefChange(name, fn)` | 해제 함수 | 위젯 값이 바뀌면 `fn(새 값, 옛 값)` |
| `getJson(name, defaultValue?)` | 객체 또는 `defaultValue` | JSON 으로 저장된 위젯 값 읽기 |
| `setJson(name, value)` | 없음 | 객체를 JSON 으로 위젯 값에 저장 |

인자의 자세한 형은 소스의 JSDoc 에 있습니다.

## 원본에서 가져온 것

같은 일을 하는 원본 함수와, 이 모듈에서 바꾼 점입니다.

| 이 모듈 | 원본 | 바꾼 점 |
| --- | --- | --- |
| `getPlatformId` | `WidgetServices.getTenantID` | 주소의 `tenant` 도 봄 |
| `getLanguage` | `WidgetServices.getLanguage` | 최상위 창의 `dsLang` 은 보지 않음 |
| `getUrlParam` | `WidgetServices.getUrlParameter` | 값을 디코딩해서 돌려줌 (원본은 `%20` 같은 글자가 그대로 옴) |
| `getServiceUrl`, `getSpaceUrl` | `WidgetServices.get3DSpaceUrlAsync` 등 ([WidgetServices](/widget/widget-services#get3dspaceurlasync)) | Promise 로 돌려줌. 기다리는 시간 10초 → 5초. 3DSpace 를 대신할 주소를 `<protocol>//<hostname>/3DSpace` (포트가 빠짐) 대신 지금 webapps 주소로 계산. 다른 서비스는 `''` 대신 실패 |
| `getSecurityContext` | `SecurityContextServices.getValidSecurityContext`, DELPPWServices 의 고르는 순서 ([고르는 순서](/rest-api/security-context#고르는-순서)) | 위젯 값, 사용자 기본값, 첫 번째를 한 함수로. 요청 한 번으로 목록과 기본값을 같이 받음 |
| `getSecurityContexts`, `addSecurityContextPreference` | `ENOXWidgetPreferences` 의 자격 설정 | 값에 `ctx::` 를 붙여 헤더에 바로 넣을 수 있게 함 |
| `request`, `get`, `post` ... | `WAFData.authenticatedRequest` ([서버 호출](/uwa/request)) | Promise, 헤더와 CSRF 자동, JSON 본문, 세션 만료와 라이선스 오류에도 끝남, 오류를 한 모양으로 |
| `notify` | `NotificationsManagerUXMessages.addNotif` ([알림 메시지](/controls/notifications)) | 연결 포함, HTML 해석 끔, `Error` 를 바로 받음 |
| 처음 한 번만 받기 | `WUXUWAUtils2.singleton` 의 "처음 부를 때 `init`" | 주소, 자격 목록, CSRF 토큰에 적용. 실패한 것은 다시 받음 |
| `onPrefChange` | `WUXUWAUtils2.inherit` 가 만드는 속성 setter (값이 바뀔 때만 `_apply이름(old, new)` 을 부름) | 위젯 값에 적용 |

`DS/UWAUtils/WUXUWAUtils2` 자체는 WUX 컨트롤의 클래스 틀(`extend`, `inherit`, `singleton`)이고 2026 에는 이름이 `DS/UWAUtils/WUXUWAUtils` 로 바뀌었으므로 ([2026 변경](/amd/utilities#_2026-변경)), 이 모듈은 그것을 불러 쓰지 않고 방식만 가져왔습니다.

## 확인 상태

- 2025, 2026 원본 webapps 를 ENOVIA 서버 없이 내 PC 에서 띄우고, 실제 WAFData 와 UWA 단독 실행 환경, 실제 알림 모듈로 함수 21개를 모두 실행해 이 페이지에 적은 동작을 확인했습니다 (Edge, 한국어 화면). Compass 는 가짜 모듈로, 3DSpace 는 가짜 응답으로 대신했습니다. lodash 는 4.18.1 배포 파일 `lodash.js` 를 `webapps/lodash-4.18.1/` 에 그대로 넣어 불렀습니다.
- 확인한 것: Compass 가 답하지 않거나 실패할 때의 대체 주소, 자격을 고르는 순서와 목록에 없는 저장값, 요청마다 나간 주소 / 헤더 / 본문, HTTP 오류와 서버 메시지 다섯 가지 모양, 시간 초과, 세션 만료 두 가지(CASTGC, PGT), 라이선스 오류, `invalid_grant` 뒤에 WAFData 가 다시 보내는 요청, 실제 설정 창에서 값을 바꾸고 완료를 눌렀을 때의 `onPrefChange`, 같은 출처와 다른 출처의 iframe 안에서의 실행.
- 세션 만료와 라이선스 오류의 응답 모양은 WAFData 소스가 판단하는 조건대로 만든 가짜 응답입니다.
- 확인하지 않은 것: 실제 3DSpace 서버의 응답, 3DDashboard 위젯 안에서의 실행(설정 창을 닫을 때 `onUpdateValue` 와 `endEdit` 가 오는 순서 포함), Passport CORS 를 끈 환경(`com.3ds.wp.passport.cors` 가 `disabled`, WAFData 가 `UWA/Data` 프록시로 보냄), 인코딩해 보낸 한글 SecurityContext 를 서버가 받아들이는지, 현장에 넣어 둔 lodash 모듈 이름(`DS/lodash-4.18.1/lodash`)으로 불러오기.

## 전체 소스

::: details WidgetUtils.js

<<< @/../Recipes/WidgetUtils.js

:::
