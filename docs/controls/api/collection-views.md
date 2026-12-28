---
title: 목록, 트리, 타일 뷰 API
---

# 목록, 트리, 타일 뷰 API <Badge type="info" text="원본 분석" />

카드 컨트롤(`Responsive*View`), 트리(`TreeBase`, `TreeNodeBase`, `Tree`, `TreeNode`), `Tile`, 예전 카드(`ThumbnailView`, `TileView`)의 옵션, 속성, 메서드, 이벤트입니다. 사용법은 [목록, 트리, 타일 뷰](/controls/collection-views) 에 있습니다.

```js
const tile = new ResponsiveTileView({ title: 'PRT-0001', statusbarIcons: ['trash'] }).inject(el);
tile.subtitle = '브라켓';
tile.addEventListener('StatusbarIconPointerDown', function (e) { console.log(e.options.iconIndex); });

const tree = new TreeBase({ roots: [{ label: 'A', children: [{ label: 'B' }] }] }).inject(el2);
tree.onNodeClick(function (node) { console.log(node.getLabel()); });
```

- `Responsive*View` 는 WebUX 컨트롤입니다. 표의 키는 생성자 옵션이자 속성이고 [Abstract](/controls/api/webux-controls#abstract) 의 속성, 메서드를 모두 가집니다.
- 나머지(트리, Tile, ThumbnailView, TileView)는 UWA 방식입니다. 옵션은 생성자에서만 받아, 안에 든 객체의 키까지 기본값(`defaultOptions`)과 합친 뒤 `this.options` 에 저장합니다. 만든 뒤에는 메서드로 바꿉니다. 모두 `inject(el)`, `getContent()`, `destroy()` 가 있습니다.
- 2026 에서 새로 생긴 키는 없습니다.

## ResponsiveViewAdaptor

`DS/Controls/ResponsiveViewAdaptor` (부모 `DS/Controls/Abstract`). 아래 세 카드의 공통 부모이며 직접 만들지 않고 상속해서 씁니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>picture</code> | <code>string</code> | <code>''</code> | 그림 URL (CSS 배경으로 표시). <code>allowUnsafeHTMLContent</code> 가 <code>true</code> 면 HTML 요소나 컨트롤도 가능. 비우면 <code>PLACE YOUR PNG PICTURE HERE</code> 표시 |
| <code>icon</code> | <code>string</code> | <code>''</code> | 제목 앞 아이콘. 문자열은 3DS 아이콘 이름 또는 이미지 경로. 다른 글꼴의 아이콘은 객체 <code>{ iconName, fontIconFamily }</code> 로 전달 |
| <code>title</code> | <code>string</code> | <code>''</code> | 제목. <code>customTooltip</code> 이 없으면 툴팁에도 표시 |
| <code>multipleTitleLineNumber</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 긴 제목을 두 줄로 표시. 부제와 속성 목록이 함께 표시되면 <code>false</code> 로 바뀜 |
| <code>subtitle</code> | <code>string</code> | <code>''</code> | 부제 |
| <code>description</code> | <code>string</code> | <code>''</code> | 설명. 가로형 카드는 두 줄(부제가 없으면 세 줄), 세로형 카드는 13줄까지 표시하고 넘치면 말줄임 |
| <code>propertiesList</code> | <code>array</code> | <code>[]</code> | 문자열 배열. 설명이 비어 있을 때만 표시. 가로형 카드는 두 줄로 나열하고 너비에 들어가지 않는 항목은 표시하지 않음. 세로형 카드는 한 줄에 하나씩 표시 |
| <code>displayPropertiesTooltip</code> | <code>boolean</code> | <code>true</code> | 속성 목록 항목마다 툴팁 |
| <code>contextualMenu</code> | <code>array</code> | <code>[]</code> | 메뉴 항목 라벨 배열. 비어 있지 않으면 메뉴 버튼 표시 |
| <code>onContextMenuBuildCallback</code> | <code>function</code> | - | 메뉴를 열 때 호출되어 표시할 메뉴를 정하는 함수. <code>function (labels) → 메뉴 항목 배열</code>, <code>labels</code> 는 <code>contextualMenu</code> 의 라벨 배열. 없으면 항목을 눌러도 콘솔에 오류만 표시됨 |
| <code>emptyStatusbarVisibleFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 상태 아이콘이 없어도 빈 상태 막대 표시 |
| <code>statusbarIcons</code> | <code>array</code> | <code>[]</code> | 상태 아이콘 (최대 8개). 아이콘 이름 문자열 또는 <code>{ icon, label, emphasize, tooltip, callback }</code> |
| <code>statusbarLabelsWidthRatios</code> | <code>array</code> | <code>[]</code> | 적용되지 않음 (2025, 2026) |
| <code>statusbarIconsTooltips</code> | <code>array</code> | <code>[]</code> | 상태 아이콘의 툴팁 배열 (<code>statusbarIcons</code> 와 같은 순서). 문자열은 <code>shortHelp</code> 로 적용 |
| <code>onStatusbarIconPointerDown</code> | <code>function</code> | - | 상태 아이콘을 누르면 호출되는 함수. <code>StatusbarIconPointerDown</code> 이벤트의 리스너로 등록됨 |
| <code>activeFlag</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 카드 왼쪽 위 모서리에 파란 삼각형 표시 (<code>active-mode</code> 속성) |
| <code>color</code> | <code>string</code> | <code>''</code> | 카드 왼쪽 가장자리에 표시할 색 띠의 색. <code>''</code>, <code>'initial'</code> 이면 표시하지 않음 |
| <code>customTooltip</code> | <code>object</code> | <code>''</code> | 제목 대신 툴팁에 표시할 내용. 문자열(<code>shortHelp</code>) 또는 <code>DS/Core/TooltipModel</code> 객체 |
| <code>badges</code> | <code>array</code> | <code>[]</code> | 아이콘 배열. 상태 아이콘 뒤에 이어서 표시 |
| <code>clickableTitle</code> | <code>boolean</code> | <code>false</code> | <code>true</code> 면 제목을 클릭할 수 있는 모양으로 표시. 클릭은 타일 목록 셀일 때만 처리됨 (목록의 <code>onCellTitleClick</code> 으로 받음) |
| <code>allowUnsafeHTMLContent</code> | <code>boolean</code> | <code>true</code> | 텍스트를 HTML 로 해석 |
| <code>shouldCellAllowUnsafeHTMLContentFor</code> | <code>function</code> | <code>allowUnsafeHTMLContent</code> 반환 | 항목마다 HTML 로 해석할지 정하는 함수. <code>function (origin) → boolean</code>, <code>origin</code> 은 <code>picture</code>, <code>title</code>, <code>subtitle</code>, <code>description</code>, <code>propertiesList</code>, <code>customTooltip</code> |

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| <code>StatusbarIconPointerDown</code> | 상태 아이콘, 배지 클릭 | <code>{ iconIndex, icon, text }</code>. 배지는 <code>iconIndex</code> 가 상태 아이콘 개수 이상 |

| 메서드 | 설명 |
| --- | --- |
| <code>highlight()</code> / <code>unhighlight()</code> / <code>isHighlighted()</code> | 선택 표시 켜기 / 끄기 / 켜져 있는지 여부. <code>disabled</code> 면 <code>highlight()</code> 는 적용되지 않음 |
| <code>prehighlight()</code> / <code>unPrehighlight()</code> | 마우스를 올렸을 때의 표시 켜기 / 끄기. 마우스가 카드에 들어오고 나갈 때 자동으로 호출됨 |
| <code>activate()</code> / <code>deactivate()</code> | 현재 항목 표시 켜기 / 끄기 (<code>wux-ui-state-activated</code> 클래스) |
| <code>setPictureBackgroundSize(value)</code> | 그림 <code>background-size</code> (예: <code>'contain'</code>) |

- 상태 아이콘 객체의 `callback` 은 카드가 타일 목록의 셀일 때만 호출되며, 인자는 `{ cellInfos, clickedIconIndex, icon, text }` 입니다.
- 속성은 이전 값과 `!==` 로 비교합니다. 배열을 고친 뒤 같은 배열을 다시 넣으면 반영되지 않습니다.
- 카드를 우클릭하거나 메뉴 버튼을 누르면 `DS/Menu/ContextualMenu` 메뉴가 열립니다. 타일 목록의 셀이고 목록에 `onContextualEvent` 가 있으면 `onContextMenuBuildCallback` 대신 그 메뉴를 표시합니다.

## ResponsiveTileView

`DS/Controls/ResponsiveTileView` (부모 ResponsiveViewAdaptor). 가로형 카드. CSS 클래스 `wux-controls-responsivetileview`.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>tileWidth</code> | <code>integer</code> | <code>260</code> | 너비 (px). 260 ~ 540 을 벗어난 값은 적용되지 않음 (<code>ResponsiveLarge*CollectionView</code> 의 셀이면 최대 없음) |

## ResponsiveThumbnailView

`DS/Controls/ResponsiveThumbnailView` (부모 ResponsiveViewAdaptor). 그림이 위에 큰 세로형 카드. 안에 [ProgressBar](/controls/api/webux-controls#progressbar) 를 가집니다.

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| <code>thumbnailWidth</code> | <code>integer</code> | <code>200</code> | 너비 (px). 150 ~ 420 을 벗어난 값은 적용되지 않음 |
| <code>progressValueData</code> | <code>object</code> | - | <code>{ progressValue, emphasize, displayStyle, tooltipInfos: { shortHelp, longHelp, shortHelpImage } }</code>. <code>progressValue</code> 가 0 이상의 숫자가 아니면 콘솔에 경고만 표시되고 막대의 값은 바뀌지 않음 |

- `displayStyle: 'lite'` 면 얇은 막대 모양입니다.
- 타일 목록 셀일 때는 목록의 `useProgressBar: true` 가 있어야 막대를 그립니다.
- `multipleTitleLineNumber` 는 `true` 로 바꿀 때만 반영됩니다 (`false` 로 되돌려도 두 줄 유지).
- 설명과 속성 목록은 13줄까지 표시합니다. 타일 목록의 셀이면 목록의 `descriptionLinesNumber` 를 따릅니다.

## ResponsiveTextualTileView

`DS/Controls/ResponsiveTextualTileView` (부모 ResponsiveTileView). 자기 속성은 없습니다.

- 제목의 줄 높이는 28px, 설명의 줄 높이는 19px 입니다.
- 부제와 설명이 모두 있으면 `multipleTitleLineNumber: true` 를 줘도 제목은 한 줄입니다. 하나라도 없으면 두 줄까지 표시합니다.
- 다른 카드처럼 `picture` 를 비우면 그림 자리에 `PLACE YOUR PNG PICTURE HERE` 를 표시합니다.

## 타일 목록 (CollectionView)

`DS/CollectionView/*` 의 목록이 행마다 위 카드를 셀로 만듭니다. 여기에는 목록 옵션 가운데 카드와 관련된 것만 있습니다.

| 목록 | 셀 컨트롤 | 셀 너비 |
| --- | --- | --- |
| <code>ResponsiveTilesCollectionView</code> | ResponsiveTileView | 열 최대 540px, 셀 최소 260px |
| <code>ResponsiveLargeTilesCollectionView</code> | ResponsiveTileView (<code>ResponsiveTilesCollectionView</code> 상속) | 목록 너비의 100% |
| <code>ResponsiveLargeTextualTilesCollectionView</code> | ResponsiveTextualTileView | 목록 너비의 100% |
| <code>ResponsiveThumbnailsCollectionView</code> | ResponsiveThumbnailView | 열 최대 320px, 목록 너비가 420px 이상이면 240px (<code>{ 0: 320, 420: 240 }</code>) |

| 목록 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>model</code> | <code>[]</code> | TreeDocument. DataGridView 와 같은 객체를 전달해도 됨 |
| <code>displayedOptionalCellProperties</code> | <code>['All']</code> | 제목, 부제, 그림, 아이콘, 색 외에 더 표시할 속성. <code>['All']</code> 은 전부, <code>['None']</code> 은 없음. 일부만 표시하려면 <code>description</code>, <code>propertiesList</code>, <code>activeFlag</code>, <code>contextualMenu</code>, <code>statusbarIcons</code> 가운데 골라 배열로 전달 |
| <code>displayTitleTooltip</code> / <code>displayPropertiesTooltip</code> / <code>displayStatusbarTooltip</code> | <code>true</code> | 셀의 제목 / 속성 목록 / 상태 아이콘 툴팁 표시 여부 |
| <code>useDragAndDrop</code> | <code>false</code> | <code>true</code> 면 셀을 끌 수 있음 (<code>draggable</code> 속성) |
| <code>allowLargeItems</code> | <code>false</code> | <code>ResponsiveTilesCollectionView</code> 만. <code>true</code> 면 셀 너비를 540px 로 제한하지 않음 |
| <code>useProgressBar</code> | <code>false</code> | <code>ResponsiveThumbnailsCollectionView</code> 만. <code>true</code> 면 셀에 <code>progressValueData</code> 막대 표시 |
| <code>descriptionLinesNumber</code> | <code>7</code> | <code>ResponsiveThumbnailsCollectionView</code> 만. 설명과 속성 목록을 표시할 최대 줄 수 |

셀 속성은 행(`TreeNodeModel`)에서 `modelProvider.getPropertyValue(nodeModel, 키)` 로 읽습니다. 값은 `options[키]`, 없으면 `options.grid[키]` 입니다.

| 셀 속성 | 목록 getter | 읽는 값 |
| --- | --- | --- |
| <code>title</code> | <code>getLabel</code> | <code>label</code> |
| <code>subtitle</code> | <code>getSubLabel</code> | <code>subLabel</code> |
| <code>picture</code> | <code>getThumbnail</code> | <code>options.thumbnail</code>, 없으면 <code>options.grid.thumbnail</code> |
| <code>icon</code> | <code>getIcon</code> | <code>options.icons[0]</code> |
| <code>badges</code> | <code>getBadges</code> | <code>nodeModel.getBadges()</code> 의 <code>topRight</code>, <code>bottomRight</code> |
| <code>description</code>, <code>propertiesList</code>, <code>statusbarIcons</code>, <code>statusbarIconsTooltips</code>, <code>statusbarLabelsWidthRatios</code>, <code>contextualMenu</code>, <code>color</code>, <code>activeFlag</code>, <code>emptyStatusbarVisibleFlag</code>, <code>customTooltip</code>, <code>clickableTitle</code>, <code>multipleTitleLineNumber</code>, <code>disabled</code> | <code>get</code> + 속성 이름 (<code>getDescription</code>, <code>getColor</code> 등) | 속성과 같은 이름의 키 |

- 배열과 객체 값(`propertiesList`, `statusbarIcons`, `contextualMenu`, `progressValueData` 등)은 복사해서 셀에 전달합니다.
- getter 를 덮어쓰면 다른 키를 쓸 수 있습니다 (예: `tiles.getLabel = function (nodeModel) { return nodeModel.options.grid.name; }`).
- 행 데이터 자체는 [데이터 (TreeDocument / TreeNodeModel)](/datagridview/api/data#treenodemodel) 에 있습니다.

## TreeBase

`DS/Controls/TreeBase` (부모 `UWA/Controls/Abstract`). 전역 이름 `WUX.Controls.TreeBase`.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>roots</code> | <code>[]</code> | 루트 노드의 옵션 배열. <code>children</code> 에 든 옵션도 모든 단계까지 노드로 만듦 |
| <code>nodeClass</code> | TreeNodeBase | 노드 클래스 |
| <code>isEditable</code> | <code>false</code> | 끌어 놓기 / 라벨 편집 설정 객체 ([TreeNodeBase](#treenodebase)) |
| <code>isScrollable</code> | <code>true</code> | 세로 스크롤 (<code>UWA/Controls/Scroller</code>) |
| <code>hasFilterBox</code> | <code>false</code> | <code>true</code> 면 트리 위에 검색 입력란 표시. 입력하면 <code>search()</code> 호출 |
| <code>zoomFactor</code> | <code>100</code> | 처음 확대 비율 (%). CSS <code>zoom</code> 으로 적용 |
| <code>UI</code> | <code>TreeBase.themes.default</code> | 펼침 버튼, 선, 라벨 스타일 |
| <code>onClick</code> | - | 라벨을 클릭하면 호출되는 함수. <code>this</code> 는 노드이고 인자는 전달되지 않음. 노드를 인자로 받으려면 <code>onNodeClick</code> 사용 |
| <code>expandAllAtInit</code> | <code>false</code> | 적용되지 않음. 처음부터 펼치려면 만든 뒤 루트 노드의 <code>expand(깊이)</code> 호출 |

| 메서드 | 반환값 | 설명 |
| --- | --- | --- |
| <code>addRoot(options)</code> | 노드 | 루트 노드를 추가하고 반환. <code>options.children</code> 은 노드로 만들어지지 않으므로 <code>addChild</code> 로 추가 |
| <code>getRoots()</code> / <code>getNthRoot(i)</code> | 노드 배열 / 노드 | 모든 루트 노드 / i번째 루트 노드 (0부터) |
| <code>removeRoot(node)</code> / <code>removeAllRoots()</code> / <code>empty()</code> | - | 루트 노드 하나 제거 / 모두 제거 / <code>removeAllRoots()</code> 와 같음 |
| <code>processNodes(fn)</code> | - | 모든 노드마다 <code>fn.call(node, node)</code> 실행 |
| <code>search(text)</code> | - | 라벨에 <code>text</code> 가 들어 있는 노드를 노랗게 강조 (정규식으로 해석, 대소문자 구분 없음, 루트 노드는 찾지 않음). <code>''</code> 면 강조 해제. <code>DS/Utilities/Css</code> 를 함께 불러오고 노드를 모두 펼친 뒤에 호출해야 하며, 아니면 <code>TypeError</code> |
| <code>setZoomFactor(value)</code> | - | 확대 비율 변경. 값이 CSS <code>zoom</code> 에 그대로 들어가므로 <code>1.5</code> 나 <code>'150%'</code> 로 전달 (<code>zoomFactor</code> 옵션처럼 <code>150</code> 을 주면 150배). Shift 를 누른 채 휠을 굴려도 바뀜 |
| <code>dump(level?)</code> | 객체 | 트리 구조를 <code>{ label, icons, children: [...] }</code> 로 반환. <code>level</code> 은 생략 (<code>2</code> 를 주면 문자열 <code>'false'</code> 만 반환) |
| <code>toggle()</code> | - | 트리가 보이면 숨기고, 숨겨져 있으면 표시 |

| 구독 함수 | 시점 | 콜백 인자 |
| --- | --- | --- |
| <code>onNodeClick(fn)</code> / <code>onNodeDblClick(fn)</code> | 라벨 클릭 / 더블 클릭 | 노드 |
| <code>onPreExpand</code> / <code>onExpand</code> / <code>onPostExpand</code> | 펼치기 전 / 하위 노드를 표시한 뒤 / 모두 끝난 뒤 | <code>{ node }</code> |
| <code>onPreCollapse</code> / <code>onCollapse</code> / <code>onPostCollapse</code> | 접기 전 / 하위 노드를 제거한 뒤 / 모두 끝난 뒤 | <code>{ node }</code> |
| <code>onLabelChange(fn)</code> | 노드의 <code>setLabel()</code> 호출 | 새 라벨 |
| <code>onNodeDragStart</code> / <code>onNodeDragOver</code> / <code>onNodeDragLeave</code> | 끌기 시작 / 다른 노드 위를 지날 때 / 그 노드를 벗어날 때 | 시작은 끌고 있는 노드, 나머지는 마우스 아래의 노드 |
| <code>onNodePreDrop</code> / <code>onNodePostDrop</code> | 놓기 전 / 후 | 놓기 정보 (<code>from</code> = 끌어 온 노드) |
| <code>onNodeDrop(fn)</code> | 놓을 때. 노드를 옮기는 기본 처리 대신 실행되며, 하나만 등록됨 (다시 등록하면 앞의 함수를 덮어씀) | 놓기 정보. <code>this</code> 는 놓은 위치의 노드 |

- `onLabelChange`, `onNodeDrop` 을 뺀 구독 함수는 구독 토큰(구독을 해제할 때 쓰는 값)을 반환하지만, 트리에는 이 토큰으로 구독을 해제하는 함수가 없습니다.
- 펼칠 때의 호출 순서: 트리 `onPreExpand` → 노드 `onPreExpand` → 하위 노드 표시 → 트리 `onExpand` → 노드 `onPostExpand` → 트리 `onPostExpand`. 접을 때: 노드 `onPreCollapse` → 트리 `onPreCollapse` → 하위 노드 제거 → 트리 `onCollapse` → 노드 `onPostCollapse` → 트리 `onPostCollapse`.
- `UI` 의 기본값은 정적 속성 `TreeBase.themes.default` 로 읽을 수 있습니다.
- `delegateEvents()` 는 호출해도 아무 일도 하지 않습니다.

## TreeNodeBase

`DS/Controls/TreeNodeBase` (부모 `UWA/Controls/Abstract`). 전역 이름 `WUX.Controls.TreeNodeBase`.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>label</code> | - | 라벨. HTML 로 해석됨 |
| <code>icons</code> | - | 그림 URL 배열. 라벨 앞에 순서대로 표시 |
| <code>children</code> | - | 배열이면 펼침 버튼 표시 (빈 배열도 같음). 배열에 든 옵션은 트리의 <code>roots</code> 로 만들 때만 하위 노드가 됨 |
| <code>data</code> | <code>null</code> | 노드와 함께 저장할 임의의 값. <code>node.options.data</code> 로 읽음 |
| <code>backgroundColor</code> | - | 라벨 배경색 |
| <code>isEditable</code> | <code>undefined</code> | 끌어 놓기 / 라벨 편집 설정. 비우면 트리의 <code>isEditable</code> 적용 |
| <code>isDraggable</code> | <code>undefined</code> | 이 노드를 끌 수 있는지 여부. 비우면 트리의 <code>isEditable.nodesAreDraggable</code> 적용 |
| <code>animateOnExpand</code> | <code>false</code> | 펼칠 때 하위 노드 등장 효과 |
| <code>onPreExpand</code> / <code>onPostExpand</code> / <code>onPreCollapse</code> / <code>onPostCollapse</code> | <code>null</code> | 이 노드를 펼치거나 접기 전 / 후에 호출되는 함수 (<code>this</code> 는 노드, 인자 없음) |
| <code>renderSaver</code> | <code>100</code> | 노드가 바뀐 뒤 연결선과 펼침 버튼을 다시 그릴 때까지의 지연 (ms). <code>0</code> 이면 바로 그림 |
| <code>expandAtInit</code> / <code>allowTextCopy</code> | <code>false</code> | 적용되지 않음 |

`isEditable` (트리 옵션 또는 노드 옵션):

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>nodesAreDraggable</code> | - | <code>true</code> 면 노드를 끌어 옮길 수 있음 |
| <code>autoExpandAtDrag</code> | <code>true</code> | 끌고 있는 노드가 다른 노드의 가운데에 머무르면 그 노드를 펼침. <code>false</code> 를 줘도 꺼지지 않음 (2025, 2026) |
| <code>autoExpandAtDragDelay</code> | <code>1000</code> | 머무른 뒤 펼칠 때까지의 시간 (ms). 다른 값을 줘도 1000 으로 적용됨 (2025, 2026) |
| <code>switchToWriteView</code> | - | 편집 화면. <code>{ view: function (node) → 입력 요소, event: '읽기 요소에서 편집을 시작할 이벤트', callback: function (event, node) }</code>. <code>callback</code> 안에서 <code>node.switchToWriteView()</code> 를 직접 호출해야 하며, <code>callback</code> 이 없으면 이벤트가 발생할 때 <code>TypeError</code> |
| <code>switchToReadView</code> | - | 읽기 화면. <code>{ view: function (node) → 읽기 요소, event: '입력 요소에서 편집을 끝낼 이벤트 (공백 구분)', callback }</code>. 편집이 끝나면 입력 요소의 마지막 <code>change</code> 값으로 <code>setLabel</code> 호출. <code>callback</code> 은 생략 가능 |

`switchToWriteView` 와 `switchToReadView` 를 모두 줘야 라벨을 편집할 수 있습니다.

| 메서드 | 설명 |
| --- | --- |
| <code>addChild(node, index?)</code> | 하위 노드 추가. <code>index</code> 를 주면 그 위치에 넣고, 이미 이 노드의 하위 노드면 그 위치로 옮김. 노드를 자기 자손의 하위로는 옮길 수 없음 (콘솔에 경고만 표시) |
| <code>addChildren(nodes)</code> | 호출하면 <code>TypeError</code> 가 발생함 (2025, 2026). 대신 <code>addChild</code> 를 반복해서 호출 |
| <code>removeChild(node)</code> / <code>remove()</code> / <code>removeChildren()</code> | 하위 노드 하나 제거 / 자신을 제거 / 하위 노드 모두 제거. 하위 노드가 하나도 남지 않으면 펼침 버튼도 없어짐. 펼친 상태의 <code>removeChildren()</code> 은 표 아래 설명 참고 |
| <code>expand(depth?)</code> | <code>depth</code> 단계까지 펼침 (기본 1). 이미 펼쳐진 노드에서는 적용되지 않으므로 먼저 <code>collapse()</code> 호출 |
| <code>expandAll()</code> | 이름과 달리 하위 두 단계까지만 펼침 (2025, 2026). 끝까지 펼치려면 <code>expand(깊이)</code> 사용 |
| <code>collapse()</code> | 접음. 하위 노드의 화면 요소를 제거 |
| <code>isExpanded()</code> / <code>isRoot()</code> / <code>isDrawn()</code> / <code>hasChildren()</code> | 펼쳐졌는지 / 루트인지 / 화면에 그려졌는지 / 하위 노드가 있는지 여부 |
| <code>getParent()</code> / <code>getRoot()</code> / <code>getTree()</code> | 부모 노드 / 루트 노드 / 트리. 루트 노드의 부모는 화면에 보이지 않는 내부 노드 |
| <code>getChildren()</code> / <code>getNthChild(i)</code> / <code>getLastChild()</code> / <code>getChildIndex()</code> | 하위 노드 배열 / i번째 하위 노드 (0부터) / 마지막 하위 노드 / 부모 안에서 자신의 순번. 하위 노드가 없으면 <code>getChildren()</code> 은 <code>null</code> 이고 <code>getLastChild()</code> 는 <code>TypeError</code> (<code>children: []</code> 로 만든 노드는 <code>[]</code>, <code>undefined</code>) |
| <code>getPrevBrotherNode()</code> / <code>getNextBrotherNode()</code> / <code>getNextBrothersNodes()</code> | 이전 형제 / 다음 형제 / 뒤쪽 모든 형제 노드 |
| <code>getAllDescendants()</code> | 모든 자손 배열 |
| <code>isAscendantOf(node)</code> | 지정 노드의 조상(상위) 노드인지 여부 |
| <code>getLabel()</code> / <code>setLabel(text, notify?)</code> | 라벨 반환 / 변경. <code>notify</code> 가 <code>false</code> 가 아니면 트리의 <code>onLabelChange</code> 콜백 호출 |
| <code>setIcon({ picture, iconID })</code> | <code>iconID</code> 번째 (0부터) 그림 교체. <code>icons</code> 에 없는 번호면 <code>TypeError</code> |
| <code>getPath()</code> | 루트 노드를 뺀 라벨을 <code>'A &gt; B &gt; '</code> 처럼 이어 반환. 접혀 있어 화면에 없는 노드의 라벨은 빠짐 |
| <code>search(text)</code> | 이 노드의 하위에서 찾기. 동작과 주의할 점은 트리의 <code>search</code> 와 같음 |
| <code>processChildren(fn)</code> | 모든 자손마다 <code>fn.call(node, node)</code> 실행 |
| <code>highlight(styles?)</code> / <code>unhighlight()</code> | 라벨 강조 (<code>wux-datagrid-cell-highlighted</code> 클래스) / 해제. <code>styles</code> 를 주면 클래스 대신 그 스타일을 적용하며, 이 스타일은 <code>unhighlight()</code> 로 없어지지 않음 |
| <code>flash(color?)</code> | 라벨 배경 깜빡임 (기본 <code>'#F1960C'</code>) |
| <code>switchToWriteView()</code> / <code>switchToReadView()</code> / <code>isInWriteMode()</code> | 라벨을 편집 화면으로 전환 / 읽기 화면으로 전환 / 편집 중인지 여부. <code>isEditable</code> 설정이 없으면 <code>switchToWriteView()</code> 는 <code>TypeError</code> |
| <code>onPreExpand(fn)</code> / <code>onPostExpand(fn)</code> / <code>onPreCollapse(fn)</code> / <code>onPostCollapse(fn)</code> | 같은 이름의 옵션에 등록한 함수를 바꿈 (노드마다 하나) |
| <code>dump(level?)</code> | 이 노드와 하위 노드의 구조 반환. 형식은 트리의 <code>dump</code> 와 같음 |
| <code>updateExpanderState()</code> | 펼침 버튼 다시 그림 |

- 펼친 상태에서 `removeChildren()` 을 호출하면 하위 노드가 데이터에서는 모두 제거되지만 화면에는 하나 걸러 하나씩 남습니다 (2025, 2026). `getChildren().slice()` 로 배열을 복사한 뒤 노드마다 `removeChild(node)` 를 호출하면 모두 없어집니다. 하위 노드가 없는 노드에서 호출하면 `TypeError` 가 발생합니다.
- `collapseNode()` 는 폐기 예정이며, 콘솔에 경고를 표시한 뒤 `collapse()` 를 실행합니다. `delegateEvents()` 도 폐기 예정이고 경고만 표시합니다.

## TreeNode

`DS/Controls/TreeNode` (부모 TreeNodeBase). 전역 이름 `WUX.Controls.TreeNode`.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>pathElement</code> | <code>null</code> | 3D 경로 (<code>DS/Visualization/PathElement</code>) |

메서드: <code>getPathElement()</code>

## Tree

`DS/Controls/Tree` (부모 TreeBase). 전역 이름 `WUX.Controls.Tree`. CSS 클래스 `wux-controls-tree`.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>nodeClass</code> | TreeNode | 노드 클래스 |
| <code>isEditable</code> | <code>false</code> | TreeBase 와 같음 |
| <code>UI</code> | 파란 선 테마 | 적용되지 않음 (항상 파란 선 테마) |

- 옵션 객체가 꼭 필요합니다 (`new Tree()` 는 `TypeError`).
- 노드를 클릭하면 `{ pathElement }` 를 전역 선택 관리자 `CSOManager`, `HSOManager` ([선택](/events/selection))에 넣습니다. Ctrl 없이 클릭하면 이 노드 하나만 선택하고, Ctrl 을 누른 채 클릭하면 선택에 추가하거나 제거합니다.
- `CSOManager` 에 든 경로의 노드는 라벨이 강조됩니다. 강조는 노드를 펼치거나 접을 때, `CSOManager` 의 내용이 바뀔 때 다시 그립니다.
- 트리는 왼쪽에서 여닫는 패널(`DS/Panels/SidePanel`) 안에 표시됩니다.

| 메서드 | 설명 |
| --- | --- |
| <code>slideIn()</code> / <code>slideOut()</code> | 패널 열기 / 닫기 |
| <code>onPanelSlideIn(fn)</code> / <code>onPanelSlideOut(fn)</code> | 패널을 열 때 / 닫을 때 호출될 함수 등록. 콜백 인자는 트리 |

TreeBase 의 메서드, 구독 함수도 모두 가집니다.

## Tile

`DS/Controls/Tile` (부모 `UWA/Controls/Abstract`). 전역 이름 `WUX.Controls.Tile`. CSS 클래스 `WUXTile`.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>effects</code> | <code>'flip'</code> | 뒷면을 보여 주는 방식. <code>flip</code> 은 뒤집기, <code>push-left:거리</code>, <code>push-right:거리</code> 는 앞면을 그만큼 옆으로 밀기 (예: <code>'push-left:120px'</code>) |
| <code>button</code> | <code>false</code> | <code>i</code> 버튼 표시. 누르면 <code>effects</code> 동작 |
| <code>color</code> | <code>false</code> | <code>true</code> 면 앞면 배경을 무작위 색으로 |
| <code>rows</code> / <code>container</code> | <code>2</code> / <code>window</code> | 적용되지 않음 |

| 메서드 | 설명 |
| --- | --- |
| <code>setPrimaryViewContent(html, styles?)</code> | 앞면 내용 (HTML), 앞면 스타일 |
| <code>setSecondaryViewContent(html, styles?)</code> | 뒷면 내용 (HTML). OOTB 코드의 오류로 <code>styles</code> 는 뒷면이 아니라 앞면에 적용됨 |
| <code>getPrimaryView()</code> / <code>getSecondaryView()</code> | 앞면 / 뒷면 요소 |
| <code>displayPrimaryView(html?, styles?)</code> / <code>displaySecondaryView(html?, styles?)</code> | 앞면 / 뒷면 보이기 (<code>Flip</code> 클래스 제거 / 추가). 인자를 주면 그 면의 내용도 바꿈 |
| <code>toggleView(html?, styles?)</code> | 반대 면 보이기 |
| <code>setAlternativeViewContent(html, styles?)</code> | 지금 보이지 않는 면에 내용을 넣고 그 면 보이기 |
| <code>rotate()</code> | <code>Flip</code> 클래스 전환 |
| <code>pushLeft()</code> / <code>pushRight()</code> | 앞면 밀기 (<code>effects</code> 의 값만큼) |
| <code>buildSkeleton()</code> | 화면 요소를 다시 만듦 (생성자에서 호출) |

`displayAlternativeView()` 는 폐기 예정이며, 콘솔에 경고를 표시한 뒤 `toggleView()` 를 실행합니다.

## ViewBase

`DS/Controls/ViewBase` (부모 `UWA/Controls/Abstract`). ThumbnailView, TileView 의 부모입니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>size</code> | <code>'small'</code> | <code>small</code>, <code>big</code> (<code>wux-ui-size-*</code>) |
| <code>view</code> | <code>'thumbnail'</code> | CSS 클래스 앞부분 (<code>wux-controls-{view}-*</code>) |
| <code>menu</code> | <code>[]</code> | 메뉴 항목 배열. TileView 만 적용 |
| <code>icon</code> | <code>''</code> | 아이콘. TileView 만 적용 |
| <code>color</code> | <code>null</code> | 색 띠의 색. TileView 만 적용 |

| 메서드 | 설명 |
| --- | --- |
| <code>setTitle(html)</code> / <code>setSubtitle(html)</code> / <code>setDescription(html)</code> | 제목 / 부제 / 설명 변경. 카드를 단독으로 쓰면 HTML 로 해석하고, 그리드 셀이면 그리드의 HTML 허용 설정을 따름 |
| <code>setPicture(url)</code> | 그림 변경 (CSS 배경으로 표시) |
| <code>setColor(color)</code> | 색 띠의 색 변경. 비우면 색 띠를 숨김 |
| <code>onClick(fn)</code> / <code>onPictureClick(fn)</code> / <code>onTitleClick(fn)</code> / <code>onSubtitleClick(fn)</code> / <code>onDescriptionClick(fn)</code> / <code>onCartoucheClick(fn)</code> | 카드 전체 / 그림 / 제목 / 부제 / 설명 / 텍스트 영역 전체를 눌렀다 뗄 때 호출될 함수 등록. 콜백에 전달되는 값은 없음 (<code>null</code>) |

부제에는 처음부터 예시 문구 `Sous-titre` 가 들어 있으므로, 부제를 쓰지 않으면 `setSubtitle('')` 로 비웁니다. 클릭 처리는 하위 클래스가 하므로 ViewBase 만으로는 클릭을 받지 못합니다.

## ThumbnailView

`DS/Controls/ThumbnailView` (부모 ViewBase). CSS 클래스 `wux-controls-thumbnail`.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>size</code> / <code>view</code> / <code>menu</code> | <code>'small'</code> / <code>'thumbnail'</code> / <code>[]</code> | ViewBase 와 같음. <code>menu</code> 는 적용되지 않으므로 메뉴는 <code>onContextualEvent</code> 로 표시 |
| <code>onContextualEvent</code> | - | 우클릭하거나 메뉴 버튼을 누를 때 표시할 메뉴. <code>{ callback: function (params) → 메뉴 항목 배열, this }</code>, <code>params</code> 는 <code>{ context, infos, data }</code> |
| <code>gridEngine</code> | - | 카드를 셀로 쓰는 그리드 엔진. 셀 컨트롤이 전달하며, 있으면 <code>onContextualEvent</code> 는 적용되지 않음 |

| 메서드 | 설명 |
| --- | --- |
| <code>setIcon(icon)</code> | 아이콘 변경 (3DS 아이콘 이름, 이미지 경로 또는 <code>{ iconName, fontIconFamily }</code>). 비우면 제거 |
| <code>highlight()</code> / <code>unhighlight()</code> / <code>isHighlighted()</code> | 선택 표시 켜기 / 끄기 / 켜져 있는지 여부. 그림 위 체크박스(Toggle)도 함께 바뀌며, 체크박스를 눌러도 켜지고 꺼짐 |
| <code>activate()</code> / <code>deactivate()</code> | 현재 항목 표시 켜기 / 끄기 |

`icon`, `color` 옵션은 적용되지 않으므로 만든 뒤 `setIcon()`, `setColor()` 를 호출합니다. 화면 요소는 `elements` 에 있습니다: `elements.picture`, `title`, `subtitle`, `description`, `icon`, `menu`, `checkbox`, `badgeTopRight`, `badgeBottomRight`.

## TileView

`DS/Controls/TileView` (부모 ViewBase). CSS 클래스 `wux-controls-tileview`.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>size</code> | <code>'small'</code> | <code>small</code>, <code>big</code> |
| <code>view</code> | <code>'tile'</code> | 적용되지 않음 (클래스는 항상 <code>wux-controls-tileview-*</code>) |
| <code>picture</code> | <code>{ size: 'cover', width: null, position: 'center center' }</code> | 그림 <code>background-size</code>, 이미지 영역 너비, <code>background-position</code>. 일부 키만 줘도 나머지는 기본값 |
| <code>menu</code> | <code>[]</code> | 카드를 왼쪽으로 끌면 나타나는 메뉴 (<code>DS/UIBehaviors/SwipeableMenu</code>). 항목은 <code>{ label, styles: { backgroundColor }, callback }</code> 이고 <code>styles</code> 가 없으면 <code>TypeError</code> |
| <code>icon</code> / <code>color</code> | <code>''</code> / <code>null</code> | 만들 때 <code>setIcon</code>, <code>setColor</code> 로 적용 |
| <code>gridEngine</code> | - | 카드를 셀로 쓰는 그리드 엔진. 셀 컨트롤이 전달함. <code>gridEngine.options.useSwipableMenu</code> 가 <code>false</code> 면 끌어서 여는 메뉴를 만들지 않음 |

메서드: ThumbnailView 와 같은 `setIcon()`, `highlight()`, `unhighlight()`, `isHighlighted()`, `activate()`, `deactivate()` 와 ViewBase 메서드.

- 생성자에 옵션 객체가 꼭 필요합니다 (`new TileView()` 는 `TypeError`).
- 처음부터 부제에는 `Sous-titre`, 설명에는 영문 예시 문장이 들어 있습니다. 쓰지 않으면 `setSubtitle('')`, `setDescription('')` 로 비웁니다.

## TileCellView, ThumbnailCellView

`DS/Controls/TileCellView`, `DS/Controls/ThumbnailCellView` (부모 `DS/Layouts/GridEngineCellAbstract`). TileView / ThumbnailView 를 하나 담아 그리드 엔진(`DS/Layouts/GridEngine`)의 셀로 쓰는 컨트롤입니다. 예전 목록인 `DS/Tree/TileGridView`, `DS/Tree/ThumbnailGridView` 가 셀 클래스(`cellClass`)로 사용합니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| <code>size</code> | <code>'small'</code> | 안에 든 카드의 크기 |
| <code>menu</code> | <code>[]</code> | <code>setupContextualMenu(menu)</code> 로 전달 |

| 메서드 | 설명 |
| --- | --- |
| <code>setTitle</code> / <code>setSubtitle</code> / <code>setDescription</code> / <code>setPicture</code> / <code>setColor</code> / <code>setIcon</code> | 안에 든 카드의 같은 메서드 호출. 그리드가 툴팁을 허용하면 <code>setTitle</code> 은 HTML <code>title</code> 속성에도 제목을 넣음 |
| <code>setBadges({ topRight, bottomRight })</code> / <code>unsetBadges()</code> | 모서리 배지 표시 / 제거 |
| <code>highlight</code> / <code>unhighlight</code> / <code>activate</code> / <code>deactivate</code> | 안에 든 카드의 같은 메서드 호출 |
| <code>getCellInfos()</code> | 셀 정보와 그 행의 <code>nodeModel</code> 반환 |
| <code>setPictureBackgroundSize(value)</code> | 그림 <code>background-size</code> |
| <code>setupContextualMenu(menu)</code> | 우클릭과 메뉴 버튼에 메뉴 연결. 그리드의 <code>onContextualEvent</code> 가 있으면 그 메뉴, 없으면 <code>onContextualMenuReady</code> 의 메뉴. ThumbnailCellView 는 <code>onContextualEvent</code> 가 없고 <code>menu</code> 가 비어 있지 않으면 <code>menu</code> 표시 |
| <code>updateInternalParameters()</code> | 셀을 다른 행에 재사용하기 전에 텍스트, 색, 선택 표시, 배지를 초기화 |

- 체크박스를 누르면 행(`cellModel`)을 선택하거나 해제합니다. 그리드의 `selection.canMultiSelect` 가 `true` 가 아니면 다른 행의 선택을 먼저 해제합니다.
- ThumbnailGridView 는 행의 `options.label`, `subLabel`, `thumbnail`, `color`, `description`, `icons[0]` 과 `getBadges()` 의 배지를 이 셀에 표시합니다.
