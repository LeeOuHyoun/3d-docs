# 구조 브라우저: 편집과 저장 <Badge type="info" text="원본 분석" />

셀을 고치고 저장하는 방법과, 그 앞뒤에 내 처리를 넣는 방법입니다. 행을 더하고 떼는 것은 [행 추가와 연결](/ui-components/structure-browser/rows) 에 있습니다.

샘플: [04_structure_browser.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/04_structure_browser.mql), [XX_MyPartStructure.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartStructure.js), [XX_MyPartStructure_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartStructure_mxJPO.java)

## 셀 편집 켜기

두 가지면 됩니다. attribute 열은 저장 JPO 가 필요 없습니다. 샘플의 command `XX_MyPartStructureEdit` 이 이 쪽의 설정을 모두 넣은 화면입니다.

1. URL 에 `editLink=true` 를 더합니다. 처음부터 편집 화면으로 열려면 `mode=edit` 을 줍니다.
2. 고칠 열에 `Editable` 을 줍니다.

```text
column
    name 'Quantity'
    label 'emxXXMyApp.Label.Quantity'
    relationship '$<attribute[attribute_MyQuantity].value>'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Field Type'       'attribute'
    setting 'Admin Type'       'attribute_MyQuantity'
    setting 'Editable'         'true'
    setting 'Input Type'       'textbox'
```

저장할 때 `businessobject` 열은 객체에, `relationship` 열은 연결에 씁니다. 다른 객체의 값이나 계산이 필요한 값은 `Update Program`, `Update Function` 을 지정합니다. [편집 가능한 열](/ui-components/table#편집-가능한-열)

## 저장 순서

사용자가 적용 단추를 누르면 아래 순서로 진행합니다. 고친 것이 없으면 아무 일도 하지 않습니다.

```text
브라우저  1. 새로 적은 행의 필수 칸 확인
          2. 열의 ValidateOnApply 확인
          3. applyURL 이 있으면 그것을 실행하고 끝
서버      ┌ 트랜잭션 시작
          │ 4. 바뀐 내용을 화면에서 넘어온 순서대로 저장
          │    고친 셀은 기본 저장이나 Update Program
          │    추가, 잘라내기, 순서 변경은 connectionProgram (없으면 기본 처리)
          │ 5. postProcessURL → postProcessJPO
          └ 커밋. 중간에 하나라도 실패하면 모두 되돌림
```

4 ~ 5 는 한 트랜잭션입니다. JPO 에서 예외를 던지면 앞에서 저장한 셀까지 되돌아갑니다. `connectionProgram` 이 셀 저장보다 먼저 불릴 수 있으므로, 고친 값이 이미 저장되었다고 보고 짜지 않습니다. 저장이 모두 끝난 뒤의 처리는 `postProcessJPO` 에 둡니다.

## 값 확인하기

열 setting 에 JavaScript 함수 이름을 적습니다. 괄호 없이 이름만 적습니다.

| setting | 불리는 때 | 인자 | 돌려줄 값 |
| --- | --- | --- | --- |
| `Validate` | 셀 하나를 고친 직후 | `(값, 행상태)` | `true` 면 반영, `false` 면 고치기 전으로 |
| `On Change Handler` | 셀 값이 바뀐 뒤 | `(값, rowId, 열이름)` | `true`. 함수가 여럿이면 `:` 로 이어 적음 |
| `ValidateOnApply` | 저장 단추를 누를 때, 고친 셀마다 | `(값, rowId)` | **오류 글자**. 문제가 없으면 빈 글자 `''` |

::: code-group

<<< @/../UIComponentSample/XX_MyPartStructure.js#validate{js} [Validate]

<<< @/../UIComponentSample/XX_MyPartStructure.js#change{js} [On Change Handler]

<<< @/../UIComponentSample/XX_MyPartStructure.js#apply{js} [ValidateOnApply]

:::

::: warning ValidateOnApply 는 글자를 돌려줍니다
돌려준 값을 이어 붙여 한 글자라도 있으면 저장을 막습니다. `Validate` 처럼 `true` 를 돌려주거나 `return` 을 빠뜨리면 `true`, `undefined` 라는 알림이 뜨고 저장되지 않습니다. 통과할 때는 `''` 를 돌려줍니다.
:::

::: warning On Change Handler 도 true 를 돌려줍니다
붙이거나 이름으로 찾아 더한 행이 있으면, 적용을 누를 때 `Validate` 대신 이 함수를 한 번 더 부릅니다. 이때는 인자가 `(값)` 하나뿐이고, `:` 로 이은 함수는 마지막 것만 불립니다. `true` 가 아니면 알림도 없이 저장이 멈춥니다. `rowId` 가 없어도 오류가 나지 않게 쓰고 끝에 `return true;` 를 둡니다.
:::

### 함수를 넣을 파일

함수는 suite 의 검증 파일에 둡니다. `emxSystem.properties` 에 파일을 등록하면 화면이 읽어 갑니다. 쉼표로 여러 파일을 적습니다.

```text
eServiceSuiteXXMyApp.UIFreezePane.ValidationFile = XX_MyPartStructure.js
```

파일은 `eServiceSuiteXXMyApp.Directory` 에 적힌 폴더에 둡니다. 다른 폴더에 있으면 `../` 로 시작하는 경로를 적습니다.

화면 URL 의 `suiteKey` 가 이 suite 여야 합니다. 메뉴에서 열면 command 의 `Registered Suite` 로 정해집니다.

## 편집 앞뒤에 끼어들기

| 파라미터 | 때 | 메서드 표시 |
| --- | --- | --- |
| `preProcessJPO` | 편집 화면으로 바뀌기 전. 편집 화면에서 행을 펼칠 때마다 다시 | `PreProcessCallable` |
| `postProcessJPO` | 저장한 뒤, 커밋하기 전 | `PostProcessCallable` |
| `cancelProcessJPO` | 편집을 취소할 때 | `CancelProcessCallable` |
| `preProcessJavaScript` | 편집 화면으로 바뀐 뒤 | 없음. 함수 이름을 괄호 없이 `:` 로 이어 적음 |

편집 화면에서 행을 펼칠 때 불린 `preProcessJPO` 는 `paramMap` 의 `objectId` 가 화면의 기준 객체가 아니라 **펼치는 행** 의 객체입니다. `parentOID`, `relId`, `ObjectList` 도 그 행을 기준으로 옵니다.

JPO 대신 JSP 를 부르려면 `preProcessURL`, `postProcessURL`, `cancelProcessURL` 을 씁니다. 둘 다 있으면 URL 이 먼저입니다.

세 JPO 가 받는 값은 같은 모양입니다.

| 키 | 내용 |
| --- | --- |
| `paramMap` | `objectId` (화면의 기준 객체), `parentOID`, `relId`, `timeStamp` |
| `requestMap` | 화면을 연 URL 의 파라미터 |
| `tableData` | 화면의 표 정보. `ObjectList` 가 행 목록 |
| `XMLDoc` | 바뀐 내용. `postProcessJPO` 에만 있음 |

돌려주는 형은 `HashMap` 입니다.

### 편집 막기: preProcessJPO

`Action` 을 `stop` 으로 돌려주면 편집 화면으로 바뀌지 않습니다. `Message` 는 문자열 키나 글자를 적습니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#pre{java}

### 저장 뒤: postProcessJPO

`continue` 면 커밋하고 `stop` 이면 **방금 저장한 것까지 모두** 되돌립니다. 아래는 화면의 기준 객체 바로 아래에 같은 부품이 두 번 들어가면 저장을 취소합니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#post{java}

::: warning Message 만 넣으면 저장이 취소됩니다
돌려준 Map 이 비어 있지 않으면 `Action` 을 꼭 읽습니다. 알림만 띄우고 저장하려면 `Action` 에 `continue` 를 함께 넣습니다.
:::

## 저장을 직접 처리하기: applyURL

적용 단추가 할 일을 바꿉니다. 저장 전에 확인 창을 띄우는 정도면 JavaScript 로 충분합니다.

```text
applyURL=javascript:confirmApply
```

```js
function confirmApply() {
    if (confirm('저장할까요?')) {
        emxEditableTable.performXMLDataPost();
    }
}
```

- 함수 이름에 괄호를 붙이지 않습니다. 프레임워크가 `();` 를 붙여 실행합니다.
- 원래 저장은 `emxEditableTable.performXMLDataPost()` 가 합니다. 부르지 않으면 저장되지 않습니다.
- JSP 주소를 적으면 바뀐 내용이 `postDataXML` 파라미터로 가고 저장은 그 JSP 가 모두 맡습니다. 이때는 `postProcessJPO` 가 불리지 않습니다.
- `applyURL` 을 주면 새 행 추가 단추가 저절로 보입니다. 숨기려면 `insertNewRow=false` 를 함께 줍니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 편집 단추는 있는데 셀이 안 바뀐다 | 열에 `Editable` 이 없거나, 행의 `RowEditable` 이 `readonly` |
| 저장할 때 `undefined` 알림이 뜬다 | `ValidateOnApply` 함수가 아무 값도 돌려주지 않음 |
| 적용을 눌러도 아무 반응이 없다 | `On Change Handler` 함수가 `true` 를 돌려주지 않음 |
| 값 확인 함수를 찾지 못한다 | 검증 파일이 등록되지 않았거나, 폴더나 `suiteKey` 가 다름 |
| `Update Program` 을 넣었더니 저장이 안 된다 | 지정하는 순간 기본 저장은 하지 않음. JPO 가 값을 직접 저장해야 함 |
