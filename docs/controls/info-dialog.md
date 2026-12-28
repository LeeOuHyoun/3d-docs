---
title: 정보 표시 창 (infoDialog)
---

# 정보 표시 창 (infoDialog) <Badge type="tip" text="로컬 실행 확인" />

부품 정보처럼 읽기만 하는 내용을 다이얼로그에 `라벨 : 값` 형태의 두 열로 보여 주는 레시피입니다. `table` 이 아니라 `div` 를 CSS grid 로 배치하고, 테두리가 없으며, 값은 텍스트로만 보여 줍니다. 서버에서 값을 받는 동안에는 창을 먼저 띄우고 가운데에 "로드 중..." 을 보여 줍니다. 체크 표시, 행 선택, 정렬 같은 그리드 기능은 없습니다.

- 레시피는 ENOVIA 에 들어 있는 모듈이 **아닙니다.** 이 저장소의 `Recipes/infoDialog/infoDialog.js` 파일 하나를 3DSpace 의 webapps 에 넣어서 씁니다. 내부에서는 OOTB 모듈 `DS/Windows/Dialog`, `DS/Windows/ImmersiveFrame`, `DS/UIKIT/Mask` 만 불러옵니다.
- 로딩 표시는 UIKIT Mask 라서 위젯에 `UIKIT.css` 가 있어야 아이콘이 나옵니다. 없으면 문구만 왼쪽 위에 나옵니다. 데모 html 은 `<link href="../../UIKIT/UIKIT.css">` 로 넣습니다.
- 입력을 받는 창은 [보조 함수 모음 (DialogUtils)](/controls/dialog-utils), 목록에서 고르는 창은 [그리드 선택 창 (gridDialog)](/controls/grid-dialog) 에 있습니다.

소스: [infoDialog.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.js) · [infoDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.html) (바로 열어 보는 위젯) · [전체 소스](#전체-소스)

## 쓰는 법

`require(['DS/Recipes/infoDialog/infoDialog'], function (infoDialog) { ... })` 로 불러와서 `infoDialog.open` 을 호출합니다. 아래는 데모 위젯에서 버튼을 누르면 실행되는 코드입니다.

<<< @/../Recipes/infoDialog/infoDialog.html#open{js}

## open(options)

| 옵션 | 값 | 설명 |
| --- | --- | --- |
| `title` | 문자열 | 다이얼로그 제목 |
| `rows` | `{ label, value }` 배열, 또는 그 배열을 반환하는 Promise | 위에서부터 한 줄씩 보여 줍니다. `value` 는 텍스트로 넣습니다 (HTML 로 해석하지 않음). Promise 면 받을 때까지 "로드 중..." 을 띄웁니다 |
| 그 밖의 옵션 | Dialog 옵션 | `width`, `height` 처럼 Dialog 옵션을 그대로 전달합니다 |

`open` 은 만든 Dialog 를 반환합니다. 코드에서 닫을 때는 `dialog.close()` 를 호출합니다.

## 화면 동작

- 아래쪽에 파란 `닫기` 버튼 하나만 있습니다. `닫기`, Esc, 제목줄 X 모두 창을 닫고 ImmersiveFrame 도 정리합니다. 로딩 중에도 닫을 수 있습니다.
- 가장자리나 모서리를 드래그해 크기를 바꿀 수 있습니다.
- `rows` 가 Promise 면 창을 먼저 띄우고 가운데에 막대 아이콘과 "로드 중..." 을 보여 줍니다 (UIKIT Mask, 기존 화면들의 `Mask.mask` / `Mask.unmask` 와 같음). 받으면 로딩 표시를 지우고 내용을 그리며, 창 높이가 내용에 맞춰 늘어납니다.
- Promise 가 실패하면 로딩 표시만 사라지고 빈 창이 남으며, 콘솔에 오류가 나옵니다. 실패를 알리려면 전달하기 전에 `catch` 에서 처리합니다 (예: `load().catch(() => [{ label: '오류', value: '조회하지 못했습니다' }])`).
- 모달입니다. 열 때마다 `ImmersiveFrame` 을 `document.body` 에 붙입니다.
- `width` 를 주지 않으면 창이 내용의 너비에 맞춰져 좁아집니다 (짧은 값 두 줄일 때 206px). 데모처럼 `width` 를 주는 편이 보기 좋습니다.
- 값이 길면 값 열 안에서 줄을 바꿉니다. 라벨은 줄을 바꾸지 않고, 값이 두 줄 이상이면 값의 첫 줄에 맞춰 위쪽에 정렬합니다 (OOTB 는 입력란 옆이라 가운데 정렬).

## 바꿔 쓰기

| 하고 싶은 일 | 방법 |
| --- | --- |
| 라벨 열의 너비 바꾸기 | `infoDialog.js` 의 `gridTemplateColumns` 첫 값(`minmax(110px, max-content)`)의 110px 을 바꿉니다 |
| 항목이 많아 창이 길 때 | `height` 를 주면 내용 영역에 세로 스크롤이 생깁니다 |
| 로딩 문구 바꾸기 | `Mask.mask(content, '조회 중...')` 처럼 문구를 전달합니다 ([Mask](/controls/uikit#mask)) |

## 확인 상태

2025, 2026 webapps 를 서버 없이 띄워 [infoDialog.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/Recipes/infoDialog/infoDialog.html) 을 실행했고, 두 버전의 결과가 같습니다. ENOVIA 서버와 3DDashboard 위젯 안에서의 실행은 아직 확인하지 않았습니다.

## 전체 소스

<<< @/../Recipes/infoDialog/infoDialog.js
