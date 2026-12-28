# 목록, 트리, 타일 뷰 <Badge type="info" text="원본 분석" />

객체 하나를 카드(그림, 제목, 부제, 설명, 상태 아이콘)로 보여 주는 `DS/Controls/Responsive*View`, 라벨 트리 `DS/Controls/TreeBase` / `TreeNodeBase`, 앞뒤로 뒤집는 `Tile`, 옛 `ThumbnailView` / `TileView` 를 다룹니다. 여러 객체를 타일로 나열하는 목록은 `DS/CollectionView/Responsive*CollectionView` 가 이 카드 컨트롤을 셀로 써서 그립니다.

## 쓸 컨트롤 고르기

| 하고 싶은 일 | 모듈 | 앱 사용 파일 수 |
| --- | --- | --- |
| 객체 하나를 가로형 카드로 보여 주기 | `DS/Controls/ResponsiveTileView` | 9 |
| 객체 하나를 그림이 큰 세로형 카드로 보여 주기 | `DS/Controls/ResponsiveThumbnailView` | 5 |
| 제목과 설명을 큰 글자로 보여 주는 가로형 카드 | `DS/Controls/ResponsiveTextualTileView` | 3 |
| 위 카드들의 부모를 상속해 카드를 직접 만들기 | `DS/Controls/ResponsiveViewAdaptor` 상속 | 1 (ENORouteMgmt) |
| TreeDocument 의 행들을 타일 / 썸네일 목록으로 보여 주기 | `DS/CollectionView/ResponsiveTilesCollectionView`, `ResponsiveThumbnailsCollectionView`, `ResponsiveLargeTilesCollectionView` | 33, 14, 17 |
| 데이터 모델 없이 간단한 라벨 트리 | `DS/Controls/TreeBase` + `TreeNodeBase` | 5 |
| 3D 장면 경로(PathElement)와 연결된 트리 | `DS/Controls/Tree` + `TreeNode` | 2 |
| 앞면 / 뒷면을 뒤집는 카드 | `DS/Controls/Tile` | 1 |
| 옛 방식 썸네일 / 타일 | `DS/Controls/ThumbnailView`, `TileView` | 3 / 1 |

- 컬럼이 여러 개인 데이터를 트리로 보여 주고 편집까지 하려면 DataGridView 의 [트리 구조](/datagridview/tree) 를 씁니다. `DS/Controls/TreeBase` 는 TreeDocument 를 쓰지 않는 별도의 DOM 트리입니다.
- `TileCellView`, `ThumbnailCellView`, `ViewBase` 는 다른 모듈이 내부에서 쓰는 컨트롤입니다. 화면에서 직접 만들어 쓰지 않습니다 ([셀 전용 컨트롤](#셀-전용-컨트롤-tilecellview-thumbnailcellview-viewbase)).
- 앱 사용 파일 수는 webapps 2025 에서 그 모듈을 `define` 의존성으로 불러오는 파일 수입니다 (컨트롤 자신의 패키지 제외).

## DataGridView, TreeDocument 와의 관계

[사용자 뷰와 화면 상태 저장](/datagridview/custom-views) 의 "사용자 뷰" 는 컬럼 너비, 순서, 정렬에 이름을 붙여 저장하는 기능입니다. 타일 / 썸네일 보기와는 관계가 없습니다.

DataGridView 자체에는 타일 / 썸네일 보기가 없습니다 (DataGridView.js 에 `Responsive*` 컨트롤이나 `thumbnail` 참조가 없음). OOTB 앱은 그리드와 **같은 TreeDocument** 를 타일 목록에 전달해, 같은 데이터를 그리드와 타일로 바꿔 가며 보여 줍니다.

```js
require([
  'DS/DataGridView/DataGridView',
  'DS/CollectionView/ResponsiveTilesCollectionView',
  'DS/TreeModel/TreeDocument',
  'DS/TreeModel/TreeNodeModel'
], function (DataGridView, ResponsiveTilesCollectionView, TreeDocument, TreeNodeModel) {
  const doc = new TreeDocument();
  doc.addRoot(new TreeNodeModel({
    label: 'PRT-0001',
    icons: ['../assets/part-icon.png'],
    grid: { title: '브라켓', subLabel: '브라켓', description: '설명', thumbnail: '../assets/part.png' }
  }));

  const grid = new DataGridView({ treeDocument: doc, columns: [{ text: '품번', dataIndex: 'tree' }, { text: '품명', dataIndex: 'title' }] }).inject(gridEl);
  const tiles = new ResponsiveTilesCollectionView({
    model: doc,
    displayedOptionalCellProperties: ['description', 'contextualMenu']
  }).inject(tilesEl);
});
```

| 계층 | 모듈 | 역할 |
| --- | --- | --- |
| 데이터 | `TreeDocument`, `TreeNodeModel` | 목록의 데이터 전체와 행 하나 ([데이터 (TreeDocument)](/datagridview/api/data#treenodemodel)) |
| 목록 | `ResponsiveTilesCollectionView` 등 | 보이는 행마다 셀을 만들고, 행 값을 셀 컨트롤 속성으로 옮김 |
| 셀 | `ResponsiveTileView` 등 | 이 문서의 카드 컨트롤 |

타일 목록이 행에서 읽는 키입니다. `nodeModel.options[키]` 가 있으면 그것을, 없으면 `nodeModel.options.grid[키]` 를 씁니다.

| 카드 속성 | 행에서 읽는 값 |
| --- | --- |
| `title` | `label` |
| `subtitle` | `subLabel` |
| `picture` | `options.thumbnail`, 없으면 `options.grid.thumbnail` |
| `icon` | `options.icons[0]` (없으면 `null`) |
| `badges` | `nodeModel.getBadges()` 의 `topRight`, `bottomRight` |
| 그 밖 | 같은 이름: `description`, `propertiesList`, `statusbarIcons`, `statusbarIconsTooltips`, `contextualMenu`, `color`, `activeFlag`, `customTooltip`, `clickableTitle`, `multipleTitleLineNumber`, `disabled` |

- 제목, 부제, 그림, 아이콘, 색은 항상 그립니다. 그 밖에 무엇을 더 그릴지는 목록 옵션 `displayedOptionalCellProperties` 로 정합니다. 기본값 `['All']` 은 전부, `['None']` 은 아무것도 더 그리지 않습니다. 일부만 그리려면 `description`, `propertiesList`, `activeFlag`, `contextualMenu`, `statusbarIcons` 중 필요한 것을 배열에 넣습니다. 배지는 `statusbarIcons` 를 넣었을 때만 그립니다.
- 다른 키의 값을 쓰려면 목록의 getter (`getLabel(nodeModel)`, `getSubLabel`, `getThumbnail` 등)를 덮어씁니다. ENOXModelListView, ENXDataGrid 가 이렇게 `options.grid` 의 다른 컬럼을 제목으로 씁니다.
- 어느 목록이 어느 셀 컨트롤을 쓰는지는 [API](/controls/api/collection-views#타일-목록-collectionview) 에 있습니다.

::: tip 옛 썸네일 그리드
`DS/Tree/ThumbnailGridView`, `DS/Tree/TileGridView` 는 `ThumbnailCellView`, `TileCellView` 를 셀로 쓰는 예전 목록입니다 (OOTB 앱에서도 거의 쓰지 않음). ENXDataGrid 도 예전에 쓰던 `ThumbnailGridView` 를 주석으로 막아 두고 `ResponsiveThumbnailsCollectionView` 를 씁니다. 새로 만들 때는 `DS/CollectionView` 의 목록을 씁니다.
:::

## 카드 공통 (ResponsiveViewAdaptor)

`ResponsiveTileView`, `ResponsiveThumbnailView`, `ResponsiveTextualTileView` 의 부모입니다. 속성 대부분이 여기에 있습니다. WebUX 컨트롤이므로 [공통 사용법](/controls/webux-controls#공통-사용법) (만들기, 속성 쓰기, `addEventListener`) 을 그대로 따릅니다.

```js
require(['DS/Controls/ResponsiveTileView'], function (ResponsiveTileView) {
  const tile = new ResponsiveTileView({
    picture: '../assets/part.png',
    title: 'PRT-0001',
    subtitle: '브라켓',
    description: '알루미늄, 2개 구멍',
    allowUnsafeHTMLContent: false,
    statusbarIcons: ['pencil', 'trash'],
    statusbarIconsTooltips: ['수정', '삭제'],
    contextualMenu: ['열기', '삭제'],
    onContextMenuBuildCallback: function (labels) {
      return labels.map(function (label, i) {
        return { type: 'PushItem', title: label, action: { callback: function () { console.log('메뉴', i); } } };
      });
    }
  }).inject(el);

  tile.getContent().setStyle('width', '100%');
  tile.addEventListener('StatusbarIconPointerDown', function (e) {
    console.log(e.options.iconIndex, e.options.icon);
  });
  tile.subtitle = '브라켓 (리비전 B)';
});
```

### 그리는 내용

| 키 | 화면 |
| --- | --- |
| `picture` | 그림 URL (CSS 배경). HTML 요소나 컨트롤도 됨 (`allowUnsafeHTMLContent` 가 `true` 일 때만) |
| `icon` | 제목 앞 작은 아이콘 ([아이콘](/controls/webux-controls#아이콘) 규칙) |
| `title` / `subtitle` / `description` | 제목 한 줄, 부제, 설명. 넘치면 말줄임 (줄 수는 표 아래 설명 참고) |
| `propertiesList` | 문자열 배열. 설명이 비어 있을 때 설명 자리에 표시 |
| `color` | 카드 왼쪽 가장자리의 색 띠. `''`, `'initial'` 이면 없음 |
| `badges` / `statusbarIcons` | 카드 아래쪽 상태 막대에 놓이는 아이콘 |
| `contextualMenu` | 비어 있지 않으면 메뉴 버튼(아래쪽 화살표 모양)이 생김 |

- 가로형 카드(`ResponsiveTileView`, `ResponsiveTextualTileView`)는 높이가 정해져 있어 제목, 부제, 설명을 합쳐 네 줄까지 표시합니다. 그래서 설명은 두 줄, 부제가 없으면 세 줄입니다. `propertiesList` 는 두 줄로 나열하고, 너비에 들어가지 않는 항목은 표시하지 않습니다 (ResponsiveTileView 는 260px 에서 2개, 540px 에서 4개).
- 세로형 카드(`ResponsiveThumbnailView`)는 내용에 맞춰 높이가 늘어나며, 설명과 `propertiesList` 를 13줄까지 표시합니다. `propertiesList` 는 한 줄에 하나씩입니다. 타일 목록의 셀일 때는 목록 옵션 `descriptionLinesNumber` (기본 7) 가 줄 수를 정합니다.
- `multipleTitleLineNumber: true` 면 긴 제목을 두 줄로 표시합니다. 부제나 설명이 없으면 제목이 그 자리까지 차지합니다.

`title` 은 툴팁으로도 쓰입니다. 다른 툴팁을 원하면 `customTooltip` 에 문자열이나 `DS/Core/TooltipModel` 객체를 줍니다. 전체 키와 메서드는 [API](/controls/api/collection-views#responsiveviewadaptor) 에 있습니다.

::: warning 기본은 HTML 로 해석합니다
`allowUnsafeHTMLContent` 기본값이 `true` 입니다. `title`, `subtitle`, `description`, `propertiesList`, `customTooltip` 에 사용자가 입력한 문자열(객체 이름, 설명)을 넣으면 그 안의 태그가 HTML 로 해석됩니다. ENOXIDCard, CompareCommon 은 `allowUnsafeHTMLContent: false` 를 줍니다. 항목별로 정하려면 `shouldCellAllowUnsafeHTMLContentFor: function (origin) { return origin === 'description'; }` 처럼 씁니다 (`origin` 은 `'picture'`, `'title'`, `'subtitle'`, `'description'`, `'propertiesList'`, `'customTooltip'`).
:::

::: warning 그림이 없으면 안내 문구가 나옵니다
`picture` 를 비우면 그림 자리에 `PLACE YOUR PNG PICTURE HERE` 가 표시됩니다. `ResponsiveTextualTileView` 도 같습니다. 행을 [서버 사이드 방식](/datagridview/server-side) 으로 불러오는 목록의 셀일 때만 비워 둡니다. 그림이 없는 객체에는 기본 이미지 URL 을 넣습니다. ENXDataGrid 는 `icon64x64ImageNotFound.png` 를 넣습니다.
:::

### 상태 막대 (statusbarIcons)

카드 아래쪽 막대에 아이콘을 최대 8개 놓습니다. 9번째부터는 표시하지 않습니다.

| 형태 | 예 |
| --- | --- |
| 아이콘 이름 | `'trash'` |
| 객체 | `{ icon: 'trash', label: '2', emphasize: 'error', tooltip: { shortHelp: '삭제' } }` |

- `statusbarIconsTooltips[i]` 는 i번째 아이콘의 툴팁입니다. 문자열을 주면 `shortHelp` 로 들어갑니다.
- `badges` 배열의 아이콘은 상태 아이콘 **뒤에** 이어서 놓입니다.
- 아이콘을 누르면 `StatusbarIconPointerDown` 이벤트가 발생합니다. `e.options` 는 `{ iconIndex, icon, text }` 입니다. 생성 옵션 `onStatusbarIconPointerDown: function (e) { ... }` 도 같은 이벤트 리스너로 등록됩니다.
- 놓을 아이콘이 없으면 상태 막대를 숨깁니다. 빈 막대를 남기려면 `emptyStatusbarVisibleFlag: true` 를 줍니다.

::: warning 단독 카드에서는 아이콘 객체의 callback 이 호출되지 않습니다
`{ icon, callback }` 의 `callback` 은 카드가 타일 목록의 셀일 때만 호출됩니다 (`cellInfos`, `clickedIconIndex` 를 넣어 호출). 단독 카드에서는 `StatusbarIconPointerDown` 으로 받습니다. 배지를 눌러도 같은 이벤트가 발생합니다. 배지는 상태 아이콘 뒤에 이어지므로 이때 `iconIndex` 는 상태 아이콘 개수 이상입니다. CfgAuthoringContextUX 는 `iconIndex < statusbarIcons.length` 일 때만 처리해 배지를 누른 것을 거릅니다.
:::

::: warning 배열은 새로 만들어 넣습니다
속성은 이전 값과 `!==` 로 비교해서 다를 때만 다시 그립니다. `tile.statusbarIcons.push('x')` 후 같은 배열을 다시 대입하면 화면이 바뀌지 않습니다. CfgAuthoringContextUX 도 배열을 복사해 `setProperties({ statusbarIcons: 새배열, statusbarIconsTooltips: 새배열 })` 로 넣습니다.
:::

`statusbarLabelsWidthRatios` 는 속성만 있고 화면에 반영되지 않습니다.

### 메뉴 (contextualMenu)

`contextualMenu` 에 문자열 배열(메뉴 라벨)을 주면 메뉴 버튼이 생깁니다. 버튼을 누르거나 카드를 우클릭하면 메뉴가 열립니다. 메뉴 항목은 `onContextMenuBuildCallback(labels)` 가 반환한 배열입니다. 항목 형식은 [메뉴](/controls/menu#항목) 에 있습니다 (DataGridView 의 [메뉴 항목](/datagridview/context-menu#메뉴-항목) 과 같음).

::: warning onContextMenuBuildCallback 이 없으면 메뉴가 동작하지 않습니다
콜백 없이 `contextualMenu` 만 주면 그 라벨로 항목은 생기지만, 누르면 콘솔에 `No action implemented on this context menu entry!` 오류만 출력됩니다.
:::

### 선택 표시와 크기

- 단독 카드는 눌러도 선택 상태가 바뀌지 않습니다. 체크박스도 목록의 셀일 때만 다중 선택에 쓰입니다. 선택 표시는 `highlight()` 로 켜고 `unhighlight()` 로 끄며, 지금 켜져 있는지는 `isHighlighted()` 로 확인합니다. CompareCommon 은 강조할 항목의 카드를 만든 직후 `highlight()` 를 호출합니다. `disabled` 면 `highlight()` 가 무시됩니다.
- `activate()` / `deactivate()` 는 현재 항목 표시를 켜고 끕니다. `activeFlag: true` 는 카드 왼쪽 위 모서리에 파란 삼각형을 표시합니다.
- 너비는 `tileWidth` / `thumbnailWidth` (px) 입니다. 허용 범위를 벗어난 값은 화면에 반영되지 않습니다. 부모 너비에 맞추려면 OOTB 앱처럼 `getContent().setStyle('width', '100%')` 를 호출합니다. 이때도 아래 표의 최대 너비는 넘지 않습니다.

| 컨트롤 | 너비 키 | 기본 | 허용 |
| --- | --- | --- | --- |
| ResponsiveTileView, ResponsiveTextualTileView | `tileWidth` | 260 | 260 ~ 540 |
| ResponsiveThumbnailView | `thumbnailWidth` | 200 | 150 ~ 420 |

### 직접 카드 만들기

ENORouteMgmt 의 TaskCustomTileView 처럼 `ResponsiveViewAdaptor.inherit({ name: '...', buildView: function () { ... } })` 로 카드를 직접 만들 수 있습니다. 부모가 쓰는 아래 요소와 메서드를 모두 갖춰야 합니다. 요소가 빠지면 `TypeError` 가 발생하고, 2025 에서는 메서드가 빠져도 마찬가지입니다.

- `buildView` 에서 만들 `this.elements`: `picture`, `checkbox`, `maincontent`, `titlebar`, `icon`, `title`, `subtitle`, `description`, `propertiesList`, `propertiesListFirstContainer`, `propertiesListSecondContainer`, `menu`, `statusbar`, `highlightBorder`, `color`. 만드는 방법은 ResponsiveTileView 의 `buildView` 를 참고합니다.
- 함께 정의할 메서드: 너비를 반환하는 `_getViewWidth`, `_getViewMinWidth`, `_getViewMaxWidth`, CSS 클래스 이름에 들어갈 문자열을 반환하는 `_getViewCssClassSuffix`.

가로형 카드에 요소를 몇 개 추가하는 정도면 `ResponsiveTileView.inherit({ ... })` 가 간단합니다. `buildView` 에서 `this._parent()` 를 먼저 호출해 원래 카드를 만든 뒤 요소를 추가합니다.

일반적인 상속 규칙은 [컨트롤 직접 만들기](/controls/webux-controls#컨트롤-직접-만들기) 에 있습니다.

## ResponsiveTileView

가로형 카드입니다. 왼쪽에 그림, 오른쪽에 제목, 부제, 설명(또는 속성 목록), 아래에 상태 막대가 있습니다. 이 컨트롤에만 있는 속성은 `tileWidth` 하나입니다. 나머지는 [카드 공통](#카드-공통-responsiveviewadaptor) 입니다.

CfgAuthoringContextUX 는 `picture`, `icon`, `customTooltip`, `title`, `multipleTitleLineNumber: false`, `subtitle`, `description`, `statusbarIcons`, `statusbarIconsTooltips`, `contextualMenu: []`, `onStatusbarIconPointerDown` 조합으로 세션 카드를 만듭니다. CompareCommon 은 `allowUnsafeHTMLContent: false` 와 `contextualMenu` + `onContextMenuBuildCallback` 을 써서 메뉴가 있는 비교 대상 카드를 만듭니다.

## ResponsiveThumbnailView

그림이 위에 크게 놓이는 세로형 카드입니다. 이 컨트롤에만 있는 속성은 `thumbnailWidth`, `progressValueData` 입니다.

```js
require(['DS/Controls/ResponsiveThumbnailView'], function (ResponsiveThumbnailView) {
  const card = new ResponsiveThumbnailView({
    picture: '../assets/part.png',
    title: 'PRT-0001 A.1',
    subtitle: '재질: 알루미늄',
    description: '설명',
    allowUnsafeHTMLContent: false,
    progressValueData: { progressValue: 40, emphasize: 'info', tooltipInfos: { shortHelp: '40%' } }
  }).inject(el);
  card.progressValueData = { progressValue: 80 };
});
```

- `progressValueData` 를 주면 부제와 설명 사이에 [ProgressBar](/controls/webux-controls#progressbar) 가 나옵니다. `progressValue` 는 0 이상의 숫자여야 합니다. 아니면 콘솔에 경고만 출력하고 막대의 값을 바꾸지 않습니다.
- 타일 목록 안에서는 목록 옵션 `useProgressBar: true` 일 때만 막대를 그립니다.
- ENOXIDCard 는 객체 카드의 그림 부분을 이 컨트롤로 만듭니다 (`picture`, `icon`, `title`, `multipleTitleLineNumber: false`, `allowUnsafeHTMLContent: false`, `subtitle`, `description`).

::: warning 제목 두 줄을 다시 한 줄로 되돌릴 수 없습니다
ResponsiveThumbnailView 의 `multipleTitleLineNumber` 는 `true` 로 바꿀 때만 반영됩니다. 이후 `false` 로 바꿔도 두 줄 그대로입니다. 처음 만들 때 정합니다.
:::

## ResponsiveTextualTileView

`ResponsiveTileView` 를 상속한 텍스트 위주의 카드입니다. 제목(28px)과 설명(19px)의 줄 높이가 큽니다. `multipleTitleLineNumber: true` 를 줘도 부제와 설명이 모두 있으면 제목은 한 줄입니다. 이 컨트롤에만 있는 속성은 없습니다. 주로 `ResponsiveLargeTextualTilesCollectionView` 의 셀로 쓰입니다.

## 트리 (TreeBase, TreeNodeBase)

`TreeBase` 는 트리 전체, `TreeNodeBase` 는 노드 하나입니다. UWA 방식 컨트롤이라 옵션은 생성자에서만 받고(안에 든 객체까지 기본값과 합쳐짐), 속성 대입 대신 메서드를 씁니다. 이벤트는 `tree.onNodeClick(fn)` 같은 구독 함수로 받습니다.

```js
require(['DS/Controls/TreeBase', 'DS/Controls/TreeNodeBase'], function (TreeBase, TreeNodeBase) {
  const tree = new TreeBase({
    roots: [
      { label: '조립품 A', children: [{ label: '부품 A-1' }, { label: '부품 A-2' }] }
    ]
  }).inject(el);

  const root = tree.getNthRoot(0);
  root.addChild(new TreeNodeBase({ label: '부품 A-3', data: { id: 'p3' } }));
  root.expand();

  tree.onNodeClick(function (node) {
    console.log(node.getLabel(), node.options.data);
  });
  tree.onPostExpand(function (info) {
    console.log('펼침', info.node.getLabel());
  });
});
```

### 노드 만들기

| 방법 | 하위 노드 |
| --- | --- |
| 생성자 `roots: [{ label, children: [...] }]` | `children` 에 든 옵션 객체도 모든 단계까지 노드로 만듦 |
| `tree.addRoot({ label })` | 루트 노드 하나를 만들고 반환함 |
| `node.addChild(new TreeNodeBase({ ... }), index?)` | 노드 하나를 추가. `index` 를 주면 그 위치에 삽입 |

::: warning addRoot 에 준 children 은 노드가 되지 않습니다
옵션 객체의 `children` 을 노드로 바꾸는 것은 생성자의 `roots` 처리뿐입니다. `tree.addRoot({ label: 'A', children: [{ label: 'B' }] })` 는 펼침 버튼만 있고 펼쳐도 비어 있는 루트를 만듭니다. 나중에 하위 노드를 추가할 때는 `addRoot` 로 루트를 받은 뒤 `addChild(new TreeNodeBase(...))` 를 호출합니다 (WebUtils, 3DPlayApp 의 통계 트리가 이 방식).
:::

::: warning addChildren 은 쓰지 않습니다
`node.addChildren(nodes)` 는 전달한 배열이 아니라 값이 없는 `this.children` 을 반복하려다 `TypeError` 가 발생합니다. 2026 도 같습니다. `addChild` 를 반복해서 호출합니다.
:::

- `children: []` (빈 배열) 을 준 노드는 하위가 없어도 펼침 버튼이 생깁니다. SceneGraphTree 는 `'__dummy__'` 노드 하나를 미리 넣어 두고, `node.onPreExpand(fn)` 에서 그것을 지운 뒤 실제 하위 노드를 추가하는 지연 로딩을 씁니다.
- `label` 은 HTML 로 들어갑니다 (`html: label`). 사용자 입력은 이스케이프해서 넣습니다.
- `icons: ['url', ...]` 는 라벨 앞 그림입니다. 바꿀 때는 `node.setIcon({ picture: 'url', iconID: 0 })` 입니다.

### 이벤트

트리의 구독 함수에 콜백을 전달합니다. 대부분 구독 토큰을 반환하지만 트리에는 해제 함수가 없습니다.

| 함수 | 시점 | 콜백 인자 |
| --- | --- | --- |
| `onNodeClick` / `onNodeDblClick` | 라벨 클릭 / 더블 클릭 | 노드 |
| `onPreExpand` / `onExpand` / `onPostExpand` | 펼치기 전 / 중 / 후 | `{ node }` |
| `onPreCollapse` / `onCollapse` / `onPostCollapse` | 접기 전 / 중 / 후 | `{ node }` |
| `onLabelChange` | `node.setLabel(text)` 를 호출할 때 | 새 라벨 |
| `onNodeDragStart` / `onNodeDragOver` / `onNodeDragLeave` | 끌기 시작 / 다른 노드 위를 지날 때 / 그 노드를 벗어날 때 | 시작은 끌고 있는 노드, 나머지는 마우스 아래의 노드 |
| `onNodePreDrop` / `onNodePostDrop` | 놓기 전 / 후 | 놓기 정보 (`info.from` 이 끌어 온 노드) |
| `onNodeDrop(fn)` | 놓을 때 기본 이동 대신 실행 | `this` 는 놓은 위치의 노드, 인자는 놓기 정보 |

전체 함수와 호출 순서는 [API](/controls/api/collection-views#treebase) 에 있습니다. 노드에도 `node.onPreExpand(fn)`, `onPostExpand`, `onPreCollapse`, `onPostCollapse` 가 있습니다. 이것은 구독이 아니라 **덮어쓰기** 입니다 (노드당 하나, `this` 가 노드, 인자 없음).

::: warning 트리 옵션 onClick 은 인자를 받지 못합니다
`new TreeBase({ onClick: fn })` 도 라벨 클릭에 호출되지만 `fn.apply(node, node, data)` 형태로 호출해 인자가 비어 있습니다. `this` 만 노드입니다. `onNodeClick` 을 씁니다.
:::

### 끌어 놓기와 라벨 편집

끌어 놓기와 라벨 편집은 트리 옵션 `isEditable` 에 설정 객체를 전달해 켭니다.

```js
const tree = new TreeBase({
  isEditable: { nodesAreDraggable: true }
}).inject(el);
```

- 다른 노드의 위쪽 1/3 에 놓으면 그 노드의 앞으로, 가운데면 하위로, 아래쪽이면 뒤로 옮깁니다. 가운데에 1초 동안 머무르면 그 노드를 펼칩니다. 이 동작은 끄거나 시간을 바꿀 수 없습니다.
- `onNodeDrop(fn)` 을 등록하면 기본 이동을 하지 않습니다. 서버에 먼저 반영하고 직접 `addChild` 할 때 씁니다.
- 라벨 편집은 `isEditable.switchToWriteView` / `switchToReadView` 에 `{ view: function (node) { return 요소; }, event: '이벤트 이름', callback }` 을 둘 다 줄 때만 켜집니다. 편집은 `switchToWriteView` 의 `callback` 안에서 `node.switchToWriteView()` 를 호출해야 시작되고, `callback` 이 없으면 `TypeError` 가 발생합니다. 자세한 키는 [API](/controls/api/collection-views#treenodebase) 에 있습니다.

### 펼치기, 찾기

- `node.expand(n)` 은 n 단계까지 펼칩니다 (기본 1). 이미 펼쳐진 노드에서는 무시됩니다. `collapse()` 는 하위 노드를 화면에서 제거합니다.
- `node.expandAll()` 은 이름과 달리 하위 두 단계까지만 펼칩니다. 끝까지 펼치려면 `expand(깊이)` 를 씁니다. 이미 펼쳐진 노드면 먼저 `collapse()` 를 호출합니다.
- `tree.search(text)` 는 라벨에 `text` 가 들어 있는 노드를 노랗게 표시합니다 (대소문자를 구분하지 않고, 루트 노드는 찾지 않음). 생성 옵션 `hasFilterBox: true` 면 트리 위에 이 함수를 쓰는 검색 입력란이 생깁니다.

::: warning 검색하기 전에 트리를 모두 펼칩니다
`search` 는 화면에 그려진 노드만 찾습니다. 한 번도 펼치지 않은 하위 노드가 있으면 `TypeError` 가 발생하고, 펼쳤다가 접은 노드는 찾아도 표시되지 않습니다. 루트마다 `expand(깊이)` 를 호출한 뒤 검색합니다. `require` 목록에는 `DS/Utilities/Css` 도 넣습니다. `search` 가 쓰는 모듈인데 TreeBase 가 불러오지 않아, 빠뜨리면 역시 `TypeError` 가 발생합니다.
:::

::: warning search 는 정규식으로 찾습니다
내부에서 `label.search(text)` 를 쓰므로 검색어가 정규식으로 해석됩니다. `.` 은 모든 글자와 일치하고, `(` 처럼 짝이 안 맞는 괄호를 넣으면 `SyntaxError` 가 발생합니다. 사용자 입력은 정규식 특수 문자를 이스케이프해서 전달합니다.
:::

- `node.getPath()` 는 루트를 뺀 라벨을 `'A > B > '` 처럼 이어 붙입니다 (끝에 `' > '` 가 남음). 접혀 있어 화면에 없는 노드의 라벨은 빠집니다.
- Shift 를 누른 채 휠을 굴리면 확대 / 축소됩니다 (`setZoomFactor`).

## Tree, TreeNode (3D 경로 트리)

`DS/Controls/Tree` 는 TreeBase 를 상속해 왼쪽 접이식 패널, 파란 선 테마, 3D 선택 연동을 추가한 트리입니다. 노드는 `TreeNode` (TreeNodeBase + `pathElement` 옵션) 입니다. SceneGraphTree 가 3D 장면 구조를 보여 줄 때 씁니다.

- 노드를 클릭하면 `{ pathElement }` 를 전역 선택 관리자 `DS/Selection/CSOManager`, `HSOManager` 에 넣습니다 (Ctrl 클릭은 추가 / 제거). 3D 와 상관없는 트리에 쓰면 전역 선택에 빈 경로가 들어가므로 `TreeBase` 를 씁니다.
- `new Tree()` 처럼 옵션 없이 만들면 `TypeError` 가 발생합니다. `new Tree({})` 로 만듭니다.
- `slideIn()` / `slideOut()` 으로 패널을 열고 닫으며, 그 시점은 `onPanelSlideIn(fn)` / `onPanelSlideOut(fn)` 콜백으로 받습니다.

## Tile

앞면(Primary)과 뒷면(Secondary)이 있는 카드입니다. ResponsiveTileView 와는 관계없습니다.

```js
require(['DS/Controls/Tile'], function (Tile) {
  const tile = new Tile({ effects: 'flip', button: true }).inject(el);
  tile.setPrimaryViewContent('<b>PRT-0001</b>');
  tile.setSecondaryViewContent('상세 정보');
  tile.toggleView();
});
```

- `effects` 는 `'flip'` (뒤집기), `'push-left:120px'`, `'push-right:50%'` (앞면을 밀어 뒷면을 보임) 입니다.
- `button: true` 면 `i` 버튼이 생기고, 누르면 `effects` 동작을 합니다. 코드에서 뒤집을 때는 `rotate()`, `toggleView()`, `displayPrimaryView()`, `displaySecondaryView()` 를, 밀 때는 `pushLeft()`, `pushRight()` 를 호출합니다.
- 내용은 HTML 로 들어갑니다. 메서드 전체는 [API](/controls/api/collection-views#tile) 에 있습니다.

::: warning setSecondaryViewContent 의 스타일은 앞면에 적용됩니다
`setSecondaryViewContent(html, styles)` 의 두 번째 인자는 뒷면이 아니라 앞면 요소에 적용됩니다. 뒷면 스타일은 `tile.getSecondaryView().setStyles(...)` 로 줍니다.
:::

## 옛 썸네일, 타일 (ThumbnailView, TileView)

`ViewBase` 를 상속한 UWA 방식 카드입니다. 옵션은 `size` (`'small'`, `'big'`), `menu`, `icon`, `color` 정도이고 내용은 `setTitle()`, `setSubtitle()`, `setDescription()`, `setPicture()` 로 넣습니다. ThumbnailView 는 `icon`, `color`, `menu` 옵션을 읽지 않으므로 아이콘과 색은 `setIcon()`, `setColor()` 로 넣습니다. 새 화면에는 [ResponsiveTileView](#responsivetileview) 계열을 씁니다.

```js
require(['DS/Controls/ThumbnailView'], function (ThumbnailView) {
  const thumb = new ThumbnailView({ size: 'small' }).inject(el);
  thumb.setTitle('최근 파일');
  thumb.setSubtitle('');
  thumb.setPicture('../assets/preview.png');
  thumb.onClick(function () {
    console.log('열기');
  });
});
```

- 클릭은 `onClick`, `onPictureClick`, `onTitleClick`, `onSubtitleClick`, `onDescriptionClick`, `onCartoucheClick` (제목, 부제, 설명이 놓인 영역 전체) 에 콜백을 전달해 받습니다. 콜백 인자로는 어느 카드인지 알 수 없습니다. 카드를 만드는 자리에서 콜백을 등록하고 그곳의 변수를 씁니다 (3DPlayApp 의 최근 파일 목록이 이 방식).
- 그림 안의 체크박스를 누르면 강조 표시가 켜지고 꺼집니다 (`highlight()` / `unhighlight()`).
- 카드를 단독으로 쓰면 `setTitle` 등은 값을 HTML 로 넣습니다.
- 옵션과 메서드: [ThumbnailView API](/controls/api/collection-views#thumbnailview), [TileView API](/controls/api/collection-views#tileview).

::: warning 처음부터 견본 문구가 들어 있습니다
부제에는 `Sous-titre`, TileView 설명에는 영문 견본 문장이 미리 들어 있습니다. 쓰지 않는 항목도 `setSubtitle('')`, `setDescription('')` 로 비웁니다. VCXWebGUI 는 `elements.subtitle.innerHTML = ''` 로 지웁니다.
:::

::: warning TileView 는 옵션 객체가 꼭 필요합니다
`new TileView()` 는 내부에서 `options.gridEngine` 을 읽다가 `TypeError` 가 발생합니다. `new TileView({})` 로 만듭니다. ThumbnailView 는 옵션 없이도 만들 수 있습니다.
:::

## 셀 전용 컨트롤 (TileCellView, ThumbnailCellView, ViewBase)

- `TileCellView`, `ThumbnailCellView` 는 `DS/Layouts/GridEngineCellAbstract` 를 상속한 셀입니다. 안에 TileView / ThumbnailView 를 만들고 그리드 엔진의 선택, 우클릭 메뉴(`onContextualEvent`, `onContextualMenuReady`)와 연결합니다. `DS/Tree/TileGridView`, `ThumbnailGridView` 가 행의 `label`, `subLabel`, `thumbnail`, `color`, `description`, `icons[0]`, 배지를 이 셀에 넣습니다.
- `ViewBase` 는 ThumbnailView, TileView 의 공통 부모입니다. 클릭 이벤트 연결은 하위 클래스가 하므로 ViewBase 만 단독으로 쓰면 클릭을 받지 못합니다.

## 2025 와 2026 차이

| 모듈 | 차이 |
| --- | --- |
| ResponsiveViewAdaptor, ResponsiveTileView, ResponsiveThumbnailView, ResponsiveTextualTileView | 2026 에서 ES class 로 다시 작성. 속성 이름, 기본값, 너비 범위, 이벤트는 같음 |
| Tile | id 를 `DS/Utilities/UUID` 로 만듦. 사용법은 같음 |
| TreeBase, TreeNodeBase, TreeNode, Tree | 같음 (`addChildren`, `search`, `onClick` 문제도 그대로) |
| ViewBase, ThumbnailView, TileView, 셀 | 같음 |

## 같이 보기

- [목록, 트리, 타일 뷰 API](/controls/api/collection-views)
- [WebUX 컨트롤](/controls/webux-controls)
- [트리 구조 (DataGridView)](/datagridview/tree)
- [데이터 (TreeDocument / TreeNodeModel)](/datagridview/api/data)
