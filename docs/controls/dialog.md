# 다이얼로그 (Windows) <Badge type="info" text="원본 분석" />

다이얼로그는 사용자에게 확인을 받거나 값을 입력받을 때 화면 위에 띄우는 창입니다. `DS/Windows/Dialog` 로 제목, 내용, 아래쪽 버튼이 있는 창을 만듭니다. `modalFlag: true` 면 뒤 화면을 어두운 오버레이로 덮어, 창을 닫을 때까지 조작하지 못하게 합니다. 같은 `Windows` 모듈에 본 화면 옆에 붙여 두는 패널(`Panel`)과, 다이얼로그와 패널이 들어가는 컨테이너(`ImmersiveFrame`)가 있습니다.

샘플: [02_dialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/02_dialog.html) · [04_dialog_grid.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/04_dialog_grid.html) (다이얼로그 안에 DataGridView)

확인 창, 내용을 넣은 창, 선택 창을 함수 하나로 띄우는 보조 모듈은 [보조 함수 모음 (DialogUtils)](/controls/dialog-utils) 에 있습니다.

## 다이얼로그 띄우는 방법 고르기

ENOVIA 에서 창을 띄우는 방법은 다섯 가지입니다. OOTB 앱의 새 화면은 대부분 `DS/Windows/Dialog` 를 씁니다.

| 방법 | 바탕 | OOTB 에서 쓰는 곳 | 문서 |
| --- | --- | --- | --- |
| `DS/Windows/Dialog` (+ `ImmersiveFrame`) | WebUX (`DS/Windows/Window`) | ENX* / ENO* 앱의 생성, 삭제 확인, 상세 보기 다이얼로그 | 이 페이지 |
| `DS/UIKIT/Modal`, `DS/UIKIT/SuperModal` | **UWA** (`UWA/Controls/Abstract`) | 예전 UIKIT 화면의 모달, `alert` / `confirm` / `prompt` | [UIKIT](/controls/uikit#supermodal) · [UIKIT API](/controls/api/uikit#modal) |
| `DS/TransientWidget/TransientWidget` | PlatformAPI 메시지 | 다른 앱의 화면(속성, 변경 실행 CA, 프로필)을 창으로 열기 | [TransientWidget](/widget/transient-widget) |
| `DS/ENOFloatingPanel/ENOFloatingPanel` | UIKIT Modal 상속 | 위젯 안에 띄우는 패널. 공유, 접근 권한, 속성(POPUP), 첨부 창. 많은 앱이 씀 | [ENOVIA 공용 컴포넌트](/controls/enox-components#떠-있는-패널-enofloatingpanel) |
| `UWA/Controls/Overlay`, `Lightbox` | UWA | OOTB 앱에서는 거의 쓰지 않음 (Coachmark, VCXWebComposer) | 바로 아래 절 |

창이 아니라 위젯 안에 OOTB 속성 화면을 넣으려면 [속성 패널 (EditPropWidget)](/controls/properties-panel) 을 봅니다.

### UWA 로 다이얼로그 띄우기

**UWA 만으로 만든 다이얼로그 클래스는 OOTB 에서 거의 쓰지 않습니다.** UWA 는 다른 모달을 만드는 바탕으로 쓰입니다.

- `DS/UIKIT/Modal`, `SuperModal` 은 `UWA/Controls/Abstract` 를 상속하고 `UWA/Element`, `UWA/Event` 로 화면을 만듭니다. "UWA 기반 모달" 을 쓰려면 이것을 씁니다.
- `DS/Windows/Dialog` 는 WebUX 클래스이고, UWA 는 `UWA/Core` (`UWA.createElement`) 정도만 씁니다. OOTB 앱도 내용 요소를 `UWA.createElement` 로 만들어 `content` 에 넣습니다.
- `UWA/Controls/Popup` 은 다이얼로그가 아닙니다. `url`, `width`, `height`, `left`, `top`, `toolbar`, `menubar` 같은 옵션으로 **브라우저 새 창(`window.open`)** 을 엽니다.
- `UWA/Controls/Overlay` 는 부모 요소를 덮는 오버레이(옵션 `exclusive`, `closeable`, 메서드 `open()` / `close()` / `toggle()`), `UWA/Controls/Lightbox` 는 Overlay 에 `setContent()` / `addContent()` 를 더한 것입니다. 제목줄, 버튼, Enter / Esc 처리가 없어서 다이얼로그로 쓰려면 직접 만들어야 합니다.

## 모달 다이얼로그 열기

```js
require(['UWA/Core', 'DS/Windows/Dialog', 'DS/Controls/Button'], function (UWA, Dialog, Button) {
  const body = UWA.createElement('div', { styles: { padding: 12 }, text: '선택한 부품 3건을 승인합니다.' });

  const dlg = new Dialog({
    title: '승인',
    content: body,
    modalFlag: true,
    width: 400,
    buttons: {
      Ok: new Button({
        onClick: function (e) {
          console.log('승인 처리');
          e.dsModel.dialog.close();
        }
      }),
      Cancel: new Button({
        onClick: function (e) { e.dsModel.dialog.close(); }
      })
    }
  });

  dlg.addEventListener('close', function () { console.log('닫힘'); });
});
```

- **만들면 바로 보입니다.** `inject` 를 호출하지 않아도 `document.body` 에 붙습니다 (`immersiveFrame` 을 주면 그 안에 붙음).
- 위치를 주지 않으면 화면(또는 ImmersiveFrame) 가운데에 놓입니다.
- `content` 에는 DOM 요소, WebUX 컨트롤(`new LineEditor()` 로 만든 객체 등), 문자열을 넣습니다. 문자열은 HTML 로 해석되므로, 사용자가 입력한 값은 위 예제처럼 요소의 `text` 로 넣습니다.

## 버튼 (buttons)

`buttons` 객체의 **키 이름이 버튼 종류** 입니다. 값에는 `DS/Controls/Button` 을 넣습니다.

| 키 | 기본 라벨 (ko) | 역할 | Enter / Esc |
| --- | --- | --- | --- |
| `Ok` | 확인 | Accept | Enter |
| `Open` | 열기 | Accept | Enter |
| `Save` | 저장 | Accept | Enter |
| `SaveAll` | 모두 저장 | Accept | Enter |
| `Retry` | 재시도 | Accept | Enter |
| `Ignore` | 무시 | Accept | Enter |
| `Yes` / `YesToAll` | 예 / 모두 예 | Yes | Enter |
| `No` / `NoToAll` | 아니요 / 모두 아니요 | No | Esc |
| `Cancel` | 취소 | Reject | Esc |
| `Abort` | 중단 | Reject | Esc |
| `Close` | 닫기 | Reject | Esc |
| `Apply` | 적용 | Apply | - |
| `Reset` / `RestoreDefaults` | 재설정 / 기본값 복원 | Reset | - |
| `Discard` | 취소 | Destructive | - |
| `Help` | 도움말 | Help | - |

- 버튼에 `label` 이 없으면 위 라벨이 들어갑니다. 다른 라벨은 `new Button({ label: '승인' })` 처럼 줍니다. `Discard` 는 한국어 번역이 `Cancel` 과 똑같이 "취소" 이므로, 둘을 함께 쓸 때는 `label` 을 직접 줍니다.
- 버튼의 강조 모양(`emphasize`)은 Dialog 가 정합니다. Accept / Yes 역할은 `primary`, 나머지는 `secondary` 입니다. 버튼에 직접 준 `emphasize` 는 무시됩니다.
- 표시 순서는 넣은 순서와 상관없이 정해져 있습니다: `Ok`, `Open`, `Save`, `Apply`, `Reset`, `RestoreDefaults`, `Help`, `SaveAll`, `Yes`, `YesToAll`, `No`, `NoToAll`, `Abort`, `Retry`, `Ignore`, `Discard`, `Cancel`, `Close`.
- Enter 는 위 표시 순서에서 가장 앞에 있는 Accept / Yes 버튼을, Esc 는 가장 앞에 있는 Reject / No 버튼을 클릭한 것과 같습니다. 그래서 `Yes`, `No`, `Cancel` 을 함께 넣으면 Esc 를 누를 때 `Cancel` 이 아니라 `No` 가 눌립니다.
- Dialog 는 버튼마다 `dialog` 속성을 넣어 줍니다. 핸들러에서는 `e.dsModel.dialog` 로 다이얼로그를 얻습니다.
- 목록에 없는 키(`Delete` 등)를 넣으면 콘솔에 `Error in Window : "Delete" is not a valid standard button` 이 출력되고 무시됩니다.

::: warning 버튼을 눌러도 자동으로 닫히지 않습니다
`Ok`, `Cancel` 을 포함해 모든 버튼은 클릭 이벤트만 발생시킵니다. 닫으려면 핸들러에서 `e.dsModel.dialog.close()` 를 호출합니다. 버튼에 `onClick` 이 없으면 Esc 로 `Cancel` 을 눌러도 아무 일도 일어나지 않습니다. 오른쪽 위 X 버튼만 스스로 `close()` 를 호출합니다.
:::

버튼을 비활성화하려면 `dlg.buttons.Ok.disabled = true` 처럼 버튼의 속성을 바꿉니다.

### 표준 이름이 아닌 버튼

`buttons` 를 비우고 `customButtonsDefinition` 에 Button 옵션 배열을 줍니다. Enter 와 Esc 를 누를 때 실행할 버튼은 `role` 로 정합니다.

```js
const dlg = new Dialog({
  title: '변경 확인',
  content: body,
  modalFlag: true,
  customButtonsDefinition: [
    { label: '저장 후 닫기', emphasize: 'primary', role: 'validate', onClick: function (e) { saveAndClose(e.dsModel.dialog); } },
    { label: '저장 안 함', onClick: function (e) { e.dsModel.dialog.close(); } },
    { label: '돌아가기', role: 'escape', onClick: function (e) { e.dsModel.dialog.close(); } }
  ]
});
```

| `role` | 뜻 |
| --- | --- |
| `'validate'` (`WUXCustomButtonRoleEnum.Validate`) | Enter 를 누르면 이 버튼이 눌림 |
| `'escape'` (`WUXCustomButtonRoleEnum.Escape`) | Esc 를 누르면 이 버튼이 눌림 |

이 방식에서는 버튼에 준 `emphasize` 가 그대로 적용됩니다. 만들어진 버튼은 `dlg.getCustomButtons()` 로 얻습니다.

### 아래쪽 체크박스

```js
const dlg = new Dialog({
  title: '삭제',
  content: '선택한 문서를 삭제합니다.',
  modalFlag: true,
  checkboxInfos: { label: '다시 묻지 않음', checkFlag: false },
  buttons: { Ok: new Button({ onClick: onOk }), Cancel: new Button({ onClick: onCancel }) }
});

function onOk(e) {
  console.log('다시 묻지 않음', dlg.checkboxInfos.checkFlag);
  e.dsModel.dialog.close();
}
```

사용자가 체크박스를 누르면 `checkboxInfos.checkFlag` 도 함께 바뀝니다.

<Badge type="warning" text="2026" /> `identifier` 와 `checkboxInfos.saveCheckStateInPreferences: true` 를 주면 체크 상태가 localStorage 에 저장되고, `Dialog.getCheckBoxInfoStateInPreferences(identifier)` 로 열기 전에 읽을 수 있습니다. `customButtonsDefinition` 항목에 `secondaryActions` 를 주면 그 버튼이 분할 버튼(다른 동작을 고르는 펼침 메뉴가 붙은 버튼)이 됩니다. 예제는 [다시 묻지 않음 저장](/controls/window-layout#다시-묻지-않음-저장-2026) 에 있습니다.

## 닫기와 다시 열기

| 방법 | 결과 |
| --- | --- |
| `dlg.close()` | `close` 이벤트를 발생시킨 뒤 `destroy()`. `autoCloseFlag: false` 면 이벤트만 발생하고 창은 그대로 보임 |
| X 버튼 | `close()` 와 같음. `closeButtonFlag: false` 로 숨김 |
| `dlg.visibleFlag = false` | 숨기기만 함. `true` 로 다시 보임 |
| `dlg.destroy()` | `close` 이벤트 없이 정리 |

::: warning 닫은 다이얼로그는 다시 쓸 수 없습니다
기본 설정에서는 `close()` 하면 `destroy()` 까지 되어 객체를 다시 쓸 수 없습니다. 같은 창을 여러 번 열려면 열 때마다 새로 만들거나, `autoCloseFlag: false` 로 만들고 `visibleFlag` 로 숨기거나 다시 보이게 합니다. 이때는 X 버튼을 눌러도 창이 사라지지 않으므로, `close` 이벤트에서 `dlg.visibleFlag = false` 를 넣어 숨깁니다.
:::

## 자주 쓰는 옵션

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>title</code> | <code>''</code> | 제목 |
| <code>content</code> | <code>null</code> | 내용 |
| <code>modalFlag</code> | <code>false</code> | 뒤 화면을 오버레이로 덮고 조작을 막음 |
| <code>buttons</code> | <code>{}</code> | 표준 버튼 |
| <code>width</code> / <code>height</code> | <code>-1</code> | 크기 (px). <code>height</code> 는 제목줄을 뺀 높이. <code>-1</code> 이면 내용에 맞춤 |
| <code>minWidth</code> / <code>minHeight</code> | <code>150</code> / <code>0</code> | 최소 크기 |
| <code>resizableFlag</code> | <code>false</code> | 가장자리나 모서리를 드래그해 크기 조절 |
| <code>movableFlag</code> | <code>true</code> | 제목줄을 드래그해 이동 |
| <code>closeButtonFlag</code> | <code>true</code> | X 버튼 표시 |
| <code>maximizeButtonFlag</code> | <code>false</code> | 최대화 버튼 표시 |
| <code>autoCloseFlag</code> | <code>true</code> | <code>close()</code> 할 때 <code>destroy()</code> 까지 함 |
| <code>immersiveFrame</code> | <code>null</code> | 창을 넣을 ImmersiveFrame |
| <code>position</code> | - | <code>{ my: 'center', at: 'center', of: 요소, offsetX: 0, offsetY: 0 }</code> |
| <code>header</code> | <code>null</code> | 제목줄 아래 내용 위에 놓을 요소 |
| <code>titleBarButtons</code> <Badge type="warning" text="2026" /> | <code>Close</code> | 제목줄 버튼 (Close, Maximize, Settings, Information, Help 비트 조합) |

전체 목록은 [Windows API](/controls/api/windows) 에 있습니다.

::: warning className 은 없습니다
Dialog 에는 `className` 옵션이 없어서 `new Dialog({ className: 'my-dialog', ... })` 처럼 넣어도 무시됩니다. CSS 클래스는 만든 뒤에 `dlg.getContent().addClassName('my-dialog')` 로 추가합니다.
:::

## 이벤트

| 이벤트 | 시점 |
| --- | --- |
| <code>close</code> | <code>close()</code> 호출 또는 X 버튼. <code>destroy()</code> 하기 전에 발생 |
| <code>visibleStateChange</code> | <code>visibleFlag</code> 변경 |
| <code>activate</code> / <code>deactivate</code> | 활성 창(마지막으로 열렸거나 누른 창)이 됨 / 다른 창이 활성 창이 됨 |
| <code>move</code> | 위치 변경 |
| <code>resize</code> | 크기 변경 (<code>width</code> / <code>height</code>, 최대화, 가장자리에 붙임). 안의 컨트롤에도 전달됨 |
| <code>startResize</code> / <code>stopResize</code> | 사용자가 크기 조절 손잡이를 누름 / 놓음 (<code>e.options.side</code>) |
| <code>startWindowDrag</code> / <code>windowDrag</code> / <code>stopWindowDrag</code> | 제목줄 드래그 시작 / 이동 중 / 끝 |
| <code>expand</code> / <code>collapse</code> | 펼침 / 접힘 |
| <code>settingsStateChange</code> / <code>informationStateChange</code> / <code>helpTrigger</code> <Badge type="warning" text="2026" /> | 제목줄 설정 / 정보 / 도움말 버튼 |

전체 이벤트(`visibilityChange`, `prePlaceChange` / `placeChange`, `contentVisibleStateChange` ...)는 [Windows API › Window](/controls/api/windows#window) 에 있습니다.

## 확인 / 취소 묻기

묻고 나서 결과를 콜백으로 받는 함수를 만들어 두면 편합니다. 예제의 버튼은 `예`, `아니요` 이고, 키를 `Ok`, `Cancel` 로 바꾸면 `확인`, `취소` 가 됩니다.

```js
function confirmDialog(title, message, callback) {
  let answered = false;
  const dlg = new Dialog({
    title: title,
    content: UWA.createElement('div', { styles: { padding: 12 }, text: message }),
    modalFlag: true,
    buttons: {
      Yes: new Button({ onClick: function (e) { answered = true; e.dsModel.dialog.close(); callback(true); } }),
      No: new Button({ onClick: function (e) { answered = true; e.dsModel.dialog.close(); callback(false); } })
    }
  });
  dlg.addEventListener('close', function () {
    if (!answered) { callback(false); }
  });
}

confirmDialog('삭제', 'PRT-0001 을 삭제할까요?', function (ok) { console.log(ok); });
```

X 버튼으로 닫힌 경우도 `close` 에서 처리합니다. UIKIT 에는 같은 일을 하는 `SuperModal.confirm` 이 있습니다 ([UIKIT](/controls/uikit#supermodal)). ImmersiveFrame 과 버튼까지 만들어 주는 보조 함수는 [`DialogUtils.confirm`](/controls/dialog-utils#확인-취소-묻기) 입니다.

## OOTB 앱의 다이얼로그 패턴

ENX* / ENO* 앱은 다이얼로그 하나를 모듈 하나(`DS/앱/View/Dialog/RemoveXxx` 처럼)로 만들고, 여는 함수 하나만 반환합니다. 삭제 확인 다이얼로그(ENXMeetingMgmt 의 RemoveMeeting)를 일반화하면 아래와 같습니다.

```js
define('DS/MyApp/View/Dialog/RemoveItems', [
  'UWA/Core',
  'DS/Windows/Dialog',
  'DS/Windows/ImmersiveFrame',
  'DS/Controls/Button',
  'i18n!DS/MyApp/assets/nls/MyApp'
], function (UWA, WUXDialog, WUXImmersiveFrame, WUXButton, NLS) {
  'use strict';

  let dialog;

  function open(items) {
    const deletable = items.filter(function (item) { return item.canDelete; });
    const list = UWA.createElement('ul');
    items.forEach(function (item) {
      UWA.createElement('li', { text: item.title }).inject(list);
    });

    const content = UWA.createElement('div');
    UWA.createElement('div', { text: NLS.removeWarning }).inject(content);
    list.inject(content);

    const immersiveFrame = new WUXImmersiveFrame();
    immersiveFrame.inject(document.body);

    dialog = new WUXDialog({
      modalFlag: true,
      width: 500,
      height: 200,
      title: NLS.removeHeader.replace('{count}', deletable.length),
      content: content,
      immersiveFrame: immersiveFrame,
      buttons: {
        Ok: new WUXButton({
          label: NLS.Delete,
          disabled: deletable.length < 1,
          onClick: function () { removeConfirmed(deletable); }
        }),
        Cancel: new WUXButton({
          onClick: function (e) { e.dsModel.dialog.close(); }
        })
      }
    });
  }

  function removeConfirmed(items) {
    console.log('삭제', items);
    dialog.close();
  }

  return { open: open };
});
```

- **ImmersiveFrame 을 `document.body` 에 붙이고 `immersiveFrame` 으로 전달합니다.** OOTB 위젯도 대부분 이렇게 합니다. 위젯은 자기 iframe 안에서 실행되므로 `document.body` 도 위젯 영역입니다.
- 버튼은 표준 키(`Ok`, `Cancel`)를 쓰고 `label` 만 바꿉니다 (`Ok` 에 `NLS.Delete`). 그래서 Enter / Esc 동작과 primary 강조가 그대로 적용됩니다.
- 지울 수 있는 항목이 없으면 `disabled: true` 로 `Ok` 를 비활성화합니다. OOTB 는 지울 수 있는 항목과 지울 수 없는 항목을 나누어 보여 주는데, 위 예제는 한 목록으로 줄였습니다.
- 선택한 항목이 없을 때 OOTB 는 다이얼로그를 띄우지 않고 알림 메시지(`level: 'warning'`)만 보여 줍니다 ([알림 메시지](/controls/notifications)).
- OOTB 의 생성 다이얼로그(CreateMeetingDialog, NewDialog)도 같은 방식으로 만들고, `content` 에 탭이나 폼을 넣습니다.

::: warning 열 때마다 만든 ImmersiveFrame 이 남습니다
위 패턴(RemoveMeeting)은 열 때마다 `new ImmersiveFrame()` 을 `document.body` 에 붙이고, 다이얼로그를 닫아도 제거하지 않습니다. 직접 만들 때는 위젯에 ImmersiveFrame 하나를 만들어 두고 모든 다이얼로그가 함께 쓰게 합니다 ([샘플 04](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/04_dialog_grid.html) 가 이 방식).

ENOSubscriptionMgmt (ViewSubscriptionsDialog) 처럼 `close` 이벤트에서 `immersiveFrame.destroy()` 를 호출하는 OOTB 도 있습니다. `immersiveFrame.destroy()` 는 안에 있는 다이얼로그까지 정리하므로 다이얼로그의 `destroy()` 가 두 번 실행되지만, 2025 와 2026 모두 오류가 나지 않고 뒤에 등록한 `close` 처리도 그대로 호출됩니다. [DialogUtils](/controls/dialog-utils) 와 [gridDialog](/controls/grid-dialog) 가 이 방식입니다.
:::

## 다이얼로그 안에 DataGridView 넣기 <Badge type="tip" text="로컬 실행 확인" />

목록에서 고르는 선택 창이나 목록을 보여 주는 창처럼, 다이얼로그 안에 그리드를 넣는 방법입니다. OOTB 에서는 ENOSubscriptionMgmt 의 ViewSubscriptionsDialog (구독 목록 그리드 + 툴바) 가 이 형태입니다.

샘플: [04_dialog_grid.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/ControlsSample/04_dialog_grid.html) (선택 창, 찾기 입력란 + 그리드)

함수 하나로 여는 레시피는 [그리드 선택 창 (gridDialog)](/controls/grid-dialog) 에 있습니다.

<<< @/../ControlsSample/04_dialog_grid.html#pick{js}

내용 요소의 CSS 는 아래와 같습니다.

```css
.dlg-grid-body { position: relative; height: 100%; }
.dlg-grid-body .grid-area { position: absolute; top: 0; left: 0; right: 0; bottom: 0; }
```

- **Dialog 에 `height` 를 꼭 줍니다.** `height` 는 제목줄을 뺀 높이라서 화면에 보이는 창은 제목줄만큼 더 높고, 내용 영역은 `height` 에서 버튼 줄의 높이를 뺀 px 값이 됩니다. 기본값 `-1` 이면 내용 영역이 `height: auto` 라서 그리드 높이가 0 이 되어 보이지 않습니다.
- 내용 요소에 `position: relative; height: 100%` 를 주고, 그리드는 그 안에 넣습니다. 그리드를 넣은 컨테이너 요소에 `position` 이 없으면 그리드가 페이지 전체를 덮습니다 ([기본 그리드](/datagridview/getting-started), [자주 틀리는 점](/guide/faq)).
- `resizableFlag: true` 를 주고 창 크기를 바꾸면 그리드 크기도 함께 바뀝니다. 이때 Dialog 는 `resize` 이벤트를 발생시킵니다.
- ViewSubscriptionsDialog 는 크기를 위젯 화면 크기의 80% 로 정합니다: `width` 는 `widget.getViewportDimensions().width * 0.8` (이 값이 800 을 넘으면 810 으로 고정), `height` 는 `widget.getViewportDimensions().height * 0.8`, `minWidth: 675`, `minHeight: 500`.
- 선택된 행은 `treeDocument.getSelectedNodes()` 로 읽고, 선택이 바뀔 때 `getXSO().onPostAdd` / `onPostRemove` 에서 `Ok` 버튼의 `disabled` 를 바꿉니다 ([우클릭 메뉴와 선택](/datagridview/context-menu#선택-변경-받기)).
- 닫을 때 `grid.destroy()` 로 그리드를 정리합니다.
- 그리드 위에 툴바나 찾기 입력란을 두려면 그 줄의 높이를 정해 두고 그리드 영역을 `top` 으로 그만큼 내립니다. ViewSubscriptionsDialog 는 그리드 요소에 `style.top = '40px'` 을 줍니다. 샘플에서는 `openFilterDialog` 함수가 이 형태입니다.

샘플의 `부품 선택` 창은 행을 고르기 전에는 `선택` 버튼을 누를 수 없습니다. 행을 고르고 `선택` 을 누르면 창이 닫히면서 그리드를 정리하고, 고른 행을 `onPicked` 함수로 전달합니다. 찾기 입력란이 있는 창에서는 검색어를 입력하면 맞는 행만 남습니다.

## ImmersiveFrame

다이얼로그와 패널이 들어가는 컨테이너입니다. 창이 위젯 영역 안에만 뜨게 하거나, 패널을 가장자리에 붙일 때 씁니다.

```js
require(['DS/Windows/ImmersiveFrame', 'DS/Windows/Dialog'], function (ImmersiveFrame, Dialog) {
  const frame = new ImmersiveFrame();
  frame.inject(widget.body);   // 부모는 position 이 있고 높이가 있어야 함

  new Dialog({ title: '속성', content: body, immersiveFrame: frame, modalFlag: true });
});
```

- ImmersiveFrame 은 `position: absolute; top/left/right/bottom: 0` 으로 부모를 꽉 채웁니다. 부모에 `position: relative` 와 높이를 줍니다.
- `immersiveFrame` 을 준 다이얼로그는 ImmersiveFrame 의 가운데에 놓이고, 모달 오버레이도 그 안만 덮습니다.
- 창 뒤에 그리드 같은 본 화면을 두려면 `frame.setContentInBackgroundLayer(el)` 을 씁니다.
- 화면을 닫을 때 `frame.destroy()` 하면 안에 있는 창도 정리됩니다 (`destroyAllWindows()` 는 창만 정리).

| 메서드 | 설명 |
| --- | --- |
| `setContentInBackgroundLayer(el)` | 창 뒤의 배경 층에 요소 넣기 |
| `getFreeZone()` | 패널이 붙지 않은 가운데 영역 |
| `addWindow(win)` / `removeWindow(win)` | 창 추가 / 제거. `immersiveFrame` 옵션을 주면 자동으로 추가되므로 직접 호출할 일은 드묾 |
| `getDockingElement(area)` | 창을 붙이는 좌 / 우 / 위 / 아래 영역 |
| `dockWindow(win, area)` / `undockWindow(win)` | 창을 가장자리에 붙이기 / 떼기 ([가장자리에 붙이기](/controls/window-layout#가장자리에-붙이기)) |
| `destroyAllWindows()` | 안의 창 모두 정리 |

이벤트: `addWindow`(창이 추가됨), `removeWindow`(창이 제거됨), `freeZoneResize`(패널이 붙지 않은 가운데 영역의 크기가 바뀜).

## Panel

속성이나 트리처럼 본 화면 옆에 두고 보는 내용을 넣는 창입니다 (`Window` 상속). ImmersiveFrame 의 상하좌우 가장자리에 붙이거나 띄워 둡니다.

```js
const panel = new Panel({
  title: '속성',
  content: propertyEl,
  immersiveFrame: frame,
  currentDockArea: WUXDockAreaEnum.RightDockArea,
  width: 320
});
```

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>currentDockArea</code> | <code>NoneDockArea</code> | 붙는 위치. <code>WUXDockAreaEnum</code> 의 <code>NoneDockArea</code> (떠 있음), <code>LeftDockArea</code>, <code>RightDockArea</code>, <code>TopDockArea</code>, <code>BottomDockArea</code> |
| <code>allowedDockAreas</code> | 상하좌우 모두 | 붙일 수 있는 위치 (<code>WUXDockAreaEnum</code> 값의 비트 합). 여기에 없는 위치에는 코드로도 붙지 않음 |
| <code>verticallyStretchableFlag</code> | <code>false</code> | <code>true</code> 면 좌우에 붙은 패널이 세로를 꽉 채움. <code>false</code> 면 내용이나 <code>height</code> 만큼만 차지함 |
| <code>collapsibleFlag</code> | <code>true</code> | 접기 버튼 표시 |
| <code>floatableFlag</code> | <code>true</code> | 떼어서 띄울 수 있음 |
| <code>pinnedFlag</code> | <code>false</code> | 탭으로 묶었을 때 이 창의 탭을 고정함. 다른 탭을 골라도 함께 보임 |
| <code>showTitleFlag</code> | <code>true</code> | 제목 표시 |

`WUXDockAreaEnum`, `WUXStandardButtonEnum` 같은 열거형은 `DS/Windows/*` 를 불러오면 전역 변수로 만들어지므로 따로 불러오지 않습니다.

Panel 을 탭으로 묶기, `dockWindow` 로 붙이기, `identifier` 로 위치 저장, 떠 있는 도구 창(ImmersiveWindow)은 [창 묶기, 붙이기, 위치 저장](/controls/window-layout) 에 있습니다. 창이 아닌 분할 레이아웃(왼쪽 | 가운데 | 오른쪽)은 [분할 레이아웃 (DockingElement)](/controls/docking-element) 를 봅니다.
