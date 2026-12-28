# AMD 로딩 <Badge type="info" text="원본 분석" />

ENOVIA webapps 의 JavaScript 는 대부분 AMD 모듈입니다. `define` 으로 모듈을 정의하고 `require` 로 불러옵니다. 모듈을 불러오는 로더는 `AmdLoader/AmdLoader.js` 이고, RequireJS 2.1.11 에 DS 전용 규칙(묶음 파일 먼저 읽기, `i18n!` / `css!` / `text!` 플러그인)을 추가한 것입니다.

이 페이지는 로더가 모듈 이름으로 어느 파일을 읽는지, 묶음 파일이 무엇인지를 설명합니다. 플러그인은 [플러그인](/amd/plugins), 파일 주소를 만드는 함수는 [WebappsUtils](/amd/webapps-utils) 에 있습니다.

## 모듈 이름과 파일

| 모듈 이름 | 읽는 파일 | 설정 |
| --- | --- | --- |
| `DS/폴더/모듈` | `<webapps>/폴더/모듈.js` | `paths.DS` |
| `DS/폴더/하위/모듈` | `<webapps>/폴더/하위/모듈.js` | `paths.DS` |
| `UWA/Core`, `UWA/Class/View` | `<webapps>/UWA2/js/Core.js`, `.../UWA2/js/Class/View.js` | `paths.UWA` |
| `vendors/...` | `<webapps>/vendors/...js` | `paths.vendors` |
| `DS/` 없는 이름 (`TopBar/TopBar.css` 등) | `baseUrl` 기준 상대 경로 | `baseUrl` |

- 두 번째 부분 `폴더` 가 webapps 바로 아래 폴더 이름입니다. ENOVIA 의 모듈 이름은 거의 모두 `DS/` 로 시작합니다.
- `DSPARTNERS/폴더/모듈` 도 DS 규칙(묶음 파일 먼저 읽기)의 대상이지만 기본 경로 설정은 없습니다.

### webapps 주소를 정하는 순서

AmdLoader.js 가 처음 실행될 때 아래 순서로 찾습니다.

| 순서 | 출처 |
| --- | --- |
| 1 | 전역 변수 `window.dsDefaultWebappsBaseUrl` |
| 2 | `<link rel="webappsBaseUrl" href="...">` |
| 3 | `AmdLoader/AmdLoader.js` 를 읽은 `<script src>` 에서 `/AmdLoader/AmdLoader.js` 앞부분 |
| 4 | 현재 페이지 경로 + `..` |

그래서 `<3DSpace>/webapps/내폴더/index.html` 에서 `../AmdLoader/AmdLoader.js` 를 읽으면 webapps 주소가 `<3DSpace>/webapps` 가 됩니다. UWA 샘플이 이 방식입니다.

`DS/WebappsUtils/WebappsUtils` 가 로드되면 `require.config({ baseUrl: <webapps>/, paths: { DS: '.', UWA: 'UWA2/js', vendors: 'vendors' } })` 를 다시 호출합니다. 이때부터 `DS/` 없는 이름도 webapps 기준이 됩니다.

::: tip
내 모듈 이름은 항상 `DS/내폴더/...` 로 짓습니다. `DS/` 없는 이름은 WebappsUtils 가 로드되기 전에는 페이지 위치를 기준으로 해석되어, 같은 코드가 상황에 따라 다른 주소를 읽을 수 있습니다.
:::

## 묶음 파일 (concatenated module)

배포된 webapps 폴더에는 보통 개별 모듈 파일이 없고 `폴더/폴더.js` 하나만 있습니다. 이 파일 안에 그 폴더의 모듈이 모두 이름 붙은 `define` 으로 들어 있습니다.

```js
define("DS/WidgetServices/WidgetServices", ["UWA/Array", "UWA/Widget", ...], function (...) { ... });
define("DS/WidgetServices/commandProxy/CommandProxy", [...], function (...) { ... });
define("DS/WidgetServices/securityContextServices/SecurityContextServices", [...], function (...) { ... });
```

| 파일 | 내용 |
| --- | --- |
| `폴더/폴더.js` | 그 폴더의 JS 모듈 전부 |
| `폴더/폴더.css` | 그 폴더의 CSS 전부 |
| `폴더/폴더_ko.js`, `폴더_en.js` ... (14 개 언어) | 그 폴더의 NLS 문자열. [i18n!](/amd/plugins#i18n) 참고 |
| `폴더/.폴더.index.mk` | 빌드 기록. 어떤 `src/*.js` 를 합쳤는지 적혀 있음 |

### 로더가 묶음 파일을 찾는 방법

`DS/폴더/...` 모듈을 처음 요청하면 로더는 먼저 `DS/폴더/폴더` (묶음 파일)를 읽고, 그다음 원래 모듈을 찾습니다.

| 상황 | 동작 |
| --- | --- |
| 묶음 파일이 있음 | 묶음 안에 원래 모듈이 정의되어 있으므로 추가 요청 없음 |
| 묶음 파일이 없음 (404) | 콘솔에 `Concatenated module "DS/폴더/폴더" not found. Individual scripts will be required for the module` 를 남기고 `폴더/모듈.js` 를 따로 읽음. 폴더마다 한 번만 시도 |
| 요청한 모듈이 `DS/폴더/폴더` 자신 | 묶음 확인 없이 바로 읽음 |

이 규칙은 다음 두 경우에 적용됩니다.

| 적용되는 경우 | 묶음 파일을 먼저 읽는 의존성 |
| --- | --- |
| 최상위 `require([...])` | `DS/` 로 시작하는 모든 의존성 |
| 이름 붙은 `define("DS/A/x", [...])` | **다른 폴더**의 `DS/` 의존성만. 같은 폴더(`DS/A/...`) 의존성은 묶음 안에 같이 있다고 보고 건너뜀 |

이름 없는 `define([...], 함수)` 에는 적용되지 않습니다. 이 의존성에 `DS/CoreEvents/Events` 처럼 묶음 파일 안에만 있는 모듈을 적으면 `CoreEvents/Events.js` 를 바로 요청하다가 404 로 실패하고, 콜백도 호출되지 않습니다. 직접 만드는 모듈의 `define` 에는 항상 이름을 넣습니다.

::: tip 내 위젯의 파일 구성
- 파일이 몇 개 안 되면 모듈 하나를 `DS/내폴더/내폴더` 로 만들어 `내폴더/내폴더.js` 에 둡니다. 묶음 확인 요청이 생기지 않습니다 ([위젯 샘플](https://github.com/LeeOuHyoun/3d-docs/blob/main/WidgetSample/WidgetSample.js) 이 이 방식).
- 개별 파일로 나누면 폴더당 한 번 `내폴더/내폴더.js` 404 가 생기고 콘솔에 위 메시지가 남습니다. 동작에는 문제가 없습니다.
- 여러 파일을 합칠 때는 각 `define` 에 이름(`'DS/내폴더/모듈'`)을 꼭 넣습니다. 이름 없는 `define` 을 한 파일에 둘 이상 넣으면 RequireJS 가 `Mismatched anonymous define()` 오류를 냅니다.
:::

## define / require 쓰는 법

```js
define('DS/MyWidget/PartList', [
  'UWA/Core',
  'UWA/Class/View',
  'DS/WAFData/WAFData',
  'DS/MyWidget/PartModel',
  'i18n!DS/MyWidget/assets/nls/MyWidget',
  'css!DS/MyWidget/MyWidget.css'
], function (UWA, View, WAFData, PartModel, nls) {
  'use strict';
  return View.extend({ ... });
});
```

```js
require(['DS/MyWidget/PartList'], function (PartList) {
  new PartList().render().inject(widget.body);
});
```

- `css!` 는 쓸 값을 반환하지 않으므로 의존성 목록 맨 뒤에 둡니다. 그래야 함수 인자와 의존성의 순서가 어긋나지 않습니다.
- `define` 과 `require` 에 전달하는 함수는 **일반 함수** 로 씁니다. 로더가 `async` 함수를 함수로 인식하지 못해서, `async function` 을 전달하면 `require` 는 콜백을 호출하지 않고 `define` 은 그 함수 자체를 모듈 값으로 삼습니다. 이때 오류도 나지 않습니다. `await` 가 필요하면 일반 함수 안에서 `async` 함수를 따로 만들어 호출합니다.
- `require('DS/폴더/모듈')` 처럼 문자열 하나로 호출하면 **이미 로드된** 모듈만 바로 반환합니다. 아직 로드되지 않았으면 오류가 납니다.
- 파일 안 `define('이름', ...)` 에 적은 모듈 이름이 요청한 경로와 다르면 오류 없이 그 모듈 값이 `undefined` 로 들어옵니다. 파일에 문법 오류가 있을 때도 `undefined` 가 들어오며, 문법 오류는 콘솔에 따로 표시됩니다.
- `require.toUrl('DS/MyWidget/assets/a.png')` 로 모듈 이름을 주소로 바꿀 수 있습니다. 이미지 같은 자산의 주소는 보통 [WebappsUtils](/amd/webapps-utils) 로 만듭니다.

## 로더 설정 값

| 설정 | 기본값 | 바꾸는 법 |
| --- | --- | --- |
| 모듈 로드 대기 시간 (`waitSeconds`) | 30 초 | `window.dsRequireWaitSeconds = 60` 또는 페이지 주소에 `?dsRequireWaitSeconds=60` |
| 묶음 파일 먼저 읽기 | 켜짐 | `window.dsDisableWebModuleLoading = true` 또는 페이지 주소에 `dsDisableWebModuleLoading` 을 넣으면 꺼짐 |
| webapps 주소 | [정하는 순서](#webapps-주소를-정하는-순서) | `window.dsDefaultWebappsBaseUrl` |
| 경로 추가 | - | `require.config({ paths: { 'DS/MyLib': 'https://.../MyLib' } })` |

`window.` 으로 시작하는 값은 `AmdLoader.js` 를 읽기 전에 정해야 적용됩니다.

`require.config({ paths })` 는 ENOVIA 코드에서도 특정 폴더만 다른 위치에서 읽게 할 때 씁니다 (예: 3DPlayAppHybrid 의 `'DS/VENCKEditor'`). OOTB 외부 라이브러리 래퍼(CKEditor, Highcharts, PDFjs ...)도 같은 방식으로 VEN 폴더의 경로를 설정합니다 ([래퍼가 하는 일](/amd/libraries#래퍼가-하는-일)).

## 오류 메시지

| 메시지 | 원인 |
| --- | --- |
| `requireDs: Concatenated module "..." not found. Individual scripts will be required ...` | 묶음 파일이 없어서 개별 파일로 읽음. 오류가 아님 |
| `Concatenated module "DS/x/x_ko" not found, now attempting to load the english nls bundle` | 그 언어의 NLS 묶음이 없음. 영어 묶음 → JSON 순서로 다시 찾음 ([i18n!](/amd/plugins#언어를-찾는-순서)) |
| `Failed to load module "..." due to error "scripterror" for module: [...]`, `RequireJS error type: "scripterror" for module(s): [...]` | 대괄호 안에 적힌 모듈의 파일을 읽지 못함 (404 등) |
| 위 두 메시지에서 `"scripterror"` 자리가 `"define"` | 대괄호 안에 적힌 모듈의 `define` 함수를 실행하다가 오류가 발생함 |
| `RequireJS error type: "require" for module(s): null` | `require` 의 콜백을 실행하다가 오류가 발생함. 실제 오류 내용은 바로 다음 줄에 있음 |
| `... error "timeout" ...`, `Load timeout for modules` | 30 초 안에 파일을 다 읽지 못함 |
| `Mismatched anonymous define() module` | 이름 없는 `define` 이 있는 파일을 `<script>` 로 직접 넣었거나, 한 파일에 둘 이상 있음 |
| `Failed to load i18n!...` (`i18nerror`) | 언어별 묶음, 영어 묶음, `_ko.json`, `_en.json` 모두 없음 |
| `Failed to load css!....css` (`styleerror`) | CSS 파일을 읽지 못함 (404 등). 그 `require` 의 콜백도 호출되지 않음 |

::: warning
`waitSeconds` 는 파일마다 따로 재지 않습니다. 마지막 파일을 요청한 뒤 이 시간이 지나도록 읽지 못한 모듈이 있으면 timeout 오류가 납니다. 느린 서버에서 큰 앱을 처음 열 때 timeout 이 나면 `dsRequireWaitSeconds` 를 늘려 확인합니다.
:::

## 자주 틀리는 것

| 틀린 생각 | 실제 | 문서 |
| --- | --- | --- |
| `DS/폴더/모듈` 은 `폴더/모듈.js` 만 요청 | 먼저 `폴더/폴더.js` 를 요청함 | [묶음 파일](#로더가-묶음-파일을-찾는-방법) |
| 같은 폴더 모듈끼리도 묶음을 확인 | `define` 안의 같은 폴더 의존성은 확인 안 함 | [묶음 파일](#로더가-묶음-파일을-찾는-방법) |
| `css!` 실패는 무시됨 | 그 `require` 콜백이 아예 호출되지 않음 | [css!](/amd/plugins#css) |
| `require([...], async function () { ... })` 로 써도 됨 | 콜백이 호출되지 않음. `define` 에 주면 함수 자체가 모듈 값이 됨 | [define / require](#define-require-쓰는-법) |
| `i18n!` 은 `_ko.json` 을 먼저 읽음 | `폴더_ko.js` 묶음 → `폴더_en.js` → `_ko.json` → `_en.json` | [i18n!](/amd/plugins#언어를-찾는-순서) |
| 언어는 위젯 `widget.lang` 을 따름 | 로더 설정 `i18n.locale` 또는 브라우저 언어를 따름 | [i18n!](/amd/plugins#언어-정하기) |
| 파일 안 `define` 이름이 틀리면 오류가 발생함 | 오류 없이 그 모듈 값이 `undefined` 로 들어옴 | [define / require](#define-require-쓰는-법) |
| UWA 모듈은 `UWA/js/Core.js` | `UWA2/js/Core.js` | [모듈 이름](#모듈-이름과-파일) |

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [플러그인 (i18n!, css!, text!)](/amd/plugins) | 다국어, 스타일, 텍스트 파일 읽기. 언어를 찾는 순서 |
| [WebappsUtils](/amd/webapps-utils) | webapps 폴더 주소, 이미지 / 아이콘 주소 만들기 |
| [공통 유틸리티 (DS/Utilities, Logger)](/amd/utilities) | DOM 이벤트, 아이콘, debounce, UUID, 로그, 마우스 / 터치 이벤트, 크기 변화 감지 |
| [들어 있는 외부 라이브러리](/amd/libraries) | Handlebars, Vue, React, jQuery, Highcharts, CKEditor, PDF.js 등의 AMD 이름, 버전, 업그레이드 주의 |
