# file (파일 체크인, 체크아웃) <Badge type="info" text="원본 분석" />

객체에 파일을 체크인하고, 체크아웃하고, 지우는 명령입니다. 객체의 파일은 **포맷** 별로 나뉘어 있고, 실제 파일은 저장소(store)에 저장됩니다. 포맷은 `generic` 처럼 파일을 종류에 따라 나누는 구분입니다. 어떤 포맷을 쓸 수 있는지는 정책이 정합니다 ([Policy](/schema/policy)).

::: warning Document 계열은 checkin bus 를 쓰지 않습니다
`Document` 와 그 하위 타입은 파일마다 버전 객체가 따로 있습니다. `checkin bus` 로 체크인하면 버전 객체가 생기지 않아 화면에 제대로 나오지 않습니다. [문서에 체크인하기](#문서에-체크인하기) 의 문장을 씁니다.
:::

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 파일 체크인하기 (있던 파일은 그대로 두고 추가) | `checkin bus 객체id client format 'generic' append 'C:/work/a.txt';` |
| 있던 파일을 모두 없애고 새 파일로 바꾸기 | `checkin bus 객체id client format 'generic' 'C:/work/a.txt';` |
| 파일 하나 체크아웃하기 | `checkout bus 객체id client format 'generic' file 'a.txt' 'C:/work';` |
| 모두 체크아웃하기 | `checkout bus 객체id client format 'generic' file all 'C:/work';` |
| 파일 목록 보기 | `print bus 객체id select format[generic].file.name dump;` |
| 파일이 있는지 확인하기 | `print bus 객체id select format[generic].hasfile dump;` |
| 파일 하나 지우기 | `delete bus 객체id format 'generic' file 'a.txt';` |
| 이름 바꾸기 | `mod bus 객체id rename format 'generic' file 'a.txt' 'b.txt';` |
| 다른 객체로 옮기기 | `mod bus 대상객체id move from 원본객체id format 'generic' file 'a.txt';` |

## checkin bus

파일을 객체에 체크인합니다.

**문법**

```text
checkin bus 객체 [unlock] [server | client] [format 포맷] [store 저장소] [append] 파일 [파일 ...];
```

| 절 | 뜻 |
| --- | --- |
| `unlock` | 넣은 뒤 객체의 잠금을 풂 ([잠금](/schema/api/access#잠금)) |
| `client` | 파일 경로가 **명령을 실행한 PC** 의 경로 |
| `server` | 파일 경로가 **서버** 의 경로 |
| `format F` | 넣을 포맷. 빼면 정책의 기본 포맷에 들어가는 것으로 보임. 언제나 적는 것이 안전 <Badge type="danger" text="검증 필요" /> |
| `store S` | 파일을 저장할 저장소. 빼면 정책이 정한 저장소 |
| `append` | 있던 파일을 그대로 두고 **추가함**. 빼면 그 포맷에 있던 파일을 **모두 없애고** 새 파일로 바꿈 |
| `파일 ...` | 경로까지 적은 파일 이름. 여러 개는 공백으로 나눔 |

경로는 `/` 로 적습니다. `checkin` 권한이 필요합니다.

**예**

```text
checkin bus 1234.5678.9012.3456 client format 'generic' append 'C:/work/a.txt';
checkin bus 1234.5678.9012.3456 client format 'generic' append 'C:/work/a.txt' 'C:/work/b.txt';
checkin bus 1234.5678.9012.3456 unlock client format 'generic' append 'C:/work/a.txt';
```

성공하면 아무것도 출력되지 않습니다. `print` 로 확인합니다.

```text
print bus 1234.5678.9012.3456 select format[generic].file.name format[generic].file.size dump |;
```

**결과**

```text
a.txt|b.txt|1204|88
```

**객체를 만들면서 파일까지 넣기.** 파일을 넣다 실패하면 객체도 남지 않도록 묶습니다 ([트랜잭션](/schema/api/session#트랜잭션)).

```text
start transaction update;
add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production';
checkin bus 'MyPart' 'MP-0000001' '1' client format 'generic' append 'C:/work/a.txt';
commit transaction;
```

**주의**

- **`append` 를 빠뜨리지 않습니다.** 빠뜨리면 그 포맷에 있던 파일이 모두 없어집니다. 있던 파일을 모두 바꾸려는 때가 아니면 언제나 `append` 를 씁니다.
- **같은 이름의 파일이 이미 있는지 먼저 확인합니다.** `append` 를 써도 이름이 같으면 새 파일로 덮어쓰는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- **내 PC 의 파일은 `client`, 서버의 파일은 `server` 로 적습니다.** 내 PC 의 파일을 `server` 로 적으면 서버에서 그 경로를 찾으므로 파일이 없다는 오류가 납니다. JPO 안에서 실행하면 언제나 서버의 경로입니다.
- **정책에 있는 포맷만 적습니다.** 없는 포맷을 적으면 오류가 나는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 쓸 수 있는 포맷은 `print bus 객체id select policy.format policy.defaultformat dump` 로 봅니다.

JPO 에서는 `checkinFile` 을 씁니다 ([파일](/jpo/files)).

### 문서에 체크인하기

`Document`, `MyDoc` 같은 Document 계열은 OOTB 프로그램으로 넣습니다. 버전 객체까지 함께 만들어 줍니다.

```text
execute program emxCommonDocument -method checkinBus 1234.5678.9012.3456 C:/work/ a.txt generic STORE false server '설명';
```

| 순서 | 인자 | 예 |
| --- | --- | --- |
| 1 | 문서의 id | `1234.5678.9012.3456` |
| 2 | 파일이 있는 폴더. 끝에 `/` | `C:/work/` |
| 3 | 파일 이름 | `a.txt` |
| 4 | 포맷 | `generic` |
| 5 | 저장소 | `STORE` |
| 6 | 넣은 뒤 잠금을 풀지 | `true` / `false` |
| 7 | 파일이 있는 곳 | `server` |
| 8 | 설명 | `'설명'` |

같은 이름의 파일이 이미 있으면 그 버전 객체를 먼저 잠가야 새 버전이 됩니다. JPO 에서 넣는 방법과 버전의 구조는 [파일](/jpo/files#문서에-체크인하기), 문장의 뜻은 [execute program](/schema/api/program#execute-program) 에 있습니다.

## checkout bus

파일을 폴더로 꺼냅니다. 객체의 파일은 그대로 있습니다.

**문법**

```text
checkout bus 객체 [lock] [server | client] [format 포맷] [file {파일,... | all}] [폴더];
```

| 절 | 뜻 |
| --- | --- |
| `lock` | 꺼내면서 객체를 잠금 |
| `client`, `server` | 폴더가 명령을 실행한 PC 에 있는지, 서버에 있는지 |
| `format F` | 꺼낼 포맷. 넣을 때처럼 언제나 적음 |
| `file a.txt,b.txt` | 꺼낼 파일. 여러 개는 쉼표로 나눔 |
| `file all` | 그 포맷의 파일 모두 |
| `폴더` | 파일을 저장할 폴더. 앞에 `directory` 를 써도 됨 |

`checkout` 권한이 필요합니다.

**예**

```text
checkout bus 1234.5678.9012.3456 client format 'generic' file 'a.txt' 'C:/work';
checkout bus 1234.5678.9012.3456 client format 'generic' file 'a.txt','b.txt' 'C:/work';
checkout bus 1234.5678.9012.3456 lock client format 'generic' file all 'C:/work';
checkout bus 1234.5678.9012.3456 server format 'generic' file 'a.txt' directory 'C:/work';
```

**주의**

- **폴더를 먼저 만들어 둡니다.** 없는 폴더를 적으면 오류가 나는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- **객체마다 다른 폴더로 꺼냅니다.** 폴더에 같은 이름의 파일이 있으면 묻지 않고 덮어쓰는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- **파일을 보기만 할 때는 `lock` 을 붙이지 않습니다.** 붙이면 객체가 잠긴 채로 남습니다. 고치려고 붙였으면 끝난 뒤 잠금을 풉니다.

JPO 에서는 `checkoutFile`, `checkoutFiles` 를 씁니다 ([파일](/jpo/files)).

## 파일 목록

파일의 이름, 크기, 저장된 곳은 `print bus` 의 select 로 봅니다.

| select | 값 |
| --- | --- |
| `format.hasfile` | 포맷마다 파일이 있으면 `TRUE` |
| `format[generic].hasfile` | 그 포맷에 파일이 있으면 `TRUE` |
| `format.file.name` | 모든 포맷의 파일 이름 |
| `format[generic].file.name` | 그 포맷의 파일 이름 |
| `format[generic].file.size` | 크기(바이트) |
| `format[generic].file.modified` | 파일을 넣거나 고친 일시 |
| `format.file.format` | 파일이 든 포맷의 이름 |
| `format[generic].file.store` | 저장된 저장소 |
| `format[generic].file.checksum` | 체크섬. 파일 내용이 같은지 비교할 때 씀 |
| `format[generic].file[a.txt].size` | 그 파일 하나의 값. `checksum`, `store` 도 같은 형식 |
| `policy.format`, `policy.defaultformat`, `policy.store` | 쓸 수 있는 포맷, 기본 포맷, 저장소 |

**예**

```text
print bus 1234.5678.9012.3456 select format[generic].file.name format[generic].file.size dump |;
print bus 1234.5678.9012.3456 select format[generic].file[a.txt].size dump;
```

**결과**

```text
a.txt|b.txt|1204|88
1204
```

첫 줄은 첫째 문장, 둘째 줄은 둘째 문장의 결과입니다. 파일이 여럿이면 **이름이 모두 나온 뒤** 크기가 모두 나옵니다. 이름과 크기를 짝지으려면 파일 개수로 나눠 읽습니다. 눈으로 볼 때는 `dump` 를 빼면 값마다 항목 이름이 붙은 행으로 나옵니다.

**파일이 있는 객체, 없는 객체 찾기**

```text
temp query bus 'MyPart' * * where "format[generic].hasfile == TRUE" select id dump |;
temp query bus 'MyPart' * * where "format[generic].hasfile == FALSE" select id dump |;
```

**이름으로 찾기**

```text
temp query bus 'MyPart' * * where "format.file.name ~~ '*.pdf'" select id format.file.name dump |;
```

**문서의 파일.** Document 계열은 파일이 들어 있는 객체가 둘로 나뉩니다. 지금 파일은 보통 문서 객체에, 이전 버전의 파일은 버전 객체의 이전 리비전에 있습니다 ([문서 객체와 버전 객체](/jpo/files#문서-객체와-버전-객체)).

## 파일 삭제

`delete bus` 뒤에 `file` 을 쓰면 객체가 아니라 파일을 지웁니다.

**문법**

```text
delete bus 객체 [format 포맷] file {파일,... | all};
```

**예**

```text
delete bus 1234.5678.9012.3456 format 'generic' file 'a.txt';
delete bus 1234.5678.9012.3456 format 'generic' file 'a.txt','b.txt';
delete bus 1234.5678.9012.3456 format 'generic' file all;
```

지우기 전에 파일 이름을 조회해 확인하고, 필요하면 `checkout` 으로 받아 둡니다. 지우면 `removefile` 트리거가 실행됩니다.

**주의**

- **`file` 절을 빠뜨리지 않습니다.** 빠뜨린 `delete bus 객체id;` 는 파일이 아니라 **객체를 지웁니다** ([delete bus](/schema/api/bus#delete-bus)).
- **Document 계열에는 쓰지 않습니다.** 파일만 지워지고 버전 객체가 남아, 화면의 파일 목록이 실제 파일과 달라집니다. JPO 에서 `CommonDocument.deleteVersion` 으로 지웁니다 ([파일](/jpo/files)).

## 파일 이름 바꾸기

**문법**

```text
modify bus 객체 rename [format 포맷] [propagaterename | !propagaterename] file 옛이름 새이름;
```

| 절 | 뜻 |
| --- | --- |
| `format F` | 파일이 든 포맷 |
| `propagaterename` | 같은 파일을 함께 쓰는 다른 객체에서도 이름을 바꿈. `!` 를 붙이면 이 객체에서만 <Badge type="danger" text="검증 필요" /> |
| `file 옛 새` | 옛 이름과 새 이름. 폴더는 적지 않음 |

**예**

```text
mod bus 1234.5678.9012.3456 rename format 'generic' file 'a.txt' 'MP-0000001.txt';
mod bus 1234.5678.9012.3456 rename format 'generic' !propagaterename file 'a.txt' 'MP-0000001.txt';
```

이 객체에 든 파일의 이름만 확실히 바꾸려면 둘째 예처럼 씁니다. OOTB 도 이 형식을 씁니다. Document 계열은 버전 객체의 `Title` 속성에도 파일 이름이 있으므로 둘을 함께 바꿉니다.

## 파일 옮기기

다른 객체의 파일을 이 객체로 가져옵니다. 꺼냈다가 다시 넣지 않아도 되고, **원본 객체에서는 파일이 없어집니다.**

**문법**

```text
modify bus 대상객체 move [format 대상포맷] from 원본객체 {format 포맷 | [format 포맷] file 파일,... | all};
```

| 절 | 뜻 |
| --- | --- |
| `move format F` | 대상 객체에서 파일이 들어갈 포맷. 빼면 원본과 같은 포맷으로 보임 <Badge type="danger" text="검증 필요" /> |
| `from 원본객체` | 지금 파일을 가진 객체. 옮기면 이 객체에서 파일이 없어짐 |
| `format F` | 원본 객체의 그 포맷에 든 파일 모두 |
| `file a.txt,b.txt` | 적은 파일만 |
| `all` | 모든 포맷의 파일 모두 |

**예**

```text
mod bus 1234.5678.9012.3456 move from 2345.6789.0123.4567 format 'generic' file 'a.txt';
mod bus 1234.5678.9012.3456 move from 2345.6789.0123.4567 all;
```

**주의**

- **대상 객체를 `mod bus` 바로 뒤에, 원본 객체를 `from` 뒤에 적습니다.** 순서를 바꾸면 파일이 반대로 옮겨집니다.
- **두 객체에 모두 파일을 두려면 `move` 를 쓰지 않습니다.** `checkout` 뒤 `checkin` 을 하거나 [copy bus](/schema/api/bus#copy-bus) 를 씁니다.

## 이름만 알아 둘 명령

저장소를 관리하는 관리자용 명령입니다. 앱을 만들 때는 쓰지 않습니다.

| 명령 | 뜻 |
| --- | --- |
| `sync bus 객체 [format F] [file F] [to store S]` | 저장소가 여러 곳(location)일 때 다른 곳에도 파일을 동기화함 |
| `purge bus 객체 [location L,...]` | 여러 곳에 둔 파일 가운데 오래된 복사본을 지움 <Badge type="danger" text="검증 필요" /> |
| `relocatefile bus 객체 [format F] [file F] store S` | 파일을 다른 저장소로 옮김 |
| `duplicatefile bus`, `deduplicatefile bus` | 여러 객체가 함께 쓰는 파일을 객체마다 따로 분리함, 다시 하나로 합침 <Badge type="danger" text="검증 필요" /> |
| `validate bus 객체 fcsfileexist` | 저장소에 파일이 실제로 있는지 확인 |
| `modify bus 객체 filemodified …` | 파일의 수정 일시를 지정함. 이관용 |
| `openview bus`, `openedit bus` | 파일을 PC 의 프로그램으로 엶. 예전 데스크톱 프로그램용 |
| `modify bus 객체 add vcfile …` | DesignSync 연결. 쓰지 않음 |
