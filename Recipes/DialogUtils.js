/**
 * 다이얼로그 보조 함수 모음.
 *
 * DS/Windows/Dialog 로 창을 띄울 때 되풀이되는 처리(ImmersiveFrame 을 붙이고 닫힐 때 제거하기, 모달,
 * 확인 / 취소 버튼)를 묶는다.
 *
 * - 창은 자동으로 닫히지 않는다. onOk 안에서 dialog.close() 를 호출한다. onCancel 을 넣지 않으면 취소 버튼가 창을 닫는다.
 * - Enter 는 확인 버튼를, Esc 는 취소 버튼를 누른다. 제목줄 X 는 onCancel 없이 바로 닫는다.
 *
 * @module DS/Recipes/DialogUtils
 */
define('DS/Recipes/DialogUtils', [
  'UWA/Core',
  'DS/Windows/Dialog',
  'DS/Windows/ImmersiveFrame',
  'DS/Controls/Button',
  'DS/DataGridView/DataGridView',
  'DS/TreeModel/TreeDocument',
  'DS/TreeModel/TreeNodeModel'
], (UWA, Dialog, ImmersiveFrame, Button, DataGridView, TreeDocument, TreeNodeModel) => {
  'use strict';

  const close = (dialog) => dialog.close();

  /**
   * 확인 / 취소 버튼가 있는 모달 창을 연다.
   * @param {Object} options onOk, onCancel 을 뺀 나머지(title, content, width, height, resizableFlag ...)는 Dialog 옵션으로 그대로 전달한다
   * @param {string} options.title 제목
   * @param {HTMLElement} options.content 내용 요소. width, height 를 주지 않으면 창이 이 요소 크기에 맞춰진다
   * @param {function(Dialog)} options.onOk 확인 버튼를 누를 때
   * @param {function(Dialog)} [options.onCancel] 취소 버튼를 누를 때. 없으면 창을 닫는다
   * @returns {Dialog}
   */
  const open = ({ onOk, onCancel = close, ...dialogOptions }) => {
    const frame = new ImmersiveFrame();
    frame.inject(document.body);
    const dialog = new Dialog({
      immersiveFrame: frame,
      modalFlag: true,
      buttons: {
        Ok: new Button({ label: '확인', onClick: () => onOk(dialog) }),
        Cancel: new Button({ label: '취소', onClick: () => onCancel(dialog) })
      },
      ...dialogOptions
    });
    dialog.addEventListener('close', () => frame.destroy());
    return dialog;
  };

  /**
   * 메시지를 보여 주고 확인 / 취소를 묻는다. 크기는 OOTB 확인 창과 같은 500 x 200 이다.
   * @param {Object} options message 를 뺀 나머지는 open 과 같다
   * @param {string} options.title 제목
   * @param {string} options.message 보여 줄 메시지. HTML 로 해석하지 않고, 줄바꿈 문자에서 줄을 바꾼다
   * @param {function(Dialog)} options.onOk 확인 버튼를 누를 때
   * @param {function(Dialog)} [options.onCancel] 취소 버튼를 누를 때. 없으면 창을 닫는다
   * @returns {Dialog}
   */
  const confirm = ({ message, ...options }) => open({
    content: UWA.createElement('div', { text: message, styles: { whiteSpace: 'pre-line' } }),
    width: 500,
    height: 200,
    ...options
  });

  /**
   * 그리드에서 행을 골라 받는다. 크기는 OOTB 목록 창과 같이 위젯 화면의 80% (최소 675 x 500) 이고, 모서리를 드래그해 바꿀 수 있다.
   * 전역 widget 을 쓰므로 widget 의 onLoad 뒤에 호출한다.
   * @param {Object} options columns, rows 를 뺀 나머지는 open 과 같다
   * @param {string} options.title 제목
   * @param {Object[]} options.columns DataGridView 컬럼. dataIndex 는 행 객체의 키
   * @param {Object[]} options.rows 행 객체 배열
   * @param {function(Object[], Dialog)} options.onOk 확인 버튼를 누를 때. 첫 인자는 고른 행 객체 배열 (고르지 않았으면 빈 배열)
   * @param {function(Dialog)} [options.onCancel] 취소 버튼를 누를 때. 없으면 창을 닫는다
   * @returns {Dialog}
   */
  const pickRows = ({ columns, rows, onOk, ...options }) => {
    const treeDocument = new TreeDocument();
    treeDocument.prepareUpdate();
    rows.forEach((row) => treeDocument.addRoot(new TreeNodeModel({ grid: row })));
    treeDocument.pushUpdate();

    const content = UWA.createElement('div', { styles: { position: 'relative', height: '100%' } });
    const grid = new DataGridView({ treeDocument, columns, cellSelection: 'none' });
    grid.inject(content);

    const view = widget.getViewportDimensions();
    const dialog = open({
      content,
      width: Math.min(view.width * 0.8, 810),
      height: view.height * 0.8,
      minWidth: 675,
      minHeight: 500,
      resizableFlag: true,
      onOk: () => onOk(treeDocument.getSelectedNodes().map((node) => node.options.grid), dialog),
      ...options
    });
    dialog.addEventListener('close', () => grid.destroy());
    return dialog;
  };

  return { open, confirm, pickRows };
});
