# 이력 (history) <Badge type="info" text="원본 분석" />

객체와 연결에는 **누가 언제 무엇을 했는지** 가 한 줄씩 쌓입니다. 그 이력을 읽고, 골라 보고, 직접 남기고, 지우고, 잠시 끄는 방법입니다. 화면에 이력을 보이는 방법은 [이력 다루기](/jpo/history-guide), JPO 에서 읽는 방법은 [history](/jpo/api/util/history) 에 있습니다.

## 한눈에

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이력 모두 보기 | `print bus 객체id select history;` |
| 누가 언제 상태를 올렸나 | `print bus 객체id select history.promote;` |
| 누가 소유자를 바꿨나 | `print bus 객체id select history.changeowner;` |
| 마지막으로 손댄 사람 | <code>print bus 객체id select history.user[-1] modified dump &#124;;</code> |
| 이력이 몇 줄인가 | `print bus 객체id select history.count dump;` |
| 연결의 이력 | `print connection 연결id select history;` |
| 이력 한 줄 남기기 | `mod bus 객체id add history 'Send To ERP' comment '4500012345';` |
| 마지막 한 줄 지우기 | `mod bus 객체id delete history last;` |
| 이력을 남기지 않고 고치기 | `history off;` … `history on;` |

## 이력 읽기

**문법**

```text
print bus 객체 select history[.이벤트 | .칸 | [번호]] [...] [dump [구분자]];
print connection 연결id select history[.칸] [...] [dump [구분자]];
```

**예**

```text
print bus 1234.5678.9012.3456 select history;
```

**결과**

```text
business object  MyPart MP-0000001 1
    history = create - user: userA  time: 12/1/2026 9:12:03 AM  state: In Work
    history = modify - user: userA  time: 12/2/2026 4:36:51 PM  state: In Work  MyColor: BLUE  was: RED
    history = promote - user: userB  time: 12/23/2026 10:15:42 AM  state: Release
```

한 줄은 다음 순서입니다. **칸 사이는 공백 두 개** 입니다.

| 순서 | 칸 | 위 둘째 줄 |
| --- | --- | --- |
| 1 | 이벤트 | `modify` |
| 2 | `- user:` | `userA` |
| 3 | `time:` | `12/2/2026 4:36:51 PM` |
| 4 | `state:` | `In Work` (그때의 상태) |
| 5 | 설명 (나머지 모두) | `MyColor: BLUE  was: RED` |

- 값을 바꾼 이력은 설명이 `이름: 새값  was: 옛값` 꼴입니다. 옛값이 비어 있었으면 `was:` 에서 끝납니다.
- 오래된 것이 위, 최근 것이 아래입니다. OOTB 도 `history.user[-1]` 로 마지막 한 줄을 가장 최근 것으로 읽습니다.
- `promote` 줄의 `state:` 가 떠난 상태인지 들어간 상태인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

### 이벤트로 고르기

`history.` 뒤에 이벤트 이름을 붙이면 그 이벤트의 줄만 나옵니다.

```text
print bus 1234.5678.9012.3456 select history.promote history.demote;
print bus 1234.5678.9012.3456 select history.changeowner dump |;
print bus 1234.5678.9012.3456 select history.checkin;
```

| 하는 일 | 이벤트 이름 |
| --- | --- |
| 만들기, 고치기 | `create`, `modify`, `modifyattribute`, `custom` |
| 상태 | `promote`, `demote`, `override`, `enable`, `disable` |
| 서명 | `approve`, `reject`, `ignore` |
| 이름, 정책, 소유 바꾸기 | `changename`, `changepolicy`, `changetype`, `changevault`, `changeowner`, `changeproject`, `changeorganization` |
| 리비전 | `revise`, `revision` |
| 연결 | `connect` |
| 파일 | `checkin`, `checkout`, `removefile`, `renamefile`, `movefrom`, `moveto`, `purge` |
| 잠금, 예약 | `lock`, `unlock`, `reserve`, `unreserve` |
| 위임 | `grant`, `revoke` |

- 이벤트 이름은 **붙여 씁니다** (`changeowner`). 결과의 줄에는 띄어 쓴 글자(`change owner`)로 나옵니다.
- `connect` 와 `disconnect` 는 **양쪽 객체의 이력** 에 남습니다.
- 내가 `add history` 로 남긴 이력은 `history.custom` 으로 고릅니다. <Badge type="danger" text="검증 필요" />
- 체크아웃은 정책의 상태에 `checkouthistory true` 가 있을 때만 남습니다 ([state](/schema/api/admin-policy#state)).

### 칸으로 고르기

| select | 값 |
| --- | --- |
| `history.event` | 이벤트 이름 |
| `history.user` | 사용자 |
| `history.time` | 일시 |
| `history.time.generic` | 서버 설정과 관계없는 한 가지 꼴의 일시 |
| `history.state` | 그때의 상태 |
| `history.description` | 설명 |
| `history.count` | 줄 수 |
| `history[번호]` | 한 줄. `history[-1]` 처럼 음수는 뒤에서부터 |
| `history.user[-1]`, `history.connect[-1]` | 그 칸, 그 이벤트의 마지막 값 |
| `history.xml` | XML 꼴. 프로그램에서 나눠 읽을 때 |
| <code>history.time.between[시각&#124;시각]</code> | 기간 안의 것만. 끝을 비우면 그 시각 뒤 모두 <Badge type="danger" text="검증 필요" /> |

- `history.time`, `history.user`, `history.state` 의 값에는 `time: `, `user: `, `state: ` 라는 **앞글자가 함께** 옵니다. OOTB 도 이 글자를 잘라 내고 씁니다.
- `history[번호]` 의 첫 줄이 0번인지 1번인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- `between` 은 `event`, `user`, `state`, `description` 에도 붙습니다.
- `dump` 를 쓰면 한 칸의 값이 모두 나온 뒤 다음 칸의 값이 나옵니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)). 줄마다 짝을 맞추려면 `history` 전체를 읽는 편이 쉽습니다.

### 자주 찾는 것

**마지막으로 손댄 사람과 일시**

```text
print bus 1234.5678.9012.3456 select history.user[-1] history.event[-1] history.time[-1] modified dump |;
```

```text
user: userB|promote|time: 12/23/2026 10:15:42 AM|12/23/2026 10:15:42 AM
```

**누가 언제 상태를 바꿨나**

```text
print bus 1234.5678.9012.3456 select history.promote history.demote;
```

언제인지만 필요하면 이력보다 상태의 날짜가 간단합니다: `select state[Release].actual` ([일정](/schema/api/lifecycle#일정)).

**어떤 속성을 누가 바꿨나.** 속성 이름으로 고르는 select 는 없습니다. `history.modify` 를 받아 글자로 찾습니다. 아래는 tcl 로 `MyColor` 가 든 줄만 보여 줍니다.

```text
tcl;
set out [mql print bus 1234.5678.9012.3456 select history.modify]
foreach line [split $out "\n"] {
    if {[string first "MyColor:" $line] >= 0} { puts [string trim $line] }
}
```

**이력을 파일로 받기**

```text
print bus 1234.5678.9012.3456 select history output 'C:/work/history.txt';
```

**연결의 이력.** 수량처럼 관계 속성이 언제 바뀌었는지는 객체가 아니라 연결에 남습니다.

```text
print connection 5678.1234.9012.3456 select history;
```

- 연결 id 는 [expand bus](/schema/api/expand) 의 `select rel id` 로 얻습니다.
- 끊은 연결의 이력은 연결과 함께 없어집니다. 그때는 양쪽 객체의 `history` 에서 `connect`, `disconnect` 줄을 봅니다.

**관리 객체의 이력.** 타입, 정책, 커맨드를 누가 고쳤는지도 `print type 'MyPart' select history` 처럼 봅니다 ([언제 바뀌었나](/schema/api/admin#언제-바뀌었나)).

::: tip 이력으로 여러 객체를 찾지 않습니다
"지난주에 승급한 부품" 처럼 여러 객체를 훑는 일에 이력을 쓰면 객체마다 이력을 모두 읽어서 느립니다. `where "state[Release].actual > '…'"` 나 `modified` 로 찾습니다.
:::

## 이력 남기기

ENOVIA 가 스스로 남기지 않는 일("ERP 로 보냄", "검토함")을 한 줄 남깁니다.

**문법**

```text
mod bus 객체 add history 이벤트 [comment 글];
mod connection 연결id add history 이벤트 [comment 글];
```

| 절 | 뜻 |
| --- | --- |
| `이벤트` | 이력 화면의 이벤트 칸에 보일 이름. 마음대로 정함 |
| `comment 글` | 설명 칸에 들어갈 글 |

**예**

```text
mod bus 1234.5678.9012.3456 add history 'Send To ERP' comment 'Order 4500012345';
mod bus 1234.5678.9012.3456 MyColor 'BLUE' add history 'Data Fix' comment '색상 바로잡음';
```

- 사용자, 일시, 상태는 서버가 지금 값으로 넣습니다. 다른 사람 이름이나 옛 날짜로 남기는 절은 없습니다. 옮겨 온 이력은 원래 사용자와 날짜를 `comment` 에 글로 적습니다.
- 권한을 올려(`push context`) 고치면 이력의 사용자가 그 계정(`User Agent`)으로 남습니다. OOTB 는 이때 실제 사용자 이름을 적은 이력을 하나 더 남깁니다.

```text
mod bus 1234.5678.9012.3456 add history 'promote' comment 'below operations done by User Agent are on behalf of userA';
```

- 이벤트 이름을 화면 언어로 보이는 방법과 JPO 예제는 [내 기록 남기기](/jpo/history-guide#내-기록-남기기) 에 있습니다.
- 나중에 그 값으로 **검색** 할 것이면 이력이 아니라 속성에 저장합니다.

## 이력 지우기

**문법**

```text
mod bus 객체 delete history [last | keep] [event 이벤트] [by 사용자] [{ on | before | after } 날짜] [output 파일];
```

| 절 | 뜻 |
| --- | --- |
| (아무것도 없음) | **모두 지움** |
| `last` | 마지막 한 줄만 |
| `keep` | 조건에 맞는 것을 남기고 나머지를 지우는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `event 이벤트` | 그 이벤트만. 이름은 [이벤트로 고르기](#이벤트로-고르기) 표와 같음 |
| `by 사용자` | 그 사용자가 남긴 것만 |
| `on`, `before`, `after 날짜` | 그날, 그 전, 그 뒤의 것만 |
| `output 파일` | 지우는 이력을 파일로 남기는 것으로 보임 <Badge type="danger" text="검증 필요" /> |

**예**

```text
mod bus 1234.5678.9012.3456 delete history last;
mod bus 1234.5678.9012.3456 delete history event modifyattribute;
mod bus 1234.5678.9012.3456 delete history before '01/01/2020';
mod bus 1234.5678.9012.3456 delete history event checkout by 'userA' before '01/01/2020';
```

::: danger 이력은 되살릴 수 없습니다
트랜잭션을 커밋하면 끝입니다. 감사 자료이므로 꼭 필요할 때만 지우고, 먼저 `print bus 객체id select history output '파일'` 로 남겨 둡니다. 절을 빠뜨리면 **전부** 지워지므로 트랜잭션 안에서 지우고 남은 것을 본 뒤 커밋합니다.
:::

```text
start transaction;
mod bus 1234.5678.9012.3456 delete history before '01/01/2020';
print bus 1234.5678.9012.3456 select history.count dump;
commit transaction;
```

- 일반 사용자는 지우지 못하는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> OOTB 는 권한을 올린 뒤 지웁니다.

## 이력 끄기

**세션 전체.** 끈 동안 한 일은 이력에 남지 않습니다. 이관처럼 이력이 수만 줄 늘어나는 일에만 씁니다.

```text
history off;
mod bus 1234.5678.9012.3456 MyColor 'BLUE';
history on;
```

- 반드시 다시 켭니다. 도중에 오류가 나도 켜지도록 JPO 에서는 `finally` 에 둡니다 ([기록 잠시 끄기](/jpo/api/util/history#기록-잠시-끄기)).
- 끄는 범위와 권한은 [트리거, 히스토리 끄기](/schema/api/session#트리거-히스토리-끄기) 에 있습니다.
- 이력을 꺼도 `modified` 는 바뀝니다. <Badge type="danger" text="검증 필요" /> 트리거도 그대로 돌고, 트리거에는 이력 정보가 그대로 넘어갑니다.

**명령 하나만**

| 문장 | 뜻 |
| --- | --- |
| `copy bus 객체 to 이름 리비전 !history;` | 원본의 이력을 복사하지 않음 ([copy bus](/schema/api/bus#copy-bus)) |
| `print person 'userA' !history;` | 관리 객체를 볼 때 이력 줄을 빼고 보여 줌 |
| `export bus … !history …;` | 이력 없이 내보냄 |

- `!history` 는 `nothistory` 로도 씁니다.

## 자주 하는 실수

- **사용자가 모두 `User Agent` 입니다.** 권한을 올린 채 고친 것입니다. 실제 사용자는 설명에 함께 적어야 남습니다.
- **`history.change owner` 로 썼습니다.** select 에서는 공백 없이 `history.changeowner` 입니다.
- **`dump |` 로 받아 `|` 로 나눴는데 칸이 안 맞습니다.** 속성 값이나 의견에 `|` 가 들어 있을 수 있습니다. OOTB 는 <code>&#124;&#124;@@&#124;&#124;</code> 처럼 값에 나올 리 없는 구분자를 씁니다.
- **공백 하나로 나눴습니다.** 칸 사이는 공백 두 개이고, 사용자 이름과 상태 이름 안에는 공백 하나가 있을 수 있습니다.
