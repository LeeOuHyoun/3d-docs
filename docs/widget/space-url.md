# 3DSpace 주소와 SecurityContext <Badge type="info" text="원본 분석" />

3DSpace REST 를 호출하려면 세 가지가 필요합니다. 위젯이 속한 **플랫폼 id**, 그 플랫폼의 **3DSpace 주소**, 요청 헤더에 넣을 **보안 컨텍스트(SecurityContext)** 입니다. 이 페이지는 그 순서를 정리합니다. 호출 자체는 [서버 호출 (WAFData)](/uwa/request) 에 있습니다.

샘플: [WidgetSample.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/WidgetSample/WidgetSample.js) 의 `getSpaceUrl`, `loadSecurityContexts`

## 한눈에 보기

```js
const platformId = widget.getValue('x3dPlatformId');

getSpaceUrl(platformId)
  .then(function (spaceUrl) { return getSecurityContext(spaceUrl, platformId); })
  .then(function (ctx) {
    WAFData.authenticatedRequest(ctx.spaceUrl + '/resources/v1/modeler/documents', {
      type: 'json',
      headers: { SecurityContext: ctx.securityContext },
      onComplete: function (data) { ... }
    });
  });
```

| 단계 | 얻는 것 | 방법 |
| --- | --- | --- |
| 1 | 플랫폼 id | `widget.getValue('x3dPlatformId')` |
| 2 | 3DSpace 주소 | `i3DXCompassPlatformServices.getServiceUrl({ serviceName: '3DSpace', platformId })` |
| 3 | SecurityContext 목록과 기본값 | `GET <3DSpace>/resources/modeler/pno/person?current=true&select=preferredcredentials&select=collabspaces` |
| 4 | 사용할 SecurityContext | 위젯 설정에 저장한 값 → 기본 보안 컨텍스트 → 목록의 첫 번째 |

예제의 `getSpaceUrl` 은 아래 "서버 주소" 절에 있는 함수입니다. `getSecurityContext` 는 3 ~ 4 단계를 처리해 `{ spaceUrl, securityContext }` 를 반환하는 함수이고, 만드는 방법은 아래 "SecurityContext" 절에 있습니다.

이 순서를 묶어 둔 보조 모듈이 [위젯 보조 함수 모음 (WidgetUtils)](/widget/utils) 입니다. `WidgetUtils.get('/resources/...')` 한 줄이 1 ~ 4 단계와 요청을 대신합니다. OOTB 모듈이 아니라 이 저장소에서 제공하는 파일입니다.

## 플랫폼 id

| 방법 | 값 |
| --- | --- |
| `widget.getValue('x3dPlatformId')` | 이 위젯이 속한 플랫폼. 대시보드가 넣어 줌 |
| `PlatformAPI.getWidgetTenant()` | 위와 같음 |
| `PlatformAPI.getTenant()` | 대시보드 전체의 현재 테넌트 |
| `WidgetServices.getTenantID()` | `x3dPlatformId` → 서버가 넣은 값 → 인자 |

- 온프레미스 환경의 플랫폼 id 는 보통 `OnPremise` 입니다. OOTB 의 Compass 코드도 플랫폼 id 가 `OnPremise` 인지로 온프레미스를 판단합니다. ENOVIA 위젯 일부는 `x3dPlatformId` 를 `defaultValue="OnPremise"` 로 선언하고, ENOCharacteristicsApp 은 값이 없으면 `'OnPremise'` 를 씁니다.
- 값이 없으면 `getServiceUrl` 에 `platformId` 를 넣지 않습니다. 그러면 모든 플랫폼의 주소를 배열로 받습니다.

## 서버 주소 (3DSpace)

```js
function getSpaceUrl(platformId) {
  const fallback = WebappsUtils.getWebappsBaseUrl().replace(/webapps\/?$/, '');
  return new Promise(function (resolve) {
    let done = false;
    function finish(url) {
      if (!done) {
        done = true;
        resolve(String(url).replace(/\/$/, ''));
      }
    }
    setTimeout(function () { finish(fallback); }, 5000);
    CompassServices.getServiceUrl({
      serviceName: '3DSpace',
      platformId: platformId || undefined,
      onComplete: function (result) {
        const url = Array.isArray(result) ? (result[0] && result[0].url) : result;
        finish(url || fallback);
      },
      onFailure: function () { finish(fallback); }
    });
  });
}
```

| 방법 | 대시보드 안 | 단독 실행 | 비고 |
| --- | --- | --- | --- |
| `CompassServices.getServiceUrl` | 주소 | 콜백이 호출되지 않을 수 있음 | 표준. [Compass 서비스](/widget/compass-services#getserviceurl) |
| `CompassServices.getPlatformServices` | 서비스 주소 객체 | 위와 같음 | 3DSwym 등도 같이 필요할 때 |
| `WidgetServices.get3DSpaceUrlAsync` | 주소 | 10 초 뒤 `<protocol>//<hostname>/3DSpace` | 계산값은 포트가 빠짐. [WidgetServices](/widget/widget-services#get3dspaceurlasync) |
| webapps 주소에서 계산 | 3DSpace 가 아니라 대시보드의 webapps 주소가 나올 수 있음 | 위젯이 3DSpace webapps 에 있으면 정확 | 위 코드의 `fallback` |

::: warning 단독 실행에서 getServiceUrl
Compass 는 My Apps 주소를 알아야 플랫폼 목록을 요청합니다. 대시보드 밖에서는 이 주소가 없어서 `onComplete` 도 `onFailure` 도 호출되지 않고 계속 기다립니다. 위 코드처럼 시간 제한과 대체값을 둡니다. ENOVIA 의 WidgetServices 도 10 초 제한을 둡니다.
:::

## SecurityContext

보안 컨텍스트(SecurityContext)는 `ctx::<역할>.<조직>.<협업 공간>` 형식의 문자열입니다. 여기서 역할은 그 협업 공간에서 쓰는 3DSpace 역할의 내부 이름(예: `VPLMProjectLeader`)이고, 플랫폼이 부여하는 앱 역할(`getGrantedRoles`)과는 다릅니다. 3DSpace REST 요청 헤더 `SecurityContext` 에 넣습니다.

### 목록과 기본 보안 컨텍스트 받기

```js
WAFData.authenticatedRequest(spaceUrl + '/resources/modeler/pno/person?current=true&select=preferredcredentials&select=collabspaces' + (platformId ? '&tenant=' + encodeURIComponent(platformId) : ''), {
  type: 'json',
  headers: { Accept: 'application/json' },
  onComplete: function (person) { ... },
  onFailure: function (error) { ... },
  onPassportError: function (error) { ... }
});
```

응답은 아래와 같습니다.

```json
{
  "name": "<로그인 아이디>",
  "preferredcredentials": {
    "role": { "name": "<역할>" },
    "organization": { "name": "<조직>" },
    "collabspace": { "name": "<협업 공간>" }
  },
  "collabspaces": [
    {
      "name": "<협업 공간>",
      "title": "<협업 공간 표시 이름>",
      "couples": [
        { "organization": { "name": "<조직>", "title": "<조직 표시 이름>" }, "role": { "name": "<역할>", "nls": "<역할 표시 이름>" } }
      ]
    }
  ]
}
```

```js
function toContext(role, org, cs) {
  return 'ctx::' + role + '.' + org + '.' + cs;
}

const list = [];
person.collabspaces.forEach(function (cs) {
  cs.couples.forEach(function (c) {
    list.push(toContext(c.role.name, c.organization.name, cs.name));
  });
});
const p = person.preferredcredentials;
const preferred = p && p.role ? toContext(p.role.name, p.organization.name, p.collabspace.name) : null;
```

- 목록은 협업 공간 × (조직, 역할) 조합입니다. 화면 표시에는 `title`, `role.nls` 를 씁니다.
- `select` 는 필요한 것만 넣습니다. ENOVIA 코드는 둘을 함께 받는 형태를 주로 쓰고, `select=preferredcredentials` 나 `select=collabspaces` 하나만 받기도 합니다.
- `preferredcredentials` 는 비어 있는 객체일 수 있습니다. ENOVIA 코드도 `Object.keys(...).length > 0` 를 확인합니다.
- `tenant` 파라미터는 WidgetServices 가 플랫폼 id 가 있을 때 붙입니다. 3DSpace 가 여러 플랫폼을 서비스하는 환경에서 필요한 것으로 보입니다. <Badge type="danger" text="검증 필요" />

### 기본 보안 컨텍스트만 받기

```js
WAFData.authenticatedRequest(spaceUrl + '/resources/pno/person/getsecuritycontext', {
  type: 'json',
  onComplete: function (res) {
    let sc = res.SecurityContext;
    if (sc && sc.indexOf('ctx::') !== 0) { sc = 'ctx::' + sc; }
  }
});
```

`{ SecurityContext: '...' }` 를 반환합니다. 값 앞에 `ctx::` 가 없을 수도 있으므로 위 코드처럼 확인해서 붙입니다. OOTB 의 [SecurityContextServices.getSecurityContext](/widget/widget-services#securitycontextservices) 도 이 방법을 씁니다.

### 사용할 SecurityContext 고르기

| 순서 | 값 | 이유 |
| --- | --- | --- |
| 1 | 위젯 설정에 저장한 값 (목록에 있을 때만) | 사용자가 위젯마다 고른 값 |
| 2 | `preferredcredentials` (목록에 있을 때만) | 사용자가 기본으로 정해 둔 보안 컨텍스트 |
| 3 | 목록의 첫 번째 | 위의 두 값을 쓸 수 없을 때. ENOVIA 코드도 마지막에는 이 값을 씀 |

DELPPWServices 등 ENOVIA 앱은 이 목록을 `list` 설정 항목으로 만들어 사용자가 고르게 합니다. 이름은 앱마다 다릅니다 (`Credentials`, `xPref_CREDENTIAL`, `securityContext`, `pad_security_ctx` ...). 내 위젯은 하나를 정해 씁니다.

```js
widget.addPreference({
  name: 'securityContext',
  type: 'list',
  label: 'prefSecurityContext',
  options: list.map(function (v) { return { value: v, label: v }; }),
  defaultValue: chosen
});
```

::: warning 저장된 값이 목록에 있는지 확인합니다
사용자에게 할당된 보안 컨텍스트가 바뀌거나 다른 플랫폼에서 위젯을 복사하면 저장된 SecurityContext 가 더 이상 유효하지 않을 수 있습니다. 목록에 없으면 버리고 기본 보안 컨텍스트를 씁니다. ENOVIA 의 `getValidSecurityContext` 도 `widgetIsPinned: true` 를 주면 같은 확인을 합니다.
:::

## 요청에 쓰기

```js
WAFData.authenticatedRequest(spaceUrl + '/resources/v1/modeler/documents/<id>', {
  type: 'json',
  headers: { SecurityContext: securityContext },
  onComplete: function (data) { ... },
  onFailure: function (error, data) { ... }
});
```

- 쓰기 요청(POST / PUT / DELETE)에는 CSRF 토큰도 필요합니다 ([CSRF 토큰](/uwa/request#csrf-토큰-3dspace-쓰기-요청)).
- Promise 로 감쌀 때 `onPassportError` 를 넣지 않으면 로그인 세션이 만료됐을 때 Promise 가 끝나지 않습니다 ([Promise 로 감싸기](/uwa/request#promise-로-감싸기)).
