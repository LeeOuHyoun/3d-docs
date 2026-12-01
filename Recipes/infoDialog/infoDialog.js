define('DS/Recipes/infoDialog/infoDialog', [
  'UWA/Core',
  'DS/Windows/Dialog',
  'DS/Windows/ImmersiveFrame',
  'DS/Controls/ModalLoader'
], (UWA, Dialog, ImmersiveFrame, ModalLoader) => {
  'use strict';

  const open = ({ title, rows, ...dialogOptions }) => {
    const content = UWA.createElement('div', { styles: { position: 'relative', minHeight: '80px' } });

    const frame = new ImmersiveFrame();
    frame.inject(document.body);
    const dialog = new Dialog({
      title,
      content,
      immersiveFrame: frame,
      modalFlag: true,
      resizableFlag: true,
      customButtonsDefinition: [
        { label: '닫기', emphasize: 'primary', role: 'escape', onClick: () => dialog.close() }
      ],
      ...dialogOptions
    });
    dialog.addEventListener('close', () => frame.destroy());
    dialog.addEventListener('visibilityChange', () => dialog.getCustomButtons()[0].getContent().focus());

    ModalLoader.displayModalLoader(content);
    Promise.resolve(rows).then((list) => {
      const table = UWA.createElement('table', { styles: { width: '100%', borderCollapse: 'collapse' } });
      list.forEach(({ label, value }) => {
        UWA.createElement('tr', {
          html: [
            { tag: 'td', text: label, styles: { width: '110px', minWidth: '110px', padding: '10px', color: '#8e8e8e', font: '12px arial', whiteSpace: 'nowrap', verticalAlign: 'top' } },
            { tag: 'td', text: value, styles: { padding: '10px', wordBreak: 'break-word' } }
          ]
        }).inject(table);
      });
      table.inject(content);
    }).finally(() => ModalLoader.removeModalLoader(content));
    return dialog;
  };

  return { open };
});
