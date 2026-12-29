# 소개

3DEXPERIENCE 플랫폼의 ENOVIA 는 화면 설정 키, 모듈, 메서드의 사용법을 공식 문서만으로 다 알기 어렵습니다. 화면 코드(3DSpace 서버의 `webapps` 폴더에 있는 자바스크립트)도 축소(minify)되어 있어 그대로 읽기 어렵습니다. 이 문서는 제품에 들어 있는 소스(MQL 정의, JPO, JSP, properties, webapps)를 직접 분석해서 **기존 기능을 어떻게 호출해 쓰는지**(API, 모듈 구조, 호출 방식)를 정리한 사양서입니다. 본문에서 **원본** 이라고 하면 이 소스를 말합니다.

처음이라면 [처음 읽는 순서](/guide/roadmap) 부터 보세요.

## 문서 구성

문서는 3DSpace 서버와 webapps 두 분야로 나뉘고, 증상이나 이름으로 문서를 찾는 찾아보기가 따로 있습니다. 상단 메뉴의 같은 이름에서 고릅니다. 옵션과 메서드 목록만 보려면 상단의 **API 레퍼런스** 에서 고릅니다.

| 분야 | 다루는 것 | 문서 |
| --- | --- | --- |
| 3DSpace 서버 | 데이터 모델과 MQL, 업무 데이터 모델(EBOM, 변경, 문서, 결재, 이슈), 화면 정의(command, table, webform ...), JPO, 트리거, properties, JPO 밖의 서버 Java, 서버 반영 절차, OOTB 구성 | [데이터 모델](/schema/), [업무 데이터 모델](/data-model/), [UI 구성 요소](/ui-components/), [JPO](/jpo/), [트리거](/trigger/), [properties](/properties/), [서버 Java](/server-java/), [서버 반영](/deploy/), [OOTB 지도](/ootb-map/) |
| 찾아보기 | 증상, 용어, 모듈 이름으로 문서 찾기. 추정으로 적힌 문장 목록 | [자주 틀리는 점](/guide/faq), [용어집](/guide/glossary), [모듈 경로 색인](/guide/module-index), [검증 대기 목록](/guide/verify-list) |
| webapps | 3DDashboard 위젯과 브라우저 화면. AMD 로딩, 위젯, UWA, 화면 컨트롤, 이벤트, REST API, DataGridView, Tweakers | [AMD](/amd/), [위젯](/widget/), [UWA](/uwa/), [컨트롤](/controls/), [이벤트](/events/), [REST API](/rest-api/), [DataGridView](/datagridview/), [Tweakers](/tweakers/) |

분야 안의 각 주제는 대체로 아래 순서로 페이지를 둡니다.

| 구분 | 내용 |
| --- | --- |
| 개요 | 무엇인지, 전체 구조, 무엇을 쓸지 |
| 가이드 | 자주 하는 작업별 설명과 예제 |
| 레퍼런스 | 설정 키, 옵션, 인자, 이벤트 전체 표. 상단 검색(<kbd>Ctrl</kbd> + <kbd>K</kbd>)으로 키 이름을 바로 찾을 수 있습니다 |

## 버전과 확인 표시

- 내용은 **3DEXPERIENCE R2025x** 를 기준으로 합니다(본문에는 enovia2025 라고도 적습니다). 2025 의 원본으로 알 수 없는 부분은 2026 버전의 webapps 로 보완했습니다.
- 한쪽 버전에만 있는 키는 배지로 표시합니다.
  - <Badge type="warning" text="2026" /> 2026 에만 있음
  - <Badge type="tip" text="2025" /> 2025 에만 있음 (2026 에서 빠짐)
- 페이지 제목 옆 배지는 내용을 어디까지 확인했는지 나타냅니다.
  - <Badge type="tip" text="서버 확인" /> 관련 샘플을 ENOVIA 서버에서 실행해 동작을 확인함
  - <Badge type="tip" text="로컬 실행 확인" /> 관련 샘플을 ENOVIA 서버 없이 원본 webapps 만으로 PC 에서 실행해 동작을 확인함 ([샘플을 내 PC 에서 실행하기](#샘플을-내-pc-에서-실행하기)). 3DSpace 서버 호출과 3DDashboard 안에서의 동작은 확인하지 않음
  - <Badge type="info" text="원본 분석" /> 원본 소스를 읽어 작성했고, 관련 샘플은 아직 실행해 보지 않음. 이 문서와 서버 동작이 다르면 서버를 기준으로 봄
- 제목 옆의 <Badge type="warning" text="OOTB 아님" /> 은 ENOVIA 기본 구성이 아니라, 라이브러리를 골라 직접 만든 방법의 예라는 뜻입니다.
- 표의 "사용", "사용 횟수", "쓰는 앱" 같은 열은 그 이름이 OOTB 소스나 실제 화면 정의(MQL)에 나온 횟수, 또는 그것을 쓰는 앱의 수입니다. 실행되는 횟수가 아니라, 흔히 쓰는 방법인지 가늠할 때 보는 값입니다. 무엇을 셌는지는 표가 있는 페이지에 적었습니다.
- 본문 문장 끝의 <Badge type="danger" text="검증 필요" /> 는 원본에서 직접 확인하지 못하고 **추정한 사양** 입니다 ("~것으로 보입니다"). 실무에 쓰기 전에 서버에서 확인합니다. 전체 목록은 [검증 대기 목록](/guide/verify-list) 에 있습니다.

## 샘플 소스

예제 코드의 대부분은 샘플 파일에서 가져왔습니다. 전체 코드는 GitHub 저장소의 주제별 폴더에 있습니다.

| 모듈 | 샘플 폴더 |
| --- | --- |
| DataGridView | [DataGridViewSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/DataGridViewSample) |
| Tweakers | [TweakersSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/TweakersSample) |
| UWA | [UWASample](https://github.com/LeeOuHyoun/3d-docs/tree/main/UWASample) |
| 화면 컨트롤 | [ControlsSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/ControlsSample) |
| 이벤트, 끌어 놓기 | [EventsSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/EventsSample) |
| 위젯 | [WidgetSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/WidgetSample) |
| 데이터 모델 / MQL | [SchemaSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/SchemaSample) |
| UI 구성 요소 | [UIComponentSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/UIComponentSample) |
| JPO | [JPOSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/JPOSample) |
| 트리거 | [TriggerSample](https://github.com/LeeOuHyoun/3d-docs/tree/main/TriggerSample) |
| 실무 레시피: 바로 가져다 쓸 수 있는 함수와 화면 모음 ([DataGridView 보조 함수](/datagridview/utils), [위젯 보조 함수](/widget/utils), [다이얼로그 보조 함수](/controls/dialog-utils), [서식 있는 텍스트 편집기](/controls/rich-text), [그리드 선택 창](/controls/grid-dialog), [정보 표시 창](/controls/info-dialog), [콤보박스에 서버 목록 넣기](/controls/combobox-list), 펼치는 검색 패널, 기본 위젯 레이아웃, 병합 헤더 그리드 등) | [Recipes](https://github.com/LeeOuHyoun/3d-docs/tree/main/Recipes) |

- 샘플을 실행해 봤는지는 관련 문서의 배지로 알 수 있습니다 ([버전과 확인 표시](#버전과-확인-표시)). <Badge type="tip" text="서버 확인" /> 이나 <Badge type="tip" text="로컬 실행 확인" /> 이 없는 문서의 샘플은 아직 실행해 보지 않은 것이니, 쓰기 전에 서버에서 확인합니다.
- 화면 샘플(`*.html`)은 `<3DSpace>/webapps/` 아래에 폴더째 넣고 서버 주소로 엽니다. 형제 폴더의 `AmdLoader`, `Core` 등을 상대 경로로 불러오기 때문입니다.
- 서버 샘플(`*.mql`, `*_mxJPO.java`)은 작성 형식을 보여 주는 예시입니다. 안의 이름은 모두 지어낸 것이고 샘플마다 조금씩 다릅니다 (`XXMyPart`, `XX_MyPart`, `MyPart` ...). 서버에 넣기 전에 실제로 쓸 이름으로 바꾸고, 여러 샘플을 함께 쓸 때는 이름을 하나로 맞춥니다.

### 샘플을 내 PC 에서 실행하기

ENOVIA 서버 없이도 DataGridView 같은 화면 컨트롤의 샘플은 PC 에서 열 수 있습니다. 3DSpace 서버의 `webapps` 폴더를 복사해 둔 것과 [Node.js](https://nodejs.org) 가 필요합니다. 샘플 저장소를 내려받아 그 폴더에서 실행합니다.

```sh
npm install
npm run samples -- <webapps 폴더 경로>
```

브라우저에서 `http://127.0.0.1:8080/webapps/DataGridViewSample/index.html` 처럼 샘플 폴더의 주소를 엽니다. 실행하면 열 수 있는 주소 목록이 출력됩니다.

- 경로를 생략하면 저장소 옆의 `../enovia2025/3dspace/webapps` 를 씁니다.
- 3DSpace 서버를 호출하는 부분(WAFData 등)과 위젯 객체(`widget`)가 필요한 샘플은 동작하지 않습니다.
- 화면이 있는 레시피는 `http://127.0.0.1:8080/webapps/Recipes/mergedHeaderGrid/mergedHeaderGrid.html` 같은 주소로 엽니다. 레시피가 쓰는 `DS/lodash-4.18.1/lodash` 는 OOTB webapps 에 없지만, 이 서버가 `npm install` 로 받은 lodash 를 그 주소로 제공합니다.
- 포트는 환경 변수 `PORT` 로 바꿉니다.

## 예제의 이름과 주소

예제에 나오는 서버 주소, 계정, 사람과 회사 이름, 타입 이름은 모두 지어낸 것입니다. `https://3dspace.example.com/3dspace`, `MyPart`, `XX_MyPartUI` 같은 이름은 자기 환경의 주소와 이름으로 바꿔서 씁니다. OOTB 에 들어 있는 이름(`VPMReference`, `emxIndentedTable.jsp` ...)은 바꾸지 않고 그대로 적었습니다.
