---
title: 이름 색인 (A-Z)
---

# 이름 색인 (A-Z)

Tweakers 레퍼런스에 나오는 옵션, 함수, 이벤트 이름 199개를 알파벳 순으로 모았습니다. 이름은 아는데 어느 페이지에 있는지 모를 때 씁니다.

- "있는 곳" 은 그 이름이 설명된 페이지와 절입니다. 어느 편집기의 옵션인지(공통, 문자열, 숫자 ...)도 여기서 알 수 있습니다.
- 이름의 일부만 기억나면 상단 검색(<kbd>Ctrl</kbd> + <kbd>K</kbd>)에 `MultipleValues` 처럼 넣습니다.
- 하고 싶은 일로 찾으려면 [개요의 "하고 싶은 일로 찾기"](/tweakers/#하고-싶은-일로-찾기) 를 봅니다.
- 이 페이지는 `npm run docs:key-index` 로 다시 만듭니다. 직접 고치지 않습니다.

## A

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>action</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.data</code> 에 복사 |
| <code>addEventListener</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 등록 / 해제 (<code>getContent()</code> 에 위임) |
| <code>addTweakersIDs</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 항목 요소에 <code>tweaker_id</code> 속성 추가 (자동 테스트용) |
| <code>alignment</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 편집기 내용의 가로 정렬. 'near'(왼쪽) &#124; 'center'(가운데) &#124; 'far'(오른쪽) |
| <code>allowFreeInputFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 목록에 없는 값 직접 입력 허용. <code>customEnumMember</code> 콤보에서는 화면에 첫 항목이 보임 |
| <code>allowMultipleValuesFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 여러 개 선택 (값은 배열, 칩으로 쌓임). <code>customEnumMember</code> 콤보에 주면 표시만 되고 편집하면 값이 문자열 하나로 바뀜 ([편집기 종류별 사용법](/tweakers/editors)) |
| <code>allowResetToUndefinedByUIFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 사용자가 화면에서 입력값을 지워 undefined 로 초기화할 수 있는지 여부 |
| <code>allowUnsafeHTMLContent</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 읽기 표시에서 문자열을 이스케이프하지 않고 HTML 로 렌더링할지 여부 |
| <code>augmentedDisplay</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 확장 편집기 표시 설정. augmentedDisplay 는 'popup'(기본) 또는 'dialog', editorTitle 은 다이얼로그 제목, dialogOptions 는 다이얼로그 옵션({ width, height, modalFlag, title, icon, identifier }) |
| <code>autoCorrectFlag</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | true 면 maxLength 를 넘는 문자열을 잘라내고, pattern 등 유효성 검사에 맞지 않는 입력을 이전 값으로 되돌림 |
| <code>autoCorrectFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |

## B

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>backgroundColor</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 배경 스타일용 CSS 클래스 접미사. DOM 요소에 wux-tweakers-backgroundColor-{값} 클래스를 추가 (색상 값이 아님) |
| <code>bigIcon</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 큰 아이콘 표시. VIEW_MODULES 정의의 viewOptions 에서만 읽히며 semantics.viewOptions 에 넣어도 적용되지 않음 |

## C

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>cancelEdit</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | - |
| <code>change</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | 대개 <code>{}</code> |
| <code>children</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.data.menu</code> (하위는 <code>submenu</code>). 각 항목의 <code>dataElements</code> 는 풀어서 넣고 <code>label</code> 은 <code>title</code>, <code>typeRepresentation</code> 은 <code>type</code> 으로 바꿈 |
| <code>colorFrom</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | colorSlider 의 시작 / 끝 색상 범위 |
| <code>colorFrom</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>colorTo</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | colorSlider 의 시작 / 끝 색상 범위 |
| <code>colorTo</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>computeContentSize</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 표시 내용의 너비(px) 계산. 그리드 컬럼 자동 너비 맞춤에 사용 |
| <code>context</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | <code>'stdTemplate'</code> (기본) 또는 <code>'inlinedTemplate'</code> (한 줄 모양) |
| <code>contextualMenu</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 툴바 우클릭 메뉴에 라벨 표시 전환 항목 추가 |
| <code>count</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>countLimit</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>createTreeDocument</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | <code>{ entries }</code> 를 TreeDocument 로 변환. <code>GeneratedToolbar.prototype.createTreeDocument(...)</code> 로 호출. <code>enums</code>, <code>typeRepresentations</code> 는 등록하지 않음 |
| <code>customFormatter</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 표시 문자열 변환 함수. 문자열을 반환하면 그 값으로 표시 |
| <code>customValidator</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 문자열 확장 편집기(SelectionChips) 컨트롤에 그대로 전달되는 옵션 (중복 값 허용, 칩 입력 검증 함수, 선택 방식) |
| <code>customValidator</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 입력 문자열을 숫자로 해석(파싱)하는 함수. validState 에는 영향을 주지 않음 |

## D

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>decimals</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 화면에 보이는 소수 자릿수. 값은 깎지 않음 (2.7 을 넣으면 decimals 0 이라도 값은 2.7). 정수로 저장하려면 <code>valueType: 'integer'</code> |
| <code>decimals</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>defaultFunction</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>defaultModule</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>descriptionHeight</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 카드 설명 영역 높이(기본 1) / 배치 방향(기본 'portrait'). card, inlinedCard displayStyle 에서만 적용 |
| <code>destroy</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 공통 컨트롤 메서드 |
| <code>destroy</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | DOM 을 제거하고 이벤트·내부 리소스를 정리 |
| <code>destroy</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 재사용 풀(pool) 중 사용하지 않는 편집기만 정리 |
| <code>dialogOptions</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 확장 편집기 표시 설정. augmentedDisplay 는 'popup'(기본) 또는 'dialog', editorTitle 은 다이얼로그 제목, dialogOptions 는 다이얼로그 옵션({ width, height, modalFlag, title, icon, identifier }) |
| <code>dimensionsChanged</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | 툴바 크기가 변경될 때 |
| <code>direction</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 툴바 항목 배치 방향 (가로 / 세로) |
| <code>directory</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 2025 에서는 부모 저장소 조회가 실제로 동작하지 않음. 2026 에서 수정됨 (기본 전역 저장소만 쓰면 영향 없음) |
| <code>directory</code> | [TypeRepresentationFactory API › 생성자 옵션](/tweakers/api/type-representation-factory#생성자-옵션) | 타입 저장소. 생략하면 모든 인스턴스가 같은 전역 저장소를 씀 |
| <code>disabled</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 공통 컨트롤 속성. <code>disabled</code> 는 모든 항목에 적용 |
| <code>disabled</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.readOnly / grid.disabled</code> |
| <code>disabled</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 편집기 비활성 여부 |
| <code>disableEvents</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 일시 정지 / 재개. 횟수를 세므로 짝을 맞춤 |
| <code>displayLabel</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 모든 항목 라벨 표시 |
| <code>displayLabelChange</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | <code>displayLabel</code> 속성이 변경될 때 |
| <code>displayStyle</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 편집기 모양을 직접 지정 ([typeRepresentation](/datagridview/api/type-representation) displayStyle 값) |
| <code>displayStyle</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code>, <code>TweakerNumber</code>, <code>TweakerBoolean</code>, <code>TweakerColor</code>, <code>TweakerFunction</code>, <code>TweakerURLObject</code>, <code>TweakerDate</code>, <code>TweakerEnum</code> 의 속성 |
| <code>domId</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 공통 컨트롤 속성. <code>disabled</code> 는 모든 항목에 적용 |

## E

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>editorTitle</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 확장 편집기 표시 설정. augmentedDisplay 는 'popup'(기본) 또는 'dialog', editorTitle 은 다이얼로그 제목, dialogOptions 는 다이얼로그 옵션({ width, height, modalFlag, title, icon, identifier }) |
| <code>emphasize</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 강조 스타일용 CSS 클래스 접미사. DOM 요소에 wux-tweakers-emphasize-{값} 클래스를 추가 (색상 값이 아님) |
| <code>emphasize</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>enableEvents</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 일시 정지 / 재개. 횟수를 세므로 짝을 맞춤 |
| <code>enableSearchFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 목록 검색 입력란. <code>displayStyle: 'searchableCombo'</code> 로도 켜짐. <code>customEnumMember</code> (TweakerString 콤보)는 viewOptions 를 무시함. 아래 <code>mainElementVisibleFlag</code>, <code>expanderIcon</code> 도 같음 |
| <code>escapeHTML</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | HTML 특수 문자 이스케이프 여부. generateView() 에서는 semantics 가 아니라 최상위 옵션으로 전달함 (semantics 에 boolean true 를 넣으면 false 로 처리됨) |
| <code>escapeHTML</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | HTML 특수 문자 이스케이프 여부. semantics 가 아니라 여기에 넣음 (semantics 에 boolean true 를 넣으면 false 로 처리됨) |
| <code>executionContext</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 엔트리 콜백에 <code>e.context.executionContext</code> 로 전달되는 컨텍스트 객체 |
| <code>executionContext</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 버튼 편집기 콜백의 <code>e.context</code> 로 전달 |
| <code>expanderIcon</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 콤보 오른쪽 펼침 화살표 아이콘 |
| <code>externallyDriven</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 값을 숫자로 변환하지 않고 그대로 설정. VIEW_MODULES 정의의 viewOptions 에서만 읽히며 semantics.viewOptions 에 넣어도 적용되지 않음 |

## F

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>fireOnlyFromUIInteractionFlag</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | true 면 사용자 조작으로 생긴 이벤트만 발생 (코드로 값을 넣을 때 change 없음) |

## G

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>generateTweaker</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 템플릿이 준비되어 있으면 편집기를 바로 반환, 아니면 Promise |
| <code>generateView</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 편집기 생성. 아래 참고 |
| <code>getContent</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 공통 컨트롤 메서드 |
| <code>getContent</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 화면 요소 (<code>div.wux-tweakers</code>). 요소의 <code>dsModel</code> 이 편집기 |
| <code>getDisplayedInformation</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 읽기 표시와 콤보 메인 요소의 라벨·아이콘({ label, icon })을 직접 계산해 반환하는 함수 |
| <code>getEventsAllowedState</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 발생 허용 상태(boolean) 반환 |
| <code>getNodeModelByID</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 최상위 항목의 TreeNodeModel 반환. 없거나 하위 메뉴 항목이면 <code>undefined</code> |
| <code>getRegisteredEnum</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 등록된 enum 값 목록 반환 |
| <code>getRegisteredTypeRepresentation</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 등록된 타입 정의 객체 반환 |
| <code>getRegisteredTypeTemplate</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 등록된 템플릿 정보 반환 |
| <code>getStringFromValue</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 값을 화면 표시 문자열로 변환 (읽기 표시, 툴팁에 사용). 직접 만든 편집기에서 덮어씀 |
| <code>getTemplateIdentifierFromTypeRep</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 인스턴스 메서드에서 static 으로 바뀜. <code>factory.getTemplateIdentifierFromTypeRep(...)</code> 은 2026 에서 오류 |
| <code>getTweakerStaticHeight</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 편집기를 만들지 않고 높이 / 표시 문자열 계산 |
| <code>getTweakerStaticStringFromValue</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 편집기를 만들지 않고 높이 / 표시 문자열 계산 |
| <code>getTypeRepresentationFactory</code> | [TypeRepresentationFactory API › 이미 있는 인스턴스](/tweakers/api/type-representation-factory#이미-있는-인스턴스) | 모든 DataGridView 가 공유하는 인스턴스 |
| <code>getTypeRepresentationFactory</code> | [TypeRepresentationFactory API › 이미 있는 인스턴스](/tweakers/api/type-representation-factory#이미-있는-인스턴스) | Tree 인스턴스별 |
| <code>giveFocusTo</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 지정한 id 항목으로 포커스 이동 |

## H

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>handleEditionCancel</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | Esc 로 편집 취소, 값 복원 |
| <code>hide</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>hide</code>: <code>{ cancelFlag }</code> |
| <code>hideTodayOrNowButton</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 달력 팝업 하단의 '오늘'/'지금' 버튼 숨김 |
| <code>highExponentProperty</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>hyperlinkTarget</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerURLObject</code> 의 속성 |

## I

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>icon</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.semantics.icon</code> |
| <code>icon</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 편집기에 표시할 아이콘 ('아이콘명' 또는 { iconName, fontIconFamily }) |
| <code>icon</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>icon</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 생성할 편집기에 직접 전달할 공통 속성 |
| <code>inject</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 공통 컨트롤 메서드 |
| <code>inject</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 화면에 붙임. 자기 자신 반환 |
| <code>invalidTooltip</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | validState 가 false 일 때 경고 아이콘에 표시할 툴팁 |
| <code>isReady</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 모든 항목 편집기 생성 완료 여부 반환 |
| <code>items</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | <code>createTreeDocument(json)</code> 으로 만든 항목 목록 |

## K

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>keepSearchResultsFlag</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 검색형 콤보 설정. 검색 시작 최소 글자 수(기본 0) / 입력 후 검색 대기 시간(ms, 기본 500) / 검색 결과 유지 여부(기본 true) |
| <code>keepSearchResultsFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |

## L

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>label</code> | [semantics › 불리언 (TweakerBoolean)](/tweakers/api/semantics#불리언-tweakerboolean) | 체크박스 옆에 표시할 라벨 텍스트 |
| <code>label</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerBoolean</code>, <code>TweakerFunction</code> 의 속성 |
| <code>labelPosition</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 버튼 라벨 표시 여부 / 배치 위치. hasIcon 이 있는 아이콘 버튼 displayStyle 에서만 적용 |
| <code>liveChange</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>{ value }</code> |
| <code>loadTemplateAndExecute</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 위 세 함수가 같이 쓰는 함수. <code>options.typeRep</code> 로 템플릿을 찾고 semantics 를 합친 뒤 <code>fn(편집기 class, 템플릿, value, semantics, options)</code> 을 호출. 템플릿 파일이 아직 로드되지 않았으면 불러온 뒤 실행하는 Promise 를 반환함. 템플릿을 찾지 못하면 <code>options.onFailure</code> 호출. 앱에서 직접 호출하는 곳은 없음 |
| <code>lowExponentProperty</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |

## M

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>mainElementDisabledFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>mainElementVisibleFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 메인 요소(목록을 닫았을 때 선택된 값이 보이는 영역) 표시 여부 |
| <code>maxLength</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 최대 입력 길이. -1 은 제한 없음 |
| <code>maxValue</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 최소 / 최대값. 범위를 넘으면 경계값으로 보정되며(화면에서 입력한 날짜만 이전 값으로 복원) validState 는 true 그대로. 경계가 0 이면 코드로 넣는 값은 검사하지 않음 |
| <code>minLengthBeforeSearch</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 검색형 콤보 설정. 검색 시작 최소 글자 수(기본 0) / 입력 후 검색 대기 시간(ms, 기본 500) / 검색 결과 유지 여부(기본 true) |
| <code>minLengthBeforeSearch</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>minValue</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 최소 / 최대값. 범위를 넘으면 경계값으로 보정되며(화면에서 입력한 날짜만 이전 값으로 복원) validState 는 true 그대로. 경계가 0 이면 코드로 넣는 값은 검사하지 않음 |
| <code>modelUpdated</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | 항목 하나의 값이나 상태가 바뀐 뒤마다 (엔트리 <code>onNodeUpdate</code> 다음). <code>updateNodeModel</code> 로 <code>disabled</code> 등만 바꿔도 발생 |
| <code>multipleValuesSeparator</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 멀티 값 화면 표시 구분자. 앞뒤 공백이 자동으로 붙어 ',' → "A , B" 로 표시 |

## N

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>newLineMode</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 줄바꿈 입력 키. 'shiftEnter'(Shift+Enter 줄바꿈, Enter 확정) 또는 'enter'(Enter 줄바꿈) |
| <code>numeric</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 숫자형 값으로 취급 (alignment 미지정 시 오른쪽 정렬, 그리드 숫자 정렬 아이콘 사용) |

## O

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>onCancelEdit</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 편집 준비(취소용 값 저장) / 확정(변경이 있었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값 복원, <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>onDrop</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 입력란에 항목을 끌어 놓았을 때 호출되는 콜백 |
| <code>onFailure</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 실패 콜백. <code>{ message, data, typePath, typeRep }</code> |
| <code>onPostEdit</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 편집 준비(취소용 값 저장) / 확정(변경이 있었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값 복원, <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>onPreEdit</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 편집 준비(취소용 값 저장) / 확정(변경이 있었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값 복원, <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>onReady</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | 툴바 전체를 그린 직후마다 발생. 최초 생성, <code>pushUpdateView</code>, <code>updateModel</code> (항목 수만큼 여러 번), <code>items.addRoot / removeRoot</code> |
| <code>onReady</code> | [TypeRepresentationFactory API › 생성자 옵션](/tweakers/api/type-representation-factory#생성자-옵션) | 미리 불러오기가 끝나면 호출. 끝난 뒤에 지정해도 바로 호출 |
| <code>onViewCreated</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 생성 완료 콜백 |
| <code>orientation</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 카드 설명 영역 높이(기본 1) / 배치 방향(기본 'portrait'). card, inlinedCard displayStyle 에서만 적용 |
| <code>overflowManagement</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 공간이 부족할 때 스크롤 처리 / 넘친 항목을 팝업으로 표시 |

## P

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>pattern</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 값 전체와 맞추는 정규식(^(?:패턴)$). 맞지 않으면 validState 가 false 가 됨 |
| <code>pattern</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>placeholder</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 값이 비어 있을 때 표시하는 플레이스홀더(입력란 안내 문구) |
| <code>popupDisplayStyle</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 넘친 항목 팝업 모양. 2026 기본값은 <code>'DataGridView'</code>. 코드는 <code>'Basic'</code> 인지만 보므로 그 밖의 값은 모두 기본 팝업(2025 TreeListView, 2026 DataGridView)이 됨 |
| <code>possibleValues</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 선택 목록. ['A','B'] 또는 [{ label, value, icon }] |
| <code>possibleValues</code> | [semantics › 불리언 (TweakerBoolean)](/tweakers/api/semantics#불리언-tweakerboolean) | customBoolean 토글 아이콘의 값별 아이콘·라벨 매핑. 예: [{ value: true, icon: 'eye' }, { value: false, icon: 'eye-off' }] |
| <code>possibleValues</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerEnum</code> 의 속성 |
| <code>postEdit</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | - |
| <code>preEdit</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | - |
| <code>preLoadTemplates</code> | [TypeRepresentationFactory API › 생성자 옵션](/tweakers/api/type-representation-factory#생성자-옵션) | 템플릿 모듈 미리 불러오기 |
| <code>prepareUpdateView</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 사이의 <code>updateNodeModel</code> 은 바로 적용되고, <code>pushUpdateView</code> 때 툴바 전체를 지우고 다시 그림 (<code>onReady</code> 다시 발생). 라벨 텍스트처럼 다시 그려야 반영되는 변경에 사용 |
| <code>pushUpdateView</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 사이의 <code>updateNodeModel</code> 은 바로 적용되고, <code>pushUpdateView</code> 때 툴바 전체를 지우고 다시 그림 (<code>onReady</code> 다시 발생). 라벨 텍스트처럼 다시 그려야 반영되는 변경에 사용 |

## R

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>readOnly</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.readOnly / grid.disabled</code> |
| <code>readOnly</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 읽기 전용 여부. generateView() 에서는 semantics 가 아니라 최상위 옵션으로 전달함 (semantics 에 boolean true 를 넣으면 false 로 처리됨). 그리드 컬럼의 semantics.readOnly 는 그리드가 직접 덮어쓰므로 적용되지 않음 |
| <code>readOnly</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 읽기 전용 여부. semantics 가 아니라 여기에 넣음 (semantics 에 boolean true 를 넣으면 false 로 처리됨) |
| <code>referenceValue</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | showReferenceValueFlag 가 true 일 때 현재 값이 referenceValue 와 다르면 편집기에 변경 표시(wux-tweakers-edited 클래스)를 적용 |
| <code>registerEnum</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | enum 하나 등록. values 는 배열, 객체, 함수 지원 |
| <code>registerTypeRepresentations</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | <code>{ 이름: { stdTemplate, inlinedTemplate?, semantics? } }</code> 등록. JSON 문자열도 받음. 이미 있는 이름은 무시 |
| <code>registerTypeTemplates</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | <code>{ 템플릿id: { path, options } }</code> 등록. <code>path</code> 없는 항목, 이미 있는 id 는 무시 |
| <code>remove</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | DOM 에서 분리만 함 (이벤트·리소스 정리는 하지 않음) |
| <code>removeEventListener</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 등록 / 해제 (<code>getContent()</code> 에 위임) |
| <code>requiredFlag</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 필수 입력 여부. 값이 비어 있으면 validState 가 false 가 됨 |
| <code>requiredFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>resetToReferenceValue</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 현재 값을 기준값으로 저장 / 기준값으로 되돌림 (<code>referenceValue</code>) |
| <code>resizableFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 입력란 크기 조절 허용 |

## S

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>selection</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 문자열 확장 편집기(SelectionChips) 컨트롤에 그대로 전달되는 옵션 (중복 값 허용, 칩 입력 검증 함수, 선택 방식) |
| <code>semantics</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 편집기 옵션. 타입 정의의 semantics 보다 우선 |
| <code>setProperties</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 속성 여러 개 변경 |
| <code>setValueAsReference</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 현재 값을 기준값으로 저장 / 기준값으로 되돌림 (<code>referenceValue</code>) |
| <code>show</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>hide</code>: <code>{ cancelFlag }</code> |
| <code>showAllAndResize</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 팝업으로 넘친 항목을 되돌린 뒤 다시 배치 |
| <code>showAlphaFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerColor</code> 의 속성 |
| <code>showLabelFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 버튼 라벨 표시 여부 / 배치 위치. hasIcon 이 있는 아이콘 버튼 displayStyle 에서만 적용 |
| <code>showReferenceValueFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | showReferenceValueFlag 가 true 일 때 현재 값이 referenceValue 와 다르면 편집기에 변경 표시(wux-tweakers-edited 클래스)를 적용 |
| <code>showWeekNumbers</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 달력 팝업 왼쪽에 연중 주차(주 번호) 표시 |
| <code>stepValue</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 화살표 버튼·키보드 한 번 조작 시 증감 단위 |
| <code>stepValue</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |

## T

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>timePickerFlag</code> | [semantics › 날짜 (TweakerDate)](/tweakers/api/semantics#날짜-tweakerdate) | 달력 팝업에 시간 선택 UI 추가 여부 |
| <code>timePickerFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerDate</code> 의 속성 |
| <code>timePickerPrecision</code> | [semantics › 날짜 (TweakerDate)](/tweakers/api/semantics#날짜-tweakerdate) | 시간 선택 정밀도 ('min' 분 단위 &#124; 'sec' 초 단위) |
| <code>timePickerPrecision</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerDate</code> 의 속성 |
| <code>touchMode</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 공통 컨트롤 속성. <code>disabled</code> 는 모든 항목에 적용 |
| <code>touchMode</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 터치 조작에 맞춘 큰 크기 표시 여부 |
| <code>touchMode</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 생성할 편집기에 직접 전달할 공통 속성 |
| <code>TweakerBoolean</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`false`), `displayStyle` (`'checkbox'`), `label` |
| <code>TweakerColor</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`'ffffff'`, 앞에 `#` 없는 16진수. `'#368ec4'` 를 넣으면 `'368ec4'` 로 저장), `valueType` (`'color'`), `displayStyle` (`'colorpicker'`, 그 밖에 `std`, `colorBar`, `canvas`), `showAlphaFlag` |
| <code>TweakerDate</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (Date), `displayStyle` (`'date'`), `timePickerFlag`, `timePickerPrecision` (`'min'`) |
| <code>TweakerEnum</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `displayStyle` (`'combo'`), `valueType` (`'enumString'`), `possibleValues` |
| <code>TweakerFunction</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `label`, `icon`, `displayStyle` (`'button'`, 그 밖에 `menuIconWithCount` 등), `count` (999 를 넘으면 `999+`), `countLimit` <Badge type="warning" text="2026" /> (`-1` 이면 제한 없음), `emphasize` (`'secondary'`), `mainElementDisabledFlag`, `defaultModule`, `defaultFunction`. value 는 함수, `{ callback }`, `{ module, func, argument }` (AMD 모듈의 함수를 호출) |
| <code>TweakerNumber</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`0`), `displayStyle` (`'spinBox'`), `valueType` (`'number'`, `'integer'` 면 반올림해 저장), `stepValue` (`0.1`), `decimals` (`5`, 화면 자릿수), `units`, `colorFrom`, `colorTo`, `highExponentProperty`, `lowExponentProperty` |
| <code>TweakerString</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`''`), `displayStyle` (`'lineEditor'`), `pattern`, `requiredFlag`, `autoCorrectFlag`, `minLengthBeforeSearch`, `typeDelayBeforeSearch`, `keepSearchResultsFlag` |
| <code>TweakerURLObject</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`{ label, url }`), `displayStyle` (`'clickableLabel'`, 그 밖에 `searchableLink`), `hyperlinkTarget` (`'_blank'`) |
| <code>typeDelayBeforeSearch</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 검색형 콤보 설정. 검색 시작 최소 글자 수(기본 0) / 입력 후 검색 대기 시간(ms, 기본 500) / 검색 결과 유지 여부(기본 true) |
| <code>typeDelayBeforeSearch</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>typePath</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 타입 이름, enum 이름, 또는 [typePath 문법](/tweakers/custom-type#typepath-문법) |
| <code>typeRepresentation</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.typeRep</code> |
| <code>typeRepresentationFactory</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 편집기를 만들 Factory |
| <code>typeRepresentationFactory</code> | [TypeRepresentationFactory API › 이미 있는 인스턴스](/tweakers/api/type-representation-factory#이미-있는-인스턴스) | GeneratedToolbar 가 쓰는 인스턴스 |

## U

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>uniqueValue</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 문자열 확장 편집기(SelectionChips) 컨트롤에 그대로 전달되는 옵션 (중복 값 허용, 칩 입력 검증 함수, 선택 방식) |
| <code>units</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 숫자 뒤에 표시할 단위 (예: 'kg', '%') |
| <code>units</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>updateModel</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 항목 전체를 새 JSON 으로 교체. 사용자가 바꾼 입력값과 상태는 새 JSON 값으로 초기화됨. 변환 시 원본 객체가 변경되므로 같은 JSON 객체는 재사용할 수 없음 |
| <code>updateNodeModel</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 항목 하나의 상태, 값 변경. 그 항목만 바로 바뀌고 전체를 다시 그리지 않음. 최상위에 없으면 하위 메뉴에서 찾음. 2025 반환값은 최상위에서 찾았을 때만 <code>true</code> |
| <code>useWrappedView</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 텍스트를 줄바꿈해 표시하는 wrappedView 모양 사용 여부 |

## V

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>validState</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 현재 값의 유효 여부 (읽기 전용. pattern·requiredFlag 검사 결과) |
| <code>validStateChange</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | - |
| <code>value</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.data</code> (<code>getAttributeValue('data')</code>) |
| <code>value</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 현재 값 |
| <code>value</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code>, <code>TweakerNumber</code>, <code>TweakerBoolean</code>, <code>TweakerColor</code>, <code>TweakerURLObject</code>, <code>TweakerDate</code> 의 속성 |
| <code>valueType</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 값 형식 (예: 'integer', 'enumCustom') |
| <code>valueType</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code>, <code>TweakerColor</code>, <code>TweakerEnum</code> 의 속성 |
| <code>valueType</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 생성할 편집기에 직접 전달할 공통 속성 |
| <code>viewBuilt</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | - |
| <code>viewOptions</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 편집기 화면(view) 옵션. 편집기별로 허용 키가 다름 ([viewOptions](/tweakers/api/semantics#viewoptions) 참고) |
| <code>visibleFlag</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 공통 컨트롤 속성. <code>disabled</code> 는 모든 항목에 적용 |
| <code>visibleFlag</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 표시 여부 |
