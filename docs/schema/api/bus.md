# bus (객체 만들기, 수정, 삭제) <Badge type="info" text="원본 분석" />

객체 (business object) 를 만들고, 고치고, 복사하고, 다음 리비전을 만들고, 지우는 명령입니다. 모두 데이터를 바꿉니다. 정책의 권한 검사와 트리거를 거치므로, 권한이 없거나 트리거가 막으면 오류가 나고 바뀌지 않습니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 객체를 만들고 새 id 받기 | `add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production' select id dump;` |
| 속성 값 바꾸기 | `mod bus 객체id MyColor 'BLUE' MyWeight '10';` |
| 설명 바꾸기 | `mod bus 객체id description '새 설명';` |
| 이름, 리비전 바꾸기 | `mod bus 객체id name 'MP-0000009' revision '2';` |
| 타입, 정책 바꾸기 | `mod bus 객체id type 'Part' policy 'EC Part';` |
| 인터페이스 붙이기 | `mod bus 객체id add interface 'MyExtension';` |
| 복사하기 | `copy bus 객체id to 'MP-0000002' '1' select id dump;` |
| 다음 리비전 만들기 | `revise bus 객체id select id dump;` |
| 지우기 | `delete bus 객체id;` |

다음 일은 다른 페이지에 있습니다.

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 두 객체를 연결하기, 연결 해제하기 | [connection](/schema/api/connection) |
| 승급, 강등, 서명, 일정 | [lifecycle](/schema/api/lifecycle) |
| 소유자, 잠금, 예약, 위임, 공유 | [access](/schema/api/access) |
| 파일 넣기, 꺼내기, 지우기 | [file](/schema/api/file) |
| 이력 남기기, 지우기 | [history](/schema/api/history) |
| 값 읽기, 찾기 | [print](/schema/api/print), [query](/schema/api/query) |

## 함께 쓰는 규칙

- `bus` 는 `businessobject`, `mod` 는 `modify`, `del` 은 `delete` 의 줄임말입니다. 어느 쪽을 써도 같습니다.
- 문법의 `객체` 자리에는 id 하나 또는 `타입 이름 리비전` 을 씁니다 ([객체를 가리키는 법](/schema/api/syntax#객체를-가리키는-법)).
- 속성은 키워드 없이 **이름과 값을 짝으로** 이어 씁니다. 이름에 공백이 있으면 따옴표로 묶습니다: `mod bus 객체id 'Weight Unit' 'kg'`.
- `add`, `modify`, `copy`, `revise` 는 끝에 `select … dump` 를 붙여 **바뀐 뒤의 값** 을 바로 받을 수 있습니다. 새 id 가 필요할 때 다시 찾지 않아도 됩니다.
- 여러 문장이 전부 성공하거나 전부 취소되게 하려면 [트랜잭션](/schema/api/session#트랜잭션) 으로 묶습니다.

## add bus

객체 하나를 만듭니다. 같은 vault 안에 타입, 이름, 리비전 셋이 모두 같은 객체가 이미 있으면 만들어지지 않습니다.

**문법**

```text
add bus 타입 이름 리비전 policy 정책 [항목 ...] [select 값 ... dump [구분자]];

항목:
    vault 볼트
    description 설명
    owner 사용자
    organization 조직
    project 협업공간
    속성이름 값
    interface 인터페이스
    image 파일
    current 상태
    originated 날짜
    modified 날짜
    state 상태 {schedule | actual | start | end} 날짜
    state 상태 duration 숫자
    access 연결대상 [as 권한,...]
    ownership 공유대상 [as 권한,...]
```

| 절 | 뜻 |
| --- | --- |
| `policy P` | 정책. 꼭 씁니다. 그 타입이나 부모 타입이 `type` 절에 있는 정책이어야 합니다 ([Policy](/schema/policy)) |
| `vault V` | vault. OOTB 는 거의 언제나 씁니다. 빼면 지금 context 의 vault 로 보입니다 <Badge type="danger" text="검증 필요" /> |
| `owner U` | 소유자. 빼면 명령을 실행한 사용자. OOTB 는 다른 사용자로 만든 뒤 `mod bus … owner` 로 실제 소유자를 넣습니다 |
| `organization O`, `project P` | 조직, 협업 공간 ([소유자](/schema/api/access#소유자)) |
| `속성이름 값` | 속성 값. 안 쓴 속성은 정의의 기본값 |
| `interface I` | 만들면서 인터페이스를 붙임. `modify bus` 와 달리 `add` 를 앞에 쓰지 않음 |
| `current S`, `originated D`, `modified D`, `state S …` | 상태와 날짜를 처음부터 지정. 이관용 ([이관용 항목](#이관용-항목)) |
| `access …`, `ownership …` | 만들면서 공유 항목을 더함. 공유대상과 연결대상을 적는 형식은 [공유](/schema/api/access#공유) 에 있음 |
| `image 파일` | 객체 그림 |

`physicalid`, `logicalid`, `versionid`, `majorid`, `majororder`, `minororder` 처럼 식별 값을 직접 지정하는 절과, 3DEXPERIENCE 내부 구조용 `composer`, `relcomposer`, `composition` 절도 있습니다. 프로젝트에서 직접 쓸 일은 없습니다.

**예**

꼭 필요한 것만 쓴 문장입니다.

```text
add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production';
```

값을 채우고 새 id 를 받습니다.

```text
add bus 'MyPart' 'MP-0000001' '1'
    policy 'MyPartPolicy'
    vault 'eService Production'
    owner 'userA'
    organization 'MyCompany'
    project 'MyProject'
    description 'Migration data'
    MyColor 'BLUE'
    MyWeight '10'
    select id dump;
```

**결과**

```text
1234.5678.9012.3456
```

이미 있으면 만들지 않으려면 먼저 있는지 봅니다 ([없는 객체](/schema/api/print#없는-객체)).

```text
print bus 'MyPart' 'MP-0000001' '1' select exists dump;
```

**주의**

- **그 타입에 쓸 수 있는 정책을 적습니다.** 타입에 맞지 않는 정책으로는 만들 수 없습니다. 쓸 수 있는 정책은 `print type 'MyPart' select policy dump` 로 봅니다.
- **이름은 직접 정해 적습니다.** `add bus` 는 자동으로 채번하지 않고 적은 이름 그대로 만듭니다. 번호를 붙이려면 [채번기](/trigger/generator) 를 거칩니다.
- **범위(range)가 있는 속성에는 범위 안의 값만 넣습니다.** 허용하는 값은 `print attribute 'MyColor' select range dump` 로 봅니다.

JPO 에서는 `DomainObject.createObject` 를 씁니다 ([생성](/jpo/api/write#생성)).

## modify bus

객체 하나의 값을 바꿉니다. 바꿀 항목을 한 문장에 여러 개 이어 쓸 수 있습니다.

**문법**

```text
modify bus 객체 항목 [항목 ...] [select 값 ... dump [구분자]];
```

### 기본 값과 속성

| 항목 | 하는 일 |
| --- | --- |
| `속성이름 값` | 속성 값 |
| `description D` | 설명 |
| `image 파일` | 객체 그림 |
| `vault V [update set]` | vault 를 옮김. **객체 id 가 바뀌며**, 공식 가이드는 옮기지 않기를 권함. `update set` 은 이 객체가 든 저장된 집합도 함께 고치는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `owner U`, `organization O`, `project P` | 소유자, 조직, 협업 공간 ([소유자](/schema/api/access#소유자)) |

```text
mod bus 1234.5678.9012.3456 MyColor 'BLUE';
mod bus 1234.5678.9012.3456 MyColor 'BLUE' MyWeight '10' description 'Weight fixed';
mod bus 'MyPart' 'MP-0000001' '1' description '';
```

- 값을 비우려면 `''` 를 씁니다. 기본값으로 돌아가는 것이 아니라 빈 값이 들어갑니다. 범위(range)가 있는 속성이면 빈 값도 범위에 있어야 합니다.
- 속성 이름은 화면의 라벨이나 심볼릭 이름이 아니라 실제 이름을 씁니다. 이름에 점이 든 속성(`Change Action.Change Mode`)은 전체를 씁니다.
- 바꾼 값을 확인하며 넣으려면 `select` 를 붙입니다.

```text
mod bus 1234.5678.9012.3456 MyColor 'BLUE' select attribute[MyColor] modified dump |;
```

```text
BLUE|12/23/2026 10:15:42 AM
```

### 이름, 타입, 정책 바꾸기

| 항목 | 하는 일 |
| --- | --- |
| `name N [revision R]` | 이름, 리비전. `revision` 은 문법상 `name` 뒤에 딸린 절 |
| `type T` | 타입 |
| `policy P` | 정책 |

```text
mod bus 1234.5678.9012.3456 name 'MP-0000009';
mod bus 1234.5678.9012.3456 name 'MP-0000009' revision '2';
mod bus 1234.5678.9012.3456 type 'Part' policy 'EC Part' name 'MP-0000009' revision '1';
```

- 객체 id 는 그대로입니다. OOTB 도 이름이나 타입을 바꾼 뒤 같은 id 로 다음 명령을 호출합니다.
- 리비전만 바꿀 때도 지금 이름을 함께 씁니다: `mod bus 객체id name 'MP-0000001' revision '2'`.
- 새 타입이 지금 정책에 없으면 `type` 과 `policy` 를 **한 문장에** 함께 씁니다. OOTB 의 변환 JPO 도 이렇게 합니다.
- 새 타입에 없는 속성의 값은 없어지는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 되돌릴 수 없으므로 바꾸기 전에 값을 파일로 저장해 둡니다.
- 새 정책에 지금 상태와 같은 이름의 상태가 없을 때 어느 상태가 되는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 바꾼 뒤 `current` 를 읽어 봅니다.

### 인터페이스

| 항목 | 하는 일 |
| --- | --- |
| `add interface I` | 인터페이스를 붙임. 그 인터페이스의 속성이 객체에 생김 |
| `remove interface I` | 인터페이스를 뗌. 그 인터페이스의 속성 값도 함께 없어지는 것으로 보임 <Badge type="danger" text="검증 필요" /> |

```text
mod bus 1234.5678.9012.3456 add interface 'MyExtension';
mod bus 1234.5678.9012.3456 add interface 'MyExtension' MyExtColor 'RED';
mod bus 1234.5678.9012.3456 remove interface 'MyExtension';
print bus 1234.5678.9012.3456 select interface dump |;
```

- 둘째 문장처럼 붙이면서 그 인터페이스의 속성 값까지 넣습니다.
- 붙어 있는지는 `interface[MyExtension]` 으로 봅니다. `TRUE` / `FALSE` 가 나옵니다. 붙이기 전에 확인하고, 없을 때만 붙입니다.
- 인터페이스 정의에 그 타입이 들어 있어야 붙습니다 ([interface](/schema/api/admin-schema#interface)).

### 이관용 항목

주로 옛 시스템의 상태와 날짜를 옮길 때 씁니다. 업무 코드에서는 예정일(`schedule`)만 넣고, 상태는 `promote` 로 바꿉니다.

| 항목 | 하는 일 |
| --- | --- |
| `current S` | 상태를 S 로 바로 바꿈. 승급(promote)처럼 한 단계씩 거치지 않음 |
| `originated D` | 생성 일시 |
| `modified D` | 수정 일시 |
| <code>state S {schedule &#124; actual &#124; start &#124; end} D</code>, `state S duration N` | 상태마다의 예정일, 실제일, 시작, 끝, 기간 ([일정](/schema/api/lifecycle#일정)) |

```text
mod bus 1234.5678.9012.3456 current 'Release';
mod bus 1234.5678.9012.3456 owner 'userA' originated '01/15/2020 09:00:00 AM';
mod bus 1234.5678.9012.3456 modified '03/02/2021 02:30:00 PM';
mod bus 1234.5678.9012.3456 state 'Release' start '01/15/2020' end '03/02/2021' actual '01/15/2020';
```

- **`modified` 는 맨 마지막에 넣습니다.** `modified` 를 넣은 뒤에 다른 값을 바꾸면 수정 일시가 다시 지금으로 바뀝니다. OOTB 의 이관 JPO 는 고치기 전에 `modified` 를 읽어 두었다가 일이 끝난 뒤 원래 값으로 되돌립니다.
- `current` 가 상태 트리거와 서명 확인을 거치는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 공식 가이드와 OOTB 는 트리거 설정 객체를 `Active` 로 바꿀 때, 복사한 객체의 상태를 원본과 맞출 때 이 항목을 씁니다. 업무 객체는 [promote bus](/schema/api/lifecycle#promote-bus) 로 승급합니다.
- 날짜 형식은 [where 식의 날짜](/schema/api/where#날짜) 와 같습니다.

### 그 밖의 항목

| 항목 | 하는 일 | 볼 곳 |
| --- | --- | --- |
| `grant … access … [key K]`, `revoke …` | 권한 위임, 회수 | [위임](/schema/api/access#위임) |
| `add access`, `remove access`, `add ownership`, `remove ownership` | 공유 항목 더하기, 빼기 | [공유](/schema/api/access#공유) |
| `reserve [user U] [comment C]`, `unreserve` (`!reserve` 도 같음) | 예약, 예약 해제 | [예약](/schema/api/access#예약) |
| `add history 이벤트 [comment 설명]` | 이력 한 건 남기기 | [이력 남기기](/schema/api/history#이력-남기기) |
| `delete history …` | 이력 삭제 | [이력 삭제](/schema/api/history#이력-삭제) |
| `rename … file 옛이름 새이름` | 파일 이름 바꾸기 | [파일 이름 바꾸기](/schema/api/file#파일-이름-바꾸기) |
| `move … from 객체 …` | 다른 객체의 파일 옮겨 오기 | [파일 옮기기](/schema/api/file#파일-옮기기) |
| `published`, `!published` | 공개(published) 표시를 켜고 끔. 어떤 권한에 쓰이는지는 확인하지 못함 <Badge type="danger" text="검증 필요" /> | |
| `updatestamp UUID`, `vcconnection …` | 변경 식별값(stamp) 지정, DesignSync 연동. 직접 쓸 일 없음 | |

### 여러 객체를 한 번에

`modify bus` 는 **객체 하나** 만 받습니다. `mod bus 'MyPart' * *` 처럼 패턴으로 한꺼번에 고치는 문법은 없습니다. 찾은 결과로 문장을 만들어 실행합니다.

**방법 1. 결과를 파일로 받아 문장을 만들기.** 이관이나 일회성 데이터 수정에 씁니다. 실행할 문장을 눈으로 확인할 수 있어 가장 안전합니다.

```text
temp query bus 'MyPart' * *
    where "current == 'In Work' && attribute[MyColor] == ''"
    select id dump | output 'C:/work/target.txt';
```

```text
MyPart|MP-0000001|1|1234.5678.9012.3456
MyPart|MP-0000002|1|2345.6789.0123.4567
```

편집기나 엑셀에서 네 번째 열(id)의 앞뒤에 명령을 붙여 아래 형식의 파일을 만들고 [run](/schema/api/program#run) 으로 실행합니다.

```text
start transaction;
mod bus 1234.5678.9012.3456 MyColor 'RED';
mod bus 2345.6789.0123.4567 MyColor 'RED';
commit transaction;
```

**방법 2. tcl 로 실행하기.** 조건이 분명하고 되풀이해 실행할 때 씁니다 ([tcl](/schema/api/program#tcl)).

```text
tcl;
set out [mql temp query bus MyPart * * where {attribute[MyColor] == ''} select id dump |]
foreach line [split $out "\n"] {
    set id [lindex [split $line "|"] 3]
    if {$id != ""} {
        mql mod bus $id MyColor RED
    }
}
```

**방법 3. JPO.** 화면이나 배치에서 되풀이해 쓰는 일이면 `findObjects` 로 찾고 `setAttributeValues` 로 바꿉니다 ([값 수정](/jpo/api/write#값-수정)).

- 고치기 전에 같은 `where` 로 개수를 셉니다: `eval expr 'count TRUE' on temp query bus …` ([count TRUE](/schema/api/eval#count-true)).
- 수천 건이면 몇백 건씩 나눠 커밋합니다. 커밋할 때까지 고친 객체를 다른 세션이 고치지 못합니다.
- 결과를 파일로 남기면(고치기 전 값 포함) 되돌리는 문장도 같은 방법으로 만들 수 있습니다.

### modify bus 의 주의

- **속성 이름과 값은 빠짐없이 짝으로 적습니다.** 값 하나를 빠뜨리면 다음 속성 이름을 값으로 읽어, 그 뒤의 이름과 값이 모두 어긋납니다.
- **속성 이름이 기본 항목의 이름과 겹치지 않는지 확인합니다.** `owner`, `name`, `type`, `policy`, `current`, `description` 은 속성이 아니라 객체의 기본 항목으로 읽힙니다.
- **지금 상태에서 고칠 권한이 있는지 먼저 확인합니다.** 권한은 상태마다 다릅니다. `Release` 상태에 `modify` 권한이 없으면 오류가 납니다. `print bus 객체id select current current.access[modify] dump |` 로 봅니다 ([내 권한 보기](/schema/api/access#내-권한-보기)).

## copy bus

객체의 복사본을 새 이름, 새 리비전으로 만듭니다. 타입은 원본과 같습니다. 복사하면서 바꿀 값을 뒤에 이어 쓸 수 있습니다.

**문법**

```text
copy bus 객체 to 새이름 새리비전
    [[!]history] [[!]path] [항목 ...]
    [select 값 ... dump [구분자]];
```

| 절 | 뜻 |
| --- | --- |
| `to 새이름 새리비전` | 복사본의 이름과 리비전. 둘 다 꼭 씀 |
| `history`, `!history` | 이력도 복사할지. 빼면 복사하지 않는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `path`, `!path` | 경로(path)도 복사할지. 경로는 이슈와 변경이 대상을 가리킬 때 쓰는 저장 방식 ([경로](/data-model/path)) |
| `항목 ...` | [modify bus](#modify-bus) 의 항목과 같음. 복사본에만 적용됨 |

**예**

```text
copy bus 1234.5678.9012.3456 to 'MP-0000002' '1' select id dump;
copy bus 1234.5678.9012.3456 to 'MP-0000002' '1' MyColor 'RED' description 'Copy of MP-0000001' select id dump;
copy bus 1234.5678.9012.3456 to 'MP-0000002' '1' policy 'MyPartPolicy' vault 'eService Production' select id dump;
copy bus 1234.5678.9012.3456 to 'MP-0000002' '1' history;
```

**결과**

`select` 를 붙인 문장은 복사본의 id 를 줍니다.

```text
2345.6789.0123.4567
```

- 상태는 정책의 첫 상태에서, 소유자는 명령을 실행한 사용자로 시작합니다. OOTB 는 이관할 때 복사한 뒤 `mod bus … owner` 와 `mod bus … current` 로 원본과 다시 맞춥니다.
- **연결은 관계의 정의를 따릅니다.** 관계마다 from, to 쪽에 `clone none`(복사본에는 잇지 않음), `clone replicate`(복사본에도 같은 연결을 만듦), `clone float`(원본의 연결을 복사본으로 옮김)이 정해져 있습니다 ([relationship](/schema/api/admin-schema#relationship)). 그래서 BOM 까지 따라올 수도, 하나도 안 올 수도 있습니다.
- 파일도 함께 복사되는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 파일 없이 복사하려면 JPO 의 `cloneObject` 에서 `copyFiles` 를 `false` 로 줍니다 ([cloneObject](/jpo/api/domain-object#cloneobject)).

복사본에 딸려 온 연결을 바로 확인합니다.

```text
expand bus 2345.6789.0123.4567 recurse to 1 select rel id dump |;
```

## revise bus

다음 리비전을 만들거나, 이미 있는 객체를 리비전으로 이어 붙입니다.

**문법**

```text
revise bus 객체 [minor | major] [to 새리비전 | minororder 순번]
    [[!]file] [[!]linear] [vault 볼트]
    [select 값 ... dump [구분자]];

revise bus 앞객체 [minor | major] bus 뒤객체 [[!]file];
```

| 절 | 뜻 |
| --- | --- |
| `minor`, `major` | 마이너 리비전과 메이저 리비전 가운데 어느 것을 새로 만들지. 정책에 `minorsequence` 와 `majorsequence` 를 따로 둔 경우에 씀. 하나만 쓰는 정책이면 필요 없음 ([sequence](/schema/policy#sequence)) |
| `to R` | 새 리비전 이름을 직접 지정. 빼면 정책의 순서(`sequence`)에서 다음 값 |
| `minororder N` | 새 리비전의 순번을 직접 지정. `to` 와 함께 쓰지 않음 |
| `file`, `!file` | 새 리비전이 앞 리비전의 파일을 이어받을지. 파일이 있는 객체면 둘 중 하나를 적음 |
| `linear`, `!linear` | 브랜치(branch) 없이 일렬로만 이을지 정하는 절로 보임. minor 에만 씀 <Badge type="danger" text="검증 필요" /> |
| `vault V` | 새 리비전의 vault |
| `bus 뒤객체` | 새로 만들지 않고, 이미 있는 뒤 객체를 앞 객체의 다음 리비전으로 이어 붙임 |

이어 붙일 때 딸린 객체를 짝지어 주는 `composee … bus …` 절도 있습니다. 3DEXPERIENCE 내부 구조용이라 직접 쓸 일은 없습니다.

**예**

먼저 마지막 리비전의 id 를 읽고, 그 id 로 다음 리비전을 만듭니다. 파일은 이어받지 않습니다.

```text
print bus 1234.5678.9012.3456 select last.id last.revision dump |;
revise bus 마지막리비전id !file select id revision dump |;
```

둘째 문장의 결과입니다. 새 리비전의 id 와 이름이 나옵니다.

```text
3456.7890.1234.5678|2
```

리비전 이름을 직접 정합니다.

```text
revise bus 1234.5678.9012.3456 to '5' file select id dump;
```

따로 만들어진 객체들을 하나의 리비전 계열로 연결합니다. 이관할 때 씁니다. 앞 리비전부터 차례로 연결합니다.

```text
revise bus 1234.5678.9012.3456 bus 2345.6789.0123.4567;
revise bus 2345.6789.0123.4567 bus 3456.7890.1234.5678;
print bus 1234.5678.9012.3456 select revisions dump |;
```

- 이어 붙일 때 뒤 객체에 이미 파일이 있으면 앞 객체의 파일을 이어받지 않습니다.
- 리비전 계열에서 한 객체를 떼어 내는 명령은 없습니다. OOTB 는 임시 객체를 만들어 `revise bus 임시객체 bus 뗄객체` 로 옮겨 붙인 뒤 임시 객체를 지웁니다.

**주의**

- **마지막 리비전의 id 로 호출합니다.** 먼저 `last.id` 를 읽습니다. 화면의 리비전 만들기(`reviseObject`)는 마지막 리비전을 찾아 거기서 만들지만, MQL 은 적은 객체에서 그대로 만들려고 합니다. 마지막이 아닌 리비전에서 호출하면 오류가 나는지 브랜치가 생기는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- **지금 상태에서 개정할 수 있는지 먼저 확인합니다.** 정책의 그 상태에 `minorrevision`(`revision`) 이나 `majorrevision` 이 `false` 거나 `revise` 권한이 없으면 만들 수 없습니다. 권한은 `print bus 객체id select current.access[revise] dump` 로 봅니다.
- **새 리비전에 연결이 따라왔는지 확인합니다.** 따라오는지는 관계의 `revision none / replicate / float` 가 정합니다 ([relationship](/schema/api/admin-schema#relationship)).
- 예약된 객체는 정책의 예약 조건에 따라 막힐 수 있습니다 ([예약](/schema/api/access#예약)).

JPO 에서는 `reviseObject` 를 씁니다 ([reviseObject](/jpo/api/domain-object#reviseobject)).

## delete bus

객체를 지우거나, 객체는 두고 파일만 지웁니다. **`file` 절이 없으면 객체 자체를 지웁니다.**

**문법**

```text
delete bus 객체;
delete bus 객체 [format 포맷] file {파일이름,... | all};
```

| 형태 | 하는 일 |
| --- | --- |
| `delete bus 객체` | 객체를 지움. 이 객체의 연결도 먼저 모두 지워짐 |
| `delete bus 객체 … file …` | 객체는 두고 그 파일만 지움 ([파일 삭제](/schema/api/file#파일-삭제)) |

**예**

```text
delete bus 1234.5678.9012.3456;
delete bus 'MyPart' 'MP-0000001' '1';
```

지우기 전에 무엇이 함께 사라지는지 봅니다. 연결된 상대 객체는 남고 연결만 없어집니다.

```text
print bus 1234.5678.9012.3456 select type name revision current dump |;
expand bus 1234.5678.9012.3456 recurse to 1 dump |;
print bus 1234.5678.9012.3456 select format.file.name dump |;
```

시험으로 만든 것을 모두 지울 때는 목록을 받아 문장을 만듭니다 ([여러 객체를 한 번에](#여러-객체를-한-번에)). `delete bus` 도 패턴을 받지 않습니다.

```text
temp query bus 'MyPart' 'TEST*' * select id dump | output 'C:/work/delete-target.txt';
```

**주의**

- **트랜잭션 안에서 지우고, 확인한 뒤 커밋합니다.** 커밋하면 되돌릴 수 없습니다. [트랜잭션](/schema/api/session#트랜잭션) 을 시작하고 지운 다음 `print bus … select exists dump` 로 결과를 봅니다.
- **`#1500573` 오류가 나면 override 트리거를 고칩니다.** 객체를 지우면 연결마다 연결 삭제 트리거가 실행됩니다. override 트리거가 연결을 지우지 않았는데도 처리했다고 알리면 이 오류가 납니다.
- **함께 지울 객체가 있으면 id 를 먼저 받아 둡니다.** 부품을 지워도 연결된 문서와 하위 부품 객체는 지워지지 않습니다.
- **모든 리비전을 지우려면 하나씩 모두 지웁니다.** 리비전 하나를 지우면 나머지 리비전은 남습니다. `print bus 객체id select revisions.id dump |` 로 id 를 받습니다.

JPO 에서는 `deleteObject`, `deleteObjects` 를 씁니다 ([객체 삭제](/jpo/api/delete#객체-삭제)).

## 이름만 알아 둘 명령

서버의 `help bus` 에 나오지만 거의 쓰지 않는 명령입니다.

| 명령 | 하는 일 |
| --- | --- |
| `list bus [vault V]` | 객체 목록. 많으면 오래 걸림. [temp query bus](/schema/api/query#temp-query-bus) 를 씀 |
| `execute bus 객체 method 메서드 [인자 ...]` | 타입에 붙은 메서드(프로그램) 실행 |
| `updatestate bus 객체` | 상태 정보를 정책의 지금 정의와 맞추는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `check bus cestamp ID 식별값 ...` | 읽은 뒤 다른 사람이 고쳤는지 변경 식별값(cestamp)으로 확인 |
| `validate bus`, `rechecksum bus` | 저장소의 파일과 체크섬 확인 |
| `log bus 객체 event …` | 이벤트 모니터에 기록 남기기 |
| `image bus`, `openview bus`, `openedit bus` | 그림과 파일 열기. 옛 데스크톱 프로그램용 |
