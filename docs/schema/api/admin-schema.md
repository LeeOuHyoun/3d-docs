# 스키마 (attribute, type, relationship …) <Badge type="info" text="원본 분석" />

데이터의 틀을 만드는 문장입니다. 찾기, 읽기, 복사, 지우기처럼 모든 종류에 같은 것은 [관리 객체 공통](/schema/api/admin) 에 있고, 여기서는 종류마다 다른 절을 다룹니다. 처음 만들어 보는 경우에는 [스키마 만들기](/schema/admin) 를 먼저 봅니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 속성 만들기 | `add attribute 'MyColor' type string default 'RED' range = 'RED' range = 'BLUE';` |
| 선택지 더하기 | `modify attribute 'MyColor' add range = 'GREEN';` |
| 선택지 읽기 | <code>print attribute 'MyColor' select range dump &#124;;</code> |
| 타입 만들기 | `add type 'MyPart' derived 'Part' attribute 'MyColor';` |
| 타입에 속성 붙이기 | `modify type 'MyPart' add attribute 'MyWeight';` |
| 타입에 트리거 걸기 | `modify type 'MyPart' add trigger delete check emxTriggerManager input 'MyPartDeleteCheck';` |
| 관계의 끝에 타입 더하기 | `modify relationship 'EBOM' to add type 'MyPart';` |
| 이 속성을 쓰는 타입 찾기 | `list type * where "attribute == 'MyColor'" select name dump;` |
| 하위 타입 모두 보기 | <code>print type 'Part' select derivative dump &#124;;</code> |

## attribute

객체나 연결이 갖는 값 하나의 정의입니다. 이름, 자료형, 기본값, 고를 수 있는 값을 정합니다. 만든 뒤 타입, 관계, 인터페이스에 붙여야 쓸 수 있습니다.

**문법**

```text
add attribute 이름
    type {string | integer | real | boolean | date | timestamp | binary}
    [description '설명'] [default '값']
    [range 연산자 '값' ...] [range between '값1' inclusive '값2' inclusive]
    [multiline | notmultiline] [multivalue | notmultivalue] [rangevalue | notrangevalue]
    [maxlength 숫자]
    [resetonclone | notresetonclone] [resetonrevision | notresetonrevision]
    [dimension 단위종류] [owner {type | relationship | interface} 이름]
    [rule 규칙] [trigger modify {check | override | action} 프로그램 [input '값']]
    [hidden | nothidden] [property 이름 [value '값']];
```

**절**

| 절 | 뜻 |
| --- | --- |
| `type` | 자료형. 만든 뒤에는 바꿀 수 없는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `default` | 새 객체의 첫 값 |
| `range` | 넣을 수 있는 값. 여러 번 적음. 아래 표 |
| `multiline` | 여러 줄 입력. `string` 에만 |
| `multivalue` | 값을 여러 개 담음 |
| `rangevalue` | 값 하나에 최솟값과 최댓값을 함께 담음(구간 값) |
| `maxlength` | 최대 글자 수. `string` 에만. `0` 은 제한 없음 |
| `resetonclone` | 복사한 객체에서 기본값으로 되돌림 |
| `resetonrevision` | 새 리비전에서 기본값으로 되돌림 |
| `dimension` | 단위 종류. `integer`, `real` 에만. [dimension](#dimension) |
| `owner` | 이 타입(관계, 인터페이스)에 딸린 속성으로 만듦. 아래 설명 |
| `rule` | 읽고 고치는 권한을 [rule](/schema/api/admin-policy#rule) 로 정함 |
| `trigger modify` | 값이 바뀔 때 실행할 프로그램 |

**자료형**

| 자료형 | 값 | 메모 |
| --- | --- | --- |
| `string` | 문자열 | 가장 많이 씀 |
| `integer`, `real` | 정수, 실수 | 단위를 붙일 수 있음 |
| `boolean` | `TRUE` / `FALSE` | |
| `date`, `timestamp` | 날짜와 시각 | 둘의 정밀도 차이는 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `binary` | 바이너리 | 화면에서 다루지 않음 |

**range 연산자**

| 형태 | 허용하는 값 |
| --- | --- |
| `range = 'RED'` | 이 값. 여러 번 적으면 선택 목록이 됨 |
| `range != 'NONE'` | 이 값만 빼고 |
| `range < 10` `<=` `>` `>=` | 크기 비교 |
| `range between 1 inclusive 10 inclusive` | 두 값 사이. 끝값을 빼려면 `exclusive` <Badge type="danger" text="검증 필요" /> |
| `range match 'A*'` `!match` | 패턴에 맞는 것 / 맞지 않는 것. [where 의 match](/schema/api/where#문자열-패턴) 처럼 대소문자를 가리는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `range smatch 'A*'` `!smatch` | 위와 같고 대소문자를 가리지 않는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `range program 프로그램` | 프로그램이 만들어 주는 선택 목록 |

`=` 은 `equal` 로도 씁니다. 화면의 콤보에는 `=` 로 적은 값이 나옵니다.

**예**

```text
add attribute 'MyColor'
    type string
    description 'Color code'
    default 'RED'
    range = 'RED'
    range = 'BLUE'
    resetonclone
    property version value 'R2025x';

add attribute 'MyWeight' type real default 0 range >= 0;

add attribute 'MyRemark' type string default '' multiline maxlength 2000;
```

고칠 때는 `range` 에 `add`, `remove` 를 붙이고 나머지는 그대로 다시 적습니다.

```text
modify attribute 'MyColor' add range = 'GREEN';
modify attribute 'MyColor' remove range = 'RED' default 'BLUE';
modify attribute 'MyRemark' notmultiline;
modify attribute 'MyWeight' dimension 'MassDimension';
modify attribute 'MyWeight' remove dimension 'MassDimension';
modify attribute 'MyColor' add trigger modify action emxTriggerManager input 'MyColorModifyAction';
modify attribute 'MyColor' remove trigger modify action;
modify attribute 'MyColor' name 'MyColorCode';
```

**결과**

```text
print attribute 'MyColor' select type default range dump |;
string|RED|= RED|= BLUE
```

`range` 는 연산자까지 함께 옵니다. 값만 쓰려면 앞의 `= ` 를 떼어 냅니다. 구간은 `between 1 inclusive 10 inclusive` 로 나옵니다.

**딸린 속성**

`owner` 를 적으면 그 타입에만 속하는 속성이 되고, 실제 이름이 `MyPart.MyGrade` 가 됩니다. 다른 타입에 같은 이름의 속성이 있어도 부딪히지 않습니다.

```text
add attribute 'MyGrade' type string owner type 'MyPart';
print attribute 'MyPart.MyGrade' select owner type dump |;
print type 'MyPart' select attribute.name attribute.owner dump |;
delete attribute 'MyPart.MyGrade';
```

- 객체의 값을 읽을 때도 긴 이름을 씁니다: `attribute[MyPart.MyGrade]`.
- `print type ... select attribute` 는 짧은 이름을 반환합니다. 그 이름으로 `print attribute` 를 하면 실패하므로 `attribute.owner` 를 함께 읽어 긴 이름을 만듭니다.

**주의**

- **`range` 에서 선택지를 빼기 전에 그 값이 든 객체를 먼저 찾습니다.** 선택지를 빼도 이미 저장된 값은 그대로 남습니다: `temp query bus 'MyPart' * * where "attribute[MyColor] == 'RED'" select id dump;`
- **기본값은 `range` 안의 값으로 정합니다.** 기본값으로 쓰던 선택지를 뺄 때는 `default` 를 같은 문장에서 바꿉니다. <Badge type="danger" text="검증 필요" />
- **`default` 를 바꿨으면 이미 있는 객체의 값은 따로 고칩니다.** 이미 있는 객체의 값은 바뀌지 않습니다. <Badge type="danger" text="검증 필요" />
- OOTB 속성의 자료형, 선택지, 기본값은 바꾸지 않습니다. 필요한 속성은 새로 만듭니다.

## dimension

같은 종류의 단위를 모은 묶음입니다. 예를 들어 무게의 `kg`, `g` 입니다. 숫자 속성에 붙입니다. 값은 기준 단위 하나로 저장하고, 화면과 `select` 에서 다른 단위로 환산해 봅니다.

**문법**

```text
add dimension 이름 [description '설명']
    unit '단위' [label '라벨'] [multiplier 배수] [offset 더할값] [default] ...;

modify dimension 이름
    [add unit '단위' [label '라벨'] [multiplier 배수] [offset 더할값]]
    [modify unit '단위' {label '라벨' | multiplier 배수 | offset 더할값 | description '설명'}]
    [remove unit '단위'];
```

| 절 | 뜻 |
| --- | --- |
| `unit` | 단위 이름. 여러 번 적음 |
| `label` | 화면에 보일 이름 |
| `multiplier`, `offset` | 기준 단위로 바꿀 때 곱할 값, 더할 값 <Badge type="danger" text="검증 필요" /> |
| `default` | 기준 단위. 데이터베이스에는 이 단위로 저장함 |

**예**

```text
add dimension 'MyMass'
    unit 'kg' label 'kg' multiplier 1 offset 0 default
    unit 'g' label 'g' multiplier 0.001 offset 0;
modify dimension 'MyMass' add unit 'ton' label 'ton' multiplier 1000 offset 0;
modify attribute 'MyWeight' dimension 'MyMass';
print dimension 'MyMass' select unit dump |;
print dimension 'MyMass' select unit[g].multiplier unit[g].offset dump |;
print attribute 'MyWeight' select dimension dimension.unit dump |;
```

`add dimension` 에 단위를 함께 적는 형식은 아직 실행해 보지 못했습니다. <Badge type="danger" text="검증 필요" /> 안 되면 이름만 먼저 만들고 `modify dimension ... add unit` 으로 넣습니다.

**주의**

- 데이터가 쌓인 뒤에는 배수나 기준 단위를 바꾸지 않습니다. 저장된 값의 뜻이 달라집니다. 새 단위를 더하는 것만 합니다.

## type

객체의 종류입니다. 그 종류의 객체가 갖는 속성을 정합니다. 부모 타입이 있으면 부모의 속성, 트리거, 쓸 수 있는 정책, 이을 수 있는 관계를 물려받습니다.

**문법**

```text
add type 이름
    [description '설명'] [derived 부모] [abstract {true | false}]
    [attribute 속성 ...] [method 프로그램]
    [trigger 이벤트 {check | override | action} 프로그램 [input '값']]
    [lowobjectcount {true | false}] [composed | notcomposed] [sparse {true | false}]
    [rule 규칙] [hidden | nothidden] [property 이름 [value '값']];
```

**절**

| 절 | 뜻 |
| --- | --- |
| `derived` | 부모 타입. 빼면 맨 위 타입 |
| `abstract true` | 추상 타입. 객체를 직접 만들 수 없고, 하위 타입의 부모로만 씀 |
| `attribute` | 붙일 속성. 쉼표로 이어도 됨 |
| `method` | 이 타입의 객체에 [execute bus](/schema/api/program#execute-program) 로 실행할 수 있게 등록하는 프로그램 |
| `trigger` | 이벤트가 일어날 때 실행할 프로그램. 아래 표 |
| `lowobjectcount`, `composed`, `sparse` | 서버가 객체를 저장하고 다루는 방식을 바꾸는 설정. 하나하나의 뜻은 확인하지 못함. 직접 만드는 타입에서는 적지 않습니다 |

**고칠 때**

```text
modify type 이름
    [add attribute 속성 | remove attribute 속성]
    [derived 부모 | remove derived]
    [add trigger 이벤트 종류 프로그램 [input '값'] | remove trigger 이벤트 종류]
    [add method 프로그램 | remove method 프로그램]
    [name 새이름] [description '설명'] [abstract {true | false}] ...;
```

**예**

```text
add type 'MyPart' description 'My Part' derived 'Part' attribute 'MyColor' attribute 'MyWeight';
modify type 'MyPart' add attribute 'MyRemark' add attribute 'MyGrade';
modify type 'MyPart' remove attribute 'MyRemark';
modify type 'MyPart' add trigger create action emxTriggerManager input 'MyPartCreateAction';
modify type 'MyPart' remove trigger create action;
```

**트리거 이벤트**

| 분류 | 이벤트 |
| --- | --- |
| 만들고 지움 | `create` `copy` `delete` `revision` `batchclone` `batchrevise` |
| 값이 바뀜 | `modifyattribute` `modifydescription` `modify` |
| 이름, 소유자, 정책 같은 기본 정보가 바뀜 | `changename` `changeowner` `changepolicy` `changetype` `changevault` |
| 이어짐 | `connect` `disconnect` |
| 파일 | `checkin` `checkout` `removefile` `lock` `unlock` |
| 그 밖 | `addinterface` `removeinterface` `grant` `revoke` |
| 모아서 한 번 | `transaction` |

- 종류는 `check`(실행 전 검사, 실패하면 막음), `override`(기본 동작을 대신함), `action`(실행 후 처리)입니다. 종료 값에 따라 달라지는 것은 [정책의 trigger](/schema/api/admin-policy#trigger) 에 있습니다.
- `modify` 와 `transaction` 은 `action` 만 되고 JPO 만 호출할 수 있습니다. 트랜잭션이 끝난 뒤에 호출되므로 여기서 실패해도 앞의 일은 되돌아가지 않습니다. `modify` 는 객체마다 한 번, `transaction` 은 바뀐 것을 모두 모아 한 번입니다.
- 속성 하나가 바뀔 때만 호출하려면 타입의 `modifyattribute` 가 아니라 속성의 `trigger modify` 를 씁니다.
- 상태가 바뀔 때의 트리거는 타입이 아니라 [정책](/schema/api/admin-policy#trigger) 에 겁니다.
- 자식에 같은 이벤트의 트리거를 걸면 부모 것 대신 자식 것만 호출됩니다. 부모의 트리거도 실행해야 하면 `input` 에 부모 쪽 이름을 함께 적습니다. `input` 에는 여러 이름을 공백으로 이어 적을 수 있습니다.

```text
modify type 'MyPart' add trigger create action emxTriggerManager input 'TypePartCreateAction MyPartCreateAction';
```

**조회**

| 항목 | 값 |
| --- | --- |
| `derived` | 바로 위 부모 |
| `kindof` | 맨 위 타입의 이름. `kindof[Part]` 는 `Part` 이거나 그 하위 타입이면 `TRUE` |
| `immediatederivative` / `derivative` | 바로 아래 타입 / 하위 타입 모두 |
| `immediateattribute` / `attribute` | 직접 붙인 속성 / 물려받은 것까지 |
| `immediatetrigger` / `trigger` | 직접 건 트리거 / 물려받은 것까지 |
| `policy` | 쓸 수 있는 정책 |
| `abstract` | 추상 타입인지 |

```text
print type 'MyPart' select kindof[Part] abstract dump |;
TRUE|FALSE
print type 'MyPart' select immediatetrigger dump |;
CreateAction:emxTriggerManager(MyPartCreateAction)
list type 'My*' select name immediateattribute[MyColor] dump;
MyDoc,FALSE
MyPart,TRUE
```

**주의**

- **`remove attribute` 를 하기 전에 그 속성의 값을 따로 저장해 둡니다.** 그 타입의 객체에 있던 값도 사라지는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- 새 타입이나 그 부모 타입을 정책에 넣습니다. 그래야 객체를 만들 수 있습니다: `modify policy 'MyPartPolicy' add type 'MyPart';` 부모 타입이 이미 들어 있으면 그 정책을 자식도 쓸 수 있습니다.
- 타입을 지우기 전에 객체 개수부터 봅니다. 객체가 있는 타입은 지울 수 없습니다. <Badge type="danger" text="검증 필요" /> `eval expr 'count TRUE' on temp query bus 'MyPart' * *;`

## relationship

두 객체를 잇는 연결의 종류입니다. 양 끝(`from`, `to`)마다 무엇을 이을 수 있는지, 객체를 개정하거나 복사할 때 연결을 어떻게 할지 정합니다.

**문법**

```text
add relationship 이름
    [description '설명'] [derived 부모] [abstract {true | false}]
    [attribute 속성 ...]
    [preventduplicates | notpreventduplicates]
    [compositional | notcompositional] [dynamic {true | false}] [sparse {true | false}]
    from 끝절 ...
    to 끝절 ...
    [trigger 이벤트 {check | override | action} 프로그램 [input '값']]
    [rule 규칙] [hidden | nothidden] [property 이름 [value '값']];

끝절:
    type {타입,... | all}   relationship {관계,... | all}   meaning '뜻'
    cardinality {one | many}
    revision {none | float | replicate}   clone {none | float | replicate}
    propagatemodify | notpropagatemodify
    propagateconnection | notpropagateconnection
```

**절**

| 절 | 뜻 |
| --- | --- |
| `type` | 이 끝에 올 수 있는 타입. 하위 타입도 됨. `all` 이면 모두 |
| `relationship` | 이 끝에 객체 대신 **다른 연결** 이 올 때 그 관계 이름 |
| `meaning` | 이 끝의 객체가 관계에서 맡는 역할을 적는 설명. 예: `has document` |
| `cardinality` | 그 쪽에 올 수 있는 객체 수. `one`(`1`)은 하나, `many`(`n`)는 여럿. 예: `from` 이 `one`, `to` 가 `many` 면 from 객체 하나에 to 객체 여럿 |
| `revision` | 이 끝의 객체를 개정할 때 연결을 어떻게 할지. 아래 표 |
| `clone` | 이 끝의 객체를 복사할 때 연결을 어떻게 할지. 아래 표 |
| `propagatemodify` | 연결의 속성이 바뀌면 이 끝 객체의 수정 일시도 바꿈. 적지 않으면 꺼짐 |
| `propagateconnection` | 연결하거나 연결을 해제할 때 이 끝 객체의 수정 일시도 바꿈. 적지 않으면 켜짐 |
| `preventduplicates` | 같은 두 객체를 같은 방향으로 두 번 잇지 못하게 함 |
| `compositional`, `dynamic`, `sparse` | 서버가 연결을 저장하고 다루는 방식을 바꾸는 설정. 하나하나의 뜻은 확인하지 못함. 보통 적지 않습니다 |

| 값 | 개정하거나 복사할 때 연결은 |
| --- | --- |
| `none` | 원래 객체에 그대로 남고, 새 객체에는 없음 |
| `float` | 새 객체로 옮겨 감 |
| `replicate` | 원래 것은 남고 새 객체에도 하나 더 생김 |

**예**

```text
add relationship 'XXRelMyPartToMyDoc'
    description 'Part and its document'
    attribute 'MySeq'
    preventduplicates
    from type 'MyPart' meaning 'has document' cardinality many revision replicate clone none
    to type 'MyDoc' meaning 'describes' cardinality many revision float clone none;
```

끝을 고칠 때는 `from`, `to` 를 먼저 적습니다.

```text
modify relationship 'EBOM' to add type 'MyPart';
modify relationship 'EBOM' from add type 'MyPart' to add type 'MyPart';
modify relationship 'XXRelMyPartToMyDoc' to remove type 'MyDoc';
modify relationship 'XXRelMyPartToMyDoc' from revision float cardinality one;
modify relationship 'XXRelMyPartToMyDoc' add attribute 'MyRemark' remove attribute 'MySeq';
modify relationship 'XXRelMyPartToMyDoc' notpreventduplicates;
modify relationship 'XXRelMyPartToMyDoc' add trigger create check emxTriggerManager input 'MyRelCreateCheck';
```

관계에 거는 이벤트는 `create`(연결할 때), `delete`(연결을 해제할 때), `modifyattribute`, `modify`, `modifyfrom` · `modifyto`(한쪽 끝을 다른 객체로 바꿀 때), `freeze`, `thaw`, `transaction` 입니다. 종류와 규칙은 [type](#type) 과 같습니다.

**결과**

```text
print relationship 'XXRelMyPartToMyDoc' select fromtype totype attribute dump |;
MyPart|MyDoc|MySeq
```

`select` 없이 읽으면 끝마다 이렇게 나옵니다.

```text
  from
    type MyPart
    relationship none
    meaning has document
    revision replicate
    clone none
    cardinality many
    propagate modify false
    propagate connection true
```

**주의**

- `type` 에는 필요한 타입만 적습니다. `all` 로 정하면 `select fromtype` 이 모든 타입의 이름을 늘어놓아 느립니다.
- `preventduplicates` 를 켜기 전에 이미 중복된 연결을 정리합니다. 켜도 있던 것은 남습니다. <Badge type="danger" text="검증 필요" />
- `to` 가 `cardinality one` 이면 from 객체 하나에 to 객체를 하나만 연결할 수 있습니다. 하나 더 연결하면 오류가 납니다. <Badge type="danger" text="검증 필요" />
- `revision` 과 `clone` 은 어느 쪽 객체의 규칙인지 확인하고 적습니다. `from` 의 `revision` 은 **from 쪽 객체** 를 개정할 때의 규칙입니다.

연결을 만들고 고치는 문장은 [연결](/schema/api/connection) 에 있습니다.

## interface

객체나 연결에 나중에 덧붙이는 속성 묶음입니다. 타입을 바꾸지 않고 몇몇 객체에만 속성을 더할 때 씁니다. 분류(Classification)가 이 방식입니다.

**문법**

```text
add interface 이름
    [description '설명'] [derived 부모,...] [abstract {true | false}]
    [attribute 속성 ...]
    [type {타입,... | all}] [relationship {관계,... | all}]
    [hidden | nothidden] [property 이름 [value '값']];

modify interface 이름
    [add | remove] {attribute 속성 | type 타입 | relationship 관계}
    [derived 부모,... | remove derived] [name 새이름] [description '설명'];
```

| 절 | 뜻 |
| --- | --- |
| `derived` | 부모 인터페이스. **여럿** 을 적을 수 있음 |
| `type` | 이 인터페이스를 붙일 수 있는 타입 |
| `relationship` | 이 인터페이스를 붙일 수 있는 관계 |

**예**

```text
add interface 'MyPaintInfo' attribute 'MyColor' type 'MyPart';
modify interface 'MyPaintInfo' add attribute 'MyRemark' add type 'MyDoc';
copy interface 'MyPaintInfo' 'MyCoatInfo' description 'Coating';
print interface 'MyPaintInfo' select type attribute derived dump |;
list interface * where "(type == 'MyPart' || type == 'all') && !hidden" select name dump;
delete interface 'MyCoatInfo';
```

| 항목 | 값 |
| --- | --- |
| `derived` / `allparents` | 바로 위 / 위 모두 |
| `immediatederivative` / `derivative` | 바로 아래 / 아래 모두 |
| `type`, `relationship`, `attribute` | 붙일 수 있는 곳, 가진 속성 |

객체에 붙이고 떼는 것은 `modify bus 객체 add interface 'MyPaintInfo';` 입니다 ([객체의 인터페이스](/schema/api/bus#인터페이스)). 떼면 그 속성의 값도 함께 사라집니다. <Badge type="danger" text="검증 필요" />

## uniquekey

속성 값이 겹치지 않게 막는 제약입니다. 만든 뒤 **켜야** 막기 시작합니다.

**문법**

```text
add uniquekey 이름 {type 타입 | relationship 관계} [interface 인터페이스]
    [global | notglobal] [description '설명']
    {attribute 속성,... | field 항목 [size 숫자] ...};
modify uniquekey 이름 [add | remove] {field 항목 | type 타입};
enable uniquekey 이름;
disable uniquekey 이름;
```

| 절 | 뜻 |
| --- | --- |
| `attribute` | 겹치면 안 되는 속성 |
| `field` | 속성뿐 아니라 `name`, `owner` 같은 기본 항목도 넣을 때 <Badge type="danger" text="검증 필요" />. 속성은 `field attribute[MyCode]` 형식으로 적음 |
| `size` | 앞에서 몇 글자까지 볼지 <Badge type="danger" text="검증 필요" /> |
| `global` | vault 를 가리지 않고 전체에서 겹치지 않게 함 <Badge type="danger" text="검증 필요" /> |

**예**

```text
add uniquekey 'MyPartCodeKey' type 'MyPart' description 'code must be unique' attribute 'MyCode' global;
enable uniquekey 'MyPartCodeKey';
print uniquekey 'MyPartCodeKey';
disable uniquekey 'MyPartCodeKey';
delete uniquekey 'MyPartCodeKey';
```

**주의**

- 켜기 전에 이미 겹친 값을 찾아 고치고, 쓰는 사람이 적은 때에 켭니다. 겹친 값이 있으면 켤 때 실패하고, 객체가 많으면 오래 걸리는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

### index

겹침을 막지 않고 **찾는 속도만** 높이는 것은 `index` 입니다. 자주 `where` 에 쓰는 속성에 만듭니다.

```text
add index 'MyPartIndex' attribute 'MyColor','MyWeight';
enable index 'MyPartIndex';
list index *;
delete index 'MyPartIndex';
```

`unique` 를 붙이면 겹침도 막습니다. `enable index` 는 `uniquekey` 와 같은 형식으로 보입니다. <Badge type="danger" text="검증 필요" />

## package

관리 객체를 앱 단위로 묶은 것입니다. 관리 객체가 어느 앱의 것인지 구분하고, 다른 패키지의 것을 쓰면 그 패키지도 적어 둡니다(`usespackage`).

**문법**

```text
add package 이름 [description '설명'] [custom {true | false}]
    [usespackage 패키지,...] [member 종류 이름 ...] [hidden | nothidden];
modify package 이름 [add | remove] {member 종류 이름 | usespackage 패키지};
```

**예**

```text
add package 'MyPackage' custom true member attribute 'MyColor' member type 'MyPart';
modify package 'MyPackage' add member relationship 'XXRelMyPartToMyDoc';
modify package 'MyPackage' remove member attribute 'MyColor';
list package * select name custom usespackage dump |;
print package 'MyPackage' select member dump |;
print type 'MyPart' select package dump;
```

- 직접 만든 패키지는 `custom true` 로 둡니다.
- 만들 때 바로 넣으려면 `add attribute ... topackage 'MyPackage'` 로 적습니다. <Badge type="danger" text="검증 필요" />

`application` 은 데이터 모델 앱이 쓰는 비슷한 묶음입니다. 멤버마다 접근 수준을 정합니다. 직접 만들 일은 거의 없습니다. 아래 둘째 문장처럼 OOTB application 에 멤버를 더할 때는 [OOTB 를 고칠 때](/schema/admin#ootb-를-고칠-때) 를 먼저 봅니다.

```text
list application *;
modify application 'VPLM' add member attribute 'MyColor' access protected;
```

## JPO 에서

선택지는 MQL 결과 문자열을 잘라 쓰는 것보다 API 로 받는 편이 쉽습니다.

```java
AttributeType attributeType = new AttributeType("MyColor");
attributeType.open(context);
StringList choices = attributeType.getChoices(context);
attributeType.close(context);
```

객체에 담긴 속성 값을 읽고 고치는 문장은 [객체](/schema/api/bus#modify-bus) 에, 심볼릭 이름으로 찾는 법은 [property](/schema/api/admin#property) 에 있습니다.
