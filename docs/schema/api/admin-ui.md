# 화면 부품 (program, page, command, table, form …) <Badge type="info" text="원본 분석" />

화면을 이루는 단추, 메뉴, 탭, 표, 상세 화면과 코드를 만드는 문장입니다. 여기서는 **MQL 문법과 고치는 법** 만 다룹니다. 각 부품이 화면에서 어떻게 보이고 setting 에 무엇을 적는지는 [UI 컴포넌트](/ui-components/command-menu) 쪽에 있습니다.

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| 메뉴에 단추 붙이기 | `modify menu 'MyMenu' add command 'MyCmd';` |
| 단추를 떼기 | `modify menu 'MyMenu' remove command 'MyCmd';` |
| 단추의 주소 바꾸기 | `modify command 'MyCmd' href '${COMMON_DIR}/emxTree.jsp';` |
| 단추의 setting 하나 바꾸기 | `modify command 'MyCmd' add setting 'Target Location' 'popup';` |
| 역할에게만 보이기 | `modify command 'MyCmd' add user VPLMProjectLeader;` |
| 표에 열 더하기 | `modify table 'MyTable' system column name 'Color' label 'Color' businessobject 'attribute[MyColor]';` |
| 표의 열 하나 고치기 | `modify table 'MyTable' system column modify name 'Color' label 'Colour';` |
| 표의 열 이름 보기 | <code>print table 'MyTable' system select column dump &#124;;</code> |
| 상세 화면 필드 고치기 | `modify form 'type_MyPart' field modify name 'Color' add setting 'Editable' 'false';` |
| 페이지 글 읽기 | `print page 'MySettings' select content dump;` |
| 식의 값 바꾸기 | `modify expression 'MyLimit' value '100';` |
| 이 단추가 든 메뉴 찾기 | `print command 'MyCmd' select parent dump;` |

찾기, 이름 바꾸기, 지우기, 심볼릭 이름 등록은 [관리 객체 공통](/schema/api/admin) 과 같습니다. 표기는 [표기 약속](/schema/api/syntax#표기-약속) 을 따릅니다.

## 함께 쓰는 절

`command`, `menu`, `channel`, `portal`, 표의 열, form 의 필드가 거의 같은 절을 씁니다.

| 절 | 뜻 |
| --- | --- |
| `label '글'` | 보일 이름. 문자열 리소스 키나 글자 그대로 |
| `href '주소'` | 눌렀을 때 열 주소. `${COMMON_DIR}` 같은 매크로를 씀 |
| `alt '글'` | 마우스를 올렸을 때 나오는 글 |
| `setting '이름' '값'` | 화면이 읽는 설정. 여러 번 적음. 이름 목록은 [settings](/ui-components/settings) |
| `user 이름` | 볼 수 있는 역할이나 사람. 적지 않으면 모두 |

**고칠 때**

| 하고 싶은 일 | 꼴 |
| --- | --- |
| setting 더하기, 값 바꾸기 | `add setting '이름' '값'`. 이미 있는 이름이면 값이 바뀜 <Badge type="danger" text="검증 필요" /> |
| setting 빼기 | `remove setting '이름'` |
| 볼 사람 더하기 / 빼기 | `add user 이름` / `remove user 이름` |
| 볼 사람 제한 없애기 | `remove user all` 로 모두 뺌 <Badge type="danger" text="검증 필요" /> |

고친 뒤 화면이 그대로이면 Utilities > Reload Cache 를 누르고 브라우저를 새로 고칩니다.

## program

JPO, MQL/Tcl 스크립트, 서버 밖 실행 파일을 담습니다. 실행, 넣기, 컴파일은 [program 실행](/schema/api/program) 에 있고 여기서는 관리 객체로서의 절만 봅니다.

**문법**

```text
add program 이름 {java | mql | external}
    {code '글' | file '파일'}
    [description '글'] [execute {immediate | deferred}] [execute user 사용자]
    [hidden | nothidden] [property 이름 [value '값']];
modify program 이름 [code '글' | file '파일'] [description '글'] [property 이름 value '값'];
```

| 절 | 뜻 |
| --- | --- |
| `java` / `mql` / `external` | JPO / MQL·Tcl / 실행 파일. 빼면 `mql` |
| `code`, `file` | 내용을 바로 적거나 파일에서 읽음 |
| `execute deferred` | 트랜잭션이 확정될 때 돌림. 기본은 `immediate` |
| `execute user` | 누가 부르든 이 사용자 권한으로 돌림 |

**예**

```text
add program 'MyReport.tcl' mql file 'C:/work/MyReport.tcl';
modify program 'MyReport.tcl' file 'C:/work/MyReport.tcl';
modify program 'MyReport.tcl' add property version value 'R2025x';
print program 'MyPartUtil' select isjavaprogram classname modified dump |;
print program 'MyReport.tcl' select code dump;
copy program 'MyReport.tcl' 'MyReport2.tcl';
```

- JPO 는 `add program` 보다 [insert program](/schema/api/program#insert-program) 으로 넣습니다. 이름과 패키지를 파일에서 알아냅니다.
- `code` 를 문장에 직접 적으면 따옴표와 줄바꿈 때문에 깨지기 쉽습니다. `file` 을 씁니다.

## page

글 덩어리를 담는 객체입니다. 설정 XML, properties, JSON 처럼 배포하지 않고 바꾸고 싶은 글을 둡니다.

**문법**

```text
add page 이름 [description '글'] {content '글' | file '파일'} [mime '형식']
    [property 이름 [value '값']];
modify page 이름 [content '글' | file '파일'] [mime '형식'] [property 이름 value '값'];
```

**예**

```text
add page 'MySettings' file 'C:/work/MySettings.properties' mime 'text/plain' description 'My settings';
modify page 'MySettings' file 'C:/work/MySettings.properties';
modify page 'MySettings' content 'color.default=RED';
print page 'MySettings' select content dump;
list page 'My*' select name originated modified dump |;
copy page 'MySettings' 'MySettings_backup';
delete page 'MySettings_backup';
```

**결과**

`select content dump` 는 넣은 글 전체를 줄바꿈까지 그대로 돌려줍니다.

**실수**

- `content` 는 **통째로 바꿉니다.** 덧붙이는 꼴은 없습니다. 읽어서 고친 뒤 전체를 다시 넣습니다.
- OOTB page 를 고칠 때는 `copy page` 로 받아 두고 필요한 줄만 바꿉니다. 자주 쓰는 page 는 [시스템 설정](/properties/system-settings#page-객체) 에 있습니다.
- 글에 따옴표가 섞이면 `file` 이나 JPO 의 `$` 인자로 넣습니다.

```java
MqlUtil.mqlCommand(context, "modify page $1 content $2", "MySettings", content);
```

## expression

이름을 붙인 식이나 값 하나입니다. 켜고 끄는 값, 여러 곳에서 쓰는 조건을 둡니다.

```text
add expression 이름 value '식' [description '글'] [hidden | nothidden];
modify expression 이름 value '식';
```

```text
add expression 'MyReleased' value "current == 'Release'";
add expression 'MyLimit' value '50';
modify expression 'MyLimit' value '100';
print expression 'MyLimit' select value dump;
list expression 'My*' select name value dump |;
temp query bus 'MyPart' * * where "expression[MyReleased]" select id dump;
delete expression 'MyLimit';
```

- `expression[이름]` 은 정책의 `filter` 에서 씁니다. `where` 에 바로 적는 것은 돌려 보지 못했습니다. <Badge type="danger" text="검증 필요" />
- 있는지 모를 때는 `print` 대신 `list expression 'MyLimit' select value dump;` 를 씁니다. 없으면 빈 결과가 옵니다. OOTB 도 이렇게 읽습니다.
- 계산하는 문장 `eval expression` 과는 다릅니다 ([eval expr](/schema/api/eval)).

## command

단추나 링크 하나입니다. 메뉴, 툴바, 탭에 들어갑니다.

**문법**

```text
add command 이름
    [description '글'] [label '글'] [href '주소'] [alt '글'] [code '글']
    [user 이름 ...] [setting '이름' '값' ...]
    [hidden | nothidden] [property 이름 [value '값']];
modify command 이름
    [name 새이름] [label '글'] [href '주소'] [alt '글'] [code '글']
    [{add | remove} user 이름] [{block | unblock} user 이름]
    [add setting '이름' '값' | remove setting '이름'];
```

| 절 | 뜻 |
| --- | --- |
| `code` | 단추에 딸린 자바스크립트. 보통 비워 둠 |
| `block user` / `unblock user` | 그 역할에게 막고 다시 엶 <Badge type="danger" text="검증 필요" /> |

나머지는 [함께 쓰는 절](#함께-쓰는-절) 과 같습니다.

**예**

```text
add command 'MyPartCreateCmd'
    label 'Create Part'
    href '${COMMON_DIR}/emxCreate.jsp?type=type_MyPart&policy=policy_MyPartPolicy'
    setting 'Registered Suite' 'Framework'
    setting 'Target Location' 'slidein'
    user VPLMCreator user VPLMProjectLeader;
add property command_MyPartCreateCmd on program eServiceSchemaVariableMapping.tcl to command 'MyPartCreateCmd';

modify command 'MyPartCreateCmd' label 'New Part' add setting 'Image' '${COMMON_DIR}/images/iconActionCreate.png';
modify command 'MyPartCreateCmd' remove setting 'Image';
modify command 'MyPartCreateCmd' remove user VPLMCreator;
copy command 'MyPartCreateCmd' 'MyDocCreateCmd' label 'New Document' href '${COMMON_DIR}/emxCreate.jsp?type=type_MyDoc';
```

**조회**

```text
print command 'MyPartCreateCmd' select label href dump |;
print command 'MyPartCreateCmd' select setting.name setting.value dump |;
print command 'MyPartCreateCmd' select setting[Target Location].value dump;
print command 'MyPartCreateCmd' select global user dump |;
print command 'MyPartCreateCmd' select parent dump |;
list command * where "href ~~ '*emxCreate.jsp*type_MyPart*'" select name dump;
```

- `global` 이 `TRUE` 면 누구나 볼 수 있습니다.
- `parent` 는 이 단추를 담은 메뉴와 채널입니다. 지우기 전에 봅니다.
- 마지막 줄은 이 타입의 생성 화면을 여는 단추를 찾습니다.

**실수**

- `href` 의 `&` 와 `${...}` 는 작은따옴표로 감싸 그대로 넣습니다. Tcl 안에서는 `$` 가 변수로 바뀌므로 `{...}` 로 감쌉니다 ([tcl](/schema/api/program#tcl)).
- `user` 는 단추를 **숨길 뿐** 이고 기능을 막지 않습니다. 권한은 [정책](/schema/api/admin-policy#권한) 으로 막습니다.
- 조건에 따라 보이게 하려면 [접근 setting](/ui-components/command-menu#보일지-말지-접근-setting) 을 씁니다.

## menu

단추와 메뉴를 묶습니다. 적은 순서대로 보입니다.

**문법**

```text
add menu 이름
    [description '글'] [label '글'] [href '주소'] [alt '글']
    [command 이름 | menu 이름] ...
    [setting '이름' '값' ...] [hidden | nothidden] [property 이름 [value '값']];
modify menu 이름
    [{add | remove} {command | menu} 이름]
    [order {command | menu} 이름 순번]
    [name 새이름] [label '글'] [href '주소'] [add setting '이름' '값' | remove setting '이름'];
```

**예**

```text
add menu 'MyPartActions' label 'Actions' command 'MyPartCreateCmd' command 'MyDocCreateCmd';
modify menu 'MyPartActions' add command 'MyPartDeleteCmd' order command 'MyPartDeleteCmd' 1;
modify menu 'MyPartActions' remove command 'MyDocCreateCmd';
modify menu 'type_MyPart' add command 'MyPartBOMCmd';
print menu 'MyPartActions' select child dump |;
```

```text
MyPartDeleteCmd|MyPartCreateCmd
```

- `add command` 는 맨 끝에 붙입니다. 자리는 `order` 로 옮기고 순번은 1부터입니다.
- `child` 는 단추와 메뉴를 순서대로, `command` 와 `menu` 는 그 종류만 돌려줍니다.
- `remove` 는 메뉴에서 떼기만 합니다. 단추 자체는 남습니다.
- 객체의 왼쪽 트리는 `type_타입` 메뉴입니다 ([객체 트리](/ui-components/command-menu)).

## channel

포털 안의 칸 하나입니다. 안에 든 단추가 탭이 됩니다.

**문법**

```text
add channel 이름
    [description '글'] [label '글'] [href '주소'] [alt '글'] [height 높이]
    [command 이름,...] [setting '이름' '값' ...] [property 이름 [value '값']];
modify channel 이름
    [place 단추 {before | after} 단추] [remove command 단추]
    [name 새이름] [label '글'] [height 높이]
    [add setting '이름' '값' | remove setting '이름'];
```

| 절 | 뜻 |
| --- | --- |
| `command` | 탭 목록. 쉼표로 이어 적음 |
| `height` | 칸의 높이. 기본 `260` |
| `place` | 탭을 넣거나 옮김. 다른 탭의 앞이나 뒤로 자리를 정함 |

**예**

```text
add channel 'MyPartInfoChannel' height 300 command 'MyPartPropertiesCmd','MyPartDocsCmd';
modify channel 'MyPartInfoChannel' place 'MyPartHistoryCmd' after 'MyPartDocsCmd';
modify channel 'MyPartInfoChannel' remove command 'MyPartDocsCmd';
print channel 'MyPartInfoChannel' select command height parent dump |;
```

## portal

채널을 줄로 늘어놓은 화면입니다.

**문법**

```text
add portal 이름
    [description '글'] [label '글'] [href '주소'] [alt '글']
    channel 이름,... [channel 이름,...] ...
    [setting '이름' '값' ...] [property 이름 [value '값']];
modify portal 이름
    [place 채널 [newrow] {before | after} 채널] [remove channel 채널]
    [name 새이름] [label '글'] [add setting '이름' '값' | remove setting '이름'];
```

`channel` 하나가 한 줄이고, 쉼표로 이은 채널은 그 줄에 나란히 놓입니다.

**예**

```text
add portal 'MyPartPortal'
    channel 'MyPartInfoChannel','MyPartDocChannel'
    channel 'MyPartBOMChannel';
modify portal 'MyPartPortal' place 'MyPartHistoryChannel' after 'MyPartDocChannel';
modify portal 'MyPartPortal' place 'MyPartRouteChannel' newrow after 'MyPartBOMChannel';
modify portal 'MyPartPortal' remove channel 'MyPartRouteChannel';
print portal 'MyPartPortal' nothistory;
print portal 'MyPartPortal' select channel dump |;
```

- `newrow` 를 붙이면 새 줄에 놓고, 빼면 그 채널 옆에 놓습니다.
- 여러 줄로 된 배치는 `select channel` 로 알 수 없습니다. `print portal ... nothistory` 로 줄마다 나온 것을 봅니다.
- 화면 모양은 [portal, channel](/ui-components/portal-channel) 에 있습니다.

## table

목록 화면의 열 묶음입니다. 이름 뒤에 `system` 을 붙입니다. 빼면 시스템 것이 아니라 지금 사용자의 개인 table 을 다룹니다. <Badge type="danger" text="검증 필요" />

**문법**

```text
add table 이름 system [description '글'] [column 열절 ...] ... [property 이름 [value '값']];

modify table 이름 system
    [column 열절 ...]
    [column modify name '열' 고칠열절 ...]
    [column delete name '열']
    [name 새이름] [description '글'];

열절:
    name '열' label '글'
    [businessobject '식' | relationship '식']
    [href '주소'] [alt '글'] [range '주소'] [update '주소']
    [sorttype {none | alpha | numeric | other}] [order 순번]
    [user 이름] [setting '이름' '값' ...] [hidden | nothidden]

고칠열절:
    label · businessobject · relationship · href · alt · range · sorttype · order 는 그대로 다시 적음
    {add | remove} user 이름
    add setting '이름' '값' | remove setting '이름'
```

`businessobject` 는 `bus`, `relationship` 은 `rel` 로 줄여 씁니다. 절의 뜻은 [column 절](/ui-components/table#column-절), setting 은 [table column](/ui-components/settings#table-column) 에 있습니다.

**예: 만들기**

```text
add table 'MyPartTable' system
    column name 'Name' label 'Name' businessobject 'name'
        href '${COMMON_DIR}/emxTree.jsp' setting 'Target Location' 'popup'
    column name 'Color' label 'Color' businessobject 'attribute[MyColor]' setting 'Editable' 'true'
    column name 'Qty' label 'Qty' relationship 'attribute[Quantity]' sorttype numeric;
add property table_MyPartTable on program eServiceSchemaVariableMapping.tcl to table 'MyPartTable' system;
```

**예: 열 하나만 고치기**

```text
modify table 'MyPartTable' system
    column name 'State' label 'State' businessobject 'current' order 2;
modify table 'MyPartTable' system column modify name 'State' label 'Status';
modify table 'MyPartTable' system column modify name 'State' order 4;
modify table 'MyPartTable' system
    column modify name 'Color' add setting 'Input Type' 'combobox' remove setting 'Editable';
modify table 'MyPartTable' system column modify name 'Qty' hidden;
modify table 'MyPartTable' system column delete name 'State';
```

`column delete name` 은 form 의 `field delete` 와 같은 꼴로 적은 것입니다. <Badge type="danger" text="검증 필요" />

**예: 복사, 지우기, 개인 table**

```text
copy table 'MyPartTable' 'MyPartTable2' fromuser system touser system;
delete table 'MyPartTable2' system;
list table system 'My*';
list table user userA *;
print table 'MyView' user userA;
delete table 'MyView' user userA;
```

사용자가 화면에서 열을 골라 저장한 보기는 그 사용자의 개인 table 입니다. 화면은 `copy table 'MyPartTable' 'MyView' derived;` 로 시스템 표에서 갈라 만들고, 바탕이 된 표는 `select derived.name` 으로 봅니다.

**조회**

| 항목 | 값 |
| --- | --- |
| `column` | 열 이름. 순서대로 |
| `column[Color].label` `.href` `.alt` `.range` | 그 열의 절 |
| `column[Color].expression` `.expressiontype` | 값을 읽는 식과 어디서 읽는지 (`businessobject` / `relationship`) |
| `column[Color].number` | 순번 |
| `column[Color].setting[Editable].value` | setting 하나의 값 |

```text
print table 'MyPartTable' system select column dump |;
Name|Color|Qty
print table 'MyPartTable' system select column[Color].expression column[Color].setting[Editable].value dump |;
attribute[MyColor]|true
```

어느 표가 이 속성을 보여 주는지도 찾을 수 있습니다.

```text
list table system * where "column.expression ~~ '*MyColor*'" select name dump;
```

**실수**

- 다른 문장에서도 `system` 을 빠뜨리지 않습니다. `print`, `modify`, `copy`, `delete`, `to table` 모두입니다.
- 이미 있는 열 이름으로 `column name` 을 또 적으면 고쳐지지 않습니다. 고칠 때는 `column modify` 입니다. <Badge type="danger" text="검증 필요" />
- 사용자가 저장해 둔 개인 보기는 시스템 표를 고쳐도 따라 바뀌지 않습니다. <Badge type="danger" text="검증 필요" /> 새 열이 안 보인다고 하면 개인 보기부터 봅니다.

## form

상세, 편집, 생성 화면의 필드 묶음입니다. 만들 때만 이름 뒤에 `web` 을 붙입니다.

**문법**

```text
add form 이름 web [description '글'] [field 필드절 ...] ... [property 이름 [value '값']];

modify form 이름
    [field 필드절 ...]
    [field modify name '필드' 고칠필드절 ...]
    [field delete '필드']
    [name 새이름] [description '글'];
```

필드절은 표의 열절과 같습니다. 다만 `sorttype` 이 없습니다. 필드의 뜻은 [webform](/ui-components/webform), setting 은 [form field](/ui-components/settings#form-field) 에 있습니다.

**예**

```text
add form 'type_MyPart' web
    field name 'Name' label 'Name' businessobject 'name' setting 'Editable' 'false'
    field name 'Color' label 'Color' businessobject 'attribute[MyColor]'
        setting 'Field Type' 'attribute' setting 'Input Type' 'combobox'
    field name 'Weight' label 'Weight' businessobject 'attribute[MyWeight]';

modify form 'type_MyPart' field name 'Remark' label 'Remark' businessobject 'attribute[MyRemark]' order 3;
modify form 'type_MyPart' field modify name 'Color' label 'Colour' add setting 'Required' 'true';
modify form 'type_MyPart' field modify name 'Color' remove setting 'Required';
modify form 'type_MyPart' field delete 'Remark';
copy form 'type_MyPart' 'MyPartCreateForm';
delete form 'MyPartCreateForm';
```

**조회**

```text
print form 'type_MyPart' select field dump |;
Name|Color|Weight
print form 'type_MyPart' select field[Color].label field[Color].expression dump |;
Colour|attribute[MyColor]
list form * where "field.expression ~~ '*MyColor*'" select name dump;
```

읽는 항목은 표와 같고 `column` 자리에 `field` 를 씁니다.

**실수**

- `field delete` 뒤에는 `name` 없이 필드 이름을 바로 적습니다.
- 상세 화면용 form 의 이름은 `type_MyPart` 로 짓는 경우가 많습니다. 같은 이름의 메뉴와 헷갈리지 않습니다.

## inquiry

찾는 문장 하나를 이름 붙여 두고 목록 화면에 넘기는 것입니다. 결과 줄을 패턴으로 나눠 객체 id 만 뽑습니다.

**문법**

```text
add inquiry 이름
    [description '글']
    pattern '패턴' format '꼴'
    [argument 이름 '값' ...]
    code '찾는 문장'
    [property 이름 [value '값']];
```

| 절 | 뜻 |
| --- | --- |
| `code` | 돌릴 문장. `${이름}` 자리에 인자가 들어감 |
| `argument` | 인자의 이름과 값 |
| `pattern` | 결과 줄을 읽는 틀. `*` 는 버리는 칸, `${OID}` 는 잡는 칸 |
| `format` | 잡은 것을 내보내는 꼴 |

**예**

```text
add inquiry 'MyPartInquiry'
    description 'All MyPart'
    pattern '*|*|*|${OID}' format '${OID}'
    argument 'TYPE' 'MyPart'
    code 'temp query bus "${TYPE}" * * select id dump |;';
evaluate inquiry 'MyPartInquiry';
print inquiry 'MyPartInquiry' select code pattern format dump |;
print inquiry 'MyPartInquiry' nothistory;
```

```text
1234.5678.9012.3456
2345.6789.0123.4567
```

`temp query` 는 앞에 타입, 이름, 리비전 칸이 붙으므로 `*` 를 셋 적고 네 번째에서 id 를 잡습니다 ([앞에 붙는 칸](/schema/api/output#앞에-붙는-칸)).

펼친 결과에서 객체와 연결을 함께 넘길 때는 둘을 `~` 로 잇습니다.

```text
modify inquiry 'MyBOMInquiry'
    pattern '*|*|*|*|*|*|${OID}|${RELID}' format '${RELID}~${OID}'
    code 'expand bus ${OID} from rel EBOM recurse to 1 select bus id select rel id dump |;';
```

**실수**

- 구분자가 이름에 들어 있으면 칸이 밀립니다.
- 새로 만드는 목록은 inquiry 보다 JPO 메서드(`program=`)를 씁니다. 조건을 붙이고 권한을 다루기 쉽습니다.

## JPO 에서

```java
String label = MqlUtil.mqlCommand(context,
        "print command $1 select $2 dump", "MyPartCreateCmd", "label");
String columns = MqlUtil.mqlCommand(context,
        "print table $1 system select $2 dump $3", "MyPartTable", "column", "|");
```

값을 `$` 인자로 넘기는 규칙은 [JPO 에서 부르기](/schema/api/program#jpo-에서-부르기) 에 있습니다.
