# 알림 메시지 (Notifications) <Badge type="info" text="원본 분석" />

화면 오른쪽 위에 뜨는 알림 메시지입니다. 정보와 성공은 일정 시간 뒤 사라지고, 경고와 오류는 화면에 남습니다. 메시지를 **보관하는 모듈** 과 **화면에 그리는 모듈** 이 나뉘어 있어서, 둘을 한 번 연결해야 알림이 화면에 나옵니다.

샘플: [03_feedback.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/03_feedback.html)

## 기본 사용

```js
require([
  'DS/Notifications/NotificationsManagerUXMessages',
  'DS/Notifications/NotificationsManagerViewOnScreen'
], function (UXMessages, ViewOnScreen) {
  ViewOnScreen.setNotificationManager(UXMessages);

  UXMessages.addNotif({ level: 'success', message: '저장했습니다.' });
  UXMessages.addNotif({ level: 'error', title: '저장 실패', message: '권한이 없습니다.' });
});
```

| 모듈 | 하는 일 |
| --- | --- |
| `NotificationsManagerUXMessages` | 메시지 보관 (싱글턴). `addNotif` 로 추가 |
| `NotificationsManagerViewOnScreen` | 화면에 표시 (싱글턴). `document.body` 에 `ul.wux-notification-screen` 을 추가해 둠 |

::: warning setNotificationManager 를 호출하지 않으면 아무것도 안 보입니다
`ViewOnScreen` 은 처음에 연결된 관리자가 없습니다. `addNotif` 만 호출하면 이력에만 쌓이고 화면에는 나오지 않습니다. 앱 시작 때 `ViewOnScreen.setNotificationManager(UXMessages)` 를 한 번 호출합니다. 같은 관리자로 다시 호출해도 문제없습니다.
:::

두 모듈은 각각 객체를 하나만 만들어 두고, 불러오는 쪽이 모두 그 객체를 함께 씁니다. 그래서 같은 페이지(프레임)에서 다른 코드가 이미 연결하고 `setFadeOutPolicy` 등을 바꿔 두었으면 그 설정이 그대로 적용됩니다.

## addNotif 옵션

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>level</code> | <code>'info'</code> | <code>info</code>, <code>success</code>, <code>warning</code>, <code>error</code> |
| <code>title</code> | <code>''</code> | 굵은 제목 |
| <code>subtitle</code> | <code>''</code> | 부제목 |
| <code>message</code> | <code>''</code> | 본문 |
| <code>sticky</code> | <code>false</code> | <code>true</code> 면 자동으로 사라지지 않음 |
| <code>category</code> | <code>''</code> | 분류. 이 값으로 표시할 알림을 거르거나 한꺼번에 지울 수 있음 |
| <code>action</code> | - | <code>{ label, callback }</code>. 알림 안에 표시할 버튼 |
| <code>allowUnsafeHTML</code> | <code>true</code> | <code>title</code> / <code>subtitle</code> / <code>message</code> 와 버튼 라벨을 HTML 로 해석할지 여부 |
| <code>helpResources</code> | <code>{}</code> | 도움말 링크 정보 |

`addNotif` 는 알림 번호(1 부터 늘어나는 숫자)를 반환합니다.

| level | 아이콘 | 사라지는 방식 |
| --- | --- | --- |
| `info` | `wux-ui-3ds-info` | 일정 시간 뒤 사라짐 |
| `success` | `wux-ui-3ds-check` | 일정 시간 뒤 사라짐 |
| `warning` | `wux-ui-3ds-attention` | 일정 시간 뒤 흐려짐 (`ghost`). 화면에는 남음 |
| `error` | `wux-ui-3ds-error` | 사라지지 않음. 알림을 눌러야 닫힘 |

`level` 은 위 네 가지만 씁니다. OOTB 코드에 `'warn'`, `'fatal'` 같은 값을 준 곳도 있지만, 이런 값은 아이콘이 나오지 않고 자동으로 사라지지도 않습니다.

::: danger 기본값에서는 문자열을 HTML 로 해석합니다
`allowUnsafeHTML` 을 생략하면 `true` 입니다. 서버 오류 메시지나 사용자가 입력한 품명을 그대로 넣으면 그 안의 태그가 HTML 로 실행됩니다. 외부에서 받은 문자열을 넣을 때는 `allowUnsafeHTML: false` 를 함께 줍니다.

```js
UXMessages.addNotif({ level: 'error', title: '저장 실패', message: serverMessage, allowUnsafeHTML: false });
```
:::

### 버튼이 있는 알림

```js
UXMessages.addNotif({
  level: 'info',
  message: '새 버전이 있습니다.',
  sticky: true,
  action: { label: '새로고침', callback: function () { location.reload(); } }
});
```

버튼을 누르면 `callback` 만 실행되고 알림은 닫히지 않습니다. 함께 닫으려면 `callback` 안에서 `ViewOnScreen.removeNotification(번호)` 를 호출합니다.

## 사라지는 시간

`ViewOnScreen.setFadeOutPolicy(값)` 으로 바꿉니다. 모든 알림에 함께 적용됩니다.

| 값 | 시간 |
| --- | --- |
| `WUXNotificationsOnScreenFadeOutPolicy.Fast` | 2.5 초 |
| `WUXNotificationsOnScreenFadeOutPolicy.Medium` (기본) | 5 초 |
| `WUXNotificationsOnScreenFadeOutPolicy.Slow` | 10 초 |

`WUXNotificationsOnScreenFadeOutPolicy` 는 전역(`window`)에 있습니다.

- 알림 위에 마우스를 올리면 타이머가 멈추고, 벗어나면 위 시간의 절반이 지난 뒤에 사라집니다.
- 알림을 누르면(닫기 버튼이 아니어도) 바로 사라집니다. `error` 와 `sticky: true` 인 알림도 이렇게 닫습니다.

## 지우기, 바꾸기

```js
const id = UXMessages.addNotif({ level: 'info', message: '업로드 중... 0%', sticky: true });
UXMessages.modifyNotif(id, { level: 'info', message: '업로드 중... 60%', sticky: true });
UXMessages.modifyNotif(id, { level: 'success', message: '업로드 완료' });

ViewOnScreen.removeNotification(id);
ViewOnScreen.removeNotifications('upload');          // category 로
ViewOnScreen.removeNotifications(null, 'error');     // level 로
ViewOnScreen.removeNotifications();                  // 전부
```

| 함수 | 설명 |
| --- | --- |
| `UXMessages.modifyNotif(id, options)` | 내용 바꾸기. `options` 에서 빠진 키는 이전 값이 아니라 기본값이 되므로 필요한 키를 모두 넣음 |
| `ViewOnScreen.removeNotification(id)` | 알림 하나 지우기 |
| `ViewOnScreen.removeNotifications(category?, level?)` | 분류나 `level` 이 같은 알림 지우기. 인자가 없으면 모두 지움 |
| `ViewOnScreen.removeLastNotificationDisplayed()` | 마지막에 표시된 알림 지우기 |

## 화면 설정 (ViewOnScreen)

| 함수 | 설명 |
| --- | --- |
| `setNotificationManager(mgr)` | 메시지 관리자 연결 |
| `inject(el)` | 알림 영역을 다른 요소 안으로 옮김 (기본 `document.body`) |
| `setFadeOutPolicy(v)` / `getFadeOutPolicy()` | 사라지는 시간 설정 / 조회 |
| `setFilterDisplayedNotification(category)` | 다음 알림부터 이 `category` 만 표시. `''` 이면 모두 표시 |
| `setStackingPolicy(bits)` | 같은 알림을 하나로 묶고 개수를 표시. 비교할 항목의 수를 더해서 줌: 1 `level`, 2 `category`, 4 `title`, 8 `subtitle` (예: 9 = level + subtitle). 1 은 반드시 포함해야 하고, 짝수를 주면 콘솔에 메시지만 남기고 무시. 16 을 더하면 연달아 온 알림만 묶음. 0 (기본) 은 묶지 않음 |
| `setRemoveStackOnFirstTimeoutFlag(b)` | `true` 면 묶음의 첫 알림이 사라질 때 묶음 전체를 지움 |
| `slide({ right })` / `restorePosition()` | 알림 영역과 오른쪽 끝 사이의 거리(px)를 바꿔 옮기기 / 원래 위치(`10px`)로 되돌리기 |

알림 영역은 `.wux-notification-screen { position: absolute; top: 10px; right: 10px; z-index: 1000 }` 입니다. 모달 오버레이(`z-index: 40000`) 아래에 놓이므로, 모달 다이얼로그가 열려 있으면 가려집니다.

## 이력

`UXMessages` 는 최근 200 건을 `TreeDocument` 로 보관합니다.

| 함수 | 설명 |
| --- | --- |
| `getHistory()` | 이력 `TreeDocument` |
| `getNotifOptions(id)` | 그 알림의 현재 옵션 (수정했으면 마지막으로 수정한 값) |
| `getLastNthNotificationAdded(n)` | 최근에 추가된 것부터 n 번째 알림 |
| `setLengthHistory(n)` / `getLengthHistory()` | 이력 최대 보관 건수 설정 / 조회 |
| `suscribeToNotificationAdded(fn)` / `unsuscribeToNotificationAdded(token)` | 알림이 추가될 때 콜백 등록 / 해제 (철자가 `suscribe`) |
| `suscribeToNotificationModified(fn)` / `unsuscribeToNotificationModified(token)` | 알림이 수정될 때 콜백 등록 / 해제 |

## UIKIT Alert 와 비교

| | Notifications | UIKIT Alert |
| --- | --- | --- |
| 위치 | 화면 오른쪽 위 (`document.body`) | 컨트롤을 추가한 요소의 위쪽 |
| 준비 | `setNotificationManager` 한 번 | `new Alert({ visible: true }).inject(el)` |
| 종류 | `level` | `className` |
| 사라짐 | `info`, `success` 만 자동. `warning`, `error` 는 남음 | `autoHide: true` 면 모두 같은 시간 뒤 사라짐 |
| 이력 | 있음 | 없음 |

위젯의 특정 영역 안에만 메시지를 띄우려면 UIKIT [Alert](/controls/uikit#alert) 를, 위젯 전체에 알리려면 Notifications 를 씁니다.
