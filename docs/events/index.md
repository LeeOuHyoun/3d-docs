# 이벤트, 선택, 끌어 놓기 개요 <Badge type="info" text="원본 분석" />

화면 코드끼리 이벤트, 선택한 객체, 데이터를 주고받는 방법은 여러 가지입니다. 어디까지 전달할지(같은 모듈 안, 같은 창 안, 다른 위젯)에 따라 쓰는 모듈이 다릅니다.

| 모듈 | 범위 | 문서 |
| --- | --- | --- |
| `DS/CoreEvents/Events` | 같은 창(window) 전체에 하나 | [PubSub](/events/pubsub) |
| `DS/CoreEvents/ModelEvents` | `new` 로 만든 객체마다 따로 | [PubSub](/events/pubsub#modelevents) |
| `DS/Selection/CSOManager` | 같은 창 안의 "현재 선택" 목록 | [선택](/events/selection) |
| `DS/Selection/HSOManager` | 같은 창 안의 강조 목록 | [선택](/events/selection) |
| `DS/Selection/PSOManager` | 같은 창 안의 미리 선택(hover) 목록 | [선택](/events/selection) |
| `DS/DataDragAndDrop/DataDragAndDrop` | HTML5 끌어 놓기(드래그 앤 드롭). 위젯(iframe) 사이에서도 동작 | [끌어 놓기](/events/drag-and-drop) |

OOTB 가 자주 쓰는 모듈부터 적었습니다.

## 쓸 방법 고르기

| 하고 싶은 것 | 쓸 것 |
| --- | --- |
| 내 위젯 안의 UI 구성 요소끼리 이벤트 주고받기 | `ModelEvents` 객체를 하나 만들어 공유 |
| 같은 창의 다른 모듈(다른 사람이 만든 코드 포함)에 이벤트 보내기 | `Events` (전역) |
| 3D 뷰어에서 선택한 객체를 같은 창 안에서 공유하기 | `CSOManager` |
| 사용자가 객체를 끌어서 다른 위젯에 전달하기 | 끌어 놓기 + 3DXContent JSON |
| 코드로 다른 위젯에 이벤트 보내기 | [PlatformAPI](/widget/platform-api) 또는 [InterCom](/uwa/intercom) |
| 사용자가 연결한 두 위젯끼리만 이벤트 보내기 | [WidgetLink](/controls/enox-components#widgetlink-직접-쓰기) |
| 고른 객체를 Compass 에 알려 다른 앱으로 열게 하기 | [Compass 에 선택 객체 알리기](/widget/compass-pubsub) |
| 위젯에 표시한 객체 목록을 6W 태그로 필터링하기 | [6W 태그 연동](/widget/tagger) |

::: warning 다른 위젯에는 Events 가 전달되지 않습니다
`Events`, `CSOManager` 는 그 **창(window) 안에서만** 하나입니다. 대시보드의 위젯은 각자의 iframe 에서 실행되고 모듈도 iframe 마다 따로 로드되므로, 위젯 A 에서 `Events.publish` 해도 위젯 B 의 `Events.subscribe` 는 받지 못합니다. 위젯 사이에는 PlatformAPI, InterCom, 끌어 놓기를 씁니다.
:::

## 소스 위치

| 파일 | 들어 있는 모듈 |
| --- | --- |
| `webapps/CoreEvents/CoreEvents.js` | `DS/CoreEvents/ModelEvents`, `DS/CoreEvents/Events` |
| `webapps/Selection/Selection.js` | `DS/Selection/XSO` (공통 부모 클래스), `CSOManager`, `HSOManager`, `PSOManager` |
| `webapps/DataDragAndDrop/DataDragAndDrop.js` | `DS/DataDragAndDrop/DataDragAndDrop` |
| `webapps/3DXContentChecker/3DXContentChecker.js` | 끌어 놓기 데이터(3DXContent) JSON 스키마와 검사 함수 |

## 2026 변경

| 항목 | 내용 |
| --- | --- |
| `Events` <Badge type="warning" text="2026" /> | 클래스의 static 메서드로 바뀜. 사용법은 같음. `useFullInfos` 옵션 없어짐. 인자가 틀리면 콘솔 경고 |
| `ModelEvents` <Badge type="warning" text="2026" /> | ES class 로 바뀜. 메서드 이름과 동작은 같음 |
| `XSO.getLength()` <Badge type="warning" text="2026" /> | 선택 개수를 반환. 새로 추가됨 |
| `XSO.isInUniqueTransaction()` <Badge type="warning" text="2026" /> | `unique()` 처리 중인지. 새로 추가됨 |
| `DataDragAndDrop` | 사실상 변경 없음 |

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [PubSub (Events, ModelEvents)](/events/pubsub) | 전역 `Events` 와 객체별 `ModelEvents` 의 publish / subscribe |
| [선택 (CSOManager, HSOManager, PSOManager)](/events/selection) | 창 안에서 공유하는 선택, 강조, 미리 선택 목록 |
| [끌어 놓기 (DataDragAndDrop, 3DXContent)](/events/drag-and-drop) | 위젯 사이로 객체 전달하기, 3DXContent JSON |

## 샘플

| 샘플 | 내용 | 관련 문서 |
| --- | --- | --- |
| [01_pubsub.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/EventsSample/01_pubsub.html) | Events 와 ModelEvents 의 이름 정규화, 호출 순서, 부모 전파 | [PubSub](/events/pubsub) |
| [02_drag_drop.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/EventsSample/02_drag_drop.html) | 3DXContent 끌어 놓기, 놓은 객체의 정보 조회 | [끌어 놓기](/events/drag-and-drop) |

::: warning
샘플은 `<3DSpace>/webapps/EventsSample/` 에 두고 ENOVIA 서버 주소로 열어야 동작합니다. 원본 소스 분석으로 작성했고, 서버에서 동작 확인을 아직 하지 않았습니다. 이 문서와 서버 동작이 다르면 서버를 기준으로 봅니다.
:::
