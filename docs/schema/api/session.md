# 세션, 트랜잭션, 환경 <Badge type="info" text="원본 분석" />

명령 하나가 아니라, 같은 세션에서 그 뒤에 실행하는 명령 전체에 적용되는 설정입니다. 여러 명령을 한 묶음으로 확정할지, 트리거와 이력을 끌지, 프로그램끼리 값을 어떻게 주고받을지를 정합니다.

| 찾는 것 | 페이지 |
| --- | --- |
| 누구로 실행할지 (`set context`, `push context`) | [접속한 사용자](/schema/api/context) |
| 파일 실행, JPO 실행, 기록 남기기 (`run`, `execute program`, `trace`) | [파일과 프로그램 실행](/schema/api/program) |
| JPO 에서 MQL 호출하기 (`$1`) | [JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기) |
| 따옴표 안의 `\` | [escape](/schema/api/syntax#escape) |

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 여러 명령을 전부 성공하거나 전부 취소되게 묶기 | `start transaction update;` ... `commit transaction;` |
| 해 보고 되돌리기 | `start transaction update;` ... `abort transaction;` |
| 트랜잭션이 열려 있는지 | `print transaction;` |
| 중간까지만 되돌리기 | `set transaction savepoint 'step1';` ... `abort transaction 'step1';` |
| 트리거 없이 고치기 | `trigger off;` ... `trigger on;` |
| 이력 없이 고치기 | `history off;` ... `history on;` |
| 환경 변수 넣고 읽기 | `set env global XX_SKIP_CHECK 'true';` `get env global XX_SKIP_CHECK;` |
| 환경 변수 모두 보기 | `list env global;` |

## 트랜잭션

따로 열지 않으면 **명령 하나가 트랜잭션 하나** 입니다. 성공하면 바로 확정되어 되돌릴 수 없고, 실패하면 그 명령만 반영되지 않습니다. 여러 명령이 전부 성공하거나 전부 취소되게 하려면 트랜잭션 하나로 묶습니다.

**문법**

```text
start transaction [read | update];
commit transaction;
abort transaction [지점];
set transaction savepoint 지점;
set transaction wait | nowait;
print transaction;
```

| 문장 | 하는 일 |
| --- | --- |
| `start transaction update` | 읽고 쓰는 트랜잭션 시작. `update` 를 빼도 같음 |
| `start transaction read` | 읽기만 하는 트랜잭션 시작 |
| `commit transaction` | 확정. 그 사이 명령에 오류가 하나라도 있었으면 **아무것도 확정하지 않고** 시작 전으로 되돌림 |
| `abort transaction` | 모두 되돌림 |
| `set transaction savepoint S` | 되돌아갈 지점 표시. 같은 이름으로 다시 쓰면 지점이 지금으로 옮겨짐 |
| `abort transaction S` | 그 지점까지만 되돌림. 트랜잭션은 열린 채로 남음 |
| `set transaction nowait` | 다른 사용자가 고치는 중이라 잠긴 객체를 만나면 기다리지 않고 오류를 냄. 기본은 기다리는 `wait` |
| `print transaction` | 지금 상태 |

**예**

객체를 만들고 파일을 넣는 일을 한 묶음으로 합니다. 파일 넣기가 실패하면 객체도 만들어지지 않습니다.

```text
start transaction update;
add bus 'MyPart' 'MP-0000001' '1' policy 'MyPartPolicy' vault 'eService Production';
checkin bus 'MyPart' 'MP-0000001' '1' format 'generic' 'C:/work/a.txt';
commit transaction;
```

**시험해 보기.** 고치는 문장을 처음 써 볼 때 가장 안전한 방법입니다. 결과를 보고 되돌립니다.

```text
start transaction update;
mod bus 'MyPart' 'MP-0000001' '1' MyColor 'BLUE';
print bus 'MyPart' 'MP-0000001' '1' select attribute[MyColor] current dump |;
abort transaction;
```

트리거가 보낸 메일이나 다른 시스템으로 보낸 요청처럼 데이터베이스 밖에서 일어난 일은 되돌아오지 않습니다.

**중간까지만 되돌리기.** 색은 바꾸고, 무게를 바꾸다 잘못되면 무게만 되돌립니다. 되돌린 뒤에도 `commit` 을 해야 앞부분이 확정됩니다.

```text
start transaction update;
mod bus 'MyPart' 'MP-0000001' '1' MyColor 'BLUE';
set transaction savepoint 'step1';
mod bus 'MyPart' 'MP-0000001' '1' MyWeight '12.5';
abort transaction 'step1';
commit transaction;
```

**지금 상태 보기**

```text
print transaction;
```

| 결과에 있는 문자열 | 뜻 |
| --- | --- |
| `inactive` | 열린 트랜잭션이 없음 |
| `transaction active` | 열려 있음. 뒤에 읽기용인지 `update` 인지 나옴 |
| `aborting` | 열려 있지만 이미 오류가 나서 확정할 수 없음. `abort transaction` 만 할 수 있음 |

한 줄 전체가 어떤 형식인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> `inactive` 라는 말에도 `active` 가 들어 있으므로, 코드에서 비교할 때는 `transaction active` 로 시작하는지를 봅니다.

**열어 둔 채 두면**

- 트랜잭션 안에서 변경한 객체는 트랜잭션이 끝날 때까지 데이터베이스에서 잠깁니다. `lock bus` 의 잠금과는 다릅니다. 다른 사용자가 저장하면 기다리다가 잠금 시간 초과 오류가 납니다. MQL 창에서 `start transaction` 을 실행하고 자리를 비우지 않습니다.
- `commit` 이나 `abort` 없이 MQL 창을 닫으면 그 안의 변경은 모두 사라집니다.
- 이미 열린 트랜잭션이 있으면 `start transaction` 은 실패합니다. <Badge type="danger" text="검증 필요" /> `print transaction;` 으로 보고, 필요 없는 것이면 `abort transaction;` 을 실행합니다.

**주의**

- **commit 뒤에는 `print bus` 로 정말 바뀌었는지 확인합니다.** 중간 명령이 실패했으면 `commit transaction` 은 전부 되돌립니다.
- **오류가 난 트랜잭션에는 savepoint 를 찍지 않습니다.** 이미 오류가 난 뒤의 `set transaction savepoint` 는 `Warning: #1500023: Transaction aborted` 를 내고 찍히지 않습니다. 모르고 넘어가면 다음 `abort transaction S` 가 생각보다 앞 지점으로 되돌립니다.
- **스키마와 데이터를 한 트랜잭션에 섞지 않습니다.** `add type`, `mod policy` 로 바꾼 스키마와 사람의 역할은 트랜잭션이 끝나야 제대로 보입니다. 스키마를 먼저 확정하고 데이터를 바꿉니다.
- **이관 파일은 수백 건씩 트랜잭션으로 묶습니다.** 묶지 않으면 중간 한 줄이 실패해도 앞 줄은 이미 반영되어 있습니다. 반대로 수만 건을 트랜잭션 하나로 묶으면 객체가 오래 잠깁니다. 나눠 묶으면 하나씩 할 때보다 빠르기도 합니다.

JPO 에서는 `ContextUtil.startTransaction` 을 씁니다. 화면에서 호출한 JPO 는 이미 트랜잭션 안에 있을 수 있습니다 ([트랜잭션](/jpo/transaction-context#트랜잭션)).

## 트리거, 이력 끄기

객체를 고칠 때 함께 실행되는 [트리거](/schema/api/admin-policy#trigger) 와 자동으로 남는 이력을 잠깐 끕니다. 이관이나 데이터 정리에서 씁니다.

**문법**

```text
trigger off | on;
history off | on;
```

| 문장 | 하는 일 |
| --- | --- |
| `trigger off`, `trigger on` | 이 세션의 트리거를 모두 끄기, 켜기 |
| `trigger` | 켜짐과 꺼짐을 뒤바꿈. 지금 상태를 모르면 반대로 되므로 쓰지 않음 |
| `history off`, `history on` | 이 세션에서 이력 남기기 끄기, 켜기 ([이력 끄기](/schema/api/history#이력-끄기)) |

**예**

```text
trigger off;
history off;
mod bus 1234.5678.9012.3456 MyColor 'BLUE';
history on;
trigger on;
```

- `trigger off` 는 **시스템 관리자** 만 쓸 수 있습니다. `history off` 도 그런지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- **내 세션에만** 적용됩니다. 동시에 접속한 다른 사용자는 영향을 받지 않고, 새 세션은 트리거가 켜진 채로 시작합니다.

**꺼도 실행되는 것**

| 실행되는 것 | 이유 |
| --- | --- |
| `querytrigger` 를 붙인 조회의 `ValidateQuery` 프로그램 | 문장에 `querytrigger` 로 직접 지정한 것이라 `trigger off` 와 상관없음 |
| 트랜잭션 트리거에 전달되는 변경 기록 | `history off` 여도 트랜잭션이 끝날 때 따로 모은 기록을 받음 |

**주의**

- **트리거는 꼭 필요한 명령을 실행하는 동안만 끕니다.** 끈 동안 바꾼 데이터는 검사를 받지 않고, 알림도 가지 않으며, 트리거가 채워 주던 값도 비어 있습니다.
- **작업이 끝나면 바로 다시 켭니다.** 중간에 오류가 나도 켜지도록 JPO 에서는 `try`, `finally` 로 짝을 맞춥니다 ([트리거, 이력 끄기](/jpo/mql-util#트리거-이력-끄기)).
- **이력을 끄고 고쳤으면 [`modify bus ... add history`](/schema/api/history#이력-남기기) 로 이력 한 건을 직접 남깁니다.** 남기지 않으면 누가 바꿨는지 알 수 없습니다.

JPO 에서 명령 하나만 트리거 없이 실행하려면 `MqlUtil.mqlCommand` 의 `triggerOff` 인자를 씁니다 ([트리거, 이력 없이 실행하기](/jpo/api/util/mql#트리거-이력-없이-실행하기)).

## 환경 변수

프로그램, 트리거, MQL 이 문자열 값을 주고받는 곳입니다 (RPE). 트리거가 받는 `OBJECTID`, `EVENT` 같은 값도 여기에 들어 있습니다. 운영체제의 환경 변수가 아닙니다.

**문법**

```text
set env [global] 이름 값;
get env [global] 이름;
exists env [global] 이름;
unset env [global] 이름;
list env [global];
listnames env [global];
clear env [global];
```

| 문장 | 하는 일 |
| --- | --- |
| `set env` | 넣기. 이미 있으면 덮어씀 |
| `get env` | 값 읽기 |
| `exists env` | 있으면 `1`, 없으면 `0` |
| `unset env` | 지우기 |
| `list env` | `이름=값` 목록 |
| `listnames env` | 이름만 |
| `clear env` | 모두 지우기. 시스템 관리자만. 다른 프로그램이 넣은 값까지 사라지므로 쓰지 않음 |

**local 과 global.** `global` 을 빼면 local 입니다.

| 공간 | 남아 있는 동안 |
| --- | --- |
| local | 요청 하나가 끝날 때까지. 그 안에서 호출한 프로그램과 트리거가 모두 볼 수 있음 |
| global | `unset` 할 때까지. 세션이 끝나면 사라짐 |

- 읽을 때는 local 을 먼저 찾고, 없으면 global 을 찾습니다. `global` 을 붙이면 global 만 봅니다.
- MQL 창에서 바로 넣은 값은 `global` 을 빼도 global 에 들어갑니다. 명령이 끝날 때마다 local 이 비워지기 때문입니다.

**예**

내 트리거가 이 값을 보고 검사를 건너뛰게 만들어 두었을 때, 값을 넣고 작업한 뒤 지웁니다.

```text
set env global XX_SKIP_CHECK 'true';
mod bus 'MyPart' 'MP-0000001' '1' MyColor 'BLUE';
unset env global XX_SKIP_CHECK;
```

```text
exists env global XX_SKIP_CHECK;
list env global;
```

```text
0
APPLICATION=MyApp
XX_COLOR=RED
```

첫 줄은 `exists` 의 결과, 나머지는 `list` 의 결과입니다.

**프로그램이 넣는 변수**

| 이름 | 값 |
| --- | --- |
| `0` | 실행한 프로그램 이름 |
| `1`, `2` ... | 프로그램에 전달한 인자 (MQL, Tcl 프로그램) |
| JPO 이름 | 문자열을 반환하는 메서드를 실행하면 그 결과. `int` 를 반환하면 만들지 않음 |
| `OBJECTID`, `EVENT` ... | 트리거가 실행되는 동안의 객체와 이벤트 |

**주의**

- **변수 이름은 대소문자까지 똑같이 적습니다.** `xx_skip` 과 `XX_SKIP` 은 다른 변수입니다. global 은 모두 대문자로 적는 관례가 있습니다.
- **global 변수는 쓴 곳에서 바로 `unset` 으로 지웁니다.** 지우지 않으면 세션이 끝날 때까지 남아 다음 작업의 트리거까지 건너뛰게 만듭니다.
- **필요한 값은 프로그램 첫머리에서 읽어 두고, 변수 이름 앞에는 회사 약자를 붙입니다.** 같은 이름을 쓰는 다른 프로그램이나 트리거가 값을 덮어쓸 수 있습니다.
- **값에 따옴표가 붙어 나오면 `quote off;` 를 실행합니다.** `quote on` 상태인 것이 원인입니다.

JPO 에서는 `PropertyUtil.getRPEValue`, `setRPEValue` 를 씁니다 ([환경 변수 읽고 쓰기](/jpo/api/util/mql#환경-변수-읽고-쓰기)).
