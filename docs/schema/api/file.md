# file (파일 넣기, 꺼내기) <Badge type="info" text="원본 분석" />

객체에 파일을 넣고, 꺼내고, 지우는 문장입니다. 파일은 객체의 **포맷**(`generic` 같은 칸) 안에 들어가고, 실제 파일은 저장소(store)에 놓입니다. 어떤 포맷을 쓸 수 있는지는 정책이 정합니다 ([Policy](/schema/policy)).

::: warning Document 계열은 checkin bus 를 쓰지 않습니다
`Document` 와 그 하위 타입은 파일마다 버전 객체가 따로 있습니다. `checkin bus` 로 넣으면 버전 객체가 생기지 않아 화면에 제대로 나오지 않습니다. [문서에 넣기](#문서에-넣기) 의 문장을 씁니다.
:::

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| 파일 넣기 (더하기) | `checkin bus 객체id client format 'generic' append 'C:/work/a.txt';` |
| 있던 파일을 모두 바꾸기 | `checkin bus 객체id client format 'generic' 'C:/work/a.txt';` |
| 파일 하나 꺼내기 | `checkout bus 객체id client format 'generic' file 'a.txt' 'C:/work';` |
| 모두 꺼내기 | `checkout bus 객체id client format 'generic' file all 'C:/work';` |
| 어떤 파일이 있나 | `print bus 객체id select format[generic].file.name dump;` |
| 파일이 있나 없나 | `print bus 객체id select format[generic].hasfile dump;` |
| 파일 하나 지우기 | `delete bus 객체id format 'generic' file 'a.txt';` |
| 이름 바꾸기 | `mod bus 객체id rename format 'generic' file 'a.txt' 'b.txt';` |
| 다른 객체로 옮기기 | `mod bus 받을id move from 줄id format 'generic' file 'a.txt';` |

## checkin bus

파일을 객체에 넣습니다.

**문법**

```text
checkin bus 객체 [unlock] [server | client] [format 포맷] [store 저장소] [append] 파일 [파일 ...];
```

| 절 | 뜻 |
| --- | --- |
| `unlock` | 넣은 뒤 객체의 잠금을 풂 ([잠금](/schema/api/access#잠금)) |
| `client` | 파일 경로가 **명령을 친 PC** 의 경로 |
| `server` | 파일 경로가 **서버** 의 경로 |
| `format F` | 넣을 포맷. 빼면 정책의 기본 포맷으로 보임. 늘 적는 것이 안전 <Badge type="danger" text="검증 필요" /> |
| `store S` | 놓을 저장소. 빼면 정책이 정한 저장소 |
| `append` | 있던 파일에 **더함**. 빼면 그 포맷의 있던 파일을 **없애고** 새 파일로 바꿈 |
| `파일 ...` | 경로까지 적은 파일 이름. 여러 개는 띄어 씀 |

경로는 `/` 로 적습니다. `checkin` 권한이 필요합니다.

**예**

```text
checkin bus 1234.5678.9012.3456 client format 'generic' append 'C:/work/a.txt';
checkin bus 1234.5678.9012.3456 client format 'generic' append 'C:/work/a.txt' 'C:/work/b.txt';
checkin bus 1234.5678.9012.3456 unlock client format 'generic' append 'C:/work/a.txt';
```

성공하면 아무 글도 나오지 않습니다. `print` 로 확인합니다.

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

**실수**

- **`append` 를 뺍니다.** 그 포맷에 있던 파일이 모두 없어집니다. 특별한 까닭이 없으면 늘 `append` 를 씁니다.
- **같은 이름의 파일을 다시 넣습니다.** `append` 를 써도 같은 이름은 새 파일로 덮어쓰는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- **`server` 와 `client` 를 섞어 씁니다.** 내 PC 의 파일인데 `server` 로 적으면 서버에서 그 경로를 찾다가 파일이 없다는 오류가 납니다. JPO 안에서 실행하면 늘 서버의 경로입니다.
- **정책에 없는 포맷을 적습니다.** 오류가 나는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> `print bus 객체id select policy.format policy.defaultformat dump` 로 쓸 수 있는 포맷을 먼저 봅니다.

JPO 에서는 `checkinFile` 을 씁니다 ([파일](/jpo/files)).

### 문서에 넣기

`Document`, `MyDoc` 같은 Document 계열은 OOTB 프로그램으로 넣습니다. 버전 객체까지 함께 만들어 줍니다.

```text
execute program emxCommonDocument -method checkinBus 1234.5678.9012.3456 C:/work/ a.txt generic STORE false server '설명';
```

| 차례 | 인자 | 예 |
| --- | --- | --- |
| 1 | 문서의 id | `1234.5678.9012.3456` |
| 2 | 파일이 있는 폴더. 끝에 `/` | `C:/work/` |
| 3 | 파일 이름 | `a.txt` |
| 4 | 포맷 | `generic` |
| 5 | 저장소 | `STORE` |
| 6 | 넣은 뒤 잠금을 풀지 | `true` / `false` |
| 7 | 파일이 있는 곳 | `server` |
| 8 | 설명 | `'설명'` |

같은 이름의 파일이 이미 있으면 그 버전 객체를 먼저 잠가야 새 버전이 됩니다. JPO 에서 넣는 방법과 버전의 짜임은 [파일](/jpo/files#문서에-넣기), 문장의 뜻은 [execute program](/schema/api/program#execute-program) 에 있습니다.

## checkout bus

파일을 폴더로 꺼냅니다. 객체의 파일은 그대로 있습니다.

**문법**

```text
checkout bus 객체 [lock] [server | client] [format 포맷] [file {파일,... | all}] [폴더];
```

| 절 | 뜻 |
| --- | --- |
| `lock` | 꺼내면서 객체를 잠금 |
| `client`, `server` | 폴더가 명령을 친 PC 에 있는지, 서버에 있는지 |
| `format F` | 꺼낼 포맷. 넣을 때처럼 늘 적음 |
| `file a.txt,b.txt` | 꺼낼 파일. 쉼표로 이음 |
| `file all` | 그 포맷의 파일 모두 |
| `폴더` | 놓을 폴더. 앞에 `directory` 를 써도 됨 |

`checkout` 권한이 필요합니다.

**예**

```text
checkout bus 1234.5678.9012.3456 client format 'generic' file 'a.txt' 'C:/work';
checkout bus 1234.5678.9012.3456 client format 'generic' file 'a.txt','b.txt' 'C:/work';
checkout bus 1234.5678.9012.3456 lock client format 'generic' file all 'C:/work';
checkout bus 1234.5678.9012.3456 server format 'generic' file 'a.txt' directory 'C:/work';
```

**실수**

- **폴더를 먼저 만들지 않습니다.** 없는 폴더를 적으면 오류가 나는 것으로 보입니다. <Badge type="danger" text="검증 필요" />
- **같은 이름의 파일이 폴더에 있습니다.** 묻지 않고 덮어쓰는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 객체마다 폴더를 따로 씁니다.
- **`lock` 을 붙여 두고 잊습니다.** 보기만 할 때는 붙이지 않습니다.

JPO 에서는 `checkoutFile`, `checkoutFiles` 를 씁니다 ([파일](/jpo/files)).

## 파일 목록

파일의 이름, 크기, 놓인 곳은 `print bus` 의 select 로 봅니다.

| select | 값 |
| --- | --- |
| `format.hasfile` | 포맷마다 파일이 있으면 `TRUE` |
| `format[generic].hasfile` | 그 포맷에 파일이 있으면 `TRUE` |
| `format.file.name` | 모든 포맷의 파일 이름 |
| `format[generic].file.name` | 그 포맷의 파일 이름 |
| `format[generic].file.size` | 크기(바이트) |
| `format[generic].file.modified` | 파일을 넣거나 고친 때 |
| `format.file.format` | 파일이 든 포맷의 이름 |
| `format[generic].file.store` | 놓인 저장소 |
| `format[generic].file.checksum` | 내용으로 계산한 값. 같은 파일인지 견줄 때 |
| `format[generic].file[a.txt].size` | 그 파일 하나의 값. `checksum`, `store` 도 같은 꼴 |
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

파일이 여럿이면 **이름이 모두 나온 뒤** 크기가 모두 나옵니다. 이름과 크기를 짝지으려면 개수를 세어 나눕니다. 파일마다 한 줄씩 보려면 `dump` 를 빼고 읽습니다.

**파일이 있는 객체, 없는 객체 찾기**

```text
temp query bus 'MyPart' * * where "format[generic].hasfile == TRUE" select id dump |;
temp query bus 'MyPart' * * where "format[generic].hasfile == FALSE" select id dump |;
```

**이름으로 찾기**

```text
temp query bus 'MyPart' * * where "format.file.name ~~ '*.pdf'" select id format.file.name dump |;
```

**문서의 파일.** Document 계열은 문서 객체와 버전 객체 양쪽에서 파일을 읽을 수 있습니다. 어느 쪽을 읽는지는 [문서 객체와 버전 객체](/jpo/files#문서-객체와-버전-객체) 를 봅니다.

## 파일 지우기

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

지우기 전에 이름을 뽑아 확인하고, 필요하면 `checkout` 으로 받아 둡니다. 지우면 `removefile` 트리거가 돕니다.

**실수**

- **`file` 을 빼먹습니다.** `delete bus 객체id;` 는 **객체를 지웁니다** ([delete bus](/schema/api/bus#delete-bus)).
- **Document 계열에 씁니다.** 파일만 지워지고 버전 객체가 남아 화면이 어긋납니다. JPO 에서 `CommonDocument.deleteVersion` 으로 지웁니다 ([파일](/jpo/files)).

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

한 객체의 이름만 확실히 바꾸려면 둘째 예처럼 씁니다. OOTB 도 이 꼴을 씁니다. Document 계열은 버전 객체의 `Title` 속성에도 파일 이름이 있으므로 둘을 함께 바꿉니다.

## 파일 옮기기

다른 객체의 파일을 이 객체로 가져옵니다. 꺼냈다가 다시 넣지 않아도 되고, **준 객체에서는 파일이 없어집니다.**

**문법**

```text
modify bus 받을객체 move [format 받을포맷] from 줄객체 {format 포맷 | [format 포맷] file 파일,... | all};
```

| 절 | 뜻 |
| --- | --- |
| `move format F` | 받는 쪽의 포맷. 빼면 준 쪽과 같은 포맷으로 보임 <Badge type="danger" text="검증 필요" /> |
| `from 줄객체` | 파일을 줄 객체 |
| `format F` | 그 포맷의 파일 모두 |
| `file a.txt,b.txt` | 그 파일만 |
| `all` | 모든 포맷의 파일 모두 |

**예**

```text
mod bus 1234.5678.9012.3456 move from 2345.6789.0123.4567 format 'generic' file 'a.txt';
mod bus 1234.5678.9012.3456 move from 2345.6789.0123.4567 all;
```

**실수**

- **받을 객체와 줄 객체를 바꿔 적습니다.** `mod bus` 바로 뒤가 받을 객체입니다.
- 두 객체에 모두 두고 싶으면 `move` 가 아니라 `checkout` 뒤 `checkin` 을 하거나 [copy bus](/schema/api/bus#copy-bus) 를 씁니다.

## 이름만 알아 둘 명령

저장소를 돌보는 관리자용 명령입니다. 앱을 만들 때는 쓰지 않습니다.

| 명령 | 뜻 |
| --- | --- |
| `sync bus 객체 [format F] [file F] [to store S]` | 저장소가 여러 곳(location)일 때 파일을 다른 곳에도 맞춰 둠 |
| `purge bus 객체 [location L,...]` | 여러 곳에 둔 파일 가운데 옛 복사본을 치움 <Badge type="danger" text="검증 필요" /> |
| `relocatefile bus 객체 [format F] [file F] store S` | 파일을 다른 저장소로 옮김 |
| `duplicatefile bus`, `deduplicatefile bus` | 함께 쓰는 파일을 따로 갈라 둠, 다시 하나로 합침 <Badge type="danger" text="검증 필요" /> |
| `validate bus 객체 fcsfileexist` | 저장소에 파일이 정말 있는지 살핌 |
| `modify bus 객체 filemodified …` | 파일의 수정 일시를 정함. 이관용 |
| `openview bus`, `openedit bus` | 파일을 PC 의 프로그램으로 엶. 예전 데스크톱 프로그램용 |
| `modify bus 객체 add vcfile …` | DesignSync 연결. 쓰지 않음 |
