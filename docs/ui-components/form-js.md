# 폼 JavaScript <Badge type="info" text="원본 분석" />

생성 화면과 편집 화면에서 필드의 값을 읽고 바꾸는 함수입니다. 두 화면에서 똑같이 씁니다. 함수를 넣을 파일은 [함수를 넣을 파일](/ui-components/form-recipes#함수를-넣을-파일) 에 있습니다.

샘플: [XX_MyPartForm.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartForm.js)

## 가장 간단한 예

대분류를 읽어 비고 칸을 보이거나 숨깁니다.

<<< @/../UIComponentSample/XX_MyPartForm.js#toggle{js}

## 언제 불리나

setting 에는 함수 이름만 적습니다. 괄호를 붙이지 않습니다.

| 적는 곳 | 불리는 때 | 인자 | 돌려줄 값 |
| --- | --- | --- | --- |
| `OnChange Handler` | 값이 바뀐 뒤 | `(필드이름, {current, old}, 필드Id)` | 없음 |
| `OnFocus Handler` | 칸에 들어갈 때 | 위와 같음 | 없음 |
| `Validate` | 완료나 적용을 누를 때만 | 없음 | `true` 면 통과. 아니면 저장을 멈춤 |
| URL 의 `preProcessJavaScript` | 화면이 뜬 직후 한 번 | 없음 | 없음 |

- `this` 는 입력칸입니다 (`preProcessJavaScript` 제외).
- 함수가 여러 개면 `OnChange Handler` 는 `;`, 예전 이름인 `On Change Handler` 는 `:` 로 이어 적습니다. `preProcessJavaScript` 는 둘 다 됩니다.
- 처음 열 때부터 숨기거나 막을 것이 있으면 `preProcessJavaScript` 와 `OnChange Handler` 에 같은 함수를 적습니다.

::: warning 표의 함수와 같이 쓸 수 없습니다
표의 `On Change Handler` 는 `(값, rowId, 열이름)`, `Validate` 는 `(값, 행상태)` 를 받습니다. 폼과 인자가 다르므로 함수를 따로 만듭니다. [표의 값 확인하기](/ui-components/structure-browser/edit#값-확인하기)
:::

## 필드 함수

| 함수 | 하는 일 |
| --- | --- |
| `emxFormGetValue(필드)` | 값 읽기. 필드가 없으면 `null` |
| `emxFormSetValue(필드, 저장값, 표시값)` | 값 바꾸기. 값이 달라지면 그 필드의 `OnChange Handler` 도 실행됨 |
| `emxFormReloadField(필드)` | 그 필드의 `Reload Program` 을 불러 목록과 값을 다시 받음 |
| `emxFormSetFieldEditable(필드, true)` | 편집을 켬. `false` 면 끔 |
| `emxFormIsFieldEditable(필드)` | 지금 고칠 수 있는지 |
| `emxFormGetFieldHTMLDOM(필드)` | 입력칸 요소. 고르는 필드는 글자가 보이는 칸 |
| `basicClear(필드)` | 고르는 필드의 값, 표시 글자, id 를 함께 비움. 지우기 단추가 부르는 함수 |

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
| `current.actual`, `current.display` | 지금 저장 값, 보이는 글자 |
| `old.actual`, `old.display` | 화면을 열 때의 값 |

일반 글자 칸은 `display` 가 `null` 입니다. `actual` 을 씁니다. 여러 개를 고르는 필드는 쉼표로 이은 글자가 옵니다.

### 값 바꾸기

```js
emxFormSetValue('Quantity', '10', '10');
emxFormSetValue('Supplier', supplierId, supplierName);
```

값이 달라졌으면 그 필드의 `OnChange Handler` 도 불립니다. 값이 그대로이거나 그 필드의 함수가 이미 실행 중이면 불리지 않습니다.

### 편집 막기

```js
emxFormSetFieldEditable('SubCategory', false);
```

`emxFormDisableField(필드, true)` 도 같은 함수입니다. 이름과 달리 `true` 가 **편집 가능** 입니다. 헷갈리지 않게 `emxFormSetFieldEditable` 을 씁니다.

## 필드 숨기기

필드 자리는 id 가 `calc_필드이름` 인 `<tr>` 로 찾습니다. 여는 방식에 따라 줄 수가 다르므로 이름표와 입력칸을 함께 숨깁니다.

| 화면 | 숨길 줄 |
| --- | --- |
| popup, content, `slideinType=wider` | `calc_` 줄 하나 |
| slidein 생성 | `calc_` 줄은 비어 있음. **다음 두 줄** 이 이름표와 입력칸 |
| slidein 편집 | `calc_` 줄이 이름표, 다음 줄이 입력칸 |

맨 위의 예는 생성 화면을 popup 으로 열어도, slidein 으로 열어도 동작합니다.

- `style.display` 에 `'none'` 을 넣으면 숨고 `''` 를 넣으면 다시 보입니다.
- 숨겨도 값은 저장됩니다. 필요 없으면 값도 비웁니다.
- `Required` 필드는 숨겨도 필수 확인을 합니다. 보이지 않는 칸 때문에 저장이 막히므로 숨길 필드에는 `Required` 를 주지 않고 `Validate` 함수에서 확인합니다.
- 가로로 묶은 필드는 한 줄을 같이 쓰므로 하나만 숨길 수 없습니다.

사용자나 상태에 따라 처음부터 빼려면 JavaScript 보다 `Access Expression`, `Access Program` 이 맞습니다. [보이기 조건](/ui-components/webform#보이기-조건)

## 입력칸을 직접 다루기

함수로 안 되는 것은 `document.forms[0]` 에서 이름으로 찾습니다.

| 필드 | 입력칸 이름 |
| --- | --- |
| 글자, 콤보박스 | `필드` |
| 고르는 필드 | `필드`, `필드Display`, `필드OID`. 단추는 `btn필드` |
| 날짜 | `필드`, `필드_msvalue` (밀리초) |

날짜 두 개의 앞뒤를 확인하는 `Validate` 함수입니다.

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

글자 칸과 콤보박스는 입력칸의 `value` 를 직접 바꾸면 `OnChange Handler` 가 불리지 않습니다. 고르는 필드와 날짜는 화면이 0.25 초마다 값을 확인하므로 불립니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| `Change Handler for Field : X is not defined` 알림 | 검증 파일이 등록되지 않았거나 함수 이름이 다름. 이름 뒤에 `()` 를 붙여도 이렇게 됨 |
| 값을 바꾸자마자 확인하고 싶은데 `Validate` 가 안 불린다 | `Validate` 는 저장할 때만 불림. 바로 확인하려면 `OnChange Handler` 에 적음 |
| 저장이 막히는데 아무 알림이 없다 | `Validate` 함수가 `return true` 를 빠뜨렸거나, 알림 없이 `false` 를 돌려줌 |
| `emxFormGetValue(...)` 에서 `null` 오류가 난다 | 필드 이름이 다르거나 `Access` 설정으로 화면에 없는 필드 |
| 고르는 필드를 바꿨는데 이전 객체로 저장된다 | `emxFormSetValue` 는 `필드OID` 를 바꾸지 않음. 먼저 `basicClear` 로 비우고 `document.forms[0]['필드OID'].value` 도 넣음 |
