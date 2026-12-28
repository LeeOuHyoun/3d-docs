# 메뉴 (DS/Menu) <Badge type="tip" text="로컬 실행 확인" />

버튼을 누르거나 오른쪽 클릭했을 때 실행할 수 있는 명령을 목록으로 띄우는 팝업 메뉴입니다. `DS/Menu/Menu` 는 3DEXPERIENCE 화면이 공통으로 쓰는 메뉴 모듈이며, 인스턴스를 만들지 않고 `Menu.show(항목 배열, 설정, 콜백)` 으로 엽니다. 오른쪽 클릭 메뉴는 `DS/Menu/ContextualMenu` 로 요소에 연결합니다. DataGridView 우클릭 메뉴, TabBar, Breadcrumb, Flyout, SelectionChips 의 메뉴도 이 모듈이 그립니다.

샘플: [08_menu.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/08_menu.html) (버튼 아래 메뉴, 항목 종류, 체크 / 라디오, 하위 메뉴, 열어 둔 채 체크 바꾸기, 오른쪽 클릭 메뉴)

## 메뉴 열기 (Menu.show)

<<< @/../ControlsSample/08_menu.html#show{js}

| 파라미터 | 설명 |
| --- | --- |
| 첫째 `items` | 항목 배열 ([항목](#항목)). 비어 있으면 `Invalid content, menu must contain at least one item.` 오류 |
| 둘째 `config` | 아래 설정. 생략하면 화면 왼쪽 위(0, 0)에 열림 |
| 셋째 `callbacks` | `{ onShow(), onHide(byAction) }` |

| 설정 키 | 기본값 | 설명 |
| --- | --- | --- |
| `position` | `{ x: 0, y: 0 }` | 메뉴 왼쪽 위 좌표(px). 보이는 화면이 아니라 문서의 왼쪽 위가 기준이라, 페이지가 스크롤되어 있으면 `getBoundingClientRect()` 값에 스크롤 양을 더함 |
| `layout` | - | `position` 에 메뉴의 어느 모서리를 맞출지. `'topleft'` / `'topright'` / `'bottomleft'` / `'bottomright'`. <code>'bottomleft&#124;topleft'</code> 처럼 이어 쓰면 화면 안에 들어가는 첫 값을 씀 |
| `submenu` | `'auto'` | 하위 메뉴를 여는 방식 ([하위 메뉴](#하위-메뉴)) |
| `doNotHideOnAction` | `false` | `true` 면 항목을 눌러도 닫히지 않음 |
| `display` | - | `{ paddingLeft, paddingTop, paddingRight, paddingBottom }`. 화면 가장자리에서 이만큼 안쪽에만 놓음 |
| `targetDocument` | `document` | 메뉴를 붙일 문서 (다른 창, iframe) |
| `forceTouchMode` | `false` | 터치용 큰 크기로 표시 |

- 기준이 될 요소를 받는 옵션은 없습니다. 버튼 아래에 열려면 버튼의 `getBoundingClientRect()` 에서 `left`, `bottom` 을 꺼내 전달합니다.
- 샘플의 `addButton(라벨, 함수)` 는 WebUX `Button` 을 만들어 화면에 넣는 함수입니다. 버튼을 누를 때 받는 `e.dsModel` 이 그 버튼입니다.
- 메뉴는 한 번에 하나만 열립니다. 열린 채로 `Menu.show` 를 또 호출하면 앞 메뉴를 닫고(앞 메뉴의 `onHide` 호출) 새로 엽니다.
- 메뉴는 `document.body` 끝에 붙는 `div.wux-menu` (`position: absolute`, `z-index: 100000000`)입니다. 화면 밖으로 나가면 안으로 옮기고, 높이가 모자라면 위아래 스크롤 화살표가 생깁니다. 페이지가 스크롤되어 있으면 안으로 옮긴 위치가 스크롤한 만큼 어긋나므로, 페이지 전체 대신 안쪽 영역을 스크롤하게 만듭니다.
- 너비는 내용에 맞추되 2025 는 160 ~ 320px, 2026 은 90 ~ 320px 입니다.
- `Menu.show` 는 열린 메뉴의 `getBoundingClientRect()` 값을 반환합니다 (화면이 좁아 [하위 메뉴](#하위-메뉴) 방식이 `'replace'` 로 바뀌면 `undefined`). 코드로 닫을 때는 `Menu.hide()` 를 호출합니다.
- 2025 의 메뉴 모양(CSS)은 모듈이 직접 불러옵니다. 2026 은 `Core/wux.css` 에 들어 있어서, WebUX 컨트롤을 하나라도 쓰는 화면(`DS/Core/Core` 가 `wux.css` 를 불러옴)이면 따로 할 일이 없습니다.
- 메뉴의 오른쪽 끝을 버튼의 오른쪽 끝에 맞추려면 `layout: 'topright'` 와 버튼의 `right`, `bottom` 좌표를 전달합니다.

### 닫힐 때 (onHide)

| 닫히는 경우 | `onHide` 에 전달되는 값 |
| --- | --- |
| 항목을 누르거나 Enter 로 실행 | `true` (항목의 `action` 콜백보다 **먼저** 호출됨) |
| 메뉴 밖을 누름 (오른쪽 클릭 포함) | `undefined` |
| Esc | `undefined` |
| 창 크기가 바뀜, 창이 포커스를 잃음 | `undefined` |
| 다른 메뉴가 열림 (`Menu.show`) | `undefined` |
| `Menu.hide(값)` | 전달한 값 |

- 페이지를 스크롤해도 닫히지 않습니다. 메뉴가 페이지와 함께 움직입니다.
- 메뉴 위를 오른쪽 클릭하면 아무 일도 일어나지 않습니다. 브라우저 메뉴도 뜨지 않습니다.

샘플에서 "복사" 를 누르면 로그에 `onShow` → `onHide (항목을 눌러 닫힘: true)` → `실행: copy` 순서로 남습니다. 메뉴 밖을 누르거나 Esc 로 닫으면 `onHide (항목을 눌러 닫힘: false)` 가 남습니다.

## 항목

<<< @/../ControlsSample/08_menu.html#items{js}

| 키 | 값 | 설명 |
| --- | --- | --- |
| `type` | `'PushItem'` / `'CheckItem'` / `'RadioItem'` / `'SeparatorItem'` / `'TitleItem'` / `'CollectionItem'` | 꼭 넣음. 없으면 `Invalid item, 'type' property is mandatory.` 오류 |
| `title` | 문자열 | 항목에 표시할 텍스트 |
| `icon` | 문자열, `{ iconName, fontIconFamily }`, `{ iconPath }`, `{ iconClasses }` | 아이콘. 규칙은 [WebUX 아이콘](/controls/webux-controls#아이콘) 과 같음 |
| `fonticon` | `{ content, family }` | `content` 는 클래스 이름(`'wux-ui-3ds wux-ui-3ds-trash'`, 공백으로 구분) 또는 HTML 문자 참조(`'&#...;'`). `icon` 과 함께 넣으면 오류 |
| `state` | `'disabled'`, `'selected'`, <code>'selected&#124;disabled'</code> | 대소문자 무시, <code>&#124;</code> 로 이음. `'enabled'`, `'unselected'` 는 아무 효과 없음 (안 넣은 것과 같음) |
| `accelerator` | 문자열 | 오른쪽에 회색으로 보이는 단축키 표시 문구. 단축키를 등록하지는 않음 |
| `tooltip` | 문자열 또는 툴팁 옵션 객체 | 툴팁. 없으면 텍스트가 잘릴 때만 `title` 을 툴팁으로 보여 줌 |
| `action` | `{ callback, context, this }` | 누르면 `callback.call(this, { context })` |
| `action` | `{ module, func, argument, context }` | 모듈을 불러와 그 모듈의 `func` 를 실행. OOTB 에서 드물게 씀 |
| `submenu` | 항목 배열, 함수, `async` 함수 | 하위 메뉴 ([하위 메뉴](#하위-메뉴)) |
| `badge` | `inject(el)` 가 있는 컨트롤 | `title` 자리에 그 컨트롤을 넣음 (PushItem) |
| `items` | 배열 | CollectionItem 의 아이콘 버튼들 (`icon` 또는 `fonticon`, `state`, `tooltip`, `action.callback`). 여기의 `icon` 은 아이콘 이름이 아니라 이미지 주소 |

| `type` | 모양 | 선택 가능 |
| --- | --- | --- |
| `PushItem` | 일반 항목 | 예 |
| `CheckItem`, `RadioItem` | `state` 에 `selected` 가 있으면 왼쪽에 파란 막대 | 예. 눌러도 `state` 는 바뀌지 않음 |
| `SeparatorItem` | 가로 구분선 | 아니요 |
| `TitleItem` | 굵게 표시되는 제목 | 아니요. 키보드로 이동할 때도 건너뜀 |
| `CollectionItem` | 아이콘 버튼을 한 줄로 늘어놓은 묶음 (잘라내기, 복사 등) | 버튼마다 |

- `state: 'disabled'` 항목은 흐리게 보이고, 눌러도 메뉴가 닫히지 않으며, 키보드로 이동할 때 건너뜁니다. 툴팁은 보입니다.
- Menu 가 읽지 않는 키(OOTB 가 넣는 `name`, `data` 등)는 그대로 무시됩니다.
- `CollectionItem` 의 아이콘 버튼을 누르면 그 버튼의 `action` 이 실행되고 메뉴가 닫힙니다.
- `icon` 과 `fonticon` 을 함께 넣으면 `Invalid item, 'icon' and 'fonticon' properties cannot be set together.` 오류가 발생합니다.

## 체크와 라디오 항목

<<< @/../ControlsSample/08_menu.html#check{js}

::: warning 체크 항목을 눌러도 표시가 바뀌지 않습니다
Menu 는 `CheckItem` / `RadioItem` 의 `state` 를 바꾸지 않고, 라디오 항목 가운데 하나만 선택되게 하는 기능도 없습니다. 눌렀을 때 `action` 콜백만 호출하고 닫힙니다. 값은 앱의 변수에 두고, 메뉴를 열 때마다 그 값으로 `state` 를 정해 항목을 새로 만듭니다 (OOTB 도 열 때마다 배열을 새로 만듦). 열어 둔 채 표시를 바꾸려면 아래 `Menu.updateModel` 을 씁니다.
:::

### 열어 둔 채 체크 바꾸기

<<< @/../ControlsSample/08_menu.html#keepOpen{js}

| 함수 | 하는 일 |
| --- | --- |
| `Menu.updateModel([{ title, state }])` | 열린 메뉴에서 `title` 이 같은 `CheckItem` 의 `state` 와 선택 표시를 바꿈. 비활성(`disabled`) 표시와 RadioItem, PushItem 은 바꾸지 않음 |
| `Menu.getItemState(item)` | 항목의 `state` 를 비트 값으로 반환함 (`Menu.MENU_STATE_SELECTED` = 1, `MENU_STATE_DISABLED` = 2, 없음 0) |
| `Menu.setItemState(item, bits)` | 비트 값을 `state` 문자열로 바꿔 항목에 넣음 |
| `Menu.translateStateStringToBitField(s)` / `translateStateBitFieldToString(bits)` | 위 두 변환만 |

샘플에서 "썸네일 보기" 를 누르면 메뉴가 닫히고, 다시 열면 선택 표시(왼쪽 막대)가 없어져 있습니다. `doNotHideOnAction` 을 켠 "열어 둔 채 바꾸기" 메뉴에서는 메뉴가 열린 채로 표시가 바뀝니다.

## 하위 메뉴

<<< @/../ControlsSample/08_menu.html#submenu{js}

| `submenu` 값 | 동작 |
| --- | --- |
| 항목 배열 | 마우스를 올리면 오른쪽(자리가 없으면 왼쪽)에 열림. 빈 배열이면 오류 |
| 함수 | 마우스를 올릴 때마다 호출해 반환한 배열로 엶. CheckItem, RadioItem 은 오른쪽 화살표를 눌러야 호출함 |
| `async` 함수 | 위와 같고, 결과가 올 때 엶. 기다리는 동안 로딩 표시는 없음 |
| 항목 배열을 `action` 과 함께 넣음 | 텍스트 부분을 누르면 `action` 실행, 오른쪽 화살표 부분에 마우스를 올리면 하위 메뉴 |

`Menu.show` 설정의 `submenu` 로 여는 방식을 정합니다.

| 설정 `submenu` | 동작 |
| --- | --- |
| `'auto'` (기본) | 옆에 엶. 메뉴 너비 + 320px 이 화면 너비보다 크면 `'replace'` 로 바뀜 |
| `'outside'` | 항상 옆에 엶 |
| `'replace'` | 눌러야 열리고, 하위 메뉴가 부모 메뉴 자리에 대신 나타남. 위에 `<` 버튼과 부모 제목 줄이 생김. Esc 나 `<` 로 돌아감 |

::: warning 하위 메뉴를 비동기로 만들 때는 async function 을 씁니다
Menu 는 `submenu` 함수가 `async function` 일 때만(`Symbol.toStringTag` 가 `'AsyncFunction'`) 결과를 기다립니다. `Promise` 를 반환하는 일반 함수를 주면 Promise 를 항목 배열로 여겨 `Invalid content, menu must contain at least one item.` 오류가 발생하고 하위 메뉴가 열리지 않습니다. 두 버전 모두 같습니다.
:::

::: warning 함수 하위 메뉴 항목에는 action 을 함께 넣지 않습니다
두 버전 모두 하위 메뉴가 열렸다가, 마우스가 하위 메뉴로 가는 길에 화살표 위를 지나면 닫힙니다. 2025 는 하위 메뉴가 만들어지기 전에 항목을 누르면(마우스를 올리고 50ms 안, 또는 `async` 결과가 오기 전) 콘솔에 `ReferenceError: item is not defined` 가 출력되고 `action` 도 실행되지 않습니다.
:::

::: warning 2025: 좁은 화면에서는 함수 하위 메뉴가 열리지 않습니다
2025 는 `'replace'` 방식일 때 `submenu` 함수를 호출하지 않습니다. 화면이 좁아 `'auto'` 가 `'replace'` 로 바뀐 때도 같습니다. 항목을 누르면 `ReferenceError: item is not defined` 만 출력됩니다. 설정에 `submenu: 'outside'` 를 넣으면 좁은 화면에서도 열립니다. 2026 은 `'replace'` 방식에서도 누르면 열립니다.
:::

샘플에서 "내보내기" 에 마우스를 올리면 오른쪽에 CSV, Excel 메뉴가 열립니다. "최근 문서" 는 목록을 비동기로 받으므로 잠시 뒤에 열립니다. "공유" 는 텍스트를 누르면 `action` 이 실행되고, 오른쪽 화살표에 마우스를 올려야 하위 메뉴가 열립니다.

## 키보드

메뉴가 열려 있는 동안 문서의 `keydown` 을 받습니다. 첫 글자를 눌러 항목으로 이동하는 기능과 Home / End 키는 지원하지 않습니다.

| 키 | 2025 | 2026 |
| --- | --- | --- |
| 열렸을 때 | 아무 항목도 고르지 않음 | 첫 항목을 고르고 포커스를 줌 |
| ↓ / ↑ | 다음 / 이전 항목. 끝에서 처음으로 돌아감. 비활성 항목, 제목, 구분선은 건너뜀 | 같음 |
| → | 하위 메뉴를 엶 (고른 항목은 부모에 남고, 다음 ↓ 부터 하위 메뉴 안을 움직임) | 하위 메뉴를 열고 그 첫 항목으로 감 |
| ← | 하위 메뉴를 닫음 | 같음 |
| Enter | 고른 항목 실행 (하위 메뉴가 있으면 엶) | 같음 |
| Space | 없음 | Enter 와 같음 |
| Esc | 하위 메뉴면 그것만, 아니면 전체를 닫음 | 같음 |

- `submenu` 가 함수인 항목은 마우스를 올리기 전에는 → 로 열리지 않습니다 (2026 은 → 를 누르면 다음 항목으로 갑니다).

::: warning 2025: 버튼으로 연 메뉴를 Enter 로 고르면 메뉴가 다시 열립니다
2025 는 메뉴가 열려도 포커스가 메뉴로 가지 않습니다. WebUX Button 을 눌러 메뉴를 열고(버튼에 포커스가 남음) Enter 로 항목을 고르면 항목은 실행되지만, 같은 Enter 가 버튼에도 전달되어 메뉴가 다시 열립니다. 2026 은 포커스가 메뉴 항목으로 옮겨 가므로 이 문제가 없습니다. 2025 에서 키보드 사용을 고려하면 메뉴를 열기 전에 버튼의 포커스를 빼 둡니다 (`document.activeElement.blur()`). `onHide` 에서 버튼에 포커스를 바로 되돌리면 2026 에서도 같은 문제가 생깁니다.
:::

## 오른쪽 클릭 메뉴 (ContextualMenu)

<<< @/../ControlsSample/08_menu.html#contextual{js}

`ContextualMenu.addEventListener(요소, params)` 로 등록합니다. 요소 대신 `window` 도 됩니다.

| `params` 키 | 설명 |
| --- | --- |
| `callback(e)` | 꼭 넣음. 항목 배열 또는 그 배열을 주는 Promise 를 반환함. 빈 배열이나 `undefined` 면 이 등록의 항목은 메뉴에 넣지 않음 |
| `context` | `e.context` 로 그대로 전달됨 |
| `this` | `callback` 안의 `this` |
| `onHideCB(byAction)` | 메뉴가 닫힐 때. 아래 주의 참고 |
| `noDOMEvents` | `true` 면 `contextmenu` / 길게 누르기 리스너를 붙이지 않음 (`buildAndDisplayContextualMenu` 로만 열 때) |

| `callback` 이 받는 `e` | 설명 |
| --- | --- |
| `e.context` | 등록할 때 준 `context` |
| `e.info.target` | 실제로 눌린 요소 (등록한 요소의 자식일 수 있음) |
| `e.info.position` | 등록한 요소 기준 좌표 `{ x, y }`. 페이지가 스크롤되어 있으면 스크롤한 만큼 어긋남 |
| `e.data.event` | 원래 `contextmenu` 이벤트 |
| `e.data.listener` | 등록한 요소 |
| `e.data.windowPosition` / `e.data.targetPosition` | 창 기준 / 눌린 요소 기준 좌표 |

| 함수 | 하는 일 |
| --- | --- |
| `ContextualMenu.addEventListener(el, params)` | 등록. 번호를 반환함 |
| `ContextualMenu.removeEventListener(el, 번호)` | 해제. 없는 번호면 오류 (`Invalid uid.`) |
| `ContextualMenu.buildAndDisplayContextualMenu(el, { clientX, clientY })` | 오른쪽 클릭 없이 `el` 에서 오른쪽 클릭한 것처럼 메뉴를 엶. 위치는 `clientX`, `clientY` |
| `ContextualMenu.setGlobalConfig({ display, submenu })` | 이후 모든 오른쪽 클릭 메뉴에 쓸 `display`, `submenu` (`'auto'` / `'outside'` / `'replace'`) |

- 오른쪽 클릭한 요소부터 `window` 까지 올라가며 등록된 `callback` 을 모두 호출하고, 반환된 항목을 한 메뉴에 모아 엽니다. 안쪽 요소의 항목이 위에 오고, 요소 사이에는 구분선이 들어갑니다. 메뉴는 마우스 위치(`pageX`, `pageY`)에 열립니다.
- 터치 기기에서는 길게 누르면 열립니다.
- 등록한 요소 안에서는 브라우저 기본 메뉴가 뜨지 않습니다. `input`, `textarea`, 편집 가능한 요소를 오른쪽 클릭했는데 `callback` 이 준 항목이 없을 때만 브라우저 메뉴가 뜹니다.
- 메뉴가 열려 있는 동안 오른쪽 클릭한 요소에 `is-displaying-menu` 속성이 붙습니다. CSS `[is-displaying-menu]` 로 강조할 수 있습니다.
- `onHideCB` 는 등록한 요소 **자체**를 오른쪽 클릭했을 때만 호출됩니다. 자식 요소를 오른쪽 클릭하면 메뉴는 열리지만 `onHideCB` 는 호출되지 않습니다.

::: warning 부모와 자식 요소에 따로 등록하면 callback 이 두 번 호출됩니다
등록한 요소마다 `contextmenu` 리스너가 붙고, 리스너마다 눌린 요소부터 위로 올라가며 모든 `callback` 을 다시 호출합니다. 자식과 부모에 각각 등록하면 오른쪽 클릭 한 번에 두 `callback` 이 모두 두 번 호출되고, 첫 메뉴가 닫혔다가(`onHideCB` 호출) 같은 메뉴가 다시 열립니다. 서버를 호출하는 `callback` 이면 요청을 두 번 보냅니다. 한 화면에서는 바깥 요소 한 곳에만 등록하고 `e.info.target` 으로 항목을 나눕니다 (샘플 방식). 그리드처럼 스스로 등록하는 컨트롤을 감싼 요소에 또 등록할 때도 같습니다.
:::

샘플에서 "PRT-0002" 상자를 오른쪽 클릭하면 "PRT-0002 열기", 구분선, "새로 고침" 이 나오고, 상자 밖을 오른쪽 클릭하면 "새로 고침" 만 나옵니다. "코드로 열기" 버튼은 `buildAndDisplayContextualMenu` 로 상자 아래에 같은 메뉴를 엽니다.

## DataGridView 우클릭 메뉴와의 관계

DataGridView 는 자기 영역에 `ContextualMenu.addEventListener` 를 등록하고, 그 `callback` 안에서 그리드 옵션 `onContextualEvent` 를 호출합니다. 그래서 `onContextualEvent` 가 반환하는 배열이 그대로 `Menu.show` 에 전달됩니다.

- 항목 형식은 이 페이지의 [항목](#항목) 과 같습니다. 그리드 쪽 설명은 [우클릭 메뉴와 선택](/datagridview/context-menu#메뉴-항목) 에 있습니다.
- `onContextualEvent` 도 Promise 를 반환할 수 있습니다 (ContextualMenu 가 결과를 기다림).
- 그리드를 감싼 요소에 또 `ContextualMenu.addEventListener` 를 호출하면 위 주의처럼 두 번 호출됩니다.
- TabBar, Breadcrumb, Flyout (`extendedView.menuModel`), SelectionChips, PathExplorer 도 내부에서 이 모듈을 씁니다. 2026 DropdownButton 의 `secondaryActions` 는 `{ label, onClick, disabled }` 형식을 받아 Menu 항목으로 바꿉니다 ([레이아웃 컨트롤](/controls/layout#dropdownbutton)).

## UIKIT DropdownMenu 와 비교

| | `DS/Menu/Menu` | `DS/UIKIT/DropdownMenu` |
| --- | --- | --- |
| 만들기 | 인스턴스 없음. 열 때마다 `Menu.show(배열, 설정)` | `new DropdownMenu({ target, items })` 를 만들어 둠 |
| 여닫기 | 위치를 직접 계산해 엶 | `target` 을 누르면 열고 닫음 (`bound`) |
| 항목 | `type`, `title`, `action.callback` | `text`, `name`, `handler`, 메뉴의 `onClick(e, item)` |
| 체크 | `CheckItem` / `RadioItem` (값은 앱이 관리) | `selectable`, `selected`, `getSelectedItems()` |
| 하위 메뉴 | `submenu` (배열, 함수, `async` 함수). 화면이 좁으면 부모 메뉴 자리에 열림 | `items` |
| 오른쪽 클릭 | `ContextualMenu` | `contextual: true` |
| 함께 쓰는 것 | DataGridView, TabBar, Breadcrumb, WebUX 컨트롤 | UIKIT Input/Button 의 `dropdown`, Iconbar |

- WebUX 컨트롤이나 DataGridView 로 만드는 화면은 `DS/Menu` 를 씁니다. 그리드 우클릭 메뉴와 모양, 항목 형식, 키보드 동작이 같습니다.
- UIKIT 으로 만든 화면(UIKIT 버튼의 `dropdown`, Iconbar)은 [DropdownMenu](/controls/uikit#dropdownmenu) 를 씁니다.
- 버튼에 메뉴를 연결하고 열고 닫는 처리까지 컨트롤에 맡기려면, 2026 에서는 [DropdownButton](/controls/layout#dropdownbutton) 을 씁니다.

## 2026 변경

| 항목 | 2025 | 2026 |
| --- | --- | --- |
| CSS | 모듈이 `Menu/assets/css/Menu.css` 를 불러옴 | `Core/wux.css` 에 포함. 모듈은 CSS 를 불러오지 않음 |
| 열었을 때 | 고른 항목 없음, 포커스는 그대로 | 첫 항목을 고르고 포커스를 줌 (항목에 `tabindex="0"`) |
| Space | 없음 | Enter 처럼 실행 |
| → | 하위 메뉴만 엶 | 하위 메뉴를 열고 첫 항목으로 이동 |
| `Menu.show(Promise)` | 오류 (`Invalid content`) | Promise 가 준 배열로 엶 (반환값은 `undefined`) |
| 함수 하위 메뉴 항목을 바로 누름 | `ReferenceError` | 고쳐짐 |
| `'replace'` 방식(좁은 화면)의 함수 하위 메뉴 | 열리지 않음 | 누르면 열림 |
| 메뉴 너비 | 160 ~ 320px | 90 ~ 320px |
| `tooltip` 객체 | 내부에서 `DS/Core/TooltipModel` 로 바꿔 씀 | 그대로 씀 (넣는 값은 같음) |
| 사용자 조작 기록(WebRecord)용 `recId` | 지원 | 지원하지 않음 |
| `action.module` / `func` 의 `context` | 객체면 `argument` 에 합침 | `argument.context` 로 전달 |
| 창이 포커스를 잃음 | 닫힘 | 포커스가 메뉴로 옮겨 간 것이면 닫지 않음 |

`ContextualMenu` 는 두 버전의 사용법이 같습니다.
