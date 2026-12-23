# 표 열 만들기: 자주 하는 일 <Badge type="info" text="원본 분석" />

목록과 구조 화면의 열에서 자주 쓰는 모양을 모았습니다. 열 설정 전체는 [table](/ui-components/table), 행을 다루는 일은 [구조 브라우저](/ui-components/structure-browser/) 를 봅니다.

샘플: [06_table_recipes.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/06_table_recipes.mql), [XX_MyPartTable_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartTable_mxJPO.java)

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 상태에 따라 칸 색 바꾸기 | [칸에 색 넣기](#칸에-색-넣기) |
| 누르면 화면이 열리는 아이콘 | [아이콘과 링크 열](#아이콘과-링크-열) |
| 아래에 합계 보이기 | [합계와 계산](#합계와-계산) |
| 열을 실행할 때 정하기 | [동적 열](#동적-열) |
| 어떤 행만 못 고치게 하기 | [행마다 편집 막기](#행마다-편집-막기) |
| 여러 행을 한 번에 고치기 | [여러 행 한꺼번에 고치기](#여러-행-한꺼번에-고치기) |
| 날짜, 숫자 순서로 정렬하기 | [정렬](#정렬) |
| 열 머리에서 값으로 거르기 | [필터](#필터) |

## 칸에 색 넣기

`Style Program` 메서드가 행마다 CSS 클래스 이름을 돌려주면 그 열의 칸에 붙습니다. 색을 넣지 않을 행은 빈 글자입니다.

```text
column
    name 'Status'
    ...
    setting 'Style Program'  'XX_MyPartTable'
    setting 'Style Function' 'getStatusStyle'
```

<<< @/../JPOSample/XX_MyPartTable_mxJPO.java#style{java}

`readRows` 는 모든 행의 값을 한 번에 읽는 샘플 안의 메서드입니다. 행마다 따로 조회하지 않습니다.

<<< @/../JPOSample/XX_MyPartTable_mxJPO.java#rows{java}

### 클래스 만들기

돌려준 클래스의 모양은 화면에 있어야 합니다. 검증 파일(`eServiceSuiteXXMyApp.UIFreezePane.ValidationFile`)의 JS 는 표가 뜰 때 늘 읽히므로 여기에서 더합니다.

```js
const myPartStyle = document.createElement('style');
myPartStyle.textContent = `
    div#mx_divBody div#mx_divTree div#mx_divTreeBody table tr td.myPartWarn,
    div#mx_divBody div#mx_divTable div#mx_divTableBody table tr td.myPartWarn {
        background-color: #ffd9d9;
    }`;
document.head.appendChild(myPartStyle);
```

파일을 등록하는 법은 [함수를 넣을 파일](/ui-components/structure-browser/edit#함수를-넣을-파일) 에 있습니다. 선택자의 앞은 왼쪽 고정 열, 뒤는 나머지 열입니다. 짧게 줄이면 화면의 원래 색에 질 수 있습니다.

### 칸, 행, 열

| 범위 | 방법 |
| --- | --- |
| 칸 | `Style Program`, `Style Function` |
| 행 전체 | 행 목록을 만드는 JPO 가 행 Map 에 `styleRows` 를 넣음 |
| 열 전체 | setting `Style Column` 에 클래스 이름 |

셋이 겹치면 칸, 행, 열 순서로 **하나만** 붙습니다. 편집 화면에서 값을 고친 칸은 고침 표시가 색을 대신합니다.

## 아이콘과 링크 열

글자를 누르면 열리게 하려면 열에 `href` 만 적습니다. 행의 `objectId` 는 저절로 붙습니다. 아이콘만 보이는 열은 `Column Type` `icon` 입니다.

```text
column
    name 'Properties'
    label 'emxXXMyApp.Label.Properties'
    href '${COMMON_DIR}/emxForm.jsp?form=type_XX_MyPart'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Column Type'      'icon'
    setting 'Column Icon'      'images/iconActionEdit.gif'
    setting 'Target Location'  'slidein'
    setting 'Width'            '40'
```

| 하고 싶은 일 | setting |
| --- | --- |
| 이름 앞에 타입 아이콘 | `Show Type Icon` `true` |
| 타입 아이콘을 행마다 직접 정하기 | `Show Type Icon` `true` 와 `Type Icon Program`, `Type Icon Function` |
| 행의 객체 대신 연결된 객체를 열기 | `Alternate OID expression` 에 그 객체의 id 를 읽는 식 |
| 그 객체의 아이콘 보이기 | `Show Alternate Icon` `true` 와 `Alternate Type expression` |
| 오른쪽 클릭 메뉴 바꾸기 | `RMB Menu` 에 menu 이름 |

행마다 아이콘이나 링크가 있기도 없기도 하면 `programHTMLOutput` 열로 HTML 을 만듭니다. [표 열 function](/jpo/args#표-열-function)

## 합계와 계산

두 가지가 필요합니다.

1. 열에 `Calculate Sum` `true`
2. 화면 URL 에 `calculations=true`

```text
column
    name 'Quantity'
    label 'emxXXMyApp.Label.Quantity'
    relationship '$<attribute[attribute_MyQuantity].value>'
    sorttype 'numeric'
    setting 'Registered Suite'    'XXMyApp'
    setting 'Field Type'          'attribute'
    setting 'Admin Type'          'attribute_MyQuantity'
    setting 'format'              'numeric'
    setting 'Calculate Sum'       'true'
    setting 'Calculate Sum Label' 'emxXXMyApp.Label.Sum'
    setting 'Decimal Precision'   '2'
```

| setting | 계산 |
| --- | --- |
| `Calculate Sum` | 합계 |
| `Calculate Average` | 평균 |
| `Calculate Maximum`, `Calculate Minimum` | 최대, 최소 |
| `Calculate Median`, `Calculate Standard Deviation` | 중앙값, 표준 편차 |
| `Calculate Custom` | `Calculate Custom Program` 에 적은 `JPO:method` 가 계산 |

- 모두 값은 `true` 이고, 이름 뒤에 ` Label` 을 붙인 setting 으로 줄 이름을 바꿉니다.
- 정수나 실수 attribute 열, 또는 `format` `numeric` 인 열만 됩니다. `Column Type` `program` 열은 `format` `numeric` 을 꼭 적습니다. `programHTMLOutput` 열은 안 됩니다.
- 소수 자리는 `Decimal Precision` 입니다. 없으면 5 자리입니다.

::: warning 화면에 불러온 행만 더합니다
접혀 있어 아직 읽지 않은 하위 행은 합계에 들어가지 않습니다. 전체 합이 필요하면 JPO 에서 계산합니다.
:::

### 다른 열로 계산하기

결과를 보일 열에 `Arithmetic Expression` 을 적습니다. 식에는 `열이름[CURRENT]` 를 씁니다. 같은 행의 값이라는 뜻이고, 빼면 `NaN` 이 나옵니다. 합계처럼 URL 에 `calculations=true` 가 있어야 합니다.

```text
setting 'Arithmetic Expression' 'Amount=Quantity[CURRENT]*Price[CURRENT]'
```

`Amount` 는 이 설정을 적은 열의 이름입니다. 식이 여러 개면 `;` 로 나눕니다. 식에 쓰는 열도 위의 숫자 열이어야 하고, 이름에 공백이 있으면 안 됩니다.

## 동적 열

열의 개수나 종류를 실행할 때 정합니다. table 에는 자리만 두고 JPO 가 열 목록을 돌려줍니다.

```text
column
    name 'Sizes'
    label ''
    setting 'Registered Suite'        'XXMyApp'
    setting 'Column Type'             'Dynamic'
    setting 'Dynamic Column Program'  'XX_MyPartTable'
    setting 'Dynamic Column Function' 'getSizeColumns'
```

<<< @/../JPOSample/XX_MyPartTable_mxJPO.java#dynamic{java}

열 Map 하나가 column 하나입니다.

| 키 | column 절 |
| --- | --- |
| `name`, `label` | `name`, `label` |
| `expression_businessobject` | `businessobject` |
| `expression_relationship` | `relationship` |
| `href`, `range` | `href`, `range` |
| `settings` | setting 들. `HashMap` |

- 메서드는 `requestMap`, `columnMap`, `objectList` 를 받습니다. 구조 브라우저에서 `objectList` 는 행 목록이 아니라 화면의 기준 객체 하나입니다.
- 자리로 둔 열에 적은 나머지 setting 은 새 열에 모두 들어갑니다.
- 열이 하나도 없는 표는 오류입니다. 늘 보이는 열을 하나는 둡니다.

## 행마다 편집 막기

`Edit Access Program` 메서드가 행마다 `"true"` 나 `"false"` 를 돌려줍니다. 아래는 Release 상태인 행의 비고만 막습니다.

<<< @/../JPOSample/XX_MyPartTable_mxJPO.java#access{java}

| 막을 범위 | 방법 |
| --- | --- |
| 칸 | `Edit Access Program`, `Edit Access Function` |
| 권한이 없는 행의 칸 | `Edit Access Mask` `modify`. 쉼표로 여러 권한 |
| 행 전체 | 행 Map 의 `RowEditable` `readonly`. [행 Map 의 키](/ui-components/structure-browser/expand#행-map-의-키) |
| 화면 전체 | `preProcessJPO`. [편집 막기](/ui-components/structure-browser/edit#편집-막기-preprocessjpo) |

돌려주는 목록은 `objectList` 와 개수와 순서가 같아야 합니다.

## 여러 행 한꺼번에 고치기

편집 화면의 툴바에서 열을 고르고 값을 적어 고른 행이나 모든 행에 넣는 기능입니다. 처음부터 켜져 있습니다.

열이 목록에 나오려면 `Editable` `true` 와 **`Input Type`** 이 둘 다 있어야 합니다.

| 끄는 범위 | 방법 |
| --- | --- |
| 열 하나 | setting `Mass Update` `false` |
| 화면 전체 | URL `massUpdate=false` |

넣은 값은 화면에만 들어갑니다. 적용을 눌러야 저장됩니다.

## 정렬

숫자나 날짜가 글자 순서로 섞이면 정렬 방식을 적습니다.

| 값 | 적는 법 |
| --- | --- |
| 숫자 | column 절 `sorttype 'numeric'` |
| 글자 | column 절 `sorttype 'alpha'`. 아무것도 없을 때도 글자 |
| 날짜 | `sorttype 'none'` 과 setting `Sort Type` `date` |
| 내 규칙 | `sorttype 'other'` 와 setting `Sort Program` 에 비교 JPO 이름 |

- setting `Sort Type` 은 `date`, `integer`, `real`, `string` 을 씁니다.
- `Sort Program` 은 `sorttype` 이 `other` 일 때만 읽습니다. 이때 `Sort Type` 이 `date`, `integer`, `real` 이면 그쪽을 씁니다.
- 처음 순서는 URL 의 `sortColumnName=Name&sortDirection=ascending` 입니다. 열이 여러 개면 둘 다 쉼표로 짝을 맞춥니다.
- JPO 가 돌려준 순서를 그대로 쓰려면 `sortColumnName=none` 을 적습니다.
- 제목을 눌러도 정렬하지 않게 하려면 `Sortable` `false` 입니다.

## 필터

`Auto Filter` 가 켜진 열은 화면에 있는 값의 목록으로 행을 거를 수 있습니다.

| 열 | 적지 않았을 때 |
| --- | --- |
| 대부분의 열 (기본 속성, attribute, JPO) | 켜짐 |
| description, `Image`, `checkbox` 열, `Input Type` `textarea` | 꺼짐 |

날짜나 이름처럼 값이 모두 다른 열은 목록만 길어지므로 `Auto Filter` `false` 를 적습니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 색이 안 나온다 | 클래스 이름은 붙었지만 그 모양을 정한 CSS 가 화면에 없음 |
| 합계 줄이 없다 | URL 에 `calculations=true` 가 없거나, JPO 열에 `format` `numeric` 이 없음 |
| 합계가 실제보다 작다 | 펼치지 않은 행은 빠짐 |
| 한꺼번에 고치기 목록에 열이 없다 | `Input Type` 이 없음 |
| 10 이 2 보다 앞에 온다 | 글자 순서로 정렬함. `sorttype 'numeric'` |
| `Sort Program` 을 적었는데 불리지 않는다 | `sorttype` 이 `other` 가 아님 |
| 동적 열에서 행 목록이 하나뿐이다 | 구조 브라우저에서는 기준 객체만 넘어옴 |
