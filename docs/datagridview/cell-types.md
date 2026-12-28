# 셀 타입 <Badge type="tip" text="서버 확인" />

컬럼의 `typeRepresentation` 으로 셀 모양과 편집기를 정합니다. 편집하려면 `editableFlag: true` 를 같이 넣습니다.

::: warning 자주 틀리는 두 가지
- 여러 개를 선택하는 셀은 `customEnumMember` 가 아니라 `string` 타입으로 만듭니다.
- 링크(`url`) 셀의 값은 문자열이 아니라 `{ label, url }` 객체입니다. 문자열을 넣으면 셀이 비어 보입니다.
:::

샘플: [02_cellTypes.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/02_cellTypes.html), [18_multiLink.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/18_multiLink.html) (한 셀에 링크 여러 개), [19_multiLinkHtml.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/19_multiLinkHtml.html) (링크를 줄마다 하나씩)

## 한눈에 보기

| 원하는 셀 | typeRepresentation | 셀 값 | 추가 설정 |
| --- | --- | --- | --- |
| 텍스트 | `string` (기본) | 문자열 | - |
| 여러 줄 텍스트 | `multilineString` | 문자열 | 셀에는 한 줄로 표시됨. 여러 줄로 표시하려면 [행 높이 예제 6](/datagridview/row-height#예제-6-긴-텍스트에-맞춰-자동으로-늘리기) |
| 콤보박스 (하나 선택) | `customEnumMember` | 문자열 | `semantics.possibleValues` |
| 여러 개 선택 (칩) | `string` | 문자열 배열 | `semantics.possibleValues`, `semantics.allowMultipleValuesFlag: true` |
| 버튼 그룹 | `customSmallEnumMember` | 문자열 | `semantics.possibleValues` |
| 프로그레스 바 (편집할 때는 슬라이더) | `progress` | 0~100 숫자 | `semantics.minValue / maxValue / stepValue` |
| 체크박스 | `boolean` | true / false | `editionPolicy: 'EditionOnOver'` 권장 |
| 날짜 | `date` (시간까지는 `datetime`) | Date 객체 | - |
| 정수 | `integer` | 숫자 | `semantics.minValue / maxValue` |
| 실수 | `float` (또는 `double`) | 숫자 | `semantics.units` 로 단위 표시 |
| 색상 | `color` | 16진수 문자열 `'rrggbb'`. `'#rrggbb'` 도 표시되지만 편집한 뒤의 값에는 `#` 이 없음 | - |
| 링크 | `url` | `{ label: '링크 텍스트', url: '주소' }` 또는 `{ label, func }` 객체 (문자열을 넣으면 셀이 비어 보임) | `hyperlinkTarget` ([모든 행에 링크](#모든-행에-링크)) |
| 한 셀에 링크 여러 개 | `url` | 링크 객체 배열 | `semantics.viewOptions.multipleValuesSeparator` ([한 셀에 링크 여러 개](#한-셀에-링크-여러-개)) |
| 한 셀에 링크를 줄마다 하나씩 | `string` (기본) | `<a>` 를 `<br>` 로 이은 HTML 문자열 | 컬럼 `allowUnsafeHTMLContent: true` ([줄마다 하나씩 (HTML 로 그리기)](#줄마다-하나씩-html-로-그리기)) |

전체 목록은 [typeRepresentation](/datagridview/api/type-representation), 세부 설정은 [semantics](/tweakers/api/semantics) 에 있습니다.

## 콤보박스 (하나 선택)

<<< @/../DataGridViewSample/02_cellTypes.html#combo{js}

`possibleValues` 에는 문자열 배열과 `{ label: '표시값', value: '저장값' }` 배열을 모두 쓸 수 있습니다. 목록을 서버에서 받아 넣는 방법은 [콤보박스에 서버 목록 넣기](/controls/combobox-list#그리드-셀-콤보) 에 있습니다.

::: warning 셀 값이 ''(빈 문자열)이거나 목록에 없으면 첫 항목이 저장되지 않습니다
콤보 셀의 값이 `''`, `null` 이거나 `possibleValues` 에 없는 값이면, 사용자가 목록의 **첫 항목**을 골라도 행 데이터가 바뀌지 않습니다 (고른 직후에는 고른 값이 보이지만, 값이 `''` 였던 셀은 다른 셀로 옮기면 다시 비어 보임). `null` 이나 목록에 없는 값이면 고르기 전부터 셀에 첫 항목이 보입니다. 빈 값은 키를 빼지 말고 값을 `undefined` 로 넣고(키가 없으면 편집기가 열리지 않습니다), 지금 값은 항상 목록에 들어 있게 합니다. 값별 결과와 다른 해결 방법은 [콤보 셀의 값이 비었거나 목록에 없을 때](/datagridview/async-values#콤보-셀의-값이-비었거나-목록에-없을-때) 에 있습니다.
:::

## 여러 개 선택 (칩)

<<< @/../DataGridViewSample/02_cellTypes.html#multi{js}

- 셀 값은 배열로 저장됩니다 (예: `['이영희', '박민수']`).
- 셀을 누르면 오른쪽에 `...` 버튼이 생기고, 그 버튼을 누르면 고른 값이 칩으로 보이는 편집기와 목록이 열립니다. 고른 값은 이 편집기를 닫을 때 셀에 저장됩니다.
- `customEnumMember` (하나 선택 콤보)에 `allowMultipleValuesFlag` 를 주면 화면 표시는 되지만, 편집기가 하나만 고르는 콤보라서 편집하면 값이 배열이 아니라 문자열 하나로 바뀝니다. 자세한 차이는 [편집기 종류별 사용법](/tweakers/editors).
- 화면에 보이는 구분자는 `viewOptions.multipleValuesSeparator` 로 바꿉니다. 기본은 `|` 입니다.

## 버튼 그룹

선택지가 적을 때 콤보 대신 씁니다. 라디오 버튼처럼 하나만 고릅니다.

<<< @/../DataGridViewSample/02_cellTypes.html#buttonGroup{js}

## 프로그레스 바

<<< @/../DataGridViewSample/02_cellTypes.html#progress{js}

## 체크박스

<<< @/../DataGridViewSample/02_cellTypes.html#checkbox{js}

`EditionOnOver` 로 두면 클릭 한 번에 바로 토글됩니다.

## 날짜, 숫자

<<< @/../DataGridViewSample/02_cellTypes.html#dateNumber{js}

날짜 셀 값은 문자열이 아니라 `Date` 객체로 넣습니다.

## 색상, 링크, 여러 줄 텍스트

<<< @/../DataGridViewSample/02_cellTypes.html#colorLink{js}

색상 값은 16진수 문자열입니다. `'368ec4'` 와 `'#368ec4'` 모두 같은 색으로 표시되고, 사용자가 색을 바꾸면 `#` 없는 값이 저장됩니다. 링크 값은 `{ label, url }` 객체입니다. 링크에 문자열만 넣으면 셀이 비어 보입니다.

## 모든 행에 링크

데이터에 링크 값이 없어도 컬럼 함수 `getCellValue` 가 행 값을 가공해 링크 객체를 반환하면 모든 행의 셀이 링크로 표시됩니다. 누르면 주소로 이동하거나(`url`) 함수를 호출합니다(`func`).

<<< @/../DataGridViewSample/02_cellTypes.html#linkCell{js}

링크 객체의 키입니다.

| 키 | 동작 |
| --- | --- |
| `label` | 셀에 표시할 링크 텍스트 |
| `url`, `parameters` | `<a href>` 는 `url + parameters` 입니다. 누르면 그 주소로 이동합니다 |
| `target` | 이 링크만의 열기 대상. 없으면 컬럼 옵션 `hyperlinkTarget` 을 씁니다. 둘 다 없으면 2025 는 누를 때마다 새 창(`'_blank'`)으로 열고, 2026 은 처음 연 새 창 하나에서 계속 주소만 바꿉니다. 두 버전 모두 매번 새 창으로 열려면 컬럼에 `hyperlinkTarget: '_blank'` 를 넣습니다 |
| `func` | 누르면 `func({ context })` 를 호출합니다. `context` 는 그 셀의 cellInfos 라서 `context.nodeModel` 이 누른 행입니다 |
| `module`, `func`, `argument` | `func` 가 문자열이면 AMD 모듈 `module` 을 불러와 그 모듈의 `func` 함수를 호출합니다. 인자는 `{ ...argument, context }` 입니다 |
| `icon` | 링크 텍스트 앞에 붙일 아이콘 |

- `dataIndex` 는 행 데이터에 없는 키여도 되지만 **컬럼마다 달라야 합니다.** 두 컬럼에 같은 `dataIndex` 를 주면 앞 컬럼의 셀이 그려지지 않습니다.
- 값이 객체이므로 정렬에 쓸 값(`getCellValueForSort`)과 내보낼 텍스트(`getCellValueForExport`)를 반환하는 함수를 따로 넣습니다. 넣지 않으면 정렬할 값이 없고, `getAsCSV()` 는 링크 객체를 JSON 문자열로 씁니다.
- `getAsCSV()` 는 헤더 행에도 `getCellValueForExport` 를 호출합니다. 이때는 `nodeModel` 이 없으므로, `undefined` 를 반환하면 헤더에는 컬럼 `text` 가 쓰입니다.
- [찾기](/datagridview/find-and-print#찾기)는 함수를 따로 넣지 않아도 셀에 표시된 `label` 로 찾습니다.
- 링크를 누르면 그리드 `click` 이벤트도 같이 발생합니다. 같은 동작을 양쪽에서 처리하지 않도록 한쪽에서만 처리합니다.
- 모양은 일반 텍스트로 두고 클릭만 처리하려면 그리드 `click` 이벤트에서 `cellInfos.columnID` 로 컬럼을 구분하는 방법도 있습니다 ([셀 직접 그리기 › 클릭 처리](/datagridview/custom-cell#클릭-처리)).

## 한 셀에 링크 여러 개

값 하나에 여러 항목이 줄바꿈으로 들어 있을 때(`'DOC-0001\nDOC-0002'`) 항목마다 링크를 거는 방법입니다. 두 가지가 있습니다.

- **링크 객체 배열 (`url`)**: `getCellValue` 가 링크 객체 배열을 반환하면 `url` 셀이 항목마다 링크(`<a>`)를 하나씩 그립니다. 링크는 옆으로 이어지고 사이에 구분자 `|` 가 들어갑니다. OOTB 가 지원하는 방법이고 가장 간단합니다.
- **HTML 로 그리기 (`allowUnsafeHTMLContent`)**: 링크를 한 줄에 하나씩 놓아야 할 때 씁니다. `url` 셀에는 그런 옵션이 없어서 셀 값을 HTML 로 그립니다 ([줄마다 하나씩 (HTML 로 그리기)](#줄마다-하나씩-html-로-그리기)).

샘플: [18_multiLink.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/18_multiLink.html) (링크 객체 배열), [19_multiLinkHtml.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/19_multiLinkHtml.html) (HTML 로 줄마다)

### 두 방법 비교

| | 링크 객체 배열 (`url`) | HTML 로 그리기 (`allowUnsafeHTMLContent`) |
| --- | --- | --- |
| 링크 배치 | 옆으로 이어지고 사이에 구분자 | 한 줄에 하나씩 |
| 필요한 코드 | `getCellValue` 하나 | `getCellValue` + CSS (`className`) + `getRowHeightFunction` |
| 누른 링크 구분 | 링크마다 `url` 또는 `func` | 그리드 `click` 이벤트에서 누른 `<a>` 의 `data-id` 로 구분 |
| 값에 `<`, `&` 가 있을 때 | 텍스트로 표시됨 | 이스케이프를 직접 해야 함 (`_.escape`) |
| 툴팁 | 링크 텍스트를 한 줄로 이어 보여 줌 | 내용이 넘치는 셀만 전체 목록을 한 줄에 하나씩 보여 줌 |
| CSV, 복사 (함수를 넣지 않으면) | 링크 객체가 JSON 으로 들어감 | 줄 사이에 구분자 없이 텍스트가 이어 붙음 |

셀 안에 버튼이나 다른 컨트롤까지 넣어야 하면 [셀 직접 그리기](/datagridview/custom-cell) (`onCellRequest`) 를 씁니다.

### 가장 간단한 방법

`dataIndex` 는 원본 키(`docs`) 그대로 두고, `getCellValue` 에서 줄마다 링크 객체로 바꿉니다. 이것만으로 링크 표시, 클릭, 정렬, 찾기, 툴팁이 모두 동작합니다. 링크는 옆으로 이어지고 사이에 구분자 `|` 가 들어갑니다.

```js
{
  text: '문서',
  dataIndex: 'docs',
  typeRepresentation: 'url',
  getCellValue: function (cellInfos) {
    const text = cellInfos.nodeModel.getAttributeValue('docs') || '';
    return text.split(/\r?\n/).filter(Boolean).map(function (docNo) {
      return { label: docNo, url: '/doc?id=', parameters: encodeURIComponent(docNo) };
    });
  }
}
```

- 정렬은 `dataIndex` 의 원본 문자열을 기준으로 합니다. 데이터에 없는 키를 `dataIndex` 로 주면 정렬할 값이 없어져 `getCellValueForSort` 를 따로 넣어야 합니다.
- 찾기는 링크 텍스트로 행을 찾습니다. 2026 은 일치한 링크 텍스트만 강조하고, 2025 는 링크 텍스트에 강조가 보이지 않았습니다.
- 툴팁은 링크 텍스트를 ` | ` 로 이어 보여 줍니다 (`DOC-0001 | DOC-0002 | DOC-0003`). 2026 은 링크가 셀 너비를 넘칠 때만 툴팁이 나옵니다.
- 링크 하나의 키(`url`, `parameters`, `func`, `icon`)는 [모든 행에 링크](#모든-행에-링크) 의 표와 같습니다. `target` 은 2025 의 링크 배열에서는 무시되므로, 열기 대상은 컬럼 옵션 `hyperlinkTarget` 으로 정합니다.
- 구분자는 `semantics.viewOptions.multipleValuesSeparator` 로 바꿉니다. 빈 문자열(`''`)을 주면 기본값 `|` 로 돌아가므로, 구분자를 없애려면 CSS 로 숨깁니다.
- `semantics.allowMultipleValuesFlag` 는 없어도 됩니다 (보기 전용일 때).

### CSV 내보내기, 복사를 쓸 때

이 두 기능은 `getCellValue` 가 반환한 링크 배열을 그대로 쓰므로, 내보내거나 복사할 텍스트를 반환하는 함수를 따로 줘야 합니다.

| 기능 | 넣지 않으면 | 넣을 함수 |
| --- | --- | --- |
| `grid.getAsCSV()` | `[{"label":"DOC-0001","url":...}]` 처럼 JSON 이 들어감 | `getCellValueForExport` |
| 셀을 고르고 Ctrl+C | 같은 JSON 이 복사됨 | `getCellValueForCopy` |

원본 문자열을 그대로 반환하면 됩니다. `getAsCSV()` 는 헤더 행에도 `getCellValueForExport` 를 호출하는데 이때는 `nodeModel` 이 없으므로, `undefined` 를 반환하면 헤더에는 컬럼 `text` 가 쓰입니다. 줄바꿈이 든 값은 CSV 에서 따옴표로 감싸집니다.

```js
getCellValueForExport: function (cellInfos) {
  return cellInfos.nodeModel ? cellInfos.nodeModel.getAttributeValue('docs') : undefined;
},
getCellValueForCopy: function (cellInfos) {
  return cellInfos.nodeModel.getAttributeValue('docs');
}
```

### 링크마다 함수 호출하기

샘플 18 은 링크마다 `url` 대신 `func` 를 줍니다. 누른 링크의 `func` 만 호출되고, 어느 문서인지는 함수를 만들 때 클로저에 담긴 `docNo` 로 압니다.

<<< @/../DataGridViewSample/18_multiLink.html#grid{js}

- `DOC-0021` 을 누르면 `열기: DOC-0021 (PRT-0003 / 하우징)` 이 나옵니다.
- 내보내기와 복사에는 빈 줄을 뺀 문자열을 반환합니다 (`"DOC-0001, DOC-0002, DOC-0003"`, 복사는 줄바꿈으로 이어 붙임).

### 줄마다 하나씩 (HTML 로 그리기)

`url` 셀에는 링크를 한 줄에 하나씩 놓는 옵션이 없습니다. CSS 로 `url` 셀의 안쪽 구조를 바꾸는 방법은 쓰지 않습니다. 링크를 감싸는 요소가 버전마다 다르고, 컬럼 너비가 좁아지면 다시 한 줄로 합쳐지기 때문입니다.

대신 컬럼에 `allowUnsafeHTMLContent: true` 를 주면 `getCellValue` 가 반환한 문자열을 HTML 로 그립니다. 문서마다 `<a>` 를 만들어 `<br>` 로 잇습니다. 링크를 눌렀을 때 문서를 열 수 있도록 링크마다 문서 id 를 `data-id` 로 넣어 둡니다.

샘플: [19_multiLinkHtml.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/DataGridViewSample/19_multiLinkHtml.html)

셀 텍스트는 행 높이와 같은 줄 높이를 상속받습니다 (`.wux-tweakers-string { line-height: inherit }`). 그대로 두면 둘째 줄부터 셀 아래로 밀려 보이지 않으므로, 컬럼에 `className` 을 주고 줄 높이를 20px 로 정합니다. 셀에 넘치면 셀 안에서 스크롤하도록 `height: 100%` 와 `overflow: auto` 를 줍니다. `href` 없는 `<a>` 는 링크 모양이 없으므로 `url` 셀 링크와 같은 색과 커서를 줍니다.

OOTB 의 `wux.css` 는 페이지 CSS 뒤에 한 번 더 로드됩니다. 그래서 `.multi-link-lines .wux-tweakers-string` 처럼 OOTB 규칙(`.wux-layouts-datagridview-cell .wux-tweakers { overflow: hidden }`)과 우선순위가 같으면 나중에 로드된 OOTB 규칙이 우선하므로 `overflow` 가 바뀌지 않습니다. 선택자를 `.wux-tweakers.wux-tweakers-string` 으로 써서 우선순위를 한 단계 높입니다 (`!important` 없이).

<<< @/../DataGridViewSample/19_multiLinkHtml.html#css{css}

<<< @/../DataGridViewSample/19_multiLinkHtml.html#grid{js}

- id 는 `docIds` 에 `docs` 와 같은 순서로 온다고 가정합니다. `getDocs` 가 같은 줄끼리 `{ name, id }` 로 짝지은 뒤 문서 번호가 빈 줄을 빼므로, 두 문자열은 빈 줄도 같은 자리에 있어야 합니다.
- 링크 텍스트와 `data-id` 속성 값은 모두 `_.escape` 로 이스케이프합니다. 이스케이프하지 않으면 값에 든 `<`, `&` 가 HTML 로 해석되고 (`&lt;b&gt;` 가 `<b>` 로 보임), 속성 값에 `"` 가 있으면 속성이 끊깁니다. 이스케이프하면 `O"I<D&10` 같은 id 도 `dataset.id` 로 그대로 읽힙니다. 서버에서 받거나 사용자가 입력한 문자열은 반드시 이스케이프합니다.
- 문서가 많을 때는 최대 줄 수(`MAX_LINES`, 샘플은 3)까지만 행을 키우고, 나머지는 셀 안에서 스크롤해서 봅니다 (PRT-0001 은 5 개). 셀 위에서 휠을 굴리면 셀 안이 스크롤되고, 스크롤해서 보이게 한 링크도 누를 수 있습니다. 컬럼 너비가 링크 텍스트보다 좁으면 가로로도 스크롤됩니다.
- 행 높이는 `getRowHeightFunction` 에서 `줄 수(최대 3) × 20 + 6` 으로 계산합니다. 한 줄 이하이면 `undefined` 를 반환해 기본 높이로 둡니다. 값이 바뀌면 `nodeModel.updateOptions({ grid: { docs: '...' } })` 만 호출하면 링크와 행 높이가 같이 바뀝니다.
- `autoRowHeightFlag` 는 쓰지 않습니다. 처음에는 행마다 맞지만, 2026 에서 값이 바뀌면 높이가 한 번 늦게 바뀝니다 (3 줄로 바꿔도 그대로이고, 다시 1 줄로 바꾸면 그때 3 줄 높이가 됨). 2025 는 바로 맞습니다.
- 내보내기와 복사는 함수를 넣지 않으면 줄 사이에 구분자 없이 텍스트가 이어 붙습니다 (`DOC-0001DOC-0002DOC-0003`).
- 툴팁 함수를 따로 넣지 않아도, 내용이 넘치는 셀에는 전체 목록이 한 줄에 하나씩 툴팁으로 표시됩니다. 내용이 다 보이는 셀에는 툴팁이 없습니다.
- 찾기는 링크 텍스트만 `<mark>` 로 강조합니다. HTML 태그 안의 문자열(`data-id` 값 포함)은 건너뛰므로 `a`, `OID` 처럼 태그나 속성에만 있는 문자열은 찾지 않고 링크도 깨지지 않습니다. 스크롤해야 보이는 문서도 찾습니다.

링크 클릭은 그리드의 `click` 이벤트로 받습니다. 누른 `<a>` 를 찾아 `dataset.id` 로 문서 id 를 읽고, 그 자리에서 원하는 동작을 실행하면 됩니다. 링크 텍스트(문서 번호)만으로는 문서를 열 수 없어서 id 를 속성으로 넣어 둡니다.

<<< @/../DataGridViewSample/19_multiLinkHtml.html#click{js}

- 샘플은 동작 대신 id 를 콘솔에 출력합니다. `DOC-0021` 을 누르면 `OID-0021` 이 출력됩니다. 찾기로 강조된 상태에서도 같습니다 (`<a>` 안에 `<mark>` 가 들어가므로 `closest` 로 `<a>` 를 찾음).
- 더 필요한 값(타입 등)은 `data-*` 속성을 더 넣어 `dataset` 으로 읽습니다. 행 정보가 필요하면 `click` 이벤트의 두 번째 인자 `cellInfos.nodeModel` 을 씁니다.

## 행마다 다른 타입이나 목록

컬럼 하나에서 행마다 셀 타입이나 콤보 목록이 달라야 하면 컬럼 함수 `getCellTypeRepresentation`, `getCellSemantics` 를 씁니다. 예제는 [컬럼 함수](/datagridview/cell-functions) 가이드, 전체 목록은 [컬럼 함수 레퍼런스](/datagridview/api/column-functions) 에 있습니다.

<<< @/../DataGridViewSample/07_columnFunctions.html#cellType{js}

`rowOf(cellInfos)` 는 행 값을 읽는 샘플의 보조 함수입니다 ([컬럼 함수](/datagridview/cell-functions)).

## 편집한 값 읽기

셀을 편집하면 행(TreeNodeModel)의 값이 바로 바뀝니다.

<<< @/../DataGridViewSample/02_cellTypes.html#dump{js}

`node.getAttributeValue(dataIndex)` 로 지금 값을 읽습니다.
