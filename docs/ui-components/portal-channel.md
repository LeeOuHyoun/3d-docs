# portal, channel <Badge type="info" text="원본 분석" />

**portal** 은 한 화면을 여러 영역으로 나눈 페이지의 정의입니다(공식 문서의 PowerView). 영역 하나가 **channel** 이고, channel 은 command 를 **탭** 으로 담습니다. 탭을 누르면 그 command 의 `href` 화면(table, form ...)이 그 채널 안에 열립니다.

샘플: [03_webform_portal.mql](https://github.com/LeeOuHyoun/3d-docs/blob/main/UIComponentSample/03_webform_portal.mql)

## 배치

```text
add portal 'XX_MyPartPortal'
    channel 'XX_MyPartInfoChannel','XX_MyPartDocChannel'
    channel 'XX_MyPartBOMChannel'
;
```

```text
 ┌───────────────────────────┬───────────────────────────┐
 │ XX_MyPartInfoChannel      │ XX_MyPartDocChannel       │  ← 첫 번째 channel 절
 │ [속성] [담당자]            │ [문서]                     │
 ├───────────────────────────┴───────────────────────────┤
 │ XX_MyPartBOMChannel                                   │  ← 두 번째 channel 절
 │ [BOM] [사용처]                                         │
 └───────────────────────────────────────────────────────┘
```

| 규칙 | 내용 |
| --- | --- |
| `channel` 절 하나 | 화면의 행 하나 |
| 한 절에 쉼표로 적은 여러 channel | 그 행을 가로로 똑같이 나눔. 너비는 정할 수 없음 |
| channel 안의 command | 채널 위쪽의 탭. 적은 순서대로 놓이고 첫 탭이 먼저 열림 |
| 볼 수 있는 탭이 하나도 없는 channel | 표시하지 않고 남은 channel 로 자리를 채움 |

## channel 정의

```text
add channel 'XX_MyPartInfoChannel'
    label ''
    command 'XX_MyPartPropertiesPortalCmd','XX_MyPartOwnersPortalCmd'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Height' '60%'
;
add property channel_XX_MyPartInfoChannel on program eServiceSchemaVariableMapping.tcl to channel 'XX_MyPartInfoChannel';
```

| 항목 | 설명 |
| --- | --- |
| `command 'A','B'` | 탭 목록 (쉼표로 나열) |
| `setting 'Height'` | 이 channel 이 있는 행의 높이 비율(`70%`, `30%` 처럼). 한 행에 channel 이 여럿이면 가장 큰 값을 씀. 모든 행을 더해 100% 가 되게 적음 |
| `setting 'Registered Suite'` | channel 자신의 label 을 찾을 suite (탭 label 은 각 탭 command 의 `Registered Suite` 를 사용) |

탭 목록을 JPO 로 만들려면 channel 이 아니라 **channel 에 넣은 command** 에 `Dynamic Command Program`, `Dynamic Command Function` 을 적습니다. 이 command 자리에 JPO 가 반환한 command 들이 탭으로 들어갑니다.

나중에 탭을 추가할 때는 `place` 로 자리까지 정합니다.

```text
mod channel 'XX_MyPartInfoChannel'
    place 'XX_MyPartHistoryPortalCmd' after 'XX_MyPartOwnersPortalCmd';
```

## 탭 command

탭 command 는 일반 command 와 같습니다. 누르면 `Target Location` 과 관계없이 채널 안에 열립니다. 라벨이 17자를 넘으면 뒤를 자르고 `...` 을 붙입니다(`emxSystem.properties` 의 `emxFramework.PowerView.Channel.Label.MaximumLength`).

```text
add command 'XX_MyPartBOMPortalCmd'
    label 'emxXXMyApp.Tab.BOM'
    href  '${COMMON_DIR}/emxIndentedTable.jsp?table=XX_MyPartBOM&expandProgram=XX_MyPartUI:getBOM&toolbar=XX_MyPartBOMToolbar&header=emxXXMyApp.Header.BOM'
    setting 'Registered Suite' 'XXMyApp'
;
```

포털은 탭 `href` 뒤에 아래 값을 붙여서 엽니다. 포털 URL 에 적은 다른 파라미터도 탭마다 전달하며, 탭 `href` 에 같은 이름이 있으면 탭에 적은 값을 씁니다.

| 붙는 파라미터 | 값 |
| --- | --- |
| `portalMode` | `true`. 받는 JSP 는 이 값으로 포털 안에서 열린 것을 알고 헤더(제목)를 숨김. `showTabHeader=true` 를 함께 주면 헤더도 표시함 (`emxForm.jsp`, `emxTable.jsp`, `emxIndentedTable.jsp`) |
| `portalCmdName` | 탭 command 이름 |
| `objectId` | 포털을 연 객체 id. command 에 `Alternate OID expression` 이 있으면 그 식의 객체 id |
| `parentOID`, `relId` | 포털을 연 객체 id, 포털이 받은 연결 id (있을 때) |
| `suiteKey` | 탭 command 의 `Registered Suite` |

::: tip 헤더가 겹쳐 보일 때
탭 화면의 헤더는 포털 안에서 자동으로 숨겨집니다. 겹쳐 보이는 것은 포털 자신의 헤더입니다. 객체를 연 화면처럼 위에 이미 객체 이름이 있으면 포털 URL 에 `showPageHeader=false` 를 붙입니다. 이때 포털의 툴바(`toolbar`)도 함께 숨겨집니다.
:::

## 포털 열기

```text
${COMMON_DIR}/emxPortal.jsp?portal=XX_MyPartPortal&showPageHeader=false
```

| 파라미터 | 설명 |
| --- | --- |
| `portal` | portal 이름 |
| `objectId` | 대상 객체 id. 객체 트리 안에서는 자동으로 붙음 |
| `showPageHeader` | `false` 면 포털 위쪽의 헤더와 툴바를 숨김 |
| `header`, `subHeader` | 제목과 부제목의 문자열 키. `header` 를 적지 않으면 `objectId` 가 있을 때는 `emxFramework.ObjectPortal.Header`, 없을 때는 `emxFramework.HomePortal.Header` |
| `toolbar` | 포털 위쪽 툴바로 쓸 menu 이름 |
| `HelpMarker` | 도움말 버튼이 열 페이지의 키 |

포털은 주로 아래 위치에서 엽니다.

| 위치 | 예 |
| --- | --- |
| 객체 트리 menu 의 `href` | `type_XX_MyPart` 의 `href` 를 `emxPortal.jsp?portal=...` 로 두면 객체를 열 때 포털이 첫 화면으로 열림 |
| 카테고리 command | 트리의 카테고리 하나를 포털로 만듦 |
| 앱 메뉴 command | 객체 없이 여는 포털. `objectId` 가 없으므로 탭 화면도 객체 없이 열리는 것(목록 등)으로 채움 |

::: warning 만드는 순서
portal 의 `channel` 절과 channel 의 `command` 절에는 이미 있는 이름만 적을 수 있습니다. command → channel → portal 순서로 만들고, 심볼릭 이름은 `to channel '이름'`, `to portal '이름'` 으로 등록합니다.
:::
