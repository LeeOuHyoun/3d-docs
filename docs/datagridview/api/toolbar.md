---
title: 툴바 (setToolbar)
---

# 툴바 (setToolbar) <Badge type="info" text="원본 분석" />

DataGridView 에는 툴바용 생성자 옵션이 없고 `grid.setToolbar(JSON)` 으로만 만듭니다. 반환받은 툴바의 화면 요소(`getContent()`)를 원하는 위치에 붙입니다.

```js
const toolbar = grid.setToolbar({
  entries: [
    {
      id: 'addRow',
      position: 'far',
      dataElements: {
        typeRepresentation: 'functionIcon',
        label: '추가',
        icon: { iconName: 'plus', fontIconFamily: 1 },
        action: { module: 'DS/MyModule/ToolbarActions', func: 'addRow' }
      }
    }
  ]
});
document.getElementById('toolbar').appendChild(toolbar.getContent());
```

::: tip
버튼 동작 모듈을 만드는 방법은 [툴바](/datagridview/toolbar) 가이드를 보세요. 그리드 없이 툴바만 만들거나 만든 뒤 항목을 바꾸는 방법은 [GeneratedToolbar](/tweakers/generated-toolbar) 에 있습니다.
:::

| 키 | 위치 | 기본값 | 값 | 설명 |
| --- | --- | --- | --- | --- |
| <code>entries</code> | 최상위 | - | 항목 배열 | 툴바 항목 목록 |
| <code>enums / typeRepresentations</code> | 최상위 | - | { 이름: 정의 } | 툴바에서 쓸 사용자 enum / 타입 등록 |
| <code>id</code> | 항목 | - | 문자열 | 항목 고유 id |
| <code>position</code> | 항목 | <code>'near'</code> | <code>'near' &#124; 'center' &#124; 'far'</code> | 왼쪽 / 가운데 / 오른쪽 |
| <code>category / priority / overflowPriority</code> | 항목 | <code>'other' / 0 / -</code> | 문자열 / 숫자 / 문자열 | `category` 가 같은 항목끼리 모으고 묶음 사이에 구분선을 넣음. 공간이 부족하면 `priority` 가 작은 항목부터 드롭다운으로 옮김. `overflowPriority` 는 OOTB 앱에서 쓰지만 툴바가 읽지 않아 효과가 없음 |
| <code>onNodeUpdate</code> | 항목 | - | <code>{ module, func, argument } &#124; function</code> | 값이 확정되면 호출 (입력란에서 Enter 나 포커스 이동, 콤보 선택). `updateNodeModel` 로 항목을 바꿀 때도 매번 호출. 함수로 넣으면 인자는 (항목의 `TreeNodeModel`, 바뀐 속성) |
| <code>onNodeLiveUpdate</code> | 항목 | - | <code>function</code> | 입력할 때마다 호출. 인자는 (항목의 `TreeNodeModel`, 입력 중인 값). `{ module, func }` 로 넣으면 2025 는 호출되지 않고(`ReferenceError`), 2026 은 호출되지만 입력 중인 값을 받지 못함 |
| <code>children</code> | 항목 | - | 항목 배열 | 하위 메뉴 (메뉴형 버튼). `children` 의 `label` 은 `title` 로 바뀜. `dataElements.value: { menu: [{ type: 'PushItem', title, icon, action: { callback } }] }` 도 같은 메뉴이고 OOTB 앱에서는 이 방법을 더 많이 씀 ([메뉴형 버튼](/tweakers/generated-toolbar#메뉴형-버튼)) |
| <code>dataElements.typeRepresentation</code> | 항목 | 필수 | <code>'functionIcon' &#124; 'functionMenuIcon' &#124; 'string' &#124; 'customEnumMember' &#124; 'boolean' &#124; 'layout' ...</code> | 항목 종류 |
| <code>dataElements.label / tooltip / displayLabel</code> | 항목 | - | 문자열 / 문자열 / boolean | 라벨 텍스트 / 툴팁 / 라벨 표시 여부 |
| <code>dataElements.icon</code> | 항목 | - | <code>{ iconName: 'plus', fontIconFamily: 1 }</code> | 아이콘 (1 = 3DS 폰트) |
| <code>dataElements.value / possibleValues / placeholder</code> (입력란, 콤보) | 항목 | - | 값 / 배열 / 문자열 | 초기값, 콤보 목록, 플레이스홀더(입력란 안내 문구) |
| <code>dataElements.action</code> | 항목 | - | <code>{ module: 'DS/...', func: '...', argument }</code> | 버튼 클릭 시 호출. 인자 e.context.executionContext = 그리드. <code>argument</code> 는 객체 (문자열이면 오류가 나고 호출되지 않음). 함수를 넣으면 동작하지 않으므로 함수는 <code>dataElements.value</code> 에 넣음 |
| <code>dataElements.value</code> (버튼일 때) | 항목 | - | <code>function (e)</code> | 버튼 타입에서는 초기값이 아니라 클릭 시 호출하는 함수. 인자 e.context 는 action 과 같음 |
| <code>dataElements.visibleFlag / disabled / readOnly</code> | 항목 | <code>true / false / false</code> | <code>boolean</code> | 표시 / 비활성화 / 읽기 전용 |
