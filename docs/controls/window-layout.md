# 창 묶기, 붙이기, 위치 저장 <Badge type="tip" text="로컬 실행 확인" />

ImmersiveFrame(다이얼로그와 패널이 들어가는 컨테이너) 안의 Panel 을 탭으로 묶거나 가장자리에 붙이고, 사용자가 옮긴 위치를 저장해 다음에 열 때 복원하는 방법입니다. 떠 있는 도구 창(ImmersiveWindow), 활성 창(WindowManager), 2026 의 "다시 묻지 않음" 저장도 여기에 있습니다. 다이얼로그 자체의 사용법은 [다이얼로그](/controls/dialog), 속성 전체는 [Windows API](/controls/api/windows) 에 있습니다.

샘플: [05_window_group.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/05_window_group.html)

## 탭으로 묶기

Panel 제목줄을 다른 Panel 제목줄 위로 끌어 놓으면(드래그 앤 드롭) 두 창이 탭으로 묶여 한 자리에 겹쳐집니다. 코드로는 `attachToWindow` 를 씁니다.

<<< @/../ControlsSample/05_window_group.html#group{js}

- `win.attachToWindow(대상, WUXSnapAreaEnum.InsideArea)` 는 `win` 과 대상 창을 **탭 묶음(WindowGroupAsTab)** 하나로 묶습니다. 성공하면 1, 실패하면 -1 을 반환합니다.
- 묶인 창의 `windowGroup` 속성이 그 탭 묶음입니다. 세 번째 창은 탭 묶음(또는 묶인 창)을 대상으로 같은 방법으로 묶습니다.
- 묶음의 제목은 `[부품, 문서, 변경]` 처럼 창 제목을 이어 붙인 것입니다.
- 보이는 탭은 `group.currentWindows = [창]` 으로 바꿉니다. 현재 보이는 창은 `group.getDisplayedWindows()` 로 얻습니다.
- `win.windowGroup = null` 을 넣으면 그 창이 묶음에서 빠집니다. 창이 하나만 남으면 묶음은 자동으로 없어지고 남은 창도 묶음에서 풀립니다.

샘플에서 문서 창을 부품 창에 묶으면 제목이 `[부품, 문서]` 인 탭 묶음이 생기고, 변경 창까지 묶으면 탭이 세 개가 됩니다. 여기서 문서 창을 빼면 `[부품, 변경]` 이 남습니다.

::: warning Panel 만 묶을 수 있고, 격자 묶음은 동작하지 않습니다
- Window 와 Dialog 는 묶이지 않습니다. 같은 ImmersiveFrame 안에 있는 Panel 끼리, `snappableFlag: true` (Panel 기본값) 일 때만 묶입니다. ImmersiveWindow 는 `snappableFlag` 의 기본값이 `false` 라서 묶이지 않습니다.
- 창을 위아래나 좌우로 이어 붙이는 **격자 묶음(WindowGroupAsGrid)** 은 2025 와 2026 모두 ImmersiveFrame 이 막아 두었고, 켜는 공개 옵션이 없습니다. `TopArea` / `BottomArea` / `LeftArea` / `RightArea` 로 `attachToWindow` 를 호출하면 -1 이 반환되고, `panel.supportsGroupType(WUXWindowGroupTypeEnum.GroupAsGrid)` 도 `false` 를 반환합니다.
:::

이미 있는 묶음에 넣을 때는 `win.windowGroup = 묶음` 으로 해도 됩니다. 묶음의 마지막 탭 뒤에 추가됩니다.

## 가장자리에 붙이기

<<< @/../ControlsSample/05_window_group.html#dock{js}

- `frame.dockWindow(창, WUXDockAreaEnum.RightDockArea)` 로 붙이고 `frame.undockWindow(창)` 로 뗍니다. `currentDockArea` 를 바꿔도 같습니다.
- 붙일 수 있는 곳은 창의 `allowedDockAreas` (`WUXDockAreaEnum` 값의 비트 합)로 정합니다. 여기에 없는 곳에는 `dockWindow` 를 호출해도 붙지 않습니다.
- 묶음 안의 창을 가장자리에 붙이면 묶음에서 빠진 뒤 붙습니다. 창이 두 개인 묶음이었으면 묶음도 없어집니다.
- 한 가장자리에 붙은 창 목록은 `frame.getWindowsInDockingElement(area)` 로, 그 가장자리 영역 객체(DockingElementForImmersiveFrame)는 `frame.getDockingElement(area)` 로 얻습니다.
- 붙이거나 뗄 때 창에서 `prePlaceChange`(자리가 바뀌기 전), `placeChange`(바뀐 뒤) 이벤트가 차례로 발생합니다. 그 앞뒤로 크기와 위치가 바뀔 때마다 `resize`, `move` 도 발생합니다.

## 위치 저장

창에 `identifier` 를 지정하면 사용자가 옮기거나 크기를 바꾼 값이 localStorage 에 저장되고, 같은 `identifier` 로 다시 만들 때 복원됩니다.

<<< @/../ControlsSample/05_window_group.html#saved{js}

- 저장 키는 `wux-windows-window` 하나이고 값은 `{ "identifier 값": { position, ... } }` 입니다. 위치, 크기, 붙은 가장자리, 붙었을 때의 크기, 최대화 여부, 탭 묶음을 저장합니다.
- **사용자가 직접 바꾼 값만 저장합니다.** 제목줄을 드래그해 놓았을 때, 크기 조절을 끝냈을 때, 최대화했을 때, 드래그해서 가장자리에 붙이거나 탭으로 묶었을 때 저장합니다. 코드로 바꾼 `position`, `width` 는 저장하지 않습니다.
- `identifier` 는 생성 옵션으로만 지정합니다. 만든 뒤에 다른 값을 넣어도 바뀌지 않습니다. `'1'`, `'2'` 처럼 0 이상의 정수 문자열을 넣으면 저장하지 않습니다. `'myapp-parts-panel'` 처럼 앱 이름을 넣은 문자열을 씁니다.
- 저장된 값은 코드로 지정한 위치와 크기보다 우선합니다. 저장된 값을 무시하고 붙이려면 `frame.dockWindow(win, area, { ignorePreferences: true })` 로 호출합니다.
- 가장자리 영역의 접힘 상태는 ImmersiveFrame 의 `identifier` 로 구분해 저장합니다. `identifier` 를 지정하지 않으면 다른 화면과 접힘 상태를 함께 씁니다.
- `win.deleteWindowPreferences()` 로 이 창의 저장 값을 지웁니다. 저장 값을 복원했는지는 `win.arePreferencesRestored()` 로 확인합니다.
- localStorage 는 PC 와 브라우저마다 따로 저장됩니다. 다른 PC 나 다른 브라우저에서는 기본 위치로 열립니다.

예를 들어 샘플의 창을 오른쪽으로 200px, 아래로 80px 옮기면 아래 값이 저장됩니다. 페이지를 새로 고친 뒤 다시 열어도 같은 자리에 열립니다.

```json
{ "sample-saved-panel": { "position": { "my": "top left", "at": "top left", "offsetX": 200, "offsetY": 80 } } }
```

## 다시 묻지 않음 저장 (2026)

<Badge type="warning" text="2026" /> 2026 Dialog 는 아래쪽 체크박스 상태를 저장할 수 있습니다. 확인 다이얼로그의 "다시 묻지 않음" 을 만들 때 씁니다.

<<< @/../ControlsSample/05_window_group.html#dontask{js}

- `identifier` 와 `checkboxInfos.saveCheckStateInPreferences: true` 를 함께 지정하면, 사용자가 체크박스를 누를 때 `wux-windows-window` 의 `[identifier].checkBoxInfoState` 에 저장됩니다.
- 열기 전에 정적 함수 `Dialog.getCheckBoxInfoStateInPreferences(identifier)` 로 저장 값을 읽고, `true` 면 다이얼로그를 띄우지 않고 바로 진행합니다. 저장 값이 없으면 `undefined` 입니다.
- 다이얼로그를 다시 열면 체크박스가 저장된 상태로 표시됩니다.
- 체크한 뒤 `취소` 나 X 버튼으로 닫아도 저장 값은 남아서, 그대로 두면 다음부터 묻지 않고 삭제가 진행됩니다. 그래서 샘플은 `삭제` 를 누르지 않고 닫힌 경우 `close` 이벤트에서 `dlg.deleteWindowPreferences()` 로 저장 값을 지웁니다.
- `customButtonsDefinition` 항목에 `secondaryActions: [{ label, onClick }]` 를 넣으면 그 버튼이 분할 버튼(`DS/Controls/DropdownButton`, 다른 동작을 고르는 펼침 메뉴가 붙은 버튼)이 됩니다. 분할 버튼의 `onClick` 에서는 `e.dsModel.dialog` 가 `undefined` 이므로, 다이얼로그를 담아 둔 변수(`dlg`)로 닫습니다.
- 2025 는 체크 상태를 저장하지 않고 `getCheckBoxInfoStateInPreferences` 함수도 없어서, 열 때마다 다시 묻습니다. 샘플은 이 함수가 있는지 먼저 확인합니다.

샘플에서 "다시 묻지 않음" 을 체크하고 `삭제` 를 누르면 `{ "sample-delete-confirm": { "checkBoxInfoState": true } }` 가 저장됩니다. 다음부터는 다이얼로그 없이 바로 진행합니다.

## 떠 있는 도구 창 (ImmersiveWindow)

<<< @/../ControlsSample/05_window_group.html#immersive{js}

- Panel 을 상속하지만 기본 설정에서는 **가장자리에 붙지 않습니다** (`allowedDockAreas` 의 기본값이 `NoneDockArea`). 붙게 하려면 `allowedDockAreas` 를 지정합니다. 3D 화면 위에 띄우는 도구 상자 같은 곳에 씁니다.
- `useBackgroundFlag: false` 로 배경을 없애고, `decorationFlag: false` 로 테두리를 없애고, `opacity` 로 투명도를 지정합니다.
- `useGripFlag: true` 면 창의 왼쪽 바깥에 드래그 손잡이가 생기고, `backgroundDraggableFlag: true` 면 내용의 빈 곳을 드래그해도 창이 움직입니다.
- `snappableFlag`(탭으로 묶기)와 `collapsibleFlag`(제목줄을 두 번 눌러 접기)의 기본값이 `false` 입니다 (Panel 은 `true`).

## 활성 창과 맨 앞으로 가져오기 (WindowManager)

<<< @/../ControlsSample/05_window_group.html#active{js}

- 활성 창(`activeFlag: true`)은 마지막으로 열렸거나 사용자가 누른 창이고, 페이지에 하나뿐입니다. `WindowManager.getActiveWindow()` 로 얻습니다. 활성 창이 닫히면 활성 창이 없는 상태가 됩니다.
- `WindowManager.bringToFront(창)` 은 같은 ImmersiveFrame 안에 떠 있는 다른 창보다 그 창을 앞에 보이게 합니다. 활성 창은 바뀌지 않습니다. 가장자리에 붙은 창, 최대화된 창, ImmersiveFrame 없이 띄운 창에는 효과가 없습니다. `win.bringToFront()` 도 같습니다.
- 창을 누르거나 `win.activeFlag = true` 를 넣으면 그 창이 활성 창이 되고 `activate` 이벤트가 발생합니다. ImmersiveFrame 안에 떠 있는 창이면 맨 앞으로도 옵니다.

## 창 이벤트

창에서 자주 쓰는 이벤트입니다. 샘플은 창마다 이 이벤트를 로그에 남깁니다.

| 이벤트 | 발생 시점 |
| --- | --- |
| `move` | 창이 처음 배치될 때, 제목줄을 드래그하는 동안, 코드로 `position` 을 바꿀 때, 붙이고 뗄 때 |
| `resize` | 사용자가 크기를 조절하는 동안, 코드로 `width` / `height` 를 바꿀 때, 붙이고 뗄 때, 다른 창이 이 창에 묶일 때 |
| `startResize` / `stopResize` | 사용자가 크기 조절 손잡이를 누름 / 놓음 |
| `prePlaceChange` / `placeChange` | 묶이고 풀릴 때, 붙이고 뗄 때 (자리가 바뀌기 전 / 바뀐 뒤) |
| `activate` | 창을 누를 때, 묶음에 들어가거나 탭이 바뀌어 앞에 보일 때 |
| `close` | X 버튼을 누를 때, `close()` 를 호출할 때 |

전체 목록은 [Windows API › Window](/controls/api/windows#window) 에 있습니다.
