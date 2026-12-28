# 객체 트리, 구조 트리 <Badge type="info" text="원본 분석" />

객체를 열면 왼쪽에 나오는 카테고리와, 하위 객체를 펼쳐 보는 구조 트리를 만드는 방법입니다. `type_` menu 를 처음 만드는 방법은 [객체 트리 menu](/ui-components/command-menu#객체-트리-menu-type-menu) 를 먼저 봅니다.

샘플: [07_tree.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/07_tree.mql), [XX_MyPartTree_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartTree_mxJPO.java)

| 이름 | 설명 | 만드는 곳 |
| --- | --- | --- |
| 카테고리 | 객체를 열었을 때 왼쪽에 나오는 화면 링크 (속성, BOM, 이력 ...). 하나가 command 하나 | `type_` menu 안의 command |
| 구조 트리 | 하위 객체를 단계별로 펼쳐 보는 트리. 카테고리와 같은 자리에 나오고 위쪽 버튼으로 둘을 바꿔 봄. 노드를 누르면 그 객체가 열림 | `type_` menu 의 `Structure Menu` setting |

## 카테고리 추가하기

```text
add command 'XX_MyPartDocuments'
    label   'emxXXMyApp.Command.Documents'
    href    '${COMMON_DIR}/emxIndentedTable.jsp?table=XX_MyPartDocuments&program=XX_MyPartUI:getRelatedDocuments'
    user    'all'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Target Location'  'content'
;
mod menu 'type_XX_MyPart' add command 'XX_MyPartDocuments';
```

`objectId` 는 트리가 붙여 주므로 `href` 에 적지 않습니다. 고친 뒤에는 화면 캐시를 다시 읽어야 보입니다. [서버 반영 절차](/deploy/)

## 숨기기, 표시 조건 정하기

| 하고 싶은 일 | 방법 |
| --- | --- |
| 이 타입에서만 빼기 | `mod menu 'type_XX_MyPart' remove command 'AEFHistory';` |
| 특정 role 에게만 보이기 | command 의 `user` |
| 권한이 있을 때만 보이기 | `setting 'Access Mask' 'modify'` |
| 상태나 속성값으로 정하기 | `setting 'Access Expression' 'current == Release'` |
| JPO 로 판단하기 | `Access Program`, `Access Function` |

command 의 조건은 카테고리에서도 툴바와 똑같이 동작합니다. 값의 자세한 뜻은 [settings 레퍼런스](/ui-components/settings#command) 에 있습니다. command 하나를 여러 menu 가 함께 쓰면 조건도 모든 menu 에 적용됩니다. 한 타입에서만 다르게 하려면 command 를 새로 만듭니다.

## 처음 열 카테고리 정하기

위에 있는 설정이 우선합니다.

| 순서 | 적는 곳 | 적는 내용 |
| --- | --- | --- |
| 1 | `emxTree.jsp` URL | `DefaultCategory=XX_MyPartBOM` |
| 2 | menu 의 setting | `setting 'Default Category' 'XX_MyPartBOM'` |
| 3 | menu 의 setting (JPO) | `Default Category Program`, `Default Category Function` |
| 4 | menu 의 `href` | 처음 열 화면의 URL. 위 셋이 모두 없을 때 쓰임 |

JPO 는 처음 열 카테고리의 command 이름을 반환합니다. 빈 문자열을 반환하면 menu 의 `href` 화면이 열립니다. 아래 예는 `Release` 상태일 때만 BOM 을 먼저 엽니다.

<<< @/../JPOSample/XX_MyPartTree_mxJPO.java#default{java}

## 다른 menu 쓰기

객체를 열 때 쓰는 menu 는 이 순서로 정해집니다.

1. URL 의 `treeMenu` 에 적은 menu
2. URL 에 `emxSuiteDirectory` 가 있으면, 그 앱의 properties 파일이 이 타입에 지정한 menu (예: Program Central 은 `type_Project` 대신 `PMCtype_Project`)
3. `Tree` menu 에 들어 있는 해당 타입의 심볼릭 이름(`type_타입`) menu. 없으면 상위 타입의 것
4. 기본 트리 `Default Tree`

2 번의 키는 `eServiceSuite앱이름.emxTreeAlternateMenuName.type_타입` 입니다. OOTB 타입의 `type_` menu 를 고쳤는데 화면이 그대로면 이 키가 있는지 봅니다.

같은 객체를 목적에 따라 다른 카테고리로 열려면 목록 열의 `href` 에 `treeMenu` 를 줍니다.

```text
${COMMON_DIR}/emxTree.jsp?treeMenu=XX_MyPartReviewTree
```

다른 URL 파라미터는 [emxTree.jsp](/ui-components/url-parameters#emxtree-jsp) 에 있습니다.

## 카테고리를 JPO 로 만들기

객체마다 카테고리의 개수나 이름이 다를 때 씁니다. setting `Dynamic Command Program` 과 `Dynamic Command Function` 에 JPO 이름과 메서드 이름을 적습니다.

| 적는 곳 | 만든 카테고리가 들어가는 자리 |
| --- | --- |
| `type_` menu | 적어 둔 command 들의 앞 |
| `type_` menu 안의 command | 그 command 자리. command 자신은 보이지 않음 |

아래 예는 연결된 문서의 타입마다 카테고리를 하나씩 만듭니다. 카테고리를 누르면 `docType` 이 URL 파라미터로 전달되므로, 목록 JPO 는 이 값과 타입이 같은 문서만 반환하면 됩니다.

<<< @/../JPOSample/XX_MyPartTree_mxJPO.java#dynamic{java}

`Children` 이라는 키에 목록을 담아 반환합니다. 목록의 Map 하나가 카테고리 하나입니다.

| 키 | 값 |
| --- | --- |
| `type` | `command` 또는 `menu`. 타입 이름이 아님 |
| `name` | 겹치지 않는 이름 |
| `label` | 화면에 표시할 라벨 |
| `roles` | `StringList`. 볼 수 있는 role 이름의 목록. 모두에게 보이려면 `all` 을 넣음 |
| `settings` | `HashMap`. command 의 setting 과 같음 |
| `href` | 열 화면. `${COMMON_DIR}` 대신 `../common/` 으로 적음 |
| `Children` | `type` 이 `menu` 일 때 안에 넣을 목록. 비어 있으면 menu 도 보이지 않음 |

`type`, `name`, `label`, `roles`, `settings` 는 **모두 넣습니다.** 하나라도 없으면 오류 없이 그 카테고리만 빠집니다. 이렇게 만든 카테고리에는 `Dynamic Command Program` 을 다시 쓸 수 없습니다. `objectId` 는 여기서도 지금 객체의 것이 자동으로 붙으므로, `href` 에 다른 객체의 `objectId` 를 적으면 값이 두 개가 됩니다.

## 구조 트리 만들기

JPO 를 `type_` menu 에 바로 적지 않습니다. 구조용 menu 를 하나 더 만들고, 그 안의 command 에 JPO 를 적습니다.

```text
type_XX_MyPart  (menu)
  └ setting 'Structure Menu' = XX_MyPartStructureMenu  (menu)
       └ XX_MyPartStructureTree  (command, 구조 하나)
            ├ setting 'Structure Program'  = XX_MyPartTree
            └ setting 'Structure Function' = getChildParts
```

```text
add command 'XX_MyPartStructureTree'
    label   'emxXXMyApp.Command.Structure'
    user    'all'
    setting 'Registered Suite'   'XXMyApp'
    setting 'Structure Program'  'XX_MyPartTree'
    setting 'Structure Function' 'getChildParts'
;
add menu 'XX_MyPartStructureMenu'
    setting 'Registered Suite' 'XXMyApp'
    command 'XX_MyPartStructureTree'
;
mod menu 'type_XX_MyPart' add setting 'Structure Menu' 'XX_MyPartStructureMenu';
```

JPO 는 **바로 아래 한 단계만** 반환합니다. 사용자가 노드를 펼치면 그 객체의 id 로 다시 호출됩니다.

<<< @/../JPOSample/XX_MyPartTree_mxJPO.java#structure{java}

| Map 의 키 | 뜻 |
| --- | --- |
| `id` | 객체 id. **필수** |
| `id[connection]` | 연결 id |
| `name` | 객체 이름. 노드를 정렬하는 기준이므로 함께 넣음 |
| `type` | 객체 타입. 없으면 트리가 서버에서 다시 조회하므로 함께 넣음 |
| `treeMenu` | 이 노드의 라벨을 다른 menu 의 `label` 로 만들 때 그 menu 이름 |

- 노드는 이름 순서로 놓입니다. JPO 에서 정렬한 순서는 남지 않습니다.
- 노드의 라벨은 그 객체 타입의 `type_` menu `label` 을 따릅니다. `label` 이 비어 있으면 객체 이름입니다.
- 구조용 menu 에 command 를 여러 개 넣으면 사용자가 볼 구조를 드롭다운에서 고릅니다. 드롭다운의 라벨은 command 의 `label` 입니다.
- command 에 `setting 'ShowParentHierarchy' 'true'` 를 주면 하위 객체 대신 상위 객체를 위에 펼쳐 보여 줍니다. 이때 JPO 는 상위 객체를 맨 위부터 차례로, 단계를 `level` 키(`1`, `2` ...)에 넣어 반환합니다.

## 트리 맨 위 라벨과 헤더

| 하고 싶은 일 | menu 에 적는 것 |
| --- | --- |
| 이름 대신 Title 보이기 | `label '$<attribute[attribute_Title].value>'` |
| 라벨을 JPO 로 만들기 | `Label Program`, `Label Function`. `String` 을 반환함. 빈 값이면 오류 |
| 헤더의 상태 숨기기 | `setting 'Header Lifecycle' 'hide'` |
| 헤더의 설명 숨기기 | `setting 'Header Description' 'hide'` |

## 화면에서 트리 새로 고침

객체를 만들거나 지운 JSP 는 구조 트리도 함께 고쳐야 합니다. 함수는 맨 위 창에 있으므로 `getTopWindow()` 로 호출합니다.

```js
const topWindow = getTopWindow();
topWindow.addStructureTreeNode(newId, parentId);
topWindow.changeObjectLabelInTree(objectId, 'New Name');
topWindow.deleteObjectFromTrees(objectId, false);
```

| 하고 싶은 일 | 함수 |
| --- | --- |
| 구조 트리에 노드 추가 | `addStructureTreeNode(새 id, 부모 id)` |
| 노드 제거 (화면 위쪽 이동 경로에서도 제거) | `deleteObjectFromTrees(id, false)` |
| 노드 라벨 바꾸기 | `changeObjectLabelInTree(id, 새 라벨)` |
| 개정 등으로 달라진 id 반영 | `changeObjectIDInTree(예전 id, 새 id)` |
| 카테고리 목록 다시 읽기 | `emxUICategoryTab.reloadTabs()` |
| 지금 열린 카테고리 화면만 다시 읽기 | `refreshTreeDetailsPage()` |
| 구조 트리를 서버에서 다시 읽기 | 아래 코드 |

```js
const tree = getTopWindow().objStructureFancyTree;
if (tree && tree.isActive) {
    tree.destroy();
    tree.init();
}
```

- 이름이 비슷한 `refreshStructureTree()` 는 서버를 다시 읽지 않고 브라우저가 이미 가진 내용으로 트리를 다시 그립니다. 다른 곳에서 바뀐 구조는 나타나지 않습니다.
- `addStructureTreeNode` 는 부모 노드가 이미 트리에 나와 있어야 합니다. 없으면 스크립트 오류가 발생하고 노드도 추가되지 않습니다.
- `addDetailsTreeNode`, `addContextTreeNode` 는 호출해도 아무 일도 하지 않습니다. 예전 코드에 남아 있으면 지워도 됩니다.
- 새로 만든 객체를 바로 열려면 트리를 고치는 대신 생성 화면에 `submitAction=treeContent` 를 줍니다.

슬라이드인은 트리와 같은 창에 열리므로 `getTopWindow()` 를 그대로 씁니다. 팝업은 창이 따로 있으므로 `getTopWindow().getWindowOpener().getTopWindow()` 로 원래 창을 찾습니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 카테고리를 추가했는데 보이지 않음 | 화면 캐시를 다시 읽지 않았거나, command 의 `user` 나 표시 조건에 맞지 않거나, 그 객체가 이 `type_` menu 가 아닌 다른 menu 로 열림([다른 menu 쓰기](#다른-menu-쓰기)) |
| 새 타입인데 다른 타입의 카테고리가 나옴 | `Tree` menu 에 타입 심볼릭 이름(`type_새타입`)의 menu 를 넣지 않아 상위 타입의 menu 가 열림 |
| 카테고리를 다시 눌러도 예전 내용이 보임 | 최근에 연 카테고리 몇 개(PC 는 기본 5 개)는 화면을 그대로 두었다가 다시 보여 줌. 새로 고침 버튼을 누르거나 `refreshTreeDetailsPage()` 를 호출함 |
| 구조 트리가 비어 있음 | JPO 에서 예외가 남. 화면에는 빈 트리만 보이므로 서버 로그를 확인함 |
| 구조 트리가 아예 없음 | `Structure Program` 을 `type_` menu 에 바로 적음. `Structure Menu` 로 지정한 menu 안의 command 에 적어야 함 |
| JPO 로 만든 카테고리 몇 개만 빠짐 | Map 에 `type`, `name`, `label`, `roles`, `settings` 중 빠진 키가 있음 |
