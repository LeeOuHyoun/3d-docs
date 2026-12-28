---
title: 레이아웃 컨트롤 API
---

# 레이아웃 컨트롤 API <Badge type="info" text="원본 분석" />

화면을 나누고 묶는 `DS/Controls/*` 컨트롤의 공개 속성, 이벤트, 메서드입니다. 사용법은 [레이아웃 컨트롤](/controls/layout) 에 있습니다.

```js
const tab = new Tab({ displayStyle: 'strip' }).inject(el);
tab.add({ label: '속성', value: 'props', content: propsDiv, isSelected: true });
tab.addEventListener('change', function (e) { console.log(e.dsModel.value[0]); });
```

- 표의 키는 생성자 옵션이자 속성입니다. 만든 뒤에는 `ctrl.키 = 값` 또는 `ctrl.setProperties({ ... })` 로 바꿉니다.
- `Abstract` 를 상속하는 컨트롤은 [Abstract](/controls/api/webux-controls#abstract) 의 속성(`disabled`, `visibleFlag`, `tooltipInfos` 등)도 모두 가집니다.
- Scroller, Stack, LayerSet, Deck 은 `UWA/Controls/Abstract` 를 상속하므로 WebUX 속성이 없고, 옵션은 만들 때만 지정합니다.
- `dimensionsChanged` 는 크기가 바뀔 때 발생하는 내부용 이벤트라 표에 넣지 않았습니다.

## Accordeon

`DS/Controls/Accordeon`. 부모 `Abstract`. 제목을 눌러 펼치고 접는 영역을 세로로 나열합니다. 항목마다 [Expander](/controls/api/webux-controls#expander) 가 하나씩 만들어집니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>items</code> | <code>array</code> | <code>[]</code> | 항목 배열. 항목 키는 아래 표. 새 배열을 넣으면 Expander 를 모두 다시 만듦 |
| <code>exclusive</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 한 번에 하나만 펼쳐짐. 다른 항목을 펼치면 나머지는 닫힘 |
| <code>collapsibleFlag</code> | <code>boolean</code> | <code>true</code> | <code>false</code> 면 펼쳐진 항목이 하나만 남았을 때 그 항목을 닫을 수 없음. 만든 뒤 <code>false</code> 로 바꾸면 펼쳐진 항목이 없을 때 첫 항목이 펼쳐짐 (생성 옵션으로 줄 때는 펼쳐지지 않음) |
| <code>style</code> | <code>string</code> | <code>'filled-separate'</code> | 모든 항목의 모양: <code>filled-separate</code>, <code>filled-group</code>, <code>simple</code>, <code>divided</code>, <code>styled</code>, <code>mode-selector</code> |
| <code>stretchableChildrenFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 펼친 항목이 Accordeon 의 남은 높이를 <code>weight</code> 비율로 나눠 가짐 |

항목(`items[i]`, `addItem(item)`) 키입니다.

| 키 | 설명 |
| --- | --- |
| <code>header</code> | 제목 |
| <code>body</code> / <code>content</code> | 내용 요소. 둘 중 하나 |
| <code>expandedFlag</code> | <code>true</code> 면 처음부터 펼침 |
| <code>weight</code> | <code>stretchableChildrenFlag</code> 가 <code>true</code> 일 때의 높이 비율. 없으면 <code>1</code>, <code>0</code> 이하면 늘어나지 않음 |
| 그 밖의 Expander 키 | <code>icon</code>, <code>customHeader</code>, <code>customHeaderPosition</code>, <code>interactiveFlag</code>, <code>headerTooltipInfos</code> 등. Expander 의 속성에 없는 키는 적용되지 않음 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>expand</code> | 항목이 펼쳐질 때 (코드로 펼칠 때 포함) | <code>{ expanderIndex, expanderTarget }</code> |
| <code>collapse</code> | 항목이 닫힐 때 | <code>{ expanderIndex, expanderTarget }</code> |

`expanderTarget` 은 그 항목의 Expander 입니다. 두 이벤트는 Expander 가 아니라 Accordeon 이 발생시키므로 `e.dsModel` 은 Accordeon 입니다.

| 메서드 | 설명 |
| --- | --- |
| <code>addItem(item)</code> | 끝에 추가. <code>items</code> 배열에도 추가됨. 항목 ID(숫자)를 반환 |
| <code>addItems(list)</code> <Badge type="warning" text="2026" /> | 여러 개 추가. ID 배열을 반환 |
| <code>deleteItem(index)</code> | 삭제. <code>items</code> 에서도 제거됨 |
| <code>updateItem(index, { header, body, icon, customHeader, customHeaderPosition })</code> | 이 다섯 키만 변경 가능. 빈 문자열과 <code>null</code> 은 적용되지 않음 |
| <code>expandItem(index)</code> / <code>closeItem(index)</code> | 펼치기 / 닫기. <code>exclusive</code> 면 펼칠 때 나머지를 닫음 |
| <code>clear()</code> | 모두 삭제 |
| <code>getIndexFromId(id)</code> | <code>addItem</code> 이 반환한 ID 로 순번 찾기. 없으면 <code>-1</code> |
| <code>getIndexFrom({ id })</code> / <code>({ header })</code> / <code>({ body })</code> | ID, 제목, 내용 요소로 순번 찾기 |
| <code>getExpanderFromIndex(index)</code> | 그 순번의 Expander |
| <code>getExpanderCount()</code> <Badge type="warning" text="2026" /> | 항목 수 |
| <code>destroy()</code> | 컨트롤 정리. 2026 은 항목도 모두 삭제 |

- ID 는 사용 중이 아닌 가장 작은 숫자입니다. 항목을 삭제하면 그 ID 가 새 항목에 다시 쓰입니다.
- 2025 에서는 `deleteItem` 으로 항목을 삭제하면 그 뒤 항목들이 바로 앞 항목의 `weight` 를 쓰게 되어 높이 비율이 달라집니다. `items` 를 새로 넣을 때 이전 Expander 도 `destroy` 되지 않고 화면에서만 제거됩니다. 2026 에서 고쳐졌습니다.

## Tab

`DS/Controls/Tab`. 부모 `Abstract`. 탭 막대([TabBar](#tabbar))와 탭 내용 영역을 함께 만듭니다. 선택한 탭의 내용만 표시됩니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>array</code> | <code>undefined</code> | 선택된 탭 값의 배열 (<code>['props']</code>). 바꾸면 그 탭의 내용이 표시되고 <code>change</code> 가 발생 |
| <code>displayStyle</code> | <code>string</code> | <code>'normal'</code> | 탭 막대의 모양. 아래 단어가 들어 있는지로 판단하므로 <code>'strip vertical'</code> 처럼 함께 쓸 수 있음: <code>normal</code>, <code>strip</code>, <code>panel</code>, <code>vertical</code>, <code>strip-box</code>, <code>wide</code> |
| <code>multiSelFlag</code> | <code>boolean</code> | <code>false</code> | 여러 탭을 함께 선택. 선택한 탭의 내용이 모두 표시됨 |
| <code>multiSelLayout</code> | <code>string</code> | <code>'vertical'</code> | <code>multiSelFlag</code> 가 <code>true</code> 일 때 여러 내용을 배치하는 방향: <code>vertical</code>, <code>horizontal</code> |
| <code>reorderFlag</code> | <code>boolean</code> | <code>false</code> | 탭을 끌어 순서를 바꿀 수 있음. 내용의 순서도 함께 바뀜 |
| <code>showComboBoxFlag</code> | <code>boolean</code> | <code>false</code> | 탭이 탭 막대의 너비를 넘으면 탭 목록 콤보 박스 표시 |
| <code>autoCloseFlag</code> | <code>boolean</code> | <code>true</code> | 사용자가 탭을 닫으면 탭과 내용을 자동으로 삭제. <code>false</code> 면 <code>close</code> 이벤트만 발생 |
| <code>autoNewTabFlag</code> | <code>boolean</code> | <code>true</code> | 새 탭 버튼을 누르면 내용이 빈 <code>div</code> 인 탭을 자동으로 추가 |
| <code>newTabButtonFlag</code> | <code>boolean</code> | <code>false</code> | 새 탭(+) 버튼 표시. <code>displayStyle</code> 에 <code>strip</code> 이 있을 때만 적용됨 |
| <code>hideTabBarWhenOnlyOnePageFlag</code> | <code>boolean</code> | <code>false</code> | 보이는 탭이 1개 이하면 탭 막대 숨김. 탭을 추가하거나 삭제할 때 판단 |
| <code>position</code> | <code>string</code> | <code>'top'</code> | 탭 막대의 위치. [TabBar](#tabbar) 의 <code>position</code> 과 같음 |
| <code>allowUnsafeHTMLOnTabButton</code> | <code>boolean</code> | - | <code>true</code> 면 탭 라벨을 HTML 로 표시 |
| <code>tabBar</code> | <code>TabBar</code> | - | 사용할 TabBar. 비우면 새로 만듦. 만든 뒤 <code>tab.tabBar</code> 로 TabBar 의 속성을 바꿀 수 있음 |
| <code>tabBarDOMContainer</code> | <code>object</code> | - | TabBar 를 넣을 요소. 비우면 Tab 안에 <code>div.tabBarContainer</code> 를 만듦 |
| <code>tabPanelContainer</code> | <code>object</code> | - | 내용을 넣을 요소. 비우면 Tab 안에 <code>div.tabContainer</code> 를 만듦 |
| <code>tabButtonDirection</code> <Badge type="warning" text="2026" /> | <code>string</code> | <code>'horizontal'</code> | 탭 버튼 안에서 아이콘과 라벨을 배치하는 방향. <code>vertical</code> 은 <code>displayStyle</code> 에 <code>strip</code> 과 <code>vertical</code> 이 모두 있을 때만 적용됨 |
| <code>showButtonLabelFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | - | 탭 라벨 표시 여부. 비우면 <code>displayStyle</code> 이 <code>vertical</code> 일 때만 숨김 |
| <code>responsiveFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 너비가 모자랄 때 맞춰서 표시. <code>strip</code> 은 아이콘이 있는 탭의 라벨을 숨기고 (선택된 탭의 라벨은 맨 나중에 숨김) 그래도 모자라면 좌우 이동 버튼을 표시. 다른 모양은 라벨을 숨기지 않고 이동 버튼만 표시. <code>false</code> 면 라벨도 숨기지 않고 이동 버튼도 표시하지 않음 |
| <code>usePaddingFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 내용 영역에 안쪽 여백 적용 |

`closeButtonFlag`, `pinFlag`, `editableFlag`, `centeredFlag` 같은 TabBar 전용 속성은 Tab 에 없습니다. `tab.tabBar.closeButtonFlag = true` 처럼 TabBar 에 지정합니다.

`add(page)` 의 키입니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>label</code> | - | 탭 라벨 |
| <code>content</code> | - | 탭을 선택했을 때 표시할 DOM 요소 |
| <code>value</code> | 순번 | 탭을 구분하는 값. 문자열을 권장. 같은 문자열이 이미 있으면 추가되지 않음 |
| <code>isSelected</code> | <code>false</code> | <code>true</code> 면 추가하면서 이 탭을 선택 |
| <code>index</code> | 끝 | 넣을 위치 |
| <code>icon</code> | - | 아이콘. <code>{ iconName }</code> 만 주면 FontAwesome 아이콘으로 표시 |
| <code>allowClosableFlag</code> | <code>true</code> | 닫기 허용 (TabBar 의 <code>closeButtonFlag</code> 가 <code>true</code> 일 때) |
| <code>allowContextualMenuFlag</code> | - | <code>false</code> 면 닫기 버튼을 누를 때 탭이 바로 닫힘. 비우면 메뉴가 열림 (조건은 [TabBar](#tabbar) 의 표) |
| <code>showTitleFlag</code> | <code>true</code> | 라벨 표시 |
| <code>tooltipInfos</code> | - | 탭 툴팁 |
| <code>visibleFlag</code> | <code>true</code> | <code>false</code> 면 숨긴 탭으로 추가 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (클릭, 코드로 변경, 선택된 탭 삭제) | - |
| <code>onSelectTab</code> | TabBar 의 <code>change</code> 가 발생할 때마다 (탭 클릭, 코드로 변경, 탭 고정) | TabBar 의 <code>change</code> 이벤트 객체 |
| <code>activateTab</code> | 탭 버튼을 클릭할 때 (이미 선택된 탭 포함) | TabBar 의 <code>tabButtonClick</code> 이벤트 객체. 값은 <code>e.options.options.value</code> |
| <code>close</code> | 사용자가 탭을 닫을 때 | <code>{ index, value, tabBar }</code> |

| 메서드 | 설명 |
| --- | --- |
| <code>add(page)</code> | 탭 추가. <code>{ button, value }</code> 반환. 추가하지 못하면 <code>undefined</code> |
| <code>addTab(label, content, index, isSelected, value, icon, allowClosableFlag, showTitleFlag)</code> | <code>add</code> 와 같음. 값을 객체가 아니라 인자로 하나씩 전달 |
| <code>update(index, { content, label, icon, tooltipInfos, allowClosableFlag, showTitleFlag })</code> | 내용과 탭 버튼 변경 |
| <code>removeTab(content, keepHidden?)</code> | **내용 요소** 로 탭 삭제. 삭제한 내용 요소를 반환 |
| <code>removeTabContent(value, keepHidden?)</code> | 탭 값으로 삭제 |
| <code>clear()</code> | 모두 삭제 |
| <code>getPageCount()</code> / <code>getVisiblePageCount()</code> | 탭 수 / 보이는 탭 수 |
| <code>getPageContent(index)</code> / <code>getPageContentFromIndex(index)</code> | 순번에 해당하는 내용 요소 |
| <code>getPageContentFromValue(value)</code> | 값에 해당하는 내용 요소 |
| <code>setPageContentFromIndex(index, el)</code> / <code>setPageContentFromValue(value, el)</code> | 내용 요소 바꾸기 |
| <code>getPageIndexFromValue(value)</code> / <code>getPageValueFromIndex(index)</code> | 값 ↔ 순번 |
| <code>getIndexOf(content)</code> | 내용 요소의 순번. 없으면 <code>-1</code> |
| <code>getIndexesFromValues(values)</code> | 값 배열 → 순번 배열 |
| <code>containsContent(el)</code> | 내용 요소가 있는지 여부 |
| <code>getOptionFromButton(key, value)</code> / <code>setOptionFromButton(key, val, value)</code> | 탭 버튼(Button) 속성 읽기 / 쓰기 |
| <code>isPinned(value)</code> | 고정된 탭인지 여부 |
| <code>redrawTabBar()</code> | 탭이 탭 막대의 너비를 넘는지 다시 계산하고 이동 버튼을 갱신 |
| <code>destroy()</code> | 컨트롤 정리 (TabBar 포함) |

- 순번(index)은 지금 보이는 탭 순서입니다. 삭제, 순서 변경 때 다시 매깁니다. 값(value)은 바뀌지 않습니다.
- `removeTab` / `removeTabContent` 의 `keepHidden` 에 `true` 를 주면 탭 버튼을 삭제하지 않고 숨긴 채 `document.body` 로 옮깁니다.
- `displayStyle: 'vertical'` 일 때 2025 는 내용 영역의 너비를 px 값으로 지정하고, 2026 은 `width: auto` 로 두어 부모 크기에 따라 바뀝니다.

## TabBar

`DS/Controls/TabBar`. 부모 `Abstract`. 내용 영역 없이 탭 막대만 만듭니다. 탭 하나가 `Button` 하나이고, 이 버튼들을 `ButtonGroup` 으로 묶습니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>array</code> | <code>undefined</code> | 선택된 탭 값 배열 |
| <code>displayStyle</code> | <code>string</code> | <code>'normal'</code> | 탭 막대의 모양. 아래 단어가 들어 있는지로 판단: <code>normal</code>, <code>strip</code>, <code>panel</code>, <code>vertical</code>, <code>bullet</code>, <code>wide</code>, <code>dockingStyle</code>. OOTB 에서는 <code>strip</code> 을 많이 씀 |
| <code>centeredFlag</code> | <code>boolean</code> | <code>true</code> | <code>true</code> 면 탭을 가운데, <code>false</code> 면 왼쪽으로 정렬 |
| <code>pinFlag</code> | <code>boolean</code> | <code>true</code> | 탭을 더블 클릭해 고정. 고정된 탭의 내용은 다른 탭을 선택해도 계속 표시됨. <code>displayStyle</code> 에 <code>strip</code> 이 있으면 자동으로 <code>false</code> 가 됨 |
| <code>pinnedList</code> | <code>array</code> | - | 고정된 탭 값 목록 |
| <code>editableFlag</code> | <code>boolean</code> | <code>false</code> | 탭을 더블 클릭해 이름 변경. <code>pinFlag</code> 도 <code>true</code> 면 이름 변경이 우선함 |
| <code>closeButtonFlag</code> | <code>boolean</code> | <code>false</code> | 탭에 닫기 버튼 표시. 마우스 가운데 버튼으로 탭을 클릭해도 닫힘 |
| <code>closeAllButtonFlag</code> | <code>boolean</code> | <code>false</code> | 탭 메뉴에 "모두 닫기" 항목 표시 |
| <code>newTabButtonFlag</code> | <code>boolean</code> | <code>false</code> | 새 탭(+) 버튼 표시 |
| <code>autoNewTabFlag</code> | <code>boolean</code> | <code>true</code> | + 버튼을 누르면 "새 탭" 이 추가되고 바로 이름을 입력할 수 있음 |
| <code>autoCloseFlag</code> | <code>boolean</code> | <code>true</code> | 사용자가 탭을 닫으면 자동으로 삭제. <code>false</code> 면 <code>removeTab</code> 이벤트만 발생 |
| <code>multiSelFlag</code> | <code>boolean</code> | <code>false</code> | 여러 탭을 함께 선택 |
| <code>reorderFlag</code> | <code>boolean</code> | <code>false</code> | 탭을 끌어 순서를 바꿀 수 있음 |
| <code>showComboBoxFlag</code> | <code>boolean</code> | <code>false</code> | 탭이 탭 막대의 너비를 넘으면 탭 목록 콤보 박스 표시 |
| <code>minWidth</code> | <code>number</code> | <code>-1</code> | 지정해도 적용되지 않음 |
| <code>slideStep</code> | <code>number</code> | <code>200</code> | 탭이 너비를 넘을 때 표시되는 좌우 이동 버튼을 한 번 누르면 움직이는 거리 (px) |
| <code>position</code> | <code>string</code> | <code>'top'</code> | 탭 막대의 위치: <code>top</code>, <code>bottom</code>, <code>left</code>, <code>right</code>. <code>displayStyle</code> 이 정확히 <code>'dockingStyle'</code> 일 때만 적용됨 |
| <code>allowUnsafeHTMLOnTabButton</code> | <code>boolean</code> | - | <code>true</code> 면 탭 라벨을 HTML 로 표시 |
| <code>tabButtonDirection</code> <Badge type="warning" text="2026" /> | <code>string</code> | <code>'horizontal'</code> | [Tab](#tab) 과 같음 |
| <code>showButtonLabelFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | - | [Tab](#tab) 과 같음 |
| <code>responsiveFlag</code> <Badge type="warning" text="2026" /> | <code>boolean</code> | <code>true</code> | [Tab](#tab) 과 같음 |

`add(tab)` 의 키는 [Tab](#tab) 의 `add` 에서 `content` 를 뺀 것과 같습니다 (`label`, `value`, `index`, `isSelected`, `icon`, `allowClosableFlag`, `allowContextualMenuFlag`, `showTitleFlag`, `tooltipInfos`, `visibleFlag`).

닫기 버튼을 눌렀을 때의 동작은 탭마다 다음과 같이 정해집니다.

| 조건 | 닫기 버튼을 누르면 |
| --- | --- |
| <code>allowContextualMenuFlag: true</code> 인 탭, 이 값을 지정하지 않고 <code>closeButtonFlag</code> 만 켠 경우, <code>closeAllButtonFlag</code> 를 켠 경우 | 메뉴 표시 ("닫기", "모두 닫기", <code>editableFlag</code> 면 "이름 바꾸기") |
| <code>allowContextualMenuFlag: false</code> 인 탭에서 <code>closeButtonFlag</code> 를 켠 경우 | 탭이 바로 닫힘 |
| <code>allowClosableFlag: false</code> 인 탭 | 닫기 버튼이 표시되지 않음 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (코드로 바꿀 때 포함), 탭을 고정하거나 해제할 때 | - |
| <code>tabButtonClick</code> | 탭 버튼을 클릭할 때 (이미 선택된 탭 포함) | <code>{ value }</code> |
| <code>removeTab</code> | 사용자가 탭을 닫을 때 (삭제하기 전) | <code>{ index, value, tabBar }</code> |
| <code>preAddTab</code> | + 버튼으로 탭이 추가된 직후 | <code>{ index, value }</code> |
| <code>addTab</code> | + 버튼으로 추가한 탭이 선택되고 이름 입력이 시작된 뒤 | <code>{ index }</code> |
| <code>edit</code> | 이름 변경을 시작할 때 | <code>{ value }</code> |
| <code>endEdit</code> / <code>cancelEdit</code> | 이름 변경이 끝날 때 (Enter, 입력란 밖 클릭) / 취소할 때 (Esc). <code>endEdit</code> 는 한 번 끝낼 때 두 번 발생하고 취소한 뒤에도 발생하므로, <code>button.label</code> 과 <code>previousLabel</code> 이 다를 때만 처리 | <code>{ button, previousLabel }</code> |
| <code>pinStateChange</code> | 고정하거나 해제할 때 | <code>{ value, pinnedFlag }</code> |
| <code>beginReorder</code> / <code>endReorder</code> | 탭을 끌기 시작할 때 / 놓을 때 | <code>{ value }</code> / - |

| 메서드 | 설명 |
| --- | --- |
| <code>add(tab)</code> | 탭 추가. 탭 버튼(Button)을 반환. 같은 문자열 값이 이미 있으면 콘솔에 오류가 표시되고 <code>undefined</code> 를 반환 |
| <code>addTab(label, index, isSelected, value, icon, allowClosableFlag, showTitleFlag)</code> | <code>add</code> 와 같음. 값을 인자로 하나씩 전달 (Tab 의 <code>addTab</code> 과 순서가 다름) |
| <code>removeTab(value, keepHidden?)</code> | 값으로 삭제. 선택된 탭을 삭제하면 직전에 선택했던 탭이 선택됨 |
| <code>updateTab(value, { label, icon, tooltipInfos, allowClosableFlag, allowContextualMenuFlag, showTitleFlag })</code> | 탭 버튼 변경 |
| <code>getButtonFromValue(value)</code> | 값에 해당하는 탭 버튼(Button). 값의 배열을 주면 Button 배열 |
| <code>getValueByIndex(index)</code> / <code>getIndexesByValues(values)</code> | 순번 ↔ 값 |
| <code>getTabCount()</code> / <code>getVisibleTabCount()</code> | 탭 수 / 보이는 탭 수 |
| <code>pinTab(value)</code> | 고정 / 해제 전환. <code>pinFlag</code> 가 <code>true</code> 일 때만 적용됨 |
| <code>setAllowClosableFlagOnValue(value, flag)</code> | 이 탭의 닫기 허용 여부 변경 |
| <code>getOptionFromButton(key, value)</code> / <code>setOptionFromButton(key, val, value)</code> | 탭 버튼 속성 읽기 / 쓰기 |
| <code>redrawTabBar()</code> | 탭이 너비를 넘는지 다시 계산하고 이동 버튼을 갱신 |
| <code>getWidthOfAllVisibleButtons()</code> / <code>getMinWidthWithoutScroll()</code> / <code>getWidthWithoutScroll()</code> / <code>getWidthOfButton(btn)</code> | 탭 너비 계산 (px) |
| <code>onSelectTab(fn)</code>, <code>onPinTab(fn)</code>, <code>onUnpinTab(fn)</code>, <code>onEditTab(fn)</code>, <code>onEndEditTab(fn)</code>, <code>onRemoveTabEvent(fn)</code>, <code>onPreNewTab(fn)</code>, <code>onNewTab(fn)</code>, <code>onBeginTabDrag(fn)</code>, <code>onEndTabDrag(fn)</code>, <code>onContextualMenuEvent(fn)</code> | Tab 이 내부에서 쓰는 이벤트 등록 함수. 화면 코드에서는 위 표의 이벤트를 <code>addEventListener</code> 로 받음 |
| <code>changeLabel(index, label)</code> | 폐기 예정. 호출하면 콘솔에 경고가 표시됨. 대신 <code>updateTab</code> 을 사용 |
| <code>destroy()</code> | 정리 |

- 탭 버튼을 묶은 ButtonGroup 은 `bar.buttonGroup` 으로 읽습니다.
- `reindexFlag` 는 TabBar 에 없는 키라 지정해도 적용되지 않습니다. OOTB 앱 코드에 있어도 따라 쓰지 않습니다.

## Toolbar

`DS/Controls/Toolbar`. 부모 `Abstract`. 왼쪽(`near`), 가운데(`center`), 오른쪽(`far`) 세 영역에 요소를 추가하는 툴바입니다. 너비를 넘는 요소는 드롭다운 버튼 안으로 옮길 수 있습니다. Tweakers 의 [GeneratedToolbar](/tweakers/generated-toolbar) 와는 다른 모듈입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>overflowManagement</code> | <code>string</code> | <code>'scroll'</code> | 요소가 툴바 크기를 넘을 때의 처리. <code>scroll</code> 은 스크롤, <code>dropdown</code> 은 드롭다운 버튼 안으로 옮김, <code>custom</code> 은 <code>dropdown</code> 과 같고 옮기는 방법을 <code>enablePopupBehavior</code> 로 정함 |
| <code>direction</code> | <code>string</code> | <code>'horizontal'</code> | <code>horizontal</code>, <code>vertical</code> |
| <code>verticalAlign</code> | <code>string</code> | <code>'center'</code> | 요소 세로 정렬: <code>near</code>, <code>center</code>, <code>far</code> |
| <code>adaptSizeToParent</code> | <code>boolean</code> | <code>false</code> | 부모 크기에 맞춤 |
| <code>popupClass</code> <Badge type="warning" text="2026" /> | <code>string</code> | - | 드롭다운 팝업에 추가할 클래스. 생성 옵션으로만 지정할 수 있음 |

`add(type, item)` 의 `item` 키입니다.

| 키 | 설명 |
| --- | --- |
| <code>element</code> | 추가할 DOM 요소. 컨트롤은 <code>getContent()</code> 로 얻은 요소를 전달. 구분선을 추가할 때는 이 요소의 앞에 추가됨 |
| <code>position</code> | <code>near</code>, <code>center</code>, <code>far</code>. 요소를 추가할 때 이 값이 없으면 추가되지 않음 |
| <code>index</code> | 영역 안의 순번 |
| <code>priority</code> | 너비가 모자랄 때 이 값이 낮은 요소부터 드롭다운으로 옮김. 기본 <code>0</code> |
| <code>category</code>, <code>data</code>, <code>id</code> | 항목과 함께 저장할 값. <code>id</code> 를 비우면 <code>'ID_숫자'</code> |
| <code>visibleFlag</code> | <code>false</code> 면 숨김 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>dropDownButtonClick</code> | 드롭다운 버튼을 클릭할 때 | - |
| <code>toolbarResized</code> | 툴바 크기에 맞춰 요소를 다시 배치한 뒤 (<code>overflowManagement</code> 가 <code>scroll</code> 이 아닐 때) | - |
| <code>itemRemoved</code> | 항목을 삭제할 때 | <code>{ item }</code> |

| 메서드 | 설명 |
| --- | --- |
| <code>add('element', item)</code> / <code>add('separator', item)</code> | 요소 / 구분선 추가 |
| <code>removeItem('element', { element })</code> / <code>removeItem('element', { position, index })</code> | 요소 삭제 |
| <code>removeItem('separator', { position, index })</code> | 구분선 삭제 |
| <code>clearPosition(position)</code> / <code>clear()</code> | 영역 하나 / 전체 비우기 |
| <code>getItemFromElement(el)</code> / <code>getItemFromIndex(i)</code> / <code>getNumberOfItems()</code> | 항목 찾기 (항목은 <code>{ type, element, position, container, priority, ... }</code>) |
| <code>getPositionFromElement(el)</code> | <code>{ position, index, container: 'toolbar' 또는 'popup' }</code> |
| <code>getPopupContent()</code> / <code>showPopup()</code> | 드롭다운 내용 요소 / 열기 |
| <code>enablePopupBehavior({ showEverything, moveFromToolbarToPopup, moveFromPopupToToolbar, onPopupCreationFunction, popupBeforeDisplayCallback, popupPostOverlapCallback })</code> | <code>overflowManagement: 'custom'</code> 일 때 요소를 옮기는 함수 지정 |
| <code>modelModified()</code> | 요소 크기가 바뀐 뒤 다시 계산 |
| <code>getPreferredSize()</code> | 모두 펼쳤을 때 크기 |
| <code>destroy()</code> | 항목을 모두 삭제하고 정리 |

## Breadcrumb

`DS/Controls/Breadcrumb`. 부모 `Abstract`. 현재 위치까지의 이동 경로를 보여 주는 컨트롤입니다. 너비를 넘은 항목과 우클릭 메뉴는 `DS/Menu` 로 표시합니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>array</code> | <code>[]</code> | 항목 배열. 항목은 문자열 또는 <code>{ label, icon, value }</code>. 항목의 <code>value</code> 를 비우면 <code>label</code> 이 값이 됨 |
| <code>selectedValues</code> | <code>array</code> | <code>[]</code> | 선택된 항목 |
| <code>mode</code> | <code>enum</code> | <code>0</code> | <code>Breadcrumb.MODE</code>: <code>NAVIGATION</code>(0), <code>MULTIPLE_SELECTION</code>(1), <code>EXCLUSIVE_SELECTION</code>(2) |
| <code>displayStyle</code> | <code>enum</code> | <code>0</code> | <code>Breadcrumb.DISPLAY_STYLE</code>: <code>LITE</code>(0, <code>&#92;</code> 로 구분하고 너비를 넘은 항목은 메뉴 아이콘 안에 표시), <code>IMMERSIVE</code>(1, 항목 영역 전체를 누를 수 있음) |
| <code>displayIcons</code> / <code>displayLabels</code> | <code>enum</code> | <code>1</code> | <code>Breadcrumb.DISPLAY_ELEMENT</code>: 아이콘 / 라벨을 표시할 항목. <code>NONE</code>(0, 없음), <code>ALL</code>(1, 모두), <code>SELECTED</code>(2, 선택된 항목), <code>HOVERED</code>(3, 마우스를 올린 항목), <code>HOVERED_OR_SELECTED</code>(4, 둘 다) |
| <code>expandableSeparatorFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 구분자가 누를 수 있는 화살표로 표시됨 |
| <code>onSeparatorClickEvent</code> | <code>function</code> | <code>null</code> | 구분자를 누를 때 호출되는 함수 <code>fn({ index })</code>. 지정하면 <code>separatorClick</code> 이벤트는 발생하지 않음 |
| <code>onContextualEvent</code> | <code>function</code> | <code>null</code> | 항목을 우클릭할 때 호출되는 함수 <code>fn({ infos, data, indexFound })</code>. 표시할 메뉴 항목의 배열을 반환 |
| <code>customContextMenuFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 <code>onContextualEvent</code> 가 반환한 값으로 메뉴를 열지 않음 (함수 안에서 메뉴를 직접 열 때 사용) |

모드별 클릭 동작입니다.

| mode | 항목 클릭 |
| --- | --- |
| <code>NAVIGATION</code> | 뒤의 항목이 모두 삭제되고 누른 항목이 선택됨 (<code>change</code>, <code>selectionChange</code> 발생) |
| <code>EXCLUSIVE_SELECTION</code> | 그 항목 하나 선택 |
| <code>MULTIPLE_SELECTION</code> | 선택 / 해제 전환 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 의 내용이 바뀔 때 (<code>push</code>, <code>pop</code>, 앞 항목 클릭, 새 배열 지정) | - |
| <code>selectionChange</code> | <code>selectedValues</code> 가 바뀔 때 | - |
| <code>separatorClick</code> | 구분자를 누를 때 (<code>expandableSeparatorFlag</code> 가 <code>true</code> 일 때) | <code>{ index }</code> |
| <code>preSelection</code> | 마우스를 올린 항목이 바뀔 때 | <code>{ oldItem, newItem }</code> (항목의 순번, 없으면 <code>-1</code>) |

| 메서드 | 설명 |
| --- | --- |
| <code>push(item)</code> | 끝에 추가. <code>change</code> 발생 |
| <code>pop()</code> | 마지막 항목 삭제. 삭제한 항목을 반환 |
| <code>destroy()</code> | 정리 |

## GroupBox

`DS/Controls/GroupBox`. 부모 `Abstract`. 제목이 있는 테두리 상자입니다 (`fieldset` + `legend`).

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>label</code> | <code>string</code> | <code>''</code> | 제목 (<code>legend</code>) |
| <code>icon</code> | <code>object</code> | <code>''</code> (2026: <code>undefined</code>) | 제목 앞 아이콘. 형식은 [아이콘](/controls/webux-controls#아이콘) |
| <code>iconDimension</code> | <code>string</code> | <code>'16px'</code> (2026: <code>16</code>) | 아이콘 크기. px 단위의 숫자로 지정 |
| <code>content</code> | <code>object</code> | <code>null</code> | 상자 안에 표시할 DOM 요소. 바꾸면 이전 요소는 제거됨 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>icon</code> 이 바뀔 때 (다른 속성을 바꿀 때는 발생하지 않음) | - |

| 메서드 | 설명 |
| --- | --- |
| <code>appendChild(el)</code> | 상자 안에 요소 추가. 반환되는 <code>div</code> 는 화면에 없는 요소이므로 사용하지 않음 |

- 2025 에서는 생성 옵션으로 준 `iconDimension` 이 적용되지 않습니다. 만든 뒤 `box.iconDimension = 20` 으로 지정합니다. 2026 에서 고쳐졌습니다.

## Flyout

`DS/Controls/Flyout`. 부모 `Abstract`. 아이콘 버튼 옆에 펼침 화살표가 있는 컨트롤입니다. 화살표를 누르면 내용이 `Popup` 이나 메뉴로 열립니다. OOTB 앱에서 직접 쓰지는 않고, Tweakers 가 내부에서 씁니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>label</code> | <code>string</code> | <code>''</code> | 버튼 라벨 |
| <code>icon</code> | <code>string</code> | <code>null</code> | 버튼 아이콘 |
| <code>showLabelFlag</code> | <code>boolean</code> | <code>false</code> | 라벨 표시 |
| <code>displayMode</code> | <code>Flyout.DISPLAY_MODE</code> | <code>EXPANDER</code>(0) | <code>EXPANDER</code>: 버튼을 누르면 <code>onClick</code> 이 호출되고, 옆의 화살표를 누르면 내용이 열림. <code>BUTTON</code>(1): 버튼을 누르면 내용이 열리고 닫힘 (<code>onClick</code> 은 호출되지 않음) |
| <code>onClick</code> | <code>function</code> | <code>null</code> | <code>EXPANDER</code> 에서 버튼을 누를 때 호출되는 함수 |
| <code>type</code> | <code>Flyout.TYPE</code> | <code>STANDARD</code>(0) | <code>CHECK</code>(1) 면 버튼을 누를 때마다 눌린 상태와 풀린 상태가 바뀜 (<code>EXPANDER</code> 에서만 적용) |
| <code>checkFlag</code> | <code>boolean</code> | <code>false</code> | 버튼을 눌린 상태로 표시 (<code>CHECK</code>). 사용자가 버튼을 눌러도 이 값은 바뀌지 않음 |
| <code>mainElementDisabledFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 버튼만 비활성화되고 화살표는 누를 수 있음 (<code>EXPANDER</code>) |
| <code>extendedView</code> | <code>object</code> | <code>null</code> | 펼칠 내용. DOM 요소면 <code>Popup</code> 으로, <code>{ menuModel: [...] }</code> 이면 메뉴로 열림 |
| <code>getExtendedView</code> | <code>function</code> | <code>extendedView</code> 반환 | 열 때마다 호출되어 펼칠 내용을 반환하는 함수 |
| <code>allowUnsafeHTMLLabel</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 라벨을 HTML 로 표시 |
| <code>labelPosition</code> <Badge type="warning" text="2026" /> | <code>string</code> | <code>'right'</code> | 아이콘 기준 라벨 위치 |

| 메서드 | 설명 |
| --- | --- |
| <code>showExtendedView()</code> / <code>hideExtendedView()</code> | 펼친 내용 열기 / 닫기 |
| <code>isExtendedViewVisible()</code> | 열려 있는지 여부 |
| <code>destroy()</code> | 닫고 정리 |

- 상수: `Flyout.DISPLAY_MODE = { EXPANDER: 0, BUTTON: 1 }`, `Flyout.TYPE = { STANDARD: 0, CHECK: 1 }`.
- Flyout 은 이벤트를 발생시키지 않습니다. 내부 버튼의 `buttonclick` 도 밖으로 전달되지 않으므로 클릭은 `onClick` 으로 처리합니다.
- `menuModel` 항목 형식은 [메뉴 항목](/datagridview/context-menu#메뉴-항목) 과 같습니다. Flyout 의 `disabled` 가 `true` 면 메뉴 항목도 모두 비활성으로 표시됩니다.

## BadgesContainer

`DS/Controls/BadgesContainer`. 부모 `Abstract`. 배지([Label](/controls/webux-controls#label))를 한 줄로 나열하는 컨트롤입니다. 너비가 모자라면 뒤쪽 배지부터 라벨을 줄이고, 그래도 모자라면 뒤쪽 배지를 숨겨 `...` 버튼의 메뉴에 표시합니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>value</code> | <code>BadgeDefinition[]</code> | <code>[]</code> | 배지 배열 |

배지(`BadgeDefinition`) 키입니다.

| 키 | 설명 |
| --- | --- |
| <code>text</code> | 배지 텍스트. <code>null</code> 이면 아이콘만 |
| <code>icon</code> | 배지 아이콘 |
| <code>emphasize</code> | 강조 색 (Label 과 같음) |
| <code>tooltip</code> | 툴팁 객체 |
| <code>callback</code> | 배지를 누를 때 호출되는 함수 <code>fn({ index, icon, text })</code>. 지정하면 누를 수 있는 모양으로 표시됨 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | 배지를 추가, 삭제, 갱신하거나 <code>value</code> 를 바꿀 때 | - |
| <code>badgeClick</code> | 배지를 누를 때 (마우스 버튼을 떼기 전, 누르는 순간) | <code>{ index, icon, text }</code> |
| <code>onReady</code> | 화면에 처음 표시된 뒤 | - |

| 메서드 | 설명 |
| --- | --- |
| <code>addBadge(def, index?)</code> | 추가. <code>index</code> 가 범위를 벗어나면 추가되지 않음 |
| <code>removeBadge(def)</code> | 삭제. <code>value</code> 안의 **같은 객체** 를 전달 |
| <code>refreshBadge(def)</code> | 객체를 고친 뒤 화면 갱신. 같은 객체를 전달 |
| <code>clickOnBadge(event, def)</code> | 배지를 누른 것과 같은 동작 실행 (<code>clickOnBadge(undefined, def)</code>) |

## Scroller

`DS/Controls/Scroller`. 부모 `UWA/Controls/Abstract`. 대상 요소를 `div.wux-scroller`(`position: absolute`, 상하좌우 0)로 감싸고, 스크롤이 시작될 때, 진행 중일 때, 끝날 때를 알려 줍니다. Layouts(GridEngine), CollectionView 가 내부에서 씁니다.

```js
const scroller = new Scroller(targetEl, { scrollEndTimeout: 300 }).inject(parentEl);
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>scrollDebounceTimeout</code> | <code>0</code> | <code>0</code> 보다 크면 스크롤이 이 시간(ms) 동안 멈춘 뒤에 한 번만 처리 |
| <code>scrollEndTimeout</code> | <code>201</code> | 마지막 스크롤 뒤 이 시간(ms)이 지나면 스크롤이 끝난 것으로 판정 |
| <code>useRequestAnimationFrame</code> | <code>false</code> | <code>true</code> 면 스크롤 중 알림을 화면을 그리는 주기(프레임)에 맞춤 |
| <code>eventPeriod</code> | <code>0</code> | 지정해도 적용되지 않음 |

| 메서드 | 설명 |
| --- | --- |
| <code>onScrollBegin(fn)</code> / <code>onScroll(fn)</code> / <code>onScrollEnd(fn)</code> / <code>onInit(fn)</code> | 스크롤이 시작될 때 / 진행 중일 때 / 끝날 때 / 처음 준비될 때 호출할 함수 등록. 구독 토큰(구독을 해제할 때 쓰는 값)을 반환. <code>fn</code> 안의 <code>this</code> 는 Scroller |
| <code>unsubscribe(token)</code> | 구독 해제 |
| <code>getPosition(fromDom?)</code> | 마지막으로 기록된 위치 <code>{ x, y }</code>. <code>true</code> 를 주면 화면의 실제 스크롤 위치 |
| <code>setPosition({ x, y }, mode?)</code> | <code>mode</code> 를 주지 않으면 위치만 기록되고 화면은 스크롤되지 않음. 임의의 값을 주면 화면이 스크롤되고, <code>'immediate'</code> 를 주면 스크롤과 함께 위치도 바로 기록됨 |
| <code>resetPosition()</code> | 맨 위, 맨 왼쪽으로 |
| <code>getDeltaScrollPosition()</code> / <code>getDeltaScrollPositionFromBeginning()</code> | 직전 위치에서 / 스크롤을 시작한 위치에서 움직인 거리 |
| <code>isInScrollTransaction()</code> | 스크롤 중인지 여부. 끝난 것으로 판정되기 전까지 <code>true</code> |
| <code>areScrollbarsDisplayed(dir?)</code> | 스크롤 막대가 표시되는지 여부. <code>'vertical'</code> 이나 <code>'horizontal'</code> 을 주면 그 방향만, 주지 않으면 <code>{ vertical, horizontal }</code> 을 반환 |
| <code>showScrollingFeedbacks()</code> / <code>hideScrollingFeedbacks()</code> | 스크롤 위치를 보여 주는 얇은 막대 표시 / 숨김 |

## Stack

`DS/Controls/Stack`. 부모 `UWA/Controls/Abstract`. `ul` 안에 `li` 항목을 가로 또는 세로로 배치합니다. OOTB 앱에서는 쓰지 않습니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>orientation</code> | <code>'horizontal'</code> | <code>horizontal</code> (항목이 <code>inline-block</code>), <code>vertical</code> (<code>block</code>) |
| <code>class</code> | <code>''</code> | <code>ul</code> 에 추가할 클래스 |
| <code>styles</code> | <code>{ margin: 0, padding: 0 }</code> | <code>ul</code> 스타일 |

| 메서드 | 설명 |
| --- | --- |
| <code>append(content, { weight, styles, class, events })</code> | 항목 추가. <code>content</code> 는 <code>li</code> 안에 HTML 로 표시됨. 항목 객체 <code>{ container, options }</code> 를 반환 |
| <code>remove(cell)</code> | <code>append</code> 가 반환한 객체로 항목 삭제 |
| <code>getElements()</code> / <code>getElementsContainers()</code> | 항목 객체 배열 / <code>li</code> 배열 |
| <code>toggleOrientation()</code> | 호출해도 방향이 바뀌지 않음 |

- `weight` 는 `inject` 할 때 한 번 계산합니다. 가로면 `left`, `width` 를 %로, 세로면 `height` 를 %로 지정합니다. 그 뒤에 항목을 추가하거나 삭제해도 다시 계산하지 않습니다.

## LayerSet

`DS/Controls/LayerSet`. 부모 `UWA/Controls/Abstract`. 같은 영역에 여러 층을 겹쳐 놓는 컨테이너입니다. `ApplicationFrame` 등 플랫폼 화면이 내부에서 씁니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>styles</code> | <code>{}</code> | 바깥 <code>div.LayerSet</code> 스타일 |

| 메서드 | 설명 |
| --- | --- |
| <code>addLayer(el, styles?)</code> | 층 추가. <code>styles</code> 기본 <code>{ left: 0, right: 0, top: 0, bottom: 0 }</code>. 만든 층 <code>div</code> 를 반환. <code>el</code> 은 <code>inject</code> 메서드가 있는 UWA 요소나 컨트롤이어야 하며, 일반 DOM 요소를 주면 <code>TypeError</code> 발생 |

## Deck

`DS/Controls/Deck`. 부모 `UWA/Controls/Abstract`. 요소 여러 개에 CSS 스타일과 변형(transform)을 단계별로 적용하는 애니메이션 유틸리티입니다. OOTB 앱에서는 쓰지 않습니다.

| 옵션 | 설명 |
| --- | --- |
| <code>selector</code> | 대상 CSS 선택자 문자열 |
| <code>distributions</code> | 단계 배열. 단계는 <code>{ CSS속성: 값 또는 fn(index, el, items) }</code>. <code>translate3d</code>, <code>scale3d</code> 는 <code>{ x, y, z }</code>, <code>rotate3d</code> 는 <code>{ x, y, z, a }</code> 를 반환함 |
| <code>duration</code> | 단계 시간(ms) |
| <code>ease</code> | 전환 효과 (<code>ease-out</code> 등 CSS 전환 함수 이름) |
| <code>container</code> | 지정해도 적용되지 않음 |
| <code>onComplete</code> | 지정해도 호출되지 않음 |

| 메서드 | 설명 |
| --- | --- |
| <code>play(step?)</code> | 지정한 단계 실행. 만들면 첫 단계부터 자동으로 시작하고, 한 단계가 끝나면 다음 단계로 이어짐 |
| <code>nextEffect()</code> | 다음 단계 |
| <code>initial()</code> | 적용한 변형 제거 |

- 전환과 변형은 `webkitTransition` / `webkitTransform` 스타일로만 적용됩니다.
- `selector` 에 문자열이 아닌 값을 주면 생성할 때 `TypeError` 가 발생합니다.

## Stepper

<Badge type="warning" text="2026" /> `DS/Controls/Stepper`. 부모 `Abstract`. 작성, 검토, 승인 같은 단계를 순서대로 보여 주는 컨트롤입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>steps</code> | <code>Step[]</code> | <code>[]</code> | 단계 배열. 지정한 뒤 <code>stepper.steps[i].status = 'done'</code> 처럼 단계 하나를 직접 고쳐도 화면에 바로 반영됨 |
| <code>activeStep</code> | <code>number</code> | <code>0</code> | 현재 단계 (0 부터). 단계 수를 넘는 값도 그대로 저장됨 |
| <code>clickableFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 단계를 눌러 이동할 수 있음 |
| <code>orientation</code> | <code>string</code> | <code>'horizontal'</code> | <code>horizontal</code>, <code>vertical</code> |
| <code>detailsFlag</code> | <code>boolean</code> | <code>true</code> | 제목, 설명 표시 |
| <code>disableStepsAfterActive</code> | <code>boolean</code> | <code>true</code> | 현재 단계 뒤에 있고 <code>status</code> 가 <code>default</code> 인 단계를 비활성화. <code>activeStep</code> 이 바뀔 때 다시 정해짐 |

단계(`Step`) 키입니다.

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>title</code> | <code>''</code> | 제목 |
| <code>description</code> | <code>''</code> | 설명 |
| <code>status</code> | <code>'default'</code> | <code>default</code>, <code>done</code>, <code>error</code> |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>activeStepChange</code> | 사용자가 단계를 눌러 <code>activeStep</code> 이 바뀔 때 (코드로 바꿀 때는 발생하지 않음) | - |
| <code>stepStatusChange</code> | <code>steps[i]</code> 의 값이 바뀔 때. <code>title</code> 처럼 다른 키를 바꿀 때도 발생하며, 이때 두 값에는 그 키의 이전 값과 새 값이 전달됨 | <code>{ stepIndex, statusOldValue, statusNewValue }</code> |
| <code>onReady</code> | 크기에 맞춰 표시한 뒤 (크기가 바뀔 때마다 발생) | - |

- 너비가 모자라면 모든 단계가 번호만 남은 모양으로 바뀌고 제목은 툴팁으로 표시됩니다.
- 화면의 단계 번호는 1 부터 시작하지만 `activeStep` 은 0 부터 셉니다.

## DropdownButton

<Badge type="warning" text="2026" /> `DS/Controls/DropdownButton`. 부모 `Abstract`. 주 버튼과, 메뉴를 여는 펼침 버튼이 나란히 있는 컨트롤입니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>emphasize</code> | <code>string</code> | <code>'secondary'</code> | 두 버튼의 색 ([Button](/controls/api/webux-controls#button) 과 같은 값) |
| <code>mainAction</code> | <code>object</code> | - | 주 버튼 <code>{ label, icon, onClick, disabled }</code> |
| <code>secondaryActions</code> | <code>array</code> / <code>function</code> | - | 메뉴 항목 <code>[{ label, icon, onClick, disabled }]</code>. 함수를 주면 메뉴를 열 때마다 호출하며, 이 함수가 메뉴 항목의 배열을 반환해야 함 |

- 전용 이벤트는 없습니다. 클릭은 `mainAction.onClick` 과 메뉴 항목의 `onClick` 으로 처리합니다.
- `disabled` 는 두 버튼 모두, `mainAction.disabled` 는 주 버튼만 비활성으로 만듭니다.

## ModeChooser

<Badge type="warning" text="2026" /> `DS/Controls/ModeChooser`. 부모 `Abstract`. 목록 / 타일처럼 보기 모드 하나를 고르는 컨트롤입니다. 버튼, 아이콘, 콤보 박스 중 한 가지 모양으로 표시됩니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>modesList</code> | <code>array</code> | <code>[]</code> | 모드 <code>{ label, icon, value, tooltip? }</code>. <code>label</code>, <code>icon</code>, <code>value</code> 중 하나라도 없는 모드와 <code>value</code> 가 겹치는 모드는 제외됨. 남은 모드가 2개 미만이면 빈 목록이 됨. <code>type</code> 이 <code>buttons</code> 나 <code>icons</code> 일 때 생성 옵션의 모드에 <code>icon</code> 이 없으면 <code>TypeError</code> 가 발생하므로, 아이콘이 없으면 <code>icon: ''</code> 로 지정 |
| <code>value</code> | <code>string</code> | - | 선택된 모드의 값. 목록에 없는 값을 넣으면 이전 값이 유지되고, 이전 값이 없으면 첫 번째 모드가 선택됨 |
| <code>type</code> | <code>string</code> | <code>'comboBox'</code> | 원하는 모양: <code>buttons</code> (아이콘 + 라벨), <code>icons</code> (아이콘만), <code>comboBox</code>. 다른 값은 적용되지 않음 |
| <code>computedType</code> | <code>string</code> | <code>'comboBox'</code> | 실제로 표시된 모양 (읽기 전용). 너비가 모자라면 <code>buttons</code> → <code>icons</code> → <code>comboBox</code> 순으로 바뀜 |
| <code>showLockButtonFlag</code> | <code>boolean</code> | <code>false</code> | 자물쇠 버튼 표시 |
| <code>lockButtonCheckFlag</code> | <code>boolean</code> | <code>false</code> | 자물쇠의 잠김 상태. 잠가도 모드는 선택할 수 있으므로, 잠겼을 때의 처리는 <code>lockChange</code> 에서 직접 구현 |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>change</code> | <code>value</code> 가 바뀔 때 (코드로 바꿀 때 포함) | - |
| <code>lockChange</code> | <code>lockButtonCheckFlag</code> 가 바뀔 때 | - |

- `icon` 에 문자열을 주면 3DS 글꼴의 아이콘으로 표시됩니다. 문자열을 FontAwesome 아이콘으로 표시하는 Button 과 다릅니다.
