# 이력 다루기 <Badge type="info" text="원본 분석" />

이력 (history) 은 객체에 일어난 일 (생성, 수정, 승급, 연결 ...) 을 ENOVIA 가 사용자, 일시와 함께 한 건씩 남긴 기록입니다. 이 페이지는 이력을 화면에 보이고, 직접 남기고, 원하는 이력만 찾는 방법을 설명합니다. 메서드의 인자와 반환값은 [history](/jpo/api/util/history) 에 있습니다.

## 화면에 이력 보이기

객체 화면의 왼쪽 메뉴 (카테고리) 에 OOTB command 를 넣습니다.

```text
mod menu 'type_XX_MyPart' add command 'AEFHistory';
```

| command | 보이는 것 | 넣는 곳 |
| --- | --- | --- |
| `AEFHistory` | 지금 보는 리비전의 이력 | 카테고리 |
| `AEFHistoryAllVersions` | 다른 리비전의 이력까지 | 툴바. 팝업으로 열림 |

## 필요한 이력만 보이기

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
| `preFilter` | 보여 줄 이벤트 이름. 쉼표로 구분 |
| `showFilterAction` | `false` 면 이벤트를 고르는 필터 (화면에는 '실행 유형') 를 숨김 |
| `showFilterTextBox` | `false` 면 텍스트 필터 입력란을 숨김 |

- 파라미터 이름은 대소문자를 가립니다. `HistoryMode`, `Header` 는 대문자로, `preFilter`, `showFilterAction`, `showFilterTextBox` 는 소문자로 시작합니다.
- `preFilter` 에는 화면에 번역되어 보이는 이름(`진행`)이 아니라 원래 이벤트 이름(`promote`)을 적습니다.
- 화면의 텍스트 필터는 사용자, 설명, 상태, 날짜에서 찾습니다. 이벤트 이름은 찾지 않으므로 '실행 유형' 에서 고릅니다.
- 이력이 아주 많으면 2000 건까지만 보입니다. 시스템 설정 `emxFramework.History.maxRecords` 가 이 수를 정합니다.

## 이력 직접 남기기

"검토함", "ERP 로 보냄" 처럼 ENOVIA 가 자동으로 남기지 않는 일을 이력으로 남깁니다.

```java
MqlUtil.mqlCommand(context, "modify bus $1 add history $2 comment $3",
        objectId, "Send To ERP", "Order 4500012345");
```

남긴 이력은 이력 화면에 바로 나타납니다.

| 이력 화면의 열 | 보이는 값 |
| --- | --- |
| 실행 (이벤트 이름) | `Send To ERP` |
| 설명 | `Order 4500012345` |
| 날짜, 사용자, 상태 | 이력을 남긴 시점의 값 |

이벤트 이름을 언어별로 보여 주려면 `emxFrameworkStringResource` 에 키를 추가합니다. 이름의 공백은 `_` 로 바꿉니다. 키가 없으면 남길 때 적은 이름이 그대로 보입니다. 한국어 파일 (`_ko`) 에는 한글을 유니코드 이스케이프로 적습니다. 아래는 'ERP 전송' 을 적은 것입니다.

```properties
emxFramework.History.Send_To_ERP = ERP \uc804\uc1a1
```

직접 남긴 이력만 모은 화면은 `preFilter=Send To ERP` 로 만듭니다. URL 에 적을 때 공백은 `%20` 으로 바꿉니다.

::: tip 이력과 속성 가운데 고르기
사람이 나중에 훑어볼 기록이면 이력에 남깁니다. 그 값으로 검색하거나 화면의 조건으로 쓸 것이면 속성에 저장합니다.
:::

## 원하는 이력 찾기

MQL 에서는 `history` 뒤에 이벤트 이름을 붙여 고릅니다.

```text
print bus 1234.5678.9012.3456 select history.promote dump |;
print bus 1234.5678.9012.3456 select history dump |;
```

첫 문장은 승급 이력만, 둘째 문장은 모든 이력을 출력합니다. 다른 이벤트 이름과 사용자, 날짜로 고르는 방법은 [이력](/schema/api/history#이벤트로-고르기) 에 있습니다. 이력 한 건이 어떤 모양인지는 [이력 한 건의 모양](/jpo/api/util/history#이력-한-건의-모양) 에 있습니다.

| 알고 싶은 것 | JPO 에서 하는 방법 |
| --- | --- |
| 마지막으로 바꾼 사람과 내용 | [가장 최근 이력 읽기](/jpo/api/util/history#가장-최근-이력-읽기) |
| 승급한 일시 | [한 종류 이벤트 이력만 읽기](/jpo/api/util/history#한-종류-이벤트-이력만-읽기) |
| 연결의 속성이 바뀐 일시 | [연결 이력 읽기](/jpo/api/util/history#연결-이력-읽기) |
| 특정 사용자가 한 일만 | [객체 이력을 모두 읽은](/jpo/api/util/history#객체-이력-모두-읽기) 뒤 사용자로 거름 |

여러 객체를 훑어 "지난주에 승급한 부품" 을 찾는 일에는 이력을 쓰지 않는 편이 낫습니다. 객체마다 이력을 모두 읽어야 해서 느립니다. 그 상태에 들어간 일시인 `state[Release].actual` 로 찾습니다. `modified` 는 마지막으로 수정한 일시라서, 승급한 뒤에 다른 값을 고치면 승급한 날과 달라집니다.

```text
temp query bus 'XX_MyPart' * * where 'state[Release].actual > "12/01/2026"' select id dump |;
```

상태마다 남는 날짜는 [일정](/schema/api/lifecycle#일정) 에 있습니다. 날짜를 적는 형식은 서버 설정을 따릅니다 ([날짜](/schema/api/where#날짜)).

## 자주 하는 실수

| 증상 | 원인과 해결 |
| --- | --- |
| `preFilter` 를 지정했는데 화면이 비어 있음 | 이벤트 이름의 대소문자가 다르거나 번역된 이름을 적은 것이 원인. `promote` 처럼 원래 이름을 적어야 함 |
| 필터를 숨겼는데 그대로 보임 | `ShowFilterAction` 처럼 대문자로 시작한 것이 원인. `showFilterAction` 으로 적어야 함 |
| 배치로 고친 이력이 없음 | 코드에서 이력을 끈 것이 원인. 남겨야 하는 작업이면 이력을 끄지 말아야 함. [이력 잠시 끄기](/jpo/api/util/history#이력-잠시-끄기) |
| 사용자가 모두 `User Agent` 로 나옴 | `pushContext` 로 슈퍼유저가 된 채 고친 것이 원인. 실제 사용자 이름을 이력의 설명에 함께 남겨야 함 |
