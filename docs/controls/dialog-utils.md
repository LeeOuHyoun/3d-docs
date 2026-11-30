---
title: 보조 함수 모음 (DialogUtils)
---

# 보조 함수 모음 (DialogUtils) <Badge type="tip" text="로컬 실행 확인" />

다이얼로그를 띄울 때마다 되풀이되는 처리(틀을 붙이고 닫힐 때 없애기, 모달, `확인` / `취소` 단추)를 함수 3개로 묶은 보조 모듈입니다.

- ENOVIA 원본에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/DialogUtils.js` 파일 하나를 프로젝트 webapps 에 넣어서 씁니다.
- 안에서는 원본 `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/Controls/Button`, `DS/DataGridView/DataGridView` 만 부릅니다. 원본으로 직접 만드는 방법은 [다이얼로그 (Windows)](/controls/dialog) 에 있고, 이 페이지는 그것을 한 줄로 줄여 쓰는 방법입니다.

소스: [DialogUtils.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/DialogUtils.js) ([전체 소스](#전체-소스))

::: info 근거
Recipes/DialogUtils.js 와 그 안에서 부르는 원본. Windows.js 의 Window.close (`close` 이벤트를 낸 뒤 `autoCloseFlag` 면 `destroy()`), Dialog 의 표준 단추 (`Ok` 는 Enter, `Cancel` 은 Esc 에 연결, 단추를 눌러도 저절로 닫히지 않음), `width` / `height` 를 주지 않으면 내용에 맞춤, ImmersiveFrame.destroy (안의 창까지 정리). OOTB 호출부: 2025 의 ENX* / ENO* 앱 묶음 179개에서 이름으로 찾은 `new WUXDialog` 45곳(10개 앱)이 모두 `modalFlag: true` 와 `immersiveFrame` 을 줍니다. 그중 삭제 · 확인을 묻는 19곳은 16곳이 500 × 200 이고 14곳이 `Ok` + `Cancel` 단추입니다 (ENXMeetingMgmt, ENXDecisionMgmt, ENOUserGroupMgmt, ENXESignConfigApp). 목록 창의 크기와 틀 정리는 ENOSubscriptionMgmt 의 내 구독 목록 다이얼로그를 따랐습니다. 동작은 2025, 2026 원본 webapps 를 내 PC 에서 띄워 확인했습니다 ([확인 상태](#확인-상태)).
:::

## 불러오기

`DialogUtils.js` 를 `<3DSpace>/webapps/Recipes/` 에 넣으면 모듈 이름이 `DS/Recipes/DialogUtils` 가 됩니다 ([모듈 이름과 파일](/amd/#모듈-이름과-파일)). 화면 모듈의 의존성에 넣어 받습니다.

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
| `UWA/Core`, `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/Controls/Button` | 원본 모듈 |
| `DS/DataGridView/DataGridView`, `DS/TreeModel/TreeDocument`, `DS/TreeModel/TreeNodeModel` | 원본 모듈. `pickRows` 가 씁니다 |

- lodash 는 쓰지 않습니다. 원본 webapps 만 있으면 됩니다.
- 그리드가 없는 위젯에서 쓰면 DataGridView 묶음까지 불러옵니다 (2025 에서 js 파일 16개가 더 내려옴). 그리드를 쓰지 않는 위젯이면 `pickRows` 와 표의 둘째 줄 모듈을 지우고 씁니다.
- 다른 폴더에 두면 파일 첫 줄 `define('DS/Recipes/DialogUtils', ...)` 의 이름도 폴더에 맞게 바꿉니다. 이름이 맞지 않으면 오류 없이 `undefined` 가 들어옵니다 ([define / require 쓰는 법](/amd/#define-require-쓰는-법)).
- 파일을 따로 두면 처음 한 번 `Recipes/Recipes.js` 를 찾는 404 가 콘솔에 남습니다. 동작에는 문제가 없습니다 ([로더가 묶음 파일을 찾는 방법](/amd/#로더가-묶음-파일을-찾는-방법)).

## 먼저 알아 둘 것

### 창은 onOk 에서 직접 닫습니다

`확인` 을 눌러도 창은 저절로 닫히지 않습니다. `onOk` 가 받은 `dialog` 로 `dialog.close()` 를 부릅니다. OOTB 다이얼로그도 단추의 `onClick` 안에서 `dialog.close()` 를 직접 부릅니다.

닫지 않으면 창이 열린 채 남습니다. 그래서 값을 검사해서 잘못되었으면 닫지 않고 그냥 돌아오면 됩니다.

### 취소, Esc, Enter, 제목줄 X

| 조작 | 일어나는 일 |
| --- | --- |
| `취소` 단추 | `onCancel(dialog)` 을 부릅니다. `onCancel` 을 넣지 않았으면 창을 닫습니다 |
| Esc | `취소` 단추를 누른 것과 같습니다 |
| Enter | `확인` 단추를 누른 것과 같습니다. 입력칸에서 Enter 를 쳐도 됩니다 |
| 제목줄 X | `onCancel` 을 부르지 않고 바로 닫습니다 |

어느 것으로 닫혀도 `close` 이벤트가 납니다 ([닫힐 때 정리하기](#닫힐-때-정리하기)).

### 틀과 모달은 알아서 처리합니다

- 열 때마다 `ImmersiveFrame` 을 `document.body` 에 붙이고, 창이 닫힐 때 없앱니다. 틀을 따로 만들거나 넘길 필요가 없습니다.
- 모달이라서 창이 떠 있는 동안 뒤 화면은 눌리지 않습니다.
- 단추 글자는 화면 언어와 상관없이 `확인`, `취소` 입니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 함수 |
| --- | --- |
| 삭제처럼 확인 / 취소 묻기 | [`confirm`](#확인-묻기) |
| 입력칸이나 폼을 넣은 창 띄우기 | [`open`](#내용을-넣은-창) |
| 목록(그리드)에서 골라 받기 | [`pickRows`](#목록에서-고르기) |
| 값을 검사해서 잘못되었으면 창을 그대로 두기 | 모든 함수의 `onOk` ([내용을 넣은 창](#내용을-넣은-창)) |
| 서버 처리가 끝난 뒤에 닫기, 두 번 눌림 막기 | [서버 처리와 닫는 순서](#서버-처리와-닫는-순서) |
| 창 크기 정하기, 크기 조절 켜기 | `open` 에 Dialog 옵션을 같이 넘김 ([내용을 넣은 창](#내용을-넣은-창)) |
| 창이 닫힐 때 정리하기 | 돌려받은 `dialog` 의 `close` 이벤트 ([닫힐 때 정리하기](#닫힐-때-정리하기)) |
| 창 위에 확인 창 띄우기 | [창 위에 창 띄우기](#창-위에-창-띄우기) |

## 상황별 사용법

예제의 `UWA` 는 `UWA/Core`, `LineEditor` 는 `DS/Controls/LineEditor` 입니다. `deletePart()`, `renamePart()` 는 이미 갖고 있는 서버 호출 함수이고 Promise 를 돌려준다고 가정합니다.

### 확인 묻기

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
- 줄바꿈 문자(`\n`)에서 줄을 바꿉니다. 글이 길면 창 안에서 스크롤됩니다.
- 크기는 OOTB 확인 창과 같은 `width: 500`, `height: 200` 입니다. 화면에 보이는 바깥 크기는 502 × 227 입니다.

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

- `width`, `height` 를 주지 않으면 창이 내용 크기에 맞춰집니다. 위 예제는 내용 너비 360px 에 맞춰 382 × 132 로 뜹니다.
- 입력칸에 글자를 치고 바로 `확인` 을 누르거나 Enter 를 쳐도 `editor.value` 에 친 값이 들어 있습니다.
- 이름을 비우고 `확인` 을 누르면 `onOk` 가 닫지 않고 돌아오므로 창이 그대로 남습니다.

`onOk`, `onCancel` 을 뺀 나머지 값은 Dialog 옵션으로 그대로 넘어갑니다 ([자주 쓰는 옵션](/controls/dialog#자주-쓰는-옵션)). 크기를 정하거나 크기 조절을 켤 때 씁니다.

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

- `content` 에 문자열을 넣으면 HTML 로 해석됩니다. 글자만 보여 줄 때는 `confirm` 을 씁니다.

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

- `onOk` 의 첫 인자 `picked` 는 고른 행 객체 배열입니다. `rows` 에 넣은 객체 그대로라서 화면에 없는 키(`id`)도 돌아옵니다. 고르지 않고 `확인` 을 누르면 `[]` 입니다.
- 행을 누르면 그 행이 골라지고, Ctrl / Shift 로 여러 행을 고릅니다. 한 행만 받으려면 `onOk` 에서 `picked.length !== 1` 일 때 닫지 않고 돌아옵니다.
- 크기는 OOTB 목록 창과 같이 위젯 화면의 80% 이고 너비는 810 을 넘지 않습니다. 최소 675 × 500 이고, 모서리를 끌어 크기를 바꾸면 그리드도 따라 커집니다.
- 서버에서 받은 행을 보여 줄 때는 받은 뒤에 부릅니다. `fetchParts().then(function (rows) { DialogUtils.pickRows({ ..., rows: rows }); })`
- 창이 닫힐 때 그리드도 같이 정리합니다.
- 크기를 `widget.getViewportDimensions()` 로 정하므로 위젯의 `onLoad` 뒤에 부릅니다.

### 서버 처리와 닫는 순서

먼저 닫고 요청하는 것이 가장 간단합니다. [확인 묻기](#확인-묻기) 의 예제가 이 순서이고, OOTB 삭제 확인도 요청을 보내고 바로 닫습니다.

성공했을 때만 닫으려면 요청하는 동안 `확인` 단추를 끕니다. 끄지 않으면 `확인` 을 연달아 누른 만큼 `onOk` 가 불립니다.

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

### 닫힐 때 정리하기

세 함수 모두 만든 Dialog 를 돌려줍니다. `close` 이벤트는 `확인`, `취소`, Esc, 제목줄 X 어느 것으로 닫혀도 납니다.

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

`onOk` 안에서 다른 창을 또 띄울 수 있습니다. 나중에 띄운 창이 위에 오고, Esc 와 X 는 위의 창만 닫습니다.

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

| 함수 | 돌려받는 값 | 하는 일 |
| --- | --- | --- |
| `open({ title, content, onOk, onCancel?, ...Dialog 옵션 })` | Dialog | `확인` / `취소` 단추가 있는 모달 창을 엽니다 |
| `confirm({ title, message, onOk, onCancel? })` | Dialog | 글자를 보여 주고 `확인` / `취소` 를 묻습니다 |
| `pickRows({ title, columns, rows, onOk, onCancel? })` | Dialog | 그리드에서 행을 골라 받습니다. `onOk(picked, dialog)` |

- `onOk` 는 `function (dialog)`, `onCancel` 은 `function (dialog)` 입니다. `pickRows` 의 `onOk` 만 `function (picked, dialog)` 입니다.
- `confirm`, `pickRows` 도 나머지 값을 Dialog 옵션으로 넘깁니다. 정해 둔 크기를 바꿀 때 `width`, `height` 를 같이 줍니다.
- 인자의 자세한 형은 소스의 JSDoc 에 있습니다.

## 원본에서 가져온 것

| 이 모듈 | 원본 (OOTB 앱이 하는 방식) | 다른 점 |
| --- | --- | --- |
| 틀 | 열 때마다 `new ImmersiveFrame()` 을 `document.body` 에 붙여 `immersiveFrame` 으로 넘김 | `close` 이벤트에서 틀을 없앰 (ENOSubscriptionMgmt 방식). ENXMeetingMgmt 의 삭제 확인처럼 틀을 남기는 앱도 있음 |
| 단추 | 표준 `Ok`, `Cancel` 에 `label` 만 바꿈. `onClick` 안에서 `dialog.close()` | 글자를 `확인`, `취소` 로 고정. `onCancel` 이 없으면 닫음 |
| `confirm` 크기 | `width: 500`, `height: 200` | 같음 |
| `pickRows` 크기 | 위젯 화면의 80%, `minWidth: 675`, `minHeight: 500`, `resizableFlag: true` | 같음 |

## 확인 상태

- 2025, 2026 원본 webapps 를 ENOVIA 서버 없이 내 PC 에서 띄우고, UWA 단독 실행 위젯에서 함수 3개와 이 페이지의 예제를 모두 실행해 적은 동작을 확인했습니다 (Edge, 한국어 화면). 두 버전의 결과가 같았고 콘솔 오류는 없었습니다.
- 확인한 것: 창 크기 (`confirm` 502 × 227, 내용에 맞춘 `open` 382 × 132, 1184 × 733 위젯의 `pickRows` 812 × 613, 684 × 433 위젯에서 최소 크기 677 × 500), 모달로 뒤 화면이 막히는 것, `확인` 뒤에 창이 남는 것, `취소` / Esc / Enter / 제목줄 X, 닫힌 뒤 틀이 남지 않는 것, `message` 의 태그가 글자로 보이고 줄이 바뀌는 것, 긴 글의 스크롤, 입력칸에 친 값이 `onOk` 에서 읽히는 것, Ctrl 로 고른 두 행이 `id` 까지 돌아오는 것, 크기를 끌어 키웠을 때 그리드가 따라 커지는 것, `dialog.buttons.Ok.disabled` 로 끈 동안 눌리지 않는 것, 끄지 않고 두 번 누르면 `onOk` 가 두 번 불리는 것, 창 위에 띄운 창과 Esc / X, `close` 이벤트와 그리드 정리.
- 확인하지 않은 것: ENOVIA 서버와 3DDashboard 위젯 안에서의 실행, 터치 모드.

## 전체 소스

::: details DialogUtils.js

<<< @/../Recipes/DialogUtils.js

:::
