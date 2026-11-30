define('DS/Recipes/gridDialog/gridDialog', [
  'UWA/Core',
  'DS/lodash-4.18.1/lodash',
  'DS/Windows/Dialog',
  'DS/Windows/ImmersiveFrame',
  'DS/Controls/Button',
  'DS/Controls/LineEditor',
  'DS/DataGridView/DataGridView',
  'DS/TreeModel/TreeDocument',
  'DS/TreeModel/TreeNodeModel'
], (UWA, _, Dialog, ImmersiveFrame, Button, LineEditor, DataGridView, TreeDocument, TreeNodeModel) => {
  'use strict';

  const FILTER_HEIGHT = 40;

  const open = (options) => new Promise((resolve, reject) => {
    const treeDocument = new TreeDocument();
    let rows = [];
    let picked;
    let closed = false;

    const fill = (text) => {
      const keyword = _.toLower(_.trim(text));
      treeDocument.prepareUpdate();
      treeDocument.empty();
      _.filter(rows, (row) => !keyword || _.some(options.columns, (column) => _.includes(_.toLower(_.toString(row[column.dataIndex])), keyword)))
        .forEach((row) => treeDocument.addRoot(new TreeNodeModel({ label: row[options.columns[0].dataIndex], grid: row })));
      treeDocument.pushUpdate();
    };

    const body = UWA.createElement('div', { styles: { position: 'relative', height: '100%' } });
    const gridArea = UWA.createElement('div', {
      styles: { position: 'absolute', top: options.filter ? FILTER_HEIGHT + 'px' : 0, left: 0, right: 0, bottom: 0 }
    }).inject(body);
    if (options.filter) {
      const finder = new LineEditor({ placeholder: _.isString(options.filter) ? options.filter : '' });
      finder.inject(UWA.createElement('div', { styles: { position: 'absolute', top: 0, left: 0, right: 0 } }).inject(body));
      finder.addEventListener('uncommittedChange', (e) => fill(e.options.uncommittedValue));
      finder.addEventListener('change', () => fill(finder.value));
    }

    const grid = new DataGridView({
      treeDocument: treeDocument,
      columns: options.columns,
      rowSelection: options.multiSelect ? 'multiple' : 'single',
      cellSelection: 'none'
    });
    grid.inject(gridArea);

    const okButton = new Button({
      label: options.okLabel || '확인',
      disabled: true,
      onClick: (e) => {
        picked = treeDocument.getSelectedNodes().map((node) => node.options.grid);
        if (options.onOk) {
          options.onOk(picked, e.dsModel.dialog);
        } else {
          e.dsModel.dialog.close();
        }
        if (!closed) {
          picked = undefined;
        }
      }
    });
    const updateOkButton = () => {
      okButton.disabled = treeDocument.getSelectedNodes().length === 0;
    };
    treeDocument.getXSO().onPostAdd(updateOkButton);
    treeDocument.getXSO().onPostRemove(updateOkButton);

    let viewport;
    try {
      viewport = widget.getViewportDimensions();
    } catch (e) {
      viewport = { width: widget.body.container.offsetWidth, height: widget.body.container.offsetHeight };
    }
    const frame = new ImmersiveFrame();
    frame.inject(document.body);
    const dialog = new Dialog({
      title: options.title,
      content: body,
      immersiveFrame: frame,
      modalFlag: true,
      width: options.width || Math.round(viewport.width * 0.8 > 800 ? 810 : viewport.width * 0.8),
      height: options.height || Math.round(viewport.height * 0.8),
      minWidth: 675,
      minHeight: 500,
      resizableFlag: true,
      buttons: {
        Ok: okButton,
        Cancel: new Button({
          label: options.cancelLabel || '취소',
          onClick: (e) => {
            if (options.onCancel) {
              options.onCancel(e.dsModel.dialog);
            } else {
              e.dsModel.dialog.close();
            }
          }
        })
      }
    });
    dialog.addEventListener('close', () => {
      closed = true;
      grid.destroy();
      _.defer(() => frame.destroy());
      resolve(picked);
    });

    grid.displayModalLoader();
    Promise.resolve(_.isFunction(options.rows) ? options.rows() : options.rows).then((result) => {
      rows = result || [];
      fill('');
      grid.removeModalLoader();
    }, (error) => {
      reject(error);
      dialog.close();
    });
  });

  return { open };
});
