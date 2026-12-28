# select 표현식 (읽을 항목 지정) <Badge type="info" text="원본 분석" />

`print`, `temp query`, `expand`, `list` 의 `select` 뒤에 적는 **읽을 값의 이름** 입니다. JPO 의 `getInfo`, `getRelatedObjects`, 화면 `table` 의 열에 적는 식도 같은 문법입니다. 결과를 어떤 형식으로 받는지는 [결과 모양 정하기](/schema/api/output), JPO 에서 쓰는 상수 이름은 [DomainObject 의 select 문법](/jpo/domain-object#select-문법) 에 있습니다.

## 한눈에 보기

| 알고 싶은 것 | select |
| --- | --- |
| id, 타입, 이름, 리비전 | `id`, `type`, `name`, `revision` |
| 지금 상태, 상태 전체 | `current`, `state` |
| 속성 값 | `attribute[MyColor]` |
| 최신 리비전의 id | `last.id` |
| 최신 리비전인지 | `evaluate[revision == last]` |
| 고칠 권한이 있는지 | `current.access[modify]` |
| 릴리스한 일시 | `state[Release].actual` |
| 자식의 이름 | `from[EBOM].to.name` |
| 부모의 id | `to[EBOM].from.id` |
| 연결의 수량 | `from[EBOM].attribute[Quantity]` |
| 자식이 있는지 | `from[EBOM]` |
| 파일 이름 | `format.file.name` |
| 이 타입이나 그 하위 타입인지 | `type.kindof[Part]` |

```text
print bus 1234.5678.9012.3456
    select id current attribute[MyColor] last.id from[EBOM].to.name
    dump |;
```

::: tip 쓸 수 있는 이름을 서버에게 물어보기
`print bus selectable;` 을 실행하면 객체에 쓸 수 있는 select 이름이 모두 나옵니다 ([문법 스스로 찾기](/schema/api/syntax#문법-스스로-찾기)).
:::

## 문법

| 형태 | 뜻 | 예 |
| --- | --- | --- |
| `이름` | 값 하나 | `current` |
| `이름[인자]` | 여럿 가운데 하나를 고름 | `attribute[MyColor]` |
| `이름` (값이 여러 개인 항목을 인자 없이) | 모두 | `attribute.name`, `state`, `revisions` |
| `이름[패턴*]` | 이름이 패턴에 맞는 것 모두 | `assignment[Grant*].name` |
| `앞.뒤` | 앞에서 얻은 것의 값을 다시 읽음 | `last.id`, `owner.fullname` |
| `앞.*` | 그 아래 값 모두 | `unit[kg].*` |
| <code>관계[이름&#124;조건]</code> | 조건에 맞는 연결만 | <code>from[EBOM&#124;to.current == 'Release'].to.name</code> |
| `evaluate[식]` | 식을 계산한 값 | `evaluate[revision == last]` |
| `program[JPO …]` | JPO 를 호출해 받은 값 | `program[MyPartUtil -method getLabel ${OBJECTID}]` |

- 대괄호 안 이름에 공백이 있어도 **따옴표로 묶지 않습니다**: `attribute[Route Status]`.
- `.` 으로 몇 단계든 이어 갑니다. 앞이 객체면 그 뒤에 객체의 select 를, 앞이 연결이면 연결의 select 를 씁니다.
- select 사이는 **공백** 으로 나눕니다. 쉼표를 쓰지 않습니다.
- 조건은 [where 식](/schema/api/where) 과 같은 문법이고 값은 `'...'` 로 감쌉니다.
- select 이름은 소문자로 적습니다. OOTB 에는 `Type`, `kindOf` 처럼 대문자를 섞어 쓴 곳도 있어, select 이름은 대소문자를 가리지 않는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 속성, 타입, 상태의 **이름** 은 대소문자를 가립니다.

### evaluate

식의 결과를 값처럼 받습니다. `TRUE`, `FALSE` 를 받거나, `if` 로 원하는 문자열을 받습니다.

```text
print bus 1234.5678.9012.3456 select evaluate[revision == last] dump;
print bus 1234.5678.9012.3456
    select evaluate[if (current == 'Release') then ('완료') else ('작업 중')] dump;
print bus 1234.5678.9012.3456
    select evaluate[if (attribute[Title] != '') then (attribute[Title]) else (name)] dump;
```

셋째는 `Title` 이 비었으면 이름을 받습니다. OOTB 화면이 제목을 보일 때 쓰는 형태입니다. JPO 결과 Map 의 키도 이 긴 문자열 전체입니다.

### `$<…>` 는 화면 정의에서만

`table` 의 열이나 `form` 의 필드에 적힌 `$<attribute[attribute_Originator].value>` 는 **심볼릭 이름을 실제 이름으로 바꾸는 화면의 표기** 입니다. MQL 이나 JPO 에 그대로 넣으면 안 됩니다 ([UI 정의에서](/jpo/domain-object#는-jpo-가-아니라-ui-정의에서)).

## 객체

`print bus`, `temp query bus`, `expand bus … select bus`, 그리고 `from[R].to` 처럼 객체를 가리킨 뒤에 씁니다.

### 기본 값

| select | 값 | 예 |
| --- | --- | --- |
| `id` | 객체 id | `1234.5678.9012.3456` |
| `physicalid` | 서버를 옮겨도 같은 id. 32자리 | `A1B2C3D4…` |
| `type`, `name`, `revision` | 타입, 이름, 리비전 | `MyPart`, `MP-0000001`, `1` |
| `current` | 지금 상태 | `Release` |
| `policy`, `vault` | 정책, vault | `MyPartPolicy` |
| `description` | 설명 | |
| `owner` | 소유자 | `userA` |
| `organization`, `project` | 조직, 협업 공간 | `MyCompany`, `MyProject` |
| `originated`, `modified` | 생성 일시, 수정 일시 | `12/23/2026 10:15:42 AM` |
| `originated.generic`, `modified.generic` | 서버 설정과 관계없는 한 가지 형식의 일시 | |
| `exists` | 객체가 있으면 `TRUE` ([없는 객체](/schema/api/print#없는-객체)) | `TRUE` |
| `locked`, `locker` | 잠겼는지, 잠근 사람 ([잠금](/schema/api/access#잠금)) | `TRUE`, `userA` |
| `reserved`, `reservedby` | 예약됐는지, 예약한 사람 ([예약](/schema/api/access#예약)) | `TRUE`, `userA` |
| `reservedstart`, `reservedcomment` | 예약한 일시, 예약 의견 | |
| `updatestamp`, `cestamp` | 변경 식별값. 객체가 바뀔 때마다 달라지므로, 읽은 뒤에 바뀌었는지 비교할 때 씀 | |

- `owner.fullname`, `owner.email` 로 소유자의 이름과 메일을 바로 읽습니다.
- `owner.isaperson`, `owner.isarole`, `owner.isagroup` 으로 소유자가 사람인지 역할인지 봅니다.

### 타입과 정책

| select | 값 |
| --- | --- |
| `type.kindof[Part]` | 타입이 `Part` 이거나 그 하위 타입이면 `TRUE` |
| `type.kindof` | 맨 위 타입의 이름 |
| `type.derived` | 바로 위 타입 |
| `type.property[P].value`, `policy.property[P].value` | 타입, 정책의 [property](/schema/api/admin#property) 값 |
| `interface` | 붙은 인터페이스 이름 (여러 값) |
| `interface[MyExtension]` | 붙어 있으면 `TRUE` |

- `type.` , `policy.` 뒤에는 [관리 객체](#관리-객체) 표의 select 를 모두 이어 쓸 수 있습니다.

## 리비전

| select | 값 |
| --- | --- |
| `revisions` | 모든 리비전 이름 (여러 값, 오래된 것부터) |
| `revisions.id`, `revisions.current` | 모든 리비전의 id, 상태 |
| `revisions[2].id` | 리비전 이름이 `2` 인 것의 id |
| `first`, `last` | 첫 리비전, 마지막 리비전. `last.id`, `last.current` 처럼 이어 씀 |
| `previous`, `next` | 바로 앞, 바로 뒤 리비전. 없으면 빈 값 |
| `islast` | 마지막 리비전이면 `TRUE` |
| `revindex` | 몇 번째 리비전인지 |

```text
print bus 1234.5678.9012.3456 select revision last last.id last.current dump |;
print bus 1234.5678.9012.3456 select revisions.revision revisions.current;
```

**메이저와 마이너.** 제품 구조의 실제 제품(`VPMReference`) 같은 타입은 메이저 리비전과 마이너 리비전을 함께 씁니다(`A.1`, `A.2`, `B.1`). 리비전을 하나만 쓰는 정책이면 위 표만 보면 됩니다.

| select | 값 |
| --- | --- |
| `majorrevision`, `minorrevision` | 메이저 리비전 (`A`), 마이너 리비전 (`1`) |
| `minorrevisions` | 같은 메이저 리비전에 속한 마이너 리비전 모두 |
| `firstminor`, `lastminor`, `previousminor`, `nextminor` | 같은 메이저 리비전 안에서 첫, 마지막, 앞, 뒤 마이너 리비전 |
| `majorid` | 메이저 리비전의 id. 같은 메이저 리비전에 속한 마이너 리비전은 이 값이 같음 |
| `majorid.lastmajorid`, `previousmajorid`, `nextmajorid` | 마지막, 앞, 뒤 메이저 리비전의 id |
| `isbestsofar`, `bestsofar` | 그 메이저 리비전을 대표하는 마이너 리비전인지, 대표하는 마이너 리비전. 고르는 기준은 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `ispublished`, `lastpublished` | 공개(published)된 리비전인지, 마지막으로 공개된 리비전 |
| `logicalid` | 개정해도 바뀌지 않는 id. 복제하면 새로 생김 |

```text
print bus 1234.5678.9012.3456 select majorid.lastmajorid.bestsofar.id dump;
```

OOTB 는 이 식으로 최신 메이저 리비전을 대표하는 마이너 리비전의 id 를 찾습니다.

## 상태와 권한

| select | 값 |
| --- | --- |
| `current` | 지금 상태 이름 |
| `state` | 정책의 상태 이름 모두 (여러 값) |
| `state[S].actual`, `state[S].start`, `state[S].end` | 상태 S 에 들어간 때, 시작된 때, 떠난 때 |
| `state[S].duration`, `current.duration` | 머문 기간 |
| `current.actual` | 지금 상태에 들어간 때 |
| `current.satisfied` | 지금 상태의 승인 조건을 채웠으면 `TRUE` |
| `current.revisionable` | 지금 상태에서 개정할 수 있으면 `TRUE` |
| `current.majorrevisionable`, `current.minorrevisionable` | 새 메이저 리비전, 새 마이너 리비전을 만들 수 있으면 `TRUE` |
| `state[S].signature[G].signed` | 서명 G 를 했으면 `TRUE` |
| `state[S].signature[G].approved`, `rejected`, `ignored` | 승인, 거부, 건너뛰기를 했으면 `TRUE` |
| `state[S].signature[G].signer`, `comment` | 서명한 사람, 의견 |
| `state[S].signature[G].hasapprove`, `hasreject`, `hasignore` | 지금 로그인한 사람이 승인, 거부, 건너뛰기를 할 수 있으면 `TRUE` |

날짜와 서명의 자세한 뜻과 예는 [일정](/schema/api/lifecycle#일정) 과 [approve bus](/schema/api/lifecycle#approve-bus) 에 있습니다.

| 권한 select | 값 |
| --- | --- |
| `current.access[modify]` | 지금 로그인한 사람에게 그 권한이 있으면 `TRUE` |
| `current.access[modify,changename]` | 여러 권한을 한 번에. 모두 있어야 `TRUE` 인 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `current.access` | 가진 권한 목록. 모두 있으면 `all` |
| `grantee`, `grantor`, `granteeaccess` | [위임](/schema/api/access#위임) 받은 사람, 위임한 사람, 위임된 권한 (여러 값) |
| `ownership`, `ownership.project`, `ownership.organization`, `ownership.access`, `ownership.comment` | [공유](/schema/api/access#공유) 항목 (여러 값) |

- **읽을 권한이 없으면 값 대신 문자열 `#DENIED!` 가 나옵니다.** 연결을 따라간 객체를 읽을 권한이 없을 때 자주 봅니다. OOTB 도 값이 `#DENIED!` 인지 따로 확인합니다.

## 속성

| select | 값 |
| --- | --- |
| `attribute[MyColor]`, `attribute[MyColor].value` | 속성 값. 둘은 같음 |
| `attribute[Owner.Name]` | 타입이나 인터페이스에 딸린 속성은 점이 든 전체 이름으로 적음 |
| `attribute.name`, `attribute.value` | 가진 속성의 이름 모두, 값 모두 |
| `attribute[A].type` | 자료형 (`string`, `real`, `integer`, `boolean`, `date`, `timestamp`, `binary`) |
| `attribute[A].range` | 고를 수 있는 값 |
| `attribute[A].size` | 값이 여러 개인 속성의 값 개수로 보임 <Badge type="danger" text="검증 필요" /> |
| `attribute[A].generic` | 날짜 속성을 한 가지 형식으로 |

```text
print bus 1234.5678.9012.3456 select attribute[MyColor] attribute[MyWeight] dump |;
print bus 1234.5678.9012.3456 select attribute.value;
```

둘째 문장의 결과입니다.

```text
business object  MyPart MP-0000001 1
    attribute[MyColor].value = RED
    attribute[MyWeight].value = 10.0
```

**단위가 있는 속성** ([dimension](/schema/api/admin-schema#dimension)). `1.1 yd` 로 넣었고 기준 단위가 cm 일 때입니다.

| select | 값 |
| --- | --- |
| `attribute[A].inputvalue` | 사람이 넣은 값 |
| `attribute[A].inputunit` | 사람이 넣은 단위 (`yd`) |
| `attribute[A].inputvalue.tostring` | 넣은 값과 단위 (`1.1 yd`) |
| `attribute[A].value`, `attribute[A].dbvalue` | 기준 단위로 바꿔 저장한 숫자 (`100.584`) |
| `attribute[A].unitvalue[cm]` | 적은 단위로 바꾼 값 <Badge type="danger" text="검증 필요" /> |

- 화면에 보일 때는 `inputvalue` 와 `inputunit`, 계산할 때는 `value` 를 씁니다. `value` 만 보여 주면 사람이 넣은 숫자와 달라 보입니다.
- 화면의 `table`, `form` 은 `attribute[A].value` 라고 적어도 `inputvalue.tostring` 으로 바꿔 읽습니다. 그래서 화면과 MQL 의 값이 다를 수 있습니다.
- 속성 이름을 틀려도 오류 없이 빈 값이 나오는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 값이 계속 비면 `print type 'MyPart' select attribute dump |` 로 이름을 확인합니다.

## 파일

| select | 값 | 예 |
| --- | --- | --- |
| `format.hasfile` | 파일이 있으면 `TRUE` (포맷마다 하나) | `TRUE` |
| `format.file.name` | 모든 파일 이름 (여러 값) | `drawing.pdf` |
| `format[generic].file.name` | 포맷 하나의 파일 이름 | |
| `format.file.format` | 파일마다의 포맷 | `generic` |
| `format.file.size` | 크기 (바이트) | `20480` |
| `format.file.modified` | 파일을 넣거나 고친 일시 | |
| `format.file.checksum` | 체크섬. 파일 내용이 같은지 비교할 때 씀 | |
| `format.file.store`, `format.file.location` | 저장된 store, location | `STORE` |
| `format.file.capturedfile` | 서버 디스크에 저장된 파일 이름 | |
| `format.file.fileid` | 파일 id | |
| `format[generic].file[drawing.pdf].size` | 파일 하나의 값 | `20480` |

```text
print bus 1234.5678.9012.3456 select format.file.name format.file.format format.file.size;
```

파일의 값을 읽는 예는 [파일 목록](/schema/api/file#파일-목록) 에 있습니다.

## 이력

| select | 값 |
| --- | --- |
| `history` | 이력 모두, 한 건에 한 행씩 |
| `history.promote`, `history.changeowner` | 그 이벤트의 이력만 |
| `history.event`, `history.user`, `history.time`, `history.state`, `history.description` | 이력의 한 항목(이벤트, 사용자, 일시, 상태, 설명)만 |
| `history.count` | 이력 건수 |
| `history.user[-1]` | 마지막 이력의 사용자 |

이력의 형식, 이벤트 이름, 예는 [이력 읽기](/schema/api/history#이력-읽기) 에 있습니다.

## 연결을 따라가기

객체에서 시작해 **연결과 그 반대편 객체** 의 값을 읽습니다. 방향은 화살표로 생각합니다. `EBOM` 의 화살표는 부모(from)에서 자식(to)을 가리킵니다.

| 시작하는 객체 | 읽을 대상 | select |
| --- | --- | --- |
| 부모 | 자식의 값 | `from[EBOM].to.name` |
| 자식 | 부모의 값 | `to[EBOM].from.name` |
| 부모 | 자식과의 연결 | `from[EBOM].id`, `from[EBOM].attribute[Quantity]` |
| 자식 | 부모와의 연결 | `to[EBOM].id`, `to[EBOM].attribute[Quantity]` |

```text
print bus 1234.5678.9012.3456
    select from[EBOM].to.name from[EBOM].to.revision from[EBOM].attribute[Quantity];
```

```text
business object  MyPart MP-0000001 1
    from[EBOM].to.name = MP-0000002
    from[EBOM].to.name = MP-0000003
    from[EBOM].to.revision = 1
    from[EBOM].to.revision = 2
    from[EBOM].attribute[Quantity] = 2.0
    from[EBOM].attribute[Quantity] = 1.0
```

- 자식이 여럿이면 값도 여럿입니다. **select 마다 모든 값이 이어서** 나오고, 순번이 같은 값끼리 같은 연결의 값입니다. 연결마다 한 행으로 짝지어진 결과가 필요하면 [expand bus](/schema/api/expand) 를 씁니다.
- `EBOM` 을 상속한 하위 관계가 있으면 그 연결도 함께 나옵니다.

**연결이 있는지만 보기.** 뒤에 아무것도 안 붙이면 `TRUE` 나 `FALSE` 가 나옵니다.

```text
print bus 1234.5678.9012.3456 select from[EBOM] to[EBOM] dump |;
```

```text
TRUE|FALSE
```

**여러 단계.** 부모의 부모, 자식에 연결된 문서처럼 여러 단계를 이어서 읽습니다.

```text
print bus 1234.5678.9012.3456 select to[EBOM].from.to[EBOM].from.name dump |;
print bus 1234.5678.9012.3456 select from[EBOM].to.from[XXRelMyPartToMyDoc].to.name dump |;
print bus 1234.5678.9012.3456 select from[EBOM].to.last.id dump |;
```

**조건에 맞는 연결만.** 대괄호 안 `|` 뒤에 조건을 적습니다. 조건의 기준은 **연결** 입니다. 연결의 값은 그대로 적습니다. 반대편 객체의 값은 `from[…]` 안에서는 앞에 `to.` 를, `to[…]` 안에서는 앞에 `from.` 을 붙입니다.

```text
print bus 1234.5678.9012.3456 select from[EBOM|to.current == 'Release'].to.name dump |;
print bus 1234.5678.9012.3456 select from[EBOM|attribute[Quantity] > 1].to.name dump |;
print bus 1234.5678.9012.3456 select from[EBOM|to.id == '2345.6789.0123.4567'].id dump |;
```

셋째는 "이 부모와 이 자식 사이의 연결 id" 를 얻는 문장입니다.

**그 밖의 형태**

| select | 뜻 |
| --- | --- |
| `relationship[EBOM].id` | 방향을 가리지 않고 이 객체에 달린 연결 <Badge type="danger" text="검증 필요" /> |
| `from[*].to.name` | 모든 관계를 따라감 <Badge type="danger" text="검증 필요" /> OOTB 는 거의 쓰지 않으므로 관계 이름을 적습니다 |
| `from[EBOM].businessobject.name` | `from[EBOM].to.name` 과 같은 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `from[R].torel.to.name` | 반대편이 객체가 아니라 **연결** 일 때, 그 연결의 값 |
| `paths[P].path.element.physicalid` | [경로(path)](/data-model/path) 에 든 객체의 물리 id. 이슈와 변경이 대상을 가리키는 방식 |

## 연결

연결 하나의 값입니다. `print connection`, `query connection`, `expand bus … select rel`, 그리고 `from[EBOM].` 바로 뒤에 씁니다.

| select | 값 | 예 |
| --- | --- | --- |
| `id`, `physicalid` | 연결 id | `5678.1234.9012.3456` |
| `type`, `name` | 관계 이름 | `EBOM` |
| `attribute[Quantity]` | 연결의 속성 값 | `2.0` |
| `from.id`, `to.id` | 양쪽 객체의 id | |
| `from.name`, `to.current`, `to.attribute[A]` | 양쪽 객체의 값. [객체](#객체) 의 select 를 모두 이어 씀 | |
| `interface`, `interface[I]` | 연결에 붙은 인터페이스 | |
| `owner`, `originated`, `modified` | 연결의 소유자, 생성 일시, 수정 일시 | |
| `history` | 연결의 이력 | |

```text
print connection 5678.1234.9012.3456 select type from.name to.name attribute[Quantity] dump |;
```

```text
EBOM|MP-0000001|MP-0000002|2.0
```

**연결에 달린 연결.** 관계의 끝이 객체가 아니라 다른 연결일 수 있습니다. 대용 부품(Substitute, 화면에는 "교체")처럼 BOM 라인(`EBOM` 연결 하나)에 딸린 것을 나타낼 때 씁니다.

| select | 뜻 |
| --- | --- |
| `fromrel.id`, `torel.id` | 이 연결의 from 끝, to 끝이 연결일 때 그 연결 |
| `frommid[R].to.name` | 이 연결에서 **나가는** 연결 R 의 반대편 객체 |
| `tomid[R].from.name` | 이 연결로 **들어오는** 연결 R 의 반대편 객체 |

```text
print bus 1234.5678.9012.3456 select from[EBOM].frommid[EBOM Substitute].to.name dump |;
```

### `[connection]` 붙이기

JPO 의 `getRelatedObjects` 처럼 객체 값과 연결 값을 **한 Map** 에 받으면 `id` 가 둘 다 있어 겹칩니다. 연결 값의 이름 끝에 `[connection]` 을 붙여 구별합니다.

| select | 값 | 상수 |
| --- | --- | --- |
| `id[connection]` | 연결 id | `DomainConstants.SELECT_RELATIONSHIP_ID` |
| `name[connection]`, `type[connection]` | 관계 이름 | `DomainRelationship.SELECT_NAME`, `SELECT_TYPE` |
| `from.id[connection]` | 연결의 from 쪽 객체 id | `DomainRelationship.SELECT_FROM_ID` |
| `physicalid[connection]`, `originated[connection]` | 연결의 physical id, 생성 일시 | |

## 관리 객체

`print 종류 이름 select …`, `list 종류 패턴 select …` 에 씁니다 ([list](/schema/api/admin#list), [print](/schema/api/admin#print)). 객체 select 에서 `type.`, `policy.`, `interface.` 뒤에 이어 쓸 수도 있습니다.

**모든 종류에 공통**

| select | 값 |
| --- | --- |
| `name`, `description`, `hidden` | 이름, 설명, 숨김 |
| `originated`, `modified` | 생성 일시, 수정 일시 |
| `property[P].value` | property 값 |
| `property.name`, `property.value`, `property[P].to` | property 이름 모두, 값 모두, 가리키는 관리 객체 |
| `package`, `id` | 속한 패키지(package), 관리 객체의 id |

### type, relationship, interface

| 종류 | select | 값 |
| --- | --- | --- |
| type | `attribute`, `immediateattribute` | 속성 (물려받은 것까지), 직접 붙은 것만 |
| type | `derived`, `derivative` | 바로 위 타입, 하위 타입 모두 |
| type | `immediatederivative` | 바로 아래 타입만 |
| type | `kindof[T]` | T 이거나 그 하위면 `TRUE` |
| type | `abstract`, `composed` | 직접 객체를 만들 수 없는 추상 타입인지, 정의에 `composed` 를 켰는지(뜻은 확인하지 못함) |
| type | `policy` | 쓸 수 있는 정책 |
| type | `trigger`, `immediatetrigger` | 트리거 (물려받은 것까지), 직접 붙은 것만 |
| relationship | `fromtype`, `totype` | from, to 쪽에 올 수 있는 타입 (여러 값) |
| relationship | `fromcardinality`, `tocardinality` | from 쪽, to 쪽 객체가 하나인지 여럿인지 |
| relationship | `fromreviseaction`, `toreviseaction`, `fromcloneaction`, `tocloneaction` | 개정, 복제할 때 연결을 처리하는 방식 (`none`, `replicate`, `float`) |
| relationship | `preventduplicates` | 같은 두 객체를 두 번 잇지 못하게 막는지 |
| relationship | `attribute`, `derived`, `rule`, `trigger` | 속성, 상위 관계, rule, 트리거 |
| interface | `attribute`, `type`, `relationship` | 속성, 붙일 수 있는 타입과 관계 |
| interface | `derived`, `derivative`, `immediatederivative` | 부모 인터페이스, 하위 모두, 바로 아래만 |
| interface | `allparents`, `allchildren` | 상위 모두, 하위 모두 |

```text
print type 'MyPart' select derived abstract attribute dump |;
list type * where "attribute == 'MyColor'" select name dump;
print relationship 'EBOM' select fromtype fromcardinality totype tocardinality;
```

### attribute, dimension

| 종류 | select | 값 |
| --- | --- | --- |
| attribute | `type`, `default`, `range` | 자료형, 기본값, 고를 수 있는 값 |
| attribute | `multiline`, `maxlength` | 여러 줄을 입력할 수 있는지, 최대 길이 |
| attribute | `valuetype` | 값이 하나인지 여러 개인지 |
| attribute | `resetonclone`, `resetonrevision` | 복제, 개정할 때 기본값으로 되돌리는지 |
| attribute | `dimension`, `owner`, `trigger` | 단위 정의(dimension), 딸린 타입이나 인터페이스, 트리거 |
| dimension | `unit`, `dbunit` | 단위 모두, 저장하는 기준 단위 |
| dimension | `unit[U].label`, `multiplier`, `offset`, `default` | 단위의 라벨, 배수, 더하는 값, 기본 단위인지 |

`range` 는 `= RED` 처럼 **비교 기호가 앞에** 붙어 나옵니다. OOTB 는 앞의 `= ` 를 떼고 씁니다.

### policy, rule

| 종류 | select | 값 |
| --- | --- | --- |
| policy | `state` | 상태 이름 모두 |
| policy | `type`, `format`, `defaultformat`, `store` | 쓰는 타입, 포맷, 기본 포맷, 저장소 |
| policy | `minorsequence`, `majorsequence`, `delimiter`, `revision` | 마이너 리비전의 순서, 메이저 리비전의 순서, 둘 사이의 구분자. `revision` 은 `sequence` 절에 적은 리비전의 순서 |
| policy | `state[S].autopromote` | 서명이 모두 채워지면 자동으로 승급하는 상태인지 |
| policy | `state[S].minorrevisionable`, `majorrevisionable`, `versionable`, `checkouthistory` | 상태의 설정 |
| policy | `state[S].trigger` | 상태의 트리거 |
| policy | `state[S].owneraccess`, `publicaccess` | 소유자, 모두에게 준 권한 |
| policy | `state[S].user[U].access`, `state[S].user.access` | 사용자 U 의 권한, 사용자마다의 권한 |
| policy | `state[S].user[U].filter`, `localfilter`, `key`, `login`, `organization`, `project`, `owner` | 권한 항목에 붙은 조건 |
| policy | `state[S].signature`, `state[S].signature[G].approve`, `reject`, `ignore` | 서명 이름, 서명할 수 있는 사람 |
| policy | `allstate.user.access` 등 | 모든 상태에 공통인 권한. `state[S]` 자리에 `allstate` |
| rule | `policy` | 이 rule 을 쓰는 정책 |
| rule | `user.access`, `user[U].access`, `owner.*`, `public.*` | 권한 항목. select 이름은 policy 와 같음 |

```text
print policy 'MyPartPolicy' select state dump |;
print policy 'MyPartPolicy' select state[Release].user[VPLMProjectLeader].access dump |;
```

### person, role, group

| 종류 | select | 값 |
| --- | --- | --- |
| person | `fullname`, `email`, `phone`, `address` | 이름, 메일, 전화, 주소 |
| person | `assignment` | 가진 역할과 그룹 모두 |
| person | `isassigned[R]` | R 에 속하면 `TRUE` |
| person | `assignment[R*].name`, `project`, `org`, `role` | 이름이 맞는 역할의 이름, 협업 공간, 조직, 역할 |
| person | `product` | 받은 라이선스 제품 |
| person | `system`, `business`, `inactive` | 시스템 관리자, 비즈니스 관리자, 비활성인지 |
| person | `application` | 기본 application 의 이름 (예: `VPLM`) |
| person | `site`, `vault`, `iconmailenabled` | 사이트, 기본 vault, 3DSpace 내부 알림(IconMail)을 받는지 |
| role | `parent`, `ancestor`, `child` | 바로 위, 위 모두, 아래 역할 |
| role | `person`, `person[U]` | 속한 사람, U 가 속하면 `TRUE` |
| role | `project`, `org`, `maturity` | 보안 컨텍스트의 협업 공간, 조직, 협업 공간의 공개 범위(객체의 성숙도와 다름) |
| role | `isaproject`, `isanorg` | 협업 공간인지, 조직인지 |
| group | `person`, `person[U]`, `parent`, `child` | 속한 사람, U 가 속하는지, 상위 그룹, 하위 그룹 |

```text
print person 'userA' select fullname isassigned[VPLMProjectLeader] dump |;
print role 'VPLMProjectLeader' select person dump |;
```

### program, page

| 종류 | select | 값 |
| --- | --- | --- |
| program | `code` | 소스 코드 |
| program | `isjavaprogram`, `ismqlprogram`, `classname` | JPO 인지, MQL 프로그램인지, 서버가 만든 Java class 이름 |
| program | `execute`, `user` | 실행 방식, 실행할 때의 사용자 |
| page | `content`, `mime` | 내용, MIME 타입 |

### command, menu, table, form, portal, channel

| 종류 | select | 값 |
| --- | --- | --- |
| command | `label`, `href`, `alt` | 라벨, 링크 주소, 툴팁 |
| command | `setting[S].value`, `setting.name`, `setting.value` | 설정 하나, 설정 모두 |
| command | `user`, `global` | 볼 수 있는 사람, 모두에게 보이는지 |
| command | `code`, `parent` | 함께 저장한 자바스크립트 코드, 이 command 가 속한 menu 와 channel |
| menu | `child`, `command`, `parent` | 아래 menu 와 command 모두, command 만, 위 menu |
| menu | `label`, `href`, `setting[S].value` | command 와 같음 |
| table | `column` | 열 이름 모두 |
| table | `column[C].label`, `expression`, `expressiontype`, `number`, `setting[S].value` | 열의 라벨, 식, 식의 종류, 순번, 설정 |
| form | `field`, `field[F].label`, `expression`, `expressiontype`, `number`, `setting[S].value` | table 의 column 과 같음 |
| portal | `channel`, `place`, `height`, `parent` | 채널, 채널의 위치, 높이, 이 portal 이 속한 곳 |
| channel | `command`, `height`, `parent` | 탭으로 보이는 command, 높이, 이 channel 이 속한 portal |

```text
print command 'MyCommand' select label href setting[Registered Suite].value dump |;
print table 'MyTable' system select column[Name].expression dump;
list command * where "href ~~ '*MyPartUtil*'" select name href dump |;
```

화면에서 쓰는 `table` 은 이름 뒤에 `system` 을 붙입니다 ([table](/schema/api/admin-ui#table)).

### vault, store, format

| 종류 | select | 값 |
| --- | --- | --- |
| vault | `oid`, `suffix`, `shared` | 내부 번호, DB 테이블 이름의 접미사, 공유 vault 인지 |
| store | `type`, `path`, `host` | 종류, 저장 경로, 서버 |
| store | `hashed`, `encrypted`, `locked`, `offline` | 파일 이름을 바꿔 저장하는지, 암호화하는지, 잠겼는지, 사용을 중지했는지 |
| format | `version`, `suffix`, `mime` | 버전, 파일 확장자, 종류 |

위 표의 `format` 행은 select 이름만 확인했습니다. <Badge type="danger" text="검증 필요" /> `print format 'generic'` 으로 전체를 볼 수 있습니다.

## 값이 여러 개일 때

`state`, `revisions`, `from[EBOM].to.name` 처럼 값이 여럿인 select 의 결과입니다.

| 받는 곳 | 모양 |
| --- | --- |
| `dump` 없음 | `select식 = 값` 행이 값마다 하나씩 |
| <code>dump &#124;</code> | 한 select 의 값이 모두 나온 뒤 다음 select 의 값. **경계 표시가 없음** |
| JPO `getInfo` (객체 하나) | 첫 값만 |
| JPO `getInfoList` | `StringList` 로 모두 |
| JPO `DomainObject.getInfo(context, ids, selects)` | 값들을 `\u0007` 로 이은 문자열 하나. 목록으로 받으려면 `multiSelects` 인자에 넣음 |

```text
print bus 1234.5678.9012.3456 select current state dump |;
```

```text
Release|In Work|In Approval|Release|Obsolete
```

- 첫 번째 열이 `current`, 나머지가 `state` 입니다. 값이 여럿인 select 는 **하나만, 맨 뒤에** 둡니다.
- 둘 이상 필요하면 [tcl](/schema/api/output#tcl) 이나 [json](/schema/api/output#json) 으로 받거나 문장을 나눕니다.
- where 에서 쓸 때의 뜻은 [값이 여러 개인 select](/schema/api/where#값이-여러-개인-select), JPO 에서 받는 법은 [여러 값 select](/jpo/domain-object#여러-값-select) 에 있습니다.

## 주의

- **값이 비어 있으면 방향을 확인합니다.** `print bus 객체id select from[EBOM] to[EBOM] dump |` 로 어느 쪽에 연결이 있는지 보고, 반대였으면 `from` 과 `to` 를 바꿉니다.
- **대괄호 안에는 따옴표를 쓰지 않습니다.** `attribute['MyColor']` 가 아니라 `attribute[MyColor]` 입니다.
- **select 항목은 쉼표가 아니라 공백으로 나눕니다.** `select id, name` 이 아니라 `select id name` 입니다.
- **값이 여럿인 select 는 맨 뒤에 하나만 둡니다.** 중간에 두면 그 뒤의 열이 밀립니다. 값 안에 구분자가 들어 있어도 밀리므로, 값에 나오지 않는 구분자를 고릅니다.
- **JPO 에서는 요청한 select 문자열을 그대로 Map 의 키로 씁니다.** `attribute[A].value` 로 요청했으면 `attribute[A].value` 로 꺼냅니다. `attribute[A]` 로는 값이 나오지 않습니다.
