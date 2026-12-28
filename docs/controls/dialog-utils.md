---
title: 보조 함수 모음 (DialogUtils)
---

# 보조 함수 모음 (DialogUtils) <Badge type="tip" text="로컬 실행 확인" />

다이얼로그를 띄울 때마다 되풀이되는 처리를 함수 3개로 묶은 보조 모듈입니다. 다이얼로그가 들어가는 컨테이너(`ImmersiveFrame`)를 만들고 닫힐 때 정리하는 일, 모달로 띄우는 일, `확인` / `취소` 버튼을 만드는 일을 대신 처리합니다.

- ENOVIA 에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/DialogUtils.js` 파일 하나를 3DSpace 의 webapps 에 넣어서 씁니다.
- 내부에서는 OOTB 의 `DS/Windows/Dialog` 로 창을 만듭니다. 이 모듈 없이 OOTB 모듈만으로 만드는 방법은 [다이얼로그 (Windows)](/controls/dialog) 에 있습니다.

소스: [DialogUtils.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/DialogUtils.js) ([전체 소스](#전체-소스))

## 불러오기

`DialogUtils.js` 를 `<3DSpace>/webapps/Recipes/` 에 넣으면 모듈 이름이 `DS/Recipes/DialogUtils` 가 됩니다 ([모듈 이름과 파일](/amd/#모듈-이름과-파일)). 이 이름을 화면 모듈의 의존성 배열에 넣어 불러옵니다.

```js
define('DS/MyApp/PartActions', ['DS/Recipes/DialogUtils'], function (DialogUtils) {
  'use strict';

  function removePart(partName) {
    DialogUtils.confirm({
      title: '삭제',
      message: partName + ' 을 삭제할까요?',
      onOk: function (dialog) {
        dialog.close();
        console.log('삭제', partName);
      }
    });
  }

  return { removePart: removePart };
});
```

| 이 모듈이 불러오는 모듈 | 비고 |
| --- | --- |
| `UWA/Core`, `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/Controls/Button` | OOTB 모듈 |
| `DS/DataGridView/DataGridView`, `DS/TreeModel/TreeDocument`, `DS/TreeModel/TreeNodeModel` | OOTB 모듈. `pickRows` 가 씁니다 |

- lodash 는 쓰지 않습니다. OOTB webapps 만 있으면 됩니다.
- `pickRows` 를 쓰지 않아도 DataGridView 까지 불러옵니다 (2025 에서 js 파일 16개를 더 내려받음). 그리드를 쓰지 않는 위젯이면 `DialogUtils.js` 에서 `pickRows` 함수와 위 표 둘째 행의 모듈 세 개(의존성 배열과 함수 인자)를 지우고 씁니다.
- 다른 폴더에 두면 파일 안의 `define('DS/Recipes/DialogUtils', ...)` 에 적은 이름도 폴더에 맞게 바꿉니다. 이름이 맞지 않으면 오류 없이 `undefined` 가 들어옵니다 ([define / require 쓰는 법](/amd/#define-require-쓰는-법)).
- `Recipes` 폴더에는 묶음 파일(`Recipes.js`)이 없어서, 처음 한 번 `Recipes/Recipes.js` 를 찾는 404 가 콘솔에 남습니다. 동작에는 문제가 없습니다 ([로더가 묶음 파일을 찾는 방법](/amd/#로더가-묶음-파일을-찾는-방법)).

## 먼저 알아 둘 것

### onOk 에서 창 닫기

`확인` 을 눌러도 창은 자동으로 닫히지 않습니다. `onOk` 가 받은 `dialog` 로 `dialog.close()` 를 호출합니다. OOTB 앱도 버튼의 `onClick` 안에서 `dialog.close()` 를 직접 호출합니다.

호출하지 않으면 창이 열린 채 남습니다. 그래서 입력한 값이 잘못되었을 때는 `dialog.close()` 를 호출하지 않고 `return` 하면 됩니다.

### 취소, Esc, Enter, 제목줄 X

| 조작 | 일어나는 일 |
| --- | --- |
| `취소` 버튼 | `onCancel(dialog)` 을 호출합니다. `onCancel` 을 넣지 않았으면 창을 닫습니다 |
| Esc | `취소` 버튼을 누른 것과 같습니다 |
| Enter | `확인` 버튼을 누른 것과 같습니다. 입력란에서 Enter 를 눌러도 됩니다. `취소` 버튼에 포커스가 있을 때만 `취소` 가 눌립니다 |
| 제목줄 X | `onCancel` 을 호출하지 않고 바로 닫습니다 |

위의 어느 방법으로 닫아도 `close` 이벤트가 발생합니다 ([닫힐 때 정리하기](#닫힐-때-정리하기)).

### ImmersiveFrame 과 모달

- 열 때마다 `ImmersiveFrame` 을 만들어 `document.body` 에 붙이고, 창이 닫힐 때 제거합니다. 따로 만들거나 전달할 필요가 없습니다.
- 모달이라서 창이 떠 있는 동안 뒤 화면은 조작할 수 없습니다.
- 버튼 라벨은 화면 언어와 상관없이 `확인`, `취소` 입니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 함수 |
| --- | --- |
| 삭제하기 전에 확인 / 취소 묻기 | [`confirm`](#확인-취소-묻기) |
| 입력란이나 폼을 넣은 창 띄우기 | [`open`](#내용을-넣은-창) |
| 목록(그리드)에서 고른 행 받기 | [`pickRows`](#목록에서-고르기) |
| 입력한 값이 잘못되었으면 창을 닫지 않기 | 모든 함수의 `onOk` ([내용을 넣은 창](#내용을-넣은-창)) |
| 서버 처리가 끝난 뒤에 닫기, 두 번 누르는 것 막기 | [서버 처리와 닫는 순서](#서버-처리와-닫는-순서) |
| 창 크기 정하기, 크기 조절 켜기 | `open` 에 Dialog 옵션을 함께 전달 ([내용을 넣은 창](#내용을-넣은-창)) |
| 창이 닫힐 때 정리하기 | 반환받은 `dialog` 의 `close` 이벤트 ([닫힐 때 정리하기](#닫힐-때-정리하기)) |
| 창 위에 확인 창 띄우기 | [창 위에 창 띄우기](#창-위에-창-띄우기) |

## 상황별 사용법

예제의 `UWA` 는 `UWA/Core`, `LineEditor` 는 `DS/Controls/LineEditor` 입니다. `deletePart()`, `renamePart()` 는 이미 만들어 둔 서버 호출 함수이고 Promise 를 반환한다고 가정합니다.

### 확인 / 취소 묻기

```js
DialogUtils.confirm({
  title: '삭제',
  message: 'PRT-0001 을 삭제할까요?\n삭제하면 되돌릴 수 없습니다.',
  onOk: function (dialog) {
    dialog.close();
    deletePart('PRT-0001');
  }
});
```

- `message` 는 HTML 로 해석하지 않습니다. 서버에서 받은 이름을 그대로 넣어도 됩니다.
- 줄바꿈 문자(`\n`)에서 줄을 바꿉니다. 내용이 길면 창 안에서 스크롤됩니다.
- 크기는 OOTB 확인 창과 같은 `width: 500`, `height: 200` 입니다. `height` 는 제목줄을 뺀 높이라서, 화면에 보이는 창은 제목줄만큼 더 높습니다.

### 내용을 넣은 창

`content` 에 직접 만든 요소를 넣습니다. 입력한 값은 `onOk` 에서 읽습니다.

```js
const content = UWA.createElement('div', { styles: { width: '360px' } });
UWA.createElement('div', { text: '새 이름' }).inject(content);
const editor = new LineEditor({ value: 'PRT-0001' });
editor.inject(content);

DialogUtils.open({
  title: '이름 바꾸기',
  content: content,
  onOk: function (dialog) {
    if (!editor.value) {
      return;
    }
    dialog.close();
    renamePart('PRT-0001', editor.value);
  }
});
```

- `width`, `height` 를 주지 않으면 창 크기가 내용에 맞춰집니다. 위 예제에서는 내용 요소에 준 너비 360px 이 창의 너비를 정합니다.
- 입력란에 이름을 입력하고 바로 `확인` 을 누르거나 Enter 를 눌러도 `editor.value` 에 입력한 값이 들어 있습니다.
- 이름을 비우고 `확인` 을 누르면 `onOk` 가 창을 닫지 않고 끝나므로 창이 그대로 남습니다.

`onOk`, `onCancel` 을 뺀 나머지 값은 Dialog 옵션으로 그대로 전달됩니다 ([자주 쓰는 옵션](/controls/dialog#자주-쓰는-옵션)). 크기를 정하거나 크기 조절을 켤 때 씁니다.

```js
DialogUtils.open({
  title: '의견',
  content: UWA.createElement('div', { text: '내용' }),
  width: 640,
  height: 300,
  resizableFlag: true,
  onOk: function (dialog) {
    dialog.close();
  }
});
```

- `content` 에 문자열을 넣으면 HTML 로 해석됩니다. 일반 텍스트만 보여 줄 때는 `confirm` 을 씁니다.

### 목록에서 고르기

```js
DialogUtils.pickRows({
  title: '부품 선택',
  columns: [
    { text: '품번', dataIndex: 'name', width: 140 },
    { text: '품명', dataIndex: 'title', width: 160 }
  ],
  rows: [
    { id: 'p1', name: 'PRT-0001', title: '브라켓' },
    { id: 'p2', name: 'PRT-0002', title: '샤프트' }
  ],
  onOk: function (picked, dialog) {
    if (!picked.length) {
      return;
    }
    dialog.close();
    console.log(picked);
  }
});
```

- `onOk` 의 첫 인자 `picked` 는 고른 행 객체 배열입니다. `rows` 에 넣은 객체 그대로라서 화면에 없는 키(`id`)도 들어 있습니다. 고르지 않고 `확인` 을 누르면 `[]` 입니다.
- 행을 누르면 그 행이 선택되고, Ctrl / Shift 로 여러 행을 선택합니다. 한 행만 받으려면 `onOk` 에서 `picked.length !== 1` 일 때 창을 닫지 않고 함수를 끝냅니다.
- 크기는 OOTB 목록 창처럼 위젯 화면의 80% 이고, 너비는 810 을 넘지 않습니다. 최소 크기는 675 × 500 입니다. 모서리를 드래그해 창 크기를 바꾸면 그리드 크기도 함께 바뀝니다.
- 서버에서 받은 행을 보여 줄 때는 받은 뒤에 호출합니다. `fetchParts().then(function (rows) { DialogUtils.pickRows({ ..., rows: rows }); })`
- 창이 닫힐 때 그리드도 함께 정리합니다.
- 크기를 `widget.getViewportDimensions()` 로 정하므로 위젯의 `onLoad` 뒤에 호출합니다.

### 서버 처리와 닫는 순서

응답을 기다리지 않고 닫는 것이 가장 간단합니다. [확인 / 취소 묻기](#확인-취소-묻기) 의 예제는 창을 닫고 바로 요청하고, OOTB 의 삭제 확인 창(ENXMeetingMgmt)은 요청을 보내고 바로 닫습니다.

성공했을 때만 닫으려면 요청하는 동안 `확인` 버튼을 비활성화합니다. 그대로 두면 `확인` 을 연달아 누른 만큼 `onOk` 가 호출됩니다.

```js
DialogUtils.confirm({
  title: '삭제',
  message: 'PRT-0001 을 삭제할까요?',
  onOk: function (dialog) {
    dialog.buttons.Ok.disabled = true;
    deletePart('PRT-0001').then(function () {
      dialog.close();
    }, function () {
      dialog.buttons.Ok.disabled = false;
    });
  }
});
```

`확인` 버튼을 비활성화하면 포커스가 창 밖으로 나가서 Enter 와 Esc 가 동작하지 않습니다. 요청이 실패한 뒤에 다시 키보드로 조작할 수 있게 하려면 `dialog.buttons.Ok.disabled = false` 다음에 `dialog.buttons.Ok.getContent().focus()` 를 호출합니다.

### 닫힐 때 정리하기

세 함수 모두 만든 Dialog 를 반환합니다. `close` 이벤트는 `확인`, `취소`, Esc, 제목줄 X 가운데 어떤 방법으로 닫아도 발생합니다.

```js
const dialog = DialogUtils.open({
  title: '의견',
  content: UWA.createElement('div', { text: '내용' }),
  onOk: function (dialog) {
    dialog.close();
  }
});

dialog.addEventListener('close', function () {
  console.log('닫힘');
});
```

### 창 위에 창 띄우기

`onOk` 안에서 다른 창을 또 띄울 수 있습니다. 나중에 띄운 창이 위에 오고, Esc 는 맨 위의 창만 닫습니다.

```js
DialogUtils.open({
  title: '이름 바꾸기',
  content: UWA.createElement('div', { text: '내용', styles: { width: '360px' } }),
  onOk: function (first) {
    DialogUtils.confirm({
      title: '확인',
      message: '저장할까요?',
      onOk: function (second) {
        second.close();
        first.close();
      }
    });
  }
});
```

## 함수 목록

| 함수 | 반환값 | 하는 일 |
| --- | --- | --- |
| `open({ title, content, onOk, onCancel?, ...Dialog 옵션 })` | Dialog | `확인` / `취소` 버튼이 있는 모달 창을 엽니다 |
| `confirm({ title, message, onOk, onCancel? })` | Dialog | 메시지를 보여 주고 `확인` / `취소` 를 묻습니다 |
| `pickRows({ title, columns, rows, onOk, onCancel? })` | Dialog | 그리드에서 행을 골라 받습니다. `onOk(picked, dialog)` |

- `onOk` 와 `onCancel` 은 `function (dialog)` 입니다. `pickRows` 의 `onOk` 만 `function (picked, dialog)` 입니다.
- `confirm`, `pickRows` 도 나머지 값을 Dialog 옵션으로 전달합니다. 정해 둔 크기를 바꿀 때 `width`, `height` 를 함께 줍니다. `pickRows` 를 675 × 500 보다 작게 띄우려면 `minWidth`, `minHeight` 도 줍니다.
- 인자의 자세한 타입은 소스의 JSDoc 에 있습니다.

## OOTB 방식과 비교

| 항목 | OOTB 앱의 방식 | 이 모듈에서 다른 점 |
| --- | --- | --- |
| `ImmersiveFrame` | 열 때마다 새로 만들어 `document.body` 에 붙이고 `immersiveFrame` 옵션으로 전달. 닫은 뒤에 제거하는 앱(ENOSubscriptionMgmt)도 있고 남겨 두는 앱(ENXMeetingMgmt)도 있음 | `close` 이벤트에서 제거함 |
| 버튼 | 표준 `Ok`, `Cancel` 에 `label` 만 바꿈. `onClick` 안에서 `dialog.close()` | 라벨을 `확인`, `취소` 로 고정. `onCancel` 이 없으면 닫음 |
| `confirm` 크기 | `width: 500`, `height: 200` | 같음 |
| `pickRows` 크기 | 위젯 화면의 80%, `minWidth: 675`, `minHeight: 500`, `resizableFlag: true` | 같음 |

## 확인 상태

2025, 2026 webapps 를 서버 없이 띄워 함수 3개와 이 페이지의 예제를 실행했고, 두 버전의 결과가 같습니다. ENOVIA 서버와 3DDashboard 위젯 안에서의 실행, 터치 모드는 아직 확인하지 않았습니다.

## 전체 소스

::: details DialogUtils.js

<<< @/../Recipes/DialogUtils.js

:::
