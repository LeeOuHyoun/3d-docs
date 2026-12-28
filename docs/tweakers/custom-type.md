# 사용자 타입 등록 <Badge type="tip" text="로컬 실행 확인" />

자주 쓰는 콤보 목록이나 아이콘 토글을 이름 하나로 등록해 두면 그리드 컬럼, 툴바, 폼에서 `typeRepresentation: '이름'` 만으로 쓸 수 있습니다.

샘플: [02_customType.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/TweakersSample/02_customType.html)

## 등록은 전역에 한 번

<<< @/../TweakersSample/02_customType.html#register{js}

- `new TypeRepresentationFactory()` 는 몇 개를 만들어도 **같은 전역 저장소** 를 씁니다. 어느 인스턴스로 등록하든 다른 인스턴스, `grid.getTypeRepresentationFactory()`, 툴바, 편집기에서 모두 보입니다.
- 그래서 등록할 때만 인스턴스를 하나 만들어도 되고(`new TypeRepresentationFactory().registerTypeRepresentations(...)`), 그리드의 것을 가져다 써도 됩니다(`grid.getTypeRepresentationFactory()`).
- 등록은 그 이름을 쓰는 그리드나 툴바를 **만들기 전에** 합니다. 늦게 등록하면 어떻게 되는지는 아래 "그리드를 만든 뒤에 등록한 경우" 에 있습니다.

::: warning 같은 이름으로 다시 등록하면 무시됩니다
같은 이름으로 두 번 등록하면 처음 등록한 것이 그대로 남고 오류도 나지 않습니다(`registerEnum`, `registerTypeRepresentations` 모두). 그래서 샘플은 `getRegisteredEnum` / `getRegisteredTypeRepresentation` 으로 등록되어 있는지 먼저 확인합니다. 목록을 바꾸려면 다시 등록하지 말고, 등록된 객체를 가져와 직접 수정합니다.

```js
const typeRep = factory.getRegisteredTypeRepresentation('partStatusCombo');
if (typeRep) {
  typeRep.semantics.possibleValues = newValues;
} else {
  factory.registerTypeRepresentations({ partStatusCombo: { ... } });
}
```
:::

## enum 등록 (registerEnum)

이름과 값 목록만 등록합니다. 값의 형태를 보고 콤보 종류가 자동으로 정해집니다.

| 값 형태 | 자동 타입 | 저장되는 값 |
| --- | --- | --- |
| `['작업중', '승인']` | `enumString` | 문자열 그대로 (라벨 = 값) |
| `[1, 2, 3]` | `enumInteger` | 숫자 |
| `{ '왼쪽 고정': 'left', '오른쪽 고정': 'right' }` | `enumCustom` | 키 = 화면 라벨, 값 = 저장 값 |
| `function () { return [...]; }` | `enumDyn` | 목록에서 고른 값. 목록은 편집기를 만들 때와 목록을 열 때마다 함수를 호출해 새로 가져옴 |

네 형태 모두 콤보(TweakerEnum)가 만들어지고, "자동 타입" 은 그 편집기의 `valueType` 값입니다. 샘플의 `pinSide` 는 `enumCustom` 이라 셀과 폼에는 `왼쪽 고정` 이 보이고 값은 `left` 로 저장됩니다.

```js
{ text: '고정', dataIndex: 'pin', typeRepresentation: 'pinSide', editableFlag: true }
```

- `registerEnum` 은 한 번에 하나씩 등록합니다. 여러 개를 등록하는 메서드(`registerEnums`)는 없습니다.
- 아이콘이나 설명이 붙은 목록(`[{ value, label, icon }]`)은 enum 이 아니라 아래 사용자 타입으로 등록합니다. enum 으로 등록하면 라벨 대신 `0`, `1` 같은 순번이 나옵니다.

## 사용자 타입 등록 (registerTypeRepresentations)

`{ 이름: 정의 }` 객체를 전달합니다. 정의는 **어떤 템플릿(편집기 + 모양)을 쓸지** 와 **기본 semantics** 입니다. 맨 위 예제가 `partStatusCombo` (아이콘 콤보) 와 `removeToggle` (아이콘 토글) 을 등록하는 코드입니다.

| 키 | 설명 |
| --- | --- |
| `stdTemplate` | 기본으로 쓸 템플릿 id. typeRepresentation 이름이 아니라 `typeTemplates.json` 의 id 입니다 |
| `inlinedTemplate` | 그리드 셀이나 툴바처럼 한 줄로 보여 주는 곳에서 쓸 템플릿 id. 없으면 `stdTemplate` |
| `semantics` | 편집기에 전달할 기본값. 컬럼 `semantics` 처럼 쓰는 곳에서 같은 키를 넣으면 그 값이 우선 |

- `removeToggle` 의 `possibleValues` 에는 값을 문자열 `'true'` / `'false'` 로 적었지만, 데이터의 `true` / `false` (boolean) 에 맞는 아이콘이 나오고 클릭하면 boolean 으로 저장됩니다.
- 다른 타입의 정의를 상속하는 키(`parentType` 등)는 없습니다.

::: danger stdTemplate 에 읽기 전용 템플릿을 따로 지정하지 마세요
`stdTemplate` 에 `{ default: '템플릿A', readOnly: '템플릿B' }` 객체를 넣으면 읽기 전용일 때 B 를 쓰게 되어 있지만 제대로 동작하지 않습니다.

- `enumCombo` 같은 콤보 템플릿이 들어 있으면 그 편집기를 만들 때 `TypeError` (`reading 'path'`) 가 납니다.
- 2026 에서는 이 형태로 등록한 타입끼리 편집기가 섞입니다. 먼저 만들어진 편집기가 다른 타입에도 쓰입니다.

내장 타입에도 이 형태를 쓰는 것이 없습니다. `stdTemplate` 은 항상 문자열로 적습니다.
:::

### 자주 쓰는 템플릿 id

| 템플릿 id | 편집기 | 모양 |
| --- | --- | --- |
| `enumCombo` | TweakerEnum | 콤보 |
| `enumSearchableCombo` | TweakerEnum | 검색 콤보 |
| `toggleIcon` | TweakerBoolean | 아이콘 토글 |
| `functionMenuIcon` | TweakerFunction | 아이콘 메뉴 버튼 |

전체 목록은 원본 `Tweakers/assets/typeTemplates.json` 에 있습니다. 내장 typeRepresentation 이 어떤 템플릿을 쓰는지는 [typeRepresentation](/datagridview/api/type-representation) 표의 "편집기", "displayStyle" 열과 같습니다.

### 편집기 모듈을 직접 지정 (registerTypeTemplates)

내장 템플릿에 없는 편집기(직접 만든 TweakerBase 상속 클래스 등)는 템플릿을 먼저 등록합니다. 이미 있는 템플릿 id 는 바꿀 수 없습니다.

```js
factory.registerTypeTemplates({
  myExpandInput: { path: 'DS/MyModule/MyExpandTweaker', options: { displayStyle: 'TextBox' } }
});
factory.registerTypeRepresentations({ expandInput: { stdTemplate: 'myExpandInput' } });
```

- 편집 모드의 화면은 `options.displayStyle` 값을 편집기의 `VIEW_MODULES` 키로 찾아 만듭니다. 편집기에 기본 `displayStyle` 이 없는데 이 값도 빠뜨리면, 편집 모드에서 오류 없이 아무것도 그려지지 않습니다.
- `path` 가 `DS/X/Y` 면 모듈을 묶어 둔 파일 `DS/X/X` 를 먼저 불러옵니다. 그 파일이 없으면 404 기록만 남고 편집기는 그대로 만들어집니다.
- 편집기를 만드는 방법은 [편집기 직접 만들기](/tweakers/custom-tweaker) 에 있습니다.

## 등록한 타입 쓰기

| 쓰는 곳 | 방법 |
| --- | --- |
| DataGridView 컬럼 | `typeRepresentation: 'partStatusCombo'` |
| 셀마다 다르게 | 컬럼 함수 `getCellTypeRepresentation` 이 이름을 반환 |
| 만든 뒤 변경 | `grid.layout.setColumnTypeRepresentation(dataIndex, 'partStatusCombo')` |
| 툴바 항목 | `dataElements: { typeRepresentation: 'partStatusCombo' }` |
| 편집기 단독 | `factory.generateView(value, { typePath: 'partStatusCombo' })` |

그리드 컬럼과 폼에 같은 이름을 쓰면 아이콘과 라벨도, 저장되는 값도 같습니다. 샘플에서 상태를 `릴리스됨` 으로 고르면 셀에서든 폼에서든 `RELEASED` 가 저장됩니다.

<<< @/../TweakersSample/02_customType.html#grid{js}

<<< @/../TweakersSample/02_customType.html#form{js}

### 그리드를 만든 뒤에 등록한 경우

등록되지 않은 이름을 쓴 셀은 **빈 셀** 로 그려지고 오류도 나지 않습니다. 나중에 등록해도 자동으로 다시 그려지지는 않고, 그 행이 다시 그려질 때(값 갱신 등) 등록한 모양이 나옵니다. 그 뒤로는 편집도 정상입니다.

<<< @/../TweakersSample/02_customType.html#late-register{js}

### 툴바 JSON 의 enums, typeRepresentations

툴바 JSON 최상위에 `enums`, `typeRepresentations` 를 넣을 수 있지만, 이를 등록해 주는 것은 `grid.setToolbar` 뿐입니다. `GeneratedToolbar` 를 직접 만들 때는 무시되므로 먼저 Factory 로 등록합니다. ([GeneratedToolbar](/tweakers/generated-toolbar#사용자-타입-쓰기))

## typePath 문법

`generateView` 의 `typePath` 와 컬럼 `typeRepresentation` 은 이름 외의 형식도 받습니다.

| 형태 | 의미 |
| --- | --- |
| `'partStatus'` | 타입 이름. 같은 이름의 enum 이 있으면 그 목록이 `possibleValues` 로 들어감 |
| `'myObject.child'` | 객체 타입의 하위 항목 (`children`) |
| `'name#partStatus'` | `name` 이 등록되어 있지 않으면 `#` 뒤 이름의 enum 을 사용 |
| <code>'array&lt;integer&gt;'</code> | 배열 타입. 값 타입이 integer |

예를 들어 `'name#pinSide'` 는 `name` 이라는 타입이나 enum 이 없으면 enum `pinSide` 의 콤보를 만듭니다. `#` 뒤에는 `registerEnum` 으로 등록한 이름을 씁니다. `registerTypeRepresentations` 로 등록한 타입 이름은 앞 이름에 `.` 이 있을 때(`'a.b#partStatusCombo'`)만 찾습니다.

## 2026 버전 차이

- 내장 `url` 타입이 `stdTemplate: 'urlBlock'`, `inlinedTemplate: 'url'` 로 바뀌었습니다.
- 템플릿 id `magnitude`, `inlineMagnitude` 가 없어지고 `customMagnitude`, `inlineCustomMagnitude` 가 생겼습니다. 사용자 타입의 `stdTemplate` 에 `magnitude` 를 썼다면 2026 에서는 편집기가 만들어지지 않습니다.
- `getTypeRepresentationFactory` 메서드의 위치가 DataGridView 에서 상위 클래스인 CollectionView 로 옮겨졌습니다. `grid.getTypeRepresentationFactory()` 로 쓰는 방법과, 등록한 것을 전역에서 함께 쓰는 것은 같습니다.
