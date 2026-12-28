# PubSub (Events, ModelEvents) <Badge type="info" text="원본 분석" />

`DS/CoreEvents` 에는 이벤트를 발행(publish)하고 구독(subscribe)하는 이벤트 버스가 두 개 있습니다.

| 모듈 | 형태 | 범위 | 쓰는 경우 |
| --- | --- | --- | --- |
| `DS/CoreEvents/Events` | 싱글톤 (전역 `WUX.Events` 와 같은 객체) | 창(window) 하나에 하나 | 같은 창의 다른 모듈과 이벤트를 주고받을 때 |
| `DS/CoreEvents/ModelEvents` | 클래스. `new` 로 만듦 | 만든 객체마다 따로 | 내 화면 안에서만 이벤트를 주고받을 때 |

둘 다 **동기 호출**입니다. `publish` 가 끝나기 전에 구독 함수가 모두 실행됩니다.

샘플: [01_pubsub.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/EventsSample/01_pubsub.html) (Events, ModelEvents 호출 순서와 전파)

## Events (전역)

```js
require(['DS/CoreEvents/Events'], function (Events) {
  const token = Events.subscribe({ event: 'myapp/part-saved' }, function (data) {
    console.log('저장됨', data.id);
  });

  Events.publish({ event: 'myapp/part-saved', data: { id: 'PRT-0001' } });

  Events.unsubscribe(token);
});
```

| 메서드 | 설명 |
| --- | --- |
| `publish({ event, data })` | 구독 함수에 `data` 하나만 전달 |
| `publish({ event, data, useFullInfos: true })` | 구독 함수에 `{ event, data, useFullInfos }` 객체 전체를 전달 (2025 만) |
| `subscribe({ event }, fn)` | 토큰 문자열(`'0'`, `'1'` ...)을 반환함 |
| `subscribeOnce({ event }, fn)` | 한 번 받으면 스스로 해제. 토큰을 반환함 |
| `unsubscribe(token)` | 토큰으로 해제 |

`unsubscribeAll` 은 **없습니다**. 받은 토큰을 모아 두었다가 직접 해제합니다.

### 이벤트 이름

이름은 앞뒤에 `/` 를 붙이고 연속된 `/` 를 하나로 줄여서 저장합니다.

| 쓴 이름 | 실제 키 |
| --- | --- |
| `'onReady'` | `/onReady/` |
| `'/onReady'` | `/onReady/` |
| `'myapp//saved/'` | `/myapp/saved/` |

그래서 `'onReady'` 로 구독하고 `'/onReady/'` 로 발행해도 받습니다. 와일드카드는 없습니다. `'/myapp/'` 를 구독해도 `'/myapp/saved/'` 는 받지 않습니다.

::: tip 이름 붙이기
전역 버스라서 이름이 겹치면 다른 코드가 발행한 이벤트까지 받습니다. ENOVIA 코드도 `'/' + 위젯id + '3DPLAY/RIGHTPANEL/OPEN'` 처럼 앞에 고유 값을 붙입니다. 직접 만드는 이벤트는 `'회사약어/앱/동작'` 형태를 권장합니다.
:::

### OOTB 에서 자주 보이는 이벤트 이름

모두 `Events` 로 발행되는 것은 아닙니다. 이벤트를 발행하는 객체와 같은 객체에서 구독해야 받을 수 있습니다.

| 이름 | 발행하는 객체 | 내용 |
| --- | --- | --- |
| `/VISU/` | `Events` | 3D 뷰어의 클릭, 시점 변경 등. 종류는 `data.eventType`(예: `'@onViewpointChange'`)으로 구분 |
| `onRootAdded`, `onRootRemoved` | 3D 뷰어 객체 | 3D 뷰어에 최상위 객체가 추가되거나 제거됨. 3DPlay 는 `onRootAdded` 를 `Events` 로도 발행 |
| `webinwin:web:notification` | `ModelEvents` | CAD 같은 데스크톱 프로그램 안에 띄운 웹 화면이 그 프로그램에 보내는 알림 |
| `triptych-show-panel`, `triptych-hide-panel` | `ModelEvents` | 좌우 패널 열기 / 닫기 |
| `information-panel-close` | `ModelEvents` | 정보 패널 닫기 |
| `license:error` | `DS/PubSub/PubSub` | WAFData 가 라이선스 오류 때 발행. `Events.subscribe` 로는 받지 못함 ([서버 호출](/uwa/request#promise-로-감싸기)) |

3DPlay 는 `/<ctx>/ASSET/LOADINGFINISHED/` 처럼 `ctx`(3DPlay 하나를 구분하는 컨텍스트 id)를 앞에 붙인 이름으로 발행합니다 ([3DPlay 이벤트](/widget/3dplay#이벤트-options-callbacks)).

## ModelEvents

`new ModelEvents(options)` 로 버스를 만들고 여러 UI 구성 요소에 같은 객체를 전달해 씁니다. 다른 모듈과 이름이 겹칠 걱정이 없습니다.

```js
require(['DS/CoreEvents/ModelEvents'], function (ModelEvents) {
  const bus = new ModelEvents();

  const token = bus.subscribe({ event: 'row-selected' }, function (data, token) {
    console.log(data.id);
  });

  bus.publish({ event: 'row-selected', data: { id: 'PRT-0001' } });
  bus.unsubscribe(token);
  bus.destroy();
});
```

### 생성 옵션

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| `parent` | `null` | 부모 ModelEvents (또는 배열). 발행한 이벤트가 부모에게도 전파됨 (`target` 이 있을 때만) |
| `target` | `null` | 발행한 쪽을 나타내는 값. 이 값이 있으면 구독 함수가 `data` 대신 이벤트 정보 객체를 받음 (아래 표) |
| `callMode` | `'desc'` | `'desc'` 는 나중에 구독한 함수부터 호출. `'asc'` 는 먼저 구독한 순서 |
| `asyncPropagation` | `false` | `true` 면 부모 전파를 `setTimeout(0)` 으로 미룸 |
| `debug.delay` | `0` | 구독 함수 호출을 늦출 시간(ms). `target` 이 있을 때만 적용됨 |

### 메서드

| 메서드 | 설명 |
| --- | --- |
| `publish({ event, data, context, target, propagate })` | `context` 는 구독 함수의 `this`. `propagate: false` 면 부모로 전파하지 않음 |
| `subscribe({ event }, fn)` | 토큰 반환. `fn(data, token)` |
| `addEventListener(name, fn)` | `subscribe({ event: name }, fn)` 과 같음 |
| `subscribeOnce({ event }, fn)` | 한 번 받으면 자동으로 해제. 토큰 반환. `fn(data)` |
| `unsubscribe(token)` | 해제 |
| `unsubscribeAll()` | 모든 구독 해제. `{ event }` 를 전달하면 그 이름만 해제하지만, 같은 이름의 구독이 둘 이상이면 일부가 해제되지 않고 남으므로 `unsubscribe(token)` 을 씀 |
| `disableEvents()` / `enableEvents()` | 발행을 막음 / 다시 허용. 호출 횟수를 세므로 짝을 맞춰 호출. `enableEvents()` 를 더 많이 호출해도 발행이 막힘 |
| `destroy()` | 모든 구독을 해제하고 정리. 그 뒤에는 이 객체를 쓸 수 없음 |

### 구독 함수가 받는 값

| 상황 | 첫 번째 인자 |
| --- | --- |
| `target` 이 없음 (기본) | `data` 그대로 |
| `target` 이 있음 | `{ event, formattedEvent, parent, target, data, options, propagate, stopPropagation() }` |

### 부모 전파

```js
const root = new ModelEvents({ target: 'root' });
const child = new ModelEvents({ target: 'child', parent: root });

root.subscribe({ event: 'changed' }, function (e) {
  console.log(e.target, e.data);
});
child.subscribe({ event: 'changed' }, function (e) {
  if (e.data.local) { e.stopPropagation(); }
});

child.publish({ event: 'changed', data: { local: false } });
```

- 위 예에서 `root` 의 구독 함수가 받는 `e.target` 은 `'child'` 입니다. 발행한 쪽의 `target` 이 그대로 전달됩니다.
- 전파는 `target` 이 있을 때만 일어납니다.
- `disableEvents()` 는 그 객체의 발행만 막습니다. 부모를 막아도 자식은 발행되고, 부모로 전파된 이벤트만 부모에서 멈춥니다.

## 주의

- **구독 함수에서 예외가 나면 나머지 함수는 호출되지 않습니다.** 예외는 `publish` 를 호출한 코드까지 전달됩니다. 구독 함수 안에서 직접 예외를 처리합니다.
- 기본(`desc`)은 **나중에 구독한 함수가 먼저** 호출됩니다. 순서에 기대는 코드를 만들지 않습니다.
- `Events.subscribe` 에 세 번째 인자를 전달해도 동작은 같습니다. 쓰이지 않는 인자입니다.
- 화면을 없애도 `Events` 구독은 남습니다. 화면을 다시 만들면서 또 구독하면 같은 이벤트에 함수가 여러 번 실행되므로, 화면을 없앨 때(위젯은 `onUnload`) 토큰으로 해제합니다.

## 2026

| 항목 | 내용 |
| --- | --- |
| `Events` <Badge type="warning" text="2026" /> | `class` 의 static 메서드. `new Events()` 하면 오류 |
| `useFullInfos` <Badge type="warning" text="2026" /> | 없어짐. 항상 `data` 만 전달 |
| 인자 검사 <Badge type="warning" text="2026" /> | `event` 가 없거나 빈 문자열이면 콘솔에 경고를 남김 (구독과 발행은 그대로 됨). 두 번째 인자가 함수가 아니면 경고를 남기고 구독하지 않음 |

## 관련 문서

- 다른 위젯과 통신: [InterCom](/uwa/intercom), [PlatformAPI](/widget/platform-api)
- UWA 클래스 이벤트(`addEvent`, `dispatchEvent`): [클래스](/uwa/class)
