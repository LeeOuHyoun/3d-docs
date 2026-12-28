# 표 열 만들기: 자주 하는 일 <Badge type="info" text="원본 분석" />

목록과 구조 화면의 열에서 자주 쓰는 설정을 예제로 모았습니다. 열에 적는 절과 setting 전체는 [table](/ui-components/table), 행을 다루는 방법은 [구조 브라우저](/ui-components/structure-browser/) 를 봅니다.

샘플: [06_table_recipes.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/06_table_recipes.mql), [XX_MyPartTable_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartTable_mxJPO.java)

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 상태에 따라 셀 색 바꾸기 | [셀에 색 넣기](#셀에-색-넣기) |
| 누르면 화면이 열리는 아이콘 | [아이콘과 링크 열](#아이콘과-링크-열) |
| 아래에 합계 보이기 | [합계와 계산](#합계와-계산) |
| 열을 실행할 때 정하기 | [동적 열](#동적-열) |
| 특정 행만 편집하지 못하게 하기 | [행마다 편집 막기](#행마다-편집-막기) |
| 여러 행을 한 번에 편집하기 | [여러 행을 한 번에 편집하기](#여러-행을-한-번에-편집하기) |
| 날짜, 숫자 순서로 정렬하기 | [정렬](#정렬) |
| 열 값으로 행 필터하기 | [필터](#필터) |

## 셀에 색 넣기

`Style Program` 메서드가 행마다 CSS 클래스 이름을 반환하면 그 열의 셀에 적용됩니다. 색을 넣지 않을 행에는 빈 문자열을 반환합니다.

```text
column
    name 'Status'
    ...
    setting 'Style Program'  'XX_MyPartTable'
    setting 'Style Function' 'getStatusStyle'
```

<<< @/../JPOSample/XX_MyPartTable_mxJPO.java#style{java}

`readRows` 는 이 샘플에 있는 메서드입니다. 모든 행의 값을 한 번에 조회하므로 행마다 조회하는 것보다 빠릅니다.

<<< @/../JPOSample/XX_MyPartTable_mxJPO.java#rows{java}

### CSS 클래스 만들기

JPO 는 클래스 이름만 반환하므로 그 클래스의 CSS 를 화면에 추가해야 색이 보입니다. `eServiceSuiteXXMyApp.UIFreezePane.ValidationFile` 에 등록한 JS 파일은 표 화면을 열 때마다 실행되므로, 이 파일에서 추가합니다.

```js
const myPartStyle = document.createElement('style');
myPartStyle.textContent = `
    div#mx_divBody div#mx_divTree div#mx_divTreeBody table tr td.myPartWarn,
    div#mx_divBody div#mx_divTable div#mx_divTableBody table tr td.myPartWarn {
        background-color: #ffd9d9;
    }`;
document.head.appendChild(myPartStyle);
```

파일을 등록하는 방법은 [함수를 넣을 파일](/ui-components/structure-browser/edit#함수를-넣을-파일) 에 있습니다. 두 선택자 중 앞은 왼쪽 고정 열, 뒤는 나머지 열에 적용됩니다. 선택자를 짧게 줄이면 OOTB CSS 보다 우선순위가 낮아져 기본 배경색이 그대로 남을 수 있습니다.

### 셀, 행, 열

| 범위 | 방법 |
| --- | --- |
| 셀 | `Style Program`, `Style Function` |
| 행 전체 | 행 목록을 만드는 JPO 가 행 Map 의 `styleRows` 에 클래스 이름을 넣음 |
| 열 전체 | setting `Style Column` 에 클래스 이름 |

한 셀에 둘 이상이 해당하면 셀, 행, 열 순서로 앞선 것 **하나만** 적용됩니다. 편집 모드에서 값을 고친 셀에는 이 클래스 대신 수정 표시가 나옵니다.

## 아이콘과 링크 열

셀의 텍스트를 링크로 만들려면 열에 `href` 를 적습니다. 행의 `objectId` 는 자동으로 붙습니다. 아이콘만 보이는 열은 `Column Type` 을 `icon` 으로 적습니다.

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
| 연결된 객체의 타입 아이콘 보이기 | `Show Alternate Icon` `true` 와 `Alternate Type expression` |
| 오른쪽 클릭 메뉴 바꾸기 | `RMB Menu` 에 menu 이름 |

아이콘이나 링크를 행에 따라 표시하거나 숨기려면 `programHTMLOutput` 열의 JPO 에서 HTML 을 만듭니다. [표 열 function](/jpo/args#표-열-function)

## 합계와 계산

열 아래에 합계를 보이려면 아래 두 가지를 모두 적습니다.

1. 열의 setting `Calculate Sum` 에 `true`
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
| `Calculate Custom` | `Calculate Custom Program` 에 적은 `JPO:method` 로 계산 |

- 쓰려는 계산의 setting 에 `true` 를 적습니다. 계산 결과 행의 라벨은 이름 뒤에 ` Label` 을 붙인 setting(예: `Calculate Sum Label`)으로 바꿉니다.
- 정수·실수 attribute 열이나 `format` 이 `numeric` 인 열만 계산합니다. `Column Type` `program` 열에는 `format` `numeric` 을 반드시 적습니다. `programHTMLOutput` 열은 계산하지 못합니다.
- 소수 자릿수는 `Decimal Precision` 에 적습니다. 적지 않으면 `emxSystem.properties` 의 `emxFramework.SBTableCalculations.DecimalPrecision`(OOTB 값 5)을 따릅니다.

::: warning 화면에 불러온 행만 더합니다
아직 펼치지 않아 불러오지 않은 하위 행은 합계에 들어가지 않습니다. 전체 합계가 필요하면 JPO 에서 계산합니다.
:::

### 다른 열로 계산하기

계산 결과를 보일 열에 `Arithmetic Expression` 을 적습니다. 식에서 다른 열의 값은 `열이름[CURRENT]` 로 적습니다. `[CURRENT]` 는 같은 행의 값이라는 뜻이고, 빼면 결과가 `NaN` 입니다. 합계와 마찬가지로 URL 에 `calculations=true` 가 있어야 합니다.

```text
setting 'Arithmetic Expression' 'Amount=Quantity[CURRENT]*Price[CURRENT]'
```

`Amount` 는 이 setting 을 적은 열의 이름입니다. 식이 여러 개면 `;` 로 나눕니다. 식에 쓰는 열도 위에서 설명한 숫자 열이어야 하고, 열 이름에 공백이 있으면 안 됩니다.

## 동적 열

열의 개수나 종류를 화면을 열 때 정하는 방법입니다. 새 열이 들어갈 자리에 `Column Type` 이 `Dynamic` 인 열을 하나 넣고, 실제 열 목록은 JPO 가 반환합니다.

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
| `settings` | `setting`. 키와 값을 `HashMap` 에 담음 |

- 메서드는 `requestMap`, `columnMap`, `objectList` 를 받습니다. 구조 브라우저에서 `objectList` 는 행 목록이 아니라 화면의 기준 객체(URL 의 `objectId`) 하나입니다.
- `Dynamic` 열에 적은 다른 setting(`Width` 등)은 JPO 가 반환한 열 모두에 적용됩니다. 열 Map 의 `settings` 에 같은 이름이 있으면 그 값이 우선합니다.
- 보일 열이 하나도 없으면 오류가 발생합니다. JPO 가 빈 목록을 반환할 수 있으면 항상 보이는 열을 하나 이상 둡니다.

## 행마다 편집 막기

`Edit Access Program` 메서드가 행마다 `"true"` 나 `"false"` 를 담은 목록을 반환합니다. 아래 예제는 Release 상태인 행에서 비고(`Note`) 셀만 편집하지 못하게 합니다.

<<< @/../JPOSample/XX_MyPartTable_mxJPO.java#access{java}

| 막을 범위 | 방법 |
| --- | --- |
| 셀 | `Edit Access Program`, `Edit Access Function` |
| 권한이 없는 행의 셀 | `Edit Access Mask` `modify`. 권한을 쉼표로 여러 개 적으면 모두 있어야 편집할 수 있음 |
| 행 전체 | 행 Map 의 `RowEditable` `readonly`. [행 Map 의 키](/ui-components/structure-browser/expand#행-map-의-키) |
| 화면 전체 | `preProcessJPO`. [편집 막기](/ui-components/structure-browser/edit#편집-막기-preprocessjpo) |

반환하는 목록은 개수와 순서가 `objectList` 와 같아야 합니다.

## 여러 행을 한 번에 편집하기

편집 모드 툴바의 **대량 업데이트**(Mass Update)에서 열을 고르고 값을 입력하면, 선택한 행이나 모든 행에 같은 값을 넣는 기능입니다. 기본으로 켜져 있습니다.

열 목록에는 `Editable` 이 `true` 인 열이 나옵니다. `Add Input Type` 이나 `Lookup Input Type` 을 적은 열은 `Input Type` 에도 같은 값을 적어야 나옵니다.

| 끄는 범위 | 방법 |
| --- | --- |
| 열 하나 | setting `Mass Update` `false` |
| 화면 전체 | URL `massUpdate=false` |

이렇게 넣은 값은 화면에만 반영됩니다. 저장 버튼을 눌러야 서버에 저장됩니다.

## 정렬

정렬 방식을 적지 않으면 값을 문자열로 비교합니다. 그러면 숫자 10 이 2 보다 앞에 오고 날짜도 순서대로 나오지 않으므로, 값에 맞는 방식을 적습니다.

| 값 | 적는 법 |
| --- | --- |
| 숫자 | column 절 `sorttype 'numeric'` |
| 문자열 | column 절 `sorttype 'alpha'`. 적지 않아도 문자열로 비교함 |
| 날짜 | `sorttype 'none'` 과 setting `Sort Type` `date` |
| 직접 정한 순서 | `sorttype 'other'` 와 setting `Sort Program` 에 비교 JPO 이름 |

- setting `Sort Type` 에는 `date`, `integer`, `real`, `string` 을 적습니다.
- `Sort Program` 은 `sorttype` 이 `other` 일 때만 호출됩니다. 이때도 `Sort Type` 이 `date`, `integer`, `real` 이면 `Sort Program` 을 호출하지 않고 `Sort Type` 대로 정렬합니다.
- 화면을 처음 열 때의 정렬은 URL 에 `sortColumnName=Name&sortDirection=ascending` 처럼 적습니다. 열이 여러 개면 두 파라미터 모두 쉼표로 나눠 같은 순서로 적습니다. 사용자가 열 제목을 눌러 바꾼 정렬은 브라우저에 table 이름별로 저장되고, 다음에 열 때 URL 의 값보다 우선합니다.
- JPO 가 반환한 순서를 그대로 쓰려면 `sortColumnName` 을 적지 않거나 `none` 으로 적습니다.
- 열 제목을 눌러도 정렬하지 않게 하려면 `Sortable` 을 `false` 로 적습니다.

## 필터

툴바의 필터 아이콘을 누르면 왼쪽에 필터 창이 열립니다. `Auto Filter` 가 켜진 열마다 화면에 불러온 값의 목록이 나오고, 값을 고르면 그 값이 있는 행만 남습니다.

| 열 | `Auto Filter` 를 적지 않았을 때 |
| --- | --- |
| 대부분의 열 (기본 속성, attribute, JPO) | 켜짐 |
| `description` 열, `Column Type` 이 `Image` 나 `checkbox` 인 열, `Input Type` 이 `textarea` 인 열 | 꺼짐 |

날짜나 이름처럼 값이 모두 다른 열은 목록만 길어지므로 `Auto Filter` `false` 를 적습니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 색이 나오지 않음 | 클래스 이름은 적용됐지만 그 클래스의 CSS 가 화면에 없음 |
| 합계 행이 없음 | URL 에 `calculations=true` 가 없거나, JPO 열에 `format` `numeric` 이 없음 |
| 합계가 실제보다 작음 | 펼치지 않은 행은 합계에 들어가지 않음 |
| 대량 업데이트의 열 목록에 열이 없음 | `Editable` 이 `true` 가 아니거나, `Add Input Type`·`Lookup Input Type` 의 값이 `Input Type` 과 다름 |
| 10 이 2 보다 앞에 옴 | 문자열로 비교함. `sorttype 'numeric'` 을 적음 |
| `Sort Program` 을 적었는데 호출되지 않음 | `sorttype` 이 `other` 가 아니거나, `Sort Type` 이 `date`, `integer`, `real` 임 |
| 동적 열 메서드가 받은 `objectList` 에 객체가 하나뿐임 | 구조 브라우저에서는 기준 객체만 전달됨 |
