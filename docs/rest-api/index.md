# 3DSpace REST API 공통 규칙 <Badge type="info" text="원본 분석" />

3DSpace 서버는 `/resources/...` 아래에 REST 서비스를 제공합니다. ENOVIA 화면 코드는 대부분 이것을 `WAFData.authenticatedRequest` 로 호출합니다. 이 페이지는 **화면 코드가 실제로 보내는 헤더, 파라미터, 본문, 응답 모양**을 정리합니다. 호출 함수 자체는 [서버 호출 (WAFData)](/uwa/request) 을 봅니다.

샘플: [WidgetSample.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/WidgetSample/WidgetSample.js) (WAFData.authenticatedRequest 감싸기), [02_drag_drop.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/EventsSample/02_drag_drop.html) (SecurityContext 헤더로 REST 호출)

## URL 구성

```
<3DSpace 주소>/resources/v1/modeler/<서비스>/<경로>?tenant=<플랫폼 id>&<파라미터>
```

| 부분 | 얻는 곳 |
| --- | --- |
| 3DSpace 주소 | 위젯: `i3DXCompassPlatformServices.getServiceUrl({ serviceName: '3DSpace', platformId, onComplete })` ([getServiceUrl](/widget/compass-services#getserviceurl)). 3DSpace 안의 페이지: 현재 주소에서 `/webapps/` 앞부분 |
| 플랫폼 id | `widget.getValue('x3dPlatformId')`. 온프레미스는 `'OnPremise'` 를 기본값으로 쓰는 코드가 많음 |
| `tenant=` | 많은 코드가 붙입니다. 온프레미스에서는 생략해도 되는 것으로 보입니다 <Badge type="danger" text="검증 필요" /> |

## 두 가지 계열

응답 모양에 따라 크게 두 계열로 나뉩니다. 대부분 `/resources/v1/modeler/` 아래에 있고, A 계열의 e6w 만 `/resources/v2/e6w/` 아래에 있습니다. A 는 ENOVIA 위젯의 공용 데이터 모듈 Foundation(`DS/Foundation2`)이 읽고 쓰는 모양이라 Foundation 형식이라고 부릅니다.

| 계열 | 서비스 예 | 응답 | 쓰기 CSRF |
| --- | --- | --- | --- |
| **A. Foundation 형식** | `documents`, `tasks`, `routes`, `meetings`, `subscriptions`, `projects`, `workspaces`, `v2/e6w/service/*` | `{ success, csrf, data: [{ id, type, dataelements, relateddata }] }` | 본문의 `csrf` 또는 헤더 |
| **B. ds 접두어 서비스** | `dseng`, `dslib`, `dsprcs`, `dspfl`, `dsmfg`, `dswo`, `dscstr` ... | `{ totalItems, member: [...] }` | 헤더 `ENO_CSRF_TOKEN` |

B 계열은 경로가 `dslib/dslib:Class/{id}` 처럼 `서비스/서비스:리소스` 모양이고, 기능 호출은 `서비스/invoke/서비스:함수` 모양입니다.

- `v3/e6w/service/*` 는 `dataelements` 없이 `data[i].name` 처럼 읽습니다 → [e6w 버전과 주소](/rest-api/e6w#버전과-주소)
- `modeler/dslc` (성숙도, 개정, 소유자 변경) 는 A, B 어느 모양도 아닙니다 → [성숙도 변경, 개정](/rest-api/lifecycle)

## 헤더

| 헤더 | 필수 | 값 | 설명 |
| --- | --- | --- | --- |
| `SecurityContext` | 대부분 O | `ctx::역할.조직.협업 공간` | [보안 컨텍스트](/rest-api/security-context) |
| `ENO_CSRF_TOKEN` | 쓰기 O | CSRF 토큰 값 | POST, PUT, PATCH, DELETE. A 계열은 본문으로 대신할 수 있음 |
| `Content-Type` | 본문 있을 때 | `application/json` | `$ids=` 같은 form 본문은 `application/x-www-form-urlencoded`. 일부 코드는 `application/ds-json` |
| `Accept` | - | `application/json` | |
| `Accept-Language` | - | `widget.lang` | `typeNLS`, `stateNLS` 같은 번역 값의 언어 |
| `DS-Change-Authoring-Context` | 상황 | `pid:<CA id>` | 변경 컨텍스트로 작업(Work Under)할 때. 작업할 CA(변경 실행, `Change Action`)를 먼저 골라 두고 고치는 것 |
| `DS-Configuration-Authoring-Context` | 상황 | `pid:<Evolution id>` | 고친 내용에 적용할 구성 유효성(Evolution)을 먼저 정해 두고 작업할 때 |
| `DS-API-Version` | - | REST 의 마이너 버전. 예 `2.0` | DELPPWWebServices 가 버전을 지정한 호출에만 붙임 |

CSRF 토큰 받는 법은 [서버 호출 - CSRF 토큰](/uwa/request#csrf-토큰-3dspace-쓰기-요청) 을 봅니다. 응답 `csrf` 는 `{ name: 'ENO_CSRF_TOKEN', value: '...' }` 모양이라 `headers[res.csrf.name] = res.csrf.value` 로 넣는 코드도 있습니다.

::: tip A 계열은 본문에 csrf 를 넣습니다
Foundation, DocumentManagement 는 헤더 대신 **요청 본문 최상위에 `csrf` 객체**를 넣습니다. 응답에도 새 `csrf` 가 오고, 받을 때마다 보관한 값을 새 값으로 바꿉니다.

```json
{ "csrf": { "name": "ENO_CSRF_TOKEN", "value": "<토큰>" }, "data": [ ... ] }
```
:::

## 응답 형식 A (Foundation 형식)

```json
{
  "success": true,
  "csrf": { "name": "ENO_CSRF_TOKEN", "value": "<토큰>" },
  "data": [
    {
      "id": "<physicalid>",
      "type": "Document",
      "cestamp": "<변경 스탬프>",
      "dataelements": {
        "name": "DOC-0001",
        "title": "도면 설명서",
        "revision": "A",
        "state": "IN_WORK",
        "stateNLS": "작업 중",
        "typeNLS": "문서",
        "policy": "Document Release",
        "modified": "...",
        "originated": "..."
      },
      "relateddata": {
        "files": [ { "id": "<file id>", "dataelements": { "title": "a.pdf" } } ],
        "ownerInfo": [ { "dataelements": { "name": "<로그인 아이디>", "firstname": "...", "lastname": "..." } } ]
      }
    }
  ],
  "definitions": [ ... ]
}
```

| 키 | 설명 |
| --- | --- |
| `success` | 성공 여부. **HTTP 200 이어도 `false` 일 수 있음** |
| `csrf` | 다음 쓰기 요청에 쓸 토큰 |
| `data[]` | 객체 배열. 한 개를 요청해도 배열 |
| `data[].id` | 객체의 `physicalid` (16 진수 32 자리 id) |
| `data[].dataelements` | 속성. 키 이름은 서비스마다 다름 |
| `data[].relateddata` | 관련 객체(파일, 소유자, 부모 등). `{ 관계이름: [ 같은 모양의 객체 ] }`. `$include=` 로 고름 |
| `data[].cestamp` | 변경 스탬프. 조회한 뒤 다른 사람이 고쳤는지 서버가 검사할 때 쓰는 값 |
| `definitions` | `$definition=true` 일 때 필드 정의 |
| `error` | 실패했을 때의 오류 메시지 |

OOTB 위젯이 자주 읽는 `relateddata` 키(많이 읽는 순서): `files`, `lockerInfo`, `ownerInfo`, `referenceDetails`, `originatorInfo`, `route`, `tasks`, `assignees`, `versions`, `parents`, `attendees`, `coowners`.

## 응답 형식 B (ds 서비스)

```json
{
  "totalItems": 1,
  "member": [
    { "id": "<physicalid>", "type": "VPMReference", "name": "...", "title": "...", "revision": "A", "cestamp": "..." }
  ]
}
```

- 항목 키는 `$mask` 에 따라 달라집니다.
- 단건 조회도 `member[0]` 으로 읽습니다.

## 쿼리 파라미터

| 파라미터 | 계열 | 예 | 설명 |
| --- | --- | --- | --- |
| `$fields` | A, B | `$fields=none,title`, `$fields=all,!image` | 받을 속성. `none` 은 기본 속성을 받지 않음, `!이름` 은 그 속성만 제외 |
| `$include` | A | `$include=versions`, `$include=none,files,ownerInfo` | 같이 받을 `relateddata` |
| `$mask` | B | `$mask=dslib:LibraryDetailsMask` | 미리 정의된 속성 묶음 |
| `$ids` | A | 본문 `$ids=id1,id2` | 여러 개 조회. URL 길이 때문에 **POST + form 본문**으로 보냄 |
| `$top`, `$skip` | B | `$top=1000` | 받을 개수, 건너뛸 개수 (페이지 나누기) |
| `$searchStr` | B | `.../search?$searchStr=브라켓` | 검색어. 검색 엔드포인트(`.../search`)에서 씀 |
| `$depth` | B | `$depth=20` | 구조를 몇 단계까지 전개할지 |
| `$filter` | - | `$filter=dimensionName+eq+Length` | 결과를 거르는 조건 |
| `$definition` | A | `$definition=true` | 필드 정의 같이 받기 |
| `$terse` | A | `$terse=true` | 응답 줄이기. 응답에 같은 객체가 여러 번 나오면 두 번째부터 `dataelements` 를 빼고 보내는 옵션으로 보입니다 <Badge type="danger" text="검증 필요" />. Foundation2 는 `dataelements` 가 없는 객체를 같은 `id` 로 먼저 받은 객체의 값으로 채웁니다. CollaborativeTasks, InstantMessagingW 가 `tasks` 에 붙임 |
| `e6w-lang`, `e6w-timezone` | A | `e6w-lang=ko` | 언어, 시간대 ([시간대](/widget/i18n-preferences#시간대)). Foundation2 는 `$language`, `$timezone` 로 바꿔 보냄 |

## 쓰기 본문 A

```json
{
  "csrf": { "name": "ENO_CSRF_TOKEN", "value": "<토큰>" },
  "data": [
    {
      "id": "<기존 객체 id>",
      "updateAction": "MODIFY",
      "dataelements": { "title": "새 제목" },
      "relateddata": {
        "parents": [ { "id": "<부모 id>", "updateAction": "CONNECT" } ]
      }
    }
  ]
}
```

| `updateAction` | 뜻 |
| --- | --- |
| `CREATE` | 새로 만들기. `id` 대신 `tempId` (`'temp_' + 시각 + 난수`) 를 넣고 `type` 을 줌 |
| `MODIFY` | 바뀐 `dataelements` 만 보냄 |
| `DELETE` | 삭제 |
| `CONNECT` | 기존 객체를 관계로 연결 |
| `DISCONNECT` | 연결 해제 (객체는 남음) |
| `REVISE` | 파일 새 버전 (documents 의 `files`) |
| `NONE` | 그 객체는 바꾸지 않음. 하위 `relateddata` 만 바꿀 때 부모에 씀 |

- 메서드: Foundation2 는 객체 하나를 고칠 때 `PUT <서비스>/{id}`, 여러 개거나 생성이면 `POST <서비스>` 로 보냅니다.
- 삭제는 `DELETE <서비스>/{id}` 에 본문 `{ "csrf": ... }` 를 넣습니다.

## 쓰기 본문 B

ds 서비스는 대개 `items` 배열과 **참조 객체**를 씁니다. `items` 로 감싸지 않는 서비스도 있습니다 (아래 목록).

```json
{
  "items": [
    {
      "title": "...",
      "dsmfg:MfgItem": {
        "source": "<3DSpace 주소>",
        "type": "...",
        "identifier": "<physicalid>",
        "relativePath": "/resources/v1/modeler/dsmfg/dsmfg:MfgItem/<physicalid>"
      }
    }
  ]
}
```

- 참조 객체 `{ source, type, identifier, relativePath }` 는 다른 객체를 가리킬 때 씁니다. `source` 에 넣는 값은 서비스마다 다릅니다. TerminologySelector 는 3DSpace 주소를 넣고, DELWKOModelServices 는 요청에 따라 문자열 `'3DSpace'` 를 그대로 넣거나 주소에서 `3DSpace` 를 뺀 값을 넣습니다.
- `items` 를 쓰지 않는 예
  - 분류 지정 / 해제(IssueServices, `POST` `dslib:ClassifiedItem`): `{ ClassID, ObjectsToClassify: [참조 객체] }`. 해제는 `ObjectsToDeclassify`
  - 분류 속성 수정(IssueServices, `PATCH`): 고칠 속성과 `cestamp` 를 담은 객체 하나
  - 연결 / 해제(TerminologySelector, `PATCH` `dsbsd:.../invoke/dsbsd:attach`, `detach`): 참조 객체의 배열
  - 작업 지시 만들기(DELWKOModelServices, `POST` `dswo/workorder/fromprocess`): 항목의 배열. 같은 모듈의 `invoke/dswo:CreateWorkOrderFromProcess` 는 `items` 로 감쌈
- 수정은 `PATCH <리소스>/{id}` 로 보내고, 본문에 조회 때 받은 `cestamp` 를 넣습니다 (IssueServices `setClassificationAttributes`).
- 헤더에 `ENO_CSRF_TOKEN` 을 넣습니다.

## 오류

| 상황 | 받는 곳 | 모양 |
| --- | --- | --- |
| HTTP 오류 (4xx, 5xx) | `onFailure(error, data)` | 상태 코드는 `error.message` 문자열 안에만 있음 ([서버 호출 - 주의](/uwa/request#주의)). `data` 는 응답 본문. JSON 이면 `error` 키가 있는 경우가 많고, `data.error.errorCode` 로 원인을 구분하기도 함 (문서 이름이 겹치면 `'nameNotUnique'`) |
| A 계열 처리 실패 (HTTP 200) | `onComplete(res)` | `res.success === false`, `res.error` 에 오류 메시지 |
| A 계열 항목별 오류 | `onComplete(res)` | `res.data[i].updateMessage`, `res.data[i].updateSuccessful` |
| 로그인 세션 만료 | `onPassportError(error)` | `onFailure` 는 호출되지 않음 ([서버 호출](/uwa/request#promise-로-감싸기)) |
| 라이선스 오류 (403 `license_error`) | `DS/PubSub/PubSub` 의 `license:error` 이벤트 | `onFailure`, `onPassportError` 둘 다 호출되지 않음 |

::: warning onComplete 에서도 success 를 확인합니다
A 계열은 실패해도 HTTP 200 으로 오는 경우가 있습니다. 이때는 `onFailure` 가 아니라 `onComplete` 가 호출되므로, `onComplete` 안에서 `res.success` 를 먼저 봅니다. ENXMeetingMgmt 같은 OOTB 위젯도 이렇게 합니다.
:::

## 공통 호출 함수 예

```js
function spaceRequest(spaceUrl, path, options) {
  options = options || {};
  return new Promise(function (resolve, reject) {
    const headers = Object.assign({
      Accept: 'application/json',
      'Content-Type': 'application/json',
      SecurityContext: options.securityContext
    }, options.headers);
    if (options.csrf) { headers.ENO_CSRF_TOKEN = options.csrf; }
    WAFData.authenticatedRequest(spaceUrl + path, {
      method: options.method || 'GET',
      type: 'json',
      headers: headers,
      data: options.body ? JSON.stringify(options.body) : undefined,
      onComplete: function (res) {
        if (res && res.success === false) { reject(res); return; }
        resolve(res);
      },
      onFailure: function (error, data) { reject({ error: error, data: data }); },
      onPassportError: function (error) { reject({ error: error }); }
    });
  });
}
```

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [보안 컨텍스트 (SecurityContext)](/rest-api/security-context) | `SecurityContext` 값 얻기 |
| [엔드포인트 목록](/rest-api/catalog) | OOTB 앱이 호출하는 3DSpace REST 경로 표 |
| [문서 (modeler/documents)](/rest-api/documents) | 가장 많이 쓰는 `modeler/documents` 상세 |
| [성숙도 변경, 개정 (lifecycle)](/rest-api/lifecycle) | 상태 그래프, promote / demote, dslc, 개정, 소유자 변경, OOTB 성숙도 창 |
| [타입, 속성 정보 (dictionary)](/rest-api/dictionary) | 타입, 속성 이름 번역, 하위 타입, 타입의 속성 목록, 객체 속성 읽기 |
| [객체 정보, 사람과 객체 찾기 (e6w)](/rest-api/e6w) | ObjectInfo, PersonSearch, ObjectSearch, 서버 설정 값, Foundation 이 감싸는 방식 |
| [관계 탐색 (enorelnav)](/rest-api/navigate) | 사용처(상위), 하위, 첨부 객체 받기, 관계 패턴, 개수만 받기 |
