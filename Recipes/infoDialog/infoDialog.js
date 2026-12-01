define('DS/Recipes/infoDialog/infoDialog', [
  'UWA/Core',
  'DS/Windows/Dialog',
  'DS/Windows/ImmersiveFrame',
  'DS/UIKIT/Mask'
], (UWA, Dialog, ImmersiveFrame, Mask) => {
  'use strict';

  const open = ({ title, rows, ...dialogOptions }) => {
    const content = UWA.createElement('div', { styles: { position: 'relative', minHeight: '80px', height: '100%' } });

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

    Mask.mask(content);
    Promise.resolve(rows).then((list) => {
      UWA.createElement('div', {
        styles: { display: 'grid', gridTemplateColumns: 'minmax(110px, max-content) 1fr' },
        html: list.flatMap(({ label, value }) => [
          { tag: 'div', text: label, styles: { padding: '10px', font: '12px arial', whiteSpace: 'nowrap' } },
          { tag: 'div', text: value, styles: { padding: '10px', wordBreak: 'break-word' } }
        ])
      }).inject(content);
    }).finally(() => Mask.unmask(content));
    return dialog;
  };

  return { open };
});
