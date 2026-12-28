# 편집기 직접 만들기 <Badge type="tip" text="로컬 실행 확인" />

내장 편집기(문자열, 숫자, 콤보 ...)로 입력받을 수 없는 값은 `TweakerBase` 를 상속해 편집기를 직접 만듭니다. 만든 편집기를 템플릿과 타입 이름으로 등록하면 폼(`generateView`)과 그리드 셀(컬럼 `typeRepresentation`)에서 내장 편집기처럼 쓸 수 있습니다. 이 방법으로 만든 OOTB 편집기는 맨 아래 "OOTB 앱의 예" 에 있습니다.

샘플: [04_customTweaker.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/TweakersSample/04_customTweaker.html)

## 구조

편집기 하나를 만들어 쓰려면 아래 네 가지가 필요합니다.

| 구성 요소 | 하는 일 | 샘플 |
| --- | --- | --- |
| 편집기 클래스 | 값(`value`)과 속성을 가짐. `TweakerBase.inherit({ ... })` | `StarRatingTweaker`, `MeasureTweaker` |
| 화면 모듈 (view module) | 화면을 그리고 사용자 입력을 값으로 바꿈. 편집 모드용, 읽기 모드용을 따로 둘 수 있음 | `StarEditView`, `MeasureEditView`, `MeasureReadView` |
| 템플릿 | 템플릿 id 에 모듈 경로와 기본 옵션(`displayStyle`)을 묶음. `registerTypeTemplates` | `sampleStarRating`, `sampleMeasure` |
| 타입 | 타입 이름에 템플릿 id 와 기본 semantics 를 묶음. `registerTypeRepresentations` | `starRating`, `measure` |

편집기 클래스는 `VIEW_MODULES` 표에서 지금 모드(`readOnly`)와 `displayStyle` 에 맞는 화면 모듈을 골라 만듭니다. `readOnly` 나 `displayStyle` 이 바뀌면 화면 모듈을 버리고 새로 만듭니다. OOTB 앱의 편집기도 대부분 이 방식입니다.

## 편집기 클래스

<<< @/../TweakersSample/04_customTweaker.html#star-tweaker{js}

- `publishedProperties` 에는 **새로 추가하거나 기본값을 바꿀 속성만** 적습니다. 적지 않은 부모의 속성(`value`, `readOnly`, `disabled`, `possibleValues` ...)도 그대로 쓸 수 있습니다.
- `value` 를 다시 적을 때는 `advancedSetter: true` 를 그대로 둡니다. 그래야 `tweaker.value = 값` 으로 넣은 값이 `minValue` / `maxValue` / `possibleValues` 보정(`_preEditValue`)을 거칩니다. EPSSchematicsUI 처럼 `advancedSetter: false` 로 두면 보정 없이 바로 `_applyValue` 가 호출됩니다.
- ES 클래스로 써도 됩니다 (EPSSchematicsUI: `class UIBigIntTweaker extends WUXTweakerBase { static get publishedProperties() { ... } }`). `inherit` 안의 함수에서 부모를 호출할 때는 `this._parent(...)`, ES 클래스에서는 `super.xxx(...)` 를 씁니다.

| 편집기 클래스에서 재정의하는 것 | 필요 | 설명 | OOTB 사용 예 |
| --- | --- | --- | --- |
| `name` | 권장 (`inherit`) | 클래스 이름 | `inherit` 로 만든 편집기 모두 |
| `publishedProperties` | 필수 | 추가 / 변경할 속성 | 모두 |
| `prototype.VIEW_MODULES` | 필수 | 모드별 화면 모듈 표 (아래) | 대부분 |
| `getStringFromValue(value)` | 선택 | 값을 문자열로 변환. 기본 읽기 모드 화면, 그리드 툴팁에 쓰임 | - |
| `_applyProperties(oldValues)` | 선택 | 직접 추가한 속성이 바뀔 때 처리. 부모를 꼭 호출 | EPSSchematicsUI, TweakersEx 등 |
| `_upgradeValue(value)` | 선택 | 들어온 값을 정규화 (`'1'` → `true` 등) | CfgVariantEffectivityEditor |
| `_isValueValid(value)` | 선택 | `false` 를 반환하면 `validState` 가 false 가 됨. 읽기 모드의 기본 화면에는 경고 아이콘이 붙지만, 편집 모드의 표시는 화면 모듈에서 직접 해야 함 | - |
| `_applyValue(old, new)` | 거의 안 씀 | 기본 동작(화면 모듈 `setValue` 호출, change / liveChange 발생)을 바꿀 때. 부모를 꼭 호출 | EPSSchematicsUI 의 JSON 편집기 등 |
| `prototype.baseViewModule` | 선택 | 화면 모듈들의 공통 부모 클래스. 편집기는 `isValueDisplayedAsString` 의 결과를 구할 때만 씀 | EPSSchematicsUI |

::: tip 직접 추가한 속성의 반영
`units` 처럼 직접 추가한 속성은 생성 시 전달한 값이 들어 있으므로 화면 모듈의 `buildView` 에서 읽으면 됩니다 (샘플). 만든 뒤에 바뀌는 것까지 반영하려면 `_applyProperties` 를 재정의해 `this.isDirty('units')` 일 때 처리합니다 (EPSSchematicsUI BigInt 의 `stepValue`).
:::

## 화면 모듈

<<< @/../TweakersSample/04_customTweaker.html#star-edit-view{js}

화면 모듈은 `TweakerBase.prototype.baseViewModule` 을 상속합니다. 생성자에서 부모를 호출하면 `buildView` → `handleEvents` 순으로 호출되고, 편집기가 `this._view` 를 편집기 요소(`div.wux-tweakers`) 안에 붙입니다. `this._tweaker` 가 편집기, `this._options` 가 `VIEW_MODULES` 항목의 `options` 입니다.

| 화면 모듈에서 재정의하는 것 | 필요 | 설명 |
| --- | --- | --- |
| `buildView()` | 필수 | `this._view` 에 화면 요소를 만듦. `inject` / `remove` / `destroy` 가 있는 UWA 요소나 WUX 컨트롤 |
| `setValue(newValue, oldValue)` | 필수 | `value` 가 바뀌었을 때 화면 갱신. 없으면 코드로 값을 넣어도 화면이 그대로임 |
| `handleEvents()` | 편집 모드 필수 | 사용자 입력을 받아 `this.setTweakerValue(값)` 호출 |
| `setDisabled(flag)` | 선택 | `disabled` 반영. 없으면 `this._view.disabled = flag` 만 함 (WUX 컨트롤, input 이 아니면 효과 없음) |
| `_getElementToFocus()` | 선택 | 편집기가 포커스를 받을 때(그리드 편집 시작) 포커스를 줄 요소 |
| `destroy()` | 선택 | 편집기 요소에 직접 붙인 클래스나 텍스트를 지울 때. 끝에 `BaseView.prototype.destroy.call(this)` |
| `computeTweakerContentLength()` | 선택 | 내용 너비(px). 기본은 편집 모드 `_view.offsetWidth`, 읽기 모드 텍스트 너비 |
| `setTouchMode`, `setIcon`, `setPossibleValues`, `setPlaceholder`, `setViewOptions` | 선택 | 해당 속성이 바뀔 때 편집기가 호출 |

`this._view` 를 만들지 않고 `this._tweaker.elements.container` 에 직접 텍스트를 쓰는 화면 모듈도 있습니다 (EPSSchematicsUI 의 읽기 모드). 이때는 `destroy` 에서 직접 비웁니다.

### VIEW_MODULES 키

`VIEW_MODULES` 는 `{ 키: { classObject: 화면모듈, options: { ... } } }` 형태의 객체입니다. 편집기는 아래 순서로 키를 찾아 처음 맞는 것을 씁니다. 자기 클래스에 없으면 부모 클래스(`TweakerBase` 까지)의 표도 찾습니다.

| 모드 | 찾는 키 (순서대로) |
| --- | --- |
| 편집 | `{displayStyle}[_hasPossibleValues][_allowMultipleValues]` → `{displayStyle}[_hasPossibleValues]` → `{displayStyle}` |
| 읽기 (`readOnly: true`) | `{displayStyle}[_hasPossibleValues][_allowMultipleValues]_readOnly` → `{displayStyle}[_hasPossibleValues]_readOnly` → `{displayStyle}_readOnly` → `readOnly` |

- 대괄호 안의 `_hasPossibleValues` 는 `possibleValues` 가 있을 때만, `_allowMultipleValues` 는 `allowMultipleValuesFlag` 가 true 일 때만 붙습니다 (예: `possibleValues` 없이 `allowMultipleValuesFlag` 만 true 면 `{displayStyle}_allowMultipleValues` 를 먼저 찾음).
- `TweakerBase` 에 `readOnly` 키(값을 텍스트로 보여 주는 기본 화면)가 있습니다. 그래서 **읽기 모드 화면 모듈을 만들지 않으면 `getStringFromValue` 의 문자열이 보입니다.** 샘플의 별점 편집기가 이 방식입니다 (그리드 셀, 폼 읽기 전용 모두 `★★★★☆`).
- OOTB 앱은 키 이름을 `edition` / `readOnly` (EPSSchematicsUI), `switch` / `checkbox` / `readOnly` (CfgVariantEffectivityEditor) 처럼 정합니다.

::: warning displayStyle 이 비어 있으면 편집 모드 화면이 없습니다
편집 모드는 `displayStyle` 값을 키로 찾습니다. 템플릿 `options` 에 `displayStyle` 을 넣지 않고 편집기 기본값도 없으면, 읽기 모드는 기본 텍스트로 보이지만 편집 모드(그리드 더블클릭, 폼)는 빈 `div.wux-tweakers` 만 남고 오류도 나지 않습니다. 템플릿의 `options: { displayStyle: 'edition' }` 이나 `publishedProperties` 의 `displayStyle: { defaultValue: 'edition' }` 으로 정합니다.
:::

### 화면 모듈 없이 만들기

OOTB 의 WAfrTweakers 는 `VIEW_MODULES` 없이 편집기 클래스의 `buildView` / `_applyValue` / `handleEvents` 를 직접 재정의하고 (`this._parent()` 를 먼저 호출) 화면 컨트롤을 `this.elements.internalView` 에 둡니다. 화면 모듈이 없으면 `TweakerBase._applyValue` 가 `internalView.value = value` 만 해 주고, 읽기 / 편집 모드 전환은 직접 처리해야 합니다. 그래서 툴바 명령 버튼처럼 읽기와 편집의 구분이 없을 때만 알맞은 방법입니다.

## 값과 이벤트

<<< @/../TweakersSample/04_customTweaker.html#measure-tweaker{js}

<<< @/../TweakersSample/04_customTweaker.html#measure-edit-view{js}

화면 모듈에서 호출하는 메서드와 그 결과입니다.

| 호출하는 것 | 하는 일 | 발생하는 이벤트 |
| --- | --- | --- |
| `this.setTweakerValue(v)` | 편집기 `value` 를 사용자가 바꾼 것으로 처리해 넣음. 같은 값이면 바뀌지 않음 | 편집 중이 아니면 `change`. 편집 중(`onPreEdit` 뒤)이면 첫 변경 때 `preEdit` 와 `liveChange`, 그다음부터 `liveChange` (`e.options.value`) |
| `tweaker.onPreEdit()` | 편집 중 상태로 바꾸고, 취소할 때 되돌릴 값으로 지금 값을 보관. 이미 편집 중이면 아무 일도 하지 않음 | 없음 |
| `tweaker.onPostEdit()` | 편집을 끝냄. 그사이 `setTweakerValue` 로 값이 바뀌었으면 확정 | 값이 바뀌었으면 `change`, `postEdit` (값이 안 바뀌었으면 이벤트 없음) |
| `tweaker.onCancelEdit()` | 편집을 취소하고 보관한 값으로 되돌림 (`handleEditionCancel: false` 면 되돌리지 않음) | 되돌린 값의 `liveChange`, `cancelEdit` |

- 한 번에 확정되는 입력(별 클릭, 콤보 선택)은 `setTweakerValue` 만 호출합니다. 그러면 `change` 가 한 번 발생합니다.
- 타이핑처럼 이어지는 입력은 샘플처럼 `input` 에서 `onPreEdit` + `setTweakerValue`, `blur` 에서 `onPostEdit`, Esc 에서 `onCancelEdit` 를 호출합니다. 그러면 입력할 때마다 `liveChange` 가, 입력란을 떠날 때 `change` 와 `postEdit` 가 한 번씩 발생합니다. 내장 문자열 편집기도 같은 구조입니다 (`uncommittedChange` → `onPreEdit`, `blur` → `onPostEdit`, Esc → `onCancelEdit`).
- `onPreEdit` 를 `focus` 에서 한 번만 호출하면, Esc 로 취소한 뒤 포커스가 그대로인 채 다시 입력할 때 편집 중 상태가 아니어서 입력할 때마다 `change` 가 발생합니다. 입력할 때마다 호출하는 것이 안전합니다.
- `setTweakerValue` 대신 `this._tweaker.value = v` 로 직접 넣어도 값이 바뀌고 `change` 가 발생합니다 (CfgVariantEffectivityEditor 의 방식). 다만 `preEdit` 와 `liveChange` 가 없어서, 타이핑처럼 이어지는 입력에서는 입력할 때마다 `change` 가 발생합니다.

### 코드로 value 를 넣을 때

`tweaker.value = 새값` 을 넣으면 편집기가 화면 모듈의 `setValue(새값, 이전값)` 을 호출하고 `change` 이벤트를 발생시킵니다. 이벤트 없이 넣으려면 [`disableEvents()` / `enableEvents()`](/tweakers/api/tweaker#메서드) 로 감쌉니다. `readOnly` 나 `displayStyle` 을 같이 바꾸는 중에는 `setValue` 대신 화면 모듈을 새로 만듭니다.

`setValue` 는 사용자가 입력하는 중(liveChange)에도 호출됩니다. 이때 입력란의 내용을 다시 넣으면 커서가 맨 앞으로 가서 입력이 꼬입니다. 예를 들어 샘플에서 비교하는 조건을 빼면 `2.7` 을 입력했을 때 값이 `72` 가 됩니다. 샘플은 입력란의 숫자와 새 값이 같으면 입력란을 건드리지 않습니다.

::: warning 이벤트는 Dom.addEventOnElement 로 등록합니다
그리드는 셀 편집기의 `change` 를 받으면 **사용자 조작 중일 때만** 값을 데이터(`nodeModel`)에 저장합니다 (`Dom.isCurrentlyCalledFromUIInteraction()` 으로 판단). `DS/Utilities/Dom` 의 `addEventOnElement(편집기, 요소, 이벤트, 함수)` 로 등록한 함수가 실제 사용자 이벤트로 실행되는 동안에는 "사용자 조작 중" 으로 처리됩니다. 인자와 해제 함수는 [공통 유틸리티](/amd/utilities#이벤트-등록과-해제) 를 봅니다.

별 클릭을 `this._view.addEventListener('click', ...)` 로 받으면 편집기 값이 바뀌고 폼의 `change` 와 그리드의 `change` 이벤트도 발생하지만 **`nodeModel` 은 그대로**입니다. `addEventOnElement` 로 바꾸면 저장됩니다. OOTB 앱의 편집기도 대부분 `addEventOnElement` 를 씁니다. 파일 읽기 완료처럼 사용자 이벤트가 아닌 곳에서 값을 넣을 때는 `Dom.pushUserInteractionContext()` 와 `Dom.popUserInteractionContext()` 로 감쌉니다 (EPSSchematicsUI JSON).
:::

::: warning 안쪽 input / select 의 change 는 막습니다
브라우저의 `change` 이벤트는 편집기의 `change` 와 이름이 같고 상위로 버블링됩니다. 막지 않으면 편집기에 등록한 `change` 리스너가 한 번 더 호출되고, 그때의 `e.dsModel` 은 `undefined` 라서 `e.dsModel.value` 를 읽는 코드에서 오류가 납니다. 안쪽 요소의 `change` 에서 `e.stopPropagation()` 을 호출합니다. EPSSchematicsUI 도 모든 핸들러에서 막습니다.
:::

## 읽기 모드와 편집 모드

<<< @/../TweakersSample/04_customTweaker.html#measure-read-view{js}

| 상황 | 동작 |
| --- | --- |
| 그리드 셀 보기 | `readOnly: true` 로 만들어져 읽기 모드 화면 모듈(없으면 `getStringFromValue` 문자열) |
| 그리드 셀 더블클릭 | 같은 편집기의 `readOnly` 가 false 가 되어 편집 모드 화면 모듈로 바뀜. `_getElementToFocus` 의 요소(숫자 입력란)에 포커스 |
| 편집 중 Enter, 다른 셀 클릭 | 편집 끝 → `readOnly: true` → 편집 모드 화면 모듈을 버릴 때 편집기가 `onPostEdit` 를 호출해, 입력 중이던 값이 `change` 로 확정되어 `nodeModel` 에 저장됨 |
| 편집 중 그리드 밖 클릭 | 셀은 편집 모드로 남음. 입력한 값은 화면 모듈이 `blur` 에서 `onPostEdit` 를 호출하면(샘플의 두께) 이때 저장됨 |
| 편집 중 Esc | 화면 모듈이 `onCancelEdit` 를 호출하면 원래 값으로 돌아가고 `nodeModel` 도 그대로. **호출하지 않으면 Esc 로 편집이 끝나면서 입력값이 확정됨** |
| 폼에서 `readOnly = true` | 읽기 모드 화면 모듈로 바뀜 (`★☆☆☆☆`, `10cm`) |
| 폼에서 `disabled = true` | 화면 모듈의 `setDisabled(true)` 가 호출됨. 샘플은 별 클릭과 입력란을 막음 |

- 그리드는 셀마다 편집기를 새로 만들지 않고, 만들어 둔 편집기의 `value` 와 `readOnly` 를 바꿔 가며 다른 셀에 재사용합니다. 그래서 화면 모듈의 `setValue` 는 앞 셀의 내용이 남지 않게 화면 전체를 새 값에 맞춰야 합니다.
- 그리드가 툴팁을 띄울지, 자동 너비를 얼마로 할지는 편집기의 `computeContentSize()` 로 정합니다. 기본 구현이 편집 모드는 `_view` 의 너비, 읽기 모드는 텍스트 너비를 재므로 대개 재정의하지 않아도 됩니다. 내용이 비동기로 그려지는 등 잴 수 없을 때만 화면 모듈의 `computeTweakerContentLength` 를 재정의합니다.

## 연결

<<< @/../TweakersSample/04_customTweaker.html#register{js}

- `registerTypeTemplates` 의 `path` 는 AMD 모듈 경로, `options` 는 편집기를 만들 때 전달할 속성입니다 (`displayStyle` 외의 속성도 됨). `path` 가 없는 항목은 버리고, 이미 있는 템플릿 id 는 무시합니다.
- `registerTypeRepresentations` 의 `semantics` 도 편집기 속성으로 전달됩니다. 샘플의 `units` 처럼 직접 추가한 속성의 값을 여기에 적습니다. 컬럼 `semantics` 나 `generateView` 의 `semantics` 에 같은 키가 있으면 그 값이 우선입니다.
- 두 메서드는 JSON 문자열도 받으므로, 템플릿이 많으면 목록을 JSON 파일로 두고 한 번에 등록할 수 있습니다 (EPSSchematicsUI `assets/EPSSchematicsUITypeTemplates.json`: `{ "bigintTemplate": { "path": "DS/EPSSchematicsUI/tweakers/EPSSchematicsUIBigIntTweaker", "options": { "displayStyle": "edition" } } }`).

::: tip 모듈은 템플릿을 등록할 때 불러옵니다
템플릿을 등록하면 Factory 가 바로 `path` 의 모듈을 불러옵니다. `path` 가 `DS/폴더/모듈` 이면 모듈을 묶어 둔 파일 `DS/폴더/폴더` 를 먼저 불러오고(실패해도 무시) 그다음 모듈을 불러옵니다. OOTB 폴더에는 대개 이 파일이 있지만, 직접 만든 폴더에 없으면 `폴더/폴더.js` 의 404 가 남습니다. 샘플은 빈 `define('DS/TweakersSample/TweakersSample', ...)` 을 두어 404 를 막았습니다.
:::

### 폼에서 쓰기

<<< @/../TweakersSample/04_customTweaker.html#form{js}

별을 누르면 `change` 가 한 번 발생합니다. 숫자 입력란은 입력할 때마다 `liveChange`, 입력란을 떠날 때 `change` 가 발생하고, 단위 콤보는 고를 때 `change` 가 발생합니다.

### 그리드 셀에서 쓰기

<<< @/../TweakersSample/04_customTweaker.html#grid{js}

평점 셀을 더블클릭하면 별 다섯 개가 나오고, 별을 누르면 바로 `nodeModel` 의 `rating` 이 바뀝니다. 이때 트리 문서의 `onNodeModelUpdate` 와 그리드의 `change` 가 발생합니다. 두께 셀은 숫자를 입력하고 Enter 를 누르거나 단위 콤보에서 고르면 `thickness` 에 `{ amount, unit }` 객체가 저장됩니다.

- 그리드 `addEventListener('change', function (e, cellInfos) { ... })` 의 `e.dsModel` 은 편집기가 아니라 **그리드**입니다. 셀 정보는 두 번째 인자 `cellInfos` 로 받습니다. 셀이 아닌 곳에서 발생한 `change` 는 `cellInfos` 없이 호출되므로, 샘플처럼 있는지 먼저 확인합니다.
- 컬럼에 `liveUpdateFlag: true` 를 주면 입력 중(liveChange)에도 값이 `nodeModel` 에 저장됩니다.

## 코드로 제어

<<< @/../TweakersSample/04_customTweaker.html#code-control{js}

## 빠뜨렸을 때의 결과

| 빠뜨린 것 | 결과 |
| --- | --- |
| 템플릿 `options.displayStyle` (편집기 기본값도 없음) | 편집 모드 화면이 비어 있음. 오류 없음 |
| `VIEW_MODULES.readOnly` | 읽기 모드는 `TweakerBase` 기본 화면으로 `getStringFromValue` 문자열 표시 (정상 동작) |
| `getStringFromValue` (값이 객체) | 기본 구현이 `value.toString()` 이라 읽기 모드 기본 화면과 툴팁에 `[object Object]` 로 나옴. 값이 객체면 꼭 재정의 |
| `Dom.addEventOnElement` (대신 `addEventListener` 로 등록) | 폼은 정상. 그리드는 `change` 이벤트까지 발생하지만 `nodeModel` 에 값이 저장되지 않음 |
| 안쪽 input / select 의 `change` 에서 `stopPropagation` | 편집기 `change` 리스너가 `dsModel` 없는 이벤트로 한 번 더 호출됨 |
| Esc 에서 `onCancelEdit` | 그리드에서 Esc 가 취소가 아니라 확정이 됨 |
| `_getElementToFocus` | 그리드 편집 시작 때 포커스가 그리드 요소에 남아, 숫자 입력란을 한 번 더 눌러야 입력됨 |
| `disabled` 처리 (`setDisabled` 나 핸들러에서 확인) | `_view` 가 div 면 `disabled = true` 여도 별 클릭으로 값이 바뀜 |

## OOTB 앱의 예

| 앱 파일 | 편집기 | 특징 |
| --- | --- | --- |
| EPSSchematicsUI/tweakers/*.js | BigInt, String, JSON, FileBuffer, ObjectEditor, ValueTypeCombo, DGVActionBar | ES 클래스 `extends`. `edition` / `readOnly` 화면 모듈, 템플릿은 JSON 파일로 등록 |
| CfgVariantEffectivityEditor, CfgMassVariantEffectivityEditor | TweakerTristate | true / false / 미정 3상태 아이콘. `_upgradeValue` 로 값 정규화, `tristate` 타입으로 그리드 컬럼에 사용 |
| CfgRuleMatrixComponent | matrixRuleCellTweaker | 규칙 매트릭스 셀 |
| SpecGridView/utils/UWAObjectTemplate.js | uwaObjectTemplate | 값이 DOM 요소. 읽기 모드 화면 모듈만 있음 |
| ENOXModelListView | titleTweaker, contextualMenu | 목록 제목, 메뉴 버튼 |
| ENOChgGovernanceUX | TweakerExpandInput | `+` 버튼을 누르면 펼쳐지는 입력란. 그리드의 Factory 에 등록해 그리드 위 툴바에 사용 |
| WAfrTweakers | tweakerHandlerSimple 등 | 화면 모듈 없이 `buildView` / `_applyValue` 를 직접 재정의. 툴바 명령 버튼 |
| TweakersEx | tweakerObject2, pathExplorer | 객체 편집기 |

## 2026 버전 차이

- `TweakerBase` 가 ES 클래스로 바뀌었지만 `TweakerBase.inherit({ ... })`, `prototype.baseViewModule`, `VIEW_MODULES`, `setTweakerValue`, `onPreEdit` / `onPostEdit` / `onCancelEdit` 는 같습니다.
- `VIEW_MODULES` 항목에 `wrappedView: '다른키'` 를 넣으면 편집기의 `useWrappedView` 가 true 일 때 그 키의 화면 모듈을 씁니다.
- 편집 중인지 알려 주는 `isInTransaction()` 이 추가되었습니다.
