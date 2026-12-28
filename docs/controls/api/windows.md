---
title: Windows API
---

# Windows API <Badge type="info" text="원본 분석" />

`DS/Windows/*` 는 다이얼로그, 패널, 분할 레이아웃을 만드는 모듈입니다. 이 페이지에는 속성, 메서드, 이벤트, 열거형을 모았습니다. 사용법은 [다이얼로그](/controls/dialog), [창 묶기, 붙이기, 위치 저장](/controls/window-layout), [분할 레이아웃 (DockingElement)](/controls/docking-element) 에 있습니다.

```js
const dlg = new Dialog({
  title: '승인',
  content: el,
  modalFlag: true,
  buttons: {
    Ok: new Button({ onClick: function (e) { e.dsModel.dialog.close(); } })
  }
});
dlg.addEventListener('close', function () { console.log('닫힘'); });
```

- 표의 속성은 생성 옵션으로 지정하거나, 만든 뒤에 `dlg.title = '반려'` 처럼 바꿉니다. "읽기 전용" 이라고 적은 속성은 생성 옵션으로만 지정합니다.
- 이벤트는 `addEventListener` 로 등록합니다. `e.dsModel` 은 이벤트가 발생한 창이나 컨트롤이고, 이벤트와 함께 전달되는 값은 `e.options` 에 들어 있습니다.

## 모듈과 상속

| 모듈 | 부모 | 하는 일 | 쓰는 때 |
| --- | --- | --- | --- |
| `DS/Windows/Window` | `DS/Controls/Abstract` | Dialog, Panel, WindowGroup 의 부모 클래스. 제목줄, 이동, 크기 조절, 가장자리에 붙이기, 위치 저장 | 직접 만들지 않고 Dialog 나 Panel 을 씀 |
| `DS/Windows/Dialog` | Window | 아래쪽에 버튼이 있는 다이얼로그. 모달로 띄울 수 있음 | 확인을 받거나 값을 입력받을 때 |
| `DS/Windows/Panel` | Window | 가장자리에 붙이고, 접고, 탭으로 묶을 수 있는 창 | 속성이나 필터를 화면에 계속 띄워 둘 때 |
| `DS/Windows/ImmersiveWindow` | Panel | 배경, 테두리, 투명도를 바꿀 수 있는 떠 있는 창 | 3D 화면 위에 도구 상자를 띄울 때 |
| `DS/Windows/WindowGroup` | Window | WindowGroupAsTab 과 WindowGroupAsGrid 의 부모 클래스 | 직접 만들지 않음 |
| `DS/Windows/WindowGroupAsTab` | WindowGroup | 여러 Panel 을 탭으로 묶은 창 | 직접 만들지 않음. Panel 을 묶으면 만들어지고 `panel.windowGroup` 으로 얻음 |
| `DS/Windows/WindowGroupAsGrid` | WindowGroup | 여러 Panel 을 위아래나 좌우로 이어 붙인 창 | 쓸 수 없음 ([이유](#windowgroup-windowgroupastab-windowgroupasgrid)) |
| `DS/Windows/ImmersiveFrame` | `DS/Controls/Abstract` | 다이얼로그와 패널이 들어가는 컨테이너. 가장자리마다 창을 붙일 수 있는 도킹 영역이 있음 | Panel 을 띄울 때. Dialog 는 ImmersiveFrame 없이도 띄울 수 있음 |
| `DS/Windows/DockingElement` | `DS/Controls/Abstract` | 화면을 도킹 영역과 나머지 영역으로 나누는 컨트롤 | 왼쪽 목록과 오른쪽 그리드처럼 화면을 나눌 때 |
| `DS/Windows/DockingElementForImmersiveFrame` | DockingElement | ImmersiveFrame 가장자리의 도킹 영역 | 직접 만들지 않음. `frame.getDockingElement(area)` 로 얻음 |
| `DS/Windows/WindowManager` | - | 활성 창을 확인하고, 창을 맨 앞으로 가져오는 정적 함수 | 지금 활성인 창을 찾을 때 |
| `DS/Windows/WindowActivator` | - | 포커스를 받은 요소를 찾는 정적 함수 | 창 안에 포커스가 있는지 확인할 때 |

WindowManager 와 WindowActivator 를 뺀 모든 클래스에는 [Abstract](/controls/api/webux-controls#abstract) 의 속성(`disabled`, `visibleFlag`, `identifier` 등)도 있습니다.

## Window

Dialog, Panel, WindowGroup 에서 공통으로 쓰는 속성, 메서드, 이벤트입니다. `Window` 는 직접 만들지 않습니다. 아래에서 "창" 은 Dialog, Panel, ImmersiveWindow 를 모두 가리킵니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>title</code> | <code>string</code> | <code>''</code> | 제목줄에 표시할 제목 |
| <code>icon</code> | <code>string &#124; object</code> | <code>''</code> | 제목 앞에 표시할 아이콘. 아이콘 이름(<code>'home'</code>), <code>{ iconName, fontIconFamily, fontIconSize, iconClasses }</code> 객체, 이미지 경로 중 하나. 이름만 주면 3DS 아이콘으로 표시됨. Button 의 <code>icon</code> 은 이름만 주면 FontAwesome 아이콘으로 표시되므로 서로 다름 ([아이콘](/controls/webux-controls#아이콘)) |
| <code>header</code> | <code>object</code> | <code>null</code> | 제목줄과 내용 사이에 표시할 요소 |
| <code>content</code> | <code>object</code> | <code>null</code> | 내용으로 넣을 요소. 문자열을 주면 HTML 로 표시되므로 사용자가 입력한 값을 그대로 넣지 않음 |
| <code>immersiveFrame</code> | <code>object</code> | <code>null</code> | 창을 넣을 ImmersiveFrame. Panel 은 ImmersiveFrame 에 넣어야 화면에 보임 |
| <code>position</code> | <code>object</code> | - | 창을 놓을 위치 <code>{ my, at, of, offsetX, offsetY, collision }</code>. 창의 <code>my</code> 지점을 <code>of</code> 요소의 <code>at</code> 지점에 맞춘 뒤 <code>offsetX</code>, <code>offsetY</code> (px)만큼 옮김. <code>my</code> 와 <code>at</code> 은 <code>'top left'</code>, <code>'center'</code> 형식. <code>collision</code> 이 <code>'fit'</code>(기본값)이면 ImmersiveFrame 밖으로 나가지 않고, <code>'none'</code> 이면 나갈 수 있음. 생략하면 Dialog 는 가운데, Panel 은 왼쪽 위에 놓임 |
| <code>activeFlag</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 활성 창. 페이지에 하나뿐이라, 다른 창이 활성 창이 되면 <code>false</code> 로 바뀜 |
| <code>movableFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 제목줄을 끌어도 창이 움직이지 않음 |
| <code>closeButtonFlag</code> | <code>boolean</code> | <code>true</code> | 제목줄에 닫기(X) 버튼을 표시할지 여부. 2026 에서는 폐기 예정이라 콘솔에 안내가 표시되므로 <code>titleBarButtons</code> 를 씀 |
| <code>expandedFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 내용을 접고 제목줄만 남김. Dialog 는 접을 수 없어 <code>false</code> 를 줘도 <code>true</code> 로 유지됨 |
| <code>allowedDockAreas</code> | <code>integer</code> | <code>0</code> | 창을 붙일 수 있는 가장자리. <code>WUXDockAreaEnum.LeftDockArea &#124; WUXDockAreaEnum.RightDockArea</code> 처럼 값을 합쳐서 지정함. <code>0</code> 이면 붙일 수 없음. Panel 의 기본값은 상하좌우 모두(<code>15</code>) |
| <code>currentDockArea</code> | <code>integer</code> | <code>0</code> | 지금 붙어 있는 가장자리(<code>WUXDockAreaEnum</code>). 값을 바꾸면 그곳에 붙고, <code>NoneDockArea</code>(0)로 바꾸면 떨어짐. <code>allowedDockAreas</code> 에 없는 곳을 주면 바뀌지 않음. <code>identifier</code> 를 지정한 창은 사용자가 마지막에 둔 곳이 우선함 ([위치 저장](#위치-저장-localstorage)) |
| <code>windowGroup</code> | <code>object</code> | <code>null</code> | 이 창이 들어 있는 탭 묶음. 다른 묶음을 넣으면 그 묶음의 마지막 탭으로 추가되고, <code>null</code> 을 넣으면 묶음에서 빠짐 |
| <code>activeSnapArea</code> | <code>integer</code> | <code>0</code> | 사용자가 다른 창을 이 창 위로 끌고 있을 때 강조되는 위치(<code>WUXSnapAreaEnum</code>) |
| <code>resizableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 테두리를 끌어 크기를 바꿀 수 있음. <code>'vertical'</code> 을 주면 위아래로만, <code>'horizontal'</code> 을 주면 좌우로만 바꿀 수 있음 |
| <code>width</code> | <code>integer</code> | <code>-1</code> | 너비(px). <code>-1</code> 이면 내용에 맞춤. <code>minWidth</code> 보다 작은 값은 <code>minWidth</code> 로 바뀜 |
| <code>height</code> | <code>integer</code> | <code>-1</code> | 제목줄을 뺀 높이(px). 헤더와 버튼이 놓이는 부분은 포함함. <code>-1</code> 이면 내용에 맞춤 |
| <code>minWidth</code> | <code>integer</code> | <code>150</code> | <code>width</code> 를 지정했을 때의 최소 너비(px). 터치 모드의 기본값은 <code>200</code> |
| <code>minHeight</code> | <code>integer</code> | <code>0</code> | <code>height</code> 를 지정했을 때의 최소 높이(px). 제목줄은 빼고 셈 |
| <code>maximizedFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 ImmersiveFrame 에서 도킹 영역을 뺀 가운데 영역을 꽉 채움. ImmersiveFrame 없이 띄운 창은 크기가 바뀌지 않음 |
| <code>allowMaximizeFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 최대화할 수 없고 최대화 버튼도 표시되지 않음 |
| <code>maximizeButtonFlag</code> | <code>boolean</code> | <code>false</code> | 제목줄에 최대화 버튼을 표시할지 여부. 2026 에서는 폐기 예정이라 콘솔에 안내가 표시되므로 <code>titleBarButtons</code> 를 씀 |
| <code>horizontallyStretchableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 위나 아래에 붙었을 때 가로를 꽉 채움. <code>false</code> 면 창의 너비만큼만 차지함 |
| <code>verticallyStretchableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 왼쪽이나 오른쪽에 붙었을 때 세로를 꽉 채움. <code>false</code> 면 창의 높이만큼만 차지함 |
| <code>autoCloseFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 X 버튼을 누르거나 <code>close()</code> 를 호출해도 <code>close</code> 이벤트만 발생하고 창은 그대로 남음 |
| <code>titleBarVisibleFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 제목줄을 숨김 |
| <code>usePaddingFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 내용 둘레의 여백을 없앰 |
| <code>ensureHeightDefinitionOnHierarchy</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 탭으로 묶였을 때 창의 높이를 묶음의 높이에 맞춤. <code>false</code> 면 창의 높이를 그대로 씀 |
| <code>activateButtonsIfActionPerformed</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 내용 안의 컨트롤(입력란 등)이 이미 처리한 Enter / Esc 로는 버튼이 눌리지 않음. 예를 들어 값을 고친 뒤 누른 첫 Enter 는 값만 확정하고, 한 번 더 눌러야 버튼이 눌림 |
| <code>buttons</code> | <code>object</code> | <code>{}</code> | 표시할 버튼 <code>{ Ok: new Button({ onClick: fn }) }</code>. 키는 <code>WUXStandardButtonEnum</code> 의 이름. Dialog 는 아래쪽에 표시하고 라벨을 자동으로 채움. Panel 은 제목줄 아래에 표시하고, Button 의 <code>label</code> 이나 <code>icon</code> 을 직접 지정해야 함 |
| <code>onContextualEvent</code> | <code>function</code> | 기본 메뉴 | 제목줄을 오른쪽 클릭할 때 표시할 메뉴 항목의 배열을 반환하는 함수. 인자는 <code>{ context, window, infos, data }</code>. 생략하면 닫기, 최대화처럼 제목줄에 있는 버튼이 메뉴로 표시됨 |
| <code>getDefaultFocusableElement</code> | <code>function</code> | - | 창이 열릴 때 포커스를 줄 요소를 반환하는 함수. 생략하면 내용에서 포커스를 받을 수 있는 첫 요소에, 그런 요소가 없으면 버튼에 포커스를 줌 |
| <code>identifier</code> (Abstract) | <code>string</code> | - | 창을 구분하는 이름. 지정하면 사용자가 바꾼 위치, 크기, 붙은 곳 등을 저장했다가 같은 이름으로 다시 만들 때 복원함 ([위치 저장](#위치-저장-localstorage)). 읽기 전용 |
| <code>titleBarButtons</code> <Badge type="warning" text="2026" /> | <code>Window.TitleBarButtonsEnum</code> | <code>Close</code> (1) | 제목줄에 표시할 버튼. TitleBarButtonsEnum 값을 합쳐서 지정함. 생성 옵션에 <code>closeButtonFlag</code> 나 <code>maximizeButtonFlag</code> 를 함께 넣으면 예외가 발생할 수 있으므로 이것만 씀 |
| <code>informationData</code> <Badge type="warning" text="2026" /> | <code>object</code> | - | 정보 버튼을 누르면 창 옆에 별도의 Panel 로 표시할 내용 <code>{ title?, content, positionToTarget? }</code>. <code>title</code> 을 생략하면 창 제목을 씀. <code>positionToTarget</code> 은 놓을 쪽(<code>'left'</code>, <code>'right'</code>, <code>'top'</code>, <code>'bottom'</code>)이고, 생략하면 오른쪽 |
| <code>settingsData</code> <Badge type="warning" text="2026" /> | <code>object</code> | - | 설정 버튼을 누르면 버튼 아래에 팝업으로 표시할 내용 <code>{ content }</code> |
| <code>helpData</code> <Badge type="warning" text="2026" /> | <code>function</code> | - | 도움말 버튼을 누르면 열 도움말을 반환하는 함수. 반환값은 <code>WebUAUtils.displayHelp()</code> 에 전달됨 (예: <code>{ WebHelp: '도움말 페이지 경로' }</code>) |

| 메서드 | 설명 |
| --- | --- |
| <code>close()</code> | <code>close</code> 이벤트를 발생시키고, <code>autoCloseFlag</code> 가 <code>true</code> 면 이어서 <code>destroy()</code> 를 실행 |
| <code>isBeingClosed()</code> | 닫히는 중인지 여부. <code>close</code> 이벤트 리스너 안에서는 <code>true</code> |
| <code>destroy()</code> | 창을 화면에서 제거하고 정리함. <code>close</code> 이벤트는 발생하지 않음 |
| <code>bringToFront()</code> | 같은 ImmersiveFrame 에 떠 있는 다른 창보다 앞에 보이게 함. 가장자리에 붙은 창, 최대화된 창, ImmersiveFrame 없이 띄운 창에는 효과가 없음 |
| <code>ensureVisible()</code> | 숨긴 창은 보이게 하고 접힌 창은 펼침. 묶음 안의 창이면 그 탭으로 바꾸고, 접힌 도킹 영역에 있으면 영역도 펼침 |
| <code>getAbsolutePosition()</code> / <code>setAbsolutePosition(pos)</code> | 페이지 왼쪽 위를 기준으로 한 창의 위치 <code>{ x, y }</code> 를 반환 / 지정 |
| <code>getOffsetParentPosition()</code> / <code>getOffsetParentMargins()</code> / <code>getPositionRelativeToOffsetParent()</code> | 창을 담은 부모 요소의 위치 <code>{ x, y }</code> / 부모 요소의 여백 <code>{ left, right, top, bottom }</code> / 부모 요소를 기준으로 한 창의 위치 <code>{ x, y }</code> |
| <code>getTitleBar()</code> | 제목줄 요소 |
| <code>getDefaultButtonLabel(name)</code> | 표준 버튼의 번역된 라벨. 한국어에서 <code>getDefaultButtonLabel('Ok')</code> 는 <code>'확인'</code> |
| <code>getBoundingClientRect()</code> | 제목줄을 포함한 창 전체의 위치와 크기. DOM 요소의 <code>getBoundingClientRect()</code> 와 같은 형식 |
| <code>getDockedFlag()</code> | 가장자리에 붙어 있는지 여부 |
| <code>getEmbeddedState()</code> | 가장자리에 붙어 있거나 묶음 안에 있는지 여부 |
| <code>getContentVisibleState()</code> | 내용이 지금 화면에 보이는지 여부. 창을 숨기거나 접었을 때, 묶음에서 다른 탭을 골랐을 때, 창이 붙은 도킹 영역을 접었을 때 <code>false</code> |
| <code>getCollapsibleState()</code> / <code>getFloatableState()</code> / <code>getMovableState()</code> / <code>getResizableFlag()</code> | 지금 접을 수 있는지 / 떼어 낼 수 있는지 / 옮길 수 있는지 / 크기를 바꿀 수 있는지 |
| <code>getMaxWidth()</code> / <code>getMaxHeight()</code> | 지금 놓인 곳에서 쓸 수 있는 최대 너비 / 최대 높이(px). ImmersiveFrame 없이 띄운 창에서 호출하면 <code>getMaxWidth()</code> 는 <code>TypeError</code> 가 발생하고 <code>getMaxHeight()</code> 는 <code>undefined</code> 를 반환 |
| <code>isAWindowGroup()</code> | 묶음(WindowGroup)인지 여부 |
| <code>attachToWindow(target, snapArea, beforeOrAfter?)</code> | 이 창을 <code>target</code> 창과 탭으로 묶음. <code>snapArea</code> 에는 <code>WUXSnapAreaEnum.InsideArea</code> 를 전달. <code>beforeOrAfter</code> 에 <code>'before'</code> 나 <code>'after'</code> 를 주면 <code>target</code> 탭의 앞이나 뒤에 놓임. 성공하면 1, 실패하면 -1 을 반환 ([탭으로 묶기](/controls/window-layout#탭으로-묶기)) |
| <code>arePreferencesRestored()</code> | 저장된 값으로 복원된 창인지 여부 |
| <code>deleteWindowPreferences()</code> | localStorage 에 저장된 이 창의 값을 지움 |
| <code>buildDefaultContextualMenu(e, info)</code> | 제목줄 오른쪽 클릭 메뉴의 기본 항목 배열을 반환. <code>e</code> 에는 <code>onContextualEvent</code> 가 받은 인자를 그대로 전달. <code>info</code> 에 <code>{ close: false }</code>, <code>{ maximize: false }</code> 를 주면 그 항목이 빠짐. 2026 에서는 <code>settings</code>, <code>information</code>, <code>help</code> 도 뺄 수 있음 |
| <code>getMinWidth()</code> <Badge type="warning" text="2026" /> | 실제로 적용되는 최소 너비(px). Dialog 는 <code>minWidth</code> 와 아래쪽 버튼이 모두 들어가는 너비 중 큰 값 |
| <code>hasTitleBarButton(button)</code> / <code>setTitleBarButtonVisibility(button, flag)</code> <Badge type="warning" text="2026" /> | 제목줄에 그 버튼이 있는지 여부 / 그 버튼을 표시하거나 숨김. <code>button</code> 은 TitleBarButtonsEnum 값 |
| <code>buildAndUpdateModeChooser(options)</code> <Badge type="warning" text="2026" /> | 보기 모드를 고르는 [ModeChooser](/controls/layout) 를 내용 위에 표시하고 반환. 다시 호출하면 새로 만들지 않고 옵션만 바꿈 |

| 이벤트 | 시점 | <code>e.options</code> |
| --- | --- | --- |
| <code>close</code> | X 버튼을 누르거나 <code>close()</code> 를 호출할 때 | - |
| <code>visibilityChange</code> | 창이 처음 그려져 화면에 나타날 때. 다른 창과 묶여 다시 그려질 때도 발생함 | - |
| <code>visibleStateChange</code> | <code>visibleFlag</code> 가 바뀔 때 | - |
| <code>contentVisibleStateChange</code> | 창을 숨기거나, 접거나, 사용자가 다른 탭을 골라 내용이 보이거나 가려질 때. 탭을 코드로 바꾸면 발생하지 않음 | <code>{ contentVisibleState }</code> |
| <code>activate</code> / <code>deactivate</code> | 활성 창이 될 때 / 활성 창에서 벗어날 때 | - |
| <code>move</code> | 창이 처음 놓일 때와 위치가 바뀔 때. 사용자가 끄는 동안 계속 발생함 | - |
| <code>resize</code> | 창의 크기가 바뀔 때. 사용자가 끄는 동안, <code>width</code> / <code>height</code> 를 바꿀 때, 최대화할 때, 가장자리에 붙이거나 뗄 때, 다른 창과 묶일 때, 도킹 영역의 크기가 바뀔 때 발생함 | - |
| <code>startResize</code> / <code>stopResize</code> | 사용자가 창 테두리나 도킹 영역의 경계를 누를 때 / 놓을 때 | <code>startResize</code>: <code>{ side, cursor }</code>. <code>side</code> 는 누른 자리(<code>'bottom right'</code>, <code>'top'</code> 등), <code>cursor</code> 는 마우스 커서 모양 |
| <code>expand</code> / <code>collapse</code> | 펼쳐질 때 / 접힐 때 | - |
| <code>prePlaceChange</code> / <code>placeChange</code> | 창이 놓인 곳이 바뀌기 전 / 바뀐 뒤. 가장자리에 붙이거나 뗄 때, 묶거나 풀 때, 최대화할 때 발생함 | <code>prePlaceChange</code>: <code>{ previousPlace }</code>. 바뀌기 전의 값이 <code>{ currentDockArea: 0 }</code>, <code>{ windowGroup: null }</code>, <code>{ maximizedFlag: false }</code> 처럼 들어 있음 |
| <code>startWindowDrag</code> / <code>windowDrag</code> / <code>stopWindowDrag</code> | 사용자가 제목줄을 누를 때 / 끄는 동안 / 놓을 때 | <code>windowDrag</code>: <code>{ x, y, deltaX, deltaY }</code>. <code>stopWindowDrag</code>: <code>{ x, y }</code>. <code>x</code>, <code>y</code> 는 마우스 위치, <code>deltaX</code>, <code>deltaY</code> 는 누른 자리에서 움직인 거리(px) |
| <code>settingsStateChange</code> <Badge type="warning" text="2026" /> | 설정 팝업이 열리거나 닫힐 때. 열려 있으면 창의 <code>settingsVisibleFlag</code> 가 <code>true</code> | - |
| <code>informationStateChange</code> <Badge type="warning" text="2026" /> | 정보 패널이 열리거나 닫힐 때. 열려 있으면 창의 <code>informationVisibleFlag</code> 가 <code>true</code> | - |
| <code>helpTrigger</code> <Badge type="warning" text="2026" /> | 도움말 버튼을 누를 때 | - |

- `resize` 는 그 창에서만 발생합니다. 창 안에 넣은 컨트롤이나 ImmersiveFrame 에는 전달되지 않습니다. 내용을 창 크기에 맞춰 다시 계산해야 하면 창의 `resize` 에 리스너를 등록합니다.
- 나머지 이벤트는 ImmersiveFrame 에서도 받을 수 있습니다. `frame.addEventListener('close', fn)` 하나로 안에 있는 모든 창을 처리하고, 어느 창인지는 `e.dsModel` 로 확인합니다.
- 탭 묶음의 크기가 바뀌면 묶음과 지금 보이는 탭의 창에서 `resize` 가 발생합니다.

## Dialog

`DS/Windows/Dialog`. 아래쪽에 버튼이 있는 다이얼로그입니다. Window 의 속성에 아래 속성이 더해집니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>modalFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 모달로 띄움. 뒤 화면을 오버레이로 덮고 조작을 막음 |
| <code>checkboxInfos</code> | <code>object</code> | - | 아래쪽에 표시할 체크박스 <code>{ label, checkFlag, tooltipInfos }</code>. <code>label</code> 은 문구, <code>checkFlag</code> 는 체크 여부, <code>tooltipInfos</code> 는 툴팁. 사용자가 누르면 <code>dlg.checkboxInfos.checkFlag</code> 가 바뀜. 2026 에서는 체크 상태를 저장하는 <code>saveCheckStateInPreferences</code> 도 지정할 수 있음 |
| <code>customButtonsDefinition</code> | <code>object</code> | - | 직접 정한 버튼의 배열. 항목은 Button 옵션에 <code>role</code> 을 더한 객체. 2026 에서는 <code>secondaryActions</code> 도 지정할 수 있음 |

| 메서드 | 설명 |
| --- | --- |
| <code>getCustomButtons()</code> | <code>customButtonsDefinition</code> 로 만든 Button 의 배열 |
| <code>Dialog.getCheckBoxInfoStateInPreferences(identifier)</code> <Badge type="warning" text="2026" /> | 정적 함수. 저장된 체크 상태(<code>true</code> / <code>false</code>)를 반환. 저장된 값이 없으면 <code>undefined</code> |

- `customButtonsDefinition` 은 `buttons` 를 지정하지 않았을 때만 적용됩니다. `role` 이 `'validate'` 인 버튼은 Enter 로, `'escape'` 인 버튼은 Esc 로 눌립니다.
- <Badge type="warning" text="2026" /> 항목에 `secondaryActions` 를 주면 분할 버튼(`DS/Controls/DropdownButton`)이 됩니다. 이때 `label`, `icon`, `disabled`, `onClick` 은 주 버튼에 적용됩니다. 주 버튼의 `onClick` 에서는 `e.dsModel.dialog` 가 `undefined` 이므로, 다이얼로그를 담은 변수를 씁니다.
- <Badge type="warning" text="2026" /> `identifier` 와 `checkboxInfos.saveCheckStateInPreferences: true` 를 함께 지정하면 체크 상태가 localStorage 에 저장되고, 다음에 같은 `identifier` 로 열 때 복원됩니다 ([다시 묻지 않음](/controls/window-layout#다시-묻지-않음-저장-2026)).
- `immersiveFrame` 을 지정하지 않으면 다이얼로그는 `document.body` 에 추가되고 화면 가운데에 놓입니다.

## Panel

`DS/Windows/Panel`. 가장자리에 붙이고, 접고, 다른 Panel 과 탭으로 묶을 수 있는 창입니다. Window 의 속성에 아래 속성이 더해집니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>collapsibleFlag</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 제목줄을 두 번 눌러 접고 펼칠 수 있음(접기 버튼은 없음). 위나 아래에 붙은 창, 세로를 꽉 채운 창, 최대화된 창은 접히지 않음 |
| <code>snappableFlag</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 다른 Panel 과 탭으로 묶을 수 있음 |
| <code>floatableFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 가장자리에서 떼어 낼 수 없음. 이때 <code>currentDockArea</code> 를 지정하지 않으면 왼쪽에 붙고, 왼쪽이 <code>allowedDockAreas</code> 에 없으면 허용된 다른 곳에 붙음 |
| <code>headerPopupContent</code> | <code>object</code> | - | 제목줄 아래에 한 줄로 표시할 제목과 그 아래로 펼칠 내용 <code>{ title, content }</code>. 제목을 누르면 <code>content</code> 가 창의 내용 위로 펼쳐짐. <code>content</code> 를 생략하면 제목만 표시됨 |
| <code>pinnedFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 탭으로 묶었을 때 이 창의 탭을 고정함. 다른 탭을 골라도 이 창이 함께 보임 |
| <code>showTitleFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 제목을 숨기고 아이콘만 표시함. <code>icon</code> 이 없으면 적용되지 않음 |

| 메서드 | 설명 |
| --- | --- |
| <code>supportsGroupType(type)</code> | 그 종류(<code>WUXWindowGroupTypeEnum</code>)로 묶을 수 있는지 여부. <code>GroupAsTab</code> 이면 <code>true</code>, <code>GroupAsGrid</code> 면 <code>false</code> |
| <code>buildStandardButtons()</code> | 제목줄 아래에 체크 아이콘 버튼과 X 아이콘 버튼을 만들어 <code>panel.buttons.Ok</code>, <code>panel.buttons.Cancel</code> 에 넣음. 누를 때 할 일은 <code>panel.buttons.Ok.onClick = fn</code> 으로 지정함 |
| <code>buildSuperFeature({ title, content: [{ label, icon, onSelect }] })</code> | 여러 항목 중 하나를 고르는 버튼 묶음을 만들어 <code>headerPopupContent</code> 에 넣음. 항목을 고르면 그 항목의 <code>onSelect()</code> 를 호출함. 만들 때 첫 항목이 선택되므로 첫 항목의 <code>onSelect()</code> 는 바로 호출됨. <code>title</code> 을 생략하면 고른 항목의 라벨이 제목이 됨 |

## ImmersiveWindow

`DS/Windows/ImmersiveWindow`. Panel 을 상속한 **떠 있는 창** 입니다. 3D 화면 위의 도구 상자처럼 배경이나 테두리 없이 띄울 때 씁니다. `allowedDockAreas` 의 기본값이 `NoneDockArea` 라서, 따로 지정하지 않으면 가장자리에 붙지 않습니다. Panel 의 속성에 아래 속성이 더해집니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>useBackgroundFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 내용 영역의 배경을 투명하게 함. 제목줄의 배경은 그대로임 |
| <code>backgroundDraggableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 내용 영역의 빈 곳을 끌어도 창이 움직임 |
| <code>decorationFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 내용 영역의 테두리와 창의 그림자를 없앰. 크기 조절 손잡이도 사라지므로 <code>resizableFlag: true</code> 를 줘도 끌어서 크기를 바꿀 수 없음 |
| <code>opacity</code> | <code>number</code> | - | 창 전체의 불투명도. <code>0</code> 은 완전히 투명, <code>1</code> 은 불투명 |
| <code>snappableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 다른 Panel 과 탭으로 묶을 수 있음 (Panel 과 기본값이 다름) |
| <code>collapsibleFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 제목줄을 두 번 눌러 접고 펼칠 수 있음 (Panel 과 기본값이 다름) |
| <code>useGripFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 창의 왼쪽 바깥에 끌기 손잡이를 표시함. 제목줄을 숨긴 창을 옮길 때 씀 |

## WindowGroup, WindowGroupAsTab, WindowGroupAsGrid

여러 Panel 을 하나로 묶은 창입니다. `WindowGroupAsTab` 은 탭 묶음, `WindowGroupAsGrid` 는 격자 묶음이고, `WindowGroup` 은 이 둘의 부모 클래스입니다. 직접 만들지 않습니다. Panel 을 묶으면 자동으로 만들어지고, 묶인 창의 `windowGroup` 으로 얻습니다.

- Panel 과 Panel 을 상속한 창만 묶을 수 있습니다. Dialog 에서 `attachToWindow` 를 호출하면 묶이지 않고 -1 이 반환됩니다.
- 두 창이 같은 ImmersiveFrame 안에 있고, 둘 다 `snappableFlag: true` 여야 묶입니다.
- **격자 묶음은 쓸 수 없습니다.** 2025 와 2026 모두 ImmersiveFrame 이 막아 두었고, 켜는 공개 옵션이 없습니다. `panel.supportsGroupType(WUXWindowGroupTypeEnum.GroupAsGrid)` 는 `false` 를, 격자로 묶는 `attachToWindow` 는 -1 을 반환합니다.
- 묶음에 창이 하나만 남으면 묶음이 없어지고, 남은 창은 묶이지 않은 창으로 돌아갑니다.
- 묶음의 `title` 은 보이는 창의 제목을 이어 붙인 `[부품, 문서]` 형식입니다. 창이 7개 이상이면 앞의 6개만 적고 `, ...` 로 줄입니다.

| 공통 메서드 | 설명 |
| --- | --- |
| <code>getGroupType()</code> | 묶음의 종류(<code>WUXWindowGroupTypeEnum</code>). 탭 묶음이면 <code>GroupAsTab</code> (1) |
| <code>getEmbeddedWindows()</code> | 묶음에 들어 있는 모든 창의 배열 |
| <code>getVisibleEmbeddedWindows()</code> | 그중 <code>visibleFlag</code> 가 <code>true</code> 인 창의 배열 |
| <code>getDisplayedWindows()</code> | 지금 화면에 보이는 창의 배열. 탭 묶음에서는 고른 탭의 창 |
| <code>containsWindow(win)</code> | 그 창이 묶음 안에 있는지 여부 |
| <code>attachWindow(win, target, snapArea, beforeOrAfter?, interactive?)</code> | 창을 묶음에 추가. 성공하면 1, 실패하면 -1 을 반환. 보통은 <code>win.attachToWindow(...)</code> 나 <code>win.windowGroup = group</code> 을 씀 |
| <code>detachWindow(win)</code> | 창을 묶음에서 뺌. 성공하면 1, 묶음에 없는 창이면 -1 을 반환. 보통은 <code>win.windowGroup = null</code> 을 씀 |
| <code>ensureWindowVisible(win)</code> | 그 창의 탭으로 바꿈 |
| <code>close()</code> | 묶음 안의 창을 모두 닫음. 묶음의 <code>autoCloseFlag</code> 가 <code>false</code> 면 묶음에서 <code>close</code> 이벤트만 발생함 |

| WindowGroupAsTab | 설명 |
| --- | --- |
| <code>currentWindows</code> (속성, <code>Array</code>, 기본 <code>[]</code>) | 지금 보이는 탭의 창 배열. <code>group.currentWindows = [win]</code> 을 실행하면 그 창의 탭으로 바뀜 |
| <code>getCollapsibleState()</code> | 지금 묶음을 접을 수 있는지 여부. 위나 아래에 붙어 있거나, 보이는 창의 <code>collapsibleFlag</code> 가 <code>false</code> 면 접을 수 없음 |

## ImmersiveFrame

`DS/Windows/ImmersiveFrame`. 다이얼로그와 패널이 들어가는 컨테이너입니다. 안에 넣은 창은 ImmersiveFrame 위에 떠 있거나, 가장자리의 도킹 영역에 붙습니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>dockingElementsPriority</code> | <code>Array</code> | <code>[LeftDockArea, RightDockArea, TopDockArea, BottomDockArea]</code> (<code>[4, 8, 1, 2]</code>) | 도킹 영역을 바깥쪽부터 놓는 순서. 기본값에서는 왼쪽과 오른쪽 영역이 전체 높이를 차지하고, 위와 아래 영역은 그 사이에 놓임. <code>[1, 2, 4, 8]</code> 을 주면 위와 아래 영역이 전체 너비를 차지함. 읽기 전용 |
| <code>reactToPointerEventsFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 창이 없는 빈 곳을 누를 때 ImmersiveFrame 뒤에 있는 화면이 눌림. 안에 있는 창은 그대로 쓸 수 있음 |
| <code>dockingElementsAutoExpandFlag</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 접힌 도킹 영역의 막대에 마우스를 올려 둘 때 잠시 펼쳐짐. ImmersiveFrame 이 너비 480px, 높이 640px 보다 클 때만 적용됨 |

| 메서드 | 설명 |
| --- | --- |
| <code>addWindow(win)</code> / <code>removeWindow(win)</code> / <code>containsWindow(win)</code> | 창 추가 / 제거 / 들어 있는지 확인. 창의 <code>immersiveFrame</code> 을 지정하면 자동으로 추가되므로 <code>addWindow()</code> 를 직접 호출할 일은 드묾. <code>removeWindow()</code> 는 화면에서 제거만 하고 <code>destroy()</code> 는 하지 않음 |
| <code>dockWindow(win, area, options?)</code> | 창을 가장자리에 붙임. 성공하면 1, 실패하면 -1 을 반환. 묶음 안의 창이면 묶음에서 빠진 뒤 붙음. <code>{ ignorePreferences: true }</code> 를 주면 저장된 위치를 무시하고 붙이고, <code>{ attachToOtherDockedWindow: true }</code> 를 주면 그곳에 이미 붙은 창과 탭으로 묶음 |
| <code>undockWindow(win)</code> | 가장자리에서 떼어 띄움. <code>win.currentDockArea = WUXDockAreaEnum.NoneDockArea</code> 와 같음 |
| <code>getDockingElement(area)</code> | 그 가장자리의 도킹 영역(DockingElementForImmersiveFrame) |
| <code>getWindowsInDockingElement(area)</code> | 그 가장자리에 붙은 창의 배열. 묶은 창은 묶음 하나로 들어 있음 |
| <code>getFreeZone()</code> | 도킹 영역을 뺀 가운데 영역의 요소 |
| <code>setContentInBackgroundLayer(el)</code> | 모든 창의 뒤에 보이는 배경에 요소를 추가함. 여러 번 호출하면 이전 요소에 더해지고, <code>null</code> 을 주면 모두 제거됨 |
| <code>moveWindowToMaximizeZone(win)</code> | 창의 요소를 가운데 영역으로 옮김. 크기와 <code>maximizedFlag</code> 는 바뀌지 않으므로, 최대화하려면 <code>win.maximizedFlag = true</code> 를 씀 |
| <code>getSnapTargetWindow()</code> | 사용자가 창을 끌고 있을 때, 놓으면 묶일 상대 창 |
| <code>isInsertedInDOM()</code> | ImmersiveFrame 이 문서에 추가되어 그려졌는지 여부 |
| <code>setViewer(v)</code> / <code>getViewer()</code> / <code>getViewerAsync()</code> | 3D 뷰어 객체를 보관 / 반환 (3D 앱용). <code>getViewerAsync()</code> 는 <code>setViewer()</code> 가 호출될 때까지 기다리는 Promise 를 반환 |
| <code>destroyAllWindows()</code> / <code>destroyWindows(list)</code> | 안에 있는 모든 창을 정리 / 배열로 준 창만 정리 (<code>destroy()</code> 실행) |
| <code>destroy()</code> | ImmersiveFrame 과 안에 있는 창을 모두 정리 |

이벤트: <code>addWindow</code> 와 <code>removeWindow</code> 는 창을 추가하거나 제거할 때 발생하고, <code>e.options.window</code> 가 그 창입니다. <code>freeZoneResize</code> 는 가운데 영역의 크기가 바뀔 때 발생합니다.

도킹 영역을 쓰면 `new ImmersiveFrame({ identifier: 'myapp-main' })` 처럼 `identifier` 를 지정합니다. 지정하지 않으면 도킹 영역의 접힘 상태를 다른 ImmersiveFrame 과 함께 쓰게 됩니다 ([위치 저장](#위치-저장-localstorage)).

## DockingElement

`DS/Windows/DockingElement`. 화면을 **도킹 영역(docking zone)** 과 **나머지 영역(free zone)** 으로 나누는 컨트롤입니다. 사용자는 경계를 끌어 도킹 영역의 크기를 바꾸고, 접기 막대로 접거나 펼칩니다. 사용법은 [분할 레이아웃](/controls/docking-element) 에 있습니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>side</code> | <code>number</code> | <code>TopDockArea</code> | 도킹 영역의 위치(<code>WUXDockAreaEnum</code>). 읽기 전용 |
| <code>dockingZoneContent</code> | <code>object</code> | <code>null</code> | 도킹 영역에 넣을 요소 |
| <code>freeZoneContent</code> | <code>object</code> | <code>null</code> | 나머지 영역에 넣을 요소. 화면을 셋 이상으로 나누려면 다른 DockingElement 의 <code>getContent()</code> 를 넣음 |
| <code>dockingZoneSize</code> | <code>number</code> | <code>100</code> | 도킹 영역의 크기(px). 왼쪽 / 오른쪽이면 너비, 위 / 아래면 높이. <code>minSize</code> 보다 작거나 <code>maxSize</code> 보다 큰 값은 그 한계로 맞춰짐. <code>'100%'</code> 를 주면 도킹 영역만 보임 |
| <code>minSize</code> / <code>maxSize</code> | <code>number</code> | <code>20</code> / <code>screen.width</code> | 도킹 영역의 최소 / 최대 크기(px) |
| <code>resizableFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 경계를 끌어 크기를 바꿀 수 없음 |
| <code>collapsibleFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 접기 막대가 없어지고 코드로도 접히지 않음 |
| <code>collapseDockingZoneFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 접힌 상태 |
| <code>visibleCollapserFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 접기 막대만 숨김. 코드로는 접고 펼칠 수 있음 |
| <code>collapserStyle</code> | <code>enum</code> | <code>STANDARD</code> (0) | 접기 막대의 모양(<code>DockingElement.COLLAPSER_STYLE</code>). 읽기 전용 |
| <code>autoExpandFlag</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 접혀 있을 때 접기 막대에 마우스를 0.3초 올려 두면 펼쳐지고, 마우스가 영역을 벗어나면 1초 뒤 다시 접힘 |
| <code>visibleDockingZoneFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 도킹 영역과 접기 막대를 모두 숨김 |
| <code>overlayDockingZoneFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 도킹 영역이 나머지 영역을 밀어내지 않고 그 위에 겹쳐 보임 |
| <code>interactiveDockAreaVisibleFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 도킹 영역을 하늘색으로 강조함. 사용자가 창을 끌고 있을 때 ImmersiveFrame 이 놓을 곳을 보여 주려고 씀 |
| <code>useBordersFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 도킹 영역의 테두리를 없앰 |
| <code>useBackgroundFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 도킹 영역에 반투명한 회색 배경을 넣음 |
| <code>alignment</code> | <code>string</code> | <code>'near'</code> | <code>'center'</code> 로 바꾸면 ImmersiveFrame 의 도킹 영역에 붙은 창이 하나일 때 그 창을 가운데에 놓음. <code>'near'</code> 와 <code>'far'</code> 는 화면에 차이가 없고, 직접 만든 DockingElement 에는 어느 값도 적용되지 않음 |
| <code>identifier</code> (Abstract) | <code>string</code> | - | 지정하면 사용자가 접기 막대로 바꾼 접힘 상태를 저장했다가 같은 이름으로 다시 만들 때 복원함 ([위치 저장](#위치-저장-localstorage)). 읽기 전용 |

| 메서드 | 설명 |
| --- | --- |
| <code>addContent(el)</code> | 도킹 영역 끝에 요소를 추가 |
| <code>addContent({ content, label, icon ... }, { dockingZoneSize })</code> | 도킹 영역을 탭으로 나누고 탭을 추가. 둘째 인자가 있어야 탭이 됨(<code>{}</code> 도 됨). 추가한 뒤 <code>activateTab(el)</code> 을 호출해야 내용이 보임. 위나 아래에 놓은 도킹 영역에서만 씀. <code>dockingZoneSize</code>(그 탭을 골랐을 때의 크기)는 ImmersiveFrame 의 도킹 영역에서만 적용됨 ([탭으로 나누기](/controls/docking-element#도킹-영역을-탭으로-나누기)) |
| <code>containsContent(el)</code> / <code>removeContent(el)</code> / <code>replaceContent(old, new)</code> | 요소가 들어 있는지 확인 / 요소를 제거 / <code>old</code> 요소를 <code>new</code> 요소로 바꿈. 탭으로 나눈 영역에서는 두 요소가 모두 이미 탭으로 추가된 것이어야 함 |
| <code>updateContent(tabDef)</code> / <code>updateContentVisibility(el, flag)</code> | 탭의 라벨과 아이콘을 바꿈(<code>{ content: el, label: '새 라벨' }</code> 처럼 이미 추가한 요소를 <code>content</code> 로 지정) / 탭을 표시하거나 숨김 |
| <code>activateTab(el)</code> / <code>isContentActive(el)</code> / <code>getIndexFromContent(el)</code> | 그 요소의 탭으로 바꿈 / 지금 보이는 탭인지 여부(탭이 아닌 요소는 항상 <code>true</code>) / 몇 번째인지(0 부터) |
| <code>getCollasperSize()</code> | 접기 막대의 크기(px). 막대가 보이면 <code>20</code>, 보이지 않으면 <code>0</code>. 메서드 이름의 철자는 <code>Collapser</code> 가 아니라 <code>Collasper</code> |
| <code>getResizeInfos()</code> | 경계를 끌 때 쓰는 값 <code>{ factor, resizeCursor, directionProp, maxPossibleSize }</code>. <code>maxPossibleSize</code> 는 나머지 영역을 50px 남기고 넓힐 수 있는 최대 크기(px) |
| <code>getContent()</code> (Abstract) | DockingElement 의 최상위 요소. 다른 DockingElement 의 <code>freeZoneContent</code> 에 넣을 때 씀 |

| 이벤트 | 시점 |
| --- | --- |
| <code>dockStartResize</code> / <code>dockIsResizing</code> / <code>dockResize</code> | 사용자가 경계를 누를 때 / 끄는 동안 / 놓을 때. 코드로 <code>dockingZoneSize</code> 를 바꾸면 발생하지 않음 |
| <code>collapse</code> / <code>expand</code> | 접힐 때 / 펼쳐질 때. 코드로 바꿔도 발생함 |
| <code>dimensionsChanged</code> | 접기 / 펼치기 애니메이션이 끝나 나머지 영역의 크기가 정해진 뒤 |

## DockingElementForImmersiveFrame

`DS/Windows/DockingElementForImmersiveFrame`. ImmersiveFrame 가장자리의 도킹 영역입니다. ImmersiveFrame 이 가장자리마다 하나씩 만들어 두므로 직접 만들지 않고 `frame.getDockingElement(WUXDockAreaEnum.RightDockArea)` 로 얻습니다. DockingElement 의 속성과 메서드도 쓸 수 있습니다.

| 메서드 | 설명 |
| --- | --- |
| <code>getContainedWindows()</code> / <code>getContainedVisibleWindows()</code> / <code>getDisplayedWindows()</code> | 붙어 있는 창의 배열 / 그중 숨기지 않은 창 / 그중 지금 화면에 보이는 창 |
| <code>shouldDockingZoneSizeChangeWhenDockingWindow(win)</code> | 이 창을 붙이면 영역의 크기가 창에 맞춰 바뀌는지 여부. 영역에 보이는 창이 없으면 <code>true</code> |
| <code>updateVisibleDockingZoneFlag()</code> | 보이는 창이 있으면 영역을 표시하고 없으면 숨김. 창을 붙이거나 떼면 자동으로 실행됨 |

사용자가 경계를 끌면 이 영역에서는 `dockStartResize`, `dockIsResizing`, `dockResize` 가, 붙어 있는 창에서는 `startResize`, `resize`, `stopResize` 가 발생합니다. 이때 바꾼 영역의 크기는 **붙어 있는 창의** `identifier` 로 저장되고, 그 창을 다시 붙이면 저장된 크기로 열립니다.

## WindowManager, WindowActivator

활성 창과 포커스를 확인하는 정적 함수입니다. 객체를 만들지 않고 `WindowManager.getActiveWindow()` 처럼 모듈에서 바로 호출합니다.

| 함수 | 설명 |
| --- | --- |
| <code>WindowManager.getActiveWindow()</code> | 지금 활성인 창. 활성 창이 없으면 <code>null</code> 이나 <code>undefined</code> |
| <code>WindowManager.setActiveWindow(win)</code> | 그 창을 활성 창으로 바꿈. 이전 활성 창은 비활성 상태가 됨 |
| <code>WindowManager.bringToFront(win)</code> | 그 창을 맨 앞으로 가져옴. <code>win.bringToFront()</code> 와 같음 |
| <code>WindowActivator.getFocusedWidget(el)</code> | <code>el</code> 안에서 포커스를 받은 요소. 없으면 <code>null</code> |

## 위치 저장 (localStorage)

`identifier` 를 지정한 창과 DockingElement 는 **사용자가 직접 바꾼 값** 을 브라우저의 localStorage 에 저장하고, 같은 `identifier` 로 다시 만들 때 복원합니다. 코드로 바꾼 `position`, `width` 는 저장하지 않습니다.

| localStorage 키 | 값 | 저장 시점 |
| --- | --- | --- |
| <code>wux-windows-window</code> | <code>{ [identifier]: { position, ... } }</code>. 안쪽 키는 <code>position</code>(위치), <code>dimension</code>(크기), <code>dockArea</code>(붙은 가장자리), <code>dockedDimensions</code>(붙었을 때의 크기), <code>maximizedFlag</code>(최대화), <code>windowGroupAsTab</code>(탭 묶음), <code>pinnedFlag</code>(고정한 탭), (2026) <code>checkBoxInfoState</code>(체크박스) 등 | 창을 옮기거나 크기를 바꿀 때, 최대화할 때, 가장자리에 붙이거나 뗄 때, 탭으로 묶거나 풀 때, 도킹 영역의 경계를 끌어 놓을 때, (2026) 체크박스를 누를 때 |
| <code>wux-docking-element-left</code> / <code>-right</code> / <code>-top</code> / <code>-bottom</code> | <code>{ [identifier]: { collapseDockingZoneFlag: { collapseDockingZoneFlag: true } } }</code> | 접기 막대를 누를 때 |

- **저장된 값이 코드로 지정한 값보다 우선합니다.** 사용자가 오른쪽에 붙여 둔 창은 `currentDockArea: WUXDockAreaEnum.LeftDockArea` 로 다시 만들어도 오른쪽에 붙습니다. `dockWindow()` 로 왼쪽에 붙이려 해도 붙지 않고 -1 이 반환됩니다. 코드로 지정한 곳에 붙이려면 `frame.dockWindow(win, area, { ignorePreferences: true })` 를 호출합니다.
- **ImmersiveFrame 의 도킹 영역도 접힘 상태를 저장합니다.** ImmersiveFrame 에 `identifier` 를 지정하지 않으면 모두 같은 이름(`wuxDefaultDockingElementIdentifier_LeftDockArea` 등)으로 저장됩니다. 그래서 한 화면에서 접은 영역이 다른 화면에서도 접힌 채 열립니다.
- `identifier` 에는 `'myapp-parts-panel'` 처럼 앱 이름을 넣은 문자열을 씁니다. `'1'`, `'2'` 처럼 0 이상의 정수 문자열을 주면 저장하지 않습니다.
- 위젯 설정(`widget.setValue`)이나 서버에는 저장하지 않으므로, 다른 PC 나 다른 브라우저에서는 복원되지 않습니다.
- localStorage 의 용량이 꽉 차면 값이 저장되지 않고 콘솔에 `Failed to store in Local Storage the key: ...` 가 표시됩니다. 창은 그대로 동작합니다.

## 열거형

`DS/Windows/*` 나 `DS/Controls/*` 모듈을 불러오면 전역 변수로 만들어집니다. 따로 불러오지 않고 `WUXDockAreaEnum.LeftDockArea` 처럼 씁니다.

### WUXStandardButtonEnum

`buttons` 의 키로 쓰는 이름입니다. Dialog 의 버튼은 `buttons` 에 적은 순서가 아니라 `value` 가 작은 것부터 표시됩니다. `role` 에 따른 동작은 [WUXStandardButtonRoleEnum](#wuxstandardbuttonroleenum) 표에 있습니다.

| 이름 | value | role |
| --- | --- | --- |
| <code>Ok</code> | 1 | AcceptRole |
| <code>Open</code> | 2 | AcceptRole |
| <code>Save</code> | 4 | AcceptRole |
| <code>Apply</code> | 8 | ApplyRole |
| <code>Reset</code> | 16 | ResetRole |
| <code>RestoreDefaults</code> | 32 | ResetRole |
| <code>Help</code> | 64 | HelpRole |
| <code>SaveAll</code> | 128 | AcceptRole |
| <code>Yes</code> | 256 | YesRole |
| <code>YesToAll</code> | 512 | YesRole |
| <code>No</code> | 1024 | NoRole |
| <code>NoToAll</code> | 2048 | NoRole |
| <code>Abort</code> | 4096 | RejectRole |
| <code>Retry</code> | 8192 | AcceptRole |
| <code>Ignore</code> | 16384 | AcceptRole |
| <code>Discard</code> | 32768 | DestructiveRole |
| <code>Cancel</code> | 65536 | RejectRole |
| <code>Close</code> | 131072 | RejectRole |

### WUXStandardButtonRoleEnum

| 역할 | 값 | Dialog 동작 |
| --- | --- | --- |
| <code>AcceptRole</code> | 1 | 강조 색(<code>emphasize: 'primary'</code>)으로 표시되고 Enter 로 눌림 |
| <code>YesRole</code> | 5 | 강조 색(<code>emphasize: 'primary'</code>)으로 표시되고 Enter 로 눌림 |
| <code>RejectRole</code> | 2 | Esc 로 눌림 |
| <code>NoRole</code> | 6 | Esc 로 눌림 |
| <code>DestructiveRole</code>, <code>HelpRole</code>, <code>ApplyRole</code>, <code>ResetRole</code> | 3, 4, 7, 8 | Enter 나 Esc 로 눌리지 않음 |

Enter 나 Esc 에 해당하는 버튼이 여러 개면 맨 앞의 버튼 하나만 눌립니다. Esc 에 해당하는 버튼이 없으면 Esc 를 눌러도 다이얼로그가 닫히지 않습니다.

### WUXCustomButtonRoleEnum

`customButtonsDefinition` 항목의 `role` 에 쓰는 값입니다. `Validate` 버튼은 Enter 로, `Escape` 버튼은 Esc 로 눌립니다.

| 이름 | 값 |
| --- | --- |
| <code>Validate</code> | <code>'validate'</code> |
| <code>Escape</code> | <code>'escape'</code> |

### WUXDockAreaEnum

창을 붙일 가장자리입니다. DockingElement 의 `side` 에도 씁니다. `allowedDockAreas` 에는 `WUXDockAreaEnum.LeftDockArea | WUXDockAreaEnum.RightDockArea` 처럼 여러 값을 합쳐서 지정합니다.

| 이름 | 값 |
| --- | --- |
| <code>NoneDockArea</code> | 0 |
| <code>TopDockArea</code> | 1 |
| <code>BottomDockArea</code> | 2 |
| <code>LeftDockArea</code> | 4 |
| <code>RightDockArea</code> | 8 |

### WUXSnapAreaEnum

창을 다른 창 위에 끌어 놓을 때의 자리입니다. `attachToWindow` 의 둘째 인자로 씁니다.

| 이름 | 값 | 결과 |
| --- | --- | --- |
| <code>NoneArea</code> | 0 | 묶지 않음 |
| <code>OutsideArea</code> | 1 | 다른 창의 바깥. 묶지 않음 |
| <code>TopArea</code> / <code>BottomArea</code> / <code>LeftArea</code> / <code>RightArea</code> | 2 / 3 / 4 / 5 | 격자 묶음. 막혀 있어 쓸 수 없음 |
| <code>InsideArea</code> | 6 | 탭 묶음. 다른 창의 제목줄 위에 놓을 때와 같음 |

### WUXWindowGroupTypeEnum

묶음의 종류입니다. `getGroupType()` 이 반환하고, `supportsGroupType()` 의 인자로 씁니다.

| 이름 | 값 |
| --- | --- |
| <code>GroupAsGrid</code> | 0 |
| <code>GroupAsTab</code> | 1 |

### DockingElement.COLLAPSER_STYLE

`collapserStyle` 에 쓰는 값입니다. 전역 변수가 아니라 `DS/Windows/DockingElement` 클래스에 있으므로 `DockingElement.COLLAPSER_STYLE.MOVABLE` 처럼 씁니다. 쓰는 방법은 [접기 막대 모양](/controls/docking-element#접기-막대-모양) 에 있습니다.

| 이름 | 값 | 설명 |
| --- | --- | --- |
| <code>STANDARD</code> | 0 | 바깥 가장자리에 20px 두께의 접기 막대를 표시 (기본값) |
| <code>FIXED_AREA</code> | 1 | 펼쳐져 있는 동안 막대를 숨기고, 접기 아이콘이 있는 얇은 띠를 도킹 영역 위쪽(위 / 아래에 놓은 영역은 왼쪽)에 표시. 띠를 누르면 접히면서 막대가 나타남. 탭으로 나눈 영역에는 쓰지 않음 |
| <code>MOVABLE</code> | 2 | 막대가 없음. 접혀 있을 때만 가장자리에 펼치기 버튼을 표시하며, 이 버튼은 가장자리를 따라 끌어 옮길 수 있음. 접는 버튼은 화면에 따로 만들어야 함 |

### TitleBarButtonsEnum <Badge type="warning" text="2026" />

2026 의 `titleBarButtons` 에 쓰는 값입니다. 여러 버튼을 표시하려면 `Window.TitleBarButtonsEnum.Close | Window.TitleBarButtonsEnum.Help` 처럼 합칩니다. 전역 변수가 아니라 `DS/Windows/Window` 클래스에 있고, `Dialog.TitleBarButtonsEnum`, `Panel.TitleBarButtonsEnum` 으로도 쓸 수 있습니다.

| 이름 | 값 |
| --- | --- |
| <code>None</code> | 0 |
| <code>Close</code> | 1 |
| <code>Maximize</code> | 2 |
| <code>Settings</code> | 8 |
| <code>Information</code> | 16 |
| <code>Help</code> | 32 |
