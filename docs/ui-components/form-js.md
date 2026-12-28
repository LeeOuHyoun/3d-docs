# 폼 JavaScript <Badge type="info" text="원본 분석" />

생성 화면과 편집 화면의 필드 값을 JavaScript 로 읽고 바꾸는 방법입니다. 여기 나오는 함수는 두 화면에서 똑같이 씁니다. 직접 만든 함수를 어느 파일에 넣는지는 [함수를 넣을 파일](/ui-components/form-recipes#함수를-넣을-파일) 에 있습니다.

샘플: [XX_MyPartForm.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartForm.js)

## 가장 간단한 예

대분류(Category)가 `Electric` 일 때만 비고(Note) 필드를 표시하는 예입니다.

<<< @/../UIComponentSample/XX_MyPartForm.js#toggle{js}

## 호출되는 때

setting 에는 함수 이름만 적고 괄호는 붙이지 않습니다.

| 적는 곳 | 시점 | 인자 | 반환할 값 |
| --- | --- | --- | --- |
| `OnChange Handler` | 값이 바뀐 뒤 | `(필드이름, {current, old}, 필드Id)` | 없음 |
| `OnFocus Handler` | 입력란에 포커스가 들어갈 때 | `OnChange Handler` 와 같음 | 없음 |
| `Validate` | 저장 버튼을 누를 때만 (생성 화면은 **확인**, **적용**, 편집 화면은 **완료**) | 없음 | `true` 면 통과. 그 밖의 값이면 저장하지 않음 |
| URL 의 `preProcessJavaScript` | 화면이 열린 직후 한 번 | 없음 | 없음 |

- 함수 안의 `this` 는 입력란입니다 (`preProcessJavaScript` 제외).
- 함수가 여러 개면 `OnChange Handler` 는 `;`, 예전 이름인 `On Change Handler` 는 `:` 로 이어 적습니다. `preProcessJavaScript` 는 둘 다 쓸 수 있습니다.
- 화면을 열 때부터 숨기거나 편집을 막아야 하면 `preProcessJavaScript` 와 `OnChange Handler` 에 같은 함수를 적습니다.

::: warning 표의 함수와 같이 쓸 수 없습니다
표의 `On Change Handler` 는 `(값, rowId, 열이름)`, `Validate` 는 `(값, 행상태)` 를 받습니다. 폼과 인자가 다르므로 함수를 따로 만듭니다. [표의 값 확인하기](/ui-components/structure-browser/edit#값-확인하기)
:::

## 필드 함수

| 함수 | 하는 일 |
| --- | --- |
| `emxFormGetValue(필드)` | 값 읽기. 필드가 없으면 `null` |
| `emxFormSetValue(필드, 저장값, 표시값)` | 값 바꾸기. 값이 달라지면 그 필드의 `OnChange Handler` 도 실행됨 |
| `emxFormReloadField(필드)` | 그 필드의 `Reload Program` 을 실행해 선택지와 값을 다시 읽음 |
| `emxFormSetFieldEditable(필드, true)` | 편집할 수 있게 함. `false` 면 편집을 막음 |
| `emxFormIsFieldEditable(필드)` | 지금 편집할 수 있는지 `true` / `false` 로 반환 |
| `emxFormGetFieldHTMLDOM(필드)` | 입력란의 DOM 요소를 반환. 검색 선택 필드는 표시 텍스트가 보이는 입력란 |
| `basicClear(필드)` | 검색 선택 필드의 저장 값, 표시 텍스트, id 를 함께 비움. 지우기 링크가 호출하는 함수 |

`필드` 는 form 에 적은 field 의 `name` 입니다.

### 값 읽기

```js
const value = emxFormGetValue('Category');
value.current.actual;
value.current.display;
value.old.actual;
```

| 값 | 내용 |
| --- | --- |
| `current.actual`, `current.display` | 현재 저장 값, 표시 텍스트 |
| `old.actual`, `old.display` | 화면을 열 때의 값 |

- 일반 텍스트 입력란, 체크박스, 라디오 버튼은 `display` 가 `null` 이므로 `actual` 을 씁니다.
- 날짜 필드는 `actual` 이 밀리초, `display` 가 화면에 표시된 날짜입니다.
- 값을 여러 개 고르는 필드는 값을 쉼표로 이은 문자열을 반환합니다.

### 값 바꾸기

```js
emxFormSetValue('Quantity', '10', '10');
emxFormSetValue('Supplier', supplierId, supplierName);
```

값이 달라졌으면 그 필드의 `OnChange Handler` 도 호출됩니다. 값이 그대로이거나, 그 필드에 포커스가 있거나, 그 필드의 함수가 이미 실행 중이면 호출되지 않습니다.

### 편집 막기

```js
emxFormSetFieldEditable('SubCategory', false);
```

`emxFormDisableField` 도 하는 일이 같습니다. 이름과 달리 `emxFormDisableField(필드, true)` 가 **편집 가능** 이므로 헷갈리지 않게 `emxFormSetFieldEditable` 을 씁니다.

## 필드 숨기기

필드는 id 가 `calc_필드이름` 인 `<tr>` 로 찾습니다. 화면을 여는 방법에 따라 라벨과 입력란이 놓이는 행이 다릅니다.

| 화면 | 숨길 행 |
| --- | --- |
| 팝업, content 영역, `slideinType=wider` 인 슬라이드인 | `calc_` 행 하나 |
| 그 밖의 슬라이드인, 생성 화면 | `calc_` 행은 비어 있음. **다음 두 행** 이 라벨과 입력란 |
| 그 밖의 슬라이드인, 편집 화면 | `calc_` 행이 라벨, 다음 행이 입력란 |

맨 위의 예는 `calc_` 행에 있는 셀의 개수로 어느 화면인지 구분하므로 세 경우 모두 동작합니다.

- `style.display` 에 `'none'` 을 넣으면 숨겨지고 `''` 를 넣으면 다시 표시됩니다.
- 숨긴 필드의 값도 저장됩니다. 저장하지 않으려면 값도 비웁니다.
- `Required` 필드는 숨겨도 비어 있는지 검사합니다. 사용자는 보이지 않는 필드 때문에 저장하지 못하게 되므로, 숨길 필드에는 `Required` 를 적지 않고 `Validate` 함수에서 검사합니다.
- `Group Name` 으로 묶은 필드는 한 행에 함께 있으므로 행을 숨기면 모두 숨겨집니다.

사용자나 상태에 따라 필드를 아예 표시하지 않으려면 JavaScript 대신 `Access Expression` 이나 `Access Program` 을 씁니다. [표시 조건](/ui-components/webform#표시-조건)

## 입력란을 직접 다루기

위의 함수로 할 수 없는 일은 `document.forms[0]` 에서 입력란을 이름으로 찾아 처리합니다.

| 필드 | 입력란 이름 |
| --- | --- |
| 텍스트, 콤보박스 | `필드` |
| 검색 선택 필드 | `필드`, `필드Display`, `필드OID`. 버튼은 `btn필드` |
| 날짜 | `필드`, `필드_msvalue` (밀리초) |

다음은 종료일이 시작일보다 빠르지 않은지 검사하는 `Validate` 함수입니다.

```js
function checkMyEndDate() {
    const form = document.forms[0];
    const start = Number(form['StartDate_msvalue'].value);
    const end = Number(form['EndDate_msvalue'].value);
    if (!start || !end || start <= end) {
        return true;
    }
    alert('종료일이 시작일보다 빠릅니다.');
    return false;
}
```

텍스트 입력란과 콤보박스는 `value` 를 직접 바꾸면 `OnChange Handler` 가 호출되지 않습니다. 검색 선택 필드와 날짜 필드는 화면이 0.25초마다 값이 바뀌었는지 검사하므로 호출됩니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| `Change Handler for Field : X is not defined` 메시지가 표시됨 | 함수를 넣은 파일을 등록하지 않았거나 함수 이름이 다름. 이름 뒤에 `()` 를 붙여도 이 메시지가 표시됨 |
| 값을 바꿔도 `Validate` 가 호출되지 않음 | `Validate` 는 저장할 때만 호출됨. 값을 바꾸자마자 검사하려면 `OnChange Handler` 에 적음 |
| 경고 메시지 없이 저장되지 않음 | `Validate` 함수에 `return true` 가 없거나, 메시지를 띄우지 않고 `false` 를 반환함 |
| `emxFormGetValue(...).current` 에서 `null` 오류가 발생함 | 필드 이름이 다르거나, 접근 setting 때문에 화면에 없는 필드 |
| 검색 선택 필드를 바꿨는데 이전 객체로 저장됨 | `emxFormSetValue` 는 `필드OID` 를 바꾸지 않음. 먼저 `basicClear` 로 비우고 `document.forms[0]['필드OID'].value` 에도 id 를 넣음 |
