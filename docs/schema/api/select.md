# select 표현식 <Badge type="info" text="원본 분석" />

`print`, `temp query`, `expand`, `list` 의 `select` 뒤에 쓰는 식입니다. JPO 의 `getInfo`, `getRelatedObjects` 에 넘기는 select 문자열도 같은 문법입니다. OOTB 코드가 실제로 쓰는 것을 모았고, 코드만으로 뜻을 확정하지 못한 것은 표시했습니다.

JPO 에서 자주 쓰는 select 와 상수 이름은 [DomainObject 의 select 문법](/jpo/domain-object#select-문법) 에 있습니다.

## 문법

| 꼴 | 뜻 | 예 |
| --- | --- | --- |
| `이름` | 값 하나 | `current` |
| `이름[인자]` | 인자로 고른 값 | `attribute[MyColor]` |
| `앞.뒤` | 앞에서 얻은 객체나 정의의 값을 다시 읽음 | `last.id`, `policy.property[X].value` |
| `from[관계].to.값` | 연결을 따라가 반대편 객체의 값 | `from[EBOM].to.name` |
| <code>from[관계&#124;조건].to.값</code> | 조건에 맞는 연결만 따라감 | <code>from[EBOM&#124;to.current=='Release'].to.name</code> |

- 괄호 안 이름에 공백이 있어도 따옴표로 묶지 않습니다 (`attribute[Controlled Print Recall Status]`).
- `.` 으로 몇 단계든 이어 갑니다. OOTB 에는 연결을 다섯 번 건너는 select 도 있습니다.
- 조건은 [where 식](/schema/api/where) 과 같은 문법입니다. 값은 작은따옴표로 감쌉니다 (`to.id=='...'`). `&&` 로 조건을 잇고, 조건 안에 다시 select 를 써도 됩니다.
- `attribute[].type` 처럼 괄호를 비운 꼴과 `assignment[Grant*]` 처럼 `*` 를 쓴 꼴도 OOTB 에 있습니다. 모든 이름, 패턴에 맞는 이름을 뜻하는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- JPO 에 넘기는 select 는 `$<...>` 를 쓰지 않습니다. `$<...>` 는 UI 정의에서 심볼릭 이름을 바꾸는 표기입니다 ([`$<...>` 는 UI 정의에서](/jpo/domain-object#는-jpo-가-아니라-ui-정의에서)).

## 객체

`print bus`, `temp query bus`, `expand bus ... select bus` 와 JPO 의 객체 select 에 씁니다.

### 기본 값

| select | 값 |
| --- | --- |
| `id`, `physicalid` | 객체 id, physical id |
| `type`, `name`, `revision` | type, name, revision |
| `current` | 지금 상태 이름 |
| `policy`, `vault` | 정책, vault |
| `owner`, `organization`, `project` | 소유자, 조직, 협업 공간 |
| `description` | 설명 |
| `originated`, `modified` | 생성, 수정 일시 |
| `locked`, `locker` | 잠겼는지 (`TRUE` / `FALSE`), 잠근 사람 |
| `exists` | 있으면 `TRUE` |
| `reserved`, `reservedby` | 예약 여부, 예약한 사람 <Badge type="danger" text="검증 필요" /> |
| `logicalid`, `majorid` | 리비전, 버전을 묶는 id 로 보임 <Badge type="danger" text="검증 필요" /> |

- 없는 id 에 `exists` 를 읽으면 `FALSE` 가 올 수도, 오류가 날 수도 있어 OOTB 는 둘 다 처리합니다.

### 리비전

| select | 값 |
| --- | --- |
| `revisions` | 모든 리비전 (여러 값). `revisions[2].id` 처럼 리비전 이름으로 하나를 고름 |
| `first`, `last` | 첫 리비전, 마지막 리비전. `last.id` 처럼 이어 씀 |
| `previous`, `next` | 앞 리비전, 다음 리비전 |
| `evaluate[revision==last]` | 마지막 리비전이면 `TRUE` |

### 상태, 권한

| select | 값 |
| --- | --- |
| `state` | 정책의 상태 이름 목록 (여러 값) |
| `current.access[modify]` | 로그인 사용자가 지금 상태에서 그 권한을 가졌으면 `TRUE` |
| `current.access` | 지금 상태에서 가진 권한 목록 <Badge type="danger" text="검증 필요" /> |
| `current.satisfied` | 지금 상태의 승인 조건을 채웠는지 <Badge type="danger" text="검증 필요" /> |
| `state[S].actual`, `state[S].start`, `state[S].end` | 상태 S 에 관한 일시. 각각의 정확한 뜻은 확인하지 못함 <Badge type="danger" text="검증 필요" /> |
| `state[S].signature[G].approved` | 상태 S 의 서명 G 가 승인됐는지 <Badge type="danger" text="검증 필요" /> |
| `grantee`, `grantor`, `granteeaccess` | 권한을 위임받은 사람, 위임한 사람, 위임받은 권한 (여러 값) |

- 권한 이름은 `read`, `modify`, `promote` 같은 정책의 권한 이름입니다 ([Policy](/schema/policy)).
- OOTB 는 select 값이 `#DENIED!` 인지 따로 확인합니다. 읽을 권한이 없을 때 값 대신 오는 글자로 보입니다. <Badge type="danger" text="검증 필요" />

### 속성, 인터페이스, type

| select | 값 |
| --- | --- |
| `attribute[A]`, `attribute[A].value` | 속성 값. OOTB 는 둘을 같은 값으로 씀 |
| `attribute[A].inputvalue`, `attribute[A].inputunit`, `attribute[A].unitvalue[단위]` | 단위가 있는 속성의 입력 값, 입력 단위, 그 단위로 바꾼 값 <Badge type="danger" text="검증 필요" /> |
| `attribute[A].type` | 속성의 자료형 |
| `interface` | 붙은 인터페이스 이름 (여러 값) |
| `interface[I]` | 인터페이스 I 가 붙었는지 |
| `type.kindof[T]` | type 이 T 이거나 T 의 자식이면 `TRUE` |
| `type.property[P].value`, `policy.property[P].value` | type, 정책에 붙은 property 값 |
| `evaluate[식]` | 식을 계산한 값 |

- JPO 결과 Map 의 키는 요청한 select 글자 그대로입니다. `attribute[A].value` 로 요청했으면 그 글자로 꺼냅니다.
- 속성 이름을 틀려도 오류 없이 빈 값이 오는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 값이 계속 비면 MQL `print bus` 로 먼저 확인합니다 ([DomainObject 의 관계 select](/jpo/domain-object#관계)).

### 파일, 이력

| select | 값 |
| --- | --- |
| `format.file.name` | 모든 포맷의 파일 이름 (여러 값) |
| `format[F].file.name` | 포맷 F 의 파일 이름 |
| `format.file.size`, `format.file.format` | 파일 크기, 파일의 포맷 |
| `format.hasfile` | 파일이 있으면 `TRUE` |
| `history` | 이력. `history.checkin` 처럼 이벤트 이름으로 고름 |

- `history` 결과의 글자 모양은 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

### 연결을 따라가기

| select | 값 |
| --- | --- |
| `from[R].to.값` | 이 객체가 from 쪽인 연결 R 의 to 쪽 객체 값 (여러 값) |
| `to[R].from.값` | 이 객체가 to 쪽인 연결 R 의 from 쪽 객체 값 (여러 값) |
| `from[R].id` | 연결 R 의 연결 id |
| `from[R].attribute[A]` | 연결 R 의 속성 값 |
| `from[R]` | 연결 R 이 있으면 `TRUE` |
| <code>from[R&#124;조건].to.값</code> | 조건에 맞는 연결만 따라감 |
| `relationship[R].값` | 방향을 가리지 않는 연결 R <Badge type="danger" text="검증 필요" /> |
| `from[R].businessobject.값` | `from[R].to.값` 처럼 쓰임 <Badge type="danger" text="검증 필요" /> |

- `from[R]` 의 결과는 OOTB 가 `"TRUE".equalsIgnoreCase(값)` 처럼 대소문자를 가리지 않고 봅니다.
- 모든 관계를 고르는 `from[*]` 는 OOTB 에 쓰인 곳이 없습니다. 관계 이름을 적습니다.
- 여러 값 select 를 where 에 쓸 때는 [값이 여러 개인 select](/schema/api/where#값이-여러-개인-select) 를 봅니다.

## 연결

`print connection`, `expand bus ... select rel` 과 JPO 의 관계 select 에 씁니다.

| select | 값 |
| --- | --- |
| `id`, `physicalid` | 연결 id, physical id |
| `type`, `name` | 관계 이름. OOTB 는 `name` 의 결과도 관계 이름과 비교함 |
| `from.id`, `to.id` | from 쪽, to 쪽 객체 id |
| `from.name`, `from.type`, `from.current`, `from.attribute[A]` | from 쪽 객체의 값. `to.` 도 같음 |
| `attribute[A]` | 연결의 속성 값 |
| `originated` | 연결을 만든 일시 |
| `fromrel`, `torel` | 끝이 연결일 때 그 연결 (`torel.id`) <Badge type="danger" text="검증 필요" /> |
| `frommid`, `tomid` | 이 연결을 끝으로 둔 다른 연결 (`tomid.id`) <Badge type="danger" text="검증 필요" /> |

### `[connection]` 붙이기

`getRelatedObjects` 처럼 객체 값과 연결 값을 한 Map 에 받을 때는 연결 값에 `[connection]` 을 붙여 구별합니다.

| select | 값 | 상수 |
| --- | --- | --- |
| `id[connection]` | 연결 id | `DomainConstants.SELECT_RELATIONSHIP_ID` |
| `name[connection]`, `type[connection]` | 관계 이름 | `DomainRelationship.SELECT_NAME`, `SELECT_TYPE` |
| `from.id[connection]` | 연결의 from 쪽 객체 id | `DomainRelationship.SELECT_FROM_ID` |
| `originated[connection]`, `physicalid[connection]` | 연결의 생성 일시, physical id | |

## admin 객체

`print 종류 이름 select ...` 와 `list 종류 ... select ...` 에 씁니다 ([list, print](/schema/api/query#list-print-admin-객체)). OOTB 가 쓰는 것만 적었습니다.

| 종류 | select | 값 |
| --- | --- | --- |
| type | `derived` | 부모 type |
| type | `derivative` | 자식 type 목록 |
| type | `kindof[T]` | T 이거나 T 의 자식이면 `TRUE` |
| type | `attribute`, `immediateattribute` | 속성 목록. 뒤의 것은 이 type 에 직접 붙은 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| type | `abstract`, `hidden`, `description`, `policy`, `trigger` | 추상 여부, 숨김, 설명, 정책, 트리거 |
| policy | `state` | 상태 이름 목록 |
| policy | `state[S].revisionable`, `state[S].versionable`, `state[S].autopromote` | 상태 S 의 설정 값 |
| policy | `state[S].signature[G].approve` | 서명 G 를 승인할 수 있는 사람 |
| policy | `type`, `format`, `store`, `revision`, `minorsequence` | 쓰는 type, 포맷, 저장소, 리비전 순서 |
| attribute | `type`, `default`, `range`, `multiline`, `hidden`, `description` | 자료형, 기본값, 허용 값, 여러 줄 여부, 숨김, 설명 |
| relationship | `fromtype`, `totype` | from 쪽, to 쪽에 올 수 있는 type |
| relationship | `attribute`, `rule` | 속성 목록, rule |
| interface | `attribute`, `derived`, `allchildren` | 속성 목록, 부모, 모든 자식 |
| person | `assignment`, `isassigned[R]` | 속한 role, group 목록. R 에 속하면 `TRUE` |
| person | `system`, `inactive`, `hidden` | 관리자 여부, 비활성, 숨김 |
| role | `parent`, `ancestor`, `person` | 부모 role, 모든 조상 role, 속한 사람 |
| group | `person[U]` | U 가 속하면 `TRUE` |
| program | `code`, `classname`, `isjavaprogram` | 소스, Java class 이름, JPO 인지 |
| command | `href`, `label`, `setting[S].value` | 주소, 라벨, 설정 값 |
| menu | `child`, `parent` | 하위 command, menu 목록, 상위 menu |
| store | `path`, `type` | 저장 경로, 종류 |

- `name`, `description`, `property[P].value` 는 여러 종류에 공통으로 쓰입니다.
- 사람의 이메일, 이름 같은 값을 `print person` 의 select (`email`, `fullname`) 로 읽는 곳은 OOTB 에 없습니다.
- 여러 값이 오는 select 의 구분자는 `dump` 로 정합니다 ([조회 명령](/schema/api/query#select-dump-recordsep)).

## 값이 여러 개일 때

**MQL 결과** 는 `dump 구분자` 로 모든 select 의 모든 값을 한 줄에 이어 붙입니다. `print bus 객체id select current state dump |` 면 첫 칸이 지금 상태, 나머지가 상태 목록입니다. 값이 여러 개인 select 를 둘 이상 쓰면 경계를 나눌 수 없으므로 하나만 맨 뒤에 둡니다 ([조회 명령](/schema/api/query#값이-여러-개인-select)).

**JPO 결과** 는 읽는 메서드에 따라 `String` 이거나 `StringList` 입니다. `DomainObject.getInfo(context, ids, selects)` 는 값들을 `\u0007` 로 이어 붙인 문자열 하나로 줍니다. 목록으로 받으려면 `getInfoList` 를 쓰거나 `multiSelects` 인자에 넣습니다 ([여러 값 select](/jpo/domain-object#여러-값-select)).
