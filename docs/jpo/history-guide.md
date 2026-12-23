# 이력 다루기 <Badge type="info" text="원본 분석" />

이력을 화면에 보이고, 내 기록을 남기고, 원하는 기록만 찾는 방법입니다. 메서드의 인자와 돌려받는 값은 [history](/jpo/api/util/history) 에 있습니다.

## 화면에 이력 보이기

객체 트리의 카테고리에 OOTB command 를 넣으면 끝입니다.

```text
mod menu 'type_XX_MyPart' add command 'AEFHistory';
```

| command | 보이는 것 | 넣는 곳 |
| --- | --- | --- |
| `AEFHistory` | 지금 보는 리비전의 이력 | 카테고리 |
| `AEFHistoryAllVersions` | 다른 리비전의 이력까지 | 툴바. 팝업으로 열림 |

## 필요한 기록만 보이기

`emxHistory.jsp` 를 여는 command 를 새로 만듭니다. 아래는 승급과 강등만 보입니다.

```text
add command 'XX_MyPartApprovalHistory'
    label   'emxXXMyApp.Command.ApprovalHistory'
    href    '${COMMON_DIR}/emxHistory.jsp?HistoryMode=CurrentRevision&Header=emxXXMyApp.Header.ApprovalHistory&preFilter=promote,demote'
    user    'all'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Target Location'  'content'
;
```

| 파라미터 | 값 |
| --- | --- |
| `HistoryMode` | `CurrentRevision` (기본), `AllRevisions` |
| `Header`, `subHeader` | 제목 문자열 키 |
| `preFilter` | 보일 이벤트 이름. 쉼표로 나눔 |
| `showFilterAction` | `false` 면 이벤트 고르는 칸을 숨김 |
| `showFilterTextBox` | `false` 면 글자 찾는 칸을 숨김 |

- 파라미터 이름은 대소문자를 가립니다. `HistoryMode`, `Header` 는 대문자로, `preFilter`, `showFilterAction`, `showFilterTextBox` 는 소문자로 시작합니다.
- `preFilter` 에는 화면에 보이는 글자(`진행`)가 아니라 원래 이름(`promote`)을 적습니다.
- 화면의 글자 찾기는 사용자, 설명, 상태, 날짜에서 찾습니다. 이벤트 이름은 찾지 않으므로 이벤트 칸에서 고릅니다.
- 기록이 아주 많으면 2000 건까지만 보입니다. 시스템 설정 `emxFramework.History.maxRecords` 가 이 수를 정합니다.

## 내 기록 남기기

"검토함", "ERP 로 보냄" 처럼 ENOVIA 가 스스로 남기지 않는 일을 기록합니다.

```java
MqlUtil.mqlCommand(context, "modify bus $1 add history $2 comment $3",
        objectId, "Send To ERP", "Order 4500012345");
```

이 기록은 이력 화면에 바로 나타납니다.

| 이력 화면의 열 | 보이는 값 |
| --- | --- |
| 이벤트 | `Send To ERP` |
| 설명 | `Order 4500012345` |
| 사용자, 시간, 상태 | 기록을 남긴 때의 값 |

이벤트 이름을 언어별로 보이려면 `emxFrameworkStringResource` 에 키를 더합니다. 이름의 공백은 `_` 로 바꿉니다. 키가 없으면 적은 이름이 그대로 보입니다.

```properties
emxFramework.History.Send_To_ERP = ERP 전송
```

내 기록만 모은 화면은 `preFilter=Send To ERP` 로 만듭니다. URL 에 적을 때 공백은 `%20` 으로 바꿉니다.

::: tip 언제 이력으로 남기나
사람이 나중에 훑어볼 일이면 이력이 알맞습니다. 그 값으로 검색하거나 화면의 조건으로 쓸 것이면 속성에 저장합니다.
:::

## 원하는 기록 찾기

MQL 에서는 이벤트 이름을 붙여 고릅니다.

```text
print bus 1234.5678.9012.3456 select history.promote dump |;
print bus 1234.5678.9012.3456 select history dump |;
```

첫 줄은 승급 기록만, 둘째 줄은 전부 나옵니다. 다른 이벤트 이름과 사용자, 날짜로 고르는 방법은 [이력](/schema/api/history#이벤트로-고르기) 에 있습니다. 기록 한 줄이 어떤 모양인지는 [기록 한 줄의 모양](/jpo/api/util/history#기록-한-줄의-모양) 에 있습니다.

| 알고 싶은 것 | JPO 에서 하는 방법 |
| --- | --- |
| 마지막에 누가 무엇을 했나 | [가장 최근 기록 읽기](/jpo/api/util/history#가장-최근-기록-읽기) |
| 언제 승급했나 | [한 종류 이벤트 기록만 읽기](/jpo/api/util/history#한-종류-이벤트-기록만-읽기) |
| 연결의 속성이 언제 바뀌었나 | [관계 기록 읽기](/jpo/api/util/history#관계-기록-읽기) |
| 특정 사용자가 한 일만 | [모두 읽은](/jpo/api/util/history#객체-기록-모두-읽기) 뒤 사용자로 거름 |

여러 객체를 훑어 "지난주에 승급한 부품" 을 찾는 일에는 이력을 쓰지 않는 편이 낫습니다. 객체마다 이력을 모두 읽어야 해서 느립니다. 상태의 날짜인 `state[Release].actual` 이나 `modified` 로 찾습니다.

```text
temp query bus 'XX_MyPart' * * where 'state[Release].actual > "12/01/2026"' select id dump |;
```

`actual` 은 그 상태에 들어간 때입니다 ([일정](/schema/api/lifecycle#일정)). 날짜를 적는 모양은 서버 설정을 따릅니다 ([날짜](/schema/api/where#날짜)).

## 자주 하는 실수

| 증상 | 볼 곳 |
| --- | --- |
| `preFilter` 를 줬는데 비어 있음 | 이벤트 이름의 대소문자. 번역된 글자를 적지 않았는지 |
| 칸을 숨겼는데 그대로 보임 | `ShowFilterAction` 처럼 대문자로 시작하지 않았는지 |
| 배치로 고친 기록이 없음 | 코드에서 이력을 껐는지. [기록 잠시 끄기](/jpo/api/util/history#기록-잠시-끄기) |
| 사용자가 모두 `User Agent` | 권한을 올린 채 고쳤는지. 실제 사용자 이름은 기록의 설명에 함께 적음 |
