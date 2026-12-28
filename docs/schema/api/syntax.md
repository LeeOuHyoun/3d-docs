# 문장 쓰는 법 (따옴표, 주석, 패턴, 오류) <Badge type="info" text="원본 분석" />

모든 MQL 명령에 적용되는 문장 규칙입니다. MQL 창, `.mql` 파일, JPO, 3D MQL 도구에서 모두 같습니다.

## 표기 약속

이 사양서의 문법 상자는 이렇게 읽습니다. **영어는 그대로 입력하고, 한글은 실제 값으로 바꿔 넣습니다.**

```text
temp query bus 타입 이름 리비전 [where "조건"] [limit 개수] {tcl | json} [항목 ...];
```

| 표기 | 뜻 |
| --- | --- |
| `타입`, `객체`, `조건` (한글) | 그 자리에 실제 값을 넣음 |
| `[ ]` | 없어도 되는 부분 |
| `A \| B` | 둘 중 하나 |
| `{ }` | 그 가운데 하나를 반드시 골라 씀 |
| `...` | 여러 번 되풀이할 수 있음 |
| `객체` | 객체 id 하나, 또는 타입 이름 리비전 셋. [객체를 가리키는 법](#객체를-가리키는-법) |
| `연결id` | 연결의 id |

대괄호가 값의 일부인 것이 있습니다. `attribute[MyColor]`, `from[EBOM]` 의 대괄호는 그대로 입력합니다. 예제의 `MyPart`, `userA`, `1234.5678.9012.3456` 은 예로 든 값이므로 자기 환경의 값으로 바꿉니다.

## 문장의 형태

```text
동사 종류 대상 [절 ...];
```

```text
print bus 1234.5678.9012.3456 select current owner dump |;
modify bus 1234.5678.9012.3456 description 'Main bracket' MyColor 'BLUE';
list type 'My*' select name derived dump |;
```

- **문장은 `;` 로 끝납니다.** 그 전까지는 몇 줄로 나눠 써도 한 문장입니다. MQL 창에서는 `;` 없이 Enter 를 두 번 이어서 쳐도 실행됩니다.
- 한 줄에 여러 문장을 이어 써도 됩니다: `trigger off; delete bus 객체id; trigger on;`
- 명령과 절 이름은 대소문자를 가리지 않습니다. `PRINT BUS`, `where`, `WHERE` 가 모두 됩니다.
- **타입, 속성, 상태 같은 이름과 값은 대소문자를 가립니다.** `mypart` 와 `MyPart` 는 다른 이름입니다. 가리지 않게 설정한 서버도 있습니다. `print system casesensitive;` 로 봅니다 ([print system](/schema/api/server#print-system)).
- 문장마다 따로 커밋됩니다. 뒤 문장이 실패해도 앞 문장이 바꾼 데이터는 남습니다. 여러 문장이 전부 성공하거나 전부 취소되게 하려면 [트랜잭션](/schema/api/session#트랜잭션) 으로 묶습니다.

## 이름과 값

이름과 값은 공백으로 나눕니다. `=` 를 쓰지 않습니다.

```text
modify bus 1234.5678.9012.3456 description 'Main bracket' MyColor 'BLUE' MyWeight 1.5;
```

위 문장은 `description` 을 `Main bracket` 으로, 속성 `MyColor` 를 `BLUE` 로, `MyWeight` 를 `1.5` 로 바꿉니다. 속성 이름 뒤에 값이 하나씩 이어집니다.

- 빈 값은 `''` 로 씁니다: `modify bus 객체id description '';`
- 이름은 화면에 보이는 이름이 아니라 **스키마의 실제 이름** 입니다. 예를 들어 화면의 "릴리스됨" 은 실제 이름이 `Release` 입니다. `print policy 'MyPartPolicy' select state dump` 로 확인합니다.
- 코드에서는 [심볼릭 이름](/schema/#심볼릭-이름) 으로 실제 이름을 얻어 넣습니다.

## 따옴표

공백이나 특수 문자가 든 이름과 값은 `'...'` 또는 `"..."` 로 감쌉니다. 둘은 똑같이 동작합니다.

| 값에 든 것 | 쓰는 법 |
| --- | --- |
| 공백 | `'EC Part'` |
| 작은따옴표 | `"Kim's part"` |
| 큰따옴표 | `'5" pipe'` |
| 둘 다 | [escape](#escape), JPO 에서는 `$1` 로 전달 |
| `;`, `#`, `*`, `,` | 감싸면 문자 그대로 읽음. 다만 이름 자리의 `*` 와 `,` 는 감싸도 [패턴](#이름-패턴) |

- `where` 는 식 전체를 큰따옴표로, 그 안의 값은 작은따옴표로 감쌉니다: `where "current == 'Release'"`
- 이름에 공백이 없어도 감싸 두는 편이 안전합니다. 예약어(`name`, `type`, `policy` ...) 와 같은 이름은 반드시 감쌉니다.
- 줄바꿈도 따옴표 안에 그대로 넣을 수 있습니다. 설명을 여러 줄로 쓸 때 그렇게 합니다.

## escape

값에 작은따옴표와 큰따옴표가 모두 들어 있으면 문장 앞에 `escape` 를 붙입니다. 그 문장에서는 `\` 바로 뒤의 문자를 특별한 뜻 없이 그대로 읽습니다.

```text
escape modify bus 1234.5678.9012.3456 description "Kim's 5\" pipe";
```

여러 문장에 이어서 쓸 때는 `set escape on` 으로 켭니다. 켜 둔 채로 두면 뒤에 오는 `\` 가 모두 영향을 받으므로 다 쓰면 반드시 끕니다.

```text
set escape on;
modify bus 1234.5678.9012.3456 description "Kim's 5\" pipe";
set escape off;
```

- `escape` 가 꺼져 있으면 `\` 는 일반 문자입니다. <Badge type="danger" text="검증 필요" /> 켰을 때는 `\` 를 `\\` 로 적어야 하므로 윈도우 경로는 `C:/work` 처럼 `/` 로 씁니다.
- `where` 식의 맨 앞에도 붙일 수 있습니다: `where "escape name == '...'"`
- **JPO 에서는 쓰지 않습니다.** 값을 `$1` 로 전달하면 따옴표가 들어 있어도 그대로 들어갑니다 ([JPO 에서 호출하기](/schema/api/program#jpo-에서-호출하기)).

## 주석

`#` 부터 줄 끝까지가 주석입니다. 줄 맨 앞이나 **공백 뒤** 의 `#` 이 주석을 시작합니다.

```text
# 이 줄은 주석입니다
list type 'My*';   # 여기부터도 주석입니다
```

- **`#` 을 `dump` 의 구분자로 쓰려면 `dump '#'` 로 감쌉니다.** `dump #` 으로 적으면 `#` 부터 주석이 되어 세미콜론까지 무시되고, 다음 문장과 이어져 다른 오류가 납니다.
- `MyColor#1` 처럼 앞 문자에 바로 붙은 `#` 은 주석이 아닙니다.
- `.mql` 파일에 한글 값을 적을 때는 파일의 문자 인코딩이 서버와 맞아야 합니다. 다르면 한글이 깨진 채 저장됩니다. 확실하지 않으면 한글은 주석에만 씁니다.

## 줄임말

자주 쓰는 키워드는 줄여 쓸 수 있습니다. 문서나 파일로 남길 때는 `bus`, `rel`, `mod`, `del`, `eval expr`, `recordsep` 만 줄여 쓰고 나머지는 원래 말로 적는 것을 권합니다.

| 줄임말 | 원래 말 |
| --- | --- |
| `bus` | `businessobject` |
| `rel`, `relation` | `relationship` |
| `mod` | `modify` |
| `del` | `delete` |
| `eval`, `expr` | `evaluate`, `expression` |
| `exec`, `prog` | `execute`, `program` |
| `recordsep` | `recordseparator` |
| `trans` | `transaction` |
| `trig` | `trigger` |
| `verb` | `verbose` |

`connection` 은 관계의 **정의** 가 아니라 두 객체를 잇는 **연결 하나** 입니다. `print relationship 'EBOM'` 은 정의를, `print connection 연결id` 는 연결 하나를 보여 줍니다.

## 이름 패턴

`list` 의 이름 자리, `temp query` 의 타입, 이름, 리비전 자리, `expand` 와 `query connection` 의 관계 자리에는 패턴을 쓸 수 있습니다. `expand` 의 시작 객체에는 쓸 수 없습니다.

| 패턴 | 뜻 |
| --- | --- |
| `*` | 모두 |
| `MP-*` | `MP-` 로 시작 |
| `*-001` | `-001` 로 끝남 |
| `*bracket*` | 들어 있음 |
| `MyPart,MyDoc` | 둘 중 하나. **쉼표 뒤에 공백을 넣지 않음** |
| `My*,Part` | 섞어 쓸 수도 있음 |

```text
list type 'My*,Part*';
temp query bus 'MyPart,MyDoc' 'MP-*' * select id dump |;
```

- `?` 는 where 의 [문자열 패턴](/schema/api/where#문자열-패턴) 에서는 아무 글자 하나입니다. 이름 자리에서도 같은지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- 이름 자리의 대소문자를 가리지 않고 찾으려면 [where](/schema/api/where#문자열-패턴) 의 `~~` 를 씁니다: `where "name ~~ 'mp-*'"`
- 이름에 쉼표나 `*` 가 실제로 들어 있어도 패턴으로 읽힙니다. `where "name == const'A,B'"` 처럼 [const](/schema/api/where#const) 로 비교합니다.
- `print`, `modify`, `delete`, `connect` 의 대상은 하나를 정확히 적습니다. 패턴을 쓸 수 없습니다.

## 객체를 가리키는 법

| 쓰는 법 | 예 |
| --- | --- |
| id | `print bus 1234.5678.9012.3456` |
| 타입 이름 리비전 | `print bus 'MyPart' 'MP-0000001' '1'` |
| 타입 이름 리비전 + vault | `print bus 'MyPart' 'MP-0000001' '1' in 'eService Production'` |
| physicalid | `print bus 4F2A...` 32글자. id 자리에 그대로 씀 |

- 코드에서는 id 를 씁니다. 이름, 리비전, 타입, 정책을 바꿔도 id 는 그대로입니다. 다만 **vault 를 옮기면 id 도 바뀝니다.**
- 타입, 이름, 리비전은 셋 다 적습니다. 하나라도 빠지면 뒤에 적은 말이 빠진 자리의 값으로 읽힙니다. 리비전이 비어 있는 객체는 `''` 로 적습니다: `print bus 'MyDoc' 'MD-0000001' ''`
- 연결은 연결 id 로, 또는 양 끝 객체와 관계 이름으로 가리킵니다 ([print connection](/schema/api/print#print-connection)).
- id 를 모르면 `print bus 'MyPart' 'MP-0000001' '1' select id dump` 로 얻습니다.

## 문법 스스로 찾기

사양서에 없는 문법은 서버의 도움말로 확인합니다. 버전마다 다른 부분도 서버의 도움말을 따릅니다.

| 알고 싶은 것 | 문장 |
| --- | --- |
| 명령 전체 목록 | `help;` |
| 한 종류의 모든 명령과 절 | `help bus;`, `help policy;`, `help person;` |
| 쓸 수 있는 select | `print bus selectable;`, `print type selectable;` |
| 정의에 들어 있는 절과 값 | `print policy 'MyPartPolicy';` 로 전체 보기 |

`help` 의 표기는 대문자가 바꿔 넣을 값, `[ ]` 가 없어도 되는 부분, `{ }` 가 되풀이입니다. 이 사양서와 `{ }` 의 뜻이 다릅니다.

## 오류

오류는 여러 줄로 나옵니다. **첫 줄은 어떤 명령이 실패했는지만 알려 주고, 진짜 원인은 그 아래** 에 있습니다.

```text
Error: #1900068: modify business object failed
System Error: #1500028: ...
```

| 번호 | 뜻 | 할 일 |
| --- | --- | --- |
| `#1900068` | 객체 명령이 실패했다는 것만 알리는 첫 줄 | 그 아래 줄의 메시지를 읽음 |
| `#1500028` | 이 사용자에게 그 작업의 권한이 없음 | [내 권한 보기](/schema/api/access#내-권한-보기) |
| `#1500249` | 속성을 고칠 권한이 없음 | 상태의 `modify` 권한과 소유자 확인 |
| `#1500039` | 라이선스가 없음 | [라이선스](/schema/api/server#라이선스) |
| `#1500023` | 앞의 오류로 트랜잭션이 이미 취소됨 | 앞에서 처음 난 오류를 찾고 `abort transaction` |
| `#1500573` | 객체를 지울 때, 연결 삭제의 override 트리거가 연결을 지우지 않고 끝남 | 그 트리거 프로그램을 고침 ([delete bus](/schema/api/bus#delete-bus) 의 주의) |
| `#1500175` | 정책의 filter 식을 읽지 못함 | [권한](/schema/api/admin-policy#권한) 의 filter |
| `#5000001` | JPO 안에서 난 Java 오류 | `java.lang.Exception:` 뒤가 메시지 |

자주 나오는 메시지입니다.

| 메시지 | 원인 |
| --- | --- |
| `No business object ...` | 타입, 이름, 리비전, id 가운데 하나가 틀렸거나 볼 권한이 없음. `expand` 의 대상에 `*` 를 씀 |
| `Unknown field name '...'` | select 항목 이름이 틀렸거나, `select` 뒤에 `limit` 같은 다른 절을 씀 |

- JPO, 트리거, 정책에서 자주 나는 오류는 [자주 묻는 질문](/guide/faq#서버-jpo-mql-트리거) 에 모아 두었습니다.
- 문장이 끝나지 않고 다음 줄을 기다리면 `;` 를 빠뜨렸거나 따옴표를 닫지 않은 것입니다.
