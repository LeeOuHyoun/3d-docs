# 분할 레이아웃 (DockingElement) <Badge type="tip" text="로컬 실행 확인" />

`DS/Windows/DockingElement` 는 화면을 **도킹 영역(docking zone) + 나머지 영역(free zone)** 으로 나누는 컨트롤입니다. 도킹 영역은 상하좌우 중 한쪽에 놓입니다. 사용자는 경계를 끌어 도킹 영역의 크기를 바꾸고, 접기 막대로 접거나 펼칩니다. 나머지 영역은 남는 자리를 모두 씁니다. "왼쪽 목록 | 가운데 그리드 | 오른쪽 속성" 같은 화면을 만들 때 씁니다. 창(Window)이 아니라 레이아웃 컨트롤이라, 창을 띄울 때 쓰는 [ImmersiveFrame](/controls/dialog#immersiveframe) 이 없어도 됩니다.

샘플: [06_docking_element.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/06_docking_element.html)

## 3단 레이아웃

DockingElement 하나는 화면을 둘로만 나눕니다. 셋으로 나누려면 나머지 영역에 다른 DockingElement 를 넣습니다. OOTB `DS/Skeleton/SkeletonLayout` 이 이 방식입니다. OOTB ENX 앱의 3단 화면은 `DS/ENOXTriptych` 를 씁니다. 둘 중 하나를 고르는 기준은 [ENOVIA 공용 컴포넌트](/controls/enox-components#고르는-기준) 에 있습니다.

<<< @/../ControlsSample/06_docking_element.html#layout{js}

```css
#layout { position: relative; height: 420px; }
.pane { height: 100%; overflow: auto; box-sizing: border-box; }
.center { position: relative; height: 100%; }
```

- `side` 는 도킹 영역의 위치(`WUXDockAreaEnum.LeftDockArea` / `RightDockArea` / `TopDockArea` / `BottomDockArea`)입니다. 읽기 전용이라 **생성 옵션으로만** 줍니다. 기본값은 `TopDockArea` 입니다.
- `dockingZoneContent` 에는 도킹 영역에 넣을 요소를, `freeZoneContent` 에는 나머지 영역에 넣을 요소를 줍니다. DockingElement 를 겹쳐 쓸 때는 안쪽 DockingElement 의 `getContent()` 를 바깥의 `freeZoneContent` 에 넣습니다.
- 바깥 DockingElement 만 `inject` 합니다. 컨테이너 요소에는 높이와 `position` 을 줍니다.
- `dockingZoneSize` 가 도킹 영역의 크기(px)입니다. 사용자가 경계를 끌어도 `minSize` ~ `maxSize` 안에서만 바뀝니다.
- 가운데에 DataGridView 를 넣으려면 가운데 요소에 `position: relative; height: 100%` 를 줍니다 ([기본 그리드](/datagridview/getting-started)).
- 오른쪽에 OOTB 속성 화면을 보여 주려면 오른쪽 영역 요소에 높이 100% 를 주고, 그 안에 [속성 패널 (EditPropWidget)](/controls/properties-panel) 을 넣습니다.

샘플에서 왼쪽 목록의 분류를 누르면 가운데 그리드의 행이 바뀌고, 그리드 행을 고르면 오른쪽에 그 행의 속성이 보입니다.

## 이벤트

<<< @/../ControlsSample/06_docking_element.html#events{js}

| 이벤트 | 시점 |
| --- | --- |
| `dockStartResize` / `dockIsResizing` / `dockResize` | 사용자가 경계를 누름 / 끌고 있는 중 / 놓음. 코드로 `dockingZoneSize` 를 바꾸면 발생하지 않음 |
| `collapse` / `expand` | 접힘 / 펼침. 코드로 `collapseDockingZoneFlag` 를 바꿔도 발생함 |
| `dimensionsChanged` | 접기 / 펼치기 애니메이션이 끝나 나머지 영역 크기가 정해진 뒤 |

크기를 직접 계산해 그리는 내용이 있으면 `dockResize` 와 `dimensionsChanged` 에서 다시 계산합니다. 코드로 `dockingZoneSize` 를 바꿀 때는 이벤트가 없으므로 바꾼 뒤에 직접 다시 계산합니다.

## 코드로 접기, 크기 바꾸기, 숨기기

<<< @/../ControlsSample/06_docking_element.html#control{js}

| 속성 | 하는 일 |
| --- | --- |
| `collapseDockingZoneFlag` | `true` 면 접힘. 접힌 만큼 나머지 영역이 넓어짐 |
| `dockingZoneSize` | 도킹 영역 크기(px). 코드로 줘도 `minSize` 보다 작으면 `minSize` 로, `maxSize` 보다 크면 `maxSize` 로 맞춰짐. `'100%'` 를 주면 도킹 영역만 보임. 접기 막대가 있는 기본 모양에서는 도킹 영역이 막대에 밀려 컨테이너 밖으로 나가므로, `visibleCollapserFlag: false` 나 `MOVABLE` ([접기 막대 모양](#접기-막대-모양))과 함께 씀 |
| `visibleDockingZoneFlag` | `false` 면 도킹 영역과 접기 막대를 모두 숨김 (접기와 달리 막대도 없음) |
| `collapsibleFlag` / `visibleCollapserFlag` | 접기 허용 여부 / 접기 막대 표시 여부. `collapsibleFlag` 가 `false` 면 코드로도 접히지 않음. `visibleCollapserFlag` 만 `false` 면 막대 없이 코드로 접고 펼칠 수 있음 |
| `autoExpandFlag` | `true` (기본) 면 접혀 있을 때 접기 막대에 마우스를 0.3초 올려 두면 펼쳐지고, 마우스가 영역을 벗어나면 1초 뒤 다시 접힘 |
| `overlayDockingZoneFlag` | `true` 면 도킹 영역이 나머지 영역을 밀어내지 않고 그 위에 겹쳐 보임 |
| `resizableFlag` | `false` 면 경계를 끌 수 없음 |

샘플에서 "왼쪽 접기 / 펼치기" 를 누르면 왼쪽이 접기 막대만 남기고 접히면서 가운데가 그만큼 넓어지고, 로그에 `collapse` 가 남습니다. "오른쪽 넓히기 (+40)" 은 누를 때마다 40px 씩 넓히다가 `maxSize` (400px)에서 멈춥니다. "오른쪽 숨기기 / 보이기" 를 누르면 오른쪽 영역과 접기 막대가 함께 사라집니다.

## 접힘 상태 저장

`identifier` 를 주면 **사용자가 접기 막대를 눌러 바꾼** 접힘 상태가 localStorage 에 저장되고, 다음에 같은 `identifier` 로 만들 때 복원됩니다.

- localStorage 키는 `side` 에 따라 `wux-docking-element-left` / `-right` / `-top` / `-bottom` 입니다. 같은 쪽의 도킹 영역은 키 하나에 `identifier` 별로 모아 저장합니다.
- 코드로 `collapseDockingZoneFlag` 를 바꾸는 것은 저장하지 않습니다.
- 영역 크기(`dockingZoneSize`)는 저장하지 않습니다. 다음에도 같은 크기로 열려면 `dockResize` 에서 크기를 직접 저장하고, 만들 때 `dockingZoneSize` 로 줍니다. ImmersiveFrame 의 가장자리에 붙인 창은 다릅니다. 창에 `identifier` 를 주면 영역 크기도 저장됩니다 ([Windows API](/controls/api/windows#dockingelementforimmersiveframe)).

샘플에서 왼쪽 접기 막대를 눌러 접으면 `wux-docking-element-left` 에 아래 값이 저장되고, 페이지를 새로 고쳐도 접힌 채 열립니다. `sample-left-docking` 이 `identifier` 입니다.

```json
{ "sample-left-docking": { "collapseDockingZoneFlag": { "collapseDockingZoneFlag": true } } }
```

## 도킹 영역을 탭으로 나누기

위나 아래에 놓은 도킹 영역(`TopDockArea`, `BottomDockArea`)은 탭으로 나눌 수 있습니다. `addContent` 에 둘째 인자로 객체를 주면 첫째 인자가 탭으로 추가됩니다. 탭을 추가하기만 하면 아무 내용도 보이지 않으므로, 모두 추가한 뒤 `activateTab` 으로 처음 보여 줄 탭을 고릅니다.

```js
docking.addContent({ label: '속성', content: propertyEl }, {});
docking.addContent({ label: '이력', content: historyEl }, {});
docking.activateTab(propertyEl);
```

- 탭 막대는 접기 막대 안에 놓입니다. 탭이 하나뿐이면 탭 막대가 보이지 않습니다.
- 탭을 지울 때는 `removeContent(el)`, 숨길 때는 `updateContentVisibility(el, false)`, 라벨을 바꿀 때는 `updateContent({ label: '새 라벨', content: el })` 을 씁니다. 지금 보이는 탭인지는 `isContentActive(el)` 로 확인합니다.
- 크기는 탭마다 다르게 정할 수 없습니다. 도킹 영역 전체의 크기를 `dockingZoneSize` 로 정합니다. `addContent` 의 둘째 인자에 `dockingZoneSize` 를 줘도 적용되지 않습니다 (ImmersiveFrame 의 가장자리 영역에서만 적용됨).
- 둘째 인자 없이 `addContent(el)` 만 호출하면 탭을 만들지 않고 도킹 영역 끝에 요소를 덧붙입니다.

::: warning 왼쪽과 오른쪽 도킹 영역은 이 방법으로 나누지 않습니다
탭 막대는 항상 가로로 놓이는데, 왼쪽과 오른쪽의 접기 막대는 너비가 20px 뿐입니다. 그래서 왼쪽에서는 탭 막대가 내용의 윗부분을 가리고, 오른쪽에서는 탭이 컨테이너 밖으로 나갑니다. 이때는 [Tab](/controls/layout#tab) 컨트롤을 만들어 `dockingZoneContent` 에 `tab.getContent()` 를 넣습니다.
:::

::: warning replaceContent 에 새 요소를 주지 않습니다
`replaceContent(old, new)` 는 둘 다 이미 탭으로 추가한 요소일 때만 제대로 바뀝니다. 새로 만든 요소를 주면 어느 탭을 골라도 그 요소가 계속 보입니다. 탭의 내용을 바꾸려면 탭에 추가한 요소는 그대로 두고 그 안의 내용만 바꿉니다.
:::

## 접기 막대 모양

`collapserStyle` 은 생성 옵션으로만 줍니다. 값은 `DockingElement.COLLAPSER_STYLE` 입니다.

| 값 | 모양 |
| --- | --- |
| `STANDARD` (0, 기본) | 바깥 가장자리의 20px 막대. 샘플이 쓰는 방식 |
| `FIXED_AREA` (1) | 펼쳐져 있는 동안 막대를 숨기고, 접기 아이콘이 있는 얇은 띠를 도킹 영역 위쪽(위 / 아래에 놓은 영역은 왼쪽)에 보여 줌. 띠를 누르면 접히면서 막대가 나타나고, 막대를 누르면 다시 펼쳐짐. 탭으로 나눈 영역에서는 처음에 탭 막대가 보이지 않으므로 쓰지 않음 |
| `MOVABLE` (2) | 막대 없음. 접혀 있을 때만 가장자리에 펼치기 버튼이 나타나고, 버튼은 가장자리를 따라 끌어서 옮길 수 있음. OOTB `DS/Skeleton/SkeletonLayout` 이 `autoExpandFlag: false` 와 함께 씀 |

::: warning MOVABLE 에는 접는 버튼이 없습니다
`MOVABLE` 의 버튼은 펼치는 일만 합니다. 펼쳐져 있는 동안에는 숨어 있고, 접혀야 나타납니다. 그래서 접는 버튼을 화면에 따로 두고 `collapseDockingZoneFlag = true` 로 접어야 합니다. `dockingZoneContent` 가 비어 있으면 접어도 버튼이 나타나지 않습니다. 접는 버튼을 따로 만들지 않는 화면은 `STANDARD` 를 씁니다.
:::

속성, 메서드 전체는 [Windows API › DockingElement](/controls/api/windows#dockingelement) 에 있습니다.
