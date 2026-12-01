---
title: 정보 보기 창 (infoDialog)
---

# 정보 보기 창 (infoDialog) <Badge type="tip" text="로컬 실행 확인" />

다이얼로그에 `라벨 : 값` 을 두 칸 표로 보여 주는 레시피입니다. 표에는 테두리가 없고, 값은 글자로만 보여 줍니다. 그리드처럼 체크 표시, 행 선택, 정렬은 없습니다.

- 레시피는 ENOVIA 원본에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/infoDialog/infoDialog.js` 파일 하나를 프로젝트 webapps 에 넣어서 씁니다. 안에서는 원본 `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/Controls/Button` 만 부릅니다.
- 입력을 받는 창은 [보조 함수 모음 (DialogUtils)](/controls/dialog-utils), 목록에서 고르는 창은 [그리드 고르기 창 (gridDialog)](/controls/grid-dialog) 에 있습니다.

소스: [infoDialog.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.js) · [infoDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.html) (바로 열어 보는 위젯) · [전체 소스](#전체-소스)

::: info 근거
Windows.js 의 Dialog (`width`, `height` 를 주지 않으면 내용 크기에 맞춤, 표준 버튼 `Close` 는 Esc 로 눌림, `close` 이벤트), ImmersiveFrame. 표 모양은 OOTB ENOUserGroupMgmt 의 멤버 추가 창(`add-member-table`: 테두리 없는 `table`, 첫 칸 `width: 110px`, `color: #8e8e8e`, `font: 12px arial`, 칸 `padding: 10px`)을 따랐습니다. 동작은 2025, 2026 원본 webapps 를 내 PC 에서 띄워 확인했습니다 ([확인 상태](#확인-상태)).
:::

## 쓰는 법

`require(['DS/Recipes/infoDialog/infoDialog'], function (infoDialog) { ... })` 로 불러와서 `infoDialog.open` 을 부릅니다. 데모 위젯의 단추 처리 그대로입니다.

<<< @/../Recipes/infoDialog/infoDialog.html#open{js}

## open(options)

| 옵션 | 값 | 설명 |
| --- | --- | --- |
| `title` | 문자열 | 다이얼로그 제목 |
| `rows` | `{ label, value }` 배열 | 위에서부터 한 줄씩 보여 줍니다. `value` 는 글자로 넣습니다 (HTML 로 해석하지 않음) |
| 그 밖 | Dialog 옵션 | `width`, `height` 처럼 Dialog 옵션을 그대로 넘깁니다 |

`open` 은 만든 Dialog 를 돌려줍니다. 코드에서 닫을 때는 `dialog.close()` 를 부릅니다.

## 화면 동작

- 아래쪽에 `닫기` 단추 하나만 있습니다. `닫기`, Esc, 제목줄 X 모두 창을 닫고 ImmersiveFrame 도 정리합니다.
- 모달입니다. 열 때마다 `ImmersiveFrame` 을 `document.body` 에 붙입니다.
- `width` 를 주지 않으면 창이 내용 폭에 맞춰져 좁아집니다 (짧은 값 두 줄일 때 226px). 데모처럼 `width` 를 주는 편이 보기 좋습니다.
- 값이 길면 칸 안에서 줄을 바꿉니다. 라벨은 줄을 바꾸지 않고, 두 줄 이상인 값과 맞도록 위쪽에 붙입니다 (OOTB 는 입력칸 옆이라 가운데 정렬).

## 바꿔 쓰기

| 하고 싶은 일 | 방법 |
| --- | --- |
| 라벨 칸 폭 바꾸기 | `infoDialog.js` 의 첫 칸 `width`, `minWidth` 를 바꿉니다 |
| 줄이 많아 창이 길 때 | `height` 를 주면 내용 영역에 세로 스크롤이 생깁니다 |

## 확인 상태

2025, 2026 원본 webapps 를 `npm run samples` 로 띄우고 [infoDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.html) 을 Edge 로 열어 확인했습니다. 두 버전 결과가 같았습니다. ENOVIA 서버에서는 아직 확인하지 않았습니다.

| 확인한 것 | 결과 |
| --- | --- |
| 데모 (`width: 420`, 5줄) | 다이얼로그 422 × 288, 줄 높이 36px, 긴 설명은 두 줄(52px), 아래쪽에 `닫기` 하나 |
| 라벨 칸 | 110px, `#8e8e8e`, 12px arial, 테두리 없음 |
| `width` 없이 열기 (짧은 값 2줄) | 226 × 164 |
| `닫기`, Esc, 제목줄 X | 모두 닫힘, ImmersiveFrame 정리됨 |

## 전체 소스

<<< @/../Recipes/infoDialog/infoDialog.js
