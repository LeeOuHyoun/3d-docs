# 세션, 트랜잭션, 환경 <Badge type="info" text="원본 분석" />

명령 하나가 아니라 MQL 세션 전체에 걸리는 명령입니다. 누구로 실행할지, 여러 명령을 한 묶음으로 확정할지, 트리거를 끌지, 프로그램끼리 값을 어떻게 주고받을지를 정합니다. 트랜잭션, 트리거 끄기, 환경 변수는 공식 문서로 확인한 내용입니다.

## 명령 한눈에

| 명령 | 하는 일 |
| --- | --- |
| `set context user U` | 이 세션의 사용자 정하기 |
| `push context user U`, `pop context` | 잠깐 다른 사용자로 바꿨다가 되돌리기 |
| `print context` | 지금 사용자 보기 |
| `start transaction`, `commit transaction`, `abort transaction` | 여러 명령을 한 묶음으로 확정하거나 되돌리기 |
| `trigger off`, `trigger on` | 트리거 끄기, 켜기 |
| `history off`, `history on` | 이력 남기기 끄기, 켜기 |
| `set env`, `get env`, `unset env` | 프로그램끼리 값 주고받기 |
| `run 파일` | MQL 명령 파일 실행 |
| `execute program` | JPO, 프로그램 실행 |
| `escape 명령`, `set escape on` | 따옴표 안의 `\` 표기 읽기 |

## context

```text
set context user 'userA' password '********';
set context user 'userA' role 'ctx::VPLMProjectLeader.MyCompany.MyProject';
print context;
push context user 'userB';
pop context;
```

| 형태 | 하는 일 |
| --- | --- |
| `set context user U` | 이 세션의 사용자를 U 로. `password P`, `role R` 을 이어 씀 |
| `role 'ctx::역할.조직.협업공간'` | 보안 컨텍스트. 이 역할로 권한을 따짐 |
| `print context` | 지금 사용자와 vault 를 한 줄로 보여 줌 (`context vault ADMINISTRATION person guest`) |
| `push context user U` | 지금 사용자를 쌓아 두고 U 로 바꿈. `password P` 를 이어 씀 |
| `pop context` | 쌓아 둔 사용자로 되돌림 |

- `push context` 는 반드시 `pop context` 로 되돌립니다. JPO 에서는 `ContextUtil.pushContext` 를 `try`, `finally` 로 짝지어 씁니다 ([슈퍼유저로 바꾸기](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext)).
- 비밀번호는 파일에 남기지 않습니다. 이관 파일의 꼴은 [데이터 이관](/schema/conventions#데이터-이관-98-migration) 에 있습니다.
- 공식 문서의 예제는 `set context user creator;` 로 시작합니다.

## 트랜잭션

따로 열지 않으면 **명령 하나가 트랜잭션 하나** 입니다. 명령이 성공하면 바로 확정되어 되돌릴 수 없고, 실패하면 그 명령만 반영되지 않습니다. 여러 명령을 모두 되거나 모두 안 되게 하려면 트랜잭션으로 묶습니다.

```text
start transaction update;
add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production';
checkin bus 'MyPart' 'MP-0000001' '1' format 'generic' 'C:/work/a.txt';
commit transaction;
```

| 명령 | 하는 일 |
| --- | --- |
| `start transaction` | 트랜잭션 시작. 읽기와 쓰기 모두. 공식 예제는 `start transaction update` |
| `start transaction read` | 읽기만 하는 트랜잭션 |
| `commit transaction` | 확정. 그 사이 명령에 오류가 하나라도 있었으면 **아무것도 확정하지 않고** 시작 전으로 되돌림 |
| `abort transaction` | 모두 되돌림 |
| `set transaction savepoint NAME` | 되돌아갈 지점 표시. 같은 이름으로 다시 쓰면 지점이 지금으로 옮겨짐 |
| `abort transaction NAME` | 그 지점까지만 되돌림. 트랜잭션은 열린 채로 남아 commit 해야 앞부분이 확정됨 |
| `set transaction nowait` | 다른 사람이 쓰는 객체를 만나면 기다리지 않고 오류. 기본은 기다림 (`wait`) |
| `print transaction` | 지금 트랜잭션 상태 |

- 트랜잭션 안에서 건드린 것은 끝날 때까지 잠깁니다. 오래 열어 두면 다른 사용자가 잠금 시간 초과를 겪습니다. 오류가 났거나 commit 을 기다리는 트랜잭션은 바로 끝냅니다.
- commit 이나 abort 없이 MQL 을 끝내면 트랜잭션 안의 변경은 모두 사라집니다.
- 이미 중단된 트랜잭션에서 `set transaction savepoint` 는 실패하고 `Warning: #1500023: Transaction aborted` 를 돌려줍니다. 이 경고를 보지 않고 넘어가면 뒤의 `abort transaction NAME` 이 생각보다 앞 상태로 되돌릴 수 있습니다.
- 스키마를 바꾸는 명령 (`add type`, `mod policy` ...) 은 객체를 만들거나 고치는 명령과 같은 트랜잭션에 넣지 않습니다. 바꾼 스키마가 트랜잭션이 끝나야 제대로 반영됩니다.
- 공식 문서는 묶은 명령이 따로 실행할 때보다 빨리 처리된다고 설명합니다.
- 이관 파일처럼 트랜잭션 없이 실행하면 중간 한 줄이 실패해도 앞 줄은 이미 반영되어 있습니다.
- JPO 에서는 `ContextUtil.startTransaction` 을 씁니다. 화면에서 부른 JPO 는 이미 트랜잭션 안에 있을 수 있습니다 ([트랜잭션](/jpo/transaction-context#트랜잭션)).

## 트리거, 히스토리 끄기

```text
trigger off;
mod bus 1234.5678.9012.3456 MyColor 'BLUE';
trigger on;
```

| 명령 | 하는 일 |
| --- | --- |
| `trigger off`, `trigger on` | 이 세션의 트리거를 모두 끄기, 켜기 |
| `trigger` | 켜짐과 꺼짐을 뒤바꿈 |
| `history off`, `history on` | 이력 남기기 끄기, 켜기 |

- `trigger off` 는 **시스템 관리자** 만 쓸 수 있습니다.
- 그 세션에만 적용됩니다. 동시에 접속한 다른 사용자 세션은 영향을 받지 않고, 새 세션은 트리거가 켜진 채로 시작합니다.
- `trigger` 만 쓰면 지금 상태에 따라 반대로 되므로 `off`, `on` 을 적어 씁니다.
- 끈 동안 바꾼 데이터에는 트리거가 하던 검사, 값 채우기, 알림이 없습니다. 꼭 필요한 명령만 감쌉니다.
- OOTB 는 `trigger off`, `history off` 뒤에 `try`, `finally` 로 반드시 다시 켭니다 ([트리거, 히스토리 끄기](/jpo/mql-util#트리거-히스토리-끄기)).
- JPO 에서 명령 하나만 트리거 없이 실행하려면 `MqlUtil.mqlCommand` 의 `triggerOff` 인자를 씁니다 ([트리거, 히스토리 없이 실행하기](/jpo/api/util/mql#트리거-히스토리-없이-실행하기)).

## 환경 변수

프로그램, 트리거, MQL 이 문자열 값을 주고받는 곳입니다 (RPE). 트리거 매크로 (`OBJECTID`, `EVENT` ...) 도 여기에 들어 있습니다.

```text
set env XX_SKIP_CHECK 'true';
get env XX_SKIP_CHECK;
exists env XX_SKIP_CHECK;
unset env XX_SKIP_CHECK;
```

| 명령 | 하는 일 |
| --- | --- |
| `set env [global] 이름 값` | 넣기. 이미 있으면 덮어씀 |
| `get env [global] 이름` | 값 읽기 |
| `unset env [global] 이름` | 지우기 |
| `exists env [global] 이름` | 있으면 `1`, 없으면 `0` |
| `list env [global]` | `이름=값` 목록 |
| `listnames env [global]` | 이름만 |
| `clear env` | 모두 지우기. 시스템 관리자만 |

- 변수가 있는 곳은 둘입니다. `global` 을 빼면 local 입니다.

| 공간 | 남아 있는 동안 |
| --- | --- |
| local | 요청 하나가 끝날 때까지. 안에서 부른 프로그램과 트리거가 모두 볼 수 있고, 요청이 끝나면 서버가 지움 |
| global | `unset` 할 때까지. 세션이 끝나면 사라짐 |

- 읽을 때는 local 을 먼저 찾고 없으면 global 을 찾습니다. `global` 을 붙이면 global 만 봅니다.
- MQL 창의 프롬프트에서 넣은 변수는 `global` 을 빼도 global 에 들어갑니다. 프롬프트로 돌아오면 local 이 비워지기 때문입니다.
- 이름과 값은 대소문자를 가리고, 공백이 있으면 따옴표로 묶습니다. 값은 문자열뿐입니다.
- 문자열을 돌려주는 JPO 메서드를 실행하면 JPO 이름과 같은 이름의 변수에 그 값이 들어갑니다. `int` 를 돌려주는 메서드는 만들지 않습니다.
- 같은 이름이면 덮어씁니다. 다른 트리거가 끼어들어 바꿀 수 있으므로 필요한 값은 프로그램 첫머리에서 읽어 둡니다.
- JPO 에서는 `PropertyUtil.getRPEValue`, `setRPEValue` 를 씁니다 ([환경 변수 읽고 쓰기](/jpo/api/util/mql#환경-변수-읽고-쓰기)).

## 파일 실행, 기록

```text
verbose on;
trace type mql filename 'C:/work/mig_1.log';
run 'C:/work/mig_1.mql';
trace off;
```

| 명령 | 하는 일 |
| --- | --- |
| `run 파일` | 파일의 MQL 명령을 차례로 실행 |
| `verbose on` (`verb on`) | 실행하는 동안 메시지를 더 보여 주는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `trace type mql filename 파일` ... `trace off` | 그 사이 실행한 MQL 을 파일에 남기는 것으로 보임 <Badge type="danger" text="검증 필요" /> |

- 파일 안의 명령은 한 줄씩 따로 확정됩니다. 묶으려면 파일 안에 [트랜잭션](#트랜잭션) 을 씁니다.
- 중간의 명령이 실패했을 때 다음 줄로 넘어가는지 멈추는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- 프로젝트의 이관 파일은 파일 첫머리에 `verb on`, `set context`, `trace` 를 두는 꼴입니다 ([데이터 이관](/schema/conventions#데이터-이관-98-migration)).

## 프로그램 실행

```text
execute program 'XX_MyMigration' 'C:/work/oids/';
execute program 'XX_MyMigration' -method 'fixColor' 'C:/work/oids/' 'RED';
compile program 'XX_MyMigration' force update;
```

| 형태 | 하는 일 |
| --- | --- |
| `execute program 이름 인자...` | JPO 의 `mxMain` 실행. 인자는 공백으로 나뉘어 `args` 로 들어감 |
| `execute program 이름 -method 메서드 인자...` | 그 메서드 실행 |
| `-construct 값` | JPO 생성자에 넘길 값. `program[...]` select 에서 `-construct ${OBJECTID}` 로 씀 <Badge type="danger" text="검증 필요" /> |
| `insert program 파일`, `compile program 이름 force update` | JPO 소스를 넣고 컴파일 ([배포](/deploy/#jpo)) |

- `exec program` 으로 줄여 써도 됩니다.
- JPO 쪽 메서드 모양과 인자는 [MQL 에서 실행 (mxMain)](/jpo/#mql-에서-실행-mxmain) 에 있습니다.

## JPO 에서 부르기

```java
String current = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "current");
MqlUtil.mqlCommand(context, "mod bus $1 $2 $3", objectId, attrName, value);
```

명령 안의 `$1`, `$2` ... 자리에 뒤의 값이 차례로 들어갑니다. 공식 Javadoc 이 정한 규칙은 이렇습니다.

- 값은 명령과 따로 넘어가므로 명령으로 해석되지 않습니다. 값을 명령 문자열에 이어 붙이면 값에 넣은 `;` 와 다른 명령이 실행될 수 있습니다 (MQL 인젝션).
- 공백이 있는 값도 따옴표 없이 넘깁니다.
- 한 번에 명령 하나만 실행합니다. `;` 로 이은 여러 명령은 거부됩니다.
- 키워드가 아닌 글자 (이름, 값) 는 모두 `$` 로 넘겨야 하고, `print vault X` 처럼 적으면 실패한다고 적혀 있습니다. 하지만 OOTB 에도 `unsign bus $1 signature ToApproved` 처럼 값을 바로 적은 호출이 있어 실제로 막히는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- `$` 없이 명령 문자열만 넘기는 옛 형태는 서버 설정 `MX_ALLOW_MULTIPLE_MQL_COMMAND_EXECUTION` 이 `TRUE` 일 때만 여러 명령을 받습니다. 기본은 `FALSE` 입니다.

결과와 오류를 다루는 법 (끝 글자 자르기, `FrameworkException`) 은 [MqlUtil](/jpo/mql-util), [MQL 명령 실행하기](/jpo/api/util/mql#mql-명령-실행하기) 에 있습니다.

## escape, quote

| 형태 | 하는 일 |
| --- | --- |
| `escape 명령` | 그 명령 하나의 따옴표 안에서 `\'`, `\\` 를 글자 `'`, `\` 로 읽는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `set escape on`, `set escape off` | 위를 세션 전체에 켜고 끔 <Badge type="danger" text="검증 필요" /> |
| `quote on`, `quote off` | 결과 값을 따옴표로 감쌀지 정함. 공식 문서는 `get env` 같은 환경 변수 명령의 출력도 이 설정을 따른다고 설명함 |

- OOTB 는 사용자가 입력한 값을 이어 붙여 만든 명령 앞에 `escape` 를 붙입니다 (`escape temp query bus ...`, `escape modify person $1 password $2`). `set escape on` 으로 켠 곳은 끝나면 `set escape off` 로 끕니다.
- where 식 앞에 붙이는 `escape` 는 [where 식의 JPO 에서 값 넣기](/schema/api/where#jpo-에서-값-넣기) 에 있습니다. 새 코드는 값을 `$` 인자로 넘기는 쪽을 먼저 씁니다.
