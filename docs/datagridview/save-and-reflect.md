# 저장 후 화면 반영 <Badge type="tip" text="로컬 실행 확인" />

서버 저장이 끝난 뒤 그리드에 반영할 때는 **행(TreeNodeModel)의 값을 바꾸면 됩니다.** 그리드를 다시 만들거나 새로고침할 필요는 없습니다. 행 값이 바뀌면 그리드가 자동으로 다시 그립니다.

아래 예제에서 `saveToServer(...)` 는 이미 갖고 있는 저장 함수이고 Promise 를 반환한다고 가정합니다.

샘플: [09_save.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/09_save.html) (가짜 저장 함수로 셀 단위 저장, 모아서 저장, 저장 실패를 재현)

## 응답 값으로 행 값 바꾸기

```js
saveToServer(payload).then(function (result) {
  node.updateOptions({ grid: { title: result.title, revision: result.revision, modified: result.modified } });
});
```

- 값 하나만 바꿔도 그 행의 셀을 모두 다시 그립니다. 같은 행의 다른 셀에 입력 중이던 내용은 그대로 남습니다.
- 트리 컬럼(`dataIndex: 'tree'`) 값은 `node.updateOptions({ label: result.name })` 또는 `node.setLabel(result.name)` 으로 바꿉니다.

## 셀 편집 → 저장 → 반영, 실패하면 되돌리기

컬럼에 `setCellValue` 를 넣으면 편집 값을 데이터에 넣는 과정을 직접 처리할 수 있습니다.

```js
{
  text: '품명', dataIndex: 'title', editableFlag: true,
  setCellValue: function (cellInfos, newValue) {
    const node = cellInfos.nodeModel;
    const oldValue = cellInfos.cellModel;
    node.updateOptions({ grid: { title: newValue } });
    saveToServer({ id: node.options.grid.id, title: newValue })
      .then(function (result) {
        node.updateOptions({ grid: { title: result.title, modified: result.modified } });
        node.setValuesAsReference();
      })
      .catch(function () {
        node.updateOptions({ grid: { title: oldValue } });
        node.setValuesAsReference();
      });
  }
}
```

- `cellInfos.cellModel` 은 바뀌기 전 값입니다.
- 첫 번째 `updateOptions` 는 서버 응답을 기다리지 않고 화면부터 바꿉니다. 응답이 온 뒤에 바꾸려면 이 줄을 빼면 됩니다.

::: tip setValuesAsReference() 를 호출하는 이유
`setCellValue` 를 쓰면 그리드가 그 셀의 원래 값을 따로 보관합니다 (`setReferenceValue`). 그리드 옵션이 `showModelChangesFlag: true` 면 셀에 원래 값이 새 값과 함께 표시됩니다. 저장이 끝나면 `setValuesAsReference()` 로 보관한 값을 지웁니다.

보관한 값은 `getReferenceValues()` 로 읽습니다. `setCellValue` 컬럼에서 고친 것은 `getChangeStates()` 와 `hasPendingChanges()` 에 변경으로 잡히지 않습니다.
:::

## 여러 행을 한꺼번에 반영

```js
saveToServer(rows).then(function (results) {
  const nodeById = {};
  treeDocument.getAllDescendants().forEach(function (node) {
    nodeById[node.options.grid.id] = node;
  });
  treeDocument.prepareUpdate();
  results.forEach(function (r) {
    const node = nodeById[r.id];
    if (node) {
      node.updateOptions({ grid: r });
    }
  });
  treeDocument.pushUpdate();
});
```

- `prepareUpdate()` 와 `pushUpdate()` 로 감싸면 화면을 한 번만 다시 그립니다.
- 서버 ID 는 컬럼이 없어도 `grid` 안에 넣어 둘 수 있습니다 (예: `grid: { id: 'xxx', ... }`).

## 행 추가, 삭제 반영

```js
treeDocument.addRoot(new TreeNodeModel({ label: result.name, grid: { id: result.id, title: result.title } }));
parentNode.addChild(new TreeNodeModel({ label: result.name, grid: { id: result.id } }));
node.remove();
```

`node.remove()` 는 최상위 행에도 쓸 수 있습니다.

## 편집을 모아서 한 번에 저장 (변경 트랜잭션 모드)

"저장" 버튼을 누를 때까지 편집을 모아 두는 화면에 씁니다. TreeDocument 가 바뀐 행과 원래 값을 보관합니다.

```js
treeDocument.setUseChangeTransactionMode(true);
const grid = new DataGridView({ treeDocument: treeDocument, columns: columns, showModelChangesFlag: true });

function handleSave() {
  if (!treeDocument.hasPendingChanges()) {
    return;
  }
  const changed = treeDocument.getAllDescendants().filter(function (node) {
    return node.getChangeStates() !== WUXModelChangeStates.Unchanged;
  });
  saveToServer(changed.map(function (node) { return node.options.grid; }))
    .then(function (results) {
      treeDocument.prepareUpdate();
      results.forEach(function (r, i) {
        changed[i].updateOptions({ grid: r });
      });
      treeDocument.pushUpdate();
      treeDocument.acceptChanges();
    })
    .catch(function () {
      treeDocument.cancelChanges();
    });
}
```

이 예제는 셀 값만 고치는 화면을 가정했습니다.

- 행을 추가하거나 삭제하는 화면이면 [행의 변경 상태](#행의-변경-상태) 로 추가, 수정, 삭제할 행을 나눠 보냅니다.
- 트리 컬럼 값(`label`)은 `grid` 에 없습니다. 이 값도 저장하려면 따로 넣습니다.
- 저장에 실패하면 사용자가 고친 값을 모두 되돌립니다. 고친 값을 남겨 두려면 `cancelChanges()` 를 호출하지 않습니다.

| 함수 | 대상 | 설명 |
| --- | --- | --- |
| `setUseChangeTransactionMode(true)` | TreeDocument | 변경 기록 시작 |
| `hasPendingChanges()` | TreeDocument | 저장 안 된 변경이 있는지 |
| `getChangeStates()` | TreeNodeModel | 이 행의 변경 상태. 아래 "행의 변경 상태" 참고 |
| `getReferenceValues()` | TreeNodeModel | 바뀐 키의 원래 값 |
| `acceptChanges()` | TreeDocument | 지금 값을 확정. "변경됨" 표시를 지우고, 삭제 표시된 행은 실제로 제거 |
| `cancelChanges()` | TreeDocument | 원래 값으로 되돌리고, 추가했던 행은 제거 |
| `setValuesAsReference()` | TreeDocument / TreeNodeModel | 지금 값을 원래 값으로 삼음 (변경 표시만 지움) |
| `resetToReferenceValues()` | TreeDocument / TreeNodeModel | 값만 원래대로 되돌림 |

::: warning 순서가 중요합니다
이 모드에서는 `updateOptions` 로 바꾼 값도 "변경됨" 으로 기록됩니다. 서버 응답 값을 먼저 반영한 뒤에 `acceptChanges()` 를 호출해야 합니다.
:::

### 행의 변경 상태

`node.getChangeStates()` 는 전역 `WUXModelChangeStates` 의 비트 값을 반환합니다. 한 행이 여러 상태를 같이 가질 수 있으므로(추가한 행을 다시 고친 경우 등) `&` 로 확인합니다.

```js
const isRemoved = (node.getChangeStates() & WUXModelChangeStates.NodeToBeRemoved) !== 0;
```

| 값 | 뜻 | `acceptChanges()` | `cancelChanges()` |
| --- | --- | --- | --- |
| `Unchanged` | 변경 없음 | - | - |
| `AttributesChanged` | 셀 값이 바뀜. 원래 값은 `getReferenceValues()` | 지금 값을 확정 | 원래 값으로 되돌림 |
| `NodeAdded` | 새로 추가한 행 | 행은 남기고 표시만 지움 | 행 제거 |
| `NodeToBeRemoved` | 삭제 표시된 행 | 행을 실제로 제거 | 삭제 표시 해제 |

::: warning 이 모드에서 node.remove() 는 바로 지우지 않습니다
변경 트랜잭션 모드가 켜져 있으면 `node.remove()` 는 행에 삭제 표시(`NodeToBeRemoved`)만 하고 화면에 남겨 둡니다. 실제로 없어지는 것은 `acceptChanges()` 때입니다. 서버에 보낼 때 삭제할 행과 수정할 행을 나눠서 모아야 합니다.
:::

::: warning 모드를 켜는 시점
처음 데이터를 넣은 **뒤에** `setUseChangeTransactionMode(true)` 를 켭니다. 먼저 켜면 처음 넣는 행이 모두 "추가된 행" 으로 기록됩니다.
:::

## 주의: 이벤트 안에서 저장하지 않기

`treeDocument.onNodeModelUpdate(...)` 안에서 서버에 저장하고 결과를 다시 `updateOptions` 로 반영하면, 그 반영이 같은 이벤트를 또 발생시킵니다. `updateOptions` 는 값이 같아도 알림을 보내므로 끝없이 반복될 수 있습니다.

셀 단위로 저장하려면 위의 `setCellValue` 방식을 쓰세요.
