# 처음 읽는 순서

ENOVIA 개발이 처음이라면 아래 순서로 읽습니다. 화면 하나는 보통 **데이터 정의(MQL) → 화면 정의(command, table, webform) → 서버 코드(JPO)** 로 만들어지고, 필요할 때 브라우저 쪽 화면(webapps)을 더합니다.

## 큰 그림

```
브라우저
 ├─ 3DSpace 기존 화면 (JSP)          ← command, menu, table, webform, portal 정의로 조립
 │    └─ 서버의 JPO 를 호출           ← 목록 조회, 열 값, 권한, 저장
 └─ 3DDashboard 위젯 (webapps)       ← AMD 모듈 + UWA + WebUX 컨트롤
      └─ 3DSpace REST API 호출       ← WAFData.authenticatedRequest

3DSpace 서버
 ├─ 스키마: type, attribute, policy, relationship, role   (MQL 로 정의)
 ├─ UI 정의: command, menu, table, webform, portal        (MQL 로 정의)
 ├─ JPO: *_mxJPO.java                                      (DB 에 저장하는 Java)
 ├─ 트리거: 생성, 수정, 승급 때 JPO 실행                    (MQL 로 정의)
 ├─ properties: 다국어 문자열, 시스템 설정                   (.properties 파일)
 └─ 서버 Java: 커스텀 REST 서비스, 배치, 외부 DB, 메일       (웹앱에 넣는 Java)
```

## 1 단계: 3DSpace 서버 (먼저)

| 순서 | 문서 | 알게 되는 것 |
| --- | --- | --- |
| 1 | [데이터 모델 / MQL](/schema/) → [MQL 따라 하기](/schema/tutorial) | type, attribute, policy, relationship 이 무엇이고 어떻게 정의하는지 |
| 2 | [UI 구성 요소](/ui-components/) → [구조 브라우저](/ui-components/structure-browser/) | 메뉴, 목록, 상세 화면이 어떻게 조립되는지 |
| 3 | [settings 레퍼런스](/ui-components/settings) | command, table, webform 에 넣는 설정 키 |
| 4 | [JPO 개요](/jpo/) → [인자 구조](/jpo/args) | 화면에서 호출하는 서버 코드의 형태와 인자 |
| 5 | [DomainObject 와 select](/jpo/domain-object) | 객체 조회, 관계 탐색, 값 저장 |
| 6 | [트리거](/trigger/) | 생성, 수정, 상태 변경 때 실행되는 검사와 후처리 |
| 7 | [properties](/properties/) | 다국어 문자열과 설정 키 |
| 8 | [서버 반영 절차](/deploy/) | 수정한 MQL, JPO, properties 를 서버에 반영하는 방법과 순서 |
| 9 | [서버 Java](/server-java/) | JPO 밖의 코드가 필요할 때. 커스텀 REST 서비스 만들기와, 배치·외부 DB·메일을 라이브러리로 구현한 예 |
| 10 | [업무 데이터 모델](/data-model/) | 부품, 변경, 문서, 결재, 이슈가 어떤 타입과 관계로 저장되는지. 맡은 업무만 골라 읽음 |

## 2 단계: webapps (위젯을 만들 때)

| 순서 | 문서 | 알게 되는 것 |
| --- | --- | --- |
| 1 | [AMD 로딩](/amd/) | 모듈 이름 규칙, `i18n!` / `css!` 플러그인 |
| 2 | [위젯과 플랫폼](/widget/) | `widget` 객체, 설정, 3DSpace 주소와 보안 컨텍스트 얻기 |
| 3 | [UWA 개요](/uwa/) | 위젯의 기본 라이브러리와 자주 틀리는 동작 |
| 4 | [서버 호출](/uwa/request) → [REST API](/rest-api/) | WAFData 로 3DSpace REST 호출, CSRF 토큰 |
| 5 | [화면 컨트롤](/controls/) → [콤보박스에 서버 목록 넣기](/controls/combobox-list) | 버튼, 입력란, 다이얼로그, 알림. 콤보박스 목록을 API 에서 받아 넣는 기본 방법 |
| 6 | [DataGridView](/datagridview/) | 목록 / 트리 그리드 |
| 7 | [Tweakers](/tweakers/) | 셀, 툴바, 폼에 쓰이는 편집기와 사용자 타입 |
| 8 | [이벤트, 선택, 끌어 놓기](/events/) | 위젯 간 연동, 다른 위젯에서 끌어 온 객체 받기 |
| 9 | [3DSearch 에서 골라 오기](/widget/search) · [6W 태그](/widget/tagger) · [Compass 에 알리기](/widget/compass-pubsub) | 3DDashboard 공용 화면(검색, 태그 창, Compass)과 연동 |
| 10 | [성숙도 변경, 개정](/rest-api/lifecycle) · [속성 패널](/controls/properties-panel) | 위젯에서 객체 상태 바꾸기, OOTB 속성 화면 넣기 |

## 막혔을 때

- 동작하지 않는데 오류가 없으면 [자주 틀리는 점](/guide/faq) 에서 증상으로 찾습니다.
- 모르는 용어는 [용어집](/guide/glossary) 에서, 코드에 나오는 `DS/...` 모듈은 [모듈 경로 색인](/guide/module-index) 에서 찾습니다.
- 키 이름, 함수 이름은 상단 검색(<kbd>Ctrl</kbd> + <kbd>K</kbd>)으로 찾습니다.
- 이 문서와 서버 동작이 다르면 서버를 기준으로 봅니다.
- 이 문서에 없는 기능은 아직 다루지 않은 것일 수 있습니다. ENOVIA 에 없다는 뜻은 아닙니다.
