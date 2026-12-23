# 구조 브라우저: 펼치기 <Badge type="info" text="원본 분석" />

행을 펼칠 때 자식을 만드는 방법입니다. 관계 하나만 따라가면 `relationship` 으로 충분하고, 조건을 걸거나 행마다 다르게 하려면 `expandProgram` JPO 를 씁니다.

샘플: [XX_MyPartStructure_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartStructure_mxJPO.java) (`expandMyParts`)

## 무엇으로 펼칠까

| 파라미터 | 고를 때 |
| --- | --- |
| `relationship`, `direction`, `type` | 관계를 그대로 따라감. JPO 가 필요 없음 |
| `expandProgram=JPO:method` | 조건으로 거르거나, 행마다 편집과 선택을 다르게 함 |
| `expandProgramMenu=menu이름` | 펼치는 방법을 사용자가 목록에서 고름. menu 안 command 마다 setting `program`, `function` 에 JPO 를 적음 |

여러 개를 함께 주면 `expandProgram`, `expandProgramMenu`, `relationship` 순서로 하나만 씁니다. `type` 은 `relationship` 으로 펼칠 때 자식의 타입을 거릅니다.

## 가장 간단한 펼치기 JPO

```text
${COMMON_DIR}/emxIndentedTable.jsp?table=XX_MyPartStructure&expandProgram=XX_MyPartStructure:expandMyParts
```

`getRelatedObjects` 의 결과를 그대로 돌려주면 됩니다. 아래 예제는 `Release` 상태인 행만 편집과 선택을 막습니다.

<<< @/../JPOSample/XX_MyPartStructure_mxJPO.java#expand{java}

| 받는 키 | 내용 |
| --- | --- |
| `objectId` | 펼치는 행의 객체 id |
| `relId` | 펼치는 행의 연결 id |
| `expandLevel` | 펼칠 단계. `1`, `2` ... 또는 `All` |
| 그 밖 | 화면을 연 URL 의 파라미터 |

메서드 위의 `ProgramCallable` 표시가 있어야 불립니다. 인자를 꺼내는 방법은 [구조 펼치기 program](/jpo/args#구조-펼치기-program) 에 있습니다.

## 행 Map 의 키

| 키 | 값 | 하는 일 |
| --- | --- | --- |
| `id` | 객체 id | **꼭 있어야 함** |
| `id[connection]` | 연결 id | 연결 값 열, 수량 편집, 연결 끊기에 필요 |
| `level` | `1`, `2` ... | 펼친 행을 기준으로 몇 단계 아래인지. 없으면 1. `getRelatedObjects` 가 넣어 줌 |
| `hasChildren` | `false` | 펼치기 단추를 숨김. 넣지 않으면 눌러 봐야 자식이 없는 것을 앎 |
| `disableSelection` | `true` | 체크박스를 끔 |
| `RowEditable` | `readonly`, `show` | `readonly` 면 그 행을 편집하지 못함 |
| `allowEdit` | `true`, `false` | 잘라내기와 붙이기를 허용할지. [잘라내기, 붙이기, 순서 바꾸기](/ui-components/structure-browser/rows#잘라내기-붙이기-순서-바꾸기) |
| `styleRows` | CSS 클래스 이름 | 행 전체의 색 |
| `direction` | `from`, `to` | 양쪽으로 펼칠 때 그 행의 방향 |

값은 모두 문자열입니다. `Boolean.TRUE` 가 아니라 `"true"` 를 넣습니다.

::: tip hasChildren 은 필요할 때만
자식이 없는 행에도 단추는 보입니다. 미리 숨기려면 `objectSelects` 에 `from[관계]` 를 더해 `False` 인 행에 `hasChildren` 을 `"false"` 로 넣으면 됩니다. 행이 많아도 조회는 한 번입니다.
:::

## 여러 단계 한 번에 펼치기

툴바의 단계 목록에서 `3` 이나 `All` 을 고르면 JPO 한 번에 `expandLevel` 이 `3`, `All` 로 옵니다. 위 예제처럼 `getRelatedObjects` 의 단계 인자로 넘기면 됩니다. 이 인자는 `0` 이 끝까지입니다.

- `expandLevelFilter=false` 를 주면 단계 목록이 사라집니다.
- `expandLevelFilterMenu` 로 목록 내용을 바꿉니다. 기본은 OOTB menu `AEFFreezePaneExpandLevelFilterMenu` 입니다.
- 처음부터 펼쳐서 열려면 `emxExpandFilter=1` 처럼 줍니다. 단계 목록을 껐으면 이 값도 쓰지 않습니다.
- 양쪽 방향으로 펼치는 화면에서는 `All` 을 쓸 수 없습니다. 위아래를 끝없이 오가기 때문입니다.

## 자주 하는 실수

| 증상 | 원인 |
| --- | --- |
| 펼칠 때마다 같은 자식이 나온다 | `parentOID` 같은 화면 기준 id 로 조회함. 펼치는 행은 `objectId` 임 |
| 여러 단계를 펼치면 모두 한 단계로 보인다 | 새 Map 을 만들면서 `level` 을 빠뜨림 |
| 펼치면 권한 오류가 난다 | 메서드에 `@com.matrixone.apps.framework.ui.ProgramCallable` 이 없음 |
| `expandLevel` 이 항상 비어 있다 | 키를 `Expand Level` 로 적음. 실제 이름은 `expandLevel` |
