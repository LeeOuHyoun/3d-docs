# 편집기 단독 사용 <Badge type="tip" text="로컬 실행 확인" />

그리드 없이 편집기(Tweaker) 하나를 화면에 놓고 값을 주고받는 방법입니다. 폼, 다이얼로그, 속성 패널에 씁니다.

샘플: [01_standalone.html](https://github.com/LeeOuHyoun/3d-docs/blob/main/TweakersSample/01_standalone.html)

## 직접 만들기

편집기 클래스를 `new` 로 만들고 `inject` 로 붙입니다. `inject` 는 자기 자신을 반환하므로 이어서 쓸 수 있습니다.

<<< @/../TweakersSample/01_standalone.html#direct{js}

- 생성자 옵션은 각 편집기의 공개 속성(publishedProperties)만 반영되고, 나머지 키는 조용히 무시됩니다. 넣을 수 있는 키는 [semantics](/tweakers/api/semantics) 와 [Tweaker API](/tweakers/api/tweaker) 에 있습니다.
- `label` 속성은 TweakerBoolean(체크박스)과 TweakerFunction(버튼)에만 있습니다. `new TweakerString({ label: '품명' })` 의 `label` 은 무시됩니다. 다른 편집기의 라벨은 화면에 직접 만듭니다.
- 화면 요소가 필요하면 `tweaker.getContent()` 를 씁니다 (`div.wux-tweakers`).

::: warning setOptions 는 속성을 바꾸지 않습니다
`tweaker.setOptions({ requiredFlag: true })` 는 옵션 저장소에만 들어가고 편집기에는 적용되지 않습니다 (`requiredFlag` 는 그대로 `false`). OOTB 의 문서 만들기 화면(DocumentCreateNew)에도 이런 코드가 있지만 효과가 없습니다. `tweaker.requiredFlag = true` 또는 `tweaker.setProperties({ requiredFlag: true })` 를 씁니다.
:::

### 편집기별 displayStyle

| 편집기 | 기본 | displayStyle |
| --- | --- | --- |
| `TweakerString` | `lineEditor` | `lineEditor`, `password`, `link`, `combo`, `icon`, `buttonGroup`, `toggleGroup`, `color`, `editor`, `editorInline`, `editor2Inline`, `editorVerticallyResizable`, `editorVerticallyResizableInline`, `tag` |
| `TweakerNumber` | `spinBox` | `spinBox`, `spinBoxLite`, `slider`, `sliderAndSpinBox`, `progress`, `progressNoAnim`, `colorSlider`, `pagination` |
| `TweakerBoolean` | `checkbox` | `checkbox`, `switch`, `radio`, `toggleIcon` |
| `TweakerDate` | `date` | `date`, `time` |
| `TweakerEnum` | `combo` | `combo`, `comboLite`, `searchableCombo`, `buttonGroup` |

기본 모양(`lineEditor`)의 `TweakerString` 에 `possibleValues` 를 주면 자동 완성 입력란이 되고, `allowMultipleValuesFlag: true` 를 주면 여러 값을 칩(태그)으로 입력합니다.

## 값 읽기와 쓰기

값은 `value` 속성 하나로 읽고 씁니다. `getValue()` 는 없습니다. 여러 속성을 한 번에 바꿀 때는 `setProperties` 를 씁니다.

<<< @/../TweakersSample/01_standalone.html#read-write{js}

```js
qty.setProperties({ value: 10, readOnly: true });
```

- `minValue` / `maxValue` 를 벗어난 값은 넣을 때 보정됩니다. 화면에서 `5000` 을 입력하든 코드로 `qty.value = 5000` 을 넣든 `999` 가 됩니다. 다만 경계값이 `0` 이면 코드로 넣는 값은 검사하지 않습니다 ([범위를 벗어난 값](/tweakers/editors#범위를-벗어난-값)).
- 콤보(`allowFreeInputFlag: false`)는 `possibleValues` 에 없는 값을 넣으면 첫 항목의 값으로 바뀝니다 (`undefined` 나 코드로 넣은 빈 문자열 `''` 은 예외).
- 한 줄, 여러 줄 문자열 입력란은 사용자가 타이핑하는 동안에도 `value` 가 입력 중인 문자열로 바뀝니다. 자동 완성 입력란과 숫자, 날짜는 확정할 때 바뀝니다. 확정된 값만 쓰려면 `change` 이벤트에서 읽습니다.
- 달력에서 날짜를 고르면 날짜만 바뀌고 시각은 원래 값의 시각이 남습니다.

## 이벤트

`addEventListener` 로 받습니다. 브라우저의 DOM 이벤트로 발생하고, 이벤트 객체의 `e.dsModel` 이 편집기 자신입니다. 확정된 값은 `e.dsModel.value` 로 읽습니다.

<<< @/../TweakersSample/01_standalone.html#events{js}

| 이벤트 | 시점 | e.options |
| --- | --- | --- |
| `change` | 값 확정 (Enter, 포커스 이동, 콤보 / 달력 선택, 슬라이더 클릭). 코드로 값을 바꿔도 발생 | `{}` |
| `liveChange` | 문자열 입력란은 타이핑할 때마다, 콤보는 목록에서 항목을 옮길 때마다, 슬라이더는 손잡이를 움직이는 동안 계속 발생. 숫자와 자동 완성 입력란은 값을 확정할 때 `change` 바로 앞에 발생. 체크박스와 버튼 그룹은 발생하지 않음. 바꾸던 값을 Esc 로 취소할 때도 되돌린 값으로 한 번 | `{ value }` |
| `preEdit` / `postEdit` | 편집 중 처음으로 값이 바뀔 때 / 값이 바뀐 편집이 끝날 때 (값이 안 바뀌면 둘 다 발생하지 않으며, 문자열 입력란은 Enter 가 아니라 포커스를 잃을 때 `postEdit` 발생). 체크박스와 버튼 그룹, 달력에서 고른 날짜는 둘 다 발생하지 않음 | `{}` |
| `cancelEdit` | Esc 로 취소 (값 복원) | `{}` |
| `validStateChange` | `validState` 가 바뀜 (타이핑 중에도) | `{}` |
| `show` / `hide` | 팝업 열림 / 닫힘. 자동 완성 입력란은 `show` 가 발생하지 않고, 날짜는 처음 열 때 `show` 가 빠질 수 있음 | 콤보의 `hide` 는 `{ cancelFlag }` (Esc 로 닫으면 `true`) |
| `viewBuilt` | 비동기로 불러오는 화면(자동 완성 등) 준비 완료 | - |

`onChange` 같은 속성으로 콜백을 넣는 방식은 없습니다. `endEdit`, `valueChange` 이벤트도 없습니다.

::: warning 코드로 값을 넣어도 change 가 발생합니다
`qty.value = 10` 이나 `qty.setProperties({ value: 10 })` 처럼 코드에서 값을 바꿔도 `change` 가 발생합니다. 같은 값을 넣으면 (보정된 결과가 같을 때 포함) 발생하지 않습니다. 저장 처리 등이 두 번 실행되지 않게 하려면 아래 중 하나를 씁니다.

- 생성 옵션 `fireOnlyFromUIInteractionFlag: true` : 코드로 바꿀 때는 이벤트가 없고(`validStateChange` 도 없음), 사용자 조작(타이핑, 달력 선택)에는 그대로 발생
- `tweaker.disableEvents()` → 값 변경 → `tweaker.enableEvents()` : 그 구간만 막기 (DataGridView, Factory 가 쓰는 방식). `validStateChange` 는 막히지 않음
:::

## 유효성

`validState` (읽기 전용, boolean) 로 확인합니다. 값이 바뀔 때마다 다시 계산되고, 계산한 결과가 이전과 다를 때만 `validStateChange` 가 발생합니다.

```js
partNo.addEventListener('validStateChange', function (e) {
  saveButton.disabled = !e.dsModel.validState;
});
```

- 샘플의 품번(`pattern: 'PRT-[0-9]{4}'`, `requiredFlag: true`)은 빈 값에서 `false` 로 시작하고 `PRT-1234` 를 넣으면 `true` 가 됩니다. `false` 인 동안 입력란 앞에 경고 아이콘이 붙습니다.
- 내장 편집기가 검사하는 것은 TweakerString 의 `pattern` 과 `requiredFlag` 뿐입니다. `pattern` 앞뒤에는 `^`, `$` 가 자동으로 붙어서 `PRT-12345`, `xPRT-1234` 는 맞지 않습니다.
- `pattern` 만 넣고 값이 비어 있으면 2025 에서는 `false`, 2026 에서는 `true` 입니다. 빈 값을 막으려면 `requiredFlag: true` 도 같이 넣습니다.
- 숫자의 `viewOptions.customValidator` 는 입력 문자열 해석용이며 `validState` 와 상관이 없습니다.

## 타입 이름으로 만들기

편집기 클래스 대신 typeRepresentation 이름으로 만들 수 있습니다. 화면에 띄울 타입이 데이터로 정해지는 속성 패널에서 씁니다.

<<< @/../TweakersSample/01_standalone.html#generate-view{js}

- `onViewCreated`, `onFailure` 를 넣지 않으면 Promise 를 반환합니다. 넣으면 콜백으로 받고 반환값은 `undefined` 입니다.
- `typePath` 에는 내장 타입 이름, [등록한 사용자 타입](/tweakers/custom-type), enum 이름을 넣을 수 있습니다. 샘플의 `percentage` 는 슬라이더, `customEnumMember` 는 콤보가 됩니다.
- `semantics` 로 타입 기본값을 덮어씁니다. `generateView(90, { typePath: 'percentage', semantics: { maxValue: 80 } })` 는 값이 `80` 으로 보정됩니다.
- `context: 'inlinedTemplate'` 을 주면 타입에 정의된 한 줄용 모양을 씁니다 (그리드 셀과 툴바 항목이 쓰는 모양). 기본은 `'stdTemplate'` 입니다.
- 옵션 객체는 호출할 때마다 새로 만듭니다. 한 번 쓴 객체를 다시 전달하면 Promise 대신 `undefined` 를 반환합니다 ([generateView](/tweakers/api/type-representation-factory#generateview)).
- 만들 때 넣는 초기값으로는 `change` 가 발생하지 않습니다.
- 전체 옵션은 [TypeRepresentationFactory API](/tweakers/api/type-representation-factory#generateview) 에 있습니다.

::: warning readOnly, escapeHTML 은 semantics 가 아니라 최상위에
`semantics.readOnly` 와 `semantics.escapeHTML` 은 `'true'` 문자열과 비교해서 변환되므로 `true` (boolean) 를 넣으면 `false` 가 됩니다. `generateView(value, { readOnly: true })` 처럼 최상위 옵션으로 전달합니다.
:::

## 읽기 전용

`readOnly` 를 바꾸면 그 자리에서 텍스트 표시로 바뀌고, 다시 `false` 로 바꾸면 입력란이 돌아옵니다. 다시 만들 필요가 없습니다.

<<< @/../TweakersSample/01_standalone.html#readonly{js}

## 정리

화면을 닫을 때 `destroy()` 를 호출합니다. `remove()` 는 화면에서 분리할 뿐이고 편집기를 정리하지 않습니다.

```js
qty.destroy();
```

::: tip Factory 로 만든 편집기
Factory 는 다 쓴 편집기를 버리지 않고 재사용 목록(pool)에 모아 둡니다. `factory.destroy()` 는 이 목록에 있는 편집기만 정리하므로, 화면에 붙어 있는 편집기는 각각 `tweaker.destroy()` 를 호출한 뒤 `factory.destroy()` 를 호출합니다.
:::
