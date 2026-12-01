define('DS/Recipes/infoDialog/infoDialog', [
  'UWA/Core',
  'DS/Windows/Dialog',
  'DS/Windows/ImmersiveFrame',
  'DS/Controls/Button'
], (UWA, Dialog, ImmersiveFrame, Button) => {
  'use strict';

  const open = ({ title, rows, ...dialogOptions }) => {
    const content = UWA.createElement('table', { styles: { width: '100%', borderCollapse: 'collapse' } });
    rows.forEach(({ label, value }) => {
      UWA.createElement('tr', {
        html: [
          { tag: 'td', text: label, styles: { width: '110px', minWidth: '110px', padding: '10px', color: '#8e8e8e', font: '12px arial', whiteSpace: 'nowrap', verticalAlign: 'top' } },
          { tag: 'td', text: value, styles: { padding: '10px', wordBreak: 'break-word' } }
        ]
      }).inject(content);
    });

    const frame = new ImmersiveFrame();
    frame.inject(document.body);
    const dialog = new Dialog({
      title,
      content,
      immersiveFrame: frame,
      modalFlag: true,
      buttons: {
        Close: new Button({ label: '닫기', onClick: () => dialog.close() })
      },
      ...dialogOptions
    });
    dialog.addEventListener('close', () => frame.destroy());
    return dialog;
  };

  return { open };
});
