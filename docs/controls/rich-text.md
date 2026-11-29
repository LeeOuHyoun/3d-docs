---
title: 서식 있는 글 편집기 (CKEditor)
---

# 서식 있는 글 편집기 (CKEditor) <Badge type="tip" text="로컬 실행 확인" />

굵게, 목록, 링크, 표 같은 서식이 들어가는 글(의견, 설명, 공지)을 입력받는 방법입니다. OOTB 는 **CKEditor 4** (`DS/CKEditor/CKEditor`) 를 씁니다. 이 페이지는 그것을 함수 몇 개로 쓰는 레시피 `richTextEditor` 와, 레시피 없이 원본만으로 쓸 때 꼭 넣어야 하는 설정을 다룹니다.

- 레시피는 ENOVIA 원본에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/richTextEditor/richTextEditor.js` 파일 하나를 프로젝트 webapps 에 넣어서 씁니다. 안에서는 원본 `DS/CKEditor/CKEditor` 만 부릅니다.
- 서식이 필요 없는 여러 줄 입력이면 `DS/Controls/Editor` 를 씁니다 ([LineEditor, Editor](/controls/webux-controls#lineeditor-editor)).

소스: [richTextEditor.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/richTextEditor/richTextEditor.js) · [richTextEditor.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/richTextEditor/richTextEditor.html) (바로 열어 보는 위젯) · [전체 소스](#전체-소스)

::: info 근거
CKEditor/CKEditor.js (래퍼. 2025 는 VENCKEditor/4.18.0, 2026 은 4.25.1 을 읽음), VENCKEditor 의 ckeditor.js (`replace`, `setData`, `delayIfDetached`, `baseFloatZIndex`, 2026 의 `versionCheck` / `licenseKey`), build-config.js (들어 있는 플러그인). OOTB 호출부: E6WCommonApps `RichTextEditorView` / `RichTextEditorConfig`, ENORouteMgmt (작업 의견), RouteWebAppUX (승인 의견), DELPPWViewPlugins `RichTextEditor`, DMUBaseUIComponents, CATSystemCommon, xPortfolioUXCommons. Windows.js 의 모달 층(`wux-windows-modalDialog`). 동작은 2025, 2026 원본 webapps 를 내 PC 에서 띄우고 실제 CKEditor 로 실행해 확인했습니다 ([확인 상태](#확인-상태)).
:::

## 한눈에 보기

| 하고 싶은 일 | 코드 |
| --- | --- |
| 편집기 만들기 | `const editor = richTextEditor.create({ value: html });` → `editor.element.inject(container);` |
| 값 읽기 | `editor.getValue()` |
| 값 넣기 | `editor.setValue(html)` |
| 비어 있는지 보기 | `!editor.getText()` |
| 읽기 전용으로 | `editor.setReadOnly(true)` |
| 툴바 고르기 | `richTextEditor.create({ toolbar: 'basic' })` |
| 사용자가 고칠 때 알기 | `richTextEditor.create({ onChange: fn })` |
| 없애기 | `editor.destroy()` |

아래 예제에서 `container` 는 편집기를 넣을 요소, `requestComment()`, `saveComment()` 는 이미 갖고 있는 서버 호출 함수이고 Promise 를 돌려준다고 가정합니다.

## 무엇을 쓰나

| 모듈 | 2025 | 2026 | OOTB 에서 |
| --- | --- | --- | --- |
| `DS/CKEditor/CKEditor` | CKEditor 4.18.0 | CKEditor 4.25.1-lts | 14 개 앱이 씀. 결재 의견(ENORouteMgmt), 업무 객체의 서식 있는 글 칸(E6WCommonApps) 등 |
| `DS/WUXRichText/CKEditor` | 없음 | CKEditor 5 | 쓰는 앱 없음 |
| `DS/Controls/Editor` | 있음 | 있음 | 서식 없는 여러 줄 입력 |

두 버전에서 같이 돌아가야 하면 `DS/CKEditor/CKEditor` 입니다. 모듈 이름은 같고 안의 버전만 다릅니다. 버전과 라이선스는 [외부 라이브러리의 편집기](/amd/libraries#편집기) 에 있습니다.

## 꼭 알아 둘 세 가지

**1. 값은 HTML 문자열입니다.** `getValue()` 는 `<p>내용 <strong>굵게</strong></p>` 같은 글자를 돌려주고, 이것을 그대로 서버에 저장합니다. 저장한 글을 편집기 밖의 화면(목록, 상세 화면)에 넣을 때는 `innerHTML` 에 바로 넣지 말고 DOMPurify 로 거르거나 ([보안과 데이터 처리](/amd/libraries#보안과-데이터-처리)), 읽기 전용 편집기로 보여 줍니다.

**2. 툴바에 없는 서식은 지워집니다.** CKEditor 는 툴바의 버튼으로 만들 수 있는 서식만 남깁니다. `toolbar: 'basic'` 인 편집기에 표가 든 글을 넣으면 표가 풀려 글자만 남고, 그 상태로 저장하면 원래 서식은 없어집니다. `<script>`, `onclick` 같은 것도 같은 규칙으로 지워집니다. 예전에 저장된 글을 다시 여는 화면은 그 글을 만들 때와 같거나 더 넓은 툴바를 씁니다.

**3. 편집기는 화면에 붙은 뒤에 만들어집니다.** `create` 는 요소만 만들어 돌려주고, 그 요소가 화면에 붙으면 편집기를 만듭니다. 준비까지 잠깐 걸립니다 (내 PC 에서 0.5 초쯤). 그 전에 부른 `setValue`, `setReadOnly`, `focus` 는 준비된 뒤에 차례로 반영되므로 기다릴 필요가 없습니다.

## 불러오기

`richTextEditor.js` 를 `<3DSpace>/webapps/Recipes/richTextEditor/` 에 넣으면 모듈 이름이 `DS/Recipes/richTextEditor/richTextEditor` 가 됩니다 ([모듈 이름과 파일](/amd/#모듈-이름과-파일)).

```js
define('DS/MyApp/CommentForm', ['UWA/Core', 'DS/Recipes/richTextEditor/richTextEditor', 'UWA/Element'], function (UWA, richTextEditor) {
  'use strict';

  function render(container) {
    const editor = richTextEditor.create({ placeholder: '의견을 입력하세요' });
    editor.element.inject(container);
    return editor;
  }

  return { render: render };
});
```

| 이 모듈이 불러오는 모듈 | 비고 |
| --- | --- |
| `DS/lodash-4.18.1/lodash` | lodash. **원본 webapps 에는 없습니다.** 프로젝트에 넣어 둔 lodash 의 모듈 이름으로 바꿉니다 |
| `DS/CKEditor/CKEditor`, `UWA/Core`, `UWA/Element` | 원본 모듈 |

- 전역 `widget` 의 `lang` 으로 편집기 언어를 정합니다. 위젯 안에서 씁니다.
- 다른 폴더에 두면 파일 첫 줄 `define('DS/Recipes/richTextEditor/richTextEditor', ...)` 의 이름도 폴더에 맞게 바꿉니다 ([define / require 쓰는 법](/amd/#define-require-쓰는-법)).
- `richTextEditor.html` 을 같은 폴더에 두고 `<3DSpace>/webapps/Recipes/richTextEditor/richTextEditor.html` 로 열면 편집기와 값 읽기 / 값 넣기 / 읽기 전용 단추가 있는 화면이 뜹니다.

## 만들기

```js
const editor = richTextEditor.create({
  value: '<p>처음 보일 <strong>내용</strong></p>',
  toolbar: 'standard',
  height: 240,
  placeholder: '내용을 입력하세요',
  onChange: function (html) {
    console.log(html);
  }
});

editor.element.inject(container);
```

### 옵션

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `value` | `''` | 처음 넣을 HTML |
| `toolbar` | `'standard'` | `'basic'`, `'standard'` 또는 버튼 이름 배열 ([툴바 정하기](#툴바-정하기)) |
| `height` | `200` | 글 쓰는 칸의 높이. 숫자(px) 또는 `'300px'` 같은 문자열. 너비는 넣은 곳에 꽉 참 |
| `placeholder` | - | 비어 있을 때 흐리게 보일 안내 글 |
| `readOnly` | `false` | 읽기 전용으로 시작 |
| `onChange` | - | 사용자가 내용을 고치면 `fn(html)` |
| `config` | - | CKEditor 설정을 더 주거나 덮어씀 ([CKEditor 를 직접 다루기](#ckeditor-를-직접-다루기)) |

### 돌려받는 것

| 이름 | 하는 일 | 돌려받는 값 |
| --- | --- | --- |
| `element` | 화면에 넣을 요소 (UWA 요소). `inject` 하거나 `UWA.createElement` 의 `html` 배열에 넣음 | - |
| `getValue()` | 지금 내용 | HTML 문자열. 비어 있으면 `''` |
| `setValue(html)` | 내용을 바꿈. `null`, `undefined` 는 빈 값 | Promise. 편집기에 반영되면 끝남 |
| `getText()` | 서식을 뺀 글자 | 문자열 (앞뒤 공백 없음) |
| `setReadOnly(readOnly?)` | 읽기 전용 켜기 / 끄기. 인자를 빼면 켬 | 없음 |
| `focus()` | 커서를 편집기에 둠 | 없음 |
| `onChange(fn)` | 사용자가 내용을 고치면 `fn(html)` | 해제 함수 |
| `destroy()` | 편집기를 없애고 요소를 화면에서 뗌 | 없음 |
| `ready` | 편집기가 준비되면 끝나는 Promise | 값은 CKEditor 인스턴스 |

## 값 넣기와 읽기

```js
requestComment().then(function (comment) {
  return editor.setValue(comment.html);
});

function handleSave() {
  return saveComment({ html: editor.getValue(), text: editor.getText() });
}
```

`getValue()` 는 아래 같은 문자열을 돌려줍니다. 문단 사이에 줄바꿈이 들어 있습니다.

```js
const html = '<p>검토했습니다. <strong>승인</strong>합니다.</p>\n\n<ul>\n\t<li>도면 확인</li>\n\t<li>BOM 확인</li>\n</ul>';
const text = '검토했습니다. 승인합니다.\n\n\n\t도면 확인\n\tBOM 확인';
```

- `setValue` 직후의 `getValue()` 는 **넣은 값 그대로** 입니다. `setValue` 가 돌려준 Promise 가 끝난 뒤에는 편집기가 정리한 HTML 입니다 (`<b>` 가 `<strong>` 으로 바뀌고, 툴바에 없는 서식과 `<script>` 가 빠짐).
- `setValue` 는 `onChange` 를 부르지 않습니다. 서버에서 받은 글을 넣었다고 "수정됨" 으로 표시되지 않습니다.
- `setValue` 뒤에는 실행 취소(Ctrl + Z) 기록이 비워집니다. 다른 글을 불러온 뒤 실행 취소로 앞의 글이 되살아나지 않습니다.
- `setValue` 를 연달아 불러도 마지막에 넣은 값이 남습니다.
- 내용이 없으면 `getValue()` 는 `''` 입니다. 공백만 있는 문단도 `''` 입니다.

### 필수 입력 검사

```js
function validate() {
  if (!editor.getText()) {
    editor.focus();
    return false;
  }
  return true;
}
```

`getText()` 는 서식을 뺀 글자입니다. 빈 문단이나 공백만 있으면 `''` 이므로 "내용을 입력했는지" 는 이것으로 봅니다.

## 읽기 전용

```js
const viewer = richTextEditor.create({ value: '<p>저장된 <a href="https://www.3ds.com">글</a></p>', readOnly: true });
viewer.element.inject(container);

editor.setReadOnly(true);
editor.setReadOnly(false);
```

- 읽기 전용이면 글을 고칠 수 없고 툴바 버튼이 흐려집니다. 툴바는 그대로 보입니다.
- 읽기 전용일 때 글 안의 링크를 누르면 **새 창** 으로 엽니다. `http://`, `https://` 로 시작하는 주소만 엽니다. 편집 중에는 링크를 눌러도 열리지 않습니다.
- 읽기 전용이어도 `setValue` 로 내용을 바꿀 수 있습니다.

## 툴바 정하기

| `toolbar` | 버튼 |
| --- | --- |
| `'basic'` | 굵게, 기울임, 밑줄, 취소선 · 번호 목록, 글머리 목록 · 링크, 링크 지우기 · 서식 지우기 |
| `'standard'` (기본) | 실행 취소, 다시 실행 · 문단 서식, 글자 크기 · 굵게, 기울임, 밑줄, 취소선, 글자 색, 배경 색, 서식 지우기 · 번호 목록, 글머리 목록, 내어쓰기, 들여쓰기, 왼쪽 / 가운데 / 오른쪽 맞춤 · 링크, 링크 지우기, 표, 가로줄 |

직접 정하려면 버튼 이름을 묶음별 배열로 줍니다.

```js
const editor = richTextEditor.create({
  toolbar: [
    ['Bold', 'Italic', 'Underline'],
    ['NumberedList', 'BulletedList'],
    ['Link', 'Unlink'],
    ['Table']
  ]
});
```

| 묶음 | 버튼 이름 |
| --- | --- |
| 글자 | `Bold`, `Italic`, `Underline`, `Strike`, `Subscript`, `Superscript`, `TextColor`, `BGColor`, `RemoveFormat` |
| 문단 | `Format`, `Font`, `FontSize`, `NumberedList`, `BulletedList`, `Outdent`, `Indent`, `Blockquote`, `JustifyLeft`, `JustifyCenter`, `JustifyRight`, `JustifyBlock` |
| 넣기 | `Link`, `Unlink`, `Table`, `HorizontalRule`, `SpecialChar` |
| 편집 | `Undo`, `Redo`, `Find`, `Replace`, `SelectAll`, `PasteText` |
| 보기 | `Source`, `Maximize` |

- 버튼 이름은 CKEditor 의 이름이고 대소문자를 가립니다. 없는 이름은 조용히 무시됩니다.
- 툴바가 곧 "허용하는 서식" 입니다 ([꼭 알아 둘 세 가지](#꼭-알아-둘-세-가지) 의 2). 버튼을 빼면 그 서식은 붙여 넣어도 지워집니다.
- 링크 창은 주소만 묻도록 `타겟`, `고급` 탭을 뺐습니다 (OOTB 의 E6WCommonApps, RouteWebAppUX, DMUBaseUIComponents 와 같음).

## 다이얼로그 안에서 쓰기

```js
require(['UWA/Core', 'DS/Windows/Dialog', 'DS/Windows/ImmersiveFrame', 'DS/Controls/Button', 'DS/Recipes/richTextEditor/richTextEditor', 'UWA/Element'], function (UWA, Dialog, ImmersiveFrame, Button, richTextEditor) {
  const frame = new ImmersiveFrame();
  frame.inject(document.body);

  const editor = richTextEditor.create({ toolbar: 'basic', height: 160, placeholder: '의견을 입력하세요' });
  const dialog = new Dialog({
    title: '의견',
    content: UWA.createElement('div', { styles: { padding: '8px', width: '520px' }, html: [editor.element] }),
    immersiveFrame: frame,
    modalFlag: true,
    width: 560,
    buttons: {
      Ok: new Button({
        onClick: function (e) {
          console.log(editor.getValue());
          e.dsModel.dialog.close();
        }
      }),
      Cancel: new Button({
        onClick: function (e) { e.dsModel.dialog.close(); }
      })
    }
  });

  dialog.addEventListener('close', function () {
    editor.destroy();
  });
});
```

- 다이얼로그 내용에 `editor.element` 를 넣어 두면, 다이얼로그가 화면에 뜰 때 편집기가 만들어집니다.
- 다이얼로그를 닫을 때 `destroy()` 를 부릅니다. 부르지 않으면 CKEditor 인스턴스가 남습니다.
- 편집기의 목록(문단 서식, 색)과 링크 창은 모달 다이얼로그 위에 뜹니다. 원본 설정 그대로면 모달 다이얼로그 뒤에 깔립니다 ([원본을 그대로 쓰면 생기는 일](#원본을-그대로-쓰면-생기는-일)).
- 다이얼로그 옵션은 [다이얼로그](/controls/dialog) 에 있습니다.

## 없애기

```js
editor.destroy();
```

- 화면을 다시 그리거나 위젯을 새로 고칠 때, 편집기를 담은 요소를 지우기 **전에** 부릅니다. 요소만 지우면 CKEditor 인스턴스가 `CKEDITOR.instances` 에 남습니다.
- 화면에 붙이기 전이나 만들어지는 중에 불러도 됩니다. 그 뒤에는 요소를 붙여도 편집기를 만들지 않습니다.
- `destroy` 뒤에는 그 편집기의 `ready`, `setValue` Promise 가 끝나지 않습니다. 다시 쓰려면 `create` 로 새로 만듭니다.
- 편집기를 담은 요소를 숨기거나(`display: none`), 떼었다가 다시 붙이는 것은 괜찮습니다. 내용이 그대로 남습니다.

## CKEditor 를 직접 다루기

`config` 로 CKEditor 설정을 더 주고, `ready` 로 CKEditor 인스턴스를 받아 원본 함수를 그대로 씁니다.

```js
const editor = richTextEditor.create({
  config: { uiColor: '#ffffff', enterMode: 2 }
});
editor.element.inject(container);

editor.ready.then(function (ckeditor) {
  console.log(ckeditor.checkDirty());
  ckeditor.on('blur', function () {
    console.log('포커스를 잃음');
  });
});
```

레시피가 넣는 기본 설정입니다. `config` 에 같은 키를 주면 그 값이 쓰입니다.

| 설정 | 값 | 이유 |
| --- | --- | --- |
| `language` | `widget.lang` (`zh` 는 `zh-cn`) | 화면 언어. CKEditor 의 `zh` 는 번체라서 간체로 바꿈 (DMUBaseUIComponents 와 같음) |
| `removePlugins` | `'elementspath,exportpdf,scayt,mathjax,image2'` | 아래쪽 경로 표시줄을 없애고, 설정 없이는 콘솔에 경고 / 오류를 내는 플러그인과 외부 서버를 쓰는 맞춤법 검사를 뺌 |
| `removeDialogTabs` | `'link:advanced;link:target'` | 링크 창을 주소만 묻게 |
| `resize_enabled` | `false` | 아래쪽 크기 조절 손잡이를 없앰 |
| `title` | `false` | 글 칸에 마우스를 올리면 뜨는 "서식 있는 텍스트 편집기, editor1" 툴팁을 없앰 |
| `baseFloatZIndex` | `50000` | 목록과 대화상자가 모달 다이얼로그(z-index 40000) 위에 뜨게. RouteWebAppUX 와 같은 값 |
| `editorplaceholder_delay` | `0` | 2026 (4.25.1) 은 안내 글 표시를 0.15 초 늦춰 처리하는데, 그 사이에 편집기를 없애면 콘솔에 오류가 남. 늦추지 않게 함 (2025 는 원래 늦추지 않음) |

::: warning allowedContent: true 는 걸러 내기를 끕니다
`config: { allowedContent: true }` 를 주면 툴바에 없는 서식도 남지만, `<script>` 와 `onclick` 도 그대로 남습니다. OOTB 의 E6WCommonApps 가 이렇게 씁니다. 이 설정을 쓰면 저장한 글을 화면에 넣는 쪽에서 반드시 거릅니다.
:::

## 레시피 없이 원본만으로

파일을 더 넣을 수 없으면 원본 모듈만으로 씁니다. 아래 설정은 빼지 않습니다.

```js
require(['UWA/Core', 'DS/CKEditor/CKEditor', 'UWA/Element'], function (UWA, CKEDITOR) {
  const textarea = UWA.createElement('textarea').inject(container);
  const ckeditor = CKEDITOR.replace(textarea, {
    language: widget.lang,
    toolbar: [['Bold', 'Italic', 'Underline'], ['NumberedList', 'BulletedList'], ['Link', 'Unlink']],
    height: 200,
    removePlugins: 'elementspath,exportpdf,scayt,mathjax,image2',
    resize_enabled: false,
    baseFloatZIndex: 50000
  });

  ckeditor.on('instanceReady', function () {
    ckeditor.setData('<p>처음 내용</p>', {
      noSnapshot: true,
      callback: function () {
        ckeditor.resetUndo();
      }
    });
  });
  ckeditor.on('change', function () {
    console.log(ckeditor.getData());
  });
});
```

### 원본을 그대로 쓰면 생기는 일

| 상황 | 원본 그대로 | 레시피 |
| --- | --- | --- |
| 화면에 붙지 않은 요소에 `CKEDITOR.replace` | `Cannot read properties of null (reading 'insertBefore')` 오류가 나고, 나중에 붙여도 편집기가 뜨지 않음 | 붙을 때까지 기다렸다가 만듦 |
| 설정 없이 `replace` | 양식, 저장, 인쇄까지 버튼 60 개가 넘는 툴바. 콘솔에 `exportpdf-no-token-url` 경고, 2026 은 `mathjax-no-config` 오류와 `editor-plugin-conflict` 경고 | 툴바 두 가지, 콘솔에 아무것도 없음 |
| `setData` 직후 `getData` | 걸러지지 않은, 넣은 값 그대로 | `setValue` 의 Promise 가 끝난 뒤 읽음 |
| `setData` 를 연달아 두 번 | **먼저** 넣은 값이 남음 | 마지막 값이 남음 |
| `setData` 로 다른 글을 넣음 | `change` 이벤트가 나고, Ctrl + Z 로 앞의 글이 되살아남 | `onChange` 를 부르지 않고 실행 취소 기록을 비움 |
| 모달 `DS/Windows/Dialog` 안 | 문단 서식 목록과 링크 창이 다이얼로그 뒤에 깔려 누를 수 없음 | 다이얼로그 위에 뜸 |
| `CKEDITOR.config.toolbar = ...` 처럼 전역 설정을 바꿈 (ENORouteMgmt 방식) | 같은 창의 모든 편집기에 적용됨 | 편집기마다 따로 설정 |
| 읽기 전용에서 링크를 누름 | 열리지 않음 | 새 창으로 엶 |
| 2026 에서 입력하거나 마우스를 움직인 직후에 `destroy` | 콘솔에 `Cannot read properties of null (reading 'removeAttribute')` (안내 글을 준 경우, 0.15 초 안) 또는 `... (reading 'getComputedStyle')` (0.03 초 안) 오류. 편집기는 정상으로 없어짐 | 오류 없음 |

## OOTB 앱이 쓰는 설정

| 앱 | 만드는 방법 | 설정 |
| --- | --- | --- |
| E6WCommonApps `RichTextEditorView` | `replace(textarea, config)` | `allowedContent: true`, `resize_enabled: false`, `height: '100px'`, 언어는 화면 언어, 직접 만든 플러그인 여러 개. 준비되면 `setReadOnly`, 값은 `setData(값, { noSnapshot: true })` |
| ENORouteMgmt (작업 의견) | `replace('이름')` + 전역 `CKEDITOR.config` | 툴바는 링크와 최대화, `enterMode: ENTER_BR`, `uiColor: '#ffffff'`, `resize_enabled: false`, `height: 100` |
| RouteWebAppUX (승인 의견) | `inline('이름', ...)` + 전역 `CKEDITOR.config` | 툴바는 링크, `baseFloatZIndex: 50000`, `removeDialogTabs: 'link:advanced;link:target'`. 링크를 누르면 `window.open` |
| DELPPWViewPlugins `RichTextEditor` | `replace(div, config)` | `delayIfDetached: true` (붙을 때까지 기다림), `height: '300px'`, `language: widget.lang`, 글꼴과 표까지 있는 넓은 툴바 |
| DMUBaseUIComponents | `inline(요소, config)` | `title: false`, 언어 `zh` → `zh-cn`, 읽기 전용이면 링크를 `window.open` |
| CATSystemCommon | `replace(요소, 설정 묶음)` | `minimal` / `standard` / `advanced` 세 묶음을 요소의 `config` 속성으로 고름 |
| xPortfolioUXCommons | `replace('id', config)` | 다른 스킨(office2013)과 플러그인을 VENREQPlugins 에서 읽음, `height: '120px'` |

- 대부분의 앱이 `elementspath` 플러그인을 빼고, 2025 의 E6WCommonApps, DMUBaseUIComponents, CATSystemCommon 은 `exportpdf` 도 뺍니다.
- 레시피의 기본 설정은 이 앱들에서 여러 번 나오는 값을 모은 것입니다.

## 자주 겪는 문제

| 증상 | 원인과 해결 |
| --- | --- |
| 편집기 자리에 빈 `textarea` 만 보임 | 편집기가 만들어지는 중. `editor.element` 가 화면에 붙고 잠깐 뒤에 편집기로 바뀜. 계속 그대로면 `editor.element` 를 화면에 넣지 않은 것 |
| 저장했다가 다시 열면 표나 색이 없어짐 | 그 서식의 버튼이 툴바에 없음. 툴바에 버튼을 넣음 ([툴바 정하기](#툴바-정하기)) |
| `setValue` 바로 다음 줄에서 읽은 값에 `<script>` 가 그대로 있음 | 아직 편집기가 거르기 전. `setValue(...).then(...)` 안에서 읽음 |
| 위젯을 새로 고칠 때마다 `CKEDITOR.instances` 가 늘어남 | 요소만 지우고 `destroy()` 를 안 부름 |
| 2026 에서 편집기가 떴다가 바로 사라지고 콘솔에 `The license key is missing or invalid.` | `config.licenseKey` 를 덮어씀. 그 키를 주지 않음 ([편집기](/amd/libraries#편집기)) |
| `require([...], async function () { ... })` 안에서 `await editor.ready` 를 썼더니 아무 일도 안 일어남 | 이 로더는 `async` 함수를 콜백으로 부르지 않음. 보통 함수로 받고 `editor.ready.then(...)` 을 쓰거나, 그 안에서 `async` 함수를 따로 부름 ([define / require 쓰는 법](/amd/#define-require-쓰는-법)) |
| 그림을 넣고 싶음 | 기본 툴바에는 그림 버튼이 없음. CKEditor 의 `Image` 는 그림 주소를 묻는 방식이라, 올릴 서버 주소가 따로 있어야 함 |

## 확인 상태

- 2025 (CKEditor 4.18.0), 2026 (4.25.1-lts) 원본 webapps 를 ENOVIA 서버 없이 내 PC 에서 띄우고, UWA 단독 실행 위젯 안에서 실제 CKEditor 로 이 페이지에 적은 동작을 확인했습니다 (Edge, 한국어 화면). 글자는 실제 키보드 입력으로 넣었습니다.
- 확인한 것: `richTextEditor.html`, 붙이기 전 / 만들어지는 중 / 준비된 뒤의 `getValue`, `setValue`, `setReadOnly`, `destroy`, 툴바 두 가지와 직접 정한 툴바, 툴바에 없는 서식이 지워지는 것, 숨긴 곳에서 만들기와 떼었다 다시 붙이기, 편집기 둘을 같이 쓰기, 모달 `DS/Windows/Dialog` 안에서 목록과 링크 창이 위에 뜨는 것, 읽기 전용에서 링크 열기, 입력 직후에 없애기를 되풀이했을 때 오류가 없는 것, "원본을 그대로 쓰면 생기는 일" 표의 원본 쪽 동작, 이 페이지의 예제 코드 11개.
- 콘솔 경고와 오류가 없고, 편집기가 밖으로 보내는 요청이 없는 것도 확인했습니다. 2026 의 4.25.1-lts 는 새 버전 확인(`versionCheck`)이 꺼져 있습니다.
- 확인하지 않은 것: ENOVIA 서버와 3DDashboard 위젯 안에서의 실행, 터치 기기, UIKIT 모달(`DS/UIKIT/Modal`) 안, 워드나 엑셀에서 붙여 넣은 글, 아주 긴 글, 현장에 넣어 둔 lodash 모듈 이름(`DS/lodash-4.18.1/lodash`)으로 불러오기.

## 전체 소스

::: details richTextEditor.js

<<< @/../Recipes/richTextEditor/richTextEditor.js

:::

::: details richTextEditor.html

<<< @/../Recipes/richTextEditor/richTextEditor.html

:::

## 같이 보기

- [외부 라이브러리의 편집기](/amd/libraries#편집기) : CKEditor 버전, 2026 의 라이선스 키, CKEditor 5 (`DS/WUXRichText/CKEditor`)
- [다이얼로그](/controls/dialog) : 편집기를 넣을 창 만들기
- [알림 메시지](/controls/notifications) : 저장 결과 알리기
