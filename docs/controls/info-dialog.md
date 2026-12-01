---
title: 정보 보기 창 (infoDialog)
---

# 정보 보기 창 (infoDialog) <Badge type="tip" text="로컬 실행 확인" />

다이얼로그에 `라벨 : 값` 을 두 칸 표로 보여 주는 레시피입니다. 표에는 테두리가 없고, 값은 글자로만 보여 줍니다. 서버에서 값을 받는 동안에는 창을 먼저 띄우고 가운데에 "로드 중..." 을 보여 줍니다. 그리드처럼 체크 표시, 행 선택, 정렬은 없습니다.

- 레시피는 ENOVIA 원본에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/infoDialog/infoDialog.js` 파일 하나를 프로젝트 webapps 에 넣어서 씁니다. 안에서는 원본 `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/Controls/ModalLoader` 만 부릅니다.
- 입력을 받는 창은 [보조 함수 모음 (DialogUtils)](/controls/dialog-utils), 목록에서 고르는 창은 [그리드 고르기 창 (gridDialog)](/controls/grid-dialog) 에 있습니다.

소스: [infoDialog.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.js) · [infoDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.html) (바로 열어 보는 위젯) · [전체 소스](#전체-소스)

::: info 근거
Windows.js 의 Dialog (`width`, `height` 를 주지 않으면 내용 크기에 맞춤, `customButtonsDefinition` 은 `emphasize` 를 덮어쓰지 않음, `role: 'escape'` 단추는 Esc 로 눌림, `resizableFlag`, `close` · `visibilityChange` 이벤트, 활성화될 때 `_setFocus` 가 내용 안 첫 포커스 요소를 먼저 고름), ImmersiveFrame. Controls.js 의 ModalLoader (`displayModalLoader` / `removeModalLoader`, 글자를 주지 않으면 번역된 "로드 중..."). 표 모양은 OOTB ENOUserGroupMgmt 의 멤버 추가 창(`add-member-table`: 테두리 없는 `table`, 첫 칸 `width: 110px`, `color: #8e8e8e`, `font: 12px arial`, 칸 `padding: 10px`)을 따랐습니다. 동작은 2025, 2026 원본 webapps 를 내 PC 에서 띄워 확인했습니다 ([확인 상태](#확인-상태)).
:::

## 쓰는 법

`require(['DS/Recipes/infoDialog/infoDialog'], function (infoDialog) { ... })` 로 불러와서 `infoDialog.open` 을 부릅니다. 데모 위젯의 단추 처리 그대로입니다.

<<< @/../Recipes/infoDialog/infoDialog.html#open{js}

## open(options)

| 옵션 | 값 | 설명 |
| --- | --- | --- |
| `title` | 문자열 | 다이얼로그 제목 |
| `rows` | `{ label, value }` 배열, 또는 그 배열을 돌려주는 Promise | 위에서부터 한 줄씩 보여 줍니다. `value` 는 글자로 넣습니다 (HTML 로 해석하지 않음). Promise 면 받을 때까지 "로드 중..." 을 띄웁니다 |
| 그 밖 | Dialog 옵션 | `width`, `height` 처럼 Dialog 옵션을 그대로 넘깁니다 |

`open` 은 만든 Dialog 를 돌려줍니다. 코드에서 닫을 때는 `dialog.close()` 를 부릅니다.

## 화면 동작

- 아래쪽에 파란 `닫기` 단추 하나만 있습니다. `닫기`, Esc, 제목줄 X 모두 창을 닫고 ImmersiveFrame 도 정리합니다. 로딩 중에도 닫을 수 있습니다.
- 오른쪽 아래 모서리를 끌어 크기를 바꿉니다.
- `rows` 가 Promise 면 창을 먼저 띄우고 가운데에 원형 아이콘과 "로드 중..." 을 보여 줍니다 (WebUX ModalLoader). 받으면 가리개를 지우고 표를 그리며, 창 높이가 내용에 맞춰 늘어납니다.
- Promise 가 실패하면 가리개만 사라지고 빈 창이 남으며, 콘솔에 오류가 나옵니다. 실패를 알리려면 넘기기 전에 `catch` 에서 처리합니다 (예: `load().catch(() => [{ label: '오류', value: '조회하지 못했습니다' }])`).
- 모달입니다. 열 때마다 `ImmersiveFrame` 을 `document.body` 에 붙입니다.
- `width` 를 주지 않으면 창이 내용 폭에 맞춰져 좁아집니다 (짧은 값 두 줄일 때 226px). 데모처럼 `width` 를 주는 편이 보기 좋습니다.
- 값이 길면 칸 안에서 줄을 바꿉니다. 라벨은 줄을 바꾸지 않고, 두 줄 이상인 값과 맞도록 위쪽에 붙입니다 (OOTB 는 입력칸 옆이라 가운데 정렬).

## 바꿔 쓰기

| 하고 싶은 일 | 방법 |
| --- | --- |
| 라벨 칸 폭 바꾸기 | `infoDialog.js` 의 첫 칸 `width`, `minWidth` 를 바꿉니다 |
| 줄이 많아 창이 길 때 | `height` 를 주면 내용 영역에 세로 스크롤이 생깁니다 |
| 로딩 글자 바꾸기 | `displayModalLoader(content, '조회 중...')` 처럼 글자를 주고, `removeModalLoader` 에도 **같은 글자** 를 줍니다 ([ModalLoader](/controls/webux-controls#loader-modalloader)) |

## 확인 상태

2025, 2026 원본 webapps 를 `npm run samples` 로 띄우고 [infoDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.html) 을 Edge 로 열어 확인했습니다. 두 버전 결과가 같았습니다. ENOVIA 서버에서는 아직 확인하지 않았습니다.

| 확인한 것 | 결과 |
| --- | --- |
| 데모 (`width: 420`, 1초 뒤 5줄) | 로딩 중 422 × 172 에 "로드 중...", 받은 뒤 422 × 288 (줄 높이 36px, 긴 설명은 두 줄 52px) |
| `닫기` 단추 | `wux-ui-state-primary` (파란색) |
| 모서리를 끌어 키우기 (+150, +100) | 575 × 391 |
| 배열로 넘기기 | 가리개 없이 바로 표 |
| 라벨 칸 | 110px, `#8e8e8e`, 12px arial, 테두리 없음 |
| `width` 없이 열기 (짧은 값 2줄) | 226 × 172 |
| 실패한 Promise | 가리개 사라짐, 빈 창, 콘솔에 오류 |
| `닫기`, Esc, 제목줄 X (로딩 중, 로딩 뒤) | 모두 닫힘, ImmersiveFrame 정리됨 |

::: warning 열 때 닫기 단추에 포커스를 줍니다
로딩 중에는 Dialog 가 활성화될 때 내용 안 ModalLoader 쪽을 먼저 골라 포커스가 창에 들어가지 않고, Esc 가 듣지 않았습니다. 그래서 창이 처음 보일 때(`visibilityChange`) `닫기` 단추에 포커스를 줍니다. 열린 직후에는 창이 아직 `visibility: hidden` 이라 바로 `focus()` 를 부르면 무시됩니다.
:::

## 전체 소스

<<< @/../Recipes/infoDialog/infoDialog.js
