# 문서 추가 방법

이 사이트는 [VitePress](https://vitepress.dev/) 로 만듭니다. 페이지는 `docs/` 아래의 마크다운(`.md`) 파일이고, `docs/` 를 고쳐 `main` 에 push 하면 GitHub Actions 가 자동으로 배포합니다.

## 폴더 구조

```
3d-docs/
├─ docs/
│  ├─ .vitepress/config.mjs   상단 메뉴, 왼쪽 메뉴 설정
│  ├─ index.md               홈 (분야별 문서 표, 하고 싶은 일로 찾기)
│  ├─ guide/                 이 문서에 대해, 처음 읽는 순서, 찾아보기
│  │
│  ├─ schema/                3DSpace 서버: 데이터 모델 / MQL
│  ├─ data-model/            3DSpace 서버: 업무 데이터 모델 (EBOM, 변경, 문서, 결재, 이슈)
│  ├─ ui-components/         3DSpace 서버: command, table, webform ...
│  ├─ jpo/                   3DSpace 서버: JPO
│  ├─ trigger/, properties/  3DSpace 서버: 트리거, properties
│  ├─ server-java/, deploy/  3DSpace 서버: JPO 밖의 Java, 서버 반영 절차
│  ├─ ootb-map/              3DSpace 서버: OOTB 구성
│  │
│  ├─ amd/, widget/          webapps: AMD 로딩, 위젯과 플랫폼
│  ├─ uwa/, controls/        webapps: UWA, 화면 컨트롤
│  ├─ events/, rest-api/     webapps: 이벤트, REST API
│  ├─ tweakers/              webapps: 값 편집기 (Tweakers)
│  └─ datagridview/          webapps: 주제 하나 = 폴더 하나
│     ├─ index.md            개요
│     ├─ cell-types.md       가이드 페이지
│     └─ api/                레퍼런스
├─ DataGridViewSample/ ...   주제별 샘플 (주제이름Sample)
├─ Recipes/                  가져다 쓰는 모듈 (레시피)
├─ scripts/verify-list.mjs   검증 대기 목록 생성
├─ scripts/coverage.mjs      제품 소스와 문서를 비교해 빠진 이름 찾기
├─ scripts/key-index.mjs     DataGridView, Tweakers 이름 색인 (A-Z) 생성
├─ scripts/docs-utils.mjs    스크립트들이 같이 쓰는 함수
├─ scripts/samples-server.mjs   샘플을 ENOVIA 서버 없이 로컬에서 띄우는 서버
└─ package.json
```

## 기존 주제에 페이지 추가

1. 주제 폴더(예: `docs/jpo/`) 아래에 `새페이지.md` 를 만듭니다.
2. `docs/.vitepress/config.mjs` 의 `sidebar['/jpo/']` 에서 알맞은 묶음에 한 줄을 추가합니다.

```js
{ text: '새 페이지 제목', link: '/jpo/새페이지' }
```

3. 자주 찾을 페이지면 홈(`docs/index.md`)의 분야별 표나 "하고 싶은 일로 찾기" 표에도 링크를 넣습니다.
4. 새 webapps 모듈(`DS/폴더/모듈`)을 다루면 [모듈 경로 색인](/guide/module-index) 에 한 줄을 추가합니다.
   - DataGridView, Tweakers 레퍼런스(`docs/주제/api/`)의 표를 고쳤으면 `npm run docs:key-index` 로 이름 색인(`api/key-index.md`)을 다시 만듭니다. 그 페이지는 직접 고치지 않습니다.
   - DataGridView 가이드를 추가했으면 [개요의 "하고 싶은 일로 찾기"](/datagridview/#하고-싶은-일로-찾기) 표에도 한 줄을 넣습니다.
5. 처음 나오는 용어는 [용어집](/guide/glossary) 에 한 줄을 추가합니다.

## 새 주제 추가

1. `docs/주제이름/index.md` 를 만듭니다 (폴더 이름은 소문자, 단어는 `-` 로 연결).
2. `config.mjs` 에 추가합니다.
   - `nav` 의 "3DSpace 서버" 또는 "webapps" 목록
   - `nav` 의 "API 레퍼런스" 목록 (레퍼런스 페이지가 있으면)
   - `sidebar['/주제이름/']` 묶음
3. 홈(`docs/index.md`)의 분야별 표에 한 줄을 추가합니다.
4. [처음 읽는 순서](/guide/roadmap) 에 넣을 만하면 순서 표에도 추가합니다.

## 설명과 용어 기준

처음 읽는 개발자도 알아듣고, 이미 아는 사람이 보아도 틀리지 않게 적습니다. 문장은 짧게 풀되 정식 용어를 일상어로 바꾸지 않습니다.

**설명할 때**

- 뜻풀이는 "무엇인가" 로 시작합니다. 저장 방식, 화면 동작, 이름 되풀이는 뜻풀이가 아닙니다. 예를 들어 policy 는 "객체가 거치는 상태와 상태마다의 권한을 정하는 관리 객체" 이고, 어디에 저장되고 화면에 어떻게 나오는지는 그다음에 적습니다.
- 다른 것에도 똑같이 맞는 말은 뜻풀이가 아닙니다. 이름을 우리말로 옮기기만 했으면 값의 예나 쓰이는 곳을 적습니다.
- "항상", "모두", "OOTB 는 이렇게 씁니다" 는 원본에서 확인한 뒤에만 적습니다. 확인하지 못했으면 `검증 필요` 배지를 붙입니다.
- 실수를 설명할 때는 원인("…한 것이 원인")과 할 일("…해야 함")을 나눠 적습니다. 하면 안 되는 일이 지시처럼 읽히면 안 됩니다.
- 누구나 아는 말은 풀지 않습니다. 비유와 질문형 제목도 쓰지 않습니다. 제목과 표의 행 이름은 "…하기", "…보기" 같은 명사형으로 적습니다.
- 소스에서 센 횟수, 시험한 기록, 수정 이력, 한 프로젝트의 사정은 본문에 적지 않습니다. 독자가 따를 권장 사항과 그 이유로 바꿔 적습니다.
- 같은 개념을 다른 페이지가 이미 설명하고 있으면 그 문장과 어긋나지 않는지 확인하고 링크합니다.

**용어**

| 뜻 | 쓰는 말 | 쓰지 않는 말 |
| --- | --- | --- |
| relationship / connection | 관계(정의) / 연결(객체와 객체를 이은 하나). id 는 "연결 id" | 관계 id |
| promote / demote | 승급 / 강등 | 올리다 / 내리다 |
| revise / revision | 개정(새 리비전을 만드는 일) / 리비전 | 리비전하다 |
| release | 릴리스 | 승인(다른 상태), 배포(서버 반영 뜻으로만) |
| Alternate / Substitute | 대체 부품 / 대용 부품 | 둘을 모두 "대체" 로 |
| `Route` / 서명(signature) | 결재선 / 서명. 다른 기능이라 섞지 않음 | |
| CR / CO / CA | CR(변경 요청) / CO(변경 지시) / CA(변경 실행). 처음 한 번만 풀고 뒤는 약자 | |
| `command`, `menu`, `table`, `webform` | 관리 객체는 영어 그대로. 화면에서 눌리는 것만 "버튼" | |
| call / return / pass / run | 호출 / 반환 / 전달 / 실행 | 부르다 / 돌려주다 / 넘기다 / 돌다 |
| parameter / return value | 파라미터 / 반환값 | 넘기는 값 / 돌려받는 것 |
| string | 문자열. 낱자를 셀 때만 "글자" | 글자 |
| 그리드와 표의 한 자리 / 폼의 입력 자리 | 셀 / 입력란(폼의 항목은 필드) | 칸 |
| dialog / header / overlay | 다이얼로그 / 헤더 / 오버레이 | 대화상자 / 머리글 / 가리개 |

뜻풀이가 필요한 용어는 [용어집](/guide/glossary) 에 한 줄로 적고, 페이지에서는 처음 나올 때만 풉니다.

## 자주 쓰는 표기

````md
::: tip
도움말
:::

::: warning
주의할 점
:::

키 이름 <Badge type="warning" text="2026" />

```js
const grid = new DataGridView({ ... });
```
````

- 페이지 제목(`#`) 끝에 확인 상태 배지를 붙입니다. 새 페이지는 `<Badge type="info" text="원본 분석" />` 로 시작하고, 관련 샘플을 원본 webapps 로 내 PC 에서 실행해 확인하면 `<Badge type="tip" text="로컬 실행 확인" />`, 서버에서 실행해 확인하면 `<Badge type="tip" text="서버 확인" />` 로 바꿉니다.
- ENOVIA 기본 구성이 아니라 라이브러리를 골라 직접 만든 방법을 설명하는 페이지는 제목에 `<Badge type="warning" text="OOTB 아님" />` 를 붙이고, 첫머리에 ENOVIA 가 주는 것과 골라 만든 것을 표로 나눠 적습니다. 폴더 구조, 이름 규칙처럼 만드는 쪽에서 정하기 나름인 것은 적지 않습니다.
- 소스에서 확인하지 못하고 추정한 사양("~것으로 보입니다")은 문장 뒤에 `<Badge type="danger" text="검증 필요" />` 를 붙입니다. 서버에서 확인하면 배지를 지우고 문장을 단정형으로 고칩니다.
- 배지를 붙이거나 지운 뒤에는 `npm run docs:verify-list` 를 실행해 [검증 대기 목록](/guide/verify-list) 을 다시 만듭니다. 그 페이지는 직접 고치지 않습니다.
- `::: warning` 으로 자주 틀리는 점을 새로 쓰면 [자주 틀리는 점](/guide/faq) 의 증상별 표에도 한 줄 추가하고 그 절로 링크합니다.
- `##`, `###` 제목은 오른쪽 "이 페이지에서" 목차에 나타납니다.
- 다른 페이지 링크는 `/datagridview/row-height` 처럼 `/` 로 시작하는 경로로 씁니다.
- 본문에 꺾쇠(`<`)나 중괄호 두 개를 그대로 쓰면 Vue 템플릿으로 해석되어 화면이 깨질 수 있습니다. 코드는 백틱(`` ` ``)이나 코드 블록으로 감쌉니다.

## 관계 그림 그리기

타입과 관계의 그림은 그림 파일을 만들지 않고 `model` 코드 블록에 텍스트로 적습니다. 밝은 화면과 어두운 화면에 모두 맞춰 그려집니다.

````md
```model
MyPart @ 1,1 부품
MyDoc @ 2,1 문서
대상 객체 @ 2,2 경로로 가리킴
MyPart -> MyDoc : Reference Document
MyPart ~> 대상 객체 : Issue.Affected Item
```
````

- `이름 @ 열,행 설명` 이 상자 하나입니다. 화면 너비에 맞게 세 열까지만 씁니다.
- `->` 는 관계(실선), `~>` 는 [경로](/data-model/path)(점선)입니다. 이름이 여럿이면 쉼표로 적습니다.
- 상자로 적지 않은 이름을 선에 쓰면 오류가 납니다.

## 샘플 코드를 문서에 불러오기

가이드의 예제 코드는 문서에 다시 적지 않고 샘플 파일에서 불러옵니다. 샘플을 고치면 문서도 같이 바뀌므로 둘이 어긋나지 않습니다.

샘플 파일에서 보여줄 범위를 `#region 이름` 주석으로 감쌉니다.

```js
// #region data
const treeDocument = new TreeDocument();
// #endregion data
```

문서에서는 `<<<` 로 그 범위를 불러옵니다. `@` 는 `docs/` 폴더이고, 중괄호 안은 코드 색칠에 쓸 언어입니다.

```md
<<< @/../DataGridViewSample/06_tree.html#data{js}
```

- 범위 이름은 영문, 숫자, `-`, `_` 만 씁니다.
- 샘플 파일이 있는 예제(DataGridView, Tweakers, 화면 컨트롤, 폼, JPO, 트리거 시나리오 등)를 이 방식으로 불러옵니다. 샘플이 없는 짧은 예제는 문서에 직접 적습니다.
- region 안에는 주석을 넣지 않습니다. 설명은 region 바로 위 블록 주석에 씁니다 (문서에는 region 안만 보입니다).
- 샘플에서 그리드의 컨테이너 요소에는 높이와 `position: relative` 를 꼭 줍니다. 그리드는 높이 기본값(`'inherit'`)일 때 자신을 `position: absolute` 로 놓아서, 없으면 페이지 전체를 덮습니다.
- 샘플과 문서의 코드는 `var` 대신 `const` 를 쓰고, 다시 대입하는 변수만 `let` 으로 씁니다. 함수는 `function () {}` 그대로 둡니다. 화살표 함수로 바꾸면 `this` 가 달라져서 UWA 이벤트나 Tweaker 핸들러처럼 `this` 를 쓰는 곳이 깨집니다.

## 원본과 문서 비교 (빠진 이름 찾기)

```sh
npm run docs:coverage
npm run docs:coverage -- <webapps 폴더 경로>
```

제품 소스(원본)의 `DataGridView/DataGridView.js` 에서 그리드 옵션, 그리드 메서드, layoutOptions, 레이아웃 메서드, 컬럼 옵션과 컬럼 함수 이름을, `CollectionView/CollectionView.js` 에서 상속받는 옵션과 메서드 이름을 뽑아서 `docs/datagridview/` 에 한 번도 나오지 않는 이름을 출력합니다. 이름 앞의 숫자는 DataGridView 를 쓰는 앱 파일 중 그 이름이 나오는 파일 수라서, 숫자가 큰 것부터 문서에 보태면 됩니다.

- 경로를 주지 않으면 저장소 옆의 `../enovia2025/3dspace/webapps` 를 읽습니다. 2026 과 비교하려면 2026 webapps 경로를 줍니다.
- 사용 파일 수는 모듈 폴더 바로 아래의 `.js`(묶음 파일)만 읽어서 셉니다. 하위 폴더까지 읽으면 몇 분씩 걸리기 때문입니다. 그래서 [그리드 옵션](/datagridview/api/grid-options) 같은 레퍼런스 표의 "사용" 열(하위 폴더까지 읽어 센 값)보다 작게 나올 수 있습니다.
- 원본이 들여쓰기된 상태(코드 정리 도구로 줄을 나눈 상태)여야 합니다. 한 줄로 붙은 원본에서는 이름을 뽑지 못합니다.
- 남는 이름이 모두 문서에 있어야 하는 것은 아닙니다. 내부용 함수도 섞여 있으므로 사용 파일 수를 보고 고릅니다.
- 컬럼 정의에서 직접 읽는 키(`customHeader`, `columnGroupShow` 처럼 기본값 표에 없는 것)는 이 스크립트가 찾지 못합니다. 원본에서 컬럼 객체를 읽는 코드를 따로 봐야 합니다.
- 클래스는 2025 의 `name: "CollectionView"` 객체 형태와 2026 의 ES6 `class` (`static get publishedProperties()`, `addClass(변수, "CollectionView")` 로 등록) 형태를 모두 읽습니다.
- 소스에서 센 숫자는 레퍼런스 표의 "사용" 열처럼 꼭 필요한 곳에만 둡니다. 가이드 본문에는 "OOTB 에서 많이 씀", "드물게 씀" 처럼 말로 적습니다.

## 샘플을 내 PC 에서 실행하기

```sh
npm run samples
npm run samples -- <webapps 폴더 경로>
```

저장소 옆의 `../enovia2025/3dspace/webapps` 와 `*Sample` 폴더를 한 서버로 묶어 `http://127.0.0.1:8080/webapps/DataGridViewSample/index.html` 같은 주소로 열 수 있게 합니다. ENOVIA 서버 없이 DataGridView 같은 화면 컨트롤이 실제로 동작합니다. 3DSpace 서버를 호출하는 부분(WAFData 등)과 위젯 객체(`widget`)가 필요한 샘플은 동작하지 않습니다. 포트는 `PORT=9000 npm run samples` 로 바꿉니다.

Recipes 폴더도 같은 서버로 띄웁니다. 화면이 있는 레시피는 `http://127.0.0.1:8080/webapps/Recipes/mergedHeaderGrid/mergedHeaderGrid.html` 같은 주소로 열고, 서버를 켤 때 주소 목록이 함께 출력됩니다. 레시피가 불러오는 `DS/lodash-4.18.1/lodash` 는 원본 webapps 에 없어서, `npm install` 로 받은 lodash 4.18.1 (`node_modules/lodash/lodash.js`)을 그 주소로 내보냅니다.

## 내 PC 에서 미리 보기

```sh
npm install
npm run docs:dev
```

브라우저에서 터미널에 표시된 주소(기본 `http://localhost:5173/3d-docs/`)를 열면 파일을 저장할 때마다 바로 반영됩니다.

## 배포

`docs/` 를 고쳐 `main` 에 push 하면 `.github/workflows/deploy-docs.yml` 이 사이트를 빌드해서 GitHub Pages 에 올립니다. 진행 상황은 저장소의 **Actions** 탭에서 볼 수 있습니다. 샘플 폴더만 고친 push 로는 실행되지 않으므로, 그때는 Actions 탭에서 직접 실행합니다.
