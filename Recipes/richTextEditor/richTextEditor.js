define('DS/Recipes/richTextEditor/richTextEditor', [
  'UWA/Core',
  'DS/lodash-4.18.1/lodash',
  'DS/CKEditor/CKEditor',
  'UWA/Element'
], (UWA, _, CKEDITOR) => {
  'use strict';

  const ATTACH_INTERVAL = 50;
  const TOOLBARS = {
    basic: [
      ['Bold', 'Italic', 'Underline', 'Strike'],
      ['NumberedList', 'BulletedList'],
      ['Link', 'Unlink'],
      ['RemoveFormat']
    ],
    standard: [
      ['Undo', 'Redo'],
      ['Format', 'FontSize'],
      ['Bold', 'Italic', 'Underline', 'Strike', 'TextColor', 'BGColor', 'RemoveFormat'],
      ['NumberedList', 'BulletedList', 'Outdent', 'Indent', 'JustifyLeft', 'JustifyCenter', 'JustifyRight'],
      ['Link', 'Unlink', 'Table', 'HorizontalRule']
    ]
  };
  const BASE_CONFIG = {
    removePlugins: 'elementspath,exportpdf,scayt,mathjax,image2',
    removeDialogTabs: 'link:advanced;link:target',
    resize_enabled: false,
    title: false,
    baseFloatZIndex: 50000,
    editorplaceholder_delay: 0
  };

  const toConfig = ({ toolbar = 'standard', height = 200, placeholder, readOnly, config }) => _.assign({
    language: widget.lang === 'zh' ? 'zh-cn' : widget.lang,
    toolbar: _.isString(toolbar) ? TOOLBARS[toolbar] : toolbar,
    height,
    editorplaceholder: placeholder,
    readOnly: Boolean(readOnly)
  }, BASE_CONFIG, config);

  const toText = (html) => new DOMParser().parseFromString(html, 'text/html').body.textContent;

  const openLinksWhenReadOnly = (editor) => editor.on('contentDom', () => {
    const editable = editor.editable();
    editable.attachListener(editable, 'click', (event) => {
      const link = new CKEDITOR.dom.elementPath(event.data.getTarget(), editable).contains('a');
      const href = editor.readOnly && link && link.getAttribute('href');
      if (/^https?:/i.test(href)) {
        window.open(href, '_blank', 'noopener');
      }
    });
  });

  const create = (options = {}) => {
    const textarea = UWA.createElement('textarea');
    const element = UWA.createElement('div', { html: [textarea] });
    const listeners = new Set(_.compact([options.onChange]));
    let editor;
    let pending;

    textarea.value = _.toString(options.value);

    const getValue = () => (_.isUndefined(pending) ? _.trim(editor ? editor.getData() : textarea.value) : pending);

    let timer;
    const ready = new Promise((resolve) => {
      timer = setInterval(() => {
        if (!textarea.isConnected) {
          return;
        }
        clearInterval(timer);
        editor = CKEDITOR.replace(textarea, toConfig(options));
        openLinksWhenReadOnly(editor);
        editor.on('instanceReady', () => resolve(editor));
        editor.on('change', () => listeners.forEach((fn) => fn(getValue())));
      }, ATTACH_INTERVAL);
    });

    const applyValue = (value) => new Promise((resolve) => {
      editor.setData(value, {
        noSnapshot: true,
        callback: () => {
          if (pending === value) {
            pending = undefined;
          }
          editor.resetUndo();
          resolve();
        }
      });
    });

    let queue = ready;
    const setValue = (html) => {
      const value = _.toString(html);
      pending = value;
      textarea.value = value;
      queue = queue.then(() => (pending === value ? applyValue(value) : undefined));
      return queue;
    };

    const getText = () => _.trim(toText(getValue()));

    const setReadOnly = (readOnly = true) => {
      ready.then(() => editor.setReadOnly(readOnly));
    };

    const focus = () => {
      ready.then(() => editor.focus());
    };

    const onChange = (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    };

    const destroy = () => {
      clearInterval(timer);
      listeners.clear();
      _.invoke(editor, 'focusManager.blur', true);
      _.invoke(editor, 'destroy');
      element.remove();
    };

    return { element, ready, getValue, setValue, getText, setReadOnly, focus, onChange, destroy };
  };

  return { create };
});
