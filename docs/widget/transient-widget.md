# 다른 앱을 창으로 열기 (TransientWidget) <Badge type="info" text="원본 분석" />

`DS/TransientWidget/TransientWidget` 는 **다른 3DDashboard 앱(위젯)을 지금 화면 위에 창으로 여는** 모듈입니다. OOTB 에서 "속성 보기", "CA(Change Action, 변경 실행) 열기", "사용자 프로필 보기" 처럼 다른 앱의 화면을 잠깐 띄울 때 씁니다. 이렇게 열린 창을 OOTB 코드에서는 미리보기 창(Widget Preview)이라고도 합니다. 내용을 직접 그리는 다이얼로그가 필요하면 [다이얼로그](/controls/dialog) 를 씁니다.

샘플: [TransientSample.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/WidgetSample/TransientSample.html) (다른 앱 열기 / 닫기 / 숨기기, 자기 자신을 창으로 열기, 전달된 값 읽기). 3DDashboard 에서만 창이 열립니다. 단독 실행에서는 화면만 뜨고 `showWidget` 은 아무 일도 하지 않습니다.

## 열기

```js
require(['DS/TransientWidget/TransientWidget'], function (TransientWidget) {
  TransientWidget.showWidget('ENOLCMT_AP', '', {
    SelectedItem: [{ objectId: physicalId, metatype: 'businessobject', source: '3DSpace', tenant: platformId }],
    x3dPlatformId: platformId,
    isTransient: 'true',
    loadData: true
  }, {
    mode: 'panel',
    width: 650,
    height: 800
  });
});
```

- 모듈은 클래스가 아니라 **이미 만들어진 객체 하나** 를 반환합니다. `new` 하지 않습니다.
- 첫 인자는 앱 ID(`XXXXX_AP`) 또는 위젯 주소입니다. OOTB 호출은 모두 앱 ID 입니다.
- 셋째 인자(`widgetData`)는 열리는 앱의 **위젯 설정 값** 이 됩니다. 열린 앱은 `widget.getValue('키')` 로 읽습니다 (ENOChangeActionUX 가 `{ TransientCAPid: id }` 로 열고 ENOChgServices 가 `widget.getValue("TransientCAPid")` 로 읽음).
- 무엇을 전달할지는 **열리는 앱이 정합니다.** OOTB 앱마다 키가 다르므로(`SelectedItem`, `TransientCAPid`, `login` / `url` ...) 같은 앱을 여는 OOTB 호출부를 찾아 키를 맞춥니다.
- 위 예의 `ENOLCMT_AP` (OOTB 정보 앱)는 최상위에 준 `objectId` 키를 읽지 않고 `SelectedItem` 배열(항목 안의 `objectId`)과 `X3DContentId` 만 읽습니다 (EditPropWidget.js 의 시작 코드, LifecycleControls `EditPropDialog._launchTransientWidget`). 파라미터 표와 더 쉬운 방법(`EditPropCmdBase().launchProperties`)은 [OOTB 정보 창으로 열기](/controls/properties-panel#ootb-정보-창으로-열기) 에 있습니다.
- 3DPlay 앱(`X3DPLAW_AP`)은 `{ X3DContentId: JSON.stringify(3DXContent) }` 로 엽니다 (DMUPlayMarker, CAT3DAnnotationUtils). [3DPlay 앱으로 열기](/widget/3dplay#_3dplay-앱으로-열기-transientwidget) 를 봅니다.

| 인자 | 타입 | 설명 |
| --- | --- | --- |
| <code>widgetUrl</code> | <code>string</code> | 앱 ID 또는 위젯 주소 |
| <code>widgetTitle</code> | <code>string</code> / <code>{ widgetTitle }</code> | 제목. 대부분 <code>''</code> 로 두고 앱 제목을 씀 |
| <code>widgetData</code> | <code>object</code> / <code>string</code> | 열리는 앱의 설정 값, 또는 설정을 받을 주소 |
| <code>options</code> | <code>object</code> | 창을 여는 방식 (아래 표) |

| 옵션 | OOTB 에서 쓰는 값 | 설명 |
| --- | --- | --- |
| <code>mode</code> | <code>'panel'</code>, <code>'transient'</code> | <code>'panel'</code> 은 크기를 준 창, <code>'transient'</code> 는 기본 미리보기 창으로 보임 <Badge type="danger" text="검증 필요" /> |
| <code>width</code> / <code>height</code> | 650 ~ 800 / 700, 800 | <code>mode: 'panel'</code> 과 같이 씀 (px) |
| <code>closeSearch</code> | 직접 주지 않음 | <code>true</code> 면 창을 열 때 오른쪽 3DSearch 패널을 닫음 (SNSearchUX 가 처리). 주지 않으면 <code>showWidget</code> 이 채움 (아래) |

::: warning 창은 3DDashboard 가 그립니다
`showWidget` 은 PlatformAPI 로 `ShowWidget` 메시지를 보내기만 하고, 3DDashboard 최상위 창의 TopFrameManager 가 이 메시지를 받아 창을 그립니다. 그 코드는 3DSpace webapps 에 없어서 `mode` 값의 전체 목록과 창 모양은 확인하지 못했습니다. 위 표에는 OOTB 앱이 쓰는 값만 적었습니다.
:::

## 동작 방식

```text
showWidget(appId, title, data, options)
  → 사용자 설정을 읽어 options.closeSearch 를 정함
  → PlatformAPI.publish('ShowWidget', { appId, title, data, options })
  → TopFrameManager 를 아직 불러오지 않았으면, PubSub 'loadedTopFrameManager' 를 받았을 때 한 번 더 보냄
```

- 보내는 메시지 이름은 `ShowWidget`, `CloseWidget`, `Hide`, `Show`, `ResetWidget`, `AddModule`, `AddModules` 입니다 (`DS/TransientWidget/Tool/Mapping`).
- `options.closeSearch` 를 주지 않으면 사용자가 "새 탭에서 열기(전체 화면)" 설정을 켰는지로 정해집니다 (켜져 있지 않으면 `true`). 준 값은 그대로 둡니다 (`UWA.merge`). 2025 는 Me 설정 `OpenInNewTab = FullScreenExperience`, 2026 은 `DS/Dashboard/Utils.getAppUserPreferences({ appId })` 의 `preferences.openInNewTab` 을 확인합니다. <Badge type="warning" text="2026" />
- Me 설정을 위젯에서 읽는 방법은 [언어와 사용자 환경설정](/widget/i18n-preferences#betaoptions-getmepreference) 에 있습니다.
- 3DDashboard 밖(단독 실행)에서는 메시지를 받을 곳이 없어 아무것도 열리지 않습니다.

## 닫기, 숨기기, 열려 있는지 확인

| 메서드 | 설명 |
| --- | --- |
| <code>closeWidget(appId?)</code> | 그 앱의 창을 닫음. <code>appId</code> 를 빼면 지금 열려 있는 창을 닫음 |
| <code>hide()</code> / <code>show()</code> | 닫지 않고 숨김 / 다시 보임. 숨겨도 <code>isWidgetOpen()</code> 은 <code>true</code> |
| <code>isWidgetOpen(appId?)</code> | 창이 열려 있는지 |
| <code>isOpen</code> | 하나라도 열려 있는지 (위젯 안에서 호출하면 최상위 창의 값) |

`isWidgetOpen` 은 호출하는 위치에 따라 판단 방법이 다릅니다.

- 대시보드 최상위 창: `showWidget` / `closeWidget` 으로 기록한 앱 ID 목록에서 찾습니다.
- 위젯 안: **자기 자신이 미리보기 창인지** 를 확인합니다 (`widget.id` 에 `preview` 가 들어 있는지). `appId` 를 주면 `widget.getValue('appId')` 가 같을 때만 `true` 입니다.

::: tip 이미 창 안에서 열린 경우
OOTB(E6WCommonUI 의 프로필 보기)는 자기 앱이 이미 미리보기 창으로 떠 있으면(`isWidgetOpen(자기 앱 ID)` 가 `true`) 창을 또 열지 않고 `window.open(주소, '_blank')` 로 새 탭에 엽니다.
:::

## 예제

### 다른 앱 열기

<<< @/../WidgetSample/TransientSample.html#open{js}

### 창 안에서 또 열지 않기

<<< @/../WidgetSample/TransientSample.html#guard{js}

`widget.getValue('appId')` 는 3DDashboard 에 앱으로 등록된 위젯에서 자기 앱 ID 입니다. 등록하지 않고 Run Your App 으로 연 위젯에는 이 값이 없을 수 있지만, 그때도 `isWidgetOpen` 은 자기 위젯이 미리보기 창인지를 확인하므로 위 함수는 똑같이 동작합니다.

### 창으로 열린 위젯에서 값 읽기

전달한 값은 열린 앱의 위젯 설정 값이 됩니다. 받는 위젯은 `widget:preferences` 에 같은 이름의 `hidden` 설정을 정의해 두고 `widget.getValue` 로 읽습니다.

```html
<widget:preferences>
  <widget:preference name="sampleObjectId" type="hidden" defaultValue=""></widget:preference>
  <widget:preference name="sampleMessage" type="hidden" defaultValue=""></widget:preference>
</widget:preferences>
```

<<< @/../WidgetSample/TransientSample.html#receive{js}

설정에 정의하지 않은 키도 `showWidget` 으로 전달했을 때 `getValue` 로 읽히는지는 확인하지 않았습니다 <Badge type="danger" text="검증 필요" />. OOTB 의 `TransientCAPid` 처럼 받는 앱이 키를 정해 두는 것이 안전합니다.

### 내용을 직접 그리는 창 만들기

TransientWidget 은 등록된 앱을 여는 것이라 DataGridView 같은 컨트롤을 직접 넣을 수 없습니다. 그리드를 넣은 창은 [다이얼로그 안에 DataGridView 넣기](/controls/dialog#다이얼로그-안에-datagridview-넣기) 를 봅니다.

## TransientWidget 과 Dialog 고르는 기준

| 하고 싶은 일 | 쓸 것 |
| --- | --- |
| 다른 OOTB 앱 화면(속성, CA, 프로필)을 그대로 띄우기 | TransientWidget |
| 내 위젯을 다른 화면에서 창으로 띄우기 | TransientWidget (내 위젯이 3DDashboard 에 앱으로 등록되어 있어야 함 <Badge type="danger" text="검증 필요" />) |
| 확인 / 입력 / 목록 선택처럼 내용을 직접 그리기 | [Dialog](/controls/dialog) |
| OOTB 속성 화면을 창이 아니라 내 위젯 안에 넣기 | [속성 패널 (EditPropWidget)](/controls/properties-panel) |
| 성숙도를 바꾸는 OOTB 창 띄우기 | TransientWidget 이 아니라 MaturityCmd ([성숙도 변경, 개정](/rest-api/lifecycle)) |
| 내 위젯에서 고른 객체로 다른 앱 실행하기 | [Compass 에 선택 객체 알리기](/widget/compass-pubsub) |
