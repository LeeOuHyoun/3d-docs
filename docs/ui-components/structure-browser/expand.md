# 구조 브라우저: 펼치기 <Badge type="info" text="원본 분석" />

행을 펼칠 때 하위 행을 만드는 방법입니다. 관계 하나만 따라가면 `relationship` 으로 충분하고, 조건에 맞는 자식만 표시하거나 행마다 편집, 선택을 다르게 하려면 `expandProgram` JPO 를 씁니다.

샘플: [XX_MyPartStructure_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartStructure_mxJPO.java) (`expandMyParts`)

## 펼치는 방법 고르기

| 파라미터 | 쓰는 경우 |
| --- | --- |
| `relationship`, `direction`, `type` | 관계를 그대로 따라감. JPO 가 필요 없음 |
| `expandProgram=JPO:method` | 조건에 맞는 자식만 표시하거나, 행마다 편집과 선택을 다르게 함 |
| `expandProgramMenu=menu이름` | 펼치는 방법을 사용자가 툴바의 목록에서 고름. menu 에 넣은 command 마다 setting `program`, `function` 에 JPO 이름과 메서드 이름을 적음 |

여러 개를 함께 주면 `expandProgram`, `expandProgramMenu`, `relationship` 순서로 하나만 씁니다. `type` 은 `relationship` 으로 펼칠 때 표시할 자식의 타입입니다.

## 가장 간단한 펼치기 JPO

```text
${COMMON_DIR}/emxIndentedTable.jsp?table=XX_MyPartStructure&expandProgram=XX_MyPartStructure:expandMyParts
```

`getRelatedObjects` 의 결과를 그대로 반환하면 됩니다. 아래 예제는 `Release` 상태인 행만 편집과 선택을 막습니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#expand{java}

| 받는 키 | 내용 |
| --- | --- |
| `objectId` | 펼치는 행의 객체 id |
| `relId` | 펼치는 행의 연결 id |
| `expandLevel` | 펼칠 단계. `1`, `2` ... 또는 `All` |
| 그 밖 | 화면을 연 URL 의 파라미터 |

메서드 위에 `ProgramCallable` 어노테이션이 있어야 호출됩니다. 인자를 꺼내는 방법은 [구조 펼치기 program](/jpo/args#구조-펼치기-program) 에 있습니다.

## 행 Map 의 키

| 키 | 값 | 하는 일 |
| --- | --- | --- |
| `id` | 객체 id | **필수**. 행이 나타내는 객체 |
| `id[connection]` | 연결 id | 연결 값 열, 수량 편집, 연결 해제에 필요 |
| `level` | `1`, `2` ... | 펼친 행을 기준으로 몇 단계 아래인지. 없으면 1. `getRelatedObjects` 가 자동으로 넣음 |
| `hasChildren` | `false` | 펼치기 버튼을 숨김. 넣지 않으면 자식이 없는 행에도 버튼이 표시됨 |
| `disableSelection` | `true` | 체크박스를 비활성화함 |
| `RowEditable` | `readonly`, `show` (기본) | `readonly` 면 그 행을 편집하지 못함 |
| `allowEdit` | `true`, `false` | 잘라내기와 붙여넣기를 허용할지 여부. [잘라내기, 붙여넣기, 순서 바꾸기](/ui-components/structure-browser/rows#잘라내기-붙여넣기-순서-바꾸기) |
| `styleRows` | CSS 클래스 이름 | 행 전체의 배경색과 글자색 |
| `direction` | `from`, `to` | 양쪽으로 펼칠 때 그 행의 방향 |

값은 모두 문자열입니다. `Boolean.TRUE` 가 아니라 `"true"` 를 넣습니다.

::: tip hasChildren 은 필요할 때만
자식이 없는 행에도 펼치기 버튼은 보입니다. 미리 숨기려면 `objectSelects` 에 `from[관계]` 를 추가하고, 값이 `False` 인 행에 `hasChildren` 을 `"false"` 로 넣습니다. 모든 행의 값을 한 번에 조회하므로 행이 많아도 조회 횟수는 늘지 않습니다.
:::

## 여러 단계 한 번에 펼치기

툴바의 단계 목록에서 `3` 이나 `All` 을 고르면 JPO 를 단계마다 호출하지 않고 한 번만 호출하면서 `expandLevel` 로 그 값을 전달합니다. 위 예제처럼 이 값을 `getRelatedObjects` 의 단계 인자로 전달합니다. 단계 인자 `0` 은 끝까지 펼친다는 뜻이므로 `All` 이면 `0` 으로 바꿉니다.

- `expandLevelFilter=false` 를 주면 단계 목록이 사라집니다.
- `expandLevelFilterMenu` 에 menu 이름을 주면 단계 목록의 내용이 바뀝니다. 기본은 OOTB menu `AEFFreezePaneExpandLevelFilterMenu` 입니다.
- 처음부터 펼쳐서 열려면 `emxExpandFilter=1` 처럼 줍니다. 단계 목록을 껐으면 이 값도 적용되지 않습니다.
- `from` 과 `to` 를 모두 따라가는 화면에서는 `All` 로 펼치지 않습니다. 부모와 자식 사이를 되풀이해 오가기 때문입니다. `directionFilter=true` 로 방향 선택을 표시한 화면에서는 프레임워크가 오류 메시지를 띄우고 막습니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 펼칠 때마다 같은 자식이 나옴 | `parentOID` 처럼 화면 기준 객체의 id 로 조회함. 펼치는 행의 id 는 `objectId` 로 받음 |
| 여러 단계를 펼쳐도 모두 한 단계로 보임 | 새 Map 을 만들면서 `level` 을 빠뜨림 |
| 펼치면 권한 오류가 발생함 | 메서드에 `@com.matrixone.apps.framework.ui.ProgramCallable` 이 없음 |
| 펼칠 단계가 항상 비어 있음 | JPO 에서 `Expand Level` 이라는 키로 꺼냄. 실제 키는 `expandLevel` |
