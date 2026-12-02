define('DS/Recipes/gridDialog/gridDialog', [
  'UWA/Core',
  'DS/Windows/Dialog',
  'DS/Windows/ImmersiveFrame',
  'DS/Controls/Button',
  'DS/DataGridView/DataGridView',
  'DS/TreeModel/TreeDocument',
  'DS/TreeModel/TreeNodeModel'
], (UWA, Dialog, ImmersiveFrame, Button, DataGridView, TreeDocument, TreeNodeModel) => {
  'use strict';

  const open = ({ title, columns, rows, onOk, onCancel, width, height, minWidth, minHeight }) => {
    const treeDocument = new TreeDocument();
    treeDocument.prepareUpdate();
    rows.forEach((row) => treeDocument.addRoot(new TreeNodeModel({ grid: row })));
    treeDocument.pushUpdate();

    const content = UWA.createElement('div', { styles: { position: 'relative', height: '100%' } });
    const grid = new DataGridView({ treeDocument, columns, cellSelection: 'none' });
    grid.inject(content);

    const frame = new ImmersiveFrame();
    frame.inject(document.body);
    const view = widget.getViewportDimensions();
    const dialog = new Dialog({
      title,
      content,
      immersiveFrame: frame,
      modalFlag: true,
      width: width ?? Math.min(view.width * 0.8, 810),
      height: height ?? view.height * 0.8,
      minWidth: minWidth ?? Math.min(675, width ?? 675),
      minHeight: minHeight ?? Math.min(500, height ?? 500),
      resizableFlag: true,
      buttons: {
        Ok: new Button({ label: '확인', onClick: () => onOk(treeDocument.getSelectedNodes().map((node) => node.options.grid), dialog) }),
        Cancel: new Button({ label: '취소', onClick: () => onCancel(dialog) })
      }
    });
    dialog.addEventListener('close', () => {
      grid.destroy();
      frame.destroy();
    });
  };

  return { open };
});
