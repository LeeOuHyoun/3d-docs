# 구독과 알림 <Badge type="info" text="원본 분석" />

사용자가 객체를 구독해 두면 배포나 수정 같은 일이 생길 때 메일과 알림을 받게 하는 방법입니다. 구독과 상관없이 정해진 사람에게 한 번 보내는 것은 [메일, 알림](/jpo/api/util/mail) 이 더 간단합니다.

샘플: [08_subscription.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/08_subscription.mql), [XX_MyPartSubscription_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartSubscription_mxJPO.java)

## 어떻게 이어지나

```text
[미리]  사용자가 구독 창에서 이벤트를 고름  ─▶  구독이 저장됨
                                                    │
[그 뒤] promote ─▶ 트리거 ─▶ Notification 객체 ─────┤ 누가 구독했나
                              (제목, 본문)           ▼
                                               메일, 알림
```

네 가지가 있어야 합니다.

| 필요한 것 | 하는 일 |
| --- | --- |
| 이벤트 command | 구독 창의 한 줄. "배포되면", "수정되면" |
| 이벤트 menu | 타입마다 고를 수 있는 이벤트 목록 |
| `Notification` 객체 | 제목, 본문, 받는 사람 |
| 트리거 | 언제 보낼지 |

구독 자체는 객체와 사람 사이의 연결로 저장됩니다.

```text
객체 ─Publish Subscribe─▶ Publish Subscribe ─Publish─▶ Event ─Subscribed Person─▶ Person
                                                      └ 속성 Event Type
```

## 새 이벤트 등록하기

`XX_MyPart` 가 `Release` 로 올라가면 구독한 사람에게 알리는 예입니다. policy 가 `In Work` → `Release` 라고 보고 `In Work` 의 Promote 에 겁니다. 사이에 `Review` 가 있으면 `Release` 바로 앞인 `Review` 에 겁니다. [떠나는 state](/trigger/lifecycle)

### 1. 이벤트 command

```text
add command 'XX_MyPartReleasedEvent'
    label   'emxXXMyApp.Event.MyPartReleased'
    user    'all'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Event Type'       'XX My Part Released'
;
```

`label` 은 구독 창에 보이는 글자이고, `Event Type` 은 구독에 저장되는 이름입니다. 이미 쓰고 있는 `Event Type` 을 바꾸면 예전 구독은 알림을 받지 못합니다.

| 더 줄 수 있는 setting | 뜻 |
| --- | --- |
| `Is Recursible` | `true` 면 구독할 때 하위 객체까지 받을지 고를 수 있음 |
| `Recurse Relationship`, `Recurse Direction` | 하위를 찾을 관계와 방향 (`from` 기본, `to`, `both`) |
| `Global` | `true` 면 객체 하나가 아니라 타입 전체를 구독할 수 있음 |
| `Access Mask`, `Access Expression`, `Access Program` | 이 이벤트를 보일 조건 |

### 2. 이벤트 menu 를 만들어 타입에 연결

```text
add menu 'XX_MyPartSubscriptionEvents'
    setting 'Registered Suite' 'XXMyApp'
    command 'XX_MyPartReleasedEvent'
;
add property 'SubscriptionEventsMenu' on type 'XX_MyPart' to menu 'XX_MyPartSubscriptionEvents';
```

타입에 이 property 가 없으면 상위 타입의 것을 씁니다. OOTB 타입을 상속했다면 물려받던 이벤트가 새 menu 로 **바뀌므로**, 계속 쓸 이벤트 command 도 새 menu 에 넣습니다. 서버에서 `add property` 문장을 실행해 보지는 못했습니다 <Badge type="danger" text="검증 필요" />. 넣은 뒤 이렇게 확인합니다.

```text
print type 'XX_MyPart' select property[SubscriptionEventsMenu].to dump;
```

### 3. Notification 객체

```text
add bus 'Notification' 'XX_MyPartReleasedEvent' '1'
    policy 'Business Rule'
    vault  'eService Administration'
    'Subject Text'    'Released: $<name> $<revision>'
    'Body Text'       '$<type> $<name> $<revision> was released.'
    'Static To List'  'JPO emxSubscriptionUtil:getSubscribersList'
    'Attachments'     'id'
;
promote bus 'Notification' 'XX_MyPartReleasedEvent' '1';
```

| 지켜야 할 것 | 어기면 |
| --- | --- |
| 이름을 **이벤트 command 이름과 같게** | 구독자를 찾지 못함 |
| vault 는 `eService Administration` | 객체를 찾지 못함 |
| 상태는 `Active` (만든 뒤 promote) | 보내지 않음 |
| `Subject Text` 를 채움 | 보내지 않음 |

| 속성 | 값 |
| --- | --- |
| `Subject Text`, `Body Text`, `Body HTML` | 글이나 문자열 키. `$<name>`, `$<attribute[속성]>` 처럼 select 를 섞을 수 있음 |
| `Registered Suite` | 문자열 키를 쓸 때 어느 앱의 문자열 파일에서 찾을지. 글을 그대로 적었으면 비움 |
| `Static To List` | 사람 이름. `;` 로 나눔. 사람 이름을 돌려주는 JPO 도 여기에 적음 |
| `Dynamic To List` | 사람 이름이 나오는 select. `$<owner>;$<attribute[attribute_Originator]>` |
| `Static Cc List`, `Dynamic Cc List`, `Static Bcc List`, `Dynamic Bcc List` | 참조, 숨은 참조. 쓰는 법은 위와 같음 |
| `Attachments` | 본문에 링크로 붙일 객체의 id select. `id` 면 자기 자신 |
| `Filter` | 참일 때만 보냄. `current == Release` |
| `From Agent` | 보내는 사람. 비우면 지금 사용자 |
| `Reply To` | 답장 받을 사람. `사용자\|보일 글자` 로 적음. 사용자만 적으면 적용되지 않음 |

JPO 를 쓸 때는 `JPO 프로그램:메서드` 로 적습니다. `JPO` 뒤에 한 칸을 띄웁니다. 공식 가이드는 구독자 JPO 를 `Dynamic To List` 에 적으라고 하지만, 그 칸은 결과를 사람 이름이 아니라 select 로 다시 읽으므로 받는 사람이 비게 됩니다. 받는 사람이 한 명도 없으면 아무것도 보내지 않습니다.

### 4. 트리거

[트리거 등록](/trigger/register) 과 같은 방법으로 붙입니다. JPO 는 새로 만들지 않고 OOTB `emxNotificationUtil` 을 씁니다.

```text
add bus 'eService Trigger Program Parameters' 'PolicyXX_MyPartStateInWorkPromoteAction' 'notifyReleased'
    policy 'eService Trigger Program Policy'
    vault  'eService Administration'
    'eService Program Name'       'emxNotificationUtil'
    'eService Method Name'        'objectNotification'
    'eService Sequence Number'    '100'
    'eService Error Type'         'Error'
    'eService Program Argument 1' '${OBJECTID}'
    'eService Program Argument 2' 'XX_MyPartReleasedEvent'
;
promote bus 'eService Trigger Program Parameters' 'PolicyXX_MyPartStateInWorkPromoteAction' 'notifyReleased';

mod policy 'XX_MyPartPolicy' state 'In Work'
    add trigger Promote Action emxTriggerManager input 'PolicyXX_MyPartStateInWorkPromoteAction';
```

## 화면에 구독 단추 넣기

OOTB command 를 속성 화면의 툴바 menu 에 넣습니다.

```text
mod menu 'XX_MyPartPropertiesToolbar' add command 'APPSubscribe';
```

| command | 화면 |
| --- | --- |
| `APPSubscribe` | 이 객체의 이벤트 목록에서 골라 구독. 내 것만 |
| `APPSubscription` | 예전 모양의 구독 창 |
| `APPSubscriptionMultiObject` | 목록에서 여러 객체를 골라 한 번에. 타입이 모두 같아야 함 |

다른 사람의 구독까지 넣어 주는 화면이 필요하면 `APPSubscribe` 를 본떠 새 command 를 만들고 `href` 의 `enablePush=false` 를 `true` 로 바꿉니다.

## 코드에서 구독 걸기

만든 사람을 자동으로 구독시키는 식으로 씁니다. 지금 로그인한 사용자가 구독됩니다.

<<< @/../JPOSample/XX_MyPartSubscription_mxJPO.java#subscribe{java}

| 자리 | 값 |
| --- | --- |
| 두 번째 | `false` 면 이 객체만, `true` 면 타입 전체 |
| 다섯 번째 | command 이름이 아니라 **`Event Type` 값** |
| 여섯 번째 | `true` 면 하위 객체까지 |
| 일곱 번째 | `SubscriptionUtil.BOTH`, `EMAIL`, `ICON_MAIL` |

이미 구독했으면 두 번 만들지 않습니다. 이 타입에 등록되지 않은 이벤트면 오류가 납니다. 인자가 적은 `createSubscription(context, objectId, eventType, ...)` 도 있지만 폐기 예정이고, 이름에 오타가 있어도 그대로 저장됩니다.

다른 사람을 구독시킬 때는 Person 객체의 id 를 넘깁니다. 그 사람에게 객체를 읽을 권한이 없으면 오류가 납니다.

<<< @/../JPOSample/XX_MyPartSubscription_mxJPO.java#push{java}

| 그 밖에 하고 싶은 일 | `SubscriptionUtil` 메서드 |
| --- | --- |
| 여러 객체, 여러 이벤트를 한 번에 | `createSubscriptions(context, false, "type", objectIds, events, SubscriptionUtil.BOTH, recursiveMap)` |
| 구독 끊기 | `deleteSubscriptions(context, false, "type", objectId, eventType, SubscriptionUtil.BOTH)` |
| 구독자 이름 목록 | `getSubscribersList(context, objectId, 이벤트command이름, true)` |

## 코드에서 알림 보내기

트리거로 잡기 어려운 때(버튼, 배치)에는 JPO 에서 같은 `Notification` 을 부릅니다.

<<< @/../JPOSample/XX_MyPartSubscription_mxJPO.java#notify{java}

구독자에 다른 사람을 더하고 싶으면 `Static To List` 에 내 JPO 를 적습니다. 아래는 구독자와 소유자에게 함께 보냅니다.

<<< @/../JPOSample/XX_MyPartSubscription_mxJPO.java#recipients{java}

```text
mod bus 'Notification' 'XX_MyPartReleasedEvent' '1'
    'Static To List' 'JPO XX_MyPartSubscription:getReleaseRecipients';
```

| 받는 키 | 값 |
| --- | --- |
| `id` | 객체 id |
| `notificationName` | `Notification` 이름 |
| `payload` | 함께 넘긴 값 (Map) |

돌려주는 `StringList` 의 한 줄은 사용자 이름입니다. `이름|Email` 처럼 적으면 그 사람에게는 메일로만 갑니다.

## 예전 방식

OOTB 코드에는 `emxSubscriptionManager` 의 `publishEvent` 로 보내는 곳도 있습니다. `Notification` 객체 없이 `Event Type` 이 같은 구독자에게 바로 보내고, 제목과 본문은 `emxComponentsStringResource` 의 `emxComponents.Event.이름`, `emxComponents.Event.Message.이름` 에서 찾습니다. 새로 만들 때는 위의 `Notification` 방식을 씁니다.

## 자주 하는 실수

| 증상 | 볼 곳 |
| --- | --- |
| 구독 창에 이벤트가 안 보임 | 타입의 `SubscriptionEventsMenu`, command 의 `user` 와 조건, 화면 캐시 |
| 구독했는데 알림이 안 옴 | `Notification` 이름이 이벤트 command 이름과 같은지, `Active` 인지, `Event Type` 이 같은지, 구독자 JPO 를 `Static To List` 에 적었는지 |
| `Notification` 을 고쳤는데 그대로 | 내용은 기본 1 시간 동안 캐시됨. [서버 반영 절차](/deploy/) 의 알림 캐시 비우기 |
| 어떤 사람만 늦게 받음 | 그 사람이 환경 설정에서 메일을 모아 받도록 골랐는지 |
| 트리거는 도는데 조용함 | 트리거 설정 객체도 `Active` 인지, 받는 사람이 한 명이라도 있는지 |
| 대량 작업 때 메일이 쏟아짐 | 배치에서는 트리거를 끄고 돌림. [트리거 끄기](/trigger/jpo-args#트리거-끄기) |
