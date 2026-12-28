# 관리 객체 공통 (list, print, add, modify) <Badge type="info" text="원본 분석" />

관리 객체(admin object)는 타입, 속성, 정책, `command` 처럼 **시스템의 구조와 규칙을 정하는 정의** 입니다. 부품이나 문서처럼 그 정의에 맞춰 만든 데이터는 업무 객체(business object)라고 하고, [객체](/schema/api/bus) 에서 다룹니다. 관리 객체는 종류가 달라도 찾고, 읽고, 만들고, 고치고, 지우는 문장의 형식이 같습니다. 이 페이지는 그 공통 부분입니다. 종류마다 다른 절은 [스키마](/schema/api/admin-schema), [정책](/schema/api/admin-policy), [UI 구성 요소](/schema/api/admin-ui) 에 있습니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이름으로 찾기 | `list type 'My*';` |
| 이름과 값을 함께 받기 | <code>list attribute 'My*' select name type default dump &#124;;</code> |
| 정의 전체 보기 | `print type 'MyPart';` |
| 값 하나만 읽기 | `print type 'MyPart' select derived dump;` |
| 12월 22일부터 바뀐 정책 찾기 | `list policy modified after '12/22/2026' '*';` |
| 이름 바꾸기 | `modify command 'MyCmd' name 'MyNewCmd';` |
| 복사해서 새로 만들기 | `copy attribute 'MyColor' 'MyColor2';` |
| 지우기 | `delete attribute 'MyColor2';` |
| 심볼릭 이름 등록 | `add property type_MyPart on program eServiceSchemaVariableMapping.tcl to type 'MyPart';` |
| 심볼릭 이름의 실제 이름 | `print program eServiceSchemaVariableMapping.tcl select property[type_MyPart].to dump;` |
| 파일로 내보내기 | `export type 'MyPart' xml into file 'C:/work/MyPart.xml';` |

## 종류 이름

문장의 `종류` 자리에 넣는 말입니다. 영어는 그대로 쓰고 한글은 바꿔 넣습니다 ([표기 약속](/schema/api/syntax#표기-약속)).

| 분류 | 종류 | 자세한 페이지 |
| --- | --- | --- |
| 데이터의 틀 | `attribute` `dimension` `type` `relationship` `interface` `uniquekey` `index` | [스키마](/schema/api/admin-schema) |
| 흐름과 권한 | `policy` `rule` `format` | [정책](/schema/api/admin-policy) |
| 화면 | `command` `menu` `channel` `portal` `table` `form` `inquiry` | [UI 구성 요소](/schema/api/admin-ui) |
| 코드와 텍스트 | `program` `page` `expression` | [UI 구성 요소](/schema/api/admin-ui#program), [program 실행](/schema/api/program) |
| 사람 | `person` `role` `group` `association` | [사람과 역할](/schema/api/person) |
| 저장소 | `vault` `store` `site` | [서버](/schema/api/server#vault-store-site) |
| 묶음 | `package` `application` | [package](/schema/api/admin-schema#package) |

`relationship` 은 `rel`, `program` 은 `prog` 로 줄여 쓸 수 있습니다 ([줄임말](/schema/api/syntax#줄임말)).

## list

같은 종류의 관리 객체를 찾아 이름이나 값을 줄마다 하나씩 반환합니다.

**문법**

```text
list 종류 [system | user 사용자]
     [modified after '날짜' | modified between '날짜1' '날짜2']
     [globalonly | tenantonly]
     [이름패턴]
     [where "조건"]
     [select 항목 ... [dump [구분자] [recordsep 구분자]]]
     [tcl] [output 파일];
```

| 절 | 뜻 |
| --- | --- |
| `이름패턴` | `*` 를 쓸 수 있고 쉼표로 여러 개를 적음. 빼면 모두 ([이름 패턴](/schema/api/syntax#이름-패턴)) |
| `system` | 시스템용만. `table` 처럼 개인용이 따로 있는 종류에 씀 |
| `user 사용자` | 그 사용자의 개인용만 |
| `modified after` / `modified between` | 고친 날짜로 좁힘 |
| `globalonly` / `tenantonly` | 공통으로 만든 것만 / 이 테넌트에서 만든 것만. 클라우드에서 의미가 있음 |
| `where` | 조건. [where 식](/schema/api/where) |
| `select`, `dump`, `recordsep`, `tcl`, `output` | [결과 모양 정하기](/schema/api/output) 와 같음 |

**예**

```text
list type 'My*';
list type 'MyPart,MyDoc' select name derived dump |;
list attribute 'My*' where "type == 'string'" select name default dump |;
list role * where "isanorg";
list type * where "attribute == 'MyColor'" select name dump;
list policy * where "type == 'MyPart'" select name dump;
list table system 'My*';
list page 'My*' where "modified > '12/01/2026'" select name modified dump |;
```

- 다섯째 줄은 **이 속성을 쓰는 타입**, 여섯째 줄은 **이 타입에 쓸 수 있는 정책** 을 찾습니다. 값이 여러 개인 항목은 그 가운데 하나라도 같으면 맞습니다.
- 여러 종류의 조건을 섞을 수 있습니다: `list interface * where "(type == 'MyPart' || type == 'all') && !hidden";`

**결과**

둘째 문장의 결과입니다.

```text
MyDoc|DOCUMENTS
MyPart|Part
```

맞는 것이 없으면 오류가 아니라 빈 결과가 옵니다.

**주의**

- `list attribute` 는 세션에서 처음 실행할 때 오래 걸립니다. 30초가 넘기도 합니다. 두 번째부터는 빠릅니다.
- `list relationship * select fromtype totype` 은 이름 패턴을 좁혀서 실행합니다. 타입을 `all` 로 정한 관계마다 모든 타입의 이름을 늘어놓으므로 수십 초가 걸립니다.
- 타입, 관계, 인터페이스에 딸린 속성은 `list attribute '*.MyColor'` 로도 찾습니다. 이름이 `MyPart.MyColor` 형식이라 `list attribute 'MyColor'` 로는 나오지 않습니다 ([딸린 속성](/schema/api/admin-schema#attribute)).

## print

관리 객체 하나의 정의를 읽습니다.

**문법**

```text
print 종류 이름 [system | user 사용자]
      [select 항목 ... [dump [구분자]]]
      [nothistory] [tcl] [output 파일];
```

| 절 | 뜻 |
| --- | --- |
| `select` 없음 | 정의 전체를 사람이 읽는 형식으로 출력 |
| `select 항목` | 그 항목만. 종류마다 읽을 수 있는 항목은 [관리 객체의 select](/schema/api/select#관리-객체) |
| `nothistory` | 끝에 붙는 이력을 뺌. `!history`, `!hist` 도 같음 |
| `system` | 시스템 table 을 읽을 때 붙임: `print table 'MyTable' system;` |

**예**

```text
print type 'MyPart';
print type 'MyPart' nothistory;
print type 'MyPart' select derived immediateattribute dump |;
print policy 'MyPartPolicy' select state dump |;
print attribute 'MyColor' select range dump |;
print command 'MyCmd' select href setting[Target Location].value dump |;
```

**결과**

아래는 `print attribute 'MyColor';` 의 결과입니다. `select` 가 없으면 이처럼 절 이름과 값이 한 줄씩 나옵니다. `!` 이나 `not` 이 붙은 절은 "그렇지 않다" 는 뜻입니다.

```text
attribute MyColor
  type string
  description Color code
  default RED
  range = RED
  range = BLUE
  notmultiline
  notmultivalue
  notrangevalue
  maxlength 0
  notresetOnClone
  notresetOnRevision
  nothidden
  property version value R2025x
  created 12/1/2026 4:06:05 PM
  modified 12/23/2026 10:15:42 AM
  history  type:create user:creator date:... text:add attribute ...
```

`select` 와 `dump` 를 쓰면 값만 옵니다. 아래는 셋째 문장의 결과입니다.

```text
Part|MyColor|MyWeight
```

### 모든 종류에 있는 select

| 항목 | 값 |
| --- | --- |
| `name` `description` | 이름, 설명 |
| `hidden` | 숨김이면 `TRUE` |
| `originated` `modified` | 생성 일시, 수정 일시 |
| `history` | 이력 |
| `property` `property.name` `property.value` | 붙은 property |
| `property[이름].value` | 그 property 의 값 |
| `package` | 속한 패키지 |

어떤 항목이 있는지는 `print type selectable;` 로 봅니다 ([문법 스스로 찾기](/schema/api/syntax#문법-스스로-찾기)). `print 종류 이름 select;` 처럼 `select` 를 비워 두고 실행해도 나옵니다. <Badge type="danger" text="검증 필요" />

### 있는지 확인하기

없는 이름을 `print` 하면 오류가 납니다. <Badge type="danger" text="검증 필요" /> 있는지만 볼 때는 `list` 에 이름을 그대로 적고 결과가 비었는지 봅니다.

```text
list type 'MyPart';
```

```java
String found = MqlUtil.mqlCommand(context, "list $1 $2", "type", "MyPart");
boolean exists = !found.isEmpty();
```

## add, modify, copy, delete

**문법**

```text
add 종류 이름 [절 ...];
modify 종류 이름 [고칠절 ...];
copy 종류 원본 새이름 [고칠절 ...];
delete 종류 이름;
```

- 줄임말은 `mod`, `del` 입니다.
- 시스템 table 은 이름 뒤에 `system` 을, form 은 만들 때 `web` 을 붙입니다 ([table](/schema/api/admin-ui#table), [form](/schema/api/admin-ui#form)).
- 문장 하나에 절을 여러 개 적을 수 있습니다. 적은 순서대로 적용합니다.

### 모든 종류에 공통인 절

| `add` 에서 | `modify` 에서 | 뜻 |
| --- | --- | --- |
| `description '설명'` | `description '설명'` | 설명 |
| | `name '새이름'` | 이름 바꾸기 |
| `hidden` / `nothidden` | `hidden` / `nothidden` | 관리 도구 목록에서 숨기기. `!hidden` 도 됨 |
| `icon 파일` | `icon 파일` | 아이콘. 지금 화면에서는 쓰지 않음 |
| `property 이름 [value 값]` | `add property` `property` `remove property` | [property](#property) |

### 고칠 때의 규칙

| 값의 종류 | 쓰는 형태 | 예 |
| --- | --- | --- |
| 값이 하나인 절 | 그대로 다시 적음. 앞의 값을 덮어씀 | `modify attribute 'MyColor' default 'BLUE';` |
| 여러 개인 절 | `add`, `remove` 를 앞에 붙임 | `modify type 'MyPart' add attribute 'MyWeight';` |
| 켜고 끄는 절 | 절 이름 또는 `not` / `!` 를 붙인 이름 | `modify attribute 'MyColor' notmultiline;` |
| 안에 또 절이 있는 것 | 그 이름까지 적고 이어서 고칠 절을 적음 | `modify policy 'MyPartPolicy' state 'Release' promote false;` |

**예**

```text
modify type 'MyPart' description 'My part' add attribute 'MyColor' add attribute 'MyWeight';
modify attribute 'MyColor' name 'MyColorCode';
copy command 'MyCreateCmd' 'MyCreateDocCmd' label 'Create Document' href '${COMMON_DIR}/emxCreate.jsp?type=type_MyDoc';
delete command 'MyCreateDocCmd';
```

**결과**

성공하면 아무것도 출력되지 않습니다. 실패하면 오류 메시지가 나오고 그 문장은 반영되지 않습니다 ([오류](/schema/api/syntax#오류)).

**주의**

- **여러 번 실행할 스크립트는 이미 있는지 먼저 확인합니다.** 같은 이름으로 다시 `add` 하면 오류가 납니다. `list` 로 확인하고 `add` 와 `modify` 를 나눕니다.
- **가리킬 대상을 먼저 만듭니다.** 속성 → 타입 → 정책 · 관계 → UI 구성 요소 순서로 만들고, 지울 때는 거꾸로 합니다.
- **이름을 바꾸면 코드와 설정도 함께 고칩니다.** 심볼릭 이름, href, setting, JPO 안에 문자열로 적은 이름은 자동으로 바뀌지 않습니다.
- **OOTB 것은 이름과 뜻을 바꾸지 않습니다.** 덧붙이는 것만 합니다 ([OOTB 를 고칠 때](/schema/admin#ootb-를-고칠-때)).
- **UI 구성 요소를 고친 뒤에는 캐시를 새로 읽게 합니다.** 서버가 정의를 캐시에 두므로 고친 것이 바로 보이지 않을 수 있습니다. 화면의 Utilities > Reload Cache 를 누르고 브라우저를 새로 고칩니다.
- **스키마를 바꾸는 문장은 데이터를 고치는 트랜잭션과 섞지 않습니다** ([트랜잭션](/schema/api/session#트랜잭션)).

### 삭제 전과 뒤에 실행되는 프로그램

아래 이름의 프로그램을 만들어 두면 관리 객체를 지울 때마다 서버가 실행합니다.

| 프로그램 이름 | 실행 시점 | 용도 |
| --- | --- | --- |
| `DeleteAdminCheck` | 지우기 전 | 0 이 아닌 값으로 끝나면 지우지 못함 |
| `DeleteAdminAction` | 지우고 확정된 뒤 | 기록, 뒷정리 |

프로그램 안에서는 `USER`, `ADMINTYPE`, `ADMINNAME` 값으로 누가 무엇을 지우는지 봅니다.

## property

property 는 관리 객체에 붙이는 이름과 값의 쌍입니다. 값(`value`)을 적거나, 값 대신 다른 관리 객체를 가리킵니다(`to`). 버전 표시와 [심볼릭 이름](/schema/#심볼릭-이름) 등록에 씁니다.

**문법**

```text
add property 이름 on 종류 대상 [value '값'] [to 종류 상대 [system]];
modify property 이름 on 종류 대상 value '값';
delete property 이름 on 종류 대상 [to 종류 상대 [system]];
list property [name 이름패턴 [value '값']] [on 종류 대상] [to 종류 상대];
```

관리 객체 문장의 절로도 같은 일을 합니다.

```text
modify 종류 대상 add property 이름 [value '값'] [to 종류 상대];
modify 종류 대상 property 이름 value '값';
modify 종류 대상 remove property 이름 [to 종류 상대];
```

**예: 값 붙이고 읽기**

```text
modify type 'MyPart' add property version value 'R2025x';
modify type 'MyPart' property version value 'R2026x';
print type 'MyPart' select property[version].value dump;
print type 'MyPart' select property.name property.value dump |;
modify type 'MyPart' remove property version;
```

**예: 심볼릭 이름 등록하고 찾기**

심볼릭 이름은 `eServiceSchemaVariableMapping.tcl` 프로그램에 붙인 property 입니다. 이름은 `종류_` 뒤에 공백을 뺀 이름을 붙입니다.

```text
add property type_MyPart on program eServiceSchemaVariableMapping.tcl to type 'MyPart';
add property relationship_XXRelMyPartToMyDoc on program eServiceSchemaVariableMapping.tcl to relationship 'XXRelMyPartToMyDoc';
add property table_MyTable on program eServiceSchemaVariableMapping.tcl to table 'MyTable' system;
```

| 알고 싶은 것 | 문장 |
| --- | --- |
| 심볼릭 이름 → 실제 이름 | `print program eServiceSchemaVariableMapping.tcl select property[type_MyPart].to dump;` |
| 실제 이름 → 심볼릭 이름 | `list property on program eServiceSchemaVariableMapping.tcl to type 'MyPart';` |
| 이름으로 찾기 | `list property name 'type_MyPart';` |

**결과**

`property[...].to` 는 종류와 이름을 함께 반환합니다. 이름만 필요하면 첫 공백 뒤의 문자열만 씁니다.

```text
type MyPart
```

상태의 심볼릭 이름은 정책 자신에 붙입니다: `modify policy 'MyPartPolicy' add property state_InWork value 'In Work';`

**주의**

- 시스템 table 을 가리킬 때는 끝에 `system` 을 꼭 붙입니다.
- 관리 객체의 이름만 바꿨을 때는 다시 등록하지 않아도 됩니다. `to` 가 새 이름을 따라갑니다. <Badge type="danger" text="검증 필요" /> 심볼릭 이름 자체는 바뀌지 않습니다.
- 관리 객체를 지우고 다시 만들었으면 심볼릭 이름도 다시 등록합니다. <Badge type="danger" text="검증 필요" />

JPO 에서는 `PropertyUtil.getSchemaProperty(context, "type_MyPart")` 를 씁니다.

## 만들거나 바꾼 기록

관리 객체를 만들고 고친 기록은 서버가 자동으로 남깁니다.

| 알고 싶은 것 | 문장 |
| --- | --- |
| 생성 일시, 수정 일시 | <code>print type 'MyPart' select originated modified dump &#124;;</code> |
| 바꾼 사람과 내용 | `print type 'MyPart' select history;` |
| 12월 22일부터 바뀐 정책 | <code>list policy modified after '12/22/2026' '*' select name modified dump &#124;;</code> |
| 이번 주에 바뀐 프로그램 | `list program modified between '12/20/2026' '12/27/2026' 'My*';` |
| 조건 안에서 날짜로 | <code>list page * where "modified >= '12/01/2026'" select name modified dump &#124;;</code> |

**결과**

```text
12/1/2026 4:06:05 PM|12/23/2026 10:15:42 AM
```

- 이력의 `user:` 는 문장을 실행한 사람, `text:` 는 실행한 문장입니다. 공용 계정 `creator` 로 실행하면 모두 `creator` 로 남습니다.
- 바뀐 것을 종류마다 한꺼번에 보는 문장은 없습니다. 종류를 바꿔 가며 `list 종류 modified after ...` 를 되풀이합니다.
- 날짜 형식은 [where 식의 날짜](/schema/api/where#날짜) 와 같습니다.

## 정의를 텍스트로 내보내기

다른 서버에 같은 정의를 만들거나 저장소에 넣으려면 정의를 텍스트로 내보냅니다. 방법은 셋입니다.

| 방법 | 얻는 것 | 알맞은 때 |
| --- | --- | --- |
| `print 종류 이름 nothistory;` | 사람이 읽는 정의. **그대로 실행되지 않음** | 눈으로 비교 |
| `add` 문장으로 옮겨 쓰기 | 다시 실행할 수 있는 문장 | 저장소에 넣기, 다른 서버에 만들기 |
| [`export ... xml`](#export-import) | 서버가 다시 읽는 파일 | 통째로 옮기기, 고치기 전 백업 |

3D MQL 도구에서는 `/ddl type MyPart` 처럼 입력하면 `add` 문장으로 바꿔 줍니다. `attribute`, `type`, `relationship`, `policy` 네 종류를 다룹니다 ([도구](/schema/api/tools)).

### print 를 add 로 옮길 때 바꿀 것

| `print` 에 나온 줄 | `add` 문장에서 |
| --- | --- |
| `created` `modified` `history` | 뺌 |
| `property 이름 value 값` | 공백이 있는 이름과 값을 따옴표로 감쌈 |
| `description 설명`, `state In Work` | 따옴표로 감쌈: `state 'In Work'` |
| `trigger PromoteCheck:emxTriggerManager(MyCheck)` | `trigger promote check emxTriggerManager input 'MyCheck'` |
| `locking enforced` / `locking not enforced` | `enforce` / `notenforce` |
| `minor sequence 1,2,3,...` | `minorsequence '1,2,3,...'` |
| `checkout history true` | `checkouthistory true` |
| `minorrevisionable` `majorrevisionable` `versionable` | `minorrevision` `majorrevision` `version` |
| `propagate modify false` | `notpropagatemodify` |
| `relationship none`, `maxlength 0` | 뺌 |
| 타입의 `attribute` 줄 | 부모에게 받은 속성도 섞여 있음. `select immediateattribute` 로 나온 것만 적음 |
| 타입의 `policy` 줄 | 뺌. 정책 쪽에서 타입을 적음 |
| 끝에 `rule MyRule` 이 붙은 권한 줄 | `rule 'MyRule' ...` 절로 바꿈 ([rule](/schema/api/admin-policy#rule)) |

**주의**

- **심볼릭 이름 등록은 따로 적습니다.** 내보낸 문장에는 들어 있지 않으므로 `add property ... on program eServiceSchemaVariableMapping.tcl` 을 더합니다.
- **딸린 정의는 따로 내보냅니다.** 타입의 속성, 정책이 호출하는 트리거 객체는 함께 나오지 않습니다.

## export, import

정의를 파일로 내보내고 다시 읽습니다. 고치기 전에 받아 두면 되돌릴 때 씁니다.

**문법**

```text
export 종류 '이름패턴' [xml] [!archive] [!history] [!mail] [{into | onto} file '파일'];
import 종류 '이름패턴' [overwrite] from file '파일' [use log '파일' exception '파일'];
```

| 절 | 뜻 |
| --- | --- |
| `xml` | XML 로 씀. 비교하고 저장하기 좋음. 빼면 서버 고유 형식 |
| `into file` | 새 파일로 씀 |
| `onto file` | 있는 파일 끝에 덧붙임 |
| `file` 절 없음 | 파일을 만들지 않고 결과로 반환함 |
| `!archive` | 보관용 부가 내용을 뺌 <Badge type="danger" text="검증 필요" /> |
| `!history` | 이력을 뺌 |
| `!mail` | 사람을 내보낼 때 메일을 뺌 |
| `overwrite` | 이미 있으면 파일 내용으로 바꿈 |
| `use log`, `exception` | 진행 기록과 실패한 것을 적을 파일 |

**예**

```text
export policy 'MyPartPolicy' xml !archive into file 'C:/work/MyPartPolicy.xml';
export command 'My*' xml !archive into file 'C:/work/MyCommands.xml';
export table 'MyTable' xml;
export role 'My*' onto file 'C:/work/roles.exp';
import policy 'MyPartPolicy' overwrite from file 'C:/work/MyPartPolicy.xml';
import command * overwrite from file 'C:/work/MyCommands.xml' use log 'C:/work/import.log' exception 'C:/work/import.err';
```

**결과**

`file` 절이 없으면 XML 이 결과로 옵니다. UI 구성 요소의 정의를 코드에서 읽을 때 씁니다.

**주의**

- 파일을 어느 컴퓨터에서 찾을지 먼저 확인합니다. 파일은 MQL 을 실행하는 쪽의 디스크에 생깁니다. 화면이나 웹 서비스에서 호출하면 **서버의 디스크** 입니다.
- 이미 있는 정의를 파일 내용으로 바꾸려면 `overwrite` 를 붙입니다. 붙이지 않으면 바뀌지 않습니다. <Badge type="danger" text="검증 필요" />
- `overwrite` 로 가져오기 전에 지금 정의를 한 번 더 내보냅니다. 파일을 만든 뒤에 고친 내용은 없어집니다.
- 정책을 가져오기 전에 그 정책이 가리키는 타입과 역할이 있는지 확인합니다. 없으면 실패합니다.

업무 객체와 연결을 내보내는 문장은 이렇습니다. 개수가 많으면 `bulk` 로 묶고 `commit` 으로 나눕니다.

```text
export bus 'MyPart' 'MP-0000001' '1' !relationship !history xml into file 'C:/work/MP-0000001.xml';
export businessobject 'MyPart' * * where "current == 'Release'" xml bulk force !archive !captured !relationship into file 'C:/work/MyPart.xml';
export connection 'EBOM' where "attribute[Quantity] > 1" xml into file 'C:/work/EBOM.xml';
import bus * * * bulk preserve force !relationship commit 100 continue from file 'C:/work/MyPart.xml' use exception 'C:/work/MyPart.err';
```

## JPO 에서

```java
String types = MqlUtil.mqlCommand(context,
        "list $1 $2 select $3 $4 dump $5", "type", "My*", "name", "derived", "|");
for (String line : types.split("\n")) {
    String[] cols = line.split("\\|", -1);
}
```

값을 `$` 인자로 전달하는 규칙은 [JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기) 에 있습니다. 스키마를 바꾸는 문장은 화면 코드에 넣지 않고 배포 스크립트로 실행합니다.
