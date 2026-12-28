# 이력 (history) <Badge type="info" text="원본 분석" />

이력은 객체와 연결마다 **누가 언제 무엇을 했는지** 를 한 건씩 남긴 기록입니다. 이 페이지에서는 이력을 읽고, 골라 보고, 직접 남기고, 지우고, 잠시 끄는 방법을 봅니다. 화면에 이력을 보여 주는 방법은 [이력 다루기](/jpo/history-guide), JPO 에서 읽는 방법은 [history](/jpo/api/util/history) 에 있습니다.

## 한눈에 보기

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이력 모두 보기 | `print bus 객체id select history;` |
| 승급한 사람과 일시 | `print bus 객체id select history.promote;` |
| 소유자가 바뀐 기록 | `print bus 객체id select history.changeowner;` |
| 마지막으로 바꾼 사람 | <code>print bus 객체id select history.user[-1] modified dump &#124;;</code> |
| 이력의 건수 | `print bus 객체id select history.count dump;` |
| 연결의 이력 | `print connection 연결id select history;` |
| 이력 한 건 남기기 | `mod bus 객체id add history 'Send To ERP' comment '4500012345';` |
| 마지막 한 건 지우기 | `mod bus 객체id delete history last;` |
| 이력을 남기지 않고 고치기 | `history off;` … `history on;` |

## 이력 읽기

**문법**

```text
print bus 객체 select history[.이벤트 | .항목 | [번호]] [...] [dump [구분자]];
print connection 연결id select history[.항목] [...] [dump [구분자]];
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

이력 한 건이 한 행이고, 항목은 다음 순서로 나옵니다. **항목 사이는 공백 두 개** 입니다.

| 순서 | 항목 | 위 결과의 둘째 이력 |
| --- | --- | --- |
| 1 | 이벤트 | `modify` |
| 2 | `- user:` | `userA` |
| 3 | `time:` | `12/2/2026 4:36:51 PM` |
| 4 | `state:` | `In Work` (그때의 상태) |
| 5 | 설명 (나머지 모두) | `MyColor: BLUE  was: RED` |

- 값을 바꾼 이력은 설명이 `이름: 새값  was: 옛값` 형식입니다. 옛값이 비어 있었으면 `was:` 에서 끝납니다.
- 오래된 것이 위, 최근 것이 아래입니다. OOTB 도 `history.user[-1]` 로 읽은 마지막 한 건을 가장 최근 것으로 봅니다.
- `promote` 이력의 `state:` 가 떠난 상태인지 들어간 상태인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

### 이벤트로 고르기

`history.` 뒤에 이벤트 이름을 붙이면 그 이벤트의 이력만 나옵니다.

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
| 연결 | `connect`, `disconnect` |
| 파일 | `checkin`, `checkout`, `removefile`, `renamefile`, `movefrom`, `moveto`, `purge` |
| 잠금, 예약 | `lock`, `unlock`, `reserve`, `unreserve` |
| 위임 | `grant`, `revoke` |

- 이벤트 이름은 **붙여 씁니다** (`changeowner`). 결과에는 띄어 쓴 이름(`change owner`)으로 나옵니다.
- `connect` 와 `disconnect` 는 **양쪽 객체의 이력** 에 남습니다.
- 내가 `add history` 로 남긴 이력은 `history.custom` 으로 고릅니다. 이벤트는 `(Send To ERP)` 처럼 괄호에 들어가 나옵니다.
- 체크아웃은 정책의 상태에 `checkouthistory true` 가 있을 때만 남습니다 ([state](/schema/api/admin-policy#state)).

### 항목으로 고르기

| select | 값 |
| --- | --- |
| `history.event` | 이벤트 이름 |
| `history.user` | 사용자 |
| `history.time` | 일시 |
| `history.time.generic` | 서버 설정과 관계없는 한 가지 형식의 일시 |
| `history.state` | 그때의 상태 |
| `history.description` | 설명 |
| `history.count` | 이력 건수 |
| `history[번호]` | 이력 한 건. `history[-1]` 처럼 음수는 뒤에서부터 |
| `history.user[-1]`, `history.connect[-1]` | 그 항목, 그 이벤트의 마지막 값 |
| `history.xml` | XML 형식. 프로그램에서 나눠 읽을 때 |
| <code>history.time.between[시각&#124;시각]</code> | 기간 안의 것만. 시작이나 끝 하나는 비울 수 있음 (`[시각&#124;]` 은 그 시각 뒤 모두) |

- `history.time`, `history.user`, `history.state` 의 값에는 `time: `, `user: `, `state: ` 라는 **접두어가 함께** 나옵니다. OOTB 도 이 접두어를 잘라 내고 씁니다.
- `history[번호]` 의 첫 이력이 0번인지 1번인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- `between` 은 `event`, `user`, `state`, `description` 에도 붙습니다.
- `dump` 를 쓰면 한 항목의 값이 모두 나온 뒤 다음 항목의 값이 나옵니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)). 이력 한 건의 항목끼리 짝을 맞추려면 `history` 전체를 읽는 편이 쉽습니다.

### 자주 찾는 것

**마지막으로 바꾼 사람과 일시**

```text
print bus 1234.5678.9012.3456 select history.user[-1] history.event[-1] history.time[-1] modified dump |;
```

```text
user: userB|promote|time: 12/23/2026 10:15:42 AM|12/23/2026 10:15:42 AM
```

**상태를 바꾼 사람과 시각**

```text
print bus 1234.5678.9012.3456 select history.promote history.demote;
```

언제 바뀌었는지만 필요하면 이력보다 상태의 날짜가 간단합니다: `select state[Release].actual` ([일정](/schema/api/lifecycle#일정)).

**바뀐 속성과 바꾼 사람.** 속성 이름으로 고르는 select 는 없습니다. `history.modify` 를 받아 문자열로 찾습니다. 아래는 tcl 로 `MyColor` 가 든 이력만 보여 줍니다.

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

**연결의 이력.** 수량 같은 관계 속성을 바꾼 이력은 객체가 아니라 연결에 남습니다.

```text
print connection 5678.1234.9012.3456 select history;
```

- 연결 id 는 [expand bus](/schema/api/expand) 의 `select rel id` 로 얻습니다.
- 해제한 연결의 이력은 연결과 함께 없어집니다. 그때는 양쪽 객체의 `history` 에서 `connect`, `disconnect` 이력을 봅니다.

**관리 객체의 이력.** 타입, 정책, command 를 누가 고쳤는지도 `print type 'MyPart' select history` 처럼 봅니다 ([만들거나 바꾼 기록](/schema/api/admin#만들거나-바꾼-기록)).

::: tip 이력으로 여러 객체를 찾지 않습니다
"지난주에 승급한 부품" 처럼 여러 객체에서 찾을 때 이력을 쓰면 객체마다 이력을 모두 읽어서 느립니다. `where "state[Release].actual > '…'"` 나 `modified` 로 찾습니다.
:::

## 이력 남기기

ENOVIA 가 자동으로 남기지 않는 일("ERP 로 보냄", "검토함")을 이력으로 직접 남깁니다.

**문법**

```text
mod bus 객체 add history 이벤트 [comment 설명];
mod connection 연결id add history 이벤트 [comment 설명];
```

| 절 | 뜻 |
| --- | --- |
| `이벤트` | 이력 화면의 이벤트 열에 보일 이름. 직접 정함 |
| `comment 설명` | 이력의 설명에 들어갈 내용 |

**예**

```text
mod bus 1234.5678.9012.3456 add history 'Send To ERP' comment 'Order 4500012345';
mod bus 1234.5678.9012.3456 MyColor 'BLUE' add history 'Data Fix' comment '색상 바로잡음';
```

- 사용자, 일시, 상태는 서버가 지금 값으로 넣습니다. 다른 사람 이름이나 옛 날짜로 남기는 절은 없습니다. 이관한 이력은 원래 사용자와 날짜를 `comment` 에 적습니다.
- 다른 계정으로 전환해(`push context`) 고치면 이력의 사용자가 그 계정(`User Agent`)으로 남습니다. OOTB 는 이때 실제 사용자 이름을 적은 이력을 하나 더 남깁니다.

```text
mod bus 1234.5678.9012.3456 add history 'promote' comment 'below operations done by User Agent are on behalf of userA';
```

- 이벤트 이름을 화면 언어로 보여 주는 방법과 JPO 예제는 [이력 직접 남기기](/jpo/history-guide#이력-직접-남기기) 에 있습니다.
- 나중에 그 값으로 **검색** 할 것이면 이력이 아니라 속성에 저장합니다.

## 이력 삭제

**문법**

```text
mod bus 객체 delete history [last | keep] [event 이벤트] [by 사용자] [{ on | before | after } 날짜] [output 파일];
```

| 절 | 뜻 |
| --- | --- |
| (아무것도 없음) | **모두 지움** |
| `last` | 마지막 한 건만 |
| `keep` | 조건에 맞는 것을 남기고 나머지를 지우는 것으로 보임 <Badge type="danger" text="검증 필요" /> |
| `event 이벤트` | 그 이벤트만. [이벤트로 고르기](#이벤트로-고르기) 표처럼 붙여 씀. 쓸 수 있는 이름은 `help bus;` 의 `EVENT` 목록에서 봄 |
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
트랜잭션을 커밋하면 되돌릴 수 없습니다. 이력은 감사 자료이므로 꼭 필요할 때만 지우고, 먼저 `print bus 객체id select history output '파일'` 로 파일에 저장해 둡니다. 조건 절을 빠뜨리면 **전부** 지워지므로 트랜잭션 안에서 지우고, 남은 이력을 확인한 뒤 커밋합니다.
:::

```text
start transaction;
mod bus 1234.5678.9012.3456 delete history before '01/01/2020';
print bus 1234.5678.9012.3456 select history.count dump;
commit transaction;
```

- 일반 사용자는 지우지 못하는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> OOTB 는 권한이 있는 계정으로 전환한 뒤 지웁니다.

## 이력 끄기

**세션 전체.** 끈 동안 한 일은 이력에 남지 않습니다. 이관처럼 이력이 수만 건 늘어나는 일에만 씁니다.

```text
history off;
mod bus 1234.5678.9012.3456 MyColor 'BLUE';
history on;
```

- 반드시 다시 켭니다. 도중에 오류가 나도 켜지도록 JPO 에서는 `finally` 에 둡니다 ([이력 잠시 끄기](/jpo/api/util/history#이력-잠시-끄기)).
- 끄는 범위와 권한은 [트리거, 이력 끄기](/schema/api/session#트리거-이력-끄기) 에 있습니다.
- 이력을 꺼도 `modified` 는 바뀝니다. <Badge type="danger" text="검증 필요" /> 트리거도 그대로 실행되고, 트리거에는 이력 정보가 그대로 전달됩니다.

**명령 하나만**

| 문장 | 뜻 |
| --- | --- |
| `copy bus 객체 to 이름 리비전 !history;` | 원본의 이력을 복사하지 않음 ([copy bus](/schema/api/bus#copy-bus)) |
| `print person 'userA' !history;` | 관리 객체를 볼 때 이력을 빼고 보여 줌 |
| `export bus … !history …;` | 이력 없이 내보냄 |

- `!history` 는 `nothistory` 로도 씁니다.

## 주의

- **`User Agent` 로 전환해 고칠 때는 실제 사용자를 설명에 적습니다.** 적지 않으면 이력의 사용자가 모두 `User Agent` 로 남아 누가 고쳤는지 알 수 없습니다.
- **select 의 이벤트 이름은 공백 없이 적습니다.** `history.change owner` 가 아니라 `history.changeowner` 입니다.
- **`dump` 의 구분자는 값에 나오지 않는 것으로 고릅니다.** 속성 값이나 의견에 `|` 가 들어 있으면 `dump |` 의 결과를 `|` 로 나눌 때 열이 어긋납니다. OOTB 는 <code>&#124;&#124;@@&#124;&#124;</code> 를 구분자로 씁니다.
- **이력 한 건은 공백 두 개로 나눕니다.** 사용자 이름과 상태 이름 안에 공백 하나가 있을 수 있으므로 공백 하나로 나누지 않습니다.
