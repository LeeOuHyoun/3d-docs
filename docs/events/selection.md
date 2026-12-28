# 선택 (CSOManager, HSOManager, PSOManager) <Badge type="info" text="원본 분석" />

`DS/Selection` 의 세 매니저는 선택, 강조, 미리 선택 목록을 하나씩 관리하고, 각 목록은 창(window) 하나 안에서 공유됩니다. 셋 다 `DS/Selection/XSO` 클래스를 상속한 싱글톤이고, 이벤트 이름에 들어가는 채널만 다릅니다.

| 모듈 | 전역 이름 | 채널 | 설명 |
| --- | --- | --- | --- |
| `DS/Selection/CSOManager` | `WUX.Selection.CSOManager` | `CSO/` | 현재 선택한 항목의 목록 |
| `DS/Selection/HSOManager` | `WUX.Selection.HSOManager` | `HSO/` | 강조(highlight) 목록. 3D 뷰어가 이 목록에 있는 항목을 강조해서 표시함 |
| `DS/Selection/PSOManager` | `WUX.Selection.PSOManager` | `PSO/` | 미리 선택 목록. 3D 뷰어가 지금 마우스를 올린 항목을 넣고, 클릭하기 전에 미리 강조해서 표시함 |

::: warning 다른 위젯과는 공유되지 않습니다
목록은 같은 창 안에서만 공유됩니다. 다른 위젯의 선택을 받으려면 [PlatformAPI](/widget/platform-api) 나 [InterCom](/uwa/intercom) 을 씁니다. ENOVIA 코드에서 CSOManager 는 주로 3D 뷰어(`pathElement`) 선택에 쓰입니다. 고른 객체를 Compass 에 알리려면 [Compass 에 선택 객체 알리기](/widget/compass-pubsub) 를 봅니다.
:::

## 기본 사용

```js
require(['DS/Selection/CSOManager'], function (CSOManager) {
  const token = CSOManager.onPostAdd(function (added) {
    console.log('추가됨', added);
  });

  CSOManager.add({ id: 'PRT-0001' });
  CSOManager.add([{ id: 'PRT-0002' }, { id: 'PRT-0003' }]);
  console.log(CSOManager.get().length);

  CSOManager.unique({ id: 'PRT-0002' });
  CSOManager.remove({ id: 'PRT-0002' });
  CSOManager.empty();

  CSOManager.unsubscribe(token);
});
```

모듈이 반환하는 값이 이미 인스턴스이므로 `new` 로 만들지 않습니다. 위젯이 아닌 단독 HTML 페이지에서 쓸 때는 `UWA/Utils` 도 함께 불러옵니다. 2025 에서는 이 모듈이 없으면 `Cannot read properties of undefined (reading 'getUUID')` 오류가 납니다.

## 메서드

| 메서드 | 설명 |
| --- | --- |
| `add(item 또는 배열)` | 추가. 이미 있는 항목은 건너뜀 |
| `remove(item 또는 배열)` | 제거 |
| `empty()` | 전부 제거 |
| `unique(item)` | 그 항목 하나만 선택된 상태로 만듦 (비우고 추가). 이미 그 항목 하나만 있으면 아무 일도 하지 않음 |
| `get()` | 선택 배열. **내부 배열을 그대로** 반환함 |
| `isIn(item)` | 들어 있는지 |
| `isEmpty()` | 비었는지 |
| `isBeingEmptied()` | `empty()` 처리 중인지. `useUniqueID: true` 로 직접 만든 XSO 에서만 쓸 수 있고, CSO / HSO / PSO 매니저에서는 항상 `undefined` |
| `unsubscribe(token)` | 구독 해제 |
| `getLength()` <Badge type="warning" text="2026" /> | 개수 |
| `isInUniqueTransaction()` <Badge type="warning" text="2026" /> | `unique()` 처리 중인지 |

::: warning get() 이 반환한 배열은 수정하지 않습니다
`get()` 은 복사본이 아니라 내부 배열을 그대로 반환합니다. 여기에 `push`, `splice` 를 하면 선택 목록은 바뀌지만 이벤트는 발행되지 않습니다. 배열을 고쳐 써야 하면 `get().slice()` 로 복사합니다.
:::

## 같은 항목 판단

| 항목 모양 | 비교 방법 |
| --- | --- |
| `{ pathElement: ... }` | `pathElement.isEqual()`. 3D 뷰어 경로 객체 |
| 그 밖의 객체 | 키와 값을 끝까지 비교 (깊은 비교) |

그래서 `{ id: 'A' }` 를 두 번 `add` 해도 하나만 남습니다. `{ id: 'A', title: 'x' }` 와 `{ id: 'A' }` 는 다른 항목입니다. 같은 항목으로 다루려면 항상 같은 키(예: `id` 하나)로 만든 객체를 추가합니다.

## 이벤트

구독 메서드는 `onUpdate` 를 빼고 모두 토큰을 반환합니다. 구독 함수의 `this` 는 `window` 입니다.

| 구독 메서드 | 발생 시점 | 받는 값 |
| --- | --- | --- |
| `onPreAdd(fn)` | `add` 시작 | `add` 에 전달한 값 그대로 (항목 또는 배열) |
| `onAdd(fn)` | 항목이 하나 추가될 때마다 | 항목 하나 |
| `onPostAdd(fn)` | `add` 끝 | 실제로 추가된 항목 배열 (중복은 빠짐) |
| `onPreRemove(fn)` | `remove`, `empty` 시작 | 항목 배열 |
| `onRemove(fn)` | 항목이 하나 제거될 때마다 | 항목 하나 |
| `onPostRemove(fn)` | `remove`, `empty` 끝 | 제거된 항목 배열 |
| `onPreEmpty(fn)` | `empty` 시작 | 현재 항목 배열 |
| `onEmpty(fn)` | `empty` 끝 | `null` |
| `onChange(fn)` | 항목이 하나 추가되거나 제거될 때마다 | 항목 하나 |
| `onUpdate(fn)` | `onEmpty` + `onRemove` + `onAdd` 를 한 번에 등록 | 세 이벤트가 전달하는 값 (`null` 또는 항목 하나) |

::: warning onUpdate 는 토큰을 반환하지 않습니다
`onUpdate` 는 내부에서 구독 세 개를 만들지만 반환값이 없어서 해제할 수 없습니다. 해제가 필요하면 `onAdd`, `onRemove`, `onEmpty` 를 따로 등록하고 토큰을 보관합니다.
:::

`empty()` 를 호출하면 `PRE_REMOVE` → `PRE_EMPTY` → 항목마다 `REMOVE`, `UPDATE` → `POST_REMOVE` → `EMPTY` 순서로 발행됩니다. `unique()` 는 목록을 비우는 이벤트에 이어서 `add` 이벤트를 발행합니다. 이때 CSO / HSO / PSO 매니저(`useUniqueID: false`)는 `PRE_EMPTY`, `EMPTY` 를 발행하지 않습니다. 그래서 `onEmpty` 만 구독하면 `unique()` 로 선택이 바뀐 것을 알 수 없습니다.

## 내부 이벤트 이름

매니저는 전역 `Events` 가 아니라 **매니저마다 따로 가진 ModelEvents** 로 발행합니다. 전역 `Events.subscribe` 로는 받지 못합니다.

| 이름 | 구독 메서드 |
| --- | --- |
| `/WEBAPP/CSO/PRE_ADD` | `onPreAdd` |
| `/WEBAPP/CSO/ADD` | `onAdd` |
| `/WEBAPP/CSO/POST_ADD` | `onPostAdd` |
| `/WEBAPP/CSO/PRE_REMOVE`, `REMOVE`, `POST_REMOVE` | `onPreRemove`, `onRemove`, `onPostRemove` |
| `/WEBAPP/CSO/PRE_EMPTY`, `EMPTY` | `onPreEmpty`, `onEmpty` |
| `/WEBAPP/CSO/UPDATE` | `onChange` |

## 직접 XSO 만들기

내 화면 전용 선택 목록이 필요하면 `DS/Selection/XSO` 를 `new` 로 만듭니다. 전역 매니저와 섞이지 않습니다.

```js
require(['DS/Selection/XSO'], function (XSO) {
  const mySelection = new XSO({
    eventChannel: 'MYAPP/',
    useUniqueID: true,
    getElementID: function (item) { return item.id; }
  });
  mySelection.onPostAdd(function (items) { console.log(items); });
  mySelection.add({ id: 'PRT-0001', title: '브라켓' });
});
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `eventChannel` | - | 이벤트 이름 가운데 부분. `'MYAPP/'` 처럼 `/` 로 끝냄 |
| `useUniqueID` | `false` | `true` 면 항목을 id 로 구분해서 저장. 비교가 빠름 |
| `getElementID(item)` | - | `useUniqueID` 일 때 id 를 반환하는 함수. `null` 이나 `undefined` 를 반환하면 예외 |
| `areEquals(a, b)` | 깊은 비교 | `useUniqueID` 가 아닐 때 비교 함수 |
| `publishOnlyPrePostEvents` | `false` | `true` 면 항목마다 발행하는 `ADD`, `REMOVE`, `UPDATE` 를 생략. `useUniqueID` 가 `false` 면 `empty()` 때는 생략되지 않음 |

`useUniqueID: true` 인데 `getElementID` 가 없으면 항목 객체에 `__xso__` 속성을 추가해서 구분합니다. 이때는 내용이 같아도 다른 객체면 다른 항목이 됩니다. 항목 객체에 속성이 추가되면 안 되거나 id 로 구분하려면 `getElementID` 를 지정합니다.
