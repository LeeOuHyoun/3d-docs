# MQL 따라 하기 <Badge type="info" text="원본 분석" />

ENOVIA 를 처음 맡은 개발자를 위한 실습입니다. 위에서부터 차례로 실행하면 스키마를 만들고, 객체를 넣고, 연결하고, 조회하고, 목록 화면까지 띄운 뒤 모두 지웁니다. 명령의 자세한 설명은 각 단계의 링크에 있습니다.

전체 스크립트: [04_tutorial.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/SchemaSample/04_tutorial.mql)

## 완성 모습

부품 아래에 부품이나 문서를 다는 작은 구조를 만듭니다.

```text
XX_TutPart  TP-0001  (RED)
   │  XX_RelTutPartToItem  (XX_TutSeq = 1)
   ▼
XX_TutPart  TP-0002  (BLUE)
   │  XX_RelTutPartToItem  (XX_TutSeq = 1)
   ▼
XX_TutDoc   TD-0001
```

| 만드는 것 | 이름 |
| --- | --- |
| attribute | `XX_TutColor`, `XX_TutSeq` |
| type | `XX_TutPart` (부품), `XX_TutDoc` (문서) |
| policy | `XX_TutPolicy`. 상태는 `In Work` → `Release` |
| relationship | `XX_RelTutPartToItem` |
| 화면 | table(목록의 열) `XX_TutPartSummary`, inquiry(목록에 나올 객체를 찾는 조회) `XX_TutPartInquiry`, command(화면을 여는 메뉴 항목) `XX_TutPartList` |

### SQL 과 비교하면

| ENOVIA | SQL 에서 비슷한 것 |
| --- | --- |
| attribute | 컬럼 정의 |
| type | 테이블 |
| 업무 객체(business object) | 행 |
| `id` | 기본 키 |
| type + name + revision | 유니크 키 (사람이 읽는 식별자) |
| relationship, connection | 연결 테이블, 그 안의 행 |
| policy | 상태 컬럼 + 상태별 권한 |
| `temp query bus` | `SELECT ... WHERE` |
| `expand bus` | 계층을 따라가는 재귀 쿼리 |

SQL 과 다른 점도 있습니다. SQL 의 컬럼은 테이블 하나에 속하지만, attribute 는 따로 정의해 두고 여러 type 과 relationship 이 함께 씁니다. type 은 부모 type 의 attribute 를 물려받습니다. 상태와 권한은 type 이 아니라 객체마다 고른 policy 가 정합니다.

## 시작하기 전에

::: warning 학습용 시험 서버에서만 실행합니다
스키마는 서버를 쓰는 모든 사람에게 바로 적용됩니다. 운영 서버나 함께 쓰는 개발 서버에서는 실행하지 않습니다.
:::

### 되돌릴 수 있는 것

명령 하나가 트랜잭션 하나입니다. 성공하면 바로 확정되어 되돌릴 수 없습니다. 여러 명령을 묶어 두면 확정하기 전까지 되돌릴 수 있습니다.

| 단계 | 되돌리는 방법 |
| --- | --- |
| 객체, 연결 (6 ~ 9 단계) | `start transaction update` 로 묶고 `abort transaction`. [6 단계](#_6-객체-만들기)에서 해 봅니다 |
| 스키마, 화면 (1 ~ 5, 10 단계) | 묶지 않고 하나씩 실행합니다. 지울 때는 [11 단계](#_11-정리) 를 씁니다 |

스키마 명령을 묶지 않는 이유는 서버가 스키마와 권한 정보를 트랜잭션이 끝날 때까지 캐시에 두고 쓰기 때문입니다. 한 트랜잭션 안에서 스키마를 바꾸고 바로 쓰면 예상과 다른 결과가 나올 수 있습니다. 자세한 내용은 [트랜잭션](/schema/api/session#트랜잭션) 에 있습니다.

### 접속하고 이름 확인하기

스키마를 만들 수 있는 관리자 계정으로 접속합니다. 비밀번호는 파일에 적지 않습니다.

```text
set context user '<사용자>' password '<비밀번호>';
```

지금 사용자와, 같은 이름이 이미 있는지 확인합니다.

```text
print context;
list attribute 'XX_Tut*';
list type 'XX_Tut*';
list policy 'XX_Tut*';
list relationship 'XX_RelTut*';
```

`list` 네 줄에 아무 이름도 나오지 않아야 합니다. 나오면 전에 하던 실습이 남은 것이니 [11 단계](#_11-정리) 로 먼저 지웁니다.

::: tip 문법이 헷갈리면
명령은 `;` 로 끝납니다. 그 전까지는 줄을 나눠도 됩니다. 공백 뒤의 `#` 은 줄 끝까지 주석이므로 `dump` 의 구분자로는 `|` 를 씁니다. 전체 문법은 `help type;` 처럼 `help` 로 봅니다. 기본 규칙은 [MQL 문법과 조회](/schema/mql#기본-규칙) 에 있습니다.
:::

## 1. attribute 만들기

객체와 연결이 가질 값을 attribute 로 먼저 정의합니다. 색은 정해진 값만 고르게 `range` 를 주고, 순번은 나중에 연결에 붙입니다.

```text
add attribute 'XX_TutColor'
    type string
    description 'Tutorial color'
    default 'RED'
    range = 'RED'
    range = 'BLUE'
    range = 'GREEN'
;
add attribute 'XX_TutSeq'
    type integer
    description 'Tutorial sequence on connection'
    default 0
;
```

확인합니다. 이름 두 개가 한 줄에 하나씩 나옵니다.

```text
list attribute 'XX_Tut*';
```

- 자료형과 절은 [attribute](/schema/admin#attribute) 에 있습니다.
- 설치 정보를 남기는 [property 블록](/schema/admin#property-블록) 은 여기서 줄였습니다.

## 2. type 만들기

attribute 를 묶어 객체의 종류를 만듭니다. attribute 가 먼저 있어야 붙일 수 있습니다.

```text
add type 'XX_TutPart'
    description 'Tutorial part'
    attribute 'XX_TutColor'
;
add type 'XX_TutDoc'
    description 'Tutorial document'
;
```

확인합니다. `XX_TutColor` 가 나옵니다.

```text
print type 'XX_TutPart' select attribute dump |;
```

실무에서는 `derived 'Part'` 처럼 제품이 기본으로 제공하는(OOTB) type 을 상속하는 일이 많습니다. 상속하면 부모의 attribute 뿐 아니라 트리거와 policy 도 따라오므로 실습에서는 상속하지 않았습니다. [type](/schema/admin#type)

## 3. policy 만들기

객체가 거칠 상태와 상태별 권한을 정합니다. `state` 를 적은 순서가 승급(promote) 순서입니다.

```text
add policy 'XX_TutPolicy'
    description 'Tutorial lifecycle'
    store 'STORE'
    type 'XX_TutPart','XX_TutDoc'
    sequence '1,2,3,...'
    format 'generic'
    state 'In Work'
        revision false version false promote false checkouthistory false
        public all
    state 'Release'
        revision true version false promote false checkouthistory false
        public all
    property state_InWork value 'In Work'
    property state_Release value 'Release'
;
```

확인합니다. `In Work|Release` 가 나옵니다.

```text
print policy 'XX_TutPolicy' select state dump |;
```

- `promote` 플래그는 승급을 허용할지가 아니라, 조건이 채워지면 **자동으로** 승급할지를 정합니다. 여기서는 9 단계에서 직접 승급하려고 `false` 로 둡니다.
- `public all` 은 모든 사용자에게 모든 권한을 줍니다. 실습이라 그대로 두지만 실무에서는 [기본 규칙을 비우고](/schema/policy#기본-규칙-public-all-바꾸기) 필요한 권한만 줍니다.

**주의**: policy 의 `type` 에 새 type 이나 그 부모 type 을 꼭 적습니다. 빠뜨리면 그 type 의 객체를 이 policy 로 만들 수 없습니다. 나중에 넣으려면 `mod policy 이름 add type 'type이름'` 을 씁니다.

## 4. relationship 만들기

두 객체를 잇는 연결의 종류를 만듭니다. from 쪽은 부품, to 쪽은 부품이나 문서입니다.

```text
add relationship 'XX_RelTutPartToItem'
    description 'Tutorial part to part or document'
    attribute 'XX_TutSeq'
    from
        type 'XX_TutPart'
        cardinality 'many' revision 'none' clone 'none'
    to
        type 'XX_TutPart','XX_TutDoc'
        cardinality 'many' revision 'none' clone 'none'
;
```

확인합니다.

```text
print relationship 'XX_RelTutPartToItem' select fromtype totype attribute dump |;
```

`revision`, `clone` 은 객체를 개정하거나 복사할 때 연결을 어떻게 할지 정합니다. `none` 은 새 객체로 가져가지 않습니다. [revision / clone 값](/schema/admin#revision-clone-값)

## 5. 심볼릭 이름 등록하기

Java 코드와 화면 정의는 실제 이름 대신 `type_XX_TutPart` 같은 심볼릭 이름으로 스키마를 찾습니다. 그 짝을 등록합니다.

```text
add property attribute_XX_TutColor on program eServiceSchemaVariableMapping.tcl to attribute XX_TutColor;
add property attribute_XX_TutSeq on program eServiceSchemaVariableMapping.tcl to attribute XX_TutSeq;
add property type_XX_TutPart on program eServiceSchemaVariableMapping.tcl to type XX_TutPart;
add property type_XX_TutDoc on program eServiceSchemaVariableMapping.tcl to type XX_TutDoc;
add property policy_XX_TutPolicy on program eServiceSchemaVariableMapping.tcl to policy XX_TutPolicy;
add property relationship_XX_RelTutPartToItem on program eServiceSchemaVariableMapping.tcl to relationship XX_RelTutPartToItem;
```

확인합니다. 값이 비어 있지 않으면 등록된 것입니다.

```text
print program eServiceSchemaVariableMapping.tcl select property[type_XX_TutPart].to dump |;
```

**주의**: 스키마를 만들 때 등록 문장까지 한 묶음으로 실행합니다. 등록을 빠뜨려도 MQL 은 정상으로 실행되므로, 화면이나 JPO 에서야 문제가 드러납니다. [심볼릭 이름](/schema/#심볼릭-이름)

## 6. 객체 만들기

이제 데이터를 넣습니다. attribute 값은 `이름 값` 을 짝으로 이어 씁니다. 적지 않은 attribute 는 기본값이 됩니다.

```text
add bus 'XX_TutPart' 'TP-0001' '1'
    policy 'XX_TutPolicy' vault 'eService Production'
    description 'Top part' XX_TutColor 'RED'
;
add bus 'XX_TutPart' 'TP-0002' '1'
    policy 'XX_TutPolicy' vault 'eService Production'
    description 'Child part' XX_TutColor 'BLUE'
;
add bus 'XX_TutDoc' 'TD-0001' '1'
    policy 'XX_TutPolicy' vault 'eService Production'
    description 'Child document'
;
```

확인합니다. 새 객체는 첫 상태에서 시작하므로 `In Work|RED` 가 나옵니다.

```text
print bus 'XX_TutPart' 'TP-0001' '1' select current attribute[XX_TutColor] dump |;
```

### 고쳤다가 되돌려 보기

색을 `BLUE` 로 바꾸고 확인한 뒤 되돌립니다. 가운데 `print` 는 `BLUE`, 마지막 `print` 는 다시 `RED` 입니다.

```text
start transaction update;
mod bus 'XX_TutPart' 'TP-0001' '1' XX_TutColor 'BLUE';
print bus 'XX_TutPart' 'TP-0001' '1' select attribute[XX_TutColor] dump;
abort transaction;
print bus 'XX_TutPart' 'TP-0001' '1' select attribute[XX_TutColor] dump;
```

`abort` 대신 `commit transaction` 을 쓰면 확정됩니다. 트랜잭션을 연 채로 두면 다른 사용자가 기다리게 되므로 바로 끝냅니다.

**주의**: 같은 `add bus` 를 두 번 실행하지 않습니다. type, name, revision 이 모두 같은 객체는 한 vault 에 하나만 만들 수 있어서, 두 번째는 만들어지지 않습니다. [add bus](/schema/api/bus#add-bus)

## 7. 연결하기

`A relationship R to B` 는 A 가 from 쪽, B 가 to 쪽입니다. 끝에 연결의 attribute 값을 적습니다.

```text
connect bus 'XX_TutPart' 'TP-0001' '1'
    relationship 'XX_RelTutPartToItem' to 'XX_TutPart' 'TP-0002' '1'
    XX_TutSeq '1'
;
connect bus 'XX_TutPart' 'TP-0002' '1'
    relationship 'XX_RelTutPartToItem' to 'XX_TutDoc' 'TD-0001' '1'
    XX_TutSeq '1'
;
```

확인합니다. `TP-0002` 가 나옵니다.

```text
print bus 'XX_TutPart' 'TP-0001' '1' select from[XX_RelTutPartToItem].to.name dump |;
```

**주의**: 방향을 확인하고 적습니다. 문서는 to 쪽에만 올 수 있으므로, 문서에서 시작할 때는 `to` 대신 `from` 을 씁니다. [방향](/schema/api/connection#방향)

## 8. 조회하기

### 조건으로 찾기

`temp query bus` 는 여러 객체를 찾습니다. 이름과 리비전 자리의 `*` 는 전부라는 뜻입니다.

```text
temp query bus 'XX_TutPart' '*' '*'
    where "attribute[XX_TutColor] == 'RED'"
    select current dump |;
```

```text
XX_TutPart|TP-0001|1|In Work
```

앞 세 열은 언제나 type, name, revision 이고 `select` 값은 네 번째 열부터입니다. 개수만 필요하면 `eval expr` 를 씁니다. 결과는 숫자 `2` 입니다.

```text
eval expr 'count TRUE' on temp query bus 'XX_TutPart' '*' '*' where "current == 'In Work'";
```

### 연결 따라 전개하기

`expand bus` 는 한 객체에서 시작해 연결을 따라갑니다. `from` 을 쓰면 자식을 찾고, `to` 를 쓰면 부모를 찾습니다.

```text
expand bus 'XX_TutPart' 'TP-0001' '1'
    from relationship 'XX_RelTutPartToItem' recurse to all
    select bus current
    select rel attribute[XX_TutSeq]
    dump |;
```

```text
1|XX_RelTutPartToItem|to|XX_TutPart|TP-0002|1|In Work|1
2|XX_RelTutPartToItem|to|XX_TutDoc|TD-0001|1|In Work|1
```

열은 단계, 관계, 방향, type, name, revision, `select bus` 값, `select rel` 값 순서입니다. 방향은 나온 객체가 연결의 어느 쪽인지입니다. 자식은 연결의 to 쪽이라 `to` 로 나옵니다. 단계 1 은 시작 객체가 아니라 바로 아래 객체입니다. [expand bus 의 결과](/schema/api/expand#결과)

**주의**: `In Work` 처럼 공백이 있는 값은 작은따옴표로 감쌉니다. 식 전체는 큰따옴표로, 값은 작은따옴표로 감싸는 습관을 들입니다. [where 식](/schema/api/where#기본-형태)

## 9. 상태 바꾸기

부품 `TP-0002` 는 `Release` 로 승급(promote, 화면에는 "승격")해 두고, 문서는 승급했다가 다시 강등(demote)합니다.

```text
promote bus 'XX_TutPart' 'TP-0002' '1';
promote bus 'XX_TutDoc' 'TD-0001' '1';
demote bus 'XX_TutDoc' 'TD-0001' '1';
```

확인합니다. 차례로 `Release`, `In Work` 입니다.

```text
print bus 'XX_TutPart' 'TP-0002' '1' select current dump;
print bus 'XX_TutDoc' 'TD-0001' '1' select current dump;
```

승급은 한 번에 한 단계씩만 합니다. 실제 업무 policy 에는 조건을 확인하는 트리거가 있어서, 조건이 맞지 않으면 승급이 막힙니다. [라이프사이클과 promote](/trigger/lifecycle)

## 10. 목록 화면 만들기

목록 화면은 세 가지를 만들어 엮습니다. **table** 은 열을 정하고, **inquiry** 는 행이 될 객체를 찾고, **command** 는 화면을 여는 링크입니다. 행을 JPO 로 만드는 경우가 더 많지만, 여기서는 8 단계의 `temp query` 를 그대로 쓰는 inquiry 로 Java 없이 만듭니다.

### 열: table

`attribute_XX_TutColor` 는 5 단계에서 등록한 심볼릭 이름입니다.

```text
add table 'XX_TutPartSummary' system
    column
        name 'Name'
        label 'emxFramework.Basic.Name'
        businessobject 'name'
        setting 'Registered Suite' 'Framework' setting 'Field Type' 'basic'
    column
        name 'Color'
        label 'Color'
        businessobject '$<attribute[attribute_XX_TutColor].value>'
        setting 'Registered Suite' 'Framework' setting 'Field Type' 'attribute'
        setting 'Admin Type' 'attribute_XX_TutColor'
    column
        name 'State'
        label 'emxFramework.Basic.State'
        businessobject 'current'
        setting 'Registered Suite' 'Framework' setting 'Field Type' 'basic'
        setting 'Admin Type' 'State'
;
add property table_XX_TutPartSummary on program eServiceSchemaVariableMapping.tcl to table XX_TutPartSummary system;
```

### 행: inquiry

```text
add inquiry 'XX_TutPartInquiry'
    code 'temp query bus ${TUT_TYPE} * * select id dump |'
    argument TUT_TYPE type_XX_TutPart
    pattern '*|*|*|${OID}'
    format '${OID}'
;
add property inquiry_XX_TutPartInquiry on program eServiceSchemaVariableMapping.tcl to inquiry XX_TutPartInquiry;
```

| 절 | 뜻 |
| --- | --- |
| `code` | 실행할 MQL |
| `argument` | `${TUT_TYPE}` 자리에 넣을 값. 심볼릭 이름은 목록 화면이 실제 이름으로 바꿔 넣음. MQL 에서 바로 실행하면 바뀌지 않음 |
| `pattern` | 결과 한 행을 읽는 형식. 앞 세 열(type, name, revision)은 버리고 네 번째 열을 `OID` 로 받음 |
| `format` | 화면에 전달할 값. 객체 id |

### 여는 링크: command

command 를 만들어 이미 있는 메뉴에 넣습니다. `PMCMyDesk` 는 OOTB 메뉴입니다. 쓰는 앱에 이 메뉴가 없으면 `list menu '*MyDesk';` 로 다른 메뉴를 고르고, 정리할 때도 같은 이름을 씁니다.

```text
add command 'XX_TutPartList'
    description 'Tutorial part list'
    label 'Tutorial Parts'
    href '${COMMON_DIR}/emxIndentedTable.jsp?table=XX_TutPartSummary&inquiry=XX_TutPartInquiry&selection=none&sortColumnName=Name&sortDirection=ascending'
    setting 'Registered Suite' 'Framework'
    setting 'Target Location' 'content'
;
add property command_XX_TutPartList on program eServiceSchemaVariableMapping.tcl to command XX_TutPartList;
mod menu 'PMCMyDesk' add command 'XX_TutPartList';
```

확인합니다. `menu` 의 하위 목록에 `XX_TutPartList` 가 있어야 합니다.

```text
print menu 'PMCMyDesk' select child dump |;
```

화면 정의는 서버가 캐시에 두고 쓰므로 [Reload Cache](/deploy/#reload-cache) 를 실행한 뒤 다시 접속합니다. 메뉴에서 `Tutorial Parts` 를 누르면 부품 두 개가 보입니다. <Badge type="danger" text="검증 필요" />

- `Color`, `Tutorial Parts` 는 문자열 키가 아니라 화면에 보일 텍스트를 바로 적은 것입니다. 그 이름의 키가 없으면 적은 텍스트가 그대로 나옵니다. 실무에서는 [문자열 리소스](/properties/string-resource) 키를 씁니다.
- 실무에서 OOTB 메뉴를 고칠 때는 먼저 `copy` 로 원본을 남깁니다. [OOTB 를 고칠 때](/schema/admin#ootb-를-고칠-때)
- 열과 링크의 설정은 [table](/ui-components/table), [command, menu](/ui-components/command-menu) 에 있습니다.

## 11. 정리

만든 순서의 반대로 지웁니다. 다른 것을 가리키는 쪽을 먼저 지우고, 가리켜지는 쪽을 나중에 지웁니다.

아래 명령은 되돌릴 수 없으니 `XX_` 로 시작하는 실습 이름인지 보고 실행합니다. 먼저 화면을 지웁니다.

```text
mod menu 'PMCMyDesk' remove command 'XX_TutPartList';
del command 'XX_TutPartList';
del inquiry 'XX_TutPartInquiry';
del table 'XX_TutPartSummary' system;
```

연결을 해제하고 객체를 지웁니다.

```text
disconnect bus 'XX_TutPart' 'TP-0002' '1' relationship 'XX_RelTutPartToItem' to 'XX_TutDoc' 'TD-0001' '1';
disconnect bus 'XX_TutPart' 'TP-0001' '1' relationship 'XX_RelTutPartToItem' to 'XX_TutPart' 'TP-0002' '1';
del bus 'XX_TutDoc' 'TD-0001' '1';
del bus 'XX_TutPart' 'TP-0002' '1';
del bus 'XX_TutPart' 'TP-0001' '1';
```

스키마를 지우기 전에 남은 객체가 없는지 봅니다. 아무것도 나오지 않아야 합니다.

```text
temp query bus 'XX_TutPart,XX_TutDoc' '*' '*' select id dump |;
```

스키마를 지웁니다.

```text
del relationship 'XX_RelTutPartToItem';
del policy 'XX_TutPolicy';
del type 'XX_TutDoc';
del type 'XX_TutPart';
del attribute 'XX_TutSeq';
del attribute 'XX_TutColor';
```

[접속하고 이름 확인하기](#접속하고-이름-확인하기) 의 `list` 를 다시 실행해 남은 이름이 없는지 봅니다. 5 단계의 `print program` 도 다시 실행합니다. 심볼릭 이름 등록은 대상을 지울 때 함께 없어지는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 끝나면 Reload Cache 를 한 번 더 실행합니다.

## 다음에 볼 것

- [상황별 쿼리](/schema/api/cases) : 문제가 생겼을 때 차례로 실행해 볼 문장
- [Policy](/schema/policy) : 상태별 권한 설계
- [채번기](/trigger/generator) : 이름을 자동으로 붙이는 방법
- [서버 반영 절차](/deploy/) : 만든 정의를 서버에 넣는 순서
- [MQL 명령 사양](/schema/api/) : 명령별 절과 결과 모양
- [하고 싶은 일로 찾기](/schema/api/recipes) : 바로 복사해 쓸 문장
