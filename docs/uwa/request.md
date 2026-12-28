# 서버 호출 (WAFData) <Badge type="info" text="원본 분석" />

3DSpace, 플랫폼 서비스 같은 서버 호출에는 `UWA.Data.request` 가 아니라 **`DS/WAFData/WAFData` 의 `authenticatedRequest`** 를 씁니다. UWA 모듈은 아니지만 UWA 위에서 동작하며, ENOVIA 코드의 서버 호출 대부분이 이것입니다.

| 방법 | OOTB 에서 쓰는 정도 |
| --- | --- |
| `WAFData.authenticatedRequest` | 대부분의 서버 호출에 씀 |
| `WAFData.proxifiedRequest` | 드물게 씀 |
| `UWA.Data.request` | 거의 쓰지 않음 |

샘플: [WidgetSample.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/WidgetSample/WidgetSample.js) (WAFData.authenticatedRequest 를 Promise 로 감싸기)

## 기본 호출

```js
require(['DS/WAFData/WAFData'], function (WAFData) {
  WAFData.authenticatedRequest(spaceUrl + '/resources/v1/modeler/documents', {
    method: 'GET',
    type: 'json',
    headers: { SecurityContext: 'ctx::<역할>.<조직>.<협업 공간>' },
    onComplete: function (data, headers, xhr) {
      console.log(data);
    },
    onFailure: function (error, data, headers) {
      console.error(error.message, data);
    }
  });
});
```

- `spaceUrl` 은 3DSpace 주소입니다. 위젯에서는 `i3DXCompassPlatformServices.getServiceUrl({ serviceName: '3DSpace', platformId: platformId, onComplete: function (url) { ... } })` 로 얻습니다. 자세한 순서는 [3DSpace 주소와 SecurityContext](/widget/space-url) 에 있습니다.
- 로그인 쿠키를 자동으로 함께 보냅니다. 서버가 로그인 확인이 필요하다고 답하면(`invalid_grant`) 로그인 서버(3DPassport)에서 확인용 ticket 을 새로 받아 **자동으로 다시 보냅니다**.

## 옵션

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| `method` | `'GET'` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `type` | - | `'json'` 이면 응답을 JSON 으로 해석. `'text'`, `'xml'` 도 가능. 없으면 문자열 |
| `data` | - | 객체면 `a=1&b=2` 로 변환. GET 이면 URL 에 붙음 |
| `headers` | `{}` | 요청 헤더 |
| `timeout` | `25000` | ms |
| `cache` | - | `false` 면 URL 에 `_=시각` 을 붙여 캐시 회피 |
| `responseType` | - | XHR responseType 직접 지정 (`'blob'`, `'arraybuffer'` ...) |
| `mimeType` | - | 응답을 이 MIME 타입으로 처리 (XHR `overrideMimeType`) |
| `onComplete(data, headers, xhr)` | - | 성공 |
| `onFailure(error, data, headers)` | 오류를 던짐 | 실패 |
| `onTimeout(error)` | `onFailure` | 시간 초과 |
| `onCancel` | - | `cancel()` 호출 시 |
| `onProgress`, `onUploadProgress` | - | 진행률 |
| `onPassportError` | `WAFData.setErrorHandler(fn)` 로 등록한 함수 | 로그인 세션 만료 (아래 주의 참고) |

`withCredentials` 는 `authenticatedRequest` 가 항상 `true` 로 정하므로 전달해도 바뀌지 않습니다. 반환받는 객체의 `cancel()` 로 요청을 취소합니다.

## JSON 보내기

`data` 에 객체를 넣으면 form 형식(`a=1&b=2`)으로 바뀝니다. JSON 으로 보내려면 직접 문자열로 만들고 Content-Type 을 지정합니다. 지정하지 않으면 POST 는 `application/x-www-form-urlencoded`, PUT / PATCH 는 `text/plain` 으로 전송됩니다.

```js
WAFData.authenticatedRequest(url, {
  method: 'POST',
  type: 'json',
  headers: { 'Content-Type': 'application/json', SecurityContext: securityContext, ENO_CSRF_TOKEN: csrfToken },
  data: JSON.stringify({ title: '브라켓' }),
  onComplete: function (data) { ... },
  onFailure: function (error, data) { ... }
});
```

## CSRF 토큰 (3DSpace 쓰기 요청)

WAFData 는 CSRF 토큰을 자동으로 붙이지 않습니다. 3DSpace REST 에 POST / PUT / DELETE 하는 코드는 토큰을 먼저 받아 헤더 `ENO_CSRF_TOKEN` 에 넣습니다.

```js
WAFData.authenticatedRequest(spaceUrl + '/resources/v1/application/CSRF', {
  type: 'json',
  onComplete: function (res) {
    const csrfToken = res.csrf.value;
    WAFData.authenticatedRequest(spaceUrl + '/resources/v1/modeler/documents', {
      method: 'POST',
      type: 'json',
      headers: { 'Content-Type': 'application/json', SecurityContext: securityContext, ENO_CSRF_TOKEN: csrfToken },
      data: JSON.stringify(body),
      onComplete: function (data) { ... }
    });
  }
});
```

- 실제 코드는 토큰을 한 번 받아 보관해 두고 재사용합니다.
- 일부 코드는 `resources/v1/application/E6WFoundation/CSRF` 를 씁니다. 응답 형식(`csrf.value`)은 같습니다.

::: tip 2026: 플랫폼 서비스용 CSRF
2026 버전에 `WAFData.getCompassCSRFToken(baseUrl)` 가 추가되었습니다. `<baseUrl>/security/csrf` 에서 토큰을 받아 Promise 로 반환합니다. 이 값은 헤더 `X-DS-CSRFTOKEN` 에 넣는 Compass(플랫폼 서비스)용이며, 3DSpace 의 `ENO_CSRF_TOKEN` 과는 다릅니다.

- `baseUrl` 에 경로가 있으면 끝에 `/` 를 붙여 전달합니다. 붙이지 않으면 마지막 경로가 빠진 주소로 요청합니다.
- 요청이 실패하면 `''` 로 resolve 되지만, 로그인 세션이 만료되면 Promise 가 끝나지 않습니다.
:::

## Promise 로 감싸기

```js
function request(url, options) {
  return new Promise(function (resolve, reject) {
    WAFData.authenticatedRequest(url, Object.assign({}, options, {
      onComplete: function (data, headers) { resolve({ data: data, headers: headers }); },
      onFailure: function (error, data) { reject(error || data); },
      onPassportError: function (error) { reject(error); }
    }));
  });
}
```

::: warning onPassportError 를 꼭 넣습니다
로그인 세션 만료(CASTGC)나 프록시 세션 만료일 때는 `onFailure` 가 **호출되지 않고** `onPassportError` 가 호출됩니다. `onPassportError` 가 없으면 위 Promise 는 영원히 끝나지 않습니다. 라이선스 오류(403 `license_error`)일 때는 두 콜백이 모두 호출되지 않아, `onPassportError` 를 넣어도 이 Promise 는 끝나지 않습니다. 이 오류는 `DS/PubSub/PubSub` 모듈의 `PubSub.add('license:error', 함수)` 로 받습니다.
:::

이 페이지의 처리(Promise 로 감싸기, `onPassportError`, CSRF 토큰, JSON 본문, 오류에서 상태 코드 꺼내기)를 묶어 둔 보조 모듈이 [위젯 보조 함수 모음 (WidgetUtils)](/widget/utils) 입니다. 원본 모듈은 아닙니다.

## 주의

- **onFailure 인자 순서는 `(error, data, headers)`** 입니다. HTTP 상태 코드는 따로 오지 않고 `error.message` 문자열 안에만 있습니다 (`NetworkError: URL "..." return ResponseCode with value "404".`). URL 에도 `404` 가 들어 있을 수 있으므로 `error.message.includes('value "404"')` 처럼 앞의 `value` 까지 함께 비교합니다.
- **onFailure 를 생략하면 오류를 던집니다.** 처리하지 않은 예외로 콘솔에 남습니다.
- **onTimeout 을 생략하면 onFailure 가 대신 호출** 되고, 이때 인자는 `error` 하나뿐입니다. 둘 다 생략하면 콘솔에 경고만 남습니다.
- `type: 'json'` 인데 응답이 비어 있으면 `null`, JSON 이 아니면 `onFailure` 로 갑니다.

## UWA.Data.request

`UWA/Data` 의 `UWA.Data.request(url, options)` 도 옵션 형식이 거의 같습니다 (`method`, `type`, `data`, `headers`, `timeout`, `onComplete(data, headers)`, `onFailure`, `onTimeout`, `onCancel`).

::: warning 3DSpace 호출에 직접 쓰지 않습니다
- 출처(origin)가 다른 주소를 호출하면 자동으로 프록시(`ajax`)를 거치도록 바뀝니다. 프록시 주소의 기본값이 3DSpace 와 관계없는 주소라서(2025 는 `uwa.netvibes.com`, 2026 은 호스트 이름이 빠진 주소), 프록시를 따로 설정하지 않은 화면에서는 요청이 실패합니다.
- 같은 GET 요청이 동시에 여러 번 나가면 하나로 합쳐집니다(`useMergeRequest`). 이때 한쪽에서 `cancel` 하면 다른 쪽도 취소될 수 있습니다.
- WAFData 가 내부에서 프록시 경로가 필요할 때만 이것을 씁니다.
:::
