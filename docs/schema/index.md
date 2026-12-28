# 데이터 모델 개요 <Badge type="info" text="원본 분석" />

3DSpace 의 데이터는 두 층으로 나뉩니다. **스키마** 는 어떤 종류의 객체가 어떤 속성을 갖고, 어떤 상태를 거치며, 누가 무엇을 할 수 있는지를 정한 정의입니다. 스키마를 이루는 type, attribute, policy 같은 정의 하나하나를 **관리 객체(admin object)** 라고 합니다. **데이터** 는 그 스키마에 맞춰 실제로 만든 **업무 객체(business object)** 와 그 사이의 **연결(connection)** 입니다. 스키마는 3DSpace 의 명령 언어인 MQL 로 정의합니다.

## 두 층

| 층 | 설명 | 예 | 만드는 명령 |
| --- | --- | --- | --- |
| 스키마 (관리 객체) | 데이터의 구조와 규칙을 정한 정의 | type `Part`, attribute `Originator`, policy `EC Part`, relationship `EBOM` | `add type`, `add attribute`, `add policy` ... |
| 데이터 (업무 객체) | 스키마에 맞춰 만든 부품 하나, 문서 하나 | `Part` `P-0001` `A` | `add bus`, `mod bus` |
| 데이터 (연결) | 객체와 객체를 이은 연결 하나 | `EBOM` 연결 하나 | `connect bus`, `mod connection` |

## 관리 객체 한눈에 보기

| 관리 객체 | 설명 | 심볼릭 이름 접두어 | 문서 |
| --- | --- | --- | --- |
| attribute | 객체나 연결이 갖는 값 하나의 정의. 이름, 자료형, 기본값, 선택지(range)를 정함 | `attribute_` | [Attribute, Type ...](/schema/admin#attribute) |
| type | 객체의 종류. 그 종류의 객체가 갖는 attribute 를 정함. 부모 type 을 상속(`derived`)할 수 있음 | `type_` | [Attribute, Type ...](/schema/admin#type) |
| policy | 객체의 라이프사이클 규칙. 거치는 상태(state)와 순서, 리비전 이름, 상태별 권한을 정함 | `policy_`, 상태는 `state_` | [Policy](/schema/policy) |
| relationship | 연결의 종류. from 쪽과 to 쪽에 올 수 있는 type 을 정함. 연결도 attribute 를 가질 수 있음 | `relationship_` | [Attribute, Type ...](/schema/admin#relationship) |
| interface | 객체나 연결에 나중에 덧붙일 수 있는 attribute 묶음 | `interface_` | [interface](/schema/api/admin-schema#interface) |
| role | 사용자에게 할당하는 역할. 권한 규칙과 화면 노출 조건에서 씀 | `role_` | [Attribute, Type ...](/schema/admin#role) |
| rule | 정책, 속성, 관계, 프로그램이 함께 쓰는 권한 규칙 묶음 | `rule_` | [Policy](/schema/policy#rule) |
| vault, store, format | 객체 저장 구역, 파일 저장소, 체크인한 파일을 나눠 담는 구분 | `vault_`, `format_` | - |

trigger 는 따로 있는 관리 객체가 아닙니다. type, policy, relationship, attribute 의 정의에 붙여, 생성이나 승급(promote) 같은 이벤트가 일어날 때 실행할 프로그램을 정하는 절입니다 ([Policy 의 trigger](/schema/policy#trigger)).

command, menu, table 처럼 화면을 정하는 관리 객체는 [UI 구성 요소](/ui-components/) 에서 다룹니다.

## 관계 그림

```text
              ┌─────────────┐
              │  attribute  │  속성 (string, integer, real, date)
              └──────┬──────┘
          attribute  │  attribute
       ┌─────────────┴──────────────┐
       ▼                            ▼
┌─────────────┐   from / to   ┌──────────────┐
│    type     │◀──────────────│ relationship │
│  (derived)  │               └──────────────┘
└──────┬──────┘
       │ type 절 (이 policy 를 쓸 수 있는 type)
       ▼
┌─────────────┐  state 마다   ┌──────────────────────────┐
│   policy    │──────────────▶│ 권한: owner / public /    │
│ state 목록   │               │ user(role) / rule        │
└─────────────┘               └────────────┬─────────────┘
                                           │ user ROLE
                                     ┌─────▼─────┐
                                     │   role    │
                                     └───────────┘
```

- attribute 는 혼자서는 쓰이지 않습니다. type, relationship, interface 에 붙어야 객체나 연결이 그 값을 가집니다.
- type 과 policy 는 따로 정의합니다. policy 의 `type` 절에 그 type 이나 부모 type 이 적혀 있어야 그 type 의 객체를 그 policy 로 만들 수 있습니다.
- relationship 은 `from` 쪽과 `to` 쪽에 올 수 있는 type 을 적습니다. `'All'` 이면 아무 type 이나 됩니다.
- 기본 권한은 policy 에 적습니다. state 마다 적고, 모든 state 에 공통인 것은 `allstate` 에 적습니다. 대상은 소유자(`owner`), 모든 사용자(`public`), 특정 역할이나 사용자(`user 이름`)입니다. 객체 하나에만 권한을 더할 때는 [위임과 공유](/schema/api/access) 를 씁니다.

::: tip 정의 순서
다른 정의를 이름으로 가리키는 정의는 그 대상이 먼저 있어야 합니다. role 과 attribute → type → policy 와 relationship 순서로 만듭니다. [새 type 을 추가할 때](/schema/admin#새-type-을-추가할-때)
:::

## 업무 객체(business object) 식별

업무 객체는 **type + name + revision** 세 값으로 구별합니다 (흔히 TNR). 보통 한 vault 안에 이 셋이 모두 같은 객체는 하나뿐이지만, vault 가 다르면 같은 TNR 이 있을 수 있습니다. 같은 TNR 이 여럿일 때 TNR 로 객체를 열면 그 가운데 어느 것이 열릴지 정해져 있지 않으므로, 코드에서는 id 로 객체를 가리킵니다.

```text
add bus 'MyPart' 'MP-0000001' '1'
    policy 'MyPartPolicy'
    vault  'eService Production'
    MyAttr 'value';
```

| 값 | 설명 |
| --- | --- |
| type, name, revision | 식별자. revision 은 policy 의 `sequence` 규칙으로 정해짐 |
| policy | 이 객체가 따르는 policy. 만들 때 정함. 상태(`current`)와 권한이 이 policy 를 따름 |
| vault | 객체 정보를 나눠 담는 저장 구역. 업무 데이터는 `eService Production`, 채번기와 트리거 설정처럼 시스템이 쓰는 객체는 `eService Administration` |
| owner | 소유자. 권한 규칙의 `owner` 와 `context owner` 가 이 값을 봄 |
| current | 현재 state 이름 |
| id | 시스템이 붙이는 고유 id. 화면과 코드는 보통 이 값으로 객체를 찾음 |

name 은 보통 채번기(`eService Object Generator` / `eService Number Generator`)가 접두어 + 일련번호로 만듭니다. [채번기](/trigger/generator)

## 심볼릭 이름

**심볼릭 이름** 은 스키마의 실제 이름을 대신하는 별명입니다 (`type_Part`, `policy_ECPart` ...). 코드에서는 실제 이름 대신 심볼릭 이름으로 스키마를 찾습니다. 실제 이름이 바뀌어도 코드를 고치지 않기 위해서입니다.

스키마를 만든 뒤 아래 한 줄로 등록합니다. 이름에 공백이 있으면 심볼릭 이름에서는 공백을 뺍니다 (`EC Part` → `policy_ECPart`). 제품에 들어 있는 스키마에는 이 규칙과 다르게 등록된 것도 있습니다. 예를 들어 `policy_Document` 의 실제 이름은 `Document Release` 입니다.

```text
add property type_MyPart on program eServiceSchemaVariableMapping.tcl to type 'MyPart';
```

Java 에서는 이렇게 읽습니다.

```java
String TYPE_PART   = PropertyUtil.getSchemaProperty(context, "type_Part");
String POLICY_PART = PropertyUtil.getSchemaProperty(context, "policy_ECPart");
String REL_EBOM    = PropertyUtil.getSchemaProperty(context, "relationship_EBOM");

String stateActive = PropertyUtil.getSchemaProperty(context, "policy", policyName, "state_Active");
```

- state 는 policy 안의 property(`property state_InWork value 'In Work'`) 로 등록합니다. 그래서 policy 이름과 함께 찾습니다.
- 자주 쓰는 이름은 상수 클래스 한 곳에 모아 두면 같은 코드를 되풀이하지 않습니다. 제품이 기본으로 제공하는(OOTB) `DomainConstants` 가 이런 클래스입니다.

::: warning 등록을 빠뜨리면
`getSchemaProperty` 는 `eServiceSchemaVariableMapping.tcl` 에 붙은 property 를 보고 실제 이름을 찾습니다 ([실제 이름으로 바꾸기](/jpo/api/util/schema#실제-이름으로-바꾸기)). 등록이 없으면 코드가 실제 이름을 얻지 못하므로, 새 스키마를 만들면 `add property ... on program eServiceSchemaVariableMapping.tcl` 를 꼭 함께 실행합니다.
:::

## 화면에 보이는 이름

스키마 이름은 영어 그대로 저장되고, 화면에 보이는 이름은 `emxFrameworkStringResource_ko.properties` 같은 문자열 리소스 파일에서 가져옵니다. 키 안의 공백은 `_` 로 바꿉니다.

| 대상 | 키 형식 | 예 |
| --- | --- | --- |
| type | `emxFramework.Type.타입` | `emxFramework.Type.Part` |
| attribute | `emxFramework.Attribute.속성` | `emxFramework.Attribute.Unit_of_Measure` |
| range 값 | `emxFramework.Range.속성.값` | `emxFramework.Range.MyAttr.Y` |
| policy | `emxFramework.Policy.정책` | `emxFramework.Policy.EC_Part` |
| state | `emxFramework.State.정책.상태` | `emxFramework.State.EC_Part.Release` |
| relationship | `emxFramework.Relationship.관계` | - |
| role | `emxFramework.Role.역할`, `emxFramework.RoleDescription.역할` | - |

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [MQL 따라 하기](/schema/tutorial) | 스키마부터 객체, 연결, 조회, 목록 화면까지 한 번에 해 보는 실습 |
| [Attribute, Type, Relationship, Role](/schema/admin) | 각 객체를 만드는 MQL 과 절(clause) |
| [Policy (상태와 권한)](/schema/policy) | state, 리비전, 권한 문법, rule, trigger |
| [MQL 문법과 조회](/schema/mql) | 명령 형식, print / list / temp query / expand, 데이터 명령 |
| [MQL 명령 사양](/schema/api/) | 명령마다 문법, 절, 예, 결과 모양, 주의할 점. 조회, 데이터 바꾸기, 접속과 실행, 관리 객체 |
| [하고 싶은 일로 찾기](/schema/api/recipes) | "지금 접속한 계정 보기", "개수 세기" 처럼 할 일로 찾아 바로 복사하는 문장 모음 |
| [상황별 쿼리](/schema/api/cases) | 승급이 안 될 때, 객체가 안 보일 때, 지우기 전, 이관 뒤처럼 여러 문장을 차례로 실행하며 판단하는 방법 |
