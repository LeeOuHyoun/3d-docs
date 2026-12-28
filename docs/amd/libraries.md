# 들어 있는 외부 라이브러리 <Badge type="info" text="원본 분석" />

webapps 에는 DS 가 만든 코드 외에 오픈소스(일부 상용) 라이브러리도 들어 있습니다. 대부분 DS 가 만든 작은 AMD 래퍼(`DS/폴더/모듈`)로 감싸져 있어서 위젯에서 `require` 로 바로 불러올 수 있습니다. 이 페이지는 위젯에서 불러올 이름, 버전, 주의할 점을 용도별로 정리합니다. 모듈 이름 규칙과 `require.config` 는 [AMD 로딩](/amd/) 에 있습니다.

::: warning OOTB 라이브러리는 업그레이드 때 바뀝니다
webapps 의 라이브러리는 DS 가 자기 앱을 위해 넣은 것입니다. 2025 와 2026 을 비교하면 같은 이름 안의 버전이 바뀌거나 폴더가 통째로 없어진 경우가 있습니다. 커스텀 위젯이 이 라이브러리를 쓰면 업그레이드한 뒤 동작하지 않을 수 있습니다.

| 바뀐 것 | 2025 | 2026 |
| --- | --- | --- |
| jQuery | `DS/ENO6WPlugins/jQuery` (jQuery 2.1.1) | **ENO6WPlugins, VENENO6WPlugins 폴더 없음**. OOTB 는 `DS/ENOjquery/ENOjquery` (3.7.1)를 대신 씀 (LifecycleControls, ENOChangeActionUX 등) |
| jQuery UI | `DS/ENO6WPlugins/jQueryUI` (1.10.3) | 폴더 없음. `DS/ENOjqueryUI/jQueryUI` (1.14.1) |
| CKEditor | `DS/CKEditor/CKEditor` 가 4.18.0 을 읽음 | 같은 이름이 4.25.1-lts 를 읽음 (CKEditor 4 LTS) |
| DOMPurify | `VENCDDOMPurify/latest` 안이 3.1.7 | 같은 폴더 안이 3.3.0 |
| JSZip | `DS/JSZipTools/JSZip` (3.2.1) | JSZipTools 폴더 없음 |
| Highcharts 6 | `SPYTempVenHC/6.0.7` | 폴더 없음 |
| Math.js | SMAApproximationExperience 가 `DS/VENMathjs/VENMathjs` (5.4.2) 를 씀 | `DS/VENMathjs2/VENMathjs2` (15.1.0) 를 대신 씀 |
| Vue 3.5 | - | `vue-3.5.13` 폴더는 있지만 `vue.js` 파일이 없어 불러올 수 없음 |

없어진 폴더의 모듈을 불러오면 묶음 파일과 개별 파일이 모두 404 가 되어 `require` 의 오류 콜백이 호출됩니다 ([오류 메시지](/amd/#오류-메시지)). 버전이 중요하면 라이브러리를 내 위젯 폴더에 넣어 씁니다 ([커스텀 위젯에서 쓸 때](#커스텀-위젯에서-쓸-때)).
:::

## 래퍼가 하는 일

래퍼는 대부분 같은 방식으로 동작합니다. 라이브러리의 전역 변수가 이미 있으면 그 값을 모듈로 반환합니다. 없으면 `require.toUrl` 로 VEN 폴더(원본 라이브러리가 들어 있는 폴더)의 파일 주소를 만들어 `require.config({ paths, shim })` 으로 등록하고, 그 파일을 의존성으로 가지는 `DS/...` 모듈을 정의합니다.

| 래퍼 동작 | 위젯에 주는 영향 |
| --- | --- |
| 전역 변수(`Highcharts`, `CKEDITOR`, `jQuery`, `PDFJS`, `io`, `mathjs` ...)가 이미 있으면 그것을 반환함 | 같은 창(window)에 다른 버전이 먼저 로드되어 있으면 **그 버전이 반환됨**. 버전까지 비교하는 래퍼는 VENHighChart (11.4.4), ENO6WPlugins (2.1.1, 3.3.1) 뿐임 |
| `require.config({ paths, shim })` 을 호출함 | 로더 전역 설정이 바뀜. `vue`, `vu-kit`, `react`, `react-dom`, `highcharts/highcharts`, `reduxjs` 처럼 `DS/` 없는 이름도 생김 |
| 실제 버전은 래퍼 안에 적혀 있음 | 래퍼 이름은 그대로인데 업그레이드 때 버전만 바뀜 (CKEditor 4.18.0 → 4.25.1) |
| 디버그 빌드 전환 | `UWA.debug` (vue, vuex, Vuetify, vuekit), `localStorage` 의 `ReactDebug` / `ReactDOMDebug` (ReactLoader), `MathjsDebug` (VENMathjs), `window.$DRWAF_DEBUG` (React18Loader, ReactRedux, ReactRouterDom) |
| 모듈 값을 반환하지 않는 것도 있음 | `DS/FabricJS/FabricJS` 는 파일 안에 `define` 이 없어서 값이 `undefined`. OOTB(2DAnnotation)는 전역 `window.fabric` 을 씀 |

3DDashboard 위젯은 위젯마다 iframe 에서 실행되므로([실행 환경](/widget/#실행-환경)) "같은 창" 은 내 위젯의 iframe 입니다. 내 위젯이 불러온 OOTB 모듈이 같은 라이브러리의 다른 버전을 먼저 읽었을 때 버전이 겹칩니다.

CSS 가 필요한 라이브러리는 [css!](/amd/plugins#css) 로 함께 불러옵니다. 래퍼가 CSS 까지 불러오는 것은 vuekit, DSVideoJS 정도입니다 (각 표의 "주의" 열 참고).

## 템플릿 (Handlebars)

| 모듈 | 버전 | 설명 |
| --- | --- | --- |
| `DS/Handlebars/Handlebars` | Handlebars 4.7.8 | 아래 `Handlebars4` 와 같은 객체. 이미 등록된 이름을 `registerHelper` 로 다시 등록하면 오류가 발생함 |
| `DS/Handlebars/Handlebars4` | 4.7.8 (`VENHandlebars/handlebars-v4.7.8.min.js`) | 원래 Handlebars. 전역 `Handlebars` 가 있으면 그것을 반환함 |

Handlebars 는 OOTB 가 가장 많이 쓰는 외부 라이브러리입니다. `VENHandlebars` 폴더에는 1.3.0 파일도 있지만 위 모듈은 4.7.8 을 읽습니다. 전역 변수 `Handlebars` 는 만들어지지 않습니다.

템플릿 파일(.html, .handlebars)은 [text!](/amd/plugins#text) 로 읽어 `compile` 합니다. OOTB(ENOChangeActionUX 등)도 같은 방식입니다.

```js
require([
  'DS/Handlebars/Handlebars',
  'text!DS/MyWidget/assets/templates/PartCard.html'
], function (Handlebars, source) {
  const template = Handlebars.compile(source);
  widget.body.setHTML(template({ name: 'PRT-0001', revision: 'A' }));
});
```

::: warning registerHelper 로 등록한 헬퍼는 창 전체에서 함께 씁니다
Handlebars 객체는 같은 창의 모든 모듈이 함께 씁니다. `DS/Handlebars/Handlebars` 를 한 번 불러오면 같은 이름을 두 번 등록할 때 `Handlebars helper '이름' has already been registered!` 오류가 나고, `Handlebars4` 로 불러온 쪽에도 똑같이 적용됩니다. 헬퍼 이름에는 앱 접두어(`myWidgetDate` 등)를 붙이고, 모듈이 처음 로드될 때 한 번만 등록합니다.
:::

## UI 프레임워크

### Vue

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/vue/vue` | Vue 2.6.10 (`vuejs/2.6.10/vue.min.js`) | Vue 2 생성자. 템플릿 컴파일러가 들어 있는 전체 빌드. 로더에 `vue` 라는 이름도 정의함 |
| `DS/vuekit/vuekit` | vu-kit (DS 의 Vue 2 UI 컴포넌트 모음) | `Vue.use` 까지 해 주고 `vu-kit.css` 도 불러옴. `vu-btn`, `vu-input`, `vu-modal`, `vu-lightbox` 등의 컴포넌트를 전역 등록함 |
| `DS/vuex/vuex` | Vuex 3.6.2 | `Vue.use(Vuex)` 까지 해 줌. OOTB 는 쓰지 않음 |
| `DS/Vuetify/Vuetify` | Vuetify 2.7.1 | `Vue.use(Vuetify)` 까지 해 줌. CSS(`vuetify-2.7.1/dist/vuetify.min.css`)는 따로 불러와야 함. OOTB 는 쓰지 않음 |
| `DS/vue-3.4.15/vue` | Vue 3.4.15 | Vue 3 전역 빌드를 AMD 로 감싼 것. SNSearchUX, vuekit3, MPFView <Badge type="warning" text="2026" /> 가 씀 |
| `DS/vue-3.3.4/vue` | Vue 3.3.4 | OOTB 는 쓰지 않음 |
| `DS/vuekit3/VUEKIT.umd` | vu-kit 의 Vue 3 판 | `DS/vue-3.4.15/vue` 를 의존성으로 가짐. `app.use(VUEKIT, { lang, country })` 로 등록함. `VUEKIT.css` 는 따로 불러와야 함. OOTB 는 쓰지 않음 |
| `vue-3.5.13` <Badge type="warning" text="2026" /> | - | 폴더에 `vue.js` 가 없어 불러올 수 없음. 원본 빌드는 `vuejs/3.5.13/dist/` 에만 있음 |

vuekit 은 DS 의 Vue UI 컴포넌트 모음이고, 컴포넌트 이름이 `vu-` 로 시작합니다. TopBar, 3DPlayWidgetViews, W3DDrive 가 씁니다 (3DPlayApp 은 2025 만).

Vue 2 는 `new Vue({ el, template, data, methods })` 로 화면에 넣습니다. OOTB(3DPlayWidgetViews 의 W3DPlayLightboxView)도 이렇게 합니다.

```js
require(['DS/vue/vue', 'DS/vuekit/vuekit'], function (Vue) {
  const mount = UWA.createElement('div').inject(widget.body);
  new Vue({
    el: mount,
    template: '<div><vu-btn @click="save">저장</vu-btn> <span v-text="message"></span></div>',
    data: function () { return { message: '' }; },
    methods: {
      save: function () { this.message = '저장했습니다'; }
    }
  });
});
```

Vue 3 은 `createApp` 으로 만들고 `mount` 합니다. template 을 문자열로 쓸 때는 OOTB(SNSearchUX, MPFView)처럼 `compilerOptions.runtimeGlobalName` 도 모듈 이름으로 바꿉니다.

```js
require(['DS/vue-3.4.15/vue'], function (Vue) {
  const app = Vue.createApp({
    template: '<button @click="count++" v-text="count"></button>',
    data: function () { return { count: 0 }; }
  });
  app.config.compilerOptions = { runtimeGlobalName: "require('DS/vue-3.4.15/vue')" };
  app.mount(UWA.createElement('div').inject(widget.body));
});
```

- 이 모듈은 전역 변수 `Vue` 를 만들지 않습니다. 그런데 template 문자열을 컴파일한 코드는 전역 `Vue` 를 찾으므로, `runtimeGlobalName` 을 바꾸지 않으면 `Vue is not defined` 오류가 납니다.
- 화면을 없앨 때는 `app.unmount()` 를 호출합니다.

### React

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/React18Loader/React` <Badge type="warning" text="2026" /> | React 18.2.0 | OOTB 가 주로 쓰는 React. `window.$DRWAF_DEBUG` 가 `true` 면 development 빌드 |
| `DS/React18Loader/ReactDomClient` <Badge type="warning" text="2026" /> | react-dom 18.2.0 (`client`) | `createRoot` |
| `DS/React18Loader/ReactDom` <Badge type="warning" text="2026" /> | react-dom 18.2.0 | |
| `DS/React18Loader/FastDeepEqual` <Badge type="warning" text="2026" /> | fast-deep-equal 3.1.3 | 깊은 비교 함수 |
| `DS/React18Loader/ReactRefresh`, `ReactDomTestUtils`, `ReactTestingLibrary` <Badge type="warning" text="2026" /> | react-refresh 0.14.0, testing-library 13.3.0 | 개발, 테스트용 |
| `DS/ReactLoader/React`, `DS/ReactLoader/ReactDom` | React 17.0.2 | localStorage `ReactDebug`, `ReactDOMDebug` 가 `'true'` 면 development 빌드. 전역 변수 `react`, `reactDOM` 도 만듦. OOTB 는 쓰지 않음 |
| `DS/ReactRedux/ReactRedux` | react-redux 8.0.2 | |
| `DS/ReactRedux/Toolkit` | @reduxjs/toolkit 1.8.3 | |
| `DS/ReactRedux/Redux`, `ReduxThunk`, `ReduxMockStore` | redux 4.2.0, redux-thunk 2.4.1, redux-mock-store 1.5.3 | |
| `DS/ReactRouterDom/ReactRouterDom` <Badge type="warning" text="2026" /> | react-router-dom 6.3.0 (history 5.3.0) | 전역 변수 `reactRouterDOM` 도 만듦 |

`DS/React18Loader/` 는 주로 DELMIA 계열 앱(DEL*, VCX*, XCT*)이 씁니다. React18Loader 는 `react`, `react/jsx-runtime`, `react-dom`, `react-dom/client`, `lodash.clonedeep`, `lodash.debounce`, `fast-deep-equal` 경로와 `immer` 패키지도 같이 등록합니다.

위젯에서는 `onLoad` 에서 `createRoot(요소).render(...)` 를 호출합니다. OOTB(DELReactAppBooter)도 이렇게 합니다.

```js
widget.addEvent('onLoad', function () {
  require([
    'DS/React18Loader/React',
    'DS/React18Loader/ReactDomClient'
  ], function (React, ReactDomClient) {
    const root = ReactDomClient.createRoot(widget.body);
    root.render(React.createElement('div', { className: 'my-panel' }, 'My widget'));
  });
});
```

- JSX 는 브라우저가 바로 실행하지 못하므로 빌드 도구로 미리 변환해야 합니다. 빌드하지 않는 위젯에서는 위처럼 `React.createElement` 로 씁니다.
- development 빌드가 필요하면 React18Loader 를 불러오기 **전에** `window.$DRWAF_DEBUG = true` 로 설정합니다.
- `DS/ReactLoader/...` (React 17)와 `DS/React18Loader/...` (React 18)는 같은 경로 이름 `react` 를 씁니다. 한 창에서 둘을 함께 불러오면 두 모듈 모두 먼저 로드된 버전을 반환하므로 하나만 씁니다. 2025 에는 React18Loader 가 없으므로 React 18 이 필요하면 라이브러리 파일을 내 위젯 폴더에 넣습니다.

### jQuery

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/ENO6WPlugins/jQuery` <Badge type="tip" text="2025" /> | jQuery 2.1.1 (`VENENO6WPlugins/plugins/jquery/latest`) | 2025 의 OOTB 가 주로 쓰는 jQuery. 전역 `jQuery` 를 만들고 `$` 는 만들지 않음 |
| `DS/ENO6WPlugins/jQuery_3.3.1` <Badge type="tip" text="2025" /> | 3.3.1 | |
| `DS/ENO6WPlugins/jQueryUI` <Badge type="tip" text="2025" /> | jQuery UI 1.10.3 | |
| `DS/ENOjquery/ENOjquery` <Badge type="warning" text="2026" /> | 3.7.1 (`VENCDjquery/latest/dist`) | 2026 의 OOTB 가 주로 쓰는 jQuery. 전역 `jQuery` 가 없으면 3.7.1 을 읽어 반환함. 이미 있으면 **버전과 상관없이** 그 값을 반환하므로, 3.7.1 이 꼭 필요하면 이 모듈을 불러온 뒤 `DS/ENOPlugins/ENOjquery` 를 불러옴 (전역 `jQuery` 가 3.7.1 이 아닐 때만 정의됨) |
| `DS/ENOjqueryUI/jQueryUI` <Badge type="warning" text="2026" /> | jQuery UI 1.14.1 (`VENCDjqueryUI/latest`) | CSS(`jquery-ui.min.css`)는 따로 불러와야 함 |
| `DS/WebjQueryLib/WebjQuery` | 3.5.1 (`VENWebjQueryLibExt`) | 2025, 2026 모두 있음. 전역 `jQuery` 와 `$` 를 만듦. 위젯이 아닌 단독 HTML 페이지에서는 `DS/WebappsUtils/WebappsUtils` 를 먼저 로드해야 파일 주소가 맞음 |

- `VENENOFrameworkPlugins` 에는 Fancytree 같은 jQuery 플러그인이 들어 있고 ENOFrameworkPlugins 가 씁니다. 그 안의 `jQuery.js` 는 2026 에 없습니다.
- 새 위젯은 UWA / WebUX 컨트롤로 충분한 경우가 많습니다. jQuery 가 꼭 필요하면 2025, 2026 에 같은 이름으로 있는 것이 `DS/WebjQueryLib/WebjQuery` 뿐이라는 점을 감안합니다.

### 그 밖의 UI 라이브러리

| 폴더 | 내용 | 쓰는 곳 |
| --- | --- | --- |
| `Polymer`, `Polymer-0.5.5`, `Polymer-1.1.4`, `Polymer-1.6.1`, `Polymer-1.11.3`, `webcomponentsjs-2.2.7` | Polymer 0.x ~ 1.11.3, Web Components polyfill | 불러오는 모듈 없음 |
| `Sencha` | Ext JS 7.1.0 (`ext-all.js`) | ENOGantt (`Ven/Ext.js`) |
| `Bryntum` | Bryntum Gantt Pro 6.1.7 (`gnt-all.js`) | ENOGantt (`Ven/Bryntum.js`) |

Ext JS 와 Bryntum 은 파일 맨 앞에 상용 라이선스 안내가 있습니다. ENOGantt 전용으로 보고 커스텀 위젯에서는 쓰지 않는 것이 안전합니다.

## 차트

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/3DXHighcharts/3DXHighcharts` | Highcharts 4.0.3 (`VEN3DXHighcharts/4.0.3/highcharts-all`) | 전역 `Highcharts` 가 있으면 버전과 상관없이 그것을 반환함. 없으면 4.0.3 을 읽고 전역 `Highcharts` 도 만듦. Foundation, SNResultUX, W3DXComponents 가 씀 |
| `DS/HighChartsModules/HighCharts_drilldown` | 4.0.3 drilldown 모듈 | 반환값 없음. SNResultUX 가 씀 |
| `DS/VENHighChart/UIHighCharts` | Highcharts 11.4.4 (+ highcharts-more, pattern-fill) | 전역 변수를 만들지 않음. 로더에 `highcharts/highcharts` 이름을 만듦. ENOProjectMgmtCommonComponents, VIOCtrlCenterApp, DELReactControls <Badge type="warning" text="2026" /> 가 씀 |
| `DS/SMAHighcharts/Highcharts` | Highcharts 11.4.1 (`SMAVenHighcharts/11.4.1`) | 파일 주소가 잘못 만들어져 404 로 실패하므로 쓰지 않음. OOTB 도 쓰지 않음 |
| `SPYTempVenHC/6.0.7` <Badge type="tip" text="2025" /> | Highcharts 6.0.7 | SPYHC, SPYExtUI 가 씀. 2026 에 없음 |
| `PlotlyJS-1.46.1` ~ `PlotlyJS-3.0.1` <Badge type="warning" text="2026" /> | plotly.js 1.46.1, 1.52.3, 1.55.2, 1.58.4, 2.6.2, 3.0.1 | 래퍼가 없어서 경로를 직접 설정해야 함 (아래). SMAMpaResultsChartsWebUI 가 씀 |
| `DS/D3js_external/D3js` | d3 3.5.17 (`VEND3js/3.5.17`) | 전역 `d3` 를 만듦. SNNavigationMap 이 씀 |
| `DS/VEND3js/5.7.0/d3.min` | d3 5.7.0 | 래퍼 없이 파일 경로로 불러옴. SocialGlobeAPI 가 씀. VEND3js 에는 3.4.10, 3.4.11, 3.5.8, 4.1.1 도 있음 |
| `DS/D3Cola/D3Cola` | WebCola 3.0.0 | SNNavigationMap 이 씀 |
| `DS/DagreShim/DagreShim` | dagre (`LayoutLib/1.0.0/layout.min`) | 그래프 배치 라이브러리. dagre 객체(`layout`, `graphlib` ...)를 반환함. 전역 `layout` 객체가 이미 있으면 그것을 반환함. SNNavigationMap 이 씀 |

```js
require(['DS/VENHighChart/UIHighCharts'], function (Highcharts) {
  const el = UWA.createElement('div', { styles: { height: '300px' } }).inject(widget.body);
  Highcharts.chart(el, {
    title: { text: 'My chart' },
    series: [{ type: 'column', data: [3, 5, 2] }]
  });
});
```

- Highcharts 는 상용 라이선스 제품입니다 (파일 맨 앞에 `License: www.highcharts.com/license` 가 있습니다). 커스텀 위젯에서 쓰기 전에 라이선스를 확인합니다.
- 4.0.3 과 11 은 API 가 많이 다릅니다. 같은 위젯에서 `3DXHighcharts` 와 `UIHighCharts` 를 섞지 않습니다.

Plotly 는 래퍼가 없으므로 SMAMpaResultsChartsWebUI 처럼 경로와 shim 을 직접 설정합니다. 경로 이름은 창 전체에서 함께 쓰므로 다른 모듈과 겹치지 않게 짓습니다.

```js
const base = require.toUrl('DS/PlotlyJS-3.0.1/').split('?')[0];
require.config({
  paths: { 'MyWidget-plotly': base + 'plotly.min' },
  shim: { 'MyWidget-plotly': { exports: 'Plotly' } }
});
require(['MyWidget-plotly'], function (Plotly) {
  Plotly.newPlot(chartEl, [{ x: [1, 2, 3], y: [2, 1, 3] }]);
});
```

## 그래프와 트리 그리기 (egraph, etree)

| 모듈 | 설명 |
| --- | --- |
| `DS/egraph/core`, `DS/egraph/views`, `DS/egraph/iact`, `DS/egraph/utils` | 노드와 연결선으로 된 그래프 그리기. CSS 는 `css!DS/egraph/views.css`, `views_default.css` |
| `DS/egraph/overview` | 전체 보기 |
| `DS/etree/syncwidget`, `DS/etree/tree`, `DS/etree/iact`, `DS/etree/syncviewsFactory`, `DS/etree/widget` | egraph 위의 트리 배치. CSS 는 `overviewui.css`, `syncviews.css` |

- 외부 오픈소스가 아니라 DS 의 WebUX 라이브러리입니다. `DS/` 없는 별칭(`egraph/core`, `etree/tree` ...)도 정의됩니다.
- 쓰는 곳: GraphListView, HistoryExplorer, ENOXVersionExplorerThumbnailGraphView, SNResultUX, EPSSchematicsUI, ENXDataGrid, ENXNav 등. API 는 이 페이지에서 다루지 않습니다.

## 편집기

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/CKEditor/CKEditor` | CKEditor 4.18.0 (2025), **4.25.1-lts** (2026) | 전역 `CKEDITOR` 를 반환함 (전역 `CKEDITOR_BASEPATH` 도 정함). 스킨, 언어, 플러그인은 CKEditor 가 이 주소에서 직접 읽음. `VENCKEditor/4.16.0` 폴더도 있지만 쓰지 않음 |
| `DS/WUXRichText/CKEditor` <Badge type="warning" text="2026" /> | CKEditor 5 47.1.0 (`ckeditor5/`) | WebUX 컨트롤. 만들 때 ckeditor5 의 CSS 와 ES 모듈 js 를 불러와 `ClassicEditor` 를 만듦. `value` 속성, `ready`, `change`, `uncommittedChange` 이벤트 |
| CodeMirror 5.47.0 (`CodeMirrorV5.47/`) | 5.47.0 | [ControlsEx 의 CodeMirror](/controls/controls-ex#codemirror) 가 감싸서 씀. 직접 불러올 AMD 이름은 없음 |
| CodeMirror 5.15.2 (`CodeMirror/`) | 5.15.2 | EPSSchematicsUI 가 `../CodeMirror/lib/codemirror.js` 를 스크립트로 직접 읽음 |
| `DS/jsBeautify/javascript/index` | js-beautify (버전 표기 없음) | `css/index`, `html/index` 도 있음 |
| `DS/VENHtmlDiff/HTMLDiff` | HTML 비교 | DELCompareIntegration, HTMLDiffModule 이 씀 |
| `marked/marked.js` | marked (저작권 표기 2011-2020) | 불러오는 OOTB 모듈 없음 |

CKEditor 4 는 `textarea` 를 편집기로 바꾸는 방식입니다 (예: ENORouteMgmt 의 검토 의견 입력란). 화면에 넣어 쓰는 방법과 꼭 넣을 설정, 함수 몇 개로 쓰는 레시피는 [서식 있는 텍스트 편집기](/controls/rich-text) 에 있습니다.

```js
require(['DS/CKEditor/CKEditor'], function (CKEDITOR) {
  const textarea = UWA.createElement('textarea', { name: 'myComment' }).inject(widget.body);
  const editor = CKEDITOR.replace(textarea, {
    toolbar: [{ name: 'basicstyles', items: ['Bold', 'Italic'] }],
    height: 120
  });
  editor.on('change', function () {
    console.log(editor.getData());
  });
});
```

- 4.25.1 은 "CKEditor 4 LTS (Extended Support Model)" 판이고, 같은 폴더의 LICENSE.md 는 4.23.0 이상을 상용 라이선스 조건으로 안내합니다. 4.18.0 과 라이선스 조건이 다릅니다.
- 4.25.1 (2026) 에는 `config.licenseKey` 를 검사하는 코드가 있습니다. 키는 ckeditor.js 의 기본 설정(`CKEDITOR.config.licenseKey`)에 들어 있고 이 키는 검사를 통과하므로 따로 넣지 않습니다. 키를 빈 값이나 다른 값으로 덮어쓰면 편집기가 만들어진 직후(`instanceLoaded`) 콘솔에 `[CKEDITOR]: The license key is missing or invalid.` 가 남고 편집기가 없어집니다(`destroy()`).
- ckeditor5 는 ES 모듈 파일이라 AMD `require` 로 불러오지 않습니다. WUXRichText 는 2026 의 `DS/Utilities/LoadingUtils.loadScripts` (`<script type="module">` 로 읽음, [LoadingUtils](/amd/utilities#loadingutils))를 씁니다. 어떤 편집기를 쓸지 고르는 표는 [컨트롤 개요](/controls/#쓸-컨트롤-고르기) 에 있습니다. OOTB 의 Vue 앱(SocialToolbarVue)은 CKEditor 5 41.4.2 를 자기 파일 안에 넣어 따로 씁니다.

## 문서와 파일

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/PDFjs/PDFjs` | PDF.js. 기본 1.9.426, `window.PDFJS_VERSION` 으로 1.4.257, 2.6.347, 2.13.216, 3.11.174 | 2.x 이상이면 `GlobalWorkerOptions.workerSrc` 를 맞춰 줌. 전역 `PDFJS` 가 있으면 그것을 반환함 |
| `DS/PDFLib/PDFLib` | pdf-lib 1.17.1 | 전역 `PDFLib` 가 있으면 그것을 반환함. DMUPersistence, MMPrint <Badge type="warning" text="2026" /> 가 씀 |
| `DS/ZipJS2/ZipJS2` | @zip.js/zip.js 2.6.5 + pako 2.0.4 | zip.js 2 의 API 객체를 반환함. `DS/ZipJS2/pako` 로 pako 만 불러올 수도 있음. 2026 은 위젯이 아닌 단독 HTML 페이지에서 `DS/WebappsUtils/WebappsUtils` 를 먼저 로드해야 파일 주소가 맞음 |
| `DS/ZipJS/zip`, `zip-fs`, `inflate`, `deflate` | zip.js (2013 판, DS 수정) | `DS/Visualization/*` 를 의존성으로 가짐. 3D 데이터 읽기(WebVisualization, ModelLoader 계열)가 씀 |
| `DS/JSZipTools/JSZip` <Badge type="tip" text="2025" /> | JSZip 3.2.1 | 2026 에 없음. 같은 내용의 `DS/AdminUI_JSZipTools/JSZip` 은 두 버전 모두 있음 |
| `DS/EasySax/EasySax` | EasySAX (XML SAX 파서) | Workers, XCADLoader 등이 씀 |
| `DS/VENWebHtml2Canvas/Html2Canvas` | html2canvas 1.0.0-rc.5 | UWA 클래스. `new Html2Canvas().htmlToCanvas(요소, 옵션, 콜백)` 이 Promise 를 반환함 |
| `DS/VENWebCanvg/CanvgTools` | canvg (SVG 를 canvas 로) | |
| `DS/FabricJS/FabricJS` | Fabric.js 1.7.9 | 모듈 값이 `undefined` 이므로 전역 `window.fabric` 을 씀 (2DAnnotation) |
| `DS/Venfflate/fflate` <Badge type="warning" text="2026" /> | fflate (압축) | i3DxMdSimulationWeb 이 씀 |
| `DS/VenCBORX/VenCBORX` <Badge type="warning" text="2026" /> | cbor-x (`cborxJS-1.6.0`, 이진 데이터 형식 CBOR 변환) | SPY 가 씀 |

```js
window.PDFJS_VERSION = '2.13.216';
require(['DS/PDFjs/PDFjs'], function (pdfjs) {
  pdfjs.getDocument({ data: new Uint8Array(arrayBuffer), isEvalSupported: false }).promise
    .then(function (pdf) {
      console.log(pdf.numPages);
    });
});
```

::: warning DS/PDFjs/PDFjs 의 기본 버전은 1.9.426 입니다
`window.PDFJS_VERSION` 이 없으면 오래된 1.9.426 을 읽습니다. OOTB(3DPlay2DExperience, DMUPersistence, WebDocumentVisualization)는 `window.PDFJS_VERSION = '2.13.216'` 을 먼저 넣고 불러옵니다. 버전은 이 모듈이 그 창에서 **처음 로드될 때** 정해지므로, 다른 모듈이 먼저 다른 버전으로 불러왔으면 그 버전이 반환됩니다. 3DPlay2DExperience 는 다 쓴 뒤 `window.PDFJS_VERSION = undefined` 로 되돌립니다.
:::

## 지도와 공간

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/Leaflet/LeafletLoader` | Leaflet 0.7.7 | CSS 는 `css!DS/Leaflet/Leaflet.css` 로 따로 불러옴. MPFLabMap 이 씀 |
| `DS/Leaflet/MarkerClusterLoader` | Leaflet.markercluster | CSS `Leaflet/assets/plugin/MarkerCluster/MarkerCluster.Default.css` 도 불러와야 함 |
| `DS/Leaflet/MPMapView` | Leaflet 위에 만든 DS 지도 화면 | 필요한 CSS 를 함께 불러옴. MPFLabMap 이 씀 |
| `DS/Supercluster/supercluster.min` | supercluster (지도의 점 묶기) | SocialGlobe 가 씀 |
| `DS/VENTurfJS/turf.min` | Turf.js (공간 계산) | MapDemoWidget, SocialGlobe <Badge type="warning" text="2026" /> 가 씀 |
| `VENProj4js`, `VENProj4js-2.7.2` | proj4js (좌표계 변환) | |
| `libtess/libtess.min` | libtess (다각형 분할) | |

## 날짜와 수학

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/VENMomentJS-2.23.0/moment-timezone` | moment-timezone 0.5.23 + Moment 2.23.0 | DS 가 수정한 파일이라 `DS/VENMomentJS-2.23.0/moment` 를 함께 불러옴. DELWebInfrastructureControls, DELPPWProcessValidationModule, DELPXPGanttWOView <Badge type="warning" text="2026" /> 가 씀 |
| `DS/VENMomentJS-2.23.0/moment` | Moment 2.23.0 | |
| `DS/VENMomentJS-2.30.1/moment`, `moment-timezone` <Badge type="warning" text="2026" /> | Moment 2.30.1 + moment-timezone 0.5.48 | OOTB 는 쓰지 않음 |
| `VENMomentJS-2.10.3/moment.js` | **실제 내용은 2.23.0** | 폴더 이름과 버전이 다름. 2.10.3 은 `VENMomentJSLibs/moment.js` 에 있음 |
| `DS/VENMathjs/VENMathjs` | Math.js 5.4.2 | 전역 `mathjs` 가 있으면 그것을 반환함. KnowledgeWebCore, KnowledgeWebUtils, ControlsEx <Badge type="warning" text="2026" /> 가 씀 |
| `DS/VENMathjs2/VENMathjs2` <Badge type="warning" text="2026" /> | Math.js 15.1.0 | SMAApproximationExperience 가 씀 |

폴더 이름의 버전만 믿지 않습니다. 쓰기 전에 파일의 `version` 값(Moment 는 `moment.version`, Math.js 는 `math.version`)을 확인합니다.

## 보안과 데이터 처리

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/ENODOMPurify/ENODOMPurify` | DOMPurify 3.1.7 (2025), 3.3.0 (2026) (`VENCDDOMPurify/latest/dist/purify.min`) | `DOMPurify.sanitize(html)`. CollaborativeTasks, E6WCommonUI, ENORouteMgmt <Badge type="warning" text="2026" /> 가 씀 |
| `ajv` <Badge type="warning" text="2026" /> | ajv 6.7.0 (JSON Schema 검사) | 래퍼가 없어서 경로를 직접 설정해야 함. SMAMpaResultsChartsWebModel 이 씀 |
| `lodash.clonedeep-4.5.0`, `lodash.debounce-4.0.8` <Badge type="warning" text="2026" /> | lodash 함수 하나씩 | React18Loader 를 불러오면 `lodash.clonedeep`, `lodash.debounce` 이름으로 불러올 수 있음 |
| `immer-10.1.1` <Badge type="warning" text="2026" /> | immer 10.1.1 | React18Loader 를 불러오면 `immer` 이름으로 불러올 수 있음 |
| `fast-deep-equal-3.1.3` <Badge type="warning" text="2026" /> | fast-deep-equal 3.1.3 | `DS/React18Loader/FastDeepEqual` 로 불러옴 |

서버에서 받은 서식 있는 텍스트(HTML)를 화면에 넣을 때는 DOMPurify 로 스크립트처럼 위험한 내용을 제거합니다.

```js
require(['DS/ENODOMPurify/ENODOMPurify'], function (DOMPurify) {
  descriptionEl.innerHTML = DOMPurify.sanitize(htmlFromServer);
});
```

## 통신, 미디어, 입력

| 모듈 | 버전 | 주의 |
| --- | --- | --- |
| `DS/DSNodeSocketioClient_4.7.4/DSNodeSocketioClient_4.7.4` | socket.io-client 4.7.4 | 전역 `io` 가 있으면 그것을 반환함. NotificationManager, RTDriver 가 씀. 위젯에서 쓰는 법은 [실시간 통신 (WebSocket)](/widget/websocket) |
| `DS/DSNodeSocketioClient/DSNodeSocketioClient` | socket.io-client 4.7.4 | 위와 내용이 같고 폴더 이름에 버전이 없음. OOTB 는 쓰지 않음 |
| `DS/DSVideoJS/DSVideoJS` | video.js 6.6.0 (`VENBrightcoveVideoJS/6.6.0`) | CSS 도 함께 불러옴. 플러그인 `DSVideoResolutionSwitcherPlugin`, `DSVideoThumbnailPlugin`. SwymUIComponents 가 씀 |
| `DS/VENHammer/2.0.8/hammer` | Hammer.js 2.0.8 (터치 제스처) | UIKIT 이 씀 |
| `DS/VENHowler/2.2.3/dist/howler` | howler.js 2.2.3 (소리 재생) | XCTWebCreativeAppPlay 가 씀 |
| `VENNippleJS/0.6.8`, `VENNippleJSLib/0.6.8` | nipplejs 0.6.8 (화면 조이스틱) | WebInfraUI, VirtualDevice 가 씀 |
| `VENMediaSoupClient` <Badge type="warning" text="2026" /> | mediasoup-client (WebRTC 통신) | |

## 커스텀 위젯에서 쓸 때

| 기준 | 이유 |
| --- | --- |
| 래퍼 이름(`DS/...`)으로 불러옴 | VEN 폴더 안 버전 경로는 업그레이드 때 바뀌거나 없어짐 (VENENO6WPlugins) |
| 2025, 2026 에 같은 이름으로 있고 OOTB 가 많이 쓰는 것을 고름 | Handlebars, CKEditor, PDFjs, ZipJS2, ENODOMPurify 는 두 버전 모두 같은 이름 |
| 버전이 중요하면 내 위젯 폴더에 직접 넣음 | 래퍼 이름은 그대로 두고 안의 버전만 바뀔 수 있음 (CKEditor). OOTB(SocialToolbarVue)도 CKEditor 5 를 자기 파일에 넣어 씀 |
| 전역 변수를 만드는 라이브러리는 한 창에 한 버전만 둠 | 먼저 로드된 전역 값을 래퍼가 그대로 반환함 (Highcharts, jQuery, CKEditor) |
| 라이선스를 확인 | Highcharts, CKEditor 4 LTS, Ext JS, Bryntum 은 상용 라이선스 안내가 있음 |

내 폴더에 넣은 UMD 파일(AMD 로도 불러올 수 있는 파일)은 모듈 이름으로 바로 불러옵니다. 전역 변수만 만드는 파일은 OOTB 래퍼처럼 shim 을 설정합니다.

```js
require.config({
  paths: { 'MyWidget-chartlib': require.toUrl('DS/MyWidget/lib/chartlib.min').split('?')[0] },
  shim: { 'MyWidget-chartlib': { exports: 'ChartLib' } }
});
require(['MyWidget-chartlib'], function (ChartLib) {
  ChartLib.draw(chartEl);
});
```

- 경로 이름에 `DS/` 를 붙이지 않으면 [묶음 파일](/amd/#로더가-묶음-파일을-찾는-방법) 확인 요청이 생기지 않습니다. 대신 창 전체에서 겹치지 않는 이름(`MyWidget-...`)을 씁니다.
- `require.toUrl` 이 붙이는 `?` 뒤의 값은 OOTB 래퍼처럼 제거하고 `paths` 에 넣습니다.
