# 구조 브라우저 시작하기 <Badge type="info" text="원본 분석" />

**구조 브라우저**(Structure Browser, 줄여서 SB)는 `emxIndentedTable.jsp` 가 그리는 표 화면입니다. 평면 목록과, BOM 처럼 하위 행을 펼치는 구조를 모두 표시할 수 있습니다. 화면마다 JSP 를 새로 만들지 않고 **URL 파라미터** 로 내용과 동작을 정합니다.

샘플: [04_structure_browser.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/04_structure_browser.mql) (table, command), [XX_MyPartStructure_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartStructure_mxJPO.java) (펼치기, 저장, 연결), [XX_MyPartStructure.js](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/XX_MyPartStructure.js) (값 확인)

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 펼치는 화면을 가장 간단하게 만들기 | [가장 간단한 화면](#가장-간단한-화면) |
| 펼칠 때 표시할 자식을 직접 고르기 | [펼치기 JPO](/ui-components/structure-browser/expand#가장-간단한-펼치기-jpo) |
| 일부 행의 선택이나 편집 막기 | [행 Map 의 키](/ui-components/structure-browser/expand#행-map-의-키) |
| 셀을 편집하고 저장하게 하기 | [셀 편집 켜기](/ui-components/structure-browser/edit#셀-편집-켜기) |
| 저장 전에 값 확인하기 | [값 확인하기](/ui-components/structure-browser/edit#값-확인하기) |
| 저장한 뒤 추가 처리를 하거나 저장 취소하기 | [postProcessJPO](/ui-components/structure-browser/edit#저장-뒤-postprocessjpo) |
| 기존 객체를 검색해 하위에 연결하기 | [검색해서 연결하기](/ui-components/structure-browser/rows#검색해서-연결하기) |
| 화면에서 새 행을 입력해 객체 만들기 | [화면에서 새 행 추가하기](/ui-components/structure-browser/rows#화면에서-새-행-추가하기) |
| JavaScript 로 셀 값을 읽거나 바꾸기 | [JavaScript API](/ui-components/structure-browser/js-api) |
| 처리한 뒤 화면 새로 고치기 | [새로 고침 고르기](/ui-components/structure-browser/js-api#새로-고침-고르기) |

## 세 가지 모양

행을 가져오는 파라미터에 따라 화면 모양이 정해집니다.

| 모양 | 주는 파라미터 | 쓰는 곳 |
| --- | --- | --- |
| **평면 목록** | `program` 만 | 검색 결과, 내 업무 목록. 펼치기 버튼이 없음 |
| **구조, 루트 하나** | `objectId` + `expandProgram` 또는 `relationship` | 객체 상세 화면의 BOM |
| **구조, 루트 여러 개** | `program` + `expandProgram` 또는 `relationship` | 여러 객체를 나열하고 각각 펼치기 |

`program` 은 화면을 열 때 표시할 첫 행을 만들고, `expandProgram` 은 행을 펼칠 때 하위 행을 만듭니다. 객체 상세 화면의 카테고리에서 열면 `objectId` 는 프레임워크가 붙입니다.

## 가장 간단한 화면

관계 하나를 따라 펼치는 화면은 JPO 없이 만들 수 있습니다.

1. table 을 만들어 열을 정의합니다. 연결에 저장된 값(수량)은 `relationship` 으로 적습니다.

```text
add table 'XX_MyPartStructure' system
    column
        name 'Name'
        label 'emxFramework.Basic.Name'
        businessobject 'name'
        setting 'Registered Suite' 'Framework'
        setting 'Field Type'       'basic'
        setting 'Show Type Icon'   'true'
    column
        name 'Quantity'
        label 'emxXXMyApp.Label.Quantity'
        relationship '$<attribute[attribute_MyQuantity].value>'
        setting 'Registered Suite' 'XXMyApp'
        setting 'Field Type'       'attribute'
        setting 'Admin Type'       'attribute_MyQuantity'
;
```

2. 화면을 여는 command 를 만들어 객체 트리 menu 에 추가합니다.

```text
add command 'XX_MyPartStructureView'
    label 'emxXXMyApp.Command.Structure'
    href  '${COMMON_DIR}/emxIndentedTable.jsp?table=XX_MyPartStructure&relationship=relationship_MyPartStructure&direction=from&header=emxXXMyApp.Header.Structure'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Target Location'  'content'
;
mod menu 'type_MyPart' add command 'XX_MyPartStructureView';
```

`type_MyPart` 는 그 타입의 객체 트리 menu 입니다. 없으면 [객체 트리 menu](/ui-components/command-menu#객체-트리-menu-type-menu) 를 보고 먼저 만듭니다.

3. [Reload Cache](/deploy/#reload-cache) 를 실행하고 객체를 다시 엽니다. 루트 객체 한 행이 보이고, 펼치면 자식이 나옵니다.

`direction` 은 아래로 펼치면 `from`, 역전개(사용처)면 `to` 입니다. 빼면 양쪽을 다 펼칩니다.

## 자주 쓰는 파라미터

| 파라미터 | 값 | 하는 일 |
| --- | --- | --- |
| `selection` | `multiple`, `single`, `none` | 행 선택 방식. 체크박스 / 라디오 버튼 / 없음 |
| `toolbar` | menu 이름 | 툴바에 표시할 버튼 |
| `header` | 문자열 키 | 제목 |
| `emxExpandFilter` | `1`, `3`, `All` | 처음 열 때 펼칠 단계 |
| `freezePane` | 열 이름 | 왼쪽에 고정할 열. 빼면 첫 열 |
| `sortColumnName` | 열 이름, `none` | 처음 열 때 정렬할 열. 빼거나 `none` 이면 JPO 가 반환한 순서 그대로 |
| `editLink` | `true` | 툴바에 편집 버튼 표시 |

나머지는 [URL 파라미터](/ui-components/url-parameters#emxindentedtable-jsp) 에 있습니다. 열 설정은 [table](/ui-components/table) 을 봅니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 펼치기 버튼이 없음 | `program` 만 주면 평면 목록이 됨. `expandProgram` 이나 `relationship` 을 함께 줌 |
| 원하지 않은 객체까지 펼쳐짐 | `objectId` 만 주고 `relationship`, `expandProgram` 을 모두 빼면 모든 관계를 양쪽 방향으로 따라감. `relationship` 과 `direction` 을 적음 |
| 연결 값 열이 비어 있음 | 행에 `id[connection]` 이 없음. [행 Map 의 키](/ui-components/structure-browser/expand#행-map-의-키) |
| 순서가 JPO 에서 정렬한 것과 다름 | URL 에 `sortColumnName` 이 있거나, 사용자가 전에 정렬한 열이 브라우저에 저장되어 있음 |
