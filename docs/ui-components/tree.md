# 객체 트리, 구조 트리 <Badge type="info" text="원본 분석" />

객체를 열면 보이는 왼쪽 카테고리와, 객체 사이의 구조를 펼쳐 보는 구조 트리를 만드는 방법입니다. `type_` menu 를 처음 만드는 방법은 [객체 트리 menu](/ui-components/command-menu#객체-트리-menu-type-menu) 를 먼저 봅니다.

샘플: [07_tree.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/07_tree.mql), [XX_MyPartTree_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartTree_mxJPO.java)

| 이름 | 무엇 | 만드는 곳 |
| --- | --- | --- |
| 카테고리 | 객체 하나의 화면 목록 (속성, BOM, 이력 ...) | `type_` menu 안의 command |
| 구조 트리 | 객체 아래에 달린 객체들. 누르면 그 객체로 옮겨 감 | `type_` menu 의 `Structure Menu` setting |

## 카테고리 하나 더하기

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

## 숨기기, 조건 걸기

| 하고 싶은 일 | 방법 |
| --- | --- |
| 이 타입에서만 빼기 | `mod menu 'type_XX_MyPart' remove command 'AEFHistory';` |
| 특정 role 에게만 | command 의 `user` |
| 권한이 있을 때만 | `setting 'Access Mask' 'modify'` |
| 상태나 속성으로 | `setting 'Access Expression' 'current == Release'` |
| JPO 로 판단 | `Access Program`, `Access Function` |

command 의 조건은 카테고리에서도 툴바와 똑같이 동작합니다. 값의 자세한 뜻은 [settings 레퍼런스](/ui-components/settings#command) 에 있습니다. 같은 command 를 여러 menu 가 함께 쓰면 조건은 모든 곳에 걸립니다. 한 타입에서만 다르게 하려면 command 를 새로 만듭니다.

## 처음 열 카테고리 정하기

위에 있는 것이 이깁니다.

| 순서 | 어디에 | 예 |
| --- | --- | --- |
| 1 | `emxTree.jsp` URL | `DefaultCategory=XX_MyPartBOM` |
| 2 | menu setting | `setting 'Default Category' 'XX_MyPartBOM'` |
| 3 | menu setting (JPO) | `Default Category Program`, `Default Category Function` |
| 4 | menu 의 `href` | 위가 모두 없을 때 |

JPO 는 command 이름을 돌려줍니다. 빈 글자를 돌려주면 `href` 화면이 열립니다. 아래 예는 `Release` 상태일 때만 BOM 을 먼저 엽니다.

<<< @/../JPOSample/XX_MyPartTree_mxJPO.java#default{java}

## 다른 menu 쓰기

`type_` menu 는 이 순서로 정해집니다.

1. URL 의 `treeMenu` 에 적은 menu
2. `Tree` menu 에 들어 있는 `type_타입` menu. 없으면 상위 타입의 것
3. 기본 트리 `Default Tree`

같은 객체를 목적에 따라 다르게 보이고 싶을 때 목록 열의 `href` 에 `treeMenu` 를 줍니다.

```text
${COMMON_DIR}/emxTree.jsp?treeMenu=XX_MyPartReviewTree
```

다른 URL 파라미터는 [emxTree.jsp](/ui-components/url-parameters#emxtree-jsp) 에 있습니다.

## 카테고리를 JPO 로 만들기

객체마다 카테고리의 개수나 이름이 다를 때 씁니다. `Dynamic Command Program`, `Dynamic Command Function` 을 걸면 됩니다.

| 거는 곳 | 만든 카테고리가 들어가는 자리 |
| --- | --- |
| `type_` menu | 적어 둔 command 들의 앞 |
| `type_` menu 안의 command | 그 command 자리. command 자신은 보이지 않음 |

아래 예는 연결된 문서의 타입마다 카테고리를 하나씩 만듭니다. 누른 타입은 `docType` 으로 목록 JPO 에 넘어가므로, 목록 JPO 가 이 값으로 거르게 합니다.

<<< @/../JPOSample/XX_MyPartTree_mxJPO.java#dynamic{java}

`Children` 이라는 키에 목록을 담아 돌려줍니다. 목록의 Map 하나가 카테고리 하나입니다.

| 키 | 값 |
| --- | --- |
| `type` | `command` 또는 `menu` |
| `name` | 겹치지 않는 이름 |
| `label` | 보일 글자 |
| `roles` | `StringList`. 모두에게 보이면 `all` |
| `settings` | `HashMap`. command 의 setting 과 같음 |
| `href` | 열 화면. `${COMMON_DIR}` 대신 `../common/` 으로 적음 |
| `Children` | `type` 이 `menu` 일 때 안에 넣을 목록. 비어 있으면 menu 도 보이지 않음 |

`type`, `name`, `label`, `roles`, `settings` 는 **모두 넣습니다.** 하나라도 없으면 오류 없이 그 카테고리만 빠집니다. 만든 카테고리에 다시 `Dynamic Command Program` 을 걸 수는 없습니다. `objectId` 는 여기서도 지금 객체의 것이 자동으로 붙으므로, `href` 에 다른 객체의 `objectId` 를 적으면 값이 두 개가 됩니다.

## 구조 트리 만들기

`type_` menu 에 바로 JPO 를 거는 것이 아니라, 구조용 menu 를 하나 더 만들어 연결합니다.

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

JPO 는 **바로 아래 한 단계만** 돌려줍니다. 사용자가 노드를 펼치면 그 객체의 id 로 다시 불립니다.

<<< @/../JPOSample/XX_MyPartTree_mxJPO.java#structure{java}

| 행의 키 | 뜻 |
| --- | --- |
| `id` | 객체 id. **꼭 있어야 함** |
| `id[connection]` | 연결 id |
| `type`, `name` | 없으면 트리가 다시 조회하므로 함께 넣는 편이 빠름 |
| `treeMenu` | 이 노드만 다른 menu 로 열 때 |

- 노드는 이름 순서로 놓입니다. JPO 에서 정렬한 순서는 남지 않습니다.
- 노드의 글자는 그 객체 타입의 `type_` menu `label` 을 따릅니다. menu 가 없으면 이름입니다.
- 구조용 menu 에 command 를 여러 개 넣으면 사용자가 볼 구조를 목록에서 고릅니다. 목록의 글자는 command 의 `label` 입니다.
- 첫 command 에 `setting 'ShowParentHierarchy' 'true'` 를 주면 상위 객체 쪽도 보여 줍니다.

## 트리 맨 위 글자와 머리글

| 하고 싶은 일 | menu 에 적는 것 |
| --- | --- |
| 이름 대신 Title 보이기 | `label '$<attribute[attribute_Title].value>'` |
| JPO 로 만들기 | `Label Program`, `Label Function`. `String` 을 돌려줌. 빈 값이면 오류 |
| 머리글의 상태 숨기기 | `setting 'Header Lifecycle' 'hide'` |
| 머리글의 설명 숨기기 | `setting 'Header Description' 'hide'` |

## 화면에서 트리 새로 고침

객체를 만들거나 지운 JSP 에서 트리도 맞춰 줍니다. 함수는 맨 위 창에 있으므로 `getTopWindow()` 로 부릅니다.

```js
const top = getTopWindow();
top.addStructureTreeNode(newId, parentId);
top.changeObjectLabelInTree(objectId, 'New Name');
top.deleteObjectFromTrees(objectId, false);
```

| 하고 싶은 일 | 함수 |
| --- | --- |
| 구조 트리에 노드 추가 | `addStructureTreeNode(새 id, 부모 id)` |
| 노드 빼기 (방문 경로에서도 빠짐) | `deleteObjectFromTrees(id, false)` |
| 노드 글자 바꾸기 | `changeObjectLabelInTree(id, 글자)` |
| 개정 등으로 id 가 바뀌었을 때 | `changeObjectIDInTree(예전 id, 새 id)` |
| 카테고리 목록 다시 읽기 | `emxUICategoryTab.reloadTabs()` |
| 가운데 화면만 다시 읽기 | `refreshTreeDetailsPage()` |
| 구조 트리를 서버에서 다시 읽기 | 아래 코드 |

```js
const tree = getTopWindow().objStructureFancyTree;
if (tree && tree.isActive) {
    tree.destroy();
    tree.init();
}
```

- 이름이 비슷한 `refreshStructureTree()` 는 브라우저가 이미 가진 내용으로 다시 그립니다. 다른 곳에서 바뀐 구조는 나타나지 않습니다.
- `addStructureTreeNode` 는 부모 노드가 트리에 이미 보일 때만 붙습니다.
- `addDetailsTreeNode`, `addContextTreeNode` 는 불러도 아무 일도 하지 않습니다. 예전 코드에 남아 있으면 지워도 됩니다.
- 새로 만든 객체를 바로 열려면 트리를 고치는 대신 생성 화면에 `submitAction=treeContent` 를 줍니다.

팝업이나 슬라이드인에서 부를 때는 트리가 있는 창이 다를 수 있습니다. 팝업에서는 `getTopWindow().getWindowOpener().getTopWindow()` 로 원래 창을 찾습니다.

## 자주 하는 실수

| 증상 | 볼 곳 |
| --- | --- |
| 카테고리를 넣었는데 안 보임 | 화면 캐시를 다시 읽었는지, command 의 `user` 와 조건, 그 객체가 정말 이 `type_` menu 를 쓰는지 |
| 새 타입인데 엉뚱한 카테고리가 나옴 | `Tree` menu 에 `type_새타입` 을 넣었는지. 없으면 상위 타입의 menu 가 열림 |
| 카테고리를 다시 눌러도 예전 내용 | 최근에 연 카테고리 몇 개(PC 는 기본 5 개)는 화면을 그대로 두었다가 다시 보여 줌. 새로 고침 단추를 누르거나 `refreshTreeDetailsPage()` |
| 구조 트리가 비어 있음 | JPO 에서 예외가 나도 화면에는 빈 목록만 보임. 서버 로그를 봄 |
| 구조 트리가 아예 없음 | `Structure Program` 을 `type_` menu 에 바로 적지 않았는지. `Structure Menu` 안의 command 에 적음 |
| JPO 카테고리 몇 개만 빠짐 | 위의 꼭 넣을 키 다섯 개 |
