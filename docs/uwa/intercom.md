# 위젯 간 통신 (InterCom) <Badge type="info" text="원본 분석" />

`UWA/Utils/InterCom` 은 서로 다른 창(iframe, 위젯)끼리 이벤트를 주고받는 모듈입니다. 한쪽이 **Server** 를 열고, 다른 쪽이 **Socket** 으로 연결해 이벤트 이름과 데이터를 보냅니다. 내부에서는 브라우저의 `postMessage` 를 씁니다.

## 구조

```
상위 창 (예: 대시보드)                     iframe / 위젯
┌──────────────────────────┐              ┌──────────────────────────┐
│ new InterCom.Server(id)  │ ◀─ subscribe ─│ new InterCom.Socket()    │
│ server.addListener(...)  │ ◀─ dispatch ──│ socket.dispatchEvent(...) │
│ server.dispatchEvent(...) │ ── dispatch ─▶│ socket.addListener(...)   │
└──────────────────────────┘              └──────────────────────────┘
```

## Server 열기

```js
require(['UWA/Utils/InterCom'], function (InterCom) {
  const server = new InterCom.Server('my.intercom.server');

  server.addListener('onPartSelected', function (data, info) {
    console.log('선택된 부품', data.id);
  });
});
```

- 같은 id 로 Server 를 다시 만들면 기존 Server 는 연결이 끊깁니다.
- `server.dispatchEvent(이름, 데이터)` 는 연결된 모든 Socket 에 보냅니다.

## Socket 으로 연결하기

```js
require(['UWA/Utils/InterCom'], function (InterCom) {
  const socket = new InterCom.Socket('my.widget.socket');
  socket.subscribeServer('my.intercom.server', window.parent, targetOrigin);

  socket.addListener('onRefresh', function (data) {
    console.log('새로고침 요청', data);
  });

  socket.dispatchEvent('onPartSelected', { id: 'PRT-0001' });
});
```

| 메서드 | 설명 |
| --- | --- |
| `new InterCom.Socket(id?)` | 소켓 생성. id 는 이 소켓의 이름으로, 특정 소켓에만 보낼 때 이 이름으로 지정함 |
| `subscribeServer(serverId, targetWindow?, origin?)` | Server 에 연결. 생략하면 `targetWindow` 는 `window.parent`, `origin` 은 현재 창의 출처 |
| `dispatchEvent(event, data, targetSockets?, servers?)` | 이벤트 보내기. Server 와, 그 Server 에 연결된 다른 Socket 이 모두 받음. `targetSockets` 를 주면 Socket 가운데서는 그 이름의 소켓만 받음 |
| `addListener(event, fn(data, info))` / `removeListener` | 이벤트 받기 |
| `disconnect()` | 연결 해제 |

- Server 의 연결 응답이 오기 전에 보낸 이벤트는 쌓아 두었다가 연결되면 보냅니다. `subscribeServer` 직후 바로 `dispatchEvent` 해도 됩니다.
- 데이터는 JSON 으로 바뀌어 전달되므로 함수, DOM 요소, 순환 참조는 보낼 수 없습니다. Server 에서 순환 참조가 있는 데이터를 보내면 콘솔에 오류가 남고 Socket 연결이 끊깁니다.
- 상대 창의 출처(origin)가 이 창과 다르면 `subscribeServer` 의 세 번째 인자에 그 창의 출처(`https://호스트`)를 넣어야 연결됩니다.

::: tip isPublic
일부 코드는 `new InterCom.Server(id, { isPublic: true })` 를 쓰지만, 2025 와 2026 의 InterCom 은 이 옵션을 읽지 않습니다. 넣어도 효과가 없습니다.
:::

OOTB 가 연결하는 Server 이름 예: `SearchComServer` ([3DSearch 에서 골라 오기](/widget/search)), `com.ds.tagger6w` ([6W 태그 연동](/widget/tagger)), `MainMenuBar` ([대시보드 상단 바](/widget/top-bar)), `com.ds.compass` ([Compass 에 선택 객체 알리기](/widget/compass-pubsub#동작-방식)).
