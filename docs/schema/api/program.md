# 파일과 프로그램 실행 <Badge type="info" text="원본 분석" />

MQL 파일을 실행하고, JPO 를 넣고, 컴파일하고, 실행하고, 파일로 꺼내고, 실행 기록을 남기는 명령입니다. JPO 안에서 MQL 을 호출하는 규칙도 이 페이지에 있습니다. 프로그램 객체의 정의(`add program`, 코드 바꾸기)는 [UI 구성 요소의 program](/schema/api/admin-ui#program) 에 있습니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| MQL 파일 실행 | `run 'C:/work/mig_1.mql';` |
| JPO 넣고 컴파일 | `insert program 'C:/work/MyPartUtil_mxJPO.java';` `compile program 'MyPartUtil' force update;` |
| JPO 의 `mxMain` 실행 | `execute program 'MyPartUtil' 'C:/work/oids/';` |
| 메서드를 골라 실행 | `execute program 'MyPartUtil' -method 'fixColor' 'RED';` |
| 서버의 JPO 소스 꺼내기 | `extract program 'MyPartUtil' source 'C:/work';` |
| 서버에 저장된 코드 보기 | `print program 'MyPartUtil' select code dump;` |
| 실행한 MQL 을 파일로 남기기 | `trace type mql filename 'mig_1.log';` ... `trace off;` |
| 성공, 실패 메시지 보기 | `verbose on;` |

## run

파일에 적힌 MQL 명령을 위에서부터 차례로 실행합니다. `.mql` 파일도 `.tcl` 파일도 됩니다.

**문법**

```text
run 파일;
```

**예**

이관 파일을 실행하는 기본 형태입니다. 접속할 사용자를 정하고, 기록을 켜고, 실행하고, 기록을 끕니다.

```text
set context user 'userA' password '********' role 'ctx::VPLMProjectLeader.MyCompany.MyProject';
verbose on;
trace type mql filename 'mig_1.log';
run 'C:/work/mig_1.mql';
trace off;
```

- 경로는 `/` 로 적습니다. 공백이 있으면 따옴표로 묶습니다.
- 파일 안의 명령은 **하나씩 따로 확정됩니다.** 중간에 실패해도 앞의 것은 이미 반영되어 있습니다. 전부 성공하거나 전부 취소되게 하려면 파일 안에 [트랜잭션](/schema/api/session#트랜잭션) 을 씁니다.
- 오류가 난 줄에서 멈추는지, 다음 줄로 넘어가는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 어느 쪽이든 끝나면 기록 파일에서 `Error` 를 찾아봅니다.
- 한글이 들어 있는 파일은 실행한 뒤 값이 깨지지 않았는지 봅니다. 어떤 인코딩으로 읽는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

명령줄에서 문장을 바로 전달해 실행할 수도 있습니다. OOTB 의 점검 도구가 이렇게 호출합니다. `-c` 뒤가 실행할 문장입니다. `-t` 의 뜻은 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

```text
mql -t -c "set context user creator; print context;"
```

## execute program

프로그램 객체를 실행합니다. JPO, MQL/Tcl 프로그램 모두 됩니다. `exec prog` 로 줄여 씁니다.

**문법**

```text
execute program 이름 [-method 메서드] [인자 ...] [-construct 값] ...;
java 클래스 [-method 메서드] [인자 ...] [-construct 값] ...;
execute bus 객체 class 이름 [-method 메서드] [인자 ...] [-construct 값] ...;
```

| 부분 | 뜻 |
| --- | --- |
| `이름` | 프로그램 이름. JPO 는 `_mxJPO` 를 뺀 이름 |
| `-method M` | 실행할 메서드. 빼면 `mxMain` |
| `인자 ...` | 공백으로 나눈 문자열들. JPO 의 `String[] args` 로 차례로 들어감 |
| `-construct V` | 생성자에 전달할 값. 생성자 인자가 여럿이면 `-construct` 를 되풀이해 적음 |

- `java` 는 `이름_mxJPO` 처럼 **바뀐 클래스 이름** 을 받고 JPO 밖의 클래스도 찾습니다. 보통은 이름을 그대로 쓰는 `execute program` 이 편합니다.
- `execute bus` 는 그 객체의 타입에 등록한 메서드를 그 객체를 대상으로 실행합니다.

**예**

```text
execute program 'MyPartUtil' 'C:/work/oids/' 1 100;
execute program 'MyPartUtil' -method 'fixColor' 'C:/work/oids/' 'RED';
execute program 'MyPartUtil' -method 'printEndDate' -construct 1234.5678.9012.3456;
```

첫 줄은 `mxMain` 을 호출하고 `args[0]` 은 `C:/work/oids/`, `args[1]` 은 `1`, `args[2]` 는 `100` 입니다. 셋째 줄은 객체 id 로 만든 JPO 에서 메서드를 호출합니다. 이렇게 만든 JPO 객체는 트랜잭션이 끝날 때까지 남아 있어, 같은 트랜잭션의 다음 호출에서는 `-construct` 를 빼도 됩니다.

**결과**

| 메서드가 반환하는 것 | MQL 에서 |
| --- | --- |
| `int` | 종료 코드. `0` 이 성공. 트리거에서는 이 값으로 막을지 정함 |
| `String` | 문자열이 결과로 나오고, JPO 이름과 같은 이름의 [환경 변수](/schema/api/session#환경-변수) 에도 들어감 |
| 다른 객체 | 자바가 읽는 형식으로 바뀌어 나와 MQL 창에서는 쓸 수 없음 |
| 화면에 출력한 텍스트 | `new MatrixWriter(context)` 로 출력한 것만 MQL 창에 보임 |

**select 와 where 안에서 호출하기**

`program[이름 -method 메서드 인자]` 로 객체마다 JPO 를 실행해 그 결과를 값으로 씁니다. 객체 수만큼 실행되므로 `limit` 으로 줄입니다 ([프로그램 결과로 거르기](/schema/api/where#프로그램-결과로-거르기)).

```text
temp query bus 'MyPart' * * where "program[MyPartUtil -method isTarget ${OBJECTID}] == true" limit 100;
```

**주의**

- **MQL 에서 호출할 메서드는 화면용 메서드와 따로 둡니다.** `JPO.unpackArgs(args)` 로 `Map` 을 받는 화면용 메서드는 공백으로 나눈 문자열을 읽지 못합니다 ([MQL 에서 실행](/jpo/#mql-에서-실행-mxmain)).
- **프로그램에 `execute user` 가 정해져 있는지 확인합니다.** 정해져 있으면 호출한 사람이 아니라 그 사용자 권한으로 실행됩니다. 단, 자바 코드에서 다른 JPO 의 메서드를 **바로** 호출하면 그 설정은 무시됩니다. `JPO.invoke` 나 `execute program` 으로 호출해야 적용됩니다.
- **넣은 직후 예전 코드가 실행되는 것 같으면 [compile program](#compile-program) 을 `force update` 로 실행합니다.**

## insert program

자바 파일을 프로그램 객체로 넣습니다. 없으면 만들고, 있으면 코드를 바꿉니다.

**문법**

```text
insert program 파일 | 폴더;
```

**예**

```text
insert program 'C:/work/MyPartUtil_mxJPO.java';
insert program 'C:/work/jpo/';
```

폴더를 주면 그 안의 `.java` 를 모두 넣습니다.

**넣을 때 바뀌는 것**

| 파일 | 서버에 저장된 코드 |
| --- | --- |
| 파일 이름 `MyPartUtil_mxJPO.java` | 프로그램 이름 `MyPartUtil`. `_mxJPO` 부터 뒤는 버림 |
| `MyPartUtil_mxJPO` | `${CLASS:MyPartUtil}` ([매크로](/jpo/#classname-class-이름)) |
| `package a.b;` | 줄을 빼고 이름 앞에 붙임. 프로그램 이름이 `a.b.MyPartUtil` |
| `\` 가 두 개 | 네 개. 실행하기 전에 매크로를 풀 때 절반으로 줄기 때문. 파일에서 미리 네 개로 적지 않음 |

**주의**

- 파일 이름에는 `_mxJPO` 를 붙입니다. 없으면 넣지 못합니다. 클래스 이름에는 영문, 숫자, `.`, `_` 만 씁니다.
- **넣은 뒤 바로 컴파일해 오류가 없는지 봅니다.** 넣기만 해서는 코드의 오류를 알 수 없습니다.
- 운영 서버에 넣기 전에 [extract program](#extract-program) 으로 지금 코드를 받아 둡니다. 되돌릴 때 그 파일을 다시 넣습니다.

## compile program

JPO 를 컴파일합니다. 컴파일하지 않아도 처음 실행할 때 서버가 알아서 하지만, 미리 해 두어야 오류를 사용자보다 먼저 봅니다.

**문법**

```text
compile program 이름패턴 [force] [update] [-deprecation];
```

| 절 | 뜻 |
| --- | --- |
| `force` | 이미 컴파일되어 있어도 다시 컴파일 |
| `update` | 다른 JPO 와의 의존 관계도 새로 맞춤. 다른 JPO 가 이 JPO 를 호출하고 있으면 `update` 를 적음 |
| `-deprecation` | 폐기된 메서드를 쓴 곳을 경고로 보여 줌. `verbose on` 을 먼저 켜야 보임 |

**예**

```text
compile program 'MyPartUtil' force update;
compile program 'MyPart*' force update;
```

경고까지 봅니다.

```text
verbose on;
compile program 'MyPartUtil' force -deprecation;
```

- `compile program * force update` 는 모든 JPO 를 다시 컴파일합니다. 오래 걸리고 그동안 서버가 바쁩니다. 업무 시간에는 하지 않습니다.
- 결과 class 는 파일이 아니라 데이터베이스에 저장됩니다.
- 로그인할 때 비밀번호를 검사하는 트리거(`ValidatePasswordCheck`, `ValidatePasswordAction`)가 쓰는 JPO 는 로그인 전에 실행되므로 자동으로 컴파일되지 않습니다. 고칠 때마다 직접 컴파일합니다.
- 커스텀 자바(jar)를 쓰는 JPO 는 그 jar 를 먼저 서버에 배포합니다 ([JPO 배포](/deploy/#jpo)).

## extract program

서버에 저장된 JPO 를 자바 파일로 꺼냅니다. IDE 에서 고치거나, 서버 코드와 저장소 코드를 비교할 때 씁니다.

**문법**

```text
extract program 이름패턴 [source 폴더];
```

**예**

```text
extract program 'MyPartUtil' source 'C:/work';
extract program 'MyPart*' source 'C:/work/jpo';
```

- `source` 를 빼면 서버 설치 폴더의 `java/custom` 에 만듭니다.
- 꺼낸 파일은 매크로가 풀려 있어 (`MyPartUtil_mxJPO`) 바로 컴파일됩니다. 이름에 패키지가 있으면 그 하위 폴더에 만들어집니다.
- 이름에 공백이나 특수 문자가 있는 프로그램은 꺼내지 못합니다.
- 매크로를 풀지 않은 코드 그대로 보려면 `print program 'MyPartUtil' select code dump;` 를 씁니다. MQL, Tcl 프로그램도 이렇게 봅니다.

프로그램 찾기에는 `list` 를 씁니다.

```text
list program 'MyPart*' select name isjavaprogram classname dump |;
```

```text
MyPartUtil|TRUE|MyPartUtil_mxJPO
```

## trace

실행되는 MQL, SQL, 트리거를 파일에 기록합니다. "이 화면이 무슨 MQL 을 실행하나", "무엇이 느린가" 를 볼 때 씁니다.

**문법**

```text
trace type 종류[,종류...] filename 파일 [all];
trace type 종류 on | off [full];
print trace;
trace off;
```

| 절 | 뜻 |
| --- | --- |
| `type T` | 무엇을 기록할지. 쉼표로 여러 개 |
| `filename F` | 쓸 파일. 폴더 없이 이름만 주면 서버의 기록 폴더에 생김 |
| `all` | 이 세션만이 아니라 모든 세션을 기록 <Badge type="danger" text="검증 필요" /> |
| `full` | 더 자세히 기록 <Badge type="danger" text="검증 필요" /> |
| `print trace` | 지금 무엇을 기록하고 있는지 |
| `trace off` | 모두 끄기 |

| 종류 | 기록하는 것 |
| --- | --- |
| `mql` | 실행한 MQL 문장 |
| `sql`, `sql2` | 데이터베이스로 간 SQL. `sql2` 가 더 자세한 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `trigger` | 실행된 트리거 |
| `jpo` | 호출한 JPO |
| `verbose` | `verbose on` 일 때의 메시지 |

**예**

느린 문장 하나가 어떤 SQL 을 실행하는지 봅니다.

```text
trace type mql,sql filename 'slow.log';
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all select bus id dump |;
trace off;
```

객체를 고칠 때 어떤 트리거가 실행되는지 봅니다.

```text
trace type trigger,jpo filename 'trigger.log';
mod bus 'MyPart' 'MP-0000001' '1' MyColor 'BLUE';
trace off;
```

**주의**

- **다 보았으면 `trace off;` 로 끄고 `print trace;` 로 확인합니다.** 끄지 않으면 파일이 계속 커지고 서버가 느려집니다. `all` 로 켰으면 특히 꼭 끕니다.
- **기록 파일은 내 PC 가 아니라 서버에서 찾습니다.**
- **비밀번호나 개인 정보가 들어 있는 명령을 기록한 파일은 공유하지 않습니다.** 기록에는 값이 그대로 남습니다.

### verbose

```text
verbose on;
verbose off;
```

`verb on` 으로 줄여 씁니다. 명령마다 성공했는지 실패했는지 메시지를 보여 줍니다. 켜지 않으면 `mod`, `connect` 처럼 결과가 없는 명령은 성공해도 아무것도 나오지 않습니다. 파일을 실행하기 전에 켜 둡니다.

## JPO 에서 호출하기

```java
String current = MqlUtil.mqlCommand(context, "print bus $1 select $2 dump", objectId, "current");
MqlUtil.mqlCommand(context, "mod bus $1 $2 $3", objectId, attrName, value);
```

명령 안의 `$1`, `$2` ... 자리에 뒤의 값이 차례로 들어갑니다.

| 규칙 | 내용 |
| --- | --- |
| 값은 값으로만 읽힘 | 값에 `;` 나 다른 명령이 들어 있어도 실행되지 않음 |
| 따옴표가 필요 없음 | 공백이 있는 이름도 그대로 전달. `'$1'` 처럼 감싸지 않아도 됨 |
| 한 번에 명령 하나 | `;` 로 이은 여러 명령은 거부됨 |
| 키워드는 문장에 | `print`, `select`, `dump` 는 문장에 적고 이름, 값, 식은 `$` 로 전달 |
| 번호는 순서 | `$1` 은 첫째 값. 값이 10 개를 넘어도 `$10`, `$11` 로 이어 씀 |

**값을 이어 붙이지 않습니다.** 사용자가 `; clear all` 같은 문자열을 넣으면 그대로 명령이 됩니다 (MQL 인젝션). 아래는 하지 말아야 할 예입니다.

```java
MqlUtil.mqlCommand(context, "temp query bus MyPart * * where \"owner == '" + input + "'\"");
```

식 전체를 값 하나로 전달하고, 식 안에 들어갈 문자열은 따로 확인합니다 ([JPO 에서 값 넣기](/schema/api/where#jpo-에서-값-넣기)).

```java
String result = MqlUtil.mqlCommand(context,
        "temp query bus $1 $2 $3 where $4 select $5 dump $6",
        "MyPart", "*", "*", "current == 'Release'", "id", "|");
```

`select` 할 항목의 수가 그때그때 다르면 `$` 번호를 만들어 붙입니다.

```java
StringList args = new StringList();
args.add(objectId);
StringBuilder command = new StringBuilder("print bus $1 select");
for (String select : selects) {
    args.add(select);
    command.append(" $").append(args.size());
}
args.add("|");
command.append(" dump $").append(args.size());
String result = MqlUtil.mqlCommand(context, command.toString(), args);
```

- 공식 설명은 이름을 문장에 바로 적으면 (`print vault X`) 실패한다고 합니다. 하지만 OOTB 에도 `unsign bus $1 signature ToApproved` 처럼 바로 적은 호출이 있어, 실제로 언제 막히는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 새 코드는 모두 `$` 로 전달합니다.
- `$` 없이 문장만 전달하는 예전 형태는 서버 설정 `MX_ALLOW_MULTIPLE_MQL_COMMAND_EXECUTION` 이 `TRUE` 일 때만 한 번에 여러 명령을 실행합니다. 기본은 `FALSE` 입니다.
- 결과 끝의 줄바꿈은 빼고 반환합니다. 오류는 `FrameworkException` 으로 옵니다 ([MqlUtil](/jpo/mql-util), [MQL 명령 실행하기](/jpo/api/util/mql#mql-명령-실행하기)).
- 명령 하나만 트리거, 이력 없이 실행하는 인자가 있습니다 ([트리거, 이력 없이 실행하기](/jpo/api/util/mql#트리거-이력-없이-실행하기)).
- 따옴표와 `\` 를 문자 그대로 넣는 `escape` 는 [escape](/schema/api/syntax#escape) 에 있습니다.

## tcl

MQL 창에서 `tcl;` 을 실행하면 Tcl 언어를 쓸 수 있습니다. 반복, 조건, 변수가 필요한 정리 작업을 JPO 없이 합니다. OOTB 의 예전 프로그램(`.tcl`)이 이 방식입니다. 새로 만드는 업무 프로그램은 JPO 로 씁니다. 공식 문서도 Tcl 은 오래된 방식이고 JPO 가 더 빠르다고 설명합니다.

**모양**

```text
tcl;
eval {
    set names [split [mql list role "XX*"] "\n"]
    foreach name $names {
        set persons [mql print role $name select person dump |]
        puts "$name : $persons"
    }
}
exit
```

| 모양 | 뜻 |
| --- | --- |
| `mql 문장` | MQL 실행. 끝에 `;` 를 붙이지 않음 |
| `[mql 문장]` | 실행한 결과를 값으로 받기 |
| `set 이름 값`, `$이름` | 변수 넣기, 읽기 |
| `eval { ... }` | 여러 줄을 한 묶음으로 실행 |
| `catch { ... } 이름` | 오류가 나도 멈추지 않고 메시지를 변수에 받기 |
| `exit` | MQL 창으로 돌아가기. 프로그램에서는 `exit 0` 이 성공, 0 이 아니면 실패 |

**오류를 모으며 여러 객체 고치기**

```text
tcl;
eval {
    set rows [split [mql temp query bus MyPart * * where "current == 'In Work'" select id dump |] "\n"]
    foreach row $rows {
        set id [lindex [split $row "|"] 3]
        if { [catch { mql mod bus $id MyColor BLUE } message] } {
            puts "$id : $message"
        }
    }
}
exit
```

**주의**

- **`attribute[MyColor]` 처럼 `[ ]` 가 있는 항목은 중괄호로 감쌉니다.** `[ ]` 는 Tcl 에서 "실행하라" 는 뜻이라, 그대로 쓰면 `MyColor` 를 명령으로 실행하려다 오류가 납니다.

```text
mql print bus $id select {attribute[MyColor]} dump
```

- **`$` 를 문자 그대로 쓰려면 중괄호로 감쌉니다.** `$` 는 Tcl 변수라서 큰따옴표 안의 `$이름` 은 값으로 바뀝니다.
- **프로그램이 받은 인자는 환경 변수 `1`, `2` ... 에서 읽습니다.** `0` 은 프로그램 이름입니다: `set id [mql get env 1]`.
- 결과를 Tcl 목록 형식으로 받는 `select ... tcl` 은 [결과 모양 정하기의 tcl](/schema/api/output#tcl) 에 있습니다.

**조회를 막거나 바꾸는 프로그램.** `ValidateQuery` 라는 이름의 프로그램이 있으면 조회하기 전에 실행됩니다. MQL 에서는 `temp query bus ... querytrigger` 를 붙인 조회에서만 실행됩니다. 이때는 `trigger off` 여도 실행됩니다. 프로그램이 `exit 0` 으로 끝나면 조회하고, 0 이 아니면 조회하지 않습니다. 아래는 조회할 vault 가 `*` 이면 vault 하나로 좁혀서 조회하게 하는 예입니다.

```text
tcl;
eval {
    set sVault [mql get env VAULT_PATTERN]
    if { $sVault == "*" } {
        mql set env global VAULT_PATTERN "eService Production"
    }
    exit 0
}
```
