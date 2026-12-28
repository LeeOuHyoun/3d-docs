import { defineConfig } from 'vitepress'
import { javadocLinks } from './javadocLinks.mjs'
import { modelMap } from './modelMap.mjs'

const REPO = 'https://github.com/LeeOuHyoun/3d-docs'
const JAVADOC_URL = process.env.DOCS_JAVADOC_URL

const SERVER_SIDEBAR = [
  {
    text: '데이터 모델 / MQL',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요', link: '/schema/' },
          { text: 'MQL 따라 하기', link: '/schema/tutorial' }
        ]
      },
      {
        text: '스키마 정의',
        items: [
          { text: 'Attribute, Type, Relationship, Role', link: '/schema/admin' },
          { text: 'Policy (상태와 권한)', link: '/schema/policy' }
        ]
      },
      {
        text: 'MQL',
        items: [
          { text: 'MQL 문법과 조회', link: '/schema/mql' }
        ]
      },
      {
        text: 'MQL 명령 사양',
        items: [
          { text: '개요와 명령 색인', link: '/schema/api/' },
          { text: '하고 싶은 일로 찾기', link: '/schema/api/recipes' },
          { text: '상황별 쿼리', link: '/schema/api/cases' },
          { text: '문장 쓰는 법', link: '/schema/api/syntax' },
          { text: '3D MQL 도구가 쓰는 문장', link: '/schema/api/tools' },
          { text: '내 서버에서 확인하기', link: '/schema/api/check' }
        ]
      },
      {
        text: 'MQL 사양: 조회',
        items: [
          { text: '객체와 연결 읽기 (print)', link: '/schema/api/print' },
          { text: '찾기 (temp query)', link: '/schema/api/query' },
          { text: '연결 따라 전개하기 (expand)', link: '/schema/api/expand' },
          { text: '개수, 최댓값 (eval expr)', link: '/schema/api/eval' },
          { text: 'select 표현식', link: '/schema/api/select' },
          { text: 'where 식', link: '/schema/api/where' },
          { text: '결과 모양 (dump, tcl, json)', link: '/schema/api/output' },
          { text: '집합과 정렬 (set)', link: '/schema/api/set' }
        ]
      },
      {
        text: 'MQL 사양: 데이터 바꾸기',
        items: [
          { text: '객체 (bus)', link: '/schema/api/bus' },
          { text: '연결 (connection)', link: '/schema/api/connection' },
          { text: '상태와 서명 (promote, approve)', link: '/schema/api/lifecycle' },
          { text: '소유자, 잠금, 공유 (access)', link: '/schema/api/access' },
          { text: '파일 (checkin, checkout)', link: '/schema/api/file' },
          { text: '이력 (history)', link: '/schema/api/history' }
        ]
      },
      {
        text: 'MQL 사양: 접속과 실행',
        items: [
          { text: '접속 계정 (context)', link: '/schema/api/context' },
          { text: '세션, 트랜잭션, 환경', link: '/schema/api/session' },
          { text: '파일과 프로그램 실행 (run, exec)', link: '/schema/api/program' },
          { text: '사람, 역할, 그룹 (person)', link: '/schema/api/person' },
          { text: '서버 정보와 관리', link: '/schema/api/server' }
        ]
      },
      {
        text: 'MQL 사양: 관리 객체',
        items: [
          { text: '공통 (list, print, add, modify)', link: '/schema/api/admin' },
          { text: '스키마 (attribute, type, relationship)', link: '/schema/api/admin-schema' },
          { text: '정책 (policy, rule, trigger)', link: '/schema/api/admin-policy' },
          { text: 'UI 구성 요소 (command, table, form)', link: '/schema/api/admin-ui' }
        ]
      }
    ]
  },
  {
    text: '업무 데이터 모델',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요와 색인', link: '/data-model/' },
          { text: '경로 (path)', link: '/data-model/path' }
        ]
      },
      {
        text: 'EBOM (부품, 실제 제품)',
        items: [
          { text: '타입, 관계, 상태', link: '/data-model/ebom' },
          { text: '동작별 데이터 변화', link: '/data-model/ebom-actions' },
          { text: '쿼리와 JPO', link: '/data-model/ebom-queries' }
        ]
      },
      {
        text: '변경 (CR, CO, CA)',
        items: [
          { text: '타입, 관계, 상태', link: '/data-model/change' },
          { text: '동작별 데이터 변화', link: '/data-model/change-actions' },
          { text: '쿼리와 JPO', link: '/data-model/change-queries' }
        ]
      },
      {
        text: '문서와 파일',
        items: [
          { text: '타입, 관계, 상태', link: '/data-model/document' },
          { text: '동작별 데이터 변화', link: '/data-model/document-actions' },
          { text: '쿼리와 JPO', link: '/data-model/document-queries' }
        ]
      },
      {
        text: '결재 (Route)',
        items: [
          { text: '타입, 관계, 상태', link: '/data-model/route' },
          { text: '동작별 데이터 변화', link: '/data-model/route-actions' },
          { text: '쿼리와 JPO', link: '/data-model/route-queries' }
        ]
      },
      {
        text: '이슈',
        items: [
          { text: '이슈', link: '/data-model/issue' }
        ]
      }
    ]
  },
  {
    text: 'UI 구성 요소',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요', link: '/ui-components/' }
        ]
      },
      {
        text: '구성 요소',
        items: [
          { text: 'command, menu', link: '/ui-components/command-menu' },
          { text: 'table (목록, 구조)', link: '/ui-components/table' },
          { text: '표 열 만들기', link: '/ui-components/table-recipes' },
          { text: 'webform (상세, 생성)', link: '/ui-components/webform' },
          { text: '폼 만들기', link: '/ui-components/form-recipes' },
          { text: '폼 JavaScript', link: '/ui-components/form-js' },
          { text: '객체 트리, 구조 트리', link: '/ui-components/tree' },
          { text: 'portal, channel', link: '/ui-components/portal-channel' }
        ]
      },
      {
        text: '구조 브라우저',
        items: [
          { text: '시작하기', link: '/ui-components/structure-browser/' },
          { text: '펼치기', link: '/ui-components/structure-browser/expand' },
          { text: '편집과 저장', link: '/ui-components/structure-browser/edit' },
          { text: '행 추가와 연결', link: '/ui-components/structure-browser/rows' },
          { text: 'JavaScript API', link: '/ui-components/structure-browser/js-api' }
        ]
      },
      {
        text: '레퍼런스',
        items: [
          { text: 'URL 파라미터', link: '/ui-components/url-parameters' },
          { text: 'settings 레퍼런스', link: '/ui-components/settings' }
        ]
      }
    ]
  },
  {
    text: 'JPO',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요', link: '/jpo/' },
          ...(JAVADOC_URL ? [{ text: 'IntelliJ 에서 Javadoc 보기', link: '/jpo/intellij' }] : [])
        ]
      },
      {
        text: '작성',
        items: [
          { text: '호출 종류별 인자 구조', link: '/jpo/args' },
          { text: 'DomainObject 와 select', link: '/jpo/domain-object' },
          { text: 'MqlUtil', link: '/jpo/mql-util' },
          { text: '자주 쓰는 유틸리티', link: '/jpo/utils' }
        ]
      },
      {
        text: '실행 환경',
        items: [
          { text: 'Context, 트랜잭션, 권한 전환', link: '/jpo/transaction-context' },
          { text: '다국어, 예외, 로그', link: '/jpo/i18n-exception' }
        ]
      },
      {
        text: '업무 기능',
        items: [
          { text: '파일 체크인, 체크아웃', link: '/jpo/files' },
          { text: '구독과 알림', link: '/jpo/subscription' },
          { text: '이력 다루기', link: '/jpo/history-guide' }
        ]
      },
      {
        text: 'API 레퍼런스',
        items: [
          { text: '개요 (하고 싶은 일로 찾기)', link: '/jpo/api/' },
          { text: '객체 조회', link: '/jpo/api/read' },
          { text: '객체 생성, 수정', link: '/jpo/api/write' },
          { text: '객체 삭제, 연결 해제', link: '/jpo/api/delete' },
          { text: 'DomainObject 메서드 사양', link: '/jpo/api/domain-object' },
          { text: 'BusinessObject 메서드 사양', link: '/jpo/api/business-object' },
          { text: 'Relationship 메서드 사양', link: '/jpo/api/relationship' },
          { text: 'Context 메서드 사양', link: '/jpo/api/context' }
        ]
      },
      {
        text: '유틸리티 (기능별)',
        items: [
          { text: '개요 (하고 싶은 일로 찾기)', link: '/jpo/api/utilities' },
          { text: '문자열, 목록', link: '/jpo/api/util/string-list' },
          { text: '인자, JPO 호출, id', link: '/jpo/api/util/args-id' },
          { text: '스키마 이름, 타입·정책·속성', link: '/jpo/api/util/schema' },
          { text: '설정값, 다국어 문구', link: '/jpo/api/util/resource' },
          { text: 'MQL 실행, 환경 변수', link: '/jpo/api/util/mql' },
          { text: '트랜잭션, 권한 전환', link: '/jpo/api/util/transaction' },
          { text: '사용자, 조직, 보안 컨텍스트', link: '/jpo/api/util/person' },
          { text: '소유권 공유, 접근 권한', link: '/jpo/api/util/access' },
          { text: '날짜', link: '/jpo/api/util/date' },
          { text: 'HTML, URL, JSON', link: '/jpo/api/util/html-json' },
          { text: '메일, 알림', link: '/jpo/api/util/mail' },
          { text: 'history', link: '/jpo/api/util/history' },
          { text: '이름 채번, 캐시, 로그, 서버 환경', link: '/jpo/api/util/etc' }
        ]
      }
    ]
  },
  {
    text: '트리거',
    collapsed: true,
    items: [
      { text: '개요', link: '/trigger/' },
      { text: '트리거 등록', link: '/trigger/register' },
      { text: '시나리오로 따라 하기', link: '/trigger/scenarios' },
      { text: 'JPO 와 인자', link: '/trigger/jpo-args' },
      { text: '라이프사이클과 promote', link: '/trigger/lifecycle' },
      { text: '채번기', link: '/trigger/generator' }
    ]
  },
  {
    text: 'properties',
    collapsed: true,
    items: [
      { text: '개요', link: '/properties/' },
      { text: '문자열 리소스 (다국어)', link: '/properties/string-resource' },
      { text: '시스템 설정과 page 객체', link: '/properties/system-settings' }
    ]
  },
  {
    text: '서버 Java',
    collapsed: true,
    items: [
      {
        text: 'ENOVIA 방식',
        items: [
          { text: '개요', link: '/server-java/' },
          { text: '커스텀 REST 서비스', link: '/server-java/rest-service' }
        ]
      },
      {
        text: '골라 쓰는 구성 예 (OOTB 아님)',
        items: [
          { text: '스케줄러 (Quartz)', link: '/server-java/scheduler' },
          { text: '외부 DB (MyBatis)', link: '/server-java/external-db' },
          { text: '메일 (SMTP, Velocity)', link: '/server-java/mail' },
          { text: 'Slack 알림', link: '/server-java/slack' },
          { text: '독립 실행 이관 프로그램', link: '/server-java/migration' }
        ]
      }
    ]
  },
  {
    text: 'OOTB 지도',
    collapsed: true,
    items: [
      { text: '하고 싶은 일로 찾기', link: '/ootb-map/' },
      { text: '주요 JPO', link: '/ootb-map/jpo' },
      { text: '주요 JSP', link: '/ootb-map/jsp' }
    ]
  },
  {
    text: '서버 반영',
    collapsed: true,
    items: [
      { text: '서버 반영 절차', link: '/deploy/' }
    ]
  }
]

const WEBAPPS_SIDEBAR = [
  {
    text: 'AMD 로딩',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요 (AMD 로딩)', link: '/amd/' }
        ]
      },
      {
        text: '가이드',
        items: [
          { text: '플러그인 (i18n!, css!, text!)', link: '/amd/plugins' },
          { text: 'WebappsUtils', link: '/amd/webapps-utils' },
          { text: '공통 유틸리티 (DS/Utilities, Logger)', link: '/amd/utilities' },
          { text: '들어 있는 외부 라이브러리', link: '/amd/libraries' }
        ]
      }
    ]
  },
  {
    text: '위젯과 플랫폼',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요', link: '/widget/' }
        ]
      },
      {
        text: '위젯',
        items: [
          { text: 'widget 객체', link: '/widget/widget-api' },
          { text: '위젯 설정 (preferences)', link: '/widget/preferences' },
          { text: '3DDashboard 에 위젯 등록하기', link: '/widget/dashboard-register' }
        ]
      },
      {
        text: '플랫폼 서비스',
        items: [
          { text: 'PlatformAPI', link: '/widget/platform-api' },
          { text: 'Compass 서비스', link: '/widget/compass-services' },
          { text: 'WidgetServices', link: '/widget/widget-services' },
          { text: '3DSpace 주소와 SecurityContext', link: '/widget/space-url' },
          { text: '다른 앱을 창으로 열기 (TransientWidget)', link: '/widget/transient-widget' },
          { text: '언어와 사용자 환경설정', link: '/widget/i18n-preferences' }
        ]
      },
      {
        text: '플랫폼 화면과 연동',
        items: [
          { text: '3DSearch 에서 객체 골라 오기', link: '/widget/search' },
          { text: '6W 태그 연동', link: '/widget/tagger' },
          { text: 'Compass 에 선택 객체 알리기', link: '/widget/compass-pubsub' },
          { text: '대시보드 상단 바 (TopBarProxy)', link: '/widget/top-bar' },
          { text: '3D / 2D 미리 보기 (3DPlay)', link: '/widget/3dplay' }
        ]
      },
      {
        text: '외부 서버와 연동',
        items: [
          { text: '실시간 통신 (WebSocket)', link: '/widget/websocket' }
        ]
      },
      {
        text: '실무 레시피',
        items: [
          { text: '보조 함수 모음 (WidgetUtils)', link: '/widget/utils' }
        ]
      }
    ]
  },
  {
    text: 'UWA',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요', link: '/uwa/' }
        ]
      },
      {
        text: '기반',
        items: [
          { text: 'Core 유틸리티', link: '/uwa/core' },
          { text: 'DOM (Element, Event)', link: '/uwa/element' }
        ]
      },
      {
        text: '클래스',
        items: [
          { text: '클래스 (UWA/Class)', link: '/uwa/class' },
          { text: 'Model, Collection, View', link: '/uwa/mvc' }
        ]
      },
      {
        text: '비동기와 통신',
        items: [
          { text: 'Promise', link: '/uwa/promise' },
          { text: '서버 호출 (WAFData)', link: '/uwa/request' },
          { text: '위젯 간 통신 (InterCom)', link: '/uwa/intercom' }
        ]
      }
    ]
  },
  {
    text: '화면 컨트롤',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요 (컨트롤 고르기)', link: '/controls/' }
        ]
      },
      {
        text: '가이드',
        items: [
          { text: 'WebUX 컨트롤', link: '/controls/webux-controls' },
          { text: '콤보박스에 서버 목록 넣기', link: '/controls/combobox-list' },
          { text: '서식 있는 텍스트 편집기 (CKEditor)', link: '/controls/rich-text' },
          { text: '입력 컨트롤 (숫자, 칩, 검색, 파일)', link: '/controls/input-controls' },
          { text: '자동 완성 입력 (WUXAutoComplete)', link: '/controls/autocomplete' },
          { text: '메뉴 (DS/Menu)', link: '/controls/menu' },
          { text: '레이아웃 컨트롤', link: '/controls/layout' },
          { text: '색상, 표시 컨트롤', link: '/controls/display-controls' },
          { text: '목록, 트리, 타일 뷰', link: '/controls/collection-views' },
          { text: '확장 컨트롤 (ControlsEx)', link: '/controls/controls-ex' },
          { text: '다이얼로그 (Windows)', link: '/controls/dialog' },
          { text: '보조 함수 모음 (DialogUtils)', link: '/controls/dialog-utils' },
          { text: '그리드 선택 창 (gridDialog)', link: '/controls/grid-dialog' },
          { text: '정보 표시 창 (infoDialog)', link: '/controls/info-dialog' },
          { text: '창 묶기, 붙이기, 위치 저장', link: '/controls/window-layout' },
          { text: '분할 레이아웃 (DockingElement)', link: '/controls/docking-element' },
          { text: '속성 패널 (EditPropWidget)', link: '/controls/properties-panel' },
          { text: 'ENOVIA 공용 컴포넌트 (ENOX)', link: '/controls/enox-components' },
          { text: 'UIKIT', link: '/controls/uikit' },
          { text: '알림 메시지', link: '/controls/notifications' },
          { text: '아이콘 목록', link: '/controls/icons' }
        ]
      },
      {
        text: 'API 레퍼런스',
        items: [
          { text: 'WebUX 컨트롤 API', link: '/controls/api/webux-controls' },
          { text: '입력 컨트롤 API', link: '/controls/api/input-controls' },
          { text: '레이아웃 컨트롤 API', link: '/controls/api/layout' },
          { text: '색상, 표시 컨트롤 API', link: '/controls/api/display-controls' },
          { text: '목록, 트리, 타일 뷰 API', link: '/controls/api/collection-views' },
          { text: 'Windows API', link: '/controls/api/windows' },
          { text: 'UIKIT API', link: '/controls/api/uikit' }
        ]
      }
    ]
  },
  {
    text: '이벤트, 선택, 끌어 놓기',
    collapsed: true,
    items: [
      { text: '개요', link: '/events/' },
      { text: 'PubSub (Events, ModelEvents)', link: '/events/pubsub' },
      { text: '선택 (CSOManager)', link: '/events/selection' },
      { text: '끌어 놓기 (3DXContent)', link: '/events/drag-and-drop' }
    ]
  },
  {
    text: '3DSpace REST API',
    collapsed: true,
    items: [
      { text: '공통 규칙', link: '/rest-api/' },
      { text: '보안 컨텍스트', link: '/rest-api/security-context' },
      { text: '엔드포인트 목록', link: '/rest-api/catalog' },
      { text: '문서 (documents)', link: '/rest-api/documents' },
      { text: '성숙도 변경, 개정 (lifecycle)', link: '/rest-api/lifecycle' },
      { text: '타입, 속성 정보 (dictionary)', link: '/rest-api/dictionary' },
      { text: '객체 정보, 사람과 객체 찾기 (e6w)', link: '/rest-api/e6w' },
      { text: '관계 탐색 (enorelnav)', link: '/rest-api/navigate' }
    ]
  },
  {
    text: 'DataGridView',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요', link: '/datagridview/' },
          { text: '기본 그리드', link: '/datagridview/getting-started' }
        ]
      },
      {
        text: '가이드: 모양',
        items: [
          { text: '셀 타입', link: '/datagridview/cell-types' },
          { text: '헤더 (높이, 텍스트, 2단 헤더)', link: '/datagridview/header' },
          { text: '행 높이', link: '/datagridview/row-height' },
          { text: '컬럼 함수', link: '/datagridview/cell-functions' },
          { text: '셀 직접 그리기', link: '/datagridview/custom-cell' }
        ]
      },
      {
        text: '가이드: 데이터와 편집',
        items: [
          { text: '편집', link: '/datagridview/editing' },
          { text: '저장 후 화면 반영', link: '/datagridview/save-and-reflect' },
          { text: '트리 구조', link: '/datagridview/tree' },
          { text: '서버 사이드 데이터 (나눠 불러오기)', link: '/datagridview/server-side' }
        ]
      },
      {
        text: '가이드: 기능',
        items: [
          { text: '정렬과 필터', link: '/datagridview/sort-filter' },
          { text: '행 그룹핑', link: '/datagridview/row-grouping' },
          { text: '우클릭 메뉴와 선택', link: '/datagridview/context-menu' },
          { text: '그리드 끌어 놓기', link: '/datagridview/drag-and-drop' },
          { text: '툴바', link: '/datagridview/toolbar' },
          { text: '상태바', link: '/datagridview/status-bar' },
          { text: '찾기, 페이지, 일괄 수정, 인쇄', link: '/datagridview/find-and-print' },
          { text: '사용자 뷰와 화면 상태 저장', link: '/datagridview/custom-views' }
        ]
      },
      {
        text: '실무 레시피',
        items: [
          { text: '보조 함수 모음 (DataGridViewUtils)', link: '/datagridview/utils' },
          { text: '콤보박스에 서버 목록 넣기', link: '/controls/combobox-list' },
          { text: 'API 로 받아 넣기 (비동기와 타이밍)', link: '/datagridview/async-values' }
        ]
      },
      {
        text: 'API 레퍼런스',
        items: [
          { text: '이름 색인 (A-Z)', link: '/datagridview/api/key-index' },
          { text: '그리드 옵션', link: '/datagridview/api/grid-options' },
          { text: '그리드 메서드', link: '/datagridview/api/grid-methods' },
          { text: 'layoutOptions', link: '/datagridview/api/layout-options' },
          { text: '레이아웃 메서드', link: '/datagridview/api/layout-methods' },
          { text: '컬럼 옵션', link: '/datagridview/api/column-options' },
          { text: '컬럼 함수', link: '/datagridview/api/column-functions' },
          { text: 'typeRepresentation', link: '/datagridview/api/type-representation' },
          { text: '하위 옵션 객체', link: '/datagridview/api/sub-options' },
          { text: '필터 (filterId)', link: '/datagridview/api/filter' },
          { text: '툴바 (setToolbar)', link: '/datagridview/api/toolbar' },
          { text: '데이터 (TreeDocument)', link: '/datagridview/api/data' },
          { text: '이벤트', link: '/datagridview/api/events' }
        ]
      }
    ]
  },
  {
    text: 'Tweakers',
    collapsed: true,
    items: [
      {
        text: '시작하기',
        items: [
          { text: '개요', link: '/tweakers/' }
        ]
      },
      {
        text: '가이드',
        items: [
          { text: '편집기 종류별 사용법', link: '/tweakers/editors' },
          { text: '편집기 단독 사용', link: '/tweakers/standalone' },
          { text: '그 밖의 편집기와 보조 모듈', link: '/tweakers/more-editors' },
          { text: '사용자 타입 등록', link: '/tweakers/custom-type' },
          { text: '편집기 직접 만들기', link: '/tweakers/custom-tweaker' },
          { text: 'GeneratedToolbar', link: '/tweakers/generated-toolbar' }
        ]
      },
      {
        text: 'API 레퍼런스',
        items: [
          { text: '이름 색인 (A-Z)', link: '/tweakers/api/key-index' },
          { text: 'Tweaker', link: '/tweakers/api/tweaker' },
          { text: 'semantics', link: '/tweakers/api/semantics' },
          { text: 'TypeRepresentationFactory', link: '/tweakers/api/type-representation-factory' },
          { text: 'GeneratedToolbar', link: '/tweakers/api/generated-toolbar' }
        ]
      }
    ]
  }
]

const LOOKUP_ITEMS = [
  { text: '자주 틀리는 점', link: '/guide/faq' },
  { text: '용어집', link: '/guide/glossary' },
  { text: '모듈 경로 색인', link: '/guide/module-index' },
  { text: '검증 대기 목록', link: '/guide/verify-list' }
]

const sidebarFor = (prefixes, sidebar) => Object.fromEntries(prefixes.map((prefix) => [prefix, sidebar]))

const slugifyHeading = (text) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .normalize('NFC')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()

export default defineConfig({
  lang: 'ko-KR',
  title: 'ENOVIA 분석 사양서',
  description: 'ENOVIA(3DEXPERIENCE) 3DSpace 서버와 webapps 개발 사양 분석 문서',
  base: '/3d-docs/',
  cleanUrls: true,
  srcExclude: JAVADOC_URL ? [] : ['jpo/intellij.md'],
  lastUpdated: true,
  head: [['meta', { name: 'robots', content: 'noindex, nofollow' }]],
  vite: {
    define: {
      __DOCS_UPDATED__: JSON.stringify(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })),
      __JAVADOC__: JSON.stringify(Boolean(JAVADOC_URL))
    }
  },
  markdown: {
    anchor: { slugify: slugifyHeading },
    config: (md) => {
      modelMap(md)
      md.renderer.rules.table_open = () => '<div class="table-wrap"><table>\n'
      md.renderer.rules.table_close = () => '</table></div>\n'
      if (JAVADOC_URL) javadocLinks(md, JAVADOC_URL)
    }
  },
  themeConfig: {
    nav: [
      { text: '이 문서에 대해', link: '/guide/', activeMatch: '^/guide/($|roadmap|contributing)' },
      {
        text: '3DSpace 서버',
        items: [
          { text: '데이터 모델 / MQL', link: '/schema/' },
          { text: '업무 데이터 모델', link: '/data-model/' },
          { text: 'UI 구성 요소', link: '/ui-components/' },
          { text: 'JPO', link: '/jpo/' },
          { text: '트리거', link: '/trigger/' },
          { text: 'properties', link: '/properties/' },
          { text: '서버 Java', link: '/server-java/' },
          { text: 'OOTB 지도', link: '/ootb-map/' },
          { text: '서버 반영', link: '/deploy/' }
        ]
      },
      {
        text: 'webapps',
        items: [
          { text: 'AMD 로딩', link: '/amd/' },
          { text: '위젯과 플랫폼', link: '/widget/' },
          { text: 'UWA', link: '/uwa/' },
          { text: '화면 컨트롤', link: '/controls/' },
          { text: '이벤트, 선택, 끌어 놓기', link: '/events/' },
          { text: '3DSpace REST API', link: '/rest-api/' },
          { text: 'DataGridView', link: '/datagridview/' },
          { text: 'Tweakers', link: '/tweakers/' }
        ]
      },
      {
        text: 'API 레퍼런스',
        items: [
          {
            text: '3DSpace 서버',
            items: [
              { text: 'MQL 명령', link: '/schema/api/' },
              { text: 'UI settings', link: '/ui-components/settings' },
              { text: 'URL 파라미터', link: '/ui-components/url-parameters' },
              { text: 'JPO 인자 구조', link: '/jpo/args' },
              { text: 'JPO 메서드', link: '/jpo/api/' },
              { text: 'JPO 유틸리티', link: '/jpo/utils' },
              { text: '트리거 JPO 인자', link: '/trigger/jpo-args' }
            ]
          },
          {
            text: 'webapps',
            items: [
              { text: 'widget 객체', link: '/widget/widget-api' },
              { text: 'PlatformAPI', link: '/widget/platform-api' },
              { text: 'REST 엔드포인트', link: '/rest-api/catalog' },
              { text: '화면 컨트롤', link: '/controls/api/webux-controls' },
              { text: 'DataGridView', link: '/datagridview/api/grid-options' },
              { text: 'Tweakers', link: '/tweakers/api/tweaker' }
            ]
          }
        ]
      },
      ...(JAVADOC_URL ? [{ text: 'Javadoc', link: JAVADOC_URL }] : []),
      { text: '찾아보기', items: LOOKUP_ITEMS }
    ],
    sidebar: {
      '/guide/': [
        {
          text: '이 문서에 대해',
          items: [
            { text: '소개', link: '/guide/' },
            { text: '처음 읽는 순서', link: '/guide/roadmap' },
            { text: '문서 추가 방법', link: '/guide/contributing' }
          ]
        },
        { text: '찾아보기', items: LOOKUP_ITEMS }
      ],
      ...sidebarFor(['/schema/', '/data-model/', '/ui-components/', '/jpo/', '/trigger/', '/properties/', '/server-java/', '/ootb-map/', '/deploy/'], SERVER_SIDEBAR),
      ...sidebarFor(['/amd/', '/widget/', '/uwa/', '/controls/', '/events/', '/rest-api/', '/datagridview/', '/tweakers/'], WEBAPPS_SIDEBAR)
    },
    socialLinks: [
      { icon: 'github', link: REPO }
    ],
    editLink: {
      pattern: `${REPO}/edit/main/docs/:path`,
      text: 'GitHub 에서 이 페이지 수정'
    },
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize: (text) =>
              text.split(/[\n\r\p{Z}\p{P}]+/u).flatMap((token) => {
                const parts = token.split(/(?<=[a-z0-9])(?=[A-Z])/)
                return [token, ...parts.slice(1).map((part, index) => parts.slice(index + 1).join(''))]
              })
          },
          searchOptions: {
            tokenize: (text) => text.split(/[\n\r\p{Z}\p{P}]+/u)
          }
        },
        translations: {
          button: { buttonText: '검색', buttonAriaLabel: '검색' },
          modal: {
            noResultsText: '검색 결과가 없습니다',
            resetButtonTitle: '지우기',
            footer: { selectText: '선택', navigateText: '이동', closeText: '닫기' }
          }
        }
      }
    },
    outline: { level: [2, 3], label: '이 페이지에서' },
    docFooter: { prev: '이전', next: '다음' },
    lastUpdated: { text: '마지막 수정' },
    darkModeSwitchLabel: '다크 모드',
    lightModeSwitchTitle: '라이트 모드로',
    darkModeSwitchTitle: '다크 모드로',
    sidebarMenuLabel: '메뉴',
    returnToTopLabel: '맨 위로',
    langMenuLabel: '언어'
  }
})
