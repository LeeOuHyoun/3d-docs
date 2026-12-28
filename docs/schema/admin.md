# Attribute, Type, Relationship, Role <Badge type="info" text="원본 분석" />

관리 객체 네 가지(attribute, type, relationship, role)를 만드는 MQL 과 자주 쓰는 절(clause)을 정리합니다. Policy 는 내용이 많아 [따로](/schema/policy) 둡니다. 모든 정의 끝에는 심볼릭 이름 등록 한 줄이 붙습니다. [심볼릭 이름](/schema/#심볼릭-이름)

샘플: [01_attribute_type.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/SchemaSample/01_attribute_type.mql), [03_relationship_role.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/SchemaSample/03_relationship_role.mql)

## attribute

attribute 는 객체나 연결이 갖는 값 하나의 정의입니다. 이름, 자료형, 기본값, 고를 수 있는 값(range)을 정합니다.

```text
add attribute 'MyColor'
    type string
    description 'Color code'
    default ''
    range = 'RED'
    range = 'BLUE'
    notmultiline
    nothidden
    property version value 'R2025x'
    property application value 'Framework'
    property installer value 'XX'
    property 'original name' value 'MyColor'
    property 'installed date' value '2025-01-01'
    ;
add property attribute_MyColor on program eServiceSchemaVariableMapping.tcl to attribute MyColor;
```

### 자료형

| `type` | 값 | 기본값 예 | 비고 |
| --- | --- | --- | --- |
| `string` | 문자열 | `''` | 가장 많이 쓰는 자료형. 목록에서 고르는 값도 `string` 에 `range` 를 붙여 만듦 |
| `real` | 실수 | `0` | 함량, 비율 등 |
| `integer` | 정수 | `0` | |
| `date` | 날짜와 시각 | `''` | 값 형식은 [where 식의 날짜](/schema/api/where#날짜) 와 같음. 예: `'12/31/9999'` |
| `timestamp` | 날짜와 시각 | 생략 | `date` 와 저장 정밀도가 어떻게 다른지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" /> |

`boolean`, `binary` 도 있습니다 ([attribute](/schema/api/admin-schema#attribute)). 키워드는 대소문자를 가리지 않으므로 `type String` 처럼 적어도 됩니다.

### 절

| 절 | 뜻 |
| --- | --- |
| `description '...'` | 설명 |
| `default '...'` | 새 객체의 초기값 |
| `range = '값'` | 선택지 하나. 여러 번 적으면 목록이 됨. 화면에서는 콤보 박스로 나옴 |
| `multiline` / `notmultiline` | 여러 줄 입력 허용 여부. 긴 텍스트는 `multiline` |
| `multivalue` | 값 여러 개 저장 (다중 선택) |
| `resetonclone` | 복사(clone) 한 객체에서는 기본값으로 되돌림 |
| `resetonrevision` | 새 리비전에서는 기본값으로 되돌림 |
| `nothidden` / `hidden` | 관리 도구의 목록에 보이기 / 숨기기 |

range 는 `range = 'Y'` 로도, `range equal 'Y'` 로도 적습니다. 범위(`between`), 패턴(`match`) 같은 다른 조건은 [사양서의 attribute](/schema/api/admin-schema#attribute) 에 있습니다. 나중에 고칠 때는 `mod attribute` 에 `add range` / `remove range` 를 씁니다.

```text
mod attribute 'MyColor' add range = 'GREEN';
mod attribute 'MyColor' remove range = 'RED';
mod attribute 'MyColor' default 'BLUE';
mod attribute 'MyDesc' multiline;
mod attribute 'MyDate' resetonclone resetonrevision;
```

::: tip 선택지 표시 이름
range 값은 저장되는 코드값입니다. 화면에 보이는 라벨은 `emxFramework.Range.속성.값` 키로 따로 정합니다. 그래서 range 값은 `Y`, `00`, `KR` 처럼 짧은 영문 코드로 두는 편이 많습니다.
:::

## type

type 은 객체의 종류입니다. 그 종류의 객체가 갖는 attribute 를 정하고, 부모 type 을 상속할 수 있습니다.

```text
add type 'MyPart'
    description 'My Part'
    derived 'Part'
    attribute 'MyColor'
    attribute 'MyWeight'
    property version value 'R2025x'
    property application value 'Framework'
    property installer value 'XX'
    property 'original name' value 'MyPart'
    property 'installed date' value '2025-01-01'
;
add property type_MyPart on program eServiceSchemaVariableMapping.tcl to type MyPart;
```

| 절 | 뜻 |
| --- | --- |
| `derived '부모타입'` | 부모 type. 부모의 attribute 를 물려받음. 보통 제품이 기본으로 제공하는(OOTB) type 을 상속함 |
| `abstract false` | `true` 면 추상 type. 이 type 의 객체는 직접 만들 수 없고, 하위 type 의 부모로만 씀 |
| `attribute '이름'` | 붙일 attribute. 보통 한 줄에 하나씩 적음 |
| `!hidden` / `nothidden` | 관리 도구의 목록에 보이게 함. 숨기려면 `hidden` |
| `trigger 이벤트 종류 프로그램 input '...'` | 이벤트가 일어날 때 실행할 프로그램(trigger). 보통 나중에 `mod type` 으로 붙임 |

`derived` 를 쓰지 않은 type 도 있습니다. 이 경우 최상위 type 이 됩니다.

### 나중에 수정하기

```text
mod type 'MyPart' add attribute 'MyNewAttr';
mod type 'MyPart' remove attribute 'MyOldAttr';
mod type 'MyPart' add trigger Delete Check emxTriggerManager input 'MyTypeDeleteCheck';
```

::: warning attribute 가 먼저 있어야 합니다
`mod type ... add attribute` 는 attribute 가 이미 있어야 성공합니다.  새 attribute 와 type 변경을 함께 반영할 때는 attribute 를 먼저 만듭니다.
:::

::: warning remove attribute
`mod type ... remove attribute` 를 하면 그 type 의 기존 객체에 있던 값도 사라지는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 운영 데이터가 있는 type 에서는 값을 먼저 옮겨 두고 실행합니다.
:::

### 상속 확인

상속 관계는 코드에서도 자주 확인합니다.

```text
print type 'MyPart' select derived dump;
print type 'MyPart' select kindof dump;
print type 'Part' select derivative dump |;
```

| select | 결과 |
| --- | --- |
| `derived` | 바로 위 부모 |
| `kindof` | 맨 위 조상 타입의 이름. `kindof[Part]` 는 `Part` 이거나 그 하위 type 이면 `TRUE` |
| `derivative` | 하위 type 전부. 하위 type 의 하위 type 도 포함함 |

객체 조회식에서는 `type.kindof[Part]` 로 "Part 이거나 그 하위 type 인가" 를 확인합니다. [MQL 조회](/schema/mql#select-표현식)

## relationship

relationship 은 두 객체를 잇는 연결의 종류입니다. from 쪽과 to 쪽에 올 수 있는 type 을 정하고, 객체를 개정하거나 복사할 때 연결을 어떻게 할지도 정합니다.

```text
add relation 'XXRelMyPartToMyDoc'
    description 'MyPart to MyDoc'
    attribute 'MySeq'
    nothidden
    from
        type        'MyPart'
        cardinality 'many'
        revision    'none'
        clone       'none'
    to
        type        'MyDoc','Document'
        cardinality 'many'
        revision    'none'
        clone       'none'
    property version value 'R2025x'
    property application value 'Framework'
    property installer value 'XX'
    property 'original name' value 'XXRelMyPartToMyDoc'
    property 'installed date' value '2025-01-01'
    ;
add property relationship_XXRelMyPartToMyDoc on program eServiceSchemaVariableMapping.tcl to relationship 'XXRelMyPartToMyDoc';
```

`add relation`, `add relationship`, `mod rel` 모두 씁니다 (줄임말).

| 절 | 뜻 |
| --- | --- |
| `attribute '이름'` | 연결이 갖는 attribute. 예: 순번, 함량 |
| `from` / `to` | 연결의 두 끝. 아래 절을 끝마다 적음 |
| `type 'A','B'` | 그 쪽에 올 수 있는 type. 쉼표로 여러 개. `'All'` 이면 전부 |
| `cardinality 'many'` / `'one'` | 그 쪽 객체가 하나인지 여럿인지. `from` 이 `one`, `to` 가 `many` 면 1:N. from 객체 하나에 to 객체를 여럿 연결하고, to 객체 하나에는 from 객체를 하나만 연결함 |
| `revision` | 그 쪽 객체를 개정할 때 연결을 어떻게 할지 |
| `clone` | 그 쪽 객체를 복사할 때 연결을 어떻게 할지. 값은 `revision` 과 같음 |

정의 확인은 `print relationship 'XXRelMyPartToMyDoc' select fromtype totype dump` 로 합니다.

### revision / clone 값

| 값 | 뜻 |
| --- | --- |
| `none` | 새 객체로 연결을 가져가지 않음 |
| `float` | 연결이 새 객체로 옮겨감. 이전 객체에는 연결이 남지 않음 |
| `replicate` | 이전 객체 연결은 그대로 두고 새 객체에도 연결을 만듦 |

### OOTB relationship 에 type 추가

OOTB 관계(`Object Route`, `Classified Item` ...)를 새 type 에서도 쓰려면 관계를 새로 만들지 않고 `from` / `to` 쪽에 type 을 추가합니다.

```text
copy relationship 'Object Route' 'Object Route_OOTB';
mod relationship 'Object Route' from add type 'MyPart';
mod relationship 'Classified Item' to add type 'MyPart';
```

결재선(`Route`)을 붙이는 `Object Route`, 분류에 넣는 `Classified Item` 을 새 type 에서 쓸 때 이렇게 합니다. 고치기 전에 [OOTB 를 고칠 때](#ootb-를-고칠-때) 를 봅니다.

## role

role 은 사용자에게 할당하는 역할입니다. 권한과 화면 노출을 사람마다 정하지 않고 role 에 정해 둡니다.

```text
add role 'XXMyEngineer'
    description 'My data create, edit'
property 'application'    value 'Framework'
property 'installed date' value '2025-01-01'
property 'installer'      value 'XX'
property 'original name'  value 'XXMyEngineer'
property 'version'        value 'R2025x'
;
add property 'role_XXMyEngineer' on program eServiceSchemaVariableMapping.tcl to role 'XXMyEngineer';
```

role 은 정의 자체는 짧고, **쓰는 곳** 이 여러 군데입니다.

| 쓰는 곳 | 형태 | 예 |
| --- | --- | --- |
| 사용자에게 할당 | `mod person 사용자 assign role 역할` / `remove assign role` | `mod person 'userA' assign role 'XXMyEngineer'` |
| 할당 확인 | `print person 사용자 select assignment dump` | |
| 화면 노출 조건 | command 의 `Access Expression` 설정 | `context.user.isassigned[XXMyEngineer]` |
| policy 권한 | `user 역할 key ... 권한목록` | [Policy 권한](/schema/policy#권한-access) |
| 보안 컨텍스트 | `ctx::역할.조직.협업 공간` | `set context ... role 'ctx::VPLMProjectLeader.Company Name.MySpace'` |

### OOTB role

policy 의 권한은 보통 아래의 OOTB role 로 적습니다. 사용자의 보안 컨텍스트가 이 role 로 이루어지기 때문입니다.

| role | 화면 이름 | 설명 |
| --- | --- | --- |
| `VPLMViewer` | 독자 (Reader) | 조회만 함 |
| `VPLMExperimenter` | 기여자 (Contributor) | 이슈나 변경 실행(Change Action)의 소유자가 될 수 있는 가장 낮은 역할 |
| `VPLMCreator` | 작성자 (Author) | 데이터를 만들고 수정함. policy 권한 규칙에 가장 많이 적음 |
| `VPLMProjectLeader` | 리더 (Leader) | 작성자가 하는 일에 더해 승인, 소유자 변경 |
| `VPLMProjectAdministrator` | 소유자 (Owner) | 협업 공간의 소유자. 객체의 소유자(`owner`)와 다른 뜻 |
| `VPLMAdmin` | 관리자 (Administrator) | 사용자, 조직, 협업 공간과 시스템 설정을 관리함 |

::: tip 직접 만든 role 과 OOTB role 나눠 쓰기
객체 권한은 policy 에서 OOTB role(`VPLMCreator`, `VPLMProjectLeader`)과 조직, 협업 공간 조건으로 정하고, 직접 만든 role 은 command 의 노출 조건(`isassigned`)과 JPO 안의 권한 검사(`context.isAssigned("XXMyEngineer")`)에 씁니다. 이렇게 나누면 "데이터를 고칠 수 있는 사람" 과 "이 메뉴를 쓰는 사람" 을 따로 바꿀 수 있습니다. 화면에 보이는 role 의 이름은 `emxFramework.Role.역할` 키에 둡니다.
:::

## property 블록

예제의 `property ...` 줄은 대부분 누가 언제 설치했는지를 남기는 정보입니다.

| property | 값 |
| --- | --- |
| `version` | 설치한 릴리스 (`R2025x`) |
| `application` | 앱 이름. 보통 `Framework` |
| `installer` | 만든 회사나 조직을 나타내는 약어. 예제에서는 `XX` |
| `original name` | 관리 객체의 이름 그대로 |
| `installed date` | 설치한 날짜 |

policy 의 `state_...` property 는 다릅니다. 상태의 심볼릭 이름이라 코드가 이 값으로 상태를 찾습니다 ([심볼릭 이름](/schema/#심볼릭-이름)).

## OOTB 를 고칠 때

| 하려는 일 | 방법 |
| --- | --- |
| 원래 정의 남기기 | 고치기 전에 `copy 종류 '원본' '원본_OOTB'` 로 사본을 만듦 |
| 고치기 | `mod` 로 필요한 부분만. 지우고 다시 만들지 않음 |
| 비슷한 것 새로 만들기 | OOTB 것을 `copy` 해 새 이름으로 만든 뒤 고침 |

::: warning 지우고 다시 만들지 않습니다
정의를 지우면 그 attribute 값이나 연결이 함께 사라지는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 데이터가 있는 정의는 `mod` 로만 고칩니다.
:::

## 새 type 을 추가할 때

위에서부터 차례로 합니다. 뒤에 만드는 정의가 앞에서 만든 정의를 가리킵니다.

| 순서 | 할 일 | 볼 곳 |
| --- | --- | --- |
| 1 | attribute 를 만들고 심볼릭 이름 등록 | [attribute](#attribute) |
| 2 | type 을 만들고 (`derived`, attribute 목록) 등록 | [type](#type) |
| 3 | policy 를 새로 만들거나 기존 policy 의 `type` 에 추가. 상태의 `state_...` property 포함 | [Policy](/schema/policy) |
| 4 | 상태별 권한. `public all` 을 그대로 둘지 결정 | [public all](/schema/policy#기본-규칙-public-all-바꾸기) |
| 5 | relationship 을 만들거나 OOTB 관계에 type 추가 | [relationship](#relationship) |
| 6 | 필요하면 트리거 | [트리거 등록](/trigger/register) |
| 7 | 이름을 자동으로 붙이려면 채번기 | [채번기](/trigger/generator) |
| 8 | 화면에 보이는 이름 (type, attribute, range, state) | [화면에 보이는 이름](/schema/#화면에-보이는-이름) |
| 9 | 화면 검색에서 찾아야 하면 색인 설정 | [설정 XML](/schema/api/server#설정-xml) |
