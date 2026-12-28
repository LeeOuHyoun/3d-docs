---
search: false
---

# 내 서버에서 확인하기 (05_spec_check)

"MQL 명령 사양" 의 페이지에는 "검증 필요" 배지가 붙은 설명이 있습니다. 소스와 도움말만 보고 적어서 실제 서버에서 확인하지 못한 설명입니다. 이 파일은 그 설명이 맞는지 MQL 문장으로 한 번에 확인하고, 결과를 짧은 한 줄로 보여 줍니다. 서버 버전에 따라 달라지는 것도 이 파일로 볼 수 있습니다.

전체 스크립트: [05_spec_check.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/SchemaSample/05_spec_check.mql). [이 페이지 맨 아래](#파일-전체) 에서 복사해 파일로 저장해도 됩니다.

## 실행하는 법

**개발 서버에서만** 실행합니다. 스키마를 만들었다가 지우기 때문입니다.

1. 파일을 서버가 읽을 수 있는 폴더에 둡니다.
2. 파일 앞쪽의 설정값을 봅니다. 이름이 다르면 고칩니다.
3. 시스템 관리자로 접속해 `run` 으로 실행합니다.

```text
set context user 'admin' password '********';
run 'C:/work/05_spec_check.mql';
```

| 설정값 | 처음 값 | 뜻 |
| --- | --- | --- |
| `FILES` | `1` | `0` 이면 파일을 넣는 시험 13개를 건너뛰고 201개만 실행함 |
| `DETAIL` | `0` | `1` 이면 `a` 가 아닌 번호마다 받은 결과를 300자까지 보여 줌 |
| `VAULT` | `eService Production` | 시험 객체를 만들 vault |
| `STORE` | `STORE` | 시험 정책이 쓸 store. `list store;` 로 이름을 봄 |

실행하기 전에 알아 둘 것입니다.

- 만드는 것은 이름이 모두 `XX_Spec` 이나 `XX_SPEC_` 으로 시작합니다. 역할 하나만 앞에 `ctx::` 가 붙은 `ctx::XX_SpecRole.XX_SpecOrg.XX_SpecPrj` 입니다. 끝나면 정해진 이름만 하나씩 지웁니다.
- 실행하는 동안 비밀번호 없는 시험 사용자 `XX_SpecUser`, `XX_SpecUser2`, `XX_SpecUser3` 이 잠깐 생깁니다. 끝나면 지웁니다.
- 시험마다 트랜잭션을 열고 되돌립니다. 다만 파일을 넣는 시험은 되돌려도 저장소에 몇 바이트짜리 파일이 남을 수 있습니다. 파일을 남기지 않으려면 `FILES` 를 `0` 으로 바꿉니다.
- 1~2분으로 예상합니다. 접속한 뒤 첫 조회가 느린 서버에서는 더 걸릴 수 있습니다.
- 같은 서버에서 두 사람이 동시에 실행하지 않습니다. 같은 이름을 만들고 지우므로 결과가 섞입니다.
- 도중에 창이 닫혔으면 다시 실행합니다. 시작할 때 이전 실행에서 남은 것을 먼저 지웁니다.

## 결과 읽는 법

마지막에 한 줄이 나옵니다.

```text
SPEC 214  ALL SAME
SPEC 214  same 210  diff 3b 19c 22x 40?
```

첫 줄은 모두 문서와 같다는 뜻입니다. 둘째 줄은 214개 가운데 210개가 문서와 같고, 네 개가 다르다는 뜻입니다. 다른 것은 번호와 기호로 나옵니다.

| 기호 | 뜻 |
| --- | --- |
| `a` | 문서와 같음. 결과 줄에는 나오지 않음 |
| `b`, `c`, `d` | 다른 결과. 아래 표에서 그 번호의 뜻을 봄 |
| `x` | 오류가 나서 확인하지 못함 |
| `?` | 표에 없는 결과 |

뒤에 다른 메시지가 붙을 때도 있습니다.

| 메시지 | 뜻 | 할 일 |
| --- | --- | --- |
| `setup S3 S5` | 준비 문장이 실패함. 그것을 쓰는 번호는 `x` 로 나옴 | `DETAIL` 을 `1` 로 바꿔 원인을 봄. `VAULT`, `STORE` 이름부터 확인 |
| `left XX_SpecPart` | 지우지 못하고 남은 이름 | 한 번 더 실행함. 그래도 남으면 직접 지움 |
| `broken at 50: ...` | 50번에서 파일이 멈춤. 그 뒤는 확인하지 못함 | 만든 것은 이미 지웠으므로 다시 실행해도 됨 |
| `SPEC STOP: system administrator needed` | 시스템 관리자가 아님. 아무것도 하지 않음 | 시스템 관리자로 다시 접속 |
| `SPEC STOP: a transaction is already open` | 열린 트랜잭션이 있음. 아무것도 하지 않음 | `commit transaction;` 이나 `abort transaction;` 뒤에 다시 실행함 |

## 번호 표

`a` 가 문서에 적힌 내용입니다. 오류가 나야 맞는 번호도 있습니다.

### 문장 쓰는 법

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 1 | 이름 자리의 `?` 는 아무 글자 하나 | 네 개를 찾음 | b: 찾지 못함 | [이름 패턴](/schema/api/syntax#이름-패턴) |
| 2 | 이름은 대소문자를 가림 | 찾지 못함 | b: 찾음 (서버가 대소문자를 가리지 않음) | [문장의 형태](/schema/api/syntax#문장의-형태) |
| 3 | 키워드는 대소문자를 가리지 않음 | 됨 | b: 오류 | [문장의 형태](/schema/api/syntax#문장의-형태) |

### 3D MQL 도구가 쓰는 문장

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 4 | `list store select fcsurl` 은 store 이름 행과 `fcsurl = 주소` 행 | 그 모양 | b: 다른 모양 | [접속과 상태 표시](/schema/api/tools#접속과-상태-표시) |
| 5 | `limit 0` 은 개수를 제한하지 않음 | 네 개 모두 | b: 하나도 안 나옴 | [자동 완성 후보](/schema/api/tools#자동-완성-후보) |
| 6 | 읽지 못하는 항목이 하나라도 있으면 문장 전체가 오류 | 오류 | b: 나머지 값은 나옴 | [객체 하나 보기](/schema/api/tools#객체-하나-보기) |
| 7 | `from.to.type` 은 `from[관계].to.type` 으로 풀려 나옴 | 그 모양 | b: 항목 이름이 다름 | [연결 개수 세기](/schema/api/tools#연결-개수-세기) |
| 8 | dump 없는 expand 에서 `from[관계]` 는 TRUE / FALSE | 그 모양 | b: 다른 모양 | [bom 트리](/schema/api/tools#bom-트리) |
| 9 | `dump` 뒤의 `limit` 이 적용됨 | 한 행 | b: 여러 행 | [연결 펼치기](/schema/api/tools#연결-펼치기) |
| 10 | 딸린 속성을 `list type` 의 where 에서 찾을 때 쓰는 이름 | 전체 이름만 됨 | b: 짧은 이름만 됨<br>c: 둘 다 됨 | [속성을 쓰는 곳](/schema/api/tools#속성을-쓰는-곳) |
| 11 | `attribute.owner` 는 owner 가 없으면 빈 값 | 빈 값이 있음 | b: 다른 모양 | [타입의 상세](/schema/api/tools#타입의-상세) |
| 12 | `state.actual`, `state.signature.satisfied` 의 항목 이름 | 그 모양 | b: 다른 모양 | [상태와 서명](/schema/api/tools#상태와-서명) |
| 13 | `revisions.항목` 은 항목마다 모든 리비전 값이 먼저 | 항목마다 | b: 리비전마다 | [객체 하나 보기](/schema/api/tools#객체-하나-보기) |
| 14 | `add bus … current` 는 서명 없이 그 상태에서 시작 | 그 상태로 만들어짐 | b: 다른 상태로 만들어짐<br>c: 오류 | [tools](/schema/api/tools) |

### 객체와 연결 읽기 (print)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 15 | 없는 이름의 `exists` 는 FALSE | FALSE | b: 오류 | [없는 객체](/schema/api/print#없는-객체) |
| 16 | 없는 id 의 `exists` | FALSE | b: 오류 | [없는 객체](/schema/api/print#없는-객체) |
| 17 | `access` 행은 지금 접속한 사용자의 권한 | 그 사용자의 권한만 | b: 다른 값 | [print bus](/schema/api/print#print-bus) |

### 찾기 (temp query)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 18 | `orderby` 로 전체를 정렬한 뒤 `limit` 으로 자름 | D, C | b: 다른 두 개 | [temp query bus](/schema/api/query#temp-query-bus) |
| 19 | 숫자 속성의 `orderby` 는 숫자로, 작은 것부터 | 2, 9, 10 | b: 10, 2, 9 (문자열 순서)<br>c: 10, 9, 2 (큰 것부터) | [temp query bus](/schema/api/query#temp-query-bus) |
| 20 | 읽을 권한이 없는 객체는 나오지 않음 | 권한 있는 것만 | b: 권한 없는 것도 나옴<br>c: 권한 있는 것도 안 나옴 | [temp query bus](/schema/api/query#temp-query-bus) |

### 연결 따라 전개하기 (expand)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 21 | `recurse` 를 안 쓰면 한 단계 | B 만 | b: 더 아래 단계까지 나옴 | [단계](/schema/api/expand#단계) |
| 22 | `recurse to all` 은 끝까지 | B 와 C | b: 그 밖 | [단계](/schema/api/expand#단계) |
| 23 | `recurse to 0` 도 끝까지 | B 와 C | b: B 만 | [단계](/schema/api/expand#단계) |
| 24 | `recurse to end` 는 맨 끝 객체만 | C 만 | b: B 도 나옴 | [단계](/schema/api/expand#단계) |
| 25 | 조건에 안 맞는 객체의 아래쪽은 따라가지 않음 | C 가 안 나옴 | b: C 가 나옴 | [거르기](/schema/api/expand#거르기) |
| 26 | `preventduplicates` 는 같은 객체를 한 번만 | 한 번 | b: 두 번 나옴 | [문법](/schema/api/expand#문법) |
| 27 | `terse` 는 네 번째 열이 객체 id | 그 모양 | b: 다른 모양 | [결과](/schema/api/expand#결과) |
| 28 | 한 객체의 자식이 바로 다음 행에 (깊이 우선) | B 바로 다음이 C | b: 단계마다 나옴 | [결과](/schema/api/expand#결과) |

### 개수, 최댓값 (eval expr)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 29 | `count 조건식` 은 맞는 것만 셈 | 1 | b: 4 (조건을 안 봄)<br>c: 오류 | [count true](/schema/api/eval#count-true) |
| 30 | 끝까지 전개한 개수는 같은 객체를 두 번 셈 | 3 | b: 2 | [자주 쓰는 문장](/schema/api/eval#자주-쓰는-문장) |
| 31 | 합계 `sum` | 5.0 | b: 다른 숫자<br>c: 오류 | [maximum](/schema/api/eval#maximum) |
| 32 | 평균 `average` | 2.5 | b: 다른 숫자<br>c: 오류 | [maximum](/schema/api/eval#maximum) |
| 33 | 최솟값 `minimum` | 2.0 | b: 다른 숫자<br>c: 오류 | [maximum](/schema/api/eval#maximum) |
| 34 | 최댓값 `maximum` | 3.0 | b: 다른 숫자<br>c: 오류 | [maximum](/schema/api/eval#maximum) |
| 35 | 권한이 없는 객체는 세지 않음 | 권한 있는 것만 | b: 모두 셈 | [주의](/schema/api/eval#주의) |
| 36 | `temp webreport` 로 상태마다 세기 | 상태와 개수가 나옴 | b: 되지만 모양이 다름<br>c: 오류 | [자주 쓰는 문장](/schema/api/eval#자주-쓰는-문장) |

### select 표현식

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 37 | select 이름은 대소문자를 가리지 않음 | 됨 | b: 오류 | [문법](/schema/api/select#문법) |
| 38 | `type.kindof` 는 맨 위 타입 이름 | 맨 위 타입 하나 | b: 여러 타입 | [타입과 정책](/schema/api/select#타입과-정책) |
| 39 | `revisions` 는 오래된 것부터, 앞뒤 리비전이 없으면 빈 값 | 그 모양 | b: 최신부터 | [리비전](/schema/api/select#리비전) |
| 40 | `isbestsofar` 가 고르는 것 (옛 리비전은 Release, 새것은 In Work) | 상태가 앞선 옛 리비전 | b: 마지막 리비전<br>c: 둘 다 같은 값 | [리비전](/schema/api/select#리비전) |
| 41 | `current.access[a,b]` 는 모두 있어야 TRUE | 모두 있어야 | b: 하나만 있어도 | [상태와 권한](/schema/api/select#상태와-권한) |
| 42 | 없는 속성 이름은 오류 없이 빈 값 | 빈 값 | b: 오류<br>c: 열이 없어짐 | [속성](/schema/api/select#속성) |
| 43 | `attribute[A].size` 의 뜻 (값은 `RED` 하나) | 값의 개수 (1) | b: 글자 수 (3)<br>c: 오류 | [속성](/schema/api/select#속성) |
| 44 | `unitvalue[단위]` 는 그 단위로 바꾼 값 | 500 | b: 0.5 (안 바꿈)<br>c: 오류 | [속성](/schema/api/select#속성) |
| 45 | `relationship[관계]` 는 방향을 가리지 않음 | 양쪽 연결 | b: 한쪽만<br>c: 오류나 빈 값 | [연결을 따라가기](/schema/api/select#연결을-따라가기) |
| 46 | `from[*]` 은 모든 관계를 따라감 | 따라감 | b: 빈 값<br>c: 오류 | [연결을 따라가기](/schema/api/select#연결을-따라가기) |
| 47 | `from[관계].businessobject` 는 `from[관계].to` 와 같음 | 반대편 객체 | b: 다른 객체<br>c: 오류나 빈 값 | [연결을 따라가기](/schema/api/select#연결을-따라가기) |
| 48 | format 의 `version`, `suffix`, `mime` | 셋 다 읽힘 | b: 오류 | [vault store format](/schema/api/select#vault-store-format) |

### where 식

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 49 | string 속성은 문자열 순서로 비교 (`9` > `10`) | 문자열 순서 | b: 숫자로 비교 | [비교](/schema/api/where#비교) |
| 50 | real 속성은 숫자로 비교 | 숫자로 | b: 문자열 순서 | [비교](/schema/api/where#비교) |
| 51 | 단위 있는 속성은 기준 단위의 값으로 비교 | 기준 단위 (0.5) | b: 넣은 값 (500) | [비교](/schema/api/where#비교) |
| 52 | 단어로 된 연산자 `eq`, `ge`, `AND` | 됨 | b: 다르게 읽힘<br>c: 오류 | [비교](/schema/api/where#비교) |
| 53 | `==` 는 `*` 를 문자 그대로 비교 | `==` 는 안 맞고 `~~` 는 맞음 | b: `==` 도 패턴으로 봄 | [문자열 패턴](/schema/api/where#문자열-패턴) |
| 54 | `~~`, `smatch` 는 대소문자를 안 가리고 `~=`, `match` 는 가림 | 그대로 | b: 반대<br>c: 모두 안 가림 | [문자열 패턴](/schema/api/where#문자열-패턴) |
| 55 | `?` 는 꼭 한 글자 | 한 글자 | b: 문자 그대로<br>c: 여러 글자도 맞음 | [문자열 패턴](/schema/api/where#문자열-패턴) |
| 56 | `matchlist` 는 대소문자를 가리고 `smatchlist` 는 안 가림. `*` 도 됨 | 그대로 | b: `*` 는 안 됨<br>c: 둘 다 안 가림 | [matchlist 여럿 중 하나](/schema/api/where#matchlist-여럿-중-하나) |
| 57 | 구분자 뒤 공백은 값의 일부 | 맞지 않음 | b: 맞음 | [matchlist 여럿 중 하나](/schema/api/where#matchlist-여럿-중-하나) |
| 58 | 값을 왼쪽에 쓰면 속성에 이어 둔 여러 값에서 찾음 | 됨 | b: 못 찾음<br>c: 오류 | [matchlist 여럿 중 하나](/schema/api/where#matchlist-여럿-중-하나) |
| 59 | 긴 문자열에서 `~~` 와 `smatchlong` 의 차이 | `~~` 는 찾지 못함 | b: 둘 다 찾음<br>c: 오류 | [긴 문자열 matchlong](/schema/api/where#긴-문자열-matchlong) |
| 60 | 따옴표만으로는 select 이름으로 읽힐 수 있고 `const` 는 문자열로만 읽음 | `const` 만 막음 | b: 따옴표로도 막힘 | [const](/schema/api/where#const) |
| 61 | 값이 여럿일 때 `!=` 는 하나라도 다르면 참 | 하나라도 다르면 참 | b: 모두 달라야 참 | [값이 여러 개인 select](/schema/api/where#값이-여러-개인-select) |
| 62 | 날짜는 월/일/연도 형식으로 읽힘 | 읽힘 | b: 다르게 읽힘<br>c: 오류 | [날짜](/schema/api/where#날짜) |

### 결과 모양 (dump, tcl, json)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 63 | 값이 없는 항목도 빈 값으로 열이 남음 | 빈 값 | b: 열이 없어짐 | [dump](/schema/api/output#dump) |
| 64 | `temp query … json` 의 이름 | `selectdata` 와 `type` | b: `selectdata` 만 | [json](/schema/api/output#json) |
| 65 | `expand … json` 의 이름 | `busselect` 와 `relselect` | b: `busselect` 만 | [json](/schema/api/output#json) |
| 66 | `print set … json` 의 이름 | `memberList` | b: 다른 이름 | [json](/schema/api/output#json) |
| 67 | `dump` 없이 `tcl` 만 써도 같은 모양 | 같음 | b: 다름 | [tcl](/schema/api/output#tcl) |
| 68 | 있던 파일은 덮어씀 | 덮어씀 | b: 뒤에 덧붙임 | [output](/schema/api/output#output) |

### 집합과 정렬 (set)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 69 | 집합에 같은 객체는 한 번만 | 네 행 | b: 여덟 행 | [결과를 집합으로](/schema/api/set#결과를-집합으로) |
| 70 | `into` 는 있던 내용을 새 결과로 바꿈 | 한 행 | b: 여러 행 | [결과를 집합으로](/schema/api/set#결과를-집합으로) |
| 71 | `sort set` 의 `-` 는 큰 것부터 | D 부터 | b: A 부터 | [정렬](/schema/api/set#정렬) |
| 72 | `sort set` 은 숫자 속성을 숫자로 비교 | 2, 9, 10 | b: 10, 2, 9 (문자열 순서)<br>c: 10, 9, 2 (큰 것부터) | [정렬](/schema/api/set#정렬) |

### 객체 (bus)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 73 | vault 를 빼면 지금 context 의 vault | 같음 | b: 다름<br>c: 오류 | [add bus](/schema/api/bus#add-bus) |
| 74 | 새 타입에 없는 속성의 값은 없어짐 | 없어짐 (기본값) | b: 남아 있음 | [이름 타입 정책 바꾸기](/schema/api/bus#이름-타입-정책-바꾸기) |
| 75 | 새 정책에 같은 이름의 상태가 없을 때 | 첫 상태가 됨 | b: 다른 상태가 됨<br>c: 오류 | [이름 타입 정책 바꾸기](/schema/api/bus#이름-타입-정책-바꾸기) |
| 76 | 인터페이스를 떼면 그 속성 값도 없어짐 | 없어짐 (기본값) | b: 남아 있음 | [인터페이스](/schema/api/bus#인터페이스) |
| 77 | `modify bus … current` 는 서명을 거치지 않음 | 상태가 바로 바뀜 | b: 안 바뀜<br>c: 오류 | [이관용 항목](/schema/api/bus#이관용-항목) |
| 78 | `history` 를 빼면 이력을 복사하지 않음 | 복사 안 함 | b: 복사함 | [copy bus](/schema/api/bus#copy-bus) |
| 79 | `history` 를 붙이면 이력도 복사 | 복사함 | b: 복사 안 함 | [copy bus](/schema/api/bus#copy-bus) |
| 80 | `copy bus` 는 파일도 복사 | 복사함 | b: 복사 안 함 | [copy bus](/schema/api/bus#copy-bus) |
| 81 | `to` 없이 revise 하면 정책의 다음 이름 | 2 | b: 다른 이름 | [revise bus](/schema/api/bus#revise-bus) |
| 82 | 마지막이 아닌 리비전에서 revise | 오류 | b: 뒤에 이어짐<br>c: 다른 순서로 생김 | [revise bus](/schema/api/bus#revise-bus) |
| 83 | 82번과 같은 일을 `linear` 를 붙여서 함 | 오류 | b: 됨 | [revise bus](/schema/api/bus#revise-bus) |
| 84 | `updatestate` 는 객체의 상태 정보를 정책에 맞춤 (정책에 상태를 더한 뒤) | 하고 나서 새 상태가 보임 | b: 하기 전에도 보임<br>c: 오류 | [이름만 알아 둘 명령](/schema/api/bus#이름만-알아-둘-명령) |

### 연결 (connection)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 85 | `preserve` 로 연결하면 수정 일시가 바뀌지 않는 객체 | 양쪽 다 | b: from 쪽만<br>c: from 쪽이 바뀜 | [preserve](/schema/api/connection#preserve) |
| 86 | `preserve` 여도 이력은 남음 | 남음 | b: 남지 않음 | [preserve](/schema/api/connection#preserve) |
| 87 | 두 번 연결하면 연결이 두 개. `disconnect bus` 가 해제하는 수 | 하나만 해제 | b: 모두 해제<br>c: 두 번째 연결이 안 생김 | [disconnect bus](/schema/api/connection#disconnect-bus) |
| 88 | `owner` 는 관계 이름 바로 뒤 | 됨 | b: 오류<br>c: 다른 소유자 | [add connection](/schema/api/connection#add-connection) |
| 89 | 새 관계에 없는 속성의 값은 없어짐 | 없어짐 | b: 남아 있음 | [modify connection](/schema/api/connection#modify-connection) |
| 90 | 연결의 예약은 `unreserve` 로 해제함 | 해제됨 | b: 해제 안 됨<br>c: 오류 | [modify connection](/schema/api/connection#modify-connection) |
| 91 | 연결을 지우면 그 연결을 끝으로 하는 연결도 지워짐 | 함께 지워짐 | b: 남음<br>c: 오류 | [disconnect bus](/schema/api/connection#disconnect-bus) |

### 상태와 서명 (promote, approve)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 92 | `modify bus … current` 에 `promote` 권한이 필요한가 (수정 권한만 있는 사용자) | 막힘 | b: 됨 | [promote bus](/schema/api/lifecycle#promote-bus) |
| 93 | 강등한 뒤에도 전에 한 서명이 남음 | 남음 | b: 지워짐 | [demote bus](/schema/api/lifecycle#demote-bus) |
| 94 | `unsign … all` 이 지우는 범위 (93번이 a 일 때만 뜻이 있음) | 지금 상태의 서명만 | b: 모든 상태의 서명<br>c: 오류 | [unsign bus](/schema/api/lifecycle#unsign-bus) |
| 95 | 승인한 뒤 서명 select 의 값 | 그대로 | b: 다름 | [approve bus](/schema/api/lifecycle#approve-bus) |
| 96 | 거부해도 상태가 강등되지 않음 | 그대로, signed 도 TRUE | b: 그대로, signed 는 FALSE<br>c: 강등됨 | [reject bus](/schema/api/lifecycle#reject-bus) |
| 97 | `override` 에 상태를 안 적으면 지금 상태에 적용 | 서명 없이 승급됨 | b: 승급 안 됨<br>c: 오류 | [override bus](/schema/api/lifecycle#override-bus) |
| 98 | `disable` 에 상태를 안 적으면 모든 상태에 적용 | 승급하지 못함 | b: 승급됨<br>c: 오류 없이 그대로 | [enable bus](/schema/api/lifecycle#enable-bus) |
| 99 | 한 문장에 두 상태의 예정일. `scheduled` 로 읽음 | 둘 다 읽힘 | b: 비었거나 하나만<br>c: 오류 | [일정](/schema/api/lifecycle#일정) |
| 100 | 강등했다가 다시 승급했을 때 `actual`, `start` | `actual` 만 새로 바뀜 | b: `start` 만 새로 바뀜<br>c: 둘 다 처음 값 그대로<br>d: 둘 다 새로 바뀜 | [일정](/schema/api/lifecycle#일정) |
| 101 | `duration` 의 단위 (2020년부터 머문 것으로 해 둠) | 일 | b: 초<br>c: 시간이나 분<br>d: 0 이나 빈 값 | [일정](/schema/api/lifecycle#일정) |

### 소유자, 잠금, 공유 (access)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 102 | `organization`, `project` 를 바꾸려면 `changesov` 권한이 필요 | 막힘 | b: 됨 | [소유자](/schema/api/access#소유자) |
| 103 | 공유 항목을 바꾸려면 `changesov` 권한이 필요 | 막힘 | b: 됨 | [공유](/schema/api/access#공유) |
| 104 | `unlock` 의 `comment` 는 이력에 남음 | 남음 | b: 남지 않음 | [잠금](/schema/api/access#잠금) |
| 105 | 안 잠긴 객체의 `locker` 는 빈 값 | 빈 값 | b: 다른 값 | [잠금](/schema/api/access#잠금) |
| 106 | `enforce` 정책에서 잠그지 않고 checkin | 막힘 | b: 됨 | [잠금](/schema/api/access#잠금) |
| 107 | `enforce` 정책에서 잠근 사람이 checkin | 됨 | b: 막힘 | [잠금](/schema/api/access#잠금) |
| 108 | 예약의 네 select 와 `unreserve` | 그대로 | b: 다름 | [예약](/schema/api/access#예약) |
| 109 | 예약 조건이 없는 정책이면 예약은 다른 사람을 막지 않음 | 고쳐짐 | b: 막힘 | [예약](/schema/api/access#예약) |
| 110 | `enforcereserveaccess` 를 켜면 예약한 사람만 고침 | 막힘 | b: 고쳐짐 | [예약](/schema/api/access#예약) |
| 111 | 위임의 select 값과 순서, 골라서 회수하기 | 그대로 | b: 다름 | [위임](/schema/api/access#위임) |
| 112 | 조건 없는 `revoke` | 모두 회수함 | b: 내가 준 것만 회수함<br>c: 오류<br>d: 회수 안 함 | [위임](/schema/api/access#위임) |
| 113 | ownership 값의 형식, 한 문장에서 빼고 더하기 | 그대로 | b: 다름 | [공유](/schema/api/access#공유) |
| 114 | 물려받을 때 `as` 에 적은 권한만 넘어옴 | 적은 것만 | b: 더 넘어옴<br>c: 아무것도 안 넘어옴 | [공유](/schema/api/access#공유) |
| 115 | `add access` 로 더한 것은 `ownership` select 에 안 나옴 | `access` 에만 나옴 | b: 나옴<br>c: `access` 에도 안 나옴 | [공유](/schema/api/access#공유) |
| 116 | 공유로는 정책이 준 권한을 줄이지 못함 | 그대로 있음 | b: 줄어듦 | [공유](/schema/api/access#공유) |
| 117 | 권한이 전부면 `current.access` 는 `all` | `all` | b: 이름을 모두 늘어놓음 | [내 권한 보기](/schema/api/access#내-권한-보기) |

### 파일 (checkin, checkout)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 118 | `format` 을 빼면 정책의 기본 포맷 | 기본 포맷 | b: 다른 포맷<br>c: 오류 | [checkin bus](/schema/api/file#checkin-bus) |
| 119 | `append` 를 쓰면 추가하고, 빼면 있던 파일을 바꿈 | 그대로 | b: 다름 | [checkin bus](/schema/api/file#checkin-bus) |
| 120 | 같은 이름을 다시 `append` 하면 덮어씀 | 덮어씀 | b: 둘이 되거나 그대로<br>c: 오류 | [checkin bus](/schema/api/file#checkin-bus) |
| 121 | 정책에 없는 포맷은 오류 | 오류 | b: 들어감 | [checkin bus](/schema/api/file#checkin-bus) |
| 122 | 없는 폴더로 꺼내면 오류 | 오류 | b: 됨 | [checkout bus](/schema/api/file#checkout-bus) |
| 123 | 같은 이름의 파일은 묻지 않고 덮어씀 | 덮어씀 | b: 그대로 둠<br>c: 오류 | [checkout bus](/schema/api/file#checkout-bus) |
| 124 | `propagaterename` 은 파일을 함께 쓰는 객체에서도 이름을 바꿈 | 둘 다 바뀜 | b: 반대 | [파일 이름 바꾸기](/schema/api/file#파일-이름-바꾸기) |
| 125 | `!propagaterename` 은 이 객체에서만 바꿈 | 이 객체만 | b: 반대 | [파일 이름 바꾸기](/schema/api/file#파일-이름-바꾸기) |
| 126 | 대상 포맷을 빼면 원본과 같은 포맷 | 같은 포맷, 원본에서는 없어짐 | b: 원본에도 남거나 다른 포맷<br>c: 옮겨지지 않음 | [파일 옮기기](/schema/api/file#파일-옮기기) |
| 127 | `duplicatefile` 은 함께 쓰는 파일을 객체마다 따로 분리함 | 다른 파일이 됨 | b: 그대로 같은 파일<br>c: 알 수 없음 | [이름만 알아 둘 명령](/schema/api/file#이름만-알아-둘-명령) |

### 이력 (history)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 128 | `promote` 이력의 `state:` | 떠난 상태 | b: 들어간 상태 | [이력 읽기](/schema/api/history#이력-읽기) |
| 129 | `history[번호]` 의 첫 이력 번호 | 0번부터 | b: 1번부터<br>c: 오류 | [항목으로 고르기](/schema/api/history#항목으로-고르기) |
| 130 | 음수 번호는 뒤에서부터. 값에 `user:`, `time:` 접두어 | 그대로 | b: 다름<br>c: 오류 | [항목으로 고르기](/schema/api/history#항목으로-고르기) |
| 131 | `add history` 로 남긴 것은 `history.custom` | 나옴 | b: 안 나옴 | [이벤트로 고르기](/schema/api/history#이벤트로-고르기) |
| 132 | <code>between[시각&#124;시각]</code>, 끝을 비우면 그 뒤 모두 | 그대로 | b: 다름<br>c: 오류 | [항목으로 고르기](/schema/api/history#항목으로-고르기) |
| 133 | `keep` 은 조건에 맞는 것을 남김 | 맞는 것이 남음 | b: 반대로 지움<br>c: 모두 지워짐 | [이력 삭제](/schema/api/history#이력-삭제) |
| 134 | `output` 은 지우는 이력을 파일로 남김 | 파일에 남음 | b: 파일이 없거나 비었음<br>c: 오류 | [이력 삭제](/schema/api/history#이력-삭제) |
| 135 | 일반 사용자는 이력을 지우지 못함 | 막힘 | b: 지워짐 | [이력 삭제](/schema/api/history#이력-삭제) |
| 136 | 이력을 꺼도 `modified` 는 바뀜 | 바뀜 | b: 안 바뀜 | [이력 끄기](/schema/api/history#이력-끄기) |
| 137 | 연결의 이력을 `print connection` 으로 읽음 | 나옴 | b: 안 나옴<br>c: 오류 | [자주 찾는 것](/schema/api/history#자주-찾는-것) |

### 접속 계정 (context)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 138 | `select role` 은 `ctx::역할.조직.협업 공간` 전체 | 전체 이름 | b: 일부만<br>c: 빈 값 | [print context](/schema/api/context#print-context) |
| 139 | `set context` 의 `vault` 절 | 바뀜 | b: 안 바뀜<br>c: 오류 | [set context](/schema/api/context#set-context) |
| 140 | 할당되지 않은 보안 컨텍스트로는 접속할 수 없음 | 막힘 | b: 됨 | [set context](/schema/api/context#set-context) |
| 141 | 새 객체의 조직, 협업 공간은 접속한 역할에서 옴 | 역할의 것 | b: 빈 값<br>c: 다른 값 | [set context](/schema/api/context#set-context) |
| 142 | 접속에 실패하면 이전 사용자로 남음 | 그대로 | b: 다른 사용자<br>c: 사용자 없음 | [set context](/schema/api/context#set-context) |
| 143 | 관리자는 비밀번호 없이 `push` 할 수 있고 `pop` 으로 돌아옴 | 됨 | b: 오류 | [push context](/schema/api/context#push-context) |
| 144 | 남의 집합은 관리자만 (일반 사용자로 봄) | 막힘 | b: 볼 수 있음 | [다른 사람의 저장한 집합 다루기](/schema/api/context#다른-사람의-저장한-집합-다루기) |
| 145 | `assignment[ctx::*]` 뒤에 `.project`, `.org` | 됨 | b: 다른 값<br>c: 오류나 빈 값 | [내 역할 보기](/schema/api/context#내-역할-보기) |

### 세션, 트랜잭션, 환경

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 146 | `print transaction` (열려 있을 때) | `transaction active … update` | b: `update` 가 없음<br>c: 다른 형태 | [트랜잭션](/schema/api/session#트랜잭션) |
| 147 | `print transaction` (닫혀 있을 때) | `inactive` | b: 다른 문자열 | [트랜잭션](/schema/api/session#트랜잭션) |
| 148 | `print transaction` (오류가 난 뒤) | `aborting` | b: `active` 그대로<br>c: 오류 | [트랜잭션](/schema/api/session#트랜잭션) |
| 149 | 이미 열려 있으면 `start transaction` 은 실패 | 실패 | b: 됨 | [트랜잭션](/schema/api/session#트랜잭션) |
| 150 | savepoint 까지만 되돌아감 | 그 지점까지만 | b: 처음까지 | [트랜잭션](/schema/api/session#트랜잭션) |
| 151 | `history off` 는 시스템 관리자만 | 막힘 | b: 됨 | [트리거 이력 끄기](/schema/api/session#트리거-이력-끄기) |

### 파일과 프로그램 실행 (run, exec)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 152 | 한글이 든 UTF-8 파일을 `run` 으로 실행 | 그대로 들어감 | b: 깨짐 | [run](/schema/api/program#run) |

### 사람, 역할, 그룹 (person)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 153 | 없는 역할의 `assignment[이름]` 은 빈 값이나 FALSE | 그대로 | b: 열이 없어짐<br>c: 오류 | [print person](/schema/api/person#print-person) |
| 154 | `type inactive` 는 할당을 그대로 둠 | 그대로 있음 | b: 할당이 없어짐<br>c: 막히지 않음 | [modify person](/schema/api/person#modify-person) |
| 155 | 트랜잭션 안에서 준 역할은 권한에 바로 안 쓰임 | 정의에는 보이고 권한은 없음 | b: 바로 쓰임<br>c: 정의에도 안 보임 | [modify person](/schema/api/person#modify-person) |
| 156 | `access` 는 그 사람에게 허용할 권한의 최대 범위 | 정책이 다 줘도 막힘 | b: 상관없음 | [add person delete person](/schema/api/person#add-person-delete-person) |
| 157 | 부모 역할의 권한을 자식 역할의 사람도 받음 | 받음 | b: 받지 못함 | [role](/schema/api/person#role) |
| 158 | `modify role … parent` 는 부모 목록을 통째로 바꿈 | 새 부모만 | b: 옛 부모도 남음 | [role](/schema/api/person#role) |
| 159 | 이름 없는 `remove parent` 로 부모를 뺌 | 빠짐 | b: 남음<br>c: 오류 | [role](/schema/api/person#role) |
| 160 | `print role 부모 select person` 이 보여 주는 사람 | 바로 할당한 사람만 | b: 자식 역할의 사람까지 | [role](/schema/api/person#role) |
| 161 | `add association 이름 definition '식'` | 만들어짐 | b: `definition` 행이 없음<br>c: 오류 | [association](/schema/api/person#association) |

### 서버 정보와 관리

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 162 | `print system casesensitive` 의 결과 | `CaseSensitive=On` 형식 | b: 다른 형태 | [print system](/schema/api/server#print-system) |

### 공통 (list, print, add, modify)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 163 | 맞는 것이 없으면 `list` 는 빈 결과 | 빈 결과 | b: 오류 | [list](/schema/api/admin#list) |
| 164 | `select` 를 비우면 항목 이름이 나옴 | 이름 목록 | b: 다른 것이 나옴<br>c: 오류나 빈 값 | [모든 종류에 있는 select](/schema/api/admin#모든-종류에-있는-select) |
| 165 | 없는 이름을 `print` 하면 오류 | 오류 | b: 빈 결과 | [있는지 확인하기](/schema/api/admin#있는지-확인하기) |
| 166 | 같은 이름으로 다시 `add` 하면 오류 | 오류 | b: 됨 | [add modify copy delete](/schema/api/admin#add-modify-copy-delete) |
| 167 | 이미 있는 이름으로 `copy` 하면 오류 | 오류 | b: 됨 | [add modify copy delete](/schema/api/admin#add-modify-copy-delete) |
| 168 | 이름을 바꾸면 property 의 `to` 가 따라감 | 새 이름 | b: 옛 이름 | [property](/schema/api/admin#property) |
| 169 | 지우고 다시 만들면 property 가 없음 | 없음 | b: 남아 있음 | [property](/schema/api/admin#property) |
| 170 | `overwrite` 없이 있는 것을 `import` 하면 안 바뀜 | 그대로 | b: 바뀜<br>c: 오류 | [export import](/schema/api/admin#export-import) |

### 스키마 (attribute, type, relationship)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 171 | 속성의 자료형은 못 바꿈 | 안 바뀜 | b: 바뀜 | [attribute](/schema/api/admin-schema#attribute) |
| 172 | `rangevalue` 는 구간 값을 담음 (`1::5`) | 담김 | b: 다른 형태로 담김<br>c: 오류 | [attribute](/schema/api/admin-schema#attribute) |
| 173 | `date` 와 `timestamp` 에 같은 값을 넣으면 같은 문자열로 나옴 | 같음 | b: 다름<br>c: 오류 | [attribute](/schema/api/admin-schema#attribute) |
| 174 | `between … exclusive` 는 끝값을 뺌 | 1 이 막힘 | b: 1 이 들어감<br>c: `exclusive` 가 안 보임 | [attribute](/schema/api/admin-schema#attribute) |
| 175 | `range match` 는 대소문자를 가림 | `abc` 가 막힘 | b: 들어감 | [attribute](/schema/api/admin-schema#attribute) |
| 176 | `range smatch` 는 안 가림 | `abc` 가 들어감 | b: 막힘 | [attribute](/schema/api/admin-schema#attribute) |
| 177 | `range program 프로그램` | 만들어짐 | b: 다르게 보임<br>c: 오류 | [attribute](/schema/api/admin-schema#attribute) |
| 178 | `range` 밖의 값을 기본값으로 | 막힘 | b: 됨 | [attribute](/schema/api/admin-schema#attribute) |
| 179 | 기본값으로 쓰던 선택지를 빼기 | 막힘 | b: 됨 | [attribute](/schema/api/admin-schema#attribute) |
| 180 | `default` 를 바꿔도 있던 객체의 값은 그대로 | 그대로 | b: 바뀜 | [attribute](/schema/api/admin-schema#attribute) |
| 181 | 배수는 기준 단위로 바꿀 때 곱함 | 0.5 | b: 500000 (나눔)<br>c: 500 (안 바꿈) | [dimension](/schema/api/admin-schema#dimension) |
| 182 | `add dimension` 에 단위를 함께 적기 | 됨 | b: 단위가 빠짐<br>c: 오류 | [dimension](/schema/api/admin-schema#dimension) |
| 183 | `remove attribute` 를 하면 있던 값도 사라짐 | 사라짐 (기본값) | b: 남아 있음 | [type](/schema/api/admin-schema#type) |
| 184 | 객체가 있는 타입은 못 지움 | 막힘 | b: 지워짐 | [type](/schema/api/admin-schema#type) |
| 185 | `propagatemodify` 는 연결의 속성을 고칠 때 그 끝의 `modified` 를 바꿈 | 켠 쪽만 | b: 끈 쪽만<br>c: 둘 다 안 바뀜<br>d: 둘 다 바뀜 | [relationship](/schema/api/admin-schema#relationship) |
| 186 | `propagateconnection` 은 이을 때 그 끝의 `modified` 를 바꿈 | 켠 쪽만 | b: 끈 쪽만<br>c: 둘 다 안 바뀜<br>d: 둘 다 바뀜 | [relationship](/schema/api/admin-schema#relationship) |
| 187 | 중복이 있어도 `preventduplicates` 를 켤 수 있고 있던 것은 남음 | 남음 | b: 하나로 줄어듦<br>c: 켤 수 없음 | [relationship](/schema/api/admin-schema#relationship) |
| 188 | to 쪽이 `cardinality one` 일 때 A→B, A→D | 막힘 | b: 됨 | [relationship](/schema/api/admin-schema#relationship) |
| 189 | to 쪽이 `cardinality one` 일 때 A→B, D→B | 됨 | b: 막힘 | [relationship](/schema/api/admin-schema#relationship) |
| 190 | `add uniquekey … attribute … global` (켜지는 않음) | 만들어짐 | b: 속성이 안 보임<br>c: 오류 | [uniquekey](/schema/api/admin-schema#uniquekey) |
| 191 | `add index … attribute …` (켜지는 않음) | 만들어짐 | b: 속성이 안 보임<br>c: 오류 | [index](/schema/api/admin-schema#index) |
| 192 | `topackage` 로 만들면서 패키지에 넣기 | 들어감 | b: 안 들어감<br>c: 오류 | [package](/schema/api/admin-schema#package) |

### 정책 (policy, rule, trigger)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 193 | 상태를 끼워 넣어도 있던 객체의 지금 상태는 그대로 | 그대로 | b: 바뀜 | [policy](/schema/api/admin-policy#policy) |
| 194 | `block` 으로 숨긴 상태로는 승급하지 못함 | 막힘 | b: 안 막힘<br>c: 문장이 안 됨 | [state](/schema/api/admin-policy#state) |
| 195 | `route` 는 소유자를 바꿈 | 바뀜 | b: 안 바뀜 | [state](/schema/api/admin-policy#state) |
| 196 | `single organization`, `single project` 는 지금 쓰는 역할의 조직, 협업 공간과 같을 때 | 그대로 | b: 다름<br>c: 오류 | [권한](/schema/api/admin-policy#권한) |
| 197 | 조건 `single`, `reserve`, `maturity`, `localfilter` 를 받아들임 | 그대로 나옴 | b: `localfilter` 가 안 보임<br>c: 오류 | [권한](/schema/api/admin-policy#권한) |
| 198 | `localfilter` 에는 연결을 따라가는 식을 못 씀 | 막힘 | b: 받아들임 | [권한](/schema/api/admin-policy#권한) |
| 199 | `remove … all` 로 권한 항목이 통째로 없어짐 | 없어짐 | b: 남음<br>c: 오류 | [권한](/schema/api/admin-policy#권한) |
| 200 | 서명의 `filter` 가 참이면 승인된 것으로 봄 | 서명 없이 승급됨 | b: 승급 안 됨 | [signature](/schema/api/admin-policy#signature) |
| 201 | 승인자로 적혀도 `approve` 권한이 없으면 승인 못 함 | 막힘 | b: 승인됨 | [signature](/schema/api/admin-policy#signature) |
| 202 | 같은 이벤트에 트리거를 다시 `add` | 새것으로 바뀜 | b: 오류<br>c: 둘 다 등록됨<br>d: 옛것 그대로 | [trigger](/schema/api/admin-policy#trigger) |
| 203 | `statekey` 는 정책 쪽 키를 다르게 지정함 | 바뀜 | b: 안 바뀜<br>c: 오류 | [rule](/schema/api/admin-policy#rule) |
| 204 | `add format … suffix` | 됨 | b: 안 보임<br>c: 오류 | [format](/schema/api/admin-policy#format) |

### UI 구성 요소 (command, table, form)

| 번호 | 확인하는 것 | a (문서) | b, c, d | 페이지 |
| --- | --- | --- | --- | --- |
| 205 | `add setting` 은 있는 이름의 값을 바꿈 | 값이 바뀜 | b: 둘이 되거나 그대로<br>c: 오류 | [함께 쓰는 절](/schema/api/admin-ui#함께-쓰는-절) |
| 206 | `remove user all` 은 볼 사람 제한을 없앰 | 누구나 | b: 제한이 남음<br>c: 오류 | [함께 쓰는 절](/schema/api/admin-ui#함께-쓰는-절) |
| 207 | `where` 에 `expression[이름]` | 식대로 걸러짐 | b: 다르게 읽힘<br>c: 오류 | [expression](/schema/api/admin-ui#expression) |
| 208 | `block user` 로 막은 사용자가 `print` 결과에 나옴 | 나옴 | b: 안 나옴<br>c: 오류 | [command](/schema/api/admin-ui#command) |
| 209 | `system` 을 빼면 개인 table | 시스템 목록에 없음 | b: 시스템 목록에 있음 | [table](/schema/api/admin-ui#table) |
| 210 | 이미 있는 열 이름으로 `column name` 을 또 적기 | 고쳐지지 않음 | b: 그 열이 고쳐짐 | [table](/schema/api/admin-ui#table) |
| 211 | `column delete name` 으로 열 지우기 | 지워짐 | b: 안 지워짐<br>c: 오류 | [table](/schema/api/admin-ui#table) |
| 212 | 개인 보기는 시스템 table 을 고쳐도 그대로 | 그대로 | b: 새 열이 보임<br>c: 다른 모양 | [table](/schema/api/admin-ui#table) |
| 213 | `field delete name` 으로 필드 지우기 | 지워짐 | b: 안 지워짐<br>c: 오류 | [form](/schema/api/admin-ui#form) |
| 214 | `evaluate inquiry` 는 객체 id 를 한 행에 하나씩 | 네 행 | b: 다른 모양<br>c: 오류나 빈 값 | [inquiry](/schema/api/admin-ui#inquiry) |

## 파일 전체

<<< @/../SchemaSample/05_spec_check.mql{tcl}
