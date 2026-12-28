# 공통 유틸리티 (DS/Utilities, Logger ...) <Badge type="info" text="원본 분석" />

ENOVIA 화면 컨트롤(WUX)이 함께 쓰는 유틸리티 모듈입니다. DOM 이벤트 등록, 아이콘, 크기 변화 감지, 로그, 마우스와 터치 이벤트, 키 코드, UUID 기능이 있고 위젯에서도 그대로 불러와 씁니다. webapps 주소, 쿠키, `DS/WebappsUtils/Utils` 는 [WebappsUtils](/amd/webapps-utils), 객체 합치기와 타입 검사(`UWA/Core`, `UWA/Utils`)는 [Core 유틸리티](/uwa/core) 를 봅니다.

## 한눈에 보기

OOTB 가 자주 쓰는 모듈부터 적었습니다.

| 모듈 | 자주 쓰는 함수와 상수 | 용도 |
| --- | --- | --- |
| `DS/Utilities/Dom` | `addEventOnElement`, `createElement`, `generateIcon`, `removeEventOnElement`, `firstParentWithClass` | DOM 이벤트 등록 / 해제, 아이콘, 요소 찾기, 크기 변화 감지 |
| `DS/Core/PointerEvents` | `POINTERUP`, `POINTERDOWN`, `POINTERHIT`, `POINTERMOVE`, `isTouchEvent` | 마우스와 터치를 같은 이벤트 이름으로 받기 |
| `DS/Logger/Logger` | `getLogger` | 이름마다 수준을 정할 수 있는 로그 |
| `DS/Utilities/Utils` | `debounce`, `applyMixin`, `getUnsafeHTMLContentValueToApply`, `getDocumentOwner` | 범용 유틸리티 (debounce, mixin, 요소가 속한 document 찾기) |
| `DS/Utilities/TouchUtils` | `getTouchMode` | 터치 모드인지 확인 |
| `DS/Core/Core` | 함수는 거의 호출하지 않고 의존성에만 넣음 | 전역 `WUX`, 위 모듈 초기화, `wux.css` |
| `DS/Utilities/UUID` | `v4` | UUID 문자열 |
| `DS/Utilities/Array` | `clear`, `optimizedForEach`, `pushUnique` | 배열 유틸리티 |
| `DS/ResizeSensor/js/ResizeSensor` | `new ResizeSensor` | 요소 크기 변화 감지 |
| `DS/Utilities/KeyboardUtils` | `ESCAPE`, `ENTER`, `SPACE` | 키 코드 상수 |

## 불러오기

```js
require([
  'DS/Core/Core',
  'DS/Utilities/Dom',
  'DS/Utilities/Utils',
  'DS/Logger/Logger'
], function (WUX, Dom, Utils, Logger) {
  const logger = Logger.getLogger('DS/MyWidget/PartList');
  const onResize = Utils.debounce(function () {
    logger.log('resized');
  }, 200);
});
```

- `ResizeSensor` 만 `new` 로 만듭니다. 나머지 모듈은 `new` 없이 `Dom.함수()` 처럼 바로 호출합니다.
- `DS/Core/Core` 는 처음 로드될 때 `PointerEvents.init()`, `TooltipManager.init()`, `TouchUtils.init()` 을 호출하고 `wux.css`, `wux-3ds-fonticons.css` 를 읽습니다. 반환하는 `WUX` 객체는 전역 `window.WUX` 로도 등록됩니다 ([아래](#ds-core-core-의-wux-함수)).
- WUX 컨트롤(`DS/Controls/...`)은 `DS/Core/Core` 를 의존성으로 가집니다. 컨트롤을 쓰는 위젯은 따로 넣지 않아도 됩니다.

::: warning 컨트롤 없이 PointerEvents 만 불러오면 이벤트가 오지 않습니다
`DSpointer...` 이벤트는 `PointerEvents.init()` 이 document 에 리스너를 등록한 뒤에만 발생합니다. `init()` 은 `DS/Core/Core` 에서만 호출합니다. 같은 이유로 `Dom.generateIcon` 의 글꼴 아이콘(`wux-3ds-fonticons.css`), `Dom.onNodeRendered`, `Dom.addResizeListener` (`wux.css`) 도 Core 가 읽는 CSS 가 있어야 동작합니다. 컨트롤 없이 이 기능만 쓰면 `DS/Core/Core` 를 의존성에 넣습니다.
:::

## Dom

### 이벤트 등록과 해제

```js
Dom.addEventOnElement(this, button, 'click', function (e) {
  this.classList.add('my-clicked');
});
Dom.removeEventOnElement(this, button, 'click');
Dom.removeAllEventsOnElement(this);
```

| 함수 | 설명 |
| --- | --- |
| `addEventOnElement(owner, target, 이벤트, fn, options?)` | `target.addEventListener` 로 등록하고 `owner` 에 등록 내용을 저장. `fn` 의 `this` 는 `target` |
| `removeEventOnElement(owner, target, 이벤트, fn?, options?)` | 리스너 하나를 해제. `fn` 을 생략하면 그 이벤트에 가장 먼저 등록한 리스너를 해제함. 등록할 때 `options` 를 전달했으면 같은 값을 전달해야 해제됨. 해제하면 `true` 를 반환함 |
| `removeAllEventsOnElement(owner)` | `owner` 로 등록한 것을 모두 해제. 화면을 없앨 때 호출함 |
| `hasEventOnElement(owner, target, 이벤트, fn?)` | 등록되어 있는지 |

- `owner` 는 등록 내용을 저장할 객체이며, 어떤 객체든 됩니다. OOTB 는 컴포넌트 자신(`this`)을 전달하고 `destroy` 에서 `removeAllEventsOnElement(this)` 를 호출합니다 (Tree, Tweakers, Spreadsheet).
- `target` 은 DOM 요소, `window`, `document` 외에 `addEventListener` 를 가진 WUX 컨트롤도 됩니다. 예를 들어 칩 컨트롤의 `onPostRemove` 이벤트도 이렇게 받을 수 있습니다.
- 사용자가 직접 일으킨 이벤트(`isTrusted` 가 `true`)면 "사용자 조작 중" 상태로 `fn` 을 호출합니다. 그리드는 이 상태일 때만 편집한 값을 받습니다 ([커스텀 Tweaker](/tweakers/custom-tweaker)).
- Firefox 에서 `mousewheel` 은 `DOMMouseScroll` 로 바꿔 등록합니다.

| 함수 | 설명 |
| --- | --- |
| `pushUserInteractionContext()` / `popUserInteractionContext()` | "사용자 조작 중" 상태를 코드에서 시작 / 끝내기 |
| `isCurrentlyCalledFromUIInteraction()` | 지금 "사용자 조작 중" 상태인지 |
| `callOutsideUserinteraction(fn)` | `fn` 을 "사용자 조작 중" 이 아닌 상태로 호출함. 코드가 값을 바꿀 때 씀 |

### 요소 만들기와 찾기

| 함수 | 설명 |
| --- | --- |
| `createElement(tag, 옵션)` | `document.createElement` 로 만들고 옵션을 적용한 DOM 요소. 옵션이 2026 에서 바뀜 (아래 경고) |
| `firstParentWithClass(el, class)` | 자기 자신부터 상위 요소로 거슬러 탐색해 그 class 를 가진 첫 요소. 없으면 `undefined` |
| `isElementInside(el, container, { lookInPopup }?)` | `el` 이 `container` 안인지. `lookInPopup` 이 `true` 면 WUX 팝업 안의 요소는 팝업을 띄운 요소부터 다시 위로 탐색함 |
| `hasClass(el, class)` | class 를 가졌는지 |
| `setContent(el, 내용, allowUnsafeHTML?)` | 문자열은 기본 `textContent` (HTML 해석 안 함), `true` 면 `innerHTML`. 요소면 비우고 넣음 |
| `setStyles(el, { width: '100px' })` | 여러 스타일을 한 번에 적용함. 숫자만 전달하면 2025 는 `px` 를 붙이지만 2026 은 적용하지 않으므로 단위까지 적음 |
| `getDocumentOwner(el)` | `el.ownerDocument`. 없으면 `document` |
| `computeStringWidth(문자열, 크기, 글꼴, bold?, italic?)` | 문자열이 차지할 너비(px)를 canvas 로 계산함. 컬럼 너비를 정할 때 씀 |
| `createEllipsisText({ label, nbLinesVisible, maxWidth, lineHeight })` | 줄 수를 넘으면 말줄임표로 자르는 `div` (UWA 요소) |
| `empty(el)` | `innerHTML = ''` |
| `hyperlinkifyText(문자열)` | URL, `www.`, `mailTo:` 를 `a` 태그로 바꾼 HTML 문자열. 나머지 `<`, `>` 는 escape |

- `setContent` 의 `allowUnsafeHTML` 을 생략하면 `Utils.getUnsafeHTMLContentValueToApply()` 로 정합니다. 브라우저 localStorage `WebUX_XSS` 가 `'unsafe'` 일 때만 HTML 로 넣습니다. WUX 컨트롤(Controls, DataGridView, Tree, Tweakers ...)도 HTML 을 허용할지를 이 함수로 정합니다.

::: warning Dom.createElement 옵션은 2025 와 2026 이 다릅니다
2025 는 `{ class: 'x', styles: { ... }, html: '...' }` 처럼 `class`, `style` / `styles` 객체, `html`, 그 밖의 속성(attribute) 이름을 받습니다. 2025 에서 `className`, `text` 를 전달하면 같은 이름의 속성이 될 뿐 class 와 텍스트가 들어가지 않습니다.

2026 은 `{ className, style, text }` 를 받습니다. `class` 와 그 밖의 속성도 아직 적용되지만 콘솔에 경고가 남습니다. `styles`, `html` 은 같은 이름의 속성이 될 뿐 스타일과 내용이 들어가지 않습니다. 또 전달한 옵션 객체에서 `className`, `style`, `text` 를 지우므로 같은 객체를 다시 쓰지 않습니다.

위젯 코드는 두 버전에서 똑같이 동작하는 `UWA.createElement` ([DOM](/uwa/element)) 를 씁니다.
:::

### 아이콘

```js
const fontIcon = Dom.generateIcon('check');
const image = Dom.generateIcon({ iconPath: iconUrl, iconSize: { width: '16px', height: '16px' } });
Dom.generateIcon('close', { target: existingSpan });
container.appendChild(fontIcon);
```

- 문자열에 `.` 이 있거나 `data:image`, `blob:` 이 들어 있으면 이미지(`img`), 아니면 글꼴 아이콘 이름입니다. 글꼴 아이콘은 `span.wux-ui-3ds.wux-ui-3ds-이름` 이 됩니다.
- 객체를 전달하면 아래 키 가운데 하나로 아이콘을 정합니다. `iconPath` 는 이미지 경로, `iconName` 은 글꼴 아이콘 이름입니다. 글꼴은 `fontIconFamily` 에 `WUXManagedFontIcons.Font3DS`(기본) 나 `WUXManagedFontIcons.FontAwesome` 으로 정합니다. `iconClasses` 는 CSS 클래스, `svgElement` 는 SVG 요소입니다. `userName` 은 이름의 첫 글자를 넣은 사용자 아이콘, `number` 는 숫자 아이콘(99 를 넘으면 `99+`)을 만듭니다.
- 두 번째 인자 `{ target: 기존요소 }` 를 전달하면 새로 만들지 않고 그 요소의 class / 배경을 바꿉니다 (이전 아이콘은 `cleanIcon` 으로 지움). `{ roundFlag: true }` 는 둥근 아이콘입니다.
- 반환값은 UWA 요소입니다 (`img`, `span`, `div`).

### 화면 표시와 크기 변화 감지

| 함수 | 설명 |
| --- | --- |
| `onNodeRendered(el, fn, { once }?)` | 요소가 화면에 표시되면 `fn()`. `wux-ui-is-rendered` class 의 CSS 애니메이션 시작으로 감지 |
| `addResizeListener(el, fn)` / `removeResizeListener(el, fn)` | 요소 안에 투명 `iframe` 을 넣고 그 창의 `resize` 로 감지. 한 프레임에 한 번 `fn(el)` |
| `addEndResizeListener(el, fn, ms?)` | 위와 같은 방법으로 감지하고, 크기가 더 바뀌지 않은 채 `ms` (기본 500) 가 지나면 `fn()` 을 한 번 호출 |
| `addResizeObserver(ctx, el, fn)` / `removeResizeObserver(ctx, el, fn)` | 브라우저 `ResizeObserver` (border-box) 로 감지. 20 ms 동안 모아서 `fn.call(ctx, entries)` |
| `onNodeInserted(el, fn)` / `onNodeRemoved(el, fn)` | 그 요소 자신이 DOM 에 추가 / 제거되면 `fn(el)`. 부모 요소와 함께 추가되면 호출되지 않음. 해제는 반환받은 토큰으로 `removeOnNodeInserted(el, 토큰)` / `removeOnNodeRemoved(el, 토큰)` |

- `addResizeListener` 가 넣는 `iframe` 은 `position: absolute` 입니다. 감지할 요소에 `position: relative` 를 줍니다.

## Logger

```js
define('DS/MyWidget/PartList', ['DS/Logger/Logger'], function (Logger) {
  const logger = Logger.getLogger('DS/MyWidget/PartList');
  logger.debug('rows', rows);
  logger.log('loaded');
  logger.warn('no SecurityContext');
  logger.error('request failed', error);
});
```

| 함수 | 설명 |
| --- | --- |
| `Logger.getLogger(이름 또는 객체)` | 로거. 객체 / 함수면 `loggerName` → `id` → `name` → `prototype.name` 순으로 이름을 정하고, 같은 객체에는 같은 로거를 반환함 |
| `logger.debug / log / info / warn / error(...인자)` | 로거 수준 이상이면 출력 |
| `logger.setLevel('WARN')` | 이 로거만 수준 변경. 대소문자 무관. 없는 이름이면 오류 |
| `Logger.setEnabled(false)` | 콘솔 출력만 끔 / 켬. 추가한 출력(appender)에는 계속 보냄 |
| `Logger.addAppender(이름, { append: function (entry) { ... } })` | 출력 위치 추가. `entry` 는 `{ timestamp, type, origin, name, messageArgs, stack }` |
| `Logger.levels` | `{ ALL: 10, DEBUG: 23, LOG: 31, INFO: 42, WARN: 51, ERROR: 64, OFF: 100 }` |

OOTB 는 클래스 안에서 `this._logger = Logger.getLogger(this.name)` (2DAnnotation) 이나 `Logger.getLogger(클래스)` (CATFLWidgetProperties) 로 만들어 둡니다. 3DPlay 는 `DS/WebUtils/Logger(이름, 플래그)` 로 감싸서 설정 `3DPlay.Debug` 가 있으면 `log`, 없으면 `warn` 수준으로 만듭니다.

### 로그 수준

- 기본 수준은 `LOG` 입니다. **`debug` 는 기본으로 보이지 않고** `log`, `info`, `warn`, `error` 는 보입니다.
- 수준은 로거를 만들 때 이름으로 찾습니다. `DS/MyWidget/PartList` → `DS/MyWidget` → `DS` → `ROOT` 순 (`/`, `.` 를 경계로 앞부분).
- 설정은 Logger 모듈이 처음 로드될 때 한 번만 읽습니다. sessionStorage 의 `DS/Logger/Logger.loggerConfig` (JSON) 가 있으면 그것, 없으면 로더 설정 `loggerConfig` 입니다. `ROOT` 가 없으면 `{ level: 'LOG' }` 를 넣습니다.

```js
sessionStorage.setItem('DS/Logger/Logger.loggerConfig', JSON.stringify({
  ROOT: { level: 'WARN' },
  'DS/MyWidget': { level: 'DEBUG' }
}));
```

위처럼 저장하고 위젯을 새로 고치면 `DS/MyWidget/...` 로거만 `debug` 까지 출력됩니다. sessionStorage 는 출처(origin)마다 따로이므로, 3DDashboard 에서는 개발자 도구 콘솔의 실행 대상 프레임을 위젯의 iframe 으로 바꾼 뒤 저장합니다.

| 켜고 끄기 | 방법 |
| --- | --- |
| 로거 하나 | `logger.setLevel('OFF')`, `logger.setLevel('DEBUG')` |
| 이름 단위 | 위 sessionStorage 값을 저장하고 새로 고침 |
| 콘솔 전체 | `Logger.setEnabled(false)` |
| 처음부터 끄기 | Logger 를 읽기 전에 `require.config({ config: { 'DS/Logger/Logger': { disableLog: true } } })` |

### 출력 위치

| 출력 | 내용 |
| --- | --- |
| 콘솔 (기본) | `DS/WebappsUtils/Console` 을 거쳐 `console.log` / `warn` / `error` ... 앞에 `logPrefix: 로거이름: ` 이 붙음 |
| `DS/Logger/Appenders/Quake` | 화면 위쪽 절반을 덮는 검은 `pre` 상자. `toggle()` 로 보이기 / 숨기기. 로더 설정 `loggedLevels` (기본 `['warn', 'error', 'info']`) |
| `DS/Logger/Appenders/GelfHttp` | 로더 설정 `logUrl` 로 GELF 형식 JSON 을 POST |

- `logPrefix` 는 AmdLoader 가 정합니다. 위젯 프레임이면 `Widget instance #위젯id` 입니다. 전역 `dsLogPrefix` 가 있으면 그 값입니다.
- 마지막 인자가 Error 면 그 stack 을 같이 남깁니다. 로더 설정 `logStacks: true` 면 모든 로그에 stack 을 붙입니다.

```js
require(['DS/Logger/Logger', 'DS/Logger/Appenders/Quake'], function (Logger, Quake) {
  Logger.addAppender('quake', Quake);
  Quake.toggle();
});
```

개발자 도구를 쓸 수 없는 태블릿에서 로그를 확인할 때 씁니다.

## PointerEvents

```js
require(['DS/Core/Core', 'DS/Core/PointerEvents'], function (WUX, PointerEvents) {
  container.addEventListener(PointerEvents.POINTERDOWN, onDown);
  container.addEventListener(PointerEvents.POINTERHIT, function (e) {
    if (e.multipleHitCount === 2) {
      openItem(e.target);
    }
  });
});
```

| 상수 | 이벤트 이름 | 마우스 | 터치 |
| --- | --- | --- | --- |
| `POINTERDOWN` | `DSpointerdown` | `mousedown` | `touchstart` |
| `POINTERMOVE` | `DSpointermove` | `mousemove` | `touchmove` |
| `POINTERUP` | `DSpointerup` | `mouseup` | `touchend` |
| `POINTERHIT` | `DSpointerhit` | `click` | `click` |
| `POINTERENTER`, `POINTERLEAVE`, `POINTEROUT` | `DSpointerenter`, `DSpointerleave`, `DSpointerout` | `mouseenter`, `mouseleave`, `mouseout` | 없음 |
| `HOLD` | `DShold` | 누른 채 300 ms 가 지나면 | 같음 |
| `LONGHOLD` | `DSlonghold` | 누른 채 1,000 ms 가 지나면 | 같음 |

- document 에 mouse / touch 리스너를 등록해 두고, 원래 이벤트가 발생한 요소에서 새 `MouseEvent` 를 발생시킵니다. 새 이벤트도 원래 이벤트처럼 상위 요소로 전파되므로 컨테이너 하나에서 받을 수 있습니다. 브라우저의 `addEventListener` 로도, UWA `addEvent` 로도 받을 수 있습니다.
- 새 이벤트에는 `originalEvent` (원래 이벤트), `touchFlag` (터치인지) 가 붙습니다. 터치면 `changedTouches`, `touches` 가 복사되고 좌표(`clientX` ...)는 첫 터치 값입니다.
- `preventDefault()`, `stopPropagation()` 은 원래 이벤트에도 전달됩니다 (`DShold`, `DSlonghold` 는 제외).
- `DSpointerhit` 의 `multipleHitCount` 는 첫 클릭부터 500 ms 안에 같은 대상을 누른 횟수입니다. `2` 면 더블 클릭입니다 (ENOXModelListView, CollectionView, DataGridView 가 이렇게 씀).
- `DShold`, `DSlonghold` 는 5 px 넘게 움직이거나 손을 떼면 취소됩니다.
- 같은 위치에서 5 ms 안에 같은 이벤트가 또 오면 한 번만 발생시킵니다. 터치한 뒤 브라우저가 이어서 보내는 mouse 이벤트가 중복되지 않게 하기 위해서입니다.
- 마우스 오른쪽 버튼은 변환하지 않습니다. 우클릭은 `contextmenu` 로 받습니다.
- 펜은 따로 처리하지 않습니다. 브라우저가 펜 입력을 mouse 이벤트로도 보내므로 마우스와 같은 이벤트로 오는 것으로 보입니다 <Badge type="danger" text="검증 필요" />.

| 함수 | 설명 |
| --- | --- |
| `isTouchEvent(e)` | 터치 이벤트인지. Android, iPhone, iPad 에서는 마우스로 눌러도 `true` |
| `isLastEventTouch(doc?)` | 마지막으로 발생시킨 이벤트가 터치였는지 |
| `enable(doc?)` / `disable(doc?)` | 그 document 의 변환을 켬 / 끔 |
| `registerDocument(doc)` / `unregisterDocument(doc)` | iframe 안처럼 다른 document 에서도 변환하기 / 그만두기 |

## 크기 변화 받기

| 방법 | 감지 대상 | 콜백 | 비고 |
| --- | --- | --- | --- |
| `widget.addEvent('onResize', fn)` | 위젯 프레임 | 인자 없음 | [widget 객체](/widget/widget-api) |
| `new ResizeObserver(fn)` (브라우저) | 요소 | `entries` | 다른 모듈이 필요 없음 |
| `Dom.addResizeObserver(ctx, el, fn)` | 요소 | `fn.call(ctx, entries)`, 20 ms 동안 모음 | 해제할 때 다른 리스너가 해제될 수 있음 (아래 경고) |
| `Dom.addResizeListener(el, fn)` | 요소 | `fn(el)`, 한 프레임에 한 번 | 요소 안에 `iframe` 을 넣음. `position: relative` 필요 |
| `new ResizeSensor(el, fn)` | 요소, 배열, NodeList | 인자 없음, 한 프레임에 한 번 | ENOX 계열 화면이 씀 |

### ResizeSensor

```js
require(['DS/ResizeSensor/js/ResizeSensor'], function (ResizeSensor) {
  const sensor = new ResizeSensor(container, function () {
    onContainerResize(container.offsetWidth, container.offsetHeight);
  });
  sensor.detach();
});
```

- 외부 라이브러리 css-element-queries 의 ResizeSensor 입니다. 요소 안에 숨은 `div.resize-sensor` 를 넣고 그 안의 스크롤 위치 변화로 크기 변화를 감지합니다.
- 요소의 `position` 이 `static` 이면 **`relative` 로 바꿉니다**.
- 콜백에 인자가 없습니다. 크기는 `offsetWidth`, `offsetHeight` 로 직접 읽습니다.
- 등록할 때는 콜백을 호출하지 않습니다. 등록한 뒤 크기가 바뀔 때만 호출합니다.
- `sensor.detach(fn?)` 또는 `ResizeSensor.detach(el, fn?)` 로 해제합니다. 콜백이 모두 해제되면 넣은 `div` 도 지웁니다.
- 2025 와 2026 의 동작이 같습니다.

::: warning Dom.removeResizeObserver 는 첫 번째 리스너를 해제합니다
어느 리스너를 전달해도 그 요소에 **가장 먼저** 등록한 리스너가 해제됩니다 (2025, 2026 모두). 한 요소에 `addResizeObserver` 로 여러 개를 등록하고 하나만 해제하면 다른 리스너가 멈춥니다. 한 요소에 하나만 등록하거나 브라우저 `ResizeObserver` 를 직접 씁니다.
:::

## Utils

`DS/Utilities/Utils` 입니다. `DS/WebappsUtils/Utils` ([WebappsUtils](/amd/webapps-utils)) 와 다른 모듈입니다.

| 함수 | 설명 |
| --- | --- |
| `debounce(fn, ms, immediate?)` | 마지막 호출 뒤 `ms` 동안 다시 호출되지 않으면 `fn` 을 한 번 실행. `ms` 자리에 함수를 전달하면 호출할 때마다 그 반환값을 씀. `immediate` 가 `true` 면 처음 호출할 때 바로 실행 |
| `throttle(fn, ms)` | 첫 호출은 바로 실행. 그 뒤 `ms` 안에 온 호출은 마지막 것만 `ms` 뒤에 실행 |
| `applyMixin(Target, Mixin)` | `Mixin.prototype` 의 속성을 `Target.prototype` 에 복사. 둘 다 생성자여야 함 |
| `getUnsafeHTMLContentValueToApply(값)` | HTML 을 그대로 넣어도 되는지. `값` 이 있으면 그 값, `undefined` 면 localStorage `WebUX_XSS` 가 `'unsafe'` 일 때만 `true` |
| `getDocumentOwner(el)` / `getDocumentWindow(el)` | 요소(또는 WUX 컨트롤)의 document / window |
| `getScrollbarWidth(force?)` | 스크롤바 너비(px). 한 번 계산한 값을 계속 반환하고, `force` 가 `true` 면 다시 계산함 |
| `saveDataInLocalPreferences(id, 키, 이름, 값)` | localStorage `키` 에 `{ id: { 이름: 값 } }` JSON 으로 저장. `id` 는 문자열 또는 `identifier` 를 가진 객체 |
| `getDataFromLocalPreferences(id, 키, 이름)` / `deleteDataFromLocalPreferences(id, 키, 이름?)` | 위 값 읽기 / 삭제. OOTB 는 패널 너비와 접힘 상태를 이렇게 저장함 |
| `compare(a, b)` | 값이 같은지 비교. 같으면 `0`, 크기를 정할 수 있으면 `1` / `-1`, 객체끼리 다르거나 한쪽이 `undefined` 면 `2` / `-2`. `sort` 의 비교 함수로는 쓰지 않음 |
| `clamp(최소, 최대, 값)` | 값을 최소와 최대 사이로 제한함. **인자 순서 주의** (아래 경고) |
| `isMouseOverElement(el, { x, y })` | 좌표가 요소의 영역 안인지 |
| `isFunction`, `isObject`, `isPlainObject`, `isPromise`, `isHTMLElement`, `isNumber` | 타입 검사 |
| `getDecimalSeparator(locale?)` | 소수점 기호. [언어와 사용자 환경설정](/widget/i18n-preferences#날짜와-숫자-쓰기) |

::: warning Utils.clamp 는 (최소, 최대, 값) 순서입니다
`Utils.clamp(minValue, maxValue, value)` 로 호출합니다. lodash 의 `_.clamp(값, 최소, 최대)` 순서로 전달하면 잘못된 값이 나옵니다.
:::

## TouchUtils

| 함수 | 설명 |
| --- | --- |
| `getTouchMode()` | 터치 모드면 `true`. iPad, iPhone, Android 에서 `DS/Core/Core` 가 켬. 데스크톱은 `undefined` |
| `setTouchMode(bool, doc?)` | `touchMode` 를 따로 정하지 않은 WUX 컨트롤을 모두 바꿈. 바뀐 컨트롤이 있으면 document 에 `touchChange` 이벤트가 발생함 |
| `applyTouch(el, bool)` | 그 요소 안의 WUX 컨트롤의 `touchMode` 를 정함 |
| `subscribeToTouchChange(el, fn)` / `unsubscribeToTouchChange(id)` | 터치 모드가 바뀔 때 `fn` 을 호출 / 해제. 새 값은 인자로 오지 않으므로 `fn` 안에서 `getTouchMode()` 로 읽음 |

OOTB 는 터치 모드일 때 여백과 크기를 키웁니다. 예를 들어 `TouchUtils.getTouchMode() ? '8px' : '5px'` 처럼 씁니다.

## UUID, Array, KeyboardUtils

| 함수 | 설명 |
| --- | --- |
| `UUID.v4()` | `'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'` 형식. `Math.random` 으로 만듦 |
| `UUID.createUUID()` | 브라우저에 `crypto.randomUUID` 가 있으면(HTTPS 페이지) 그것으로 만들고, 없으면 `v4()` 와 같음 |
| `Array.clear(arr, returnNull?)` | 전달한 배열을 비우고 **새 빈 배열**을 반환함. 두 번째 인자가 `true` 면 `null` 을 반환함 |
| `Array.optimizedForEach(arr, fn)` | `fn(item, index)`. `{ breakForEach: true }` 를 반환하면 멈춤 |
| `Array.pushUnique(arr, item)` | 배열에 없을 때만 추가하고 `true` 를 반환함. 이미 있으면 `false` |
| `Array.getIndexOfElement(arr, 키, 값)` | `arr[i][키] === 값` 인 첫 위치. 없으면 `-1` |
| `Array.insertInArray(arr, item, 기준, 'before'?, 키?)` | 기준 항목 뒤에 넣음. `'before'` 를 전달하면 앞에 넣음 |
| `Array.arrayMove(arr, from, to)`, `array2dMove`, `array2dTranspose(arr2d)` | 항목 위치 옮기기, 2 차원 배열의 행과 열 바꾸기 |

```js
input.addEventListener('keydown', function (e) {
  if (e.keyCode === KeyboardUtils.ENTER) {
    save();
  } else if (e.keyCode === KeyboardUtils.ESCAPE) {
    cancel();
  }
});
```

- `KeyboardUtils` 의 상수는 `keyCode` 숫자입니다. `ENTER` 13, `ESCAPE` 27, `SPACE` 32, `TAB` 9, `DELETE` 46, `BACKSPACE` 8, 화살표 `LEFTARROW` 37 ~ `ARROWDOWN` 40, `A` ~ `Z`, `KEY0` ~ `KEY9`, `NUMPAD0` ~ `NUMPAD9`, `F1` ~ `F12` 등이 있습니다. OOTB 는 `e.keyCode === KeyboardUtils.ENTER` 로 비교합니다.
- 판별 함수: `validate(code)` (Space, Enter), `increase` / `decrease` (위·오른쪽 / 아래·왼쪽 화살표), `next` / `previous`, `isArrowKey`, `isFKey`, `isAlphaNumeric`, `isNumber`, `isInteractiveKey`.
- `isNumber(code)` 는 숫자 키패드만 확인합니다. 키보드 윗줄의 숫자 키까지 확인하려면 `isNumber(code, true)` 로 호출합니다.
- `isNumericKey` 는 `KEY1` ~ `KEY9` 만 확인하므로 `0` 키는 `false` 입니다.

## 그 밖의 DS/Utilities 모듈

| 모듈 | 함수 | 설명 |
| --- | --- | --- |
| `DateUtils` | `convertToDate(값)`, `areDatesEqual(a, b, 'time'?)`, `compare(a, b, 'time'/'month'?)`, `isDateInBetween(d, from, to, 'day'/'month'/'time')`, `addToDate(d, n, 'year'/'month'/'day')`, `isLeapYear` | 날짜 비교, 더하기. 문자열로 변환하기는 [언어와 사용자 환경설정](/widget/i18n-preferences#날짜와-숫자-쓰기) |
| `StringUtils` | `toComparable(s, { toLowerCase })`, `compareLocal(a, b, { lang, sensitivity })`, `sortLocal(arr, opts)`, `isEqualLocal` | 악센트 제거, `Intl.Collator` 비교. 빈 값도 처리 |
| `Object` | `areEquals(a, b)`, `deepFreeze(obj)`, `isLiteralObject(v)` | 깊은 비교, 안쪽 객체까지 `Object.freeze` 하기, `{}` 형태의 객체인지 |
| `DeviceUtils` | `isMobileiOS()`, `isAndroid()`, `isIE()` | 기기 판별 |
| `Debug` | `log(분류, ...)`, `beginMeasure(이름)` / `endMeasure(이름)` | `console.debug`, `console.time` 등으로 출력. `enableLog(분류)`, `enableMeasure()` 또는 localStorage `WEBUI_DEBUG_LOG` (`'["All"]'` 또는 분류 배열), `WEBUI_DEBUG_MEASURE` (`'true'`) 로 켬 |
| `Scroll` | `getPosition(el)` | `{ x: -scrollLeft, y: -scrollTop }` |
| `DocUtils` | `getWebUXPropertyDocumentation` | WUX 속성 설명 문서 찾기 (Tweakers 도움말) |
| `Simulate` | `simulateMouse`, `simulateKeyDown`, `simulateDragDrop`, `simulateChange` ... | 테스트 코드에서 마우스, 키 이벤트를 발생시킴 |
| `Css`, `Color`, `Data`, `TreeUtils`, `RAFDispatcher`, `WUXUWAUtils`, `Xml`, `MouseEvents`, `ReusableContentsManager` | - | 컨트롤 내부용. ReusableContentsManager 는 [셀 직접 그리기](/datagridview/custom-cell) |

## 같은 일을 하는 함수

| 하고 싶은 일 | 후보 | 쓸 것 |
| --- | --- | --- |
| 요소 만들기 | `UWA.createElement`, `Dom.createElement`, `document.createElement` | `UWA.createElement`. `Dom.createElement` 는 2026 에서 옵션이 바뀜 |
| 이벤트 등록 | `addEventListener`, UWA `addEvent` ([DOM](/uwa/element)), `Dom.addEventOnElement` | 화면을 없앨 때 한꺼번에 해제하거나 그리드 셀 편집기를 직접 만들 때는 `Dom.addEventOnElement`, 그 밖에는 나머지 둘 중 하나 |
| debounce | `DS/Utilities/Utils.debounce`, `DS/WebappsUtils/Utils.debounce` | 둘 다 `(fn, ms, immediate)` 로 동작이 같음. Utilities 쪽은 `ms` 에 함수도 받음 |
| throttle | `DS/Utilities/Utils.throttle(fn, ms)`, `DS/WebappsUtils/Utils.throttle(fn, ms, leading, trailing, ctx)` | **동작이 다름**. Utilities 쪽은 첫 호출을 바로 실행하고 마지막 호출을 뒤에 한 번 더 실행함. WebappsUtils 쪽은 `leading` 이 `true` 일 때만 첫 호출을 바로, `trailing` 이 `true` 일 때만 뒤에 한 번 더 실행함 |
| UUID | `UUID.v4()`, `UUID.createUUID()`, `WebappsUtils/Utils.uuid()`, `UWA.Utils.getUUID()`, `crypto.randomUUID()` | 모두 v4 형식 문자열. 의존성을 늘리지 않으려면 `UWA.Utils.getUUID()`, 추측하기 어려워야 하면 `crypto.randomUUID()` (HTTPS 페이지에서만 있음) |
| 깊은 비교 | `UWA.equals`, `DS/Utilities/Object.areEquals`, `Utils.areObjectsEqual` | `UWA.equals` ([Core 유틸리티](/uwa/core)) |
| 타입 검사 | `UWA.is(v, type)`, `Utils.isPlainObject` 등 | `UWA.is` |
| 로그 | `DS/Logger/Logger`, `console`, `UWA.log`, `WUX.log(msg, level)`, `DS/Utilities/Debug.log`, `DS/WebappsUtils/Console`, `DS/WebUtils/Logger` | `DS/Logger/Logger`. `WUX.log` 는 `WUX.setLogLevel(숫자)` 를 호출하기 전에는 아무것도 출력하지 않음 |
| 요소 크기 변화 | `ResizeObserver`, `Dom.addResizeObserver`, `Dom.addResizeListener`, `ResizeSensor`, `onResize` | [크기 변화 받기](#크기-변화-받기) |
| 터치인지 확인 | `TouchUtils.getTouchMode()`, `PointerEvents.isTouchEvent(e)`, UWA `Client.Features.touch`, `DeviceUtils.isMobileiOS()` | 화면 크기와 여백을 정할 때는 `getTouchMode()` (WUX 컨트롤도 이 값을 따름), 이벤트 하나를 판별할 때는 `isTouchEvent(e)` |
| 키 판별 | `KeyboardUtils.ENTER` (`keyCode`), `event.key` | OOTB 와 맞추려면 KeyboardUtils, 새 코드는 `event.key === 'Enter'` 도 됨 |
| 언어에 맞는 문자열 비교 | `StringUtils.compareLocal`, `Intl.Collator`, `localeCompare` | `null` 이나 `undefined` 가 섞여 있으면 `compareLocal(a, b, { lang: widget.lang })` |
| HTML escape | `UWA.String.escapeHTML`, `StringUtils.escapeHTML` <Badge type="warning" text="2026" /> | `UWA.String.escapeHTML` (두 버전 모두 있음) |
| 날짜를 문자열로 변환 | `Intl.DateTimeFormat`, `DateUtils.convertToString` <Badge type="tip" text="2025" />, `DateUtils.formatDateToString` <Badge type="warning" text="2026" />, `UWA.Date.strftime` | [언어와 사용자 환경설정](/widget/i18n-preferences#날짜와-숫자-쓰기) |
| 화면 상태 저장 | `Utils.saveDataInLocalPreferences`, `widget.setValue` | 위젯마다 따로 저장하려면 `widget.setValue` ([위젯 설정](/widget/preferences)) |

## DS/Core/Core 의 WUX 함수

`DS/Core/Core` 를 읽으면 생기는 전역 `WUX` 에도 몇 가지 함수가 있습니다.

| 함수 / 속성 | 설명 |
| --- | --- |
| `WUX.currentLanguage` | 화면 언어. [언어와 사용자 환경설정](/widget/i18n-preferences) |
| `WUX.currentFormatsLanguage` <Badge type="tip" text="2025" /> | 날짜와 숫자 형식의 언어 |
| `WUX.onFormatsLanguageChange(fn)` / `offFormatsLanguageChange(fn)` <Badge type="tip" text="2025" /> | 형식 언어가 바뀔 때 호출할 함수 등록 / 해제 |
| `WUX.setLogLevel(n)`, `WUX.log(msg, level?)`, `WUX.warn(msg, level?)` | `level` 이 `n` 이하일 때만 콘솔에 출력. `n` 의 기본값이 0 이라 처음에는 출력되지 않음 |
| `WUX.enableWUXConsole()`, `getWUXConsole()` | 화면에 로그를 표시하는 너비 200 px 상자를 `body` 에 추가함 / 그 상자를 반환함 |
| `WUX.setFullscreen()` | 디버그용. 호출하면 운영 환경에서 쓰지 말라는 경고가 콘솔에 남음 |

## WebUtils, WebUAUtils

| 모듈 | 내용 |
| --- | --- |
| `DS/WebUtils/*` | 3DPlay 계열 내부 도구 (`Logger` 래퍼, `StringUtils.sprintf` / `getExtension`, `Vector2`, `GeometryUtils`, `Profiler`, `ContextedSingleton` ...). 일반 위젯은 쓰지 않음 |
| `DS/WebUAUtils/WebUAUtils` | 앱 도움말(User Assistance) 열기: `getMoreHelpCallback`, `getEmbeddedHelpFullPath`, `setPanelHelpMode`, `setAppid`, `getHelpFullPath`, `displayHelp` |

## 2026 변경

| 모듈 | 2026 |
| --- | --- |
| `Dom` | `createElement` 옵션이 `{ className, style, text }` 로 바뀜 ([위 경고](#요소-만들기와-찾기)), `setAttributes` 없어짐, `setStyles` 가 숫자에 `px` 를 붙이지 않음. `generateIcon` 이 `userPresence`, `countryFlag`, `step` 형식을 더 받음. `generateValidityIcon`, `getCountryNameFromSymbol` 추가 |
| `DateUtils` | `convertToString` 없어짐 → `formatDateToString`, `formatDateToRelativeTime`, `getDatePlaceholder`. `convertToDate` 가 `'2024-05-01'` 처럼 날짜만 있는 문자열을 **현지 자정**으로 읽음 (2025 는 `new Date()` 그대로라 UTC 자정) |
| `Utils` | `getStringFromNumber`, `isWidgetPrefActivated`, `triggerEvent` 없어짐. `typeOf`, `equals`, `clone`, `merge`, `extend` 는 `DS/UWAUtils/WUXUWAUtils` 의 것을 붙임. `dynamicRequire2`, `isIconDefinition` 추가 |
| `StringUtils` | `escapeHTML`, `unescapeHTML`, `camelCase`, `extract` 추가 |
| `Array` | `makeUnique` 추가 |
| `KeyboardUtils` | `getKeyCode(이름)` 추가. `'ENTER'`, `'TAB'`, `'F1'` 같은 이름을 WebDriver(브라우저 자동화 테스트)가 쓰는 키 문자로 바꿈. 이벤트의 `keyCode` 숫자가 아님 |
| `Debug` | `applyVisualDebug`, `applyCheckerboard` 추가 |
| 새 모듈 | `DS/Utilities/LanguageUtils`, `DS/Utilities/NumberUtils` ([언어와 사용자 환경설정](/widget/i18n-preferences#_2026-변경)), `DS/Utilities/LoadingUtils` (`loadScripts`, `loadJSFiles`, `loadCSSFiles`) |
| 이름 바뀜 | `DS/Utilities/WUXUWAUtils` → `DS/UWAUtils/WUXUWAUtils`. 2025 의 `DS/UWAUtils/WUXUWAUtils2` 는 2026 에 없음 |
| `DS/Core/Core` | `WUX.currentFormatsLanguage`, `onFormatsLanguageChange` 없어짐 → `WUX.regionalFormatLanguage`, `onRegionalFormatLanguageChange` |
| `DS/Core/PointerEvents` | 상수와 함수 이름은 같음. Shadow DOM 안의 요소에서 발생한 이벤트도 감지함 |
| 바뀌지 않음 | `Logger`, `ResizeSensor`, `TouchUtils`, `UUID` |

2026 `Dom.createElement` 의 `text` 는 `innerText` 로 넣습니다. `textContent` 와 달리 `\n` 이 `<br>` 로 바뀌어 줄이 나뉩니다.

### LoadingUtils <Badge type="warning" text="2026" />

`DS/Utilities/LoadingUtils` 는 AMD 모듈이 아닌 파일을 `document.head` 에 태그로 추가해 불러옵니다. 2026 의 WUXRichText 가 ckeditor5 를 이것으로 불러옵니다 ([외부 라이브러리](/amd/libraries)).

| 함수 | 내용 |
| --- | --- |
| `loadScripts(urls, callback)` | ES 모듈 파일을 `<script type="module">` 로 읽고, 파일마다 내보낸 값(export)을 모아서 전달함. 모두 끝나면 `callback([{ url, status: 'success', exports } 또는 { url, status: 'error', error }])` (순서는 `urls` 순서) |
| `loadJSFiles(urls, callback)` | 일반 스크립트를 **하나씩 차례로** 읽고 끝나면 `callback()`. 이미 `head` 에 같은 주소가 있으면 건너뛰고, 읽는 중이면 그 로드를 기다림. 파일 하나라도 읽지 못하면 `callback` 이 호출되지 않음. 전달한 `urls` 배열은 비워지므로 다시 쓰려면 복사해서 전달함 |
| `loadCSSFiles(urls)` | `<link rel="stylesheet">` 를 추가. 이미 있는 주소는 건너뜀. 로드가 언제 끝났는지는 알 수 없음 |

- `loadJSFiles` 와 `loadCSSFiles` 는 `https://` 로 시작하는 전체 주소를 전달했을 때만 이미 추가한 파일인지 구별합니다. `../` 나 `/` 로 시작하는 주소는 호출할 때마다 다시 추가되므로, `WebappsUtils.getWebappsBaseUrl() + '폴더/파일.css'` 처럼 전체 주소로 만들어 전달합니다.
- `loadScripts` 는 확인하지 않고 매번 추가합니다.
