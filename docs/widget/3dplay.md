# 3D / 2D 미리 보기 (3DPlay) <Badge type="info" text="원본 분석" />

`DS/3DPlayHelper/3DPlayHelper` 로 위젯 안의 요소에 3DPlay 뷰어를 만들어 부품(3D), 도면(2D), 문서 파일을 보여 줍니다. OOTB 의 속성 패널(EditPropWidget), 검색 결과(SNResultUX), 첨부 미리 보기도 같은 방식을 씁니다. 3DPlay 앱의 전체 기능이 필요하면 [TransientWidget](/widget/transient-widget) 으로 3DPlay 앱(`X3DPLAW_AP`)을 엽니다.

샘플: [3DPlaySample.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/WidgetSample/3DPlaySample.html) (physicalid 로 미리 보기, 닫기, 3DPlay 앱으로 열기). 3DSpace 주소, 플랫폼 id, 창 열기를 대시보드가 맡으므로 3DDashboard 에 등록한 위젯에서만 확인할 수 있습니다.

## 방법 고르기

| 방법 | 화면이 뜨는 곳 | 쓰는 OOTB 앱 |
| --- | --- | --- |
| `DS/3DPlayHelper/3DPlayHelper` (`Player3DPlayWeb`) | 내 위젯 안의 요소 | EditPropWidget, SNResultUX, ENOAttachmentsPreviewWebInWin, FolderEditor <Badge type="warning" text="2026" /> |
| `3DPlayHelper/3DPlaySyndication.html` iframe | 내 위젯 안의 iframe | DocumentPreview |
| TransientWidget 로 3DPlay 앱(`X3DPLAW_AP`) 열기 | 대시보드의 창. 3DPlay 앱 전체 기능 | DMUPlayMarker, CAT3DAnnotationUtils |

## 미리 보기 만들기

3DSpace 객체를 3DPlay 입력(asset)으로 만듭니다.

<<< @/../WidgetSample/3DPlaySample.html#asset{js}

컨테이너 요소와 입력을 전달해 3DPlay 뷰어를 만듭니다. 다른 객체로 바꿀 때는 먼저 만든 뷰어를 정리하고 새로 만듭니다 (EditPropWidget 과 같은 순서).

<<< @/../WidgetSample/3DPlaySample.html#create{js}

`closePreview` 는 만들어 둔 뷰어의 `dispose()` 를 호출하고 요소를 비웁니다. 닫기 버튼도 같은 함수를 호출합니다.

<<< @/../WidgetSample/3DPlaySample.html#close{js}

- `DS/3DPlayHelper/3DPlayHelper` 는 함수 `Player3DPlayWeb` 을 반환합니다. 같은 이름의 전역 함수이기도 합니다. 함수가 객체를 반환하므로 OOTB 처럼 `new` 를 붙여도, 붙이지 않아도 결과가 같습니다.
- 객체는 바로 반환되지만 실제 화면(experience)은 비동기로 만들어집니다. 화면을 다루는 코드는 `ExperienceReady` 콜백 뒤에 둡니다.
- 3DSpace 주소(`serverurl`)는 [3DSpace 주소와 SecurityContext](/widget/space-url#서버-주소-3dspace) 의 방법으로 얻습니다 (샘플의 `getSpaceUrl`).

### 파라미터

| 키 | 설명 |
| --- | --- |
| `container` | 화면을 넣을 요소 또는 요소 id |
| `input` | 볼 대상 `{ asset, usage, experience }`. `experience` 는 타입과 상관없이 화면을 직접 지정할 때만 씀. 파일 주소 문자열 하나만 전달해도 됨 (`provider: 'FILE'` 로 바뀜) |
| `options` | 불러오는 방식, 콜백, 스플래시 ([options](#options)) |
| `ctx` | 한 화면에 3DPlay 가 여럿일 때 이벤트(`DS/CoreEvents/Events`)를 구분하는 컨텍스트 id. 없으면 `options.ctx`, 그것도 없으면 새로 만듦 |
| `lang` | 언어. 없으면 `widget.lang` |

### input.asset (3DSpace 객체)

| 키 | 필수 | 값 |
| --- | --- | --- |
| `provider` | O | `'EV6'`. `'3DSPACE'`, `'EV5'`, `'GEOVIA'` 도 같은 규칙으로 처리 |
| `physicalid` | O | 객체의 physicalid (문자열) |
| `serverurl` | O | 3DSpace 주소 (문자열) |
| `dtype` | 권장 | 타입 이름. 이 값에 따라 열리는 화면이 정해짐 ([타입별로 열리는 화면](#타입별로-열리는-화면)). 없으면 `DeFaUltDtYpE` 로 바뀌어 3D 화면으로 열림 |
| `tenant` | 권장 | 플랫폼 id (`widget.getValue('x3dPlatformId')`) |
| `contextId` | - | SecurityContext. EditPropWidget 은 앱 설정에서 고른 값을 넣음 |
| `requiredAuth`, `requestsOptions` | - | OOTB 는 `'passport'`, `{ authentication: 'passport' }` |

- `physicalid` 나 `serverurl` 이 비었거나 문자열이 아니면 `BadUrl` 오류가 발생합니다 (3DPlayInputPreProcessor).
- 다른 provider: `'FILE'` (`filename` 에 파일 주소. `format` 이 없으면 확장자로, 확장자도 없으면 3dxml 로 봄), `'BUFFER'` (`dataFormat` 필수), `'3DSwym'`, `'3DDrive'` 등. ENODODisplay 는 파생 문서를 `provider: '3DSPACE'` 와 `mimetype`, `doticketurl` 로 보여 줍니다.

### input.usage

| 값 | 열리는 화면 |
| --- | --- |
| `'preview'` | 가벼운 미리 보기 (3D 는 `3DPlayModelViewer`). EditPropWidget, SNResultUX, FolderEditor 가 씀 |
| 없음 또는 `'collaborate'` | 기본 화면 (3D 는 `3DPlayCollaborativeExperience`) |
| `'NR'`, `'SimReview'` | 시뮬레이션용 화면 |
| `'3DSwYm'`, `'3DWhiteboard'` | 요소 안에 `3DPlaySyndication.html` iframe 을 만들어 그 안에서 띄움 |

### 타입별로 열리는 화면

| `dtype` | `usage: 'preview'` | 기본 |
| --- | --- | --- |
| `VPMReference`, `VPMRepReference`, `CATPart`, `CATProduct`, `3DShape` | 3DPlayModelViewer | 3DPlayCollaborativeExperience |
| `CATDrawing` | 3DPlay2DExperiencePreview | 3DPlaySVGExperienceForDrawing |
| `DIFSheet`, `DIFLayout` | 3DPlayUDLExperiencePreview | 3DPlayUDLExperience |
| `Document`, `DOCUMENTS` | 문서에 든 파일의 형식에 맞는 화면. 파일이 없거나 여러 개면 오류 | 같음 |
| 목록에 없는 타입 | 3DSpace 에서 부모 타입을 찾아 그 타입의 화면을 엶 (`asset.tenant` 필요) | 같음 |

표는 SupportList 의 일부입니다. 볼 수 있는 타입인지 미리 알고 싶으면 [볼 수 있는지 먼저 확인하기](#볼-수-있는지-먼저-확인하기) 를 봅니다.

### options

| 키 | 값 | 설명 |
| --- | --- | --- |
| `loading` | `'autoplay'` | 스플래시를 누르지 않고 바로 불러옴. OOTB 대부분 |
| `loading` | 없음 | 스플래시(3DPlay 로고)를 보이고 누르면 불러옴 |
| `loading` | `'preload'` | 스플래시를 둔 채 화면을 미리 만듦 <Badge type="danger" text="검증 필요" /> |
| `callbacks` | `{ experience: {...}, asset: {...} }` | [이벤트](#이벤트-options-callbacks) |
| `splashscreen` | `{ customLogoSrc, customAppName, customBgColor, logoDisplay, custom }` | 스플래시 모양. `custom` 은 HTML 문자열이나 요소 |
| `tenant` | 플랫폼 id | `asset.tenant` 가 없을 때 대신 씀. SNResultUX 가 넣음 |
| `ctx` | 컨텍스트 id | 최상위 `ctx` 와 같음 |

## 컨테이너 요소

3DPlay 는 받은 요소 안에 스플래시와 화면을 넣습니다. 요소에 크기가 있어야 합니다. OOTB(EditPropWidget)는 컨테이너 요소에 `position: relative; width: 100%; height: 100%` 를 주고 부모에서 높이를 정합니다. 샘플은 `position: relative; height: 420px` 입니다.

## 반환받은 객체

| 메서드 | 설명 |
| --- | --- |
| `isReady()` | `ExperienceReady` 뒤 `true`. 만든 지 10 초가 지나면 준비와 상관없이 `true` 가 됨 |
| `getExperience()` | experience 객체. 준비 전에는 `undefined` |
| `getCtx()` | 컨텍스트 id. 2025 는 experience 가 생긴 뒤에만 값이 있음 |
| `load({ input, options })` | 다른 대상으로 바꾸기 ([바꾸기와 닫기](#다른-객체로-바꾸기와-닫기)) |
| `loadAsset(input, { clearSceneGraph })` | 지금 화면에 대상을 추가로 불러옴 (XCT3DPlayIntegratability 가 씀). 둘째 인자에 `true` / `false` 를 전달하는 이전 방식은 콘솔에 경고가 남음 |
| `removeAsset(대상)` | 불러온 대상을 화면에서 제거 (experience 의 `remove` 를 호출) |
| `informActiveState(true 또는 false)` | 화면이 보이는지 3DPlay 에 알림. 3DPlay 는 자기 패널을 보이거나 숨기고 `3DPLAY/3DPLAYPREVIEW/ENABLE` 또는 `DISABLE` 이벤트를 발행함. E6WCommonAppsLightbox 는 열 때 `true`, 닫을 때 `false` 로 호출함 |
| `dispose()` | 정리 (아래 주의) |
| `loadAnnotations({ annotation }, { clean })`, `getAnnotations()` | 주석을 불러오기, 지금 주석을 JSON 으로 받기 |

experience 객체에는 `play`, `pause`, `getScreenShot`, `clearView`, `getScenarioManager` 같은 메서드가 있지만 화면 종류마다 달라 이 페이지에서는 다루지 않습니다.

## 이벤트 (options.callbacks)

| 묶음 | 이름 | 발생하는 때와 인자 |
| --- | --- | --- |
| `experience` | `ExperienceReady` | 화면이 준비됨. 인자는 experience 객체 |
| `experience` | `ExperienceSplashScreen` | 스플래시를 만들었을 때 한 번. 인자는 스플래시 객체 |
| `experience` | `Error` | 오류 |
| `experience` | `Notif` | 알림. `{ event, msg }` (`event` 는 `'fatal'`, `'error'`, `'warning'` ...) |
| `experience` | `Dispose` | 정리될 때 |
| `asset` | `LoadingStarted` | 불러오기 시작 |
| `asset` | `LoadingProgress` | 진행. `{ model, progress }` |
| `asset` | `LoadingFinished` | 다 불러옴. `{ model, time, ctx, loadAssetInfo }` (`time` 은 ms) |
| `asset` | `LoadingError` | 실패. `{ ctx, ... }` |

- 3DPlay 는 묶음과 이름을 대문자로 바꿔 `DS/CoreEvents/Events` 의 `/<ctx>/EXPERIENCE/EXPERIENCEREADY/` 같은 이벤트로 구독합니다. 그래서 대소문자를 구분하지 않습니다. `getCtx()` 로 ctx 를 얻으면 [Events](/events/pubsub) 로 직접 구독해도 됩니다.
- 불러오기 실패는 `asset.LoadingError` 로 받습니다. OOTB 일부(SNResultUX, FolderEditor)는 `model: { LoadingError }` 도 넣지만 3DPlay 가 `MODEL/LOADINGERROR` 이벤트를 발행하지 않아 호출되지 않습니다.
- 3DPlay 는 `3DPLAYREADY`, `3DPLAYERROR`, `3DPLAYLOADINGFINISHED` CustomEvent 도 `window.top.document` 에 보냅니다 (`detail.helper`). 최상위 창의 출처가 다르면 try/catch 로 건너뛰므로 위젯에서는 콜백을 씁니다.

## 다른 객체로 바꾸기와 닫기

| 방법 | 동작 | 쓰는 OOTB 앱 |
| --- | --- | --- |
| `dispose()` → 요소 비우기 → 새로 만들기 | 가장 단순. 샘플도 이 방식 | EditPropWidget, FolderEditor |
| `load({ input, options })` | 같은 experience 로 볼 수 있으면 그 안에서 바꾸고, 아니면 정리한 뒤 같은 요소에 다시 만듦. 준비 전(`isReady()` 가 false)이면 input 만 바꿔 둠 | SNResultUX, ENOAttachmentsPreviewWebInWin |

::: warning 준비 전에 dispose() 를 호출하면 정리되지 않습니다
`dispose()` 는 `isReady()` 가 true 이고 experience 가 있을 때만 experience 를 정리합니다. 그 전에 호출하면 콘솔에 `Experience is not ready` 오류를 남기고 스플래시만 지웁니다. 사용자가 객체를 빠르게 바꾸는 화면이면 `ExperienceReady` 를 받은 뒤 다음 것을 열고, 위젯을 닫을 때도 준비가 끝난 player 만 `dispose()` 합니다.
:::

## 볼 수 있는지 먼저 확인하기

`DS/3DPlaySupport/AssetSupport` 의 `checkSupport` 로 볼 수 있는 타입인지 미리 확인합니다. OOTB 는 검색 결과(SNResultUX, W3DDriveSearchActions)에서 3D 화면을 보이기 전에 씁니다. `checkSupport` 는 `dtype` 이 아니라 `type` 을 확인하므로 `type` 에도 타입 이름을 넣습니다.

```js
require(['DS/3DPlaySupport/AssetSupport', 'DS/3DPlayHelper/3DPlayHelper'], function (AssetSupport, Player3DPlayWeb) {
  asset.type = asset.dtype;
  AssetSupport.checkSupport(asset, { usage: 'preview' }, function (supported) {
    if (supported) {
      player = new Player3DPlayWeb({ container: viewer, input: { asset: asset, usage: 'preview' }, options: { loading: 'autoplay' } });
    } else {
      viewer.setText('3D 로 볼 수 없는 타입입니다');
    }
  });
});
```

- `asset` 의 나머지 키는 `Player3DPlayWeb` 에 전달할 것과 같습니다. `type` 이 없으면 항상 `false` 입니다.
- 결과는 콜백으로 전달됩니다. 타입에 맞는 experience 를 찾으면 `true` 입니다. `requestsOptions.authentication` 이 `'passport'` 이고 `type` 이 Office 형식(DOCX, XLSX, PPTX ...)이면 바로 `false` 입니다.
- `Document` 는 파일까지 확인하지 않으므로 파일이 없어도 `true` 입니다.

## iframe 으로 띄우기 (3DPlaySyndication.html)

DocumentPreview 는 `Player3DPlayWeb` 을 직접 만들지 않고 3DPlay 전용 페이지를 iframe 으로 엽니다.

```js
const params = { input: { asset: asset }, options: { loading: 'autoplay' } };
const base = WebappsUtils.getProxifiedWebappsBaseUrl() || WebappsUtils.getWebappsBaseUrl();
UWA.createElement('iframe', {
  src: base + '3DPlayHelper/3DPlaySyndication.html?params=' + encodeURIComponent(JSON.stringify(params)),
  styles: { position: 'absolute', width: '100%', height: '100%', border: '0' }
}).inject(container);
```

- 페이지가 AmdLoader 와 UWA standalone 을 직접 불러오고, `params` 를 JSON 으로 해석해 페이지 안의 `canvas-div` 에 `Player3DPlayWeb` 을 만듭니다.
- 주소에 `autoplay=true` 를 붙이면 `loading: 'autoplay'` 와 같습니다. `params` 에 `debugplayer: true` 를 넣으면 이벤트가 발생할 때마다 콘솔에 출력합니다.
- 함수는 JSON 으로 전달할 수 없으므로 콜백을 받을 수 없습니다. 보여 주기만 할 때 씁니다.
- 부모 창에 `widget` 이 있으면 `lang`, `x3dPlatformId`, `appId` 를 iframe 쪽 widget 에 복사합니다.
- 주소는 [WebappsUtils](/amd/webapps-utils) 로 만듭니다. `getWebappsBaseUrl()` 은 끝에 `/` 가 붙어 있습니다.

## 3DPlay 앱으로 열기 (TransientWidget)

3DPlay 앱을 대시보드 창으로 열고 볼 객체를 전달합니다. 3DSpace 주소는 전달하지 않아도 됩니다.

<<< @/../WidgetSample/3DPlaySample.html#transient{js}

- `X3DPLAW_AP` 는 3DPlay 웹 앱의 앱 id 입니다 (3DPlayApp/assets/json/CAT3DPLAW_AP.idcard.json). 비슷한 `X3DPLAY_AP` 는 iOS 기기에서 3DPlay 네이티브 앱을 띄울 때 쓰는 id 입니다 (3DPlayNativePlayer).
- 3DPlay 앱(`DS/3DPlayWidget/W3DPlayPrefsCtrl`)은 `widget.getValue('X3DContentId')` 를 JSON 으로 해석해 `data` 가 있으면 그 내용을 열고 값을 지웁니다. 이미 저장된 3DPlay 내용(`W3DPlayContent` 설정)이 있으면 쓰지 않습니다.
- 3DXContent 의 키는 [3DXContent 형식](/events/drag-and-drop#_3dxcontent-형식) 을 봅니다. OOTB 는 `version: '0.1'`, `source` 에 자기 앱 id 를 넣습니다.
- DMUPlayMarker, CAT3DAnnotationUtils 는 `x3dSharedId`, `x3dPlatformId` 도 자기 위젯 값으로 같이 전달합니다. 3DPlay 앱은 `x3dPlatformId` 로 어느 플랫폼의 3DSpace 를 쓸지 정하고, `x3dSharedId` 를 메시지 주제 이름 뒤에 붙여 값이 같은 위젯끼리만 메시지를 주고받습니다 ([플랫폼이 넣어 주는 값](/widget/preferences#플랫폼이-넣어-주는-값)).
- 창 모양 옵션(`mode`, `width`, `height`)과 닫기는 [TransientWidget](/widget/transient-widget) 과 같습니다.

## 3DDashboard 밖에서 실행하기

| 기능 | 단독 실행 |
| --- | --- |
| `Player3DPlayWeb` | `widget` 이 없어도 만들어짐 (`typeof widget` 으로 확인). `serverurl`, `tenant` 는 직접 넣어야 함. 3DSpace 데이터를 passport 인증으로 읽는 부분까지 동작하는지는 확인하지 않음 <Badge type="danger" text="검증 필요" /> |
| 3DPlaySyndication.html | AmdLoader 와 UWA standalone 을 직접 불러오므로 페이지는 열림. 3DSpace 데이터를 읽는 부분까지 동작하는지는 확인하지 않음 <Badge type="danger" text="검증 필요" /> |
| TransientWidget 로 3DPlay 앱 열기 | 메시지를 받을 대시보드가 없어 아무 일도 일어나지 않음 ([동작 방식](/widget/transient-widget#동작-방식)) |
| `window.top` 으로 보내는 CustomEvent | 페이지 자신이 최상위 창이므로 그대로 발생함 |

## 3DPlay 의 다른 모듈

| 모듈 | 설명 | 직접 쓰는 경우 |
| --- | --- | --- |
| `DS/3DPlay/3DPlay` | 3DPlay 의 중심 모듈(싱글톤). `createExperience`, `getExperience(ctx)`, `publish(ctx, 이름, 값)`, `subscribe(ctx, 이름, fn)`, `getVersion()`. OOTB 에서 많이 씀 | ctx 단위 이벤트를 직접 구독할 때 |
| `DS/3DPlaySupport/AssetSupport`, `DS/3DPlaySupport/SupportList` | 지원 여부, 타입별 experience 목록 | [지원 확인](#볼-수-있는지-먼저-확인하기) |
| `DS/3DPlayConnectors/3DPlayInputPreProcessor` | input 정리 (provider 기본값, 필수값 검사) | 없음. `Player3DPlayWeb` 이 호출 |
| `DS/3DPlayExperienceModule/PlayExperience3D` | experience 의 기반 클래스. OOTB 의 여러 experience 가 상속함 | 없음 |
| `DS/3DPlayWidget/Widget3DPlay` | 3DPlay 앱 화면 전체 (모델, 뷰, 컨트롤러) | 없음. 3DPlayApp, 3DPlayAppV2 가 씀 |
| `DS/3DPlayUtils/*` | 3DPlay 화면 보조 (`ContextualBar`, `FullScreen`, `PanelManager`, `ServiceURL` ...) | 없음 |
| `DS/3DPlayWidgetViews/W3DPlayLightboxView` | vuekit 의 `vu-lightbox` 로 만든 3DPlay 라이트박스 ([Vue](/amd/libraries#vue)) | 없음 |

## 2026 변경

| 항목 | 2025 | 2026 |
| --- | --- | --- |
| `Player3DPlayWeb` 사용법 | | 같음. `getCtx()` 가 experience 가 생기기 전에도 ctx 를 반환함. 의존성에 `DS/3DPlayWAFRMigration/WAFR2Utils`, `DS/3DPlaySupport/ExperiencesList` 가 추가됨 |
| `DS/3DPlayHelper/3DPlayHelper` 를 쓰는 OOTB 앱 | | FolderEditor 가 추가되고 3DPlayApp, InstantMessagingW 는 더 쓰지 않음 |
| 3DPlay 앱 본체 | `3DPlayApp/3DPlayApp.js` 한 파일에 여러 모듈이 묶여 있음 | `3DPlayApp.js` 는 래퍼(`DS/WAfrContainer/App` 기반)만 남음. 새 폴더 `3DPlayAppV2` (`DS/3DPlayAppV2/3DPlayAppAFR`, `DS/WAfrAppManager/App` 기반)가 추가됨 |
| 앱 정의 | `CAT3DPLAW_AP.idcard.json` (afrCode `DS/3DPlayApp/3DPlayApp`) | 같은 idcard 에 더해 `WebAfr/Applications/X3DPLAW_AP.json` (afrCode `DS/3DPlayAppV2/3DPlayAppAFR`, experience 별 specialization 목록)이 추가됨 |
| 앱 id, 여는 방법 | `X3DPLAW_AP`, `X3DContentId` | 같음 (DMUPlayMarker, CAT3DAnnotationUtils 도 그대로) |
| 3DPlaySyndication.html | | iOS 앱 설정(`myAppConfig.appId` 가 `'3DPlay_IOS'`)이면 라이트박스를 씌움 |
| 새 폴더 | | 3DPlayWAFRMigration, 3DPlayMagicSysMLv2Experience |

2026 의 두 앱 정의 중 대시보드가 실제로 어느 쪽을 쓰는지는 확인하지 않았습니다 <Badge type="danger" text="검증 필요" />. 위젯에서 `Player3DPlayWeb` 을 쓰거나 `X3DPLAW_AP` 를 여는 코드는 두 버전에서 바꿀 것이 없습니다.
