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
| <code>addEventListener</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 등록 / 해제 |
| <code>addTweakersIDs</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 항목의 편집기 요소에 <code>tweaker_id</code> 속성(값은 엔트리 id)을 넣을지 여부. 자동화 테스트에서 요소를 찾을 때 씀 |
| <code>alignment</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 가로 정렬. <code>'near'</code>(왼쪽) &#124; <code>'center'</code>(가운데) &#124; <code>'far'</code>(오른쪽). 편집 중인 문자열·숫자·날짜 입력란에는 적용되지 않음 |
| <code>allowFreeInputFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 목록에 없는 값도 입력할 수 있는지 여부. <code>customEnumMember</code> 콤보에 주면 입력은 되지 않고, 목록에 없는 값을 넣었을 때 값은 그대로 남지만 화면에는 첫 항목이 보임 |
| <code>allowMultipleValuesFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 값을 여러 개 넣을 수 있는지 여부 (값은 배열). <code>string</code> 에 possibleValues 를 함께 주면 목록에서 골라 칩(태그)으로 쌓는 자동 완성이 되고, 없으면 <code>...</code> 버튼으로 여는 팝업에서 하나씩 추가함. <code>customEnumMember</code> 콤보에 주면 표시만 되고 편집하면 값이 문자열 하나로 바뀜 ([편집기 종류별 사용법](/tweakers/editors)) |
| <code>allowResetToUndefinedByUIFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 사용자가 화면에서 값을 비워 <code>undefined</code> 로 만들 수 있는지 여부. 숫자, 날짜, 자동 완성은 입력란을 비우고, 문자열은 지우기(×) 버튼을 누르고, 콤보는 목록을 닫은 채 위쪽 화살표로 첫 항목 앞까지 이동함. false 면 입력란을 비워도 이전 값으로 돌아감 (문자열은 <code>''</code>) |
| <code>allowUnsafeHTMLContent</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 읽기 표시에서 문자열을 HTML 로 그릴지 여부. 사용자가 입력한 값에는 스크립트가 들어 있을 수 있으므로 HTML 에 넣기 전에 이스케이프함 |
| <code>augmentedDisplay</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | <code>...</code> 버튼으로 여는 편집 화면의 설정. <code>augmentedDisplay</code> 가 <code>'popup'</code> 이면 팝업, <code>'dialog'</code> 면 확인 / 취소 버튼이 있는 다이얼로그가 열림. 다이얼로그의 제목과 크기는 <code>dialogOptions</code>(<code>{ title, icon, width, height, modalFlag, identifier }</code>)로 정함. <code>editorTitle</code> 은 넣어도 제목이 바뀌지 않음 |
| <code>autoCorrectFlag</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | true 면 <code>pattern</code> 에 맞지 않는 입력을 즉시 이전 값으로 되돌림. 입력하는 도중의 값도 검사하므로 <code>PRT-[0-9]+</code> 처럼 끝까지 입력해야 맞는 패턴에는 쓸 수 없음 (첫 글자부터 입력되지 않음) |
| <code>autoCorrectFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |

## B

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>backgroundColor</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 배경 스타일 이름. <code>wux-tweakers-backgroundColor-{값}</code> 클래스만 붙고 기본 CSS 에는 이 클래스가 없으므로 배경색을 CSS 로 직접 정의함. <code>'#ff0000'</code> 같은 색상 값을 넣는 키가 아님 |

## C

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>cancelEdit</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>{}</code> |
| <code>change</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>{}</code> |
| <code>children</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.data.menu</code> (하위는 <code>submenu</code>). 각 항목의 <code>dataElements</code> 는 풀어서 넣고 <code>label</code> 은 <code>title</code>, <code>typeRepresentation</code> 은 <code>type</code> 으로 바꿈. <code>value</code> 를 함께 넣으면 <code>children</code> 은 쓰이지 않음 |
| <code>colorFrom</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 슬라이더 막대의 시작 색 / 끝 색 |
| <code>colorFrom</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>colorTo</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 슬라이더 막대의 시작 색 / 끝 색 |
| <code>colorTo</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>computeContentSize</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 내용이 잘리지 않는 데 필요한 너비(px)를 계산해 반환. 그리드가 컬럼 너비를 내용에 맞출 때 사용 |
| <code>context</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | <code>'stdTemplate'</code>(기본) &#124; <code>'inlinedTemplate'</code>(그리드 셀처럼 한 줄에 맞춘 모양) |
| <code>contextualMenu</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 툴바를 우클릭하면 라벨 표시를 켜고 끄는 메뉴가 나오게 함 |
| <code>count</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>countLimit</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>createTreeDocument</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | <code>{ entries }</code> 객체나 JSON 문자열을 <code>items</code> 에 넣을 TreeDocument 로 변환해 반환함. 툴바를 만들기 전에 필요하므로 <code>GeneratedToolbar.prototype.createTreeDocument(...)</code> 로 호출함. <code>entries</code> 가 없으면 null. <code>enums</code>, <code>typeRepresentations</code> 는 등록하지 않음 |
| <code>customFormatter</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 숫자를 받아 화면에 보일 문자열을 반환하는 함수. 읽기 표시와 편집 중인 입력란에 모두 적용됨. 함수를 넣으면 <code>decimals</code> 는 적용되지 않고, <code>units</code> 는 2025 의 읽기 표시에만 붙음 |
| <code>customValidator</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 칩 입력은 <code>allowMultipleValuesFlag: true</code> 이고 possibleValues 가 없는 문자열의 <code>...</code> 버튼으로 여는 입력란. <code>uniqueValue: true</code> 면 같은 값을 두 번 추가할 수 없음. <code>customValidator</code> 는 입력한 문자열을 받아 저장할 값을 반환하는 함수이고, undefined 를 반환하면 추가되지 않음. <code>selection</code> 은 칩을 선택하는 방식 |
| <code>customValidator</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 입력한 문자열을 받아 저장할 숫자를 반환하는 함수 (예: <code>'12개'</code> 를 받아 12 를 반환). <code>validState</code> 에는 영향을 주지 않음 |

## D

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>decimals</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 화면에 보이는 소수 자릿수. 값은 반올림하지 않음 (0 이어도 2.7 을 넣으면 값은 2.7). 정수로 저장하려면 <code>integer</code> 타입을 쓰거나, 직접 만들 때 <code>valueType: 'integer'</code> 를 넣음 |
| <code>decimals</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>defaultFunction</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>defaultModule</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>descriptionHeight</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 카드에 보일 설명의 줄 수 (넘치면 …) / 카드의 방향. <code>'portrait'</code>(그림이 위) &#124; <code>'landscape'</code>(그림이 왼쪽) |
| <code>destroy</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 툴바를 요소에 넣음 / 툴바의 DOM 요소를 반환함 / 툴바를 없앰 |
| <code>destroy</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 화면에서 제거하고 이벤트와 리소스를 정리 |
| <code>destroy</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 다 쓴 편집기를 모아 둔 재사용 목록(pool)을 정리함. 화면에 붙어 있는 편집기는 정리하지 않으므로 각각 <code>tweaker.destroy()</code> 를 호출함 |
| <code>dialogOptions</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | <code>...</code> 버튼으로 여는 편집 화면의 설정. <code>augmentedDisplay</code> 가 <code>'popup'</code> 이면 팝업, <code>'dialog'</code> 면 확인 / 취소 버튼이 있는 다이얼로그가 열림. 다이얼로그의 제목과 크기는 <code>dialogOptions</code>(<code>{ title, icon, width, height, modalFlag, identifier }</code>)로 정함. <code>editorTitle</code> 은 넣어도 제목이 바뀌지 않음 |
| <code>dimensionsChanged</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | <code>overflowManagement: 'dropdown'</code> 이면 툴바의 크기가 바뀔 때마다. 기본값 <code>'scroll'</code> 이면 툴바를 그린 직후에만 발생하고, 크기가 바뀔 때는 발생하지 않음. 항목의 편집기에서 발생한 같은 이름의 이벤트도 받음 |
| <code>direction</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 항목을 늘어놓는 방향 (가로 / 세로) |
| <code>directory</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 따로 만든 저장소에 <code>parentDirectory</code> 를 넣으면 2026 부터 부모 저장소에 등록된 타입도 찾음. 2025 는 넣어도 찾지 못함. 전역 저장소만 쓰면 관계없음 |
| <code>directory</code> | [TypeRepresentationFactory API › 생성자 옵션](/tweakers/api/type-representation-factory#생성자-옵션) | 타입, enum, 템플릿을 등록해 두는 저장소. 넣지 않으면 모든 인스턴스가 같은 전역 저장소를 씀 |
| <code>disabled</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 비활성화 여부(모든 항목에 적용) / 표시 여부 / 터치하기 쉽게 크게 그릴지 여부 / 툴바 요소의 id |
| <code>disabled</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.readOnly / grid.disabled</code> 와 항목 옵션 최상위 양쪽 |
| <code>disabled</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 비활성화 여부 |
| <code>disableEvents</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 발생을 막음 / 다시 허용. 호출한 횟수를 세므로 같은 횟수로 짝을 맞춤. <code>validStateChange</code>, <code>viewBuilt</code> 는 막지 않음 |
| <code>displayLabel</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 모든 항목에 라벨도 표시할지 여부 |
| <code>displayLabelChange</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | <code>displayLabel</code> 이 바뀔 때 |
| <code>displayStyle</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 편집기 모양 (예: <code>'switch'</code>, <code>'slider'</code>). 쓸 수 있는 값은 [편집기별 displayStyle](/tweakers/standalone#편집기별-displaystyle) 에 있음 |
| <code>displayStyle</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code>, <code>TweakerNumber</code>, <code>TweakerBoolean</code>, <code>TweakerColor</code>, <code>TweakerFunction</code>, <code>TweakerURLObject</code>, <code>TweakerDate</code>, <code>TweakerEnum</code> 의 속성 |
| <code>domId</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 비활성화 여부(모든 항목에 적용) / 표시 여부 / 터치하기 쉽게 크게 그릴지 여부 / 툴바 요소의 id |

## E

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>editorTitle</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | <code>...</code> 버튼으로 여는 편집 화면의 설정. <code>augmentedDisplay</code> 가 <code>'popup'</code> 이면 팝업, <code>'dialog'</code> 면 확인 / 취소 버튼이 있는 다이얼로그가 열림. 다이얼로그의 제목과 크기는 <code>dialogOptions</code>(<code>{ title, icon, width, height, modalFlag, identifier }</code>)로 정함. <code>editorTitle</code> 은 넣어도 제목이 바뀌지 않음 |
| <code>emphasize</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 강조 색. 읽기 표시는 글자색이 바뀜: <code>'primary'</code>(파랑) &#124; <code>'success'</code>(초록) &#124; <code>'warning'</code>(주황) &#124; <code>'error'</code>(빨강) &#124; <code>'info'</code>(하늘색) &#124; <code>'highlight'</code>(노랑). 버튼은 <code>'primary'</code> 면 파란 버튼이 됨. 그 밖의 값은 <code>wux-tweakers-emphasize-{값}</code> 클래스만 붙으므로 스타일을 CSS 로 직접 정의함 |
| <code>emphasize</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>enableEvents</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 발생을 막음 / 다시 허용. 호출한 횟수를 세므로 같은 횟수로 짝을 맞춤. <code>validStateChange</code>, <code>viewBuilt</code> 는 막지 않음 |
| <code>enableSearchFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 콤보 안에 입력한 문자열로 목록을 거를 수 있는지 여부. <code>displayStyle: 'searchableCombo'</code> 와 같음. 타입 <code>customEnumMember</code> 는 <code>TweakerString</code> 콤보라서 적용되지 않음 (아래 <code>mainElementVisibleFlag</code>, <code>expanderIcon</code> 도 같음) |
| <code>escapeHTML</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | true 면 입력한 `<`, `>`, `&` 를 이스케이프해 <code>value</code> 에 저장함. 두 번 이스케이프되어 `<` 가 `&amp;lt;` 로 저장되고 화면에도 그대로 보임. false 여도 읽기 표시는 태그를 실행하지 않고 문자로 보여 주므로 보통 넣지 않음. <code>generateView()</code> 에서는 readOnly 처럼 최상위 옵션으로 넣음 |
| <code>escapeHTML</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 입력한 HTML 특수 문자를 이스케이프해 저장할지 여부 ([semantics](/tweakers/api/semantics#공통-tweakerbase)). semantics 에 true 를 넣으면 적용되지 않으므로 여기에 넣음 |
| <code>executionContext</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 콜백에서 <code>e.context.executionContext</code> 로 받을 객체 (예: 화면 객체) |
| <code>executionContext</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 버튼 편집기의 콜백에 <code>e.context</code> 로 전달할 객체 |
| <code>expanderIcon</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 목록을 여는 화살표 버튼의 아이콘. 3DS 폰트의 아이콘 이름 또는 <code>{ iconName, fontIconFamily }</code> |

## F

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>fireOnlyFromUIInteractionFlag</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | true 면 사용자가 조작할 때만 이벤트가 발생함. 코드로 값을 바꾸면 <code>change</code>, <code>validStateChange</code> 등이 발생하지 않음 |

## G

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>generateTweaker</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 2026 은 만든 편집기를 반환함 (편집기 모듈을 아직 불러오지 않았으면 Promise). 2025 는 반환값이 없어 <code>options.onViewCreated</code> 로 받아야 함. 보통은 두 버전에서 똑같이 동작하는 <code>generateView</code> 를 씀 |
| <code>generateView</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 편집기를 만듦 ([generateView](/tweakers/api/type-representation-factory#generateview)) |
| <code>getContent</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 툴바를 요소에 넣음 / 툴바의 DOM 요소를 반환함 / 툴바를 없앰 |
| <code>getContent</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 화면 요소(<code>div.wux-tweakers</code>) 반환. 이 요소의 <code>dsModel</code> 이 편집기 |
| <code>getDisplayedInformation</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 읽기 표시에 보일 라벨과 아이콘을 직접 정하는 함수. 인자 없이 호출되고(<code>this</code> 는 편집기) <code>{ label, icon }</code> 을 반환함. <code>TweakerString</code> 콤보는 편집할 때도 적용됨 |
| <code>getEventsAllowedState</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트가 발생할 수 있는 상태인지 반환 (<code>disableEvents()</code> 로 막은 동안 false) |
| <code>getNodeModelByID</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 최상위 항목의 노드(TreeNodeModel)를 반환함. 없는 id 이거나 하위 메뉴 항목이면 undefined |
| <code>getRegisteredEnum</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 등록한 enum 의 values. 없는 이름이면 undefined |
| <code>getRegisteredTypeRepresentation</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 등록한 타입의 정의. 없는 이름이면 undefined |
| <code>getRegisteredTypeTemplate</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 등록한 템플릿. 없는 id 면 undefined |
| <code>getStringFromValue</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 값을 화면에 보일 문자열로 바꿔 반환 (읽기 표시, 툴팁에 사용). 편집기를 직접 만들 때 재정의함 |
| <code>getTemplateIdentifierFromTypeRep</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 인스턴스 메서드에서 static 으로 바뀜. <code>factory.getTemplateIdentifierFromTypeRep(...)</code> 은 2026 에서 오류이므로 <code>TypeRepresentationFactory.getTemplateIdentifierFromTypeRep(...)</code> 으로 씀 |
| <code>getTweakerStaticHeight</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 편집기를 만들지 않고 높이 / 표시할 문자열을 계산함 (그리드가 행 높이를 정할 때와 내보낼 때 씀). <code>options.typeRep</code>(타입 정의)이 없으면 undefined |
| <code>getTweakerStaticStringFromValue</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 편집기를 만들지 않고 높이 / 표시할 문자열을 계산함 (그리드가 행 높이를 정할 때와 내보낼 때 씀). <code>options.typeRep</code>(타입 정의)이 없으면 undefined |
| <code>getTypeRepresentationFactory</code> | [TypeRepresentationFactory API › 이미 있는 인스턴스](/tweakers/api/type-representation-factory#이미-있는-인스턴스) | 모든 DataGridView 가 함께 쓰는 인스턴스 |
| <code>getTypeRepresentationFactory</code> | [TypeRepresentationFactory API › 이미 있는 인스턴스](/tweakers/api/type-representation-factory#이미-있는-인스턴스) | Tree 마다 따로 만든 인스턴스 |
| <code>giveFocusTo</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 그 항목으로 포커스를 옮김. 없는 id 면 오류(TypeError)가 남 |

## H

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>handleEditionCancel</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | Esc 로 편집을 취소할 때 편집 전 값으로 되돌릴지 여부. false 면 문자열은 입력하던 값이 그대로 남음 |
| <code>hide</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | 콤보의 <code>hide</code> 는 <code>{ cancelFlag }</code> (Esc 로 닫으면 true) |
| <code>hideTodayOrNowButton</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 달력 팝업 아래쪽의 '오늘' 버튼(시간도 고를 때는 '지금')을 숨길지 여부 |
| <code>highExponentProperty</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 큰 수 / 작은 수를 지수로 표시하기 시작하는 기준. 6 은 10 의 6제곱이라는 뜻으로, 기본값이면 1,000,000 이상인 수가 <code>1e+6</code>(2026 은 <code>1E6</code>)처럼 보임. 2025 그리드에서는 넣어도 셀의 입력란에 적용되지 않음 (아래 주의 참고) |
| <code>highExponentProperty</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>hyperlinkTarget</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerURLObject</code> 의 속성 |

## I

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>icon</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.semantics.icon</code> |
| <code>icon</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 함께 표시할 아이콘. <code>{ iconName: 'eye', fontIconFamily: 1 }</code>(1 = 3DS 폰트) 또는 아이콘 이름. 이름만 넣으면 버튼은 Font Awesome, 그 밖의 편집기는 3DS 폰트에서 찾음. 숫자, 날짜, 콤보, 체크박스에서는 읽기 표시에만 보임 |
| <code>icon</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>icon</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 편집기에 전달할 속성. semantics 에 있는 값보다 우선함 |
| <code>inject</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 툴바를 요소에 넣음 / 툴바의 DOM 요소를 반환함 / 툴바를 없앰 |
| <code>inject</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | <code>parent</code> 안의 맨 뒤에 붙이고 편집기 자신을 반환. <code>where</code> 로 <code>'top'</code>(안의 맨 앞), <code>'before'</code>, <code>'after'</code>(바로 앞, 바로 뒤)를 정할 수 있음 |
| <code>invalidTooltip</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | <code>validState</code> 가 false 일 때 경고 아이콘에 표시할 툴팁 <code>{ title, shortHelp }</code>. 넣지 않으면 입력란에는 필수 입력이나 형식 오류를 알리는 기본 문구가 보임. 문자열을 넣으면 툴팁이 보이지 않음 |
| <code>isReady</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 모든 항목의 편집기를 만들었는지 여부. 툴바를 만든 직후에는 false 이고, 한 번 true 가 되면 툴바를 다시 그리는 중에도 true |
| <code>items</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | <code>createTreeDocument(json)</code> 으로 만든 항목 목록 |

## K

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>keepSearchResultsFlag</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 이 글자 수보다 짧으면 목록을 열지 않음 / 입력이 멈추고 검색할 때까지 기다리는 시간(ms) / 앞 검색 결과를 다시 쓸지 여부 ([자동 완성 입력](/controls/autocomplete#생성-옵션)) |
| <code>keepSearchResultsFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |

## L

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>label</code> | [semantics › 불리언 (TweakerBoolean)](/tweakers/api/semantics#불리언-tweakerboolean) | 체크박스나 스위치 옆에 표시할 라벨 |
| <code>label</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerBoolean</code>, <code>TweakerFunction</code> 의 속성 |
| <code>labelPosition</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 아이콘 버튼에 라벨도 표시할지 여부 / 라벨의 위치. <code>'right'</code>(아이콘 오른쪽) &#124; <code>'bottom'</code>(아이콘 아래) |
| <code>liveChange</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>{ value }</code> |
| <code>loadTemplateAndExecute</code> | [TypeRepresentationFactory API › 2026 버전 차이](/tweakers/api/type-representation-factory#_2026-버전-차이) | 위 세 메서드가 함께 쓰는 내부 메서드. OOTB 화면에서 직접 호출하지 않음 |
| <code>lowExponentProperty</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 큰 수 / 작은 수를 지수로 표시하기 시작하는 기준. 6 은 10 의 6제곱이라는 뜻으로, 기본값이면 1,000,000 이상인 수가 <code>1e+6</code>(2026 은 <code>1E6</code>)처럼 보임. 2025 그리드에서는 넣어도 셀의 입력란에 적용되지 않음 (아래 주의 참고) |
| <code>lowExponentProperty</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |

## M

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>mainElementDisabledFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerFunction</code> 의 속성 |
| <code>mainElementVisibleFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 고른 값이 보이는 부분을 표시할지 여부. false 면 목록을 여는 화살표 버튼만 보임 |
| <code>maxLength</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 입력할 수 있는 최대 글자 수. -1 은 제한 없음. 칩 입력에서는 칩 하나의 글자 수. 코드로 넣은 긴 값은 잘리지 않음 |
| <code>maxValue</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 최소값 / 최대값. 범위를 벗어난 값은 경계값으로 바뀜 (화면에서 입력한 날짜는 이전 값으로 돌아감). 벗어난 값을 넣어도 <code>validState</code> 는 true 그대로임. 경계가 0 이면 코드로 넣는 값은 검사하지 않음 |
| <code>minLengthBeforeSearch</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 이 글자 수보다 짧으면 목록을 열지 않음 / 입력이 멈추고 검색할 때까지 기다리는 시간(ms) / 앞 검색 결과를 다시 쓸지 여부 ([자동 완성 입력](/controls/autocomplete#생성-옵션)) |
| <code>minLengthBeforeSearch</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>minValue</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 최소값 / 최대값. 범위를 벗어난 값은 경계값으로 바뀜 (화면에서 입력한 날짜는 이전 값으로 돌아감). 벗어난 값을 넣어도 <code>validState</code> 는 true 그대로임. 경계가 0 이면 코드로 넣는 값은 검사하지 않음 |
| <code>modelUpdated</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | 항목 하나가 바뀔 때마다. 엔트리의 <code>onNodeUpdate</code> 바로 다음. <code>updateNodeModel</code> 로 상태(<code>disabled</code> 등)만 바꿔도 발생 |
| <code>multipleValuesSeparator</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 화면에서 값 사이에 넣는 구분자. 앞뒤에 공백이 붙어 <code>','</code> 는 <code>A , B</code> 로 보임 |

## N

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>newLineMode</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 줄바꿈하는 키. <code>'shiftEnter'</code>(Shift+Enter 는 줄바꿈, Enter 는 확정) &#124; <code>'enter'</code>(Enter, Shift+Enter 모두 줄바꿈) |
| <code>numeric</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 숫자로 취급할지 여부. true 이고 <code>alignment</code> 를 넣지 않으면 읽기 표시를 오른쪽으로 정렬함 |

## O

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>onCancelEdit</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 편집 시작(취소할 때 되돌릴 값을 저장) / 확정(값이 바뀌었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값을 되돌리고 <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출함 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>onDrop</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 입력란에 끌어 놓을 때 호출되는 함수. 브라우저의 <code>DragEvent</code> 를 받음. true 를 반환하면 브라우저의 기본 동작(텍스트 넣기)이 이어지고, 그 밖에는 막힘 |
| <code>onFailure</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 만들지 못했을 때 호출되는 함수. <code>err</code> 는 <code>{ message, data, typePath, typeRep }</code>. Promise 로 받으면 같은 객체를 <code>catch</code> 에서 받음 |
| <code>onPostEdit</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 편집 시작(취소할 때 되돌릴 값을 저장) / 확정(값이 바뀌었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값을 되돌리고 <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출함 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>onPreEdit</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 편집 시작(취소할 때 되돌릴 값을 저장) / 확정(값이 바뀌었으면 <code>change</code>, <code>postEdit</code> 발생) / 취소(값을 되돌리고 <code>cancelEdit</code> 발생). 직접 만든 편집기의 화면 모듈에서 호출함 ([편집기 직접 만들기](/tweakers/custom-tweaker)) |
| <code>onReady</code> | [GeneratedToolbar API › 이벤트](/tweakers/api/generated-toolbar#이벤트) | 툴바 전체를 그릴 때마다. 처음 한 번, <code>pushUpdateView</code> 때마다, <code>updateModel</code> 때는 항목 수만큼 여러 번, <code>items.addRoot / removeRoot</code> 때 |
| <code>onReady</code> | [TypeRepresentationFactory API › 생성자 옵션](/tweakers/api/type-representation-factory#생성자-옵션) | 미리 불러오기가 끝나면 호출되는 함수. 이미 다 불러왔으면 생성자 안에서 바로 호출되어 <code>const factory</code> 변수에 아직 값이 없으므로, 함수 안에서는 <code>this</code>(이 인스턴스)를 씀. <code>factory.onReady = 함수</code> 로 나중에 넣어도 됨 |
| <code>onViewCreated</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 편집기를 만든 뒤 호출되는 함수 |
| <code>orientation</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 카드에 보일 설명의 줄 수 (넘치면 …) / 카드의 방향. <code>'portrait'</code>(그림이 위) &#124; <code>'landscape'</code>(그림이 왼쪽) |
| <code>overflowManagement</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 공간이 부족할 때의 처리. <code>'scroll'</code> 은 툴바를 스크롤해서 보고, <code>'dropdown'</code> 은 넘친 항목을 ⋮ 버튼 안에 모음 |

## P

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>pattern</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 값 전체와 맞춰 보는 정규식 문자열 (앞뒤에 <code>^</code>, <code>$</code> 가 자동으로 붙음). 맞지 않으면 <code>validState</code> 가 false 가 됨. 빈 값은 2026 부터 검사하지 않음 |
| <code>pattern</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>placeholder</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 값이 비어 있을 때 보이는 플레이스홀더(입력란 안내 문구). 날짜 입력란에는 적용되지 않고 날짜 형식이 보임 |
| <code>popupDisplayStyle</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 넘친 항목을 보여 줄 팝업의 모양. 기본 팝업은 너비를 맞춰 한 줄에 하나씩 보여 주고, 라벨은 2025 에서는 항상, 2026 에서는 <code>displayLabel: true</code> 일 때만 보임. <code>'Basic'</code> 은 툴바에 있던 모양 그대로 세로로 늘어놓음 |
| <code>possibleValues</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 선택 목록. <code>['A', 'B']</code> 또는 <code>[{ label, value, icon }]</code>. <code>icon</code> 에 이름만 넣으면 버튼 그룹은 Font Awesome, 콤보와 토글 아이콘은 3DS 폰트에서 찾음 |
| <code>possibleValues</code> | [semantics › 불리언 (TweakerBoolean)](/tweakers/api/semantics#불리언-tweakerboolean) | 값마다 보일 아이콘과 라벨. 예: <code>[{ value: true, icon: 'eye' }, { value: false, icon: 'eye-off' }]</code> |
| <code>possibleValues</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerEnum</code> 의 속성 |
| <code>postEdit</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>{}</code> |
| <code>preEdit</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>{}</code> |
| <code>preLoadTemplates</code> | [TypeRepresentationFactory API › 생성자 옵션](/tweakers/api/type-representation-factory#생성자-옵션) | 편집기 모듈을 미리 불러올지 여부. false 면 그 타입의 편집기를 처음 만들 때 불러옴. 저장소에 값이 하나만 있으므로 나중에 만든 인스턴스의 값으로 바뀜 |
| <code>prepareUpdateView</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | <code>pushUpdateView</code> 를 호출하면 툴바 전체를 지우고 다시 그림 (<code>onReady</code> 도 다시 발생). 두 호출 사이의 <code>updateNodeModel</code> 은 모아 두지 않고 바로 적용됨. 라벨처럼 다시 그려야 보이는 것을 바꿀 때 씀 |
| <code>pushUpdateView</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | <code>pushUpdateView</code> 를 호출하면 툴바 전체를 지우고 다시 그림 (<code>onReady</code> 도 다시 발생). 두 호출 사이의 <code>updateNodeModel</code> 은 모아 두지 않고 바로 적용됨. 라벨처럼 다시 그려야 보이는 것을 바꿀 때 씀 |

## R

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>readOnly</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.readOnly / grid.disabled</code> 와 항목 옵션 최상위 양쪽 |
| <code>readOnly</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 읽기 전용 여부. <code>generateView()</code> 에서는 semantics 에 true 를 넣어도 적용되지 않으므로 최상위 옵션으로 넣음. 그리드는 셀을 편집할 수 있는지에 따라 직접 정하므로 컬럼의 <code>semantics.readOnly</code> 도 적용되지 않음 |
| <code>readOnly</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 읽기 전용 여부. semantics 에 true 를 넣으면 적용되지 않으므로 여기에 넣음 |
| <code>referenceValue</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 기준값 / 바뀐 값을 표시할지 여부. <code>showReferenceValueFlag: true</code> 이고 값이 <code>referenceValue</code>(넣지 않으면 처음 값)와 다르면, 읽기 표시에 현재 값이 굵은 기울임꼴로, 그 옆에 기준값이 빨간 취소선으로 보임. 편집 중에는 표시하지 않음 |
| <code>registerEnum</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | enum 하나 등록. values 는 배열, 객체, 함수. 이미 있는 이름은 무시함 |
| <code>registerTypeRepresentations</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 타입 등록. <code>{ 이름: { stdTemplate, inlinedTemplate?, semantics? } }</code> 객체나 JSON 문자열을 받음. 이미 있는 이름은 무시하고 처음 등록한 것을 그대로 둠 |
| <code>registerTypeTemplates</code> | [TypeRepresentationFactory API › 메서드](/tweakers/api/type-representation-factory#메서드) | 템플릿(편집기 모듈과 기본 옵션) 등록. <code>{ 템플릿id: { path, options } }</code> 객체나 JSON 문자열을 받음. <code>path</code> 는 편집기의 AMD 모듈 이름. <code>path</code> 없는 항목, 이미 있는 id 는 무시함 |
| <code>remove</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 화면에서 분리만 함 (이벤트와 리소스는 정리하지 않음) |
| <code>removeEventListener</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 이벤트 등록 / 해제 |
| <code>requiredFlag</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 필수 입력 여부. true 이고 값이 비어 있으면 <code>validState</code> 가 false 가 됨 |
| <code>requiredFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>resetToReferenceValue</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 현재 값을 기준값(<code>referenceValue</code>)으로 저장 / 값을 기준값으로 되돌림 |
| <code>resizableFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 사용자가 입력란의 크기를 조절할 수 있는지 여부 |

## S

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>selection</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 칩 입력은 <code>allowMultipleValuesFlag: true</code> 이고 possibleValues 가 없는 문자열의 <code>...</code> 버튼으로 여는 입력란. <code>uniqueValue: true</code> 면 같은 값을 두 번 추가할 수 없음. <code>customValidator</code> 는 입력한 문자열을 받아 저장할 값을 반환하는 함수이고, undefined 를 반환하면 추가되지 않음. <code>selection</code> 은 칩을 선택하는 방식 |
| <code>semantics</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 편집기 옵션 ([semantics](/tweakers/api/semantics)). 타입 정의의 semantics 보다 우선함 |
| <code>setProperties</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 속성 여러 개를 한 번에 변경 |
| <code>setValueAsReference</code> | [Tweaker API › 메서드](/tweakers/api/tweaker#메서드) | 현재 값을 기준값(<code>referenceValue</code>)으로 저장 / 값을 기준값으로 되돌림 |
| <code>show</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | 콤보의 <code>hide</code> 는 <code>{ cancelFlag }</code> (Esc 로 닫으면 true) |
| <code>showAllAndResize</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 넘쳐서 숨긴 항목을 모두 되돌린 뒤 지금 크기에 맞춰 다시 배치함 |
| <code>showAlphaFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerColor</code> 의 속성 |
| <code>showLabelFlag</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 아이콘 버튼에 라벨도 표시할지 여부 / 라벨의 위치. <code>'right'</code>(아이콘 오른쪽) &#124; <code>'bottom'</code>(아이콘 아래) |
| <code>showReferenceValueFlag</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 기준값 / 바뀐 값을 표시할지 여부. <code>showReferenceValueFlag: true</code> 이고 값이 <code>referenceValue</code>(넣지 않으면 처음 값)와 다르면, 읽기 표시에 현재 값이 굵은 기울임꼴로, 그 옆에 기준값이 빨간 취소선으로 보임. 편집 중에는 표시하지 않음 |
| <code>showWeekNumbers</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 달력 팝업의 왼쪽에 주 번호(그 해의 몇 번째 주인지)를 표시할지 여부 |
| <code>stepValue</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 화살표 버튼이나 위/아래 키를 한 번 누를 때의 증감. PageUp / PageDown 은 그 10배 |
| <code>stepValue</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |

## T

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>timePickerFlag</code> | [semantics › 날짜 (TweakerDate)](/tweakers/api/semantics#날짜-tweakerdate) | 달력 팝업에서 시간도 고를 수 있는지 여부 |
| <code>timePickerFlag</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerDate</code> 의 속성 |
| <code>timePickerPrecision</code> | [semantics › 날짜 (TweakerDate)](/tweakers/api/semantics#날짜-tweakerdate) | 시간을 어디까지 고를지. <code>'min'</code>(분까지) &#124; <code>'sec'</code>(초까지). <code>time</code> 타입은 기본이 <code>'sec'</code> |
| <code>timePickerPrecision</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerDate</code> 의 속성 |
| <code>touchMode</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 비활성화 여부(모든 항목에 적용) / 표시 여부 / 터치하기 쉽게 크게 그릴지 여부 / 툴바 요소의 id |
| <code>touchMode</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 터치하기 쉽게 크게 그릴지 여부. 넣지 않으면 기기에 맞춰 정해짐 |
| <code>touchMode</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 편집기에 전달할 속성. semantics 에 있는 값보다 우선함 |
| <code>TweakerBoolean</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`false`), `displayStyle` (`'checkbox'`), `label` |
| <code>TweakerColor</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`'ffffff'`, 앞에 `#` 없는 16진수. `'#368ec4'` 를 넣으면 `'368ec4'` 로 저장), `valueType` (`'color'`), `displayStyle` (`'colorpicker'`, 그 밖에 `std`, `colorBar`, `canvas`), `showAlphaFlag` |
| <code>TweakerDate</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (Date), `displayStyle` (`'date'`), `timePickerFlag`, `timePickerPrecision` (`'min'`) |
| <code>TweakerEnum</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `displayStyle` (`'combo'`), `valueType` (`'enumString'`), `possibleValues` |
| <code>TweakerFunction</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (누르면 실행할 함수, 또는 AMD 모듈의 함수를 가리키는 `{ module, func, argument }`. 메뉴 버튼은 `{ menu: [...] }`. `{ callback }` 은 2026 부터), `label`, `icon`, `displayStyle` (`'button'`, 그 밖에 `buttonIcon`, `menu`, `menuIcon`, `menuIconWithCount`, `chevronMenuIcon`, `threeDotsMenu`), `emphasize` (`'secondary'`, `'primary'` 면 파란 버튼), `count` (`menuIconWithCount` 의 아이콘 옆 숫자. 999 를 넘으면 `999+`), `countLimit` <Badge type="warning" text="2026" /> (`999+` 처럼 줄여 보이는 기준을 999 대신 정함. `-1` 이면 줄이지 않음), `mainElementDisabledFlag` (`false`, `menu` 와 `menuIcon` 을 비활성화), `defaultModule`, `defaultFunction` (`value` 객체에 `module`, `func` 가 없을 때 쓸 이름) |
| <code>TweakerNumber</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`0`), `displayStyle` (`'spinBox'`), `valueType` (`'number'`, `'integer'` 면 반올림해 저장), `stepValue` (`0.1`), `decimals` (`5`, 화면에 보이는 소수 자릿수), `units`, `colorFrom`, `colorTo`, `highExponentProperty` (`6`), `lowExponentProperty` (`6`). 마지막 둘은 지수 표기로 바꾸는 기준 ([숫자](/tweakers/api/semantics#숫자-tweakernumber)) |
| <code>TweakerString</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`''`), `displayStyle` (`'lineEditor'`), `pattern`, `requiredFlag`, `autoCorrectFlag`, `minLengthBeforeSearch`, `typeDelayBeforeSearch`, `keepSearchResultsFlag` |
| <code>TweakerURLObject</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | `value` (`{ label, url }`), `displayStyle` (`'clickableLabel'`, 그 밖에 `clickableLabelBlock`, `searchableLink`, `user`, `card`, `inlinedCard`), `hyperlinkTarget` (`'_blank'`) |
| <code>typeDelayBeforeSearch</code> | [semantics › 문자열 (TweakerString)](/tweakers/api/semantics#문자열-tweakerstring) | 이 글자 수보다 짧으면 목록을 열지 않음 / 입력이 멈추고 검색할 때까지 기다리는 시간(ms) / 앞 검색 결과를 다시 쓸지 여부 ([자동 완성 입력](/controls/autocomplete#생성-옵션)) |
| <code>typeDelayBeforeSearch</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code> 의 속성 |
| <code>typePath</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 타입 이름, enum 이름, 또는 [typePath 문법](/tweakers/custom-type#typepath-문법). 생략하면 값의 종류(<code>string</code>, <code>number</code>, <code>boolean</code>, <code>date</code> 등)에 맞춰 정해짐 |
| <code>typeRepresentation</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.typeRep</code> |
| <code>typeRepresentationFactory</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 편집기를 만들 때 쓰는 Factory. 2025 에서는 undefined 를 넣으면 오류가 나므로, 전달할 Factory 가 없으면 키를 넣지 않음 |
| <code>typeRepresentationFactory</code> | [TypeRepresentationFactory API › 이미 있는 인스턴스](/tweakers/api/type-representation-factory#이미-있는-인스턴스) | GeneratedToolbar 가 쓰는 인스턴스. <code>grid.setToolbar</code> 로 만든 툴바는 그리드의 인스턴스를 쓰고, 직접 만든 툴바는 넣지 않으면 새로 만듦 |

## U

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>uniqueValue</code> | [semantics › viewOptions](/tweakers/api/semantics#viewoptions) | 칩 입력은 <code>allowMultipleValuesFlag: true</code> 이고 possibleValues 가 없는 문자열의 <code>...</code> 버튼으로 여는 입력란. <code>uniqueValue: true</code> 면 같은 값을 두 번 추가할 수 없음. <code>customValidator</code> 는 입력한 문자열을 받아 저장할 값을 반환하는 함수이고, undefined 를 반환하면 추가되지 않음. <code>selection</code> 은 칩을 선택하는 방식 |
| <code>units</code> | [semantics › 숫자 (TweakerNumber)](/tweakers/api/semantics#숫자-tweakernumber) | 숫자 뒤에 표시할 단위. <code>'kg'</code> 이면 <code>3 kg</code> 으로 보임 |
| <code>units</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code> 의 속성 |
| <code>updateModel</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 항목 전체를 새 JSON 으로 바꿈. 사용자가 입력한 값과 바뀐 상태는 새 JSON 의 값으로 돌아감. 변환하면서 전달한 객체를 수정하므로 호출할 때마다 새 객체를 만듦 |
| <code>updateNodeModel</code> | [GeneratedToolbar API › 메서드](/tweakers/api/generated-toolbar#메서드) | 항목 하나의 상태나 값을 바꿈. 툴바 전체를 다시 그리지 않고 그 항목만 바뀜. 최상위에 없으면 하위 메뉴에서 찾음. 찾았는지를 true / false 로 반환함 (2025 는 최상위에서 찾았을 때만 true, 나머지는 undefined) |
| <code>useWrappedView</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 읽기 표시에서 긴 텍스트를 여러 줄로 줄바꿈해 보여 줄지 여부 |

## V

| 이름 | 있는 곳 | 설명 |
| --- | --- | --- |
| <code>validState</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 현재 값이 유효한지 여부 (읽기 전용). 내장 편집기는 문자열의 <code>pattern</code>, <code>requiredFlag</code> 만 검사함 |
| <code>validStateChange</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | <code>{}</code> |
| <code>value</code> | [GeneratedToolbar API › 엔트리 변환 규칙](/tweakers/api/generated-toolbar#엔트리-변환-규칙) | <code>grid.data</code>. 2025 는 null 이면 옮기지 않아 undefined 로 읽힘 |
| <code>value</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 현재 값 |
| <code>value</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerString</code>, <code>TweakerNumber</code>, <code>TweakerBoolean</code>, <code>TweakerColor</code>, <code>TweakerFunction</code>, <code>TweakerURLObject</code>, <code>TweakerDate</code> 의 속성 |
| <code>valueType</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 값의 형식. <code>TweakerNumber</code> 를 직접 만들 때 <code>'integer'</code> 를 넣으면 값을 정수로 반올림함. 타입 이름이나 그리드 컬럼으로 만든 숫자 편집기에는 적용되지 않으므로 <code>integer</code> 타입을 씀. 배열은 항목의 타입 이름([TweakerArray](/tweakers/more-editors#tweakerarray)), 콤보는 목록의 형식([enum 등록](/tweakers/custom-type#enum-등록-registerenum))을 뜻함 |
| <code>valueType</code> | [Tweaker API › 편집기별 속성](/tweakers/api/tweaker#편집기별-속성) | <code>TweakerNumber</code>, <code>TweakerColor</code>, <code>TweakerEnum</code> 의 속성 |
| <code>valueType</code> | [TypeRepresentationFactory API › generateView](/tweakers/api/type-representation-factory#generateview) | 값의 형식. <code>float</code> 타입에 <code>'integer'</code> 를 넣으면 정수로 반올림함. semantics 에 넣으면 타입 이름으로 바뀌므로 여기에 넣음 |
| <code>viewBuilt</code> | [Tweaker API › 이벤트](/tweakers/api/tweaker#이벤트) | - |
| <code>viewOptions</code> | [semantics › 공통 (TweakerBase)](/tweakers/api/semantics#공통-tweakerbase) | 편집기 안의 컨트롤에 전달할 옵션. 쓸 수 있는 키는 편집기마다 다름 ([viewOptions](/tweakers/api/semantics#viewoptions)) |
| <code>visibleFlag</code> | [GeneratedToolbar API › 생성자 옵션](/tweakers/api/generated-toolbar#생성자-옵션) | 비활성화 여부(모든 항목에 적용) / 표시 여부 / 터치하기 쉽게 크게 그릴지 여부 / 툴바 요소의 id |
| <code>visibleFlag</code> | [Tweaker API › 속성](/tweakers/api/tweaker#속성) | 표시 여부 |
