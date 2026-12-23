# Change Action 종속(Dependencies) 그래프 API (조사 메모)

브라우저 Network 탭에 보이는 아래 요청이 무엇을 가져오는지, 서버와 화면에서 어디가 받는지 조사한 메모입니다.

```
GET .../3dspace/resources/changedependencies/services/graph/pid:<physicalid>?depth=1&tenant=OnPremise&timestamp=<시각>
```

- 근거: enovia2025 원본 (`3dspace/WEB-INF/lib` 의 `PLMJChangeDependencies*.jar`, webapps 의 `ENOChgServices`, `ENOChangeActionUX`). 화면 쪽은 2026 webapps 도 같습니다.
- **R2026x 는 표 이름이 `ChangeDependenciesV2` 입니다.** 실서버(R2026x HotFix 6)의 jar 와 MQL 로 확인했습니다. 그 밖의 서버 동작은 R2025x 기준입니다.
- 확인할 것은 [7 절](#7-확인-필요) 에 있습니다.

## 1. 한 줄 요약

Change Action(CA) 하나를 기준으로, 그 CA 와 **종속 관계로 이어진 CA · CO 들을 `depth` 단계까지 그래프로** ([3 절](#3-pid-로-연결-객체를-찾는-방법)) 돌려주는 API 입니다. OOTB 에서는 CA 상세 화면의 **"종속"** 탭(DataGridView)이 이 응답으로 그려집니다. 프로젝트에서 이름을 바꾼 메뉴(예: "연관 EC")도 같은 화면입니다.

## 2. 서버: 어디서 받는가

`.java` 원본은 없고 jar 안의 클래스로만 있습니다.

| 주소 부분 | 정의한 곳 |
| --- | --- |
| `/resources/changedependencies` | `PLMJChangeDependenciesWebService.jar` → `ChangeDependenciesWebServiceModeler` (`@ApplicationPath`) |
| `/services` | 같은 jar → `ChangeDependenciesWebService` (클래스의 `@Path`) |
| `/graph/{pid}` | 같은 클래스의 `getGrpah(request, pid, depth)` (`@GET`, 이름의 오타는 원본 그대로) |

- `depth`: `@QueryParam("depth")`, 기본값 `1`.
- `tenant`, `timestamp`: 서버 메서드는 받지 않습니다. 화면 공통 호출 함수가 모든 요청에 붙이는 값입니다 (5 절).
- `pid:` 접두사: **꼭 붙여야 합니다.** 없으면 서버가 오류를 돌려줍니다. 서버가 떼고 physicalid 로 씁니다. 응답의 `id` 도 `pid:` 가 붙어 나옵니다.
- 읽기 전용 트랜잭션으로 조회하고, 읽기 라이선스(`ENO_ECM_TP` 등)가 없으면 오류를 돌려줍니다.
- 실제 조회는 `IChangeDependenciesServices.retrieveGraphWithDepthFromId(context, pid, depth)` (`PLMJChangeDependenciesItf.jar`, 구현은 `PLMJChangeDependencies.jar`) 가 합니다.
- 표를 직접 읽고 쓰는 도구 class `ChangeDependenciesDBUtils` 의 메서드 설명은 [ChangeDependenciesDBUtils.md](./ChangeDependenciesDBUtils.md) 에 있습니다.

### 데이터가 저장된 곳

종속 관계는 relationship 이 아니라 **MQL flat table 의 행(row)** 으로 저장됩니다. 표 이름은 R2025x 가 `ChangeDependencies`, **R2026x 가 `ChangeDependenciesV2`** 입니다. flat table 은 type 이나 객체가 아니라 DB 안의 표 하나입니다. 행 하나가 연결 하나이고 값은 아래와 같습니다.

| 값 | 내용 |
| --- | --- |
| `rowuuid` | 연결 id (응답의 연결 `id`, 삭제 API 의 `linkId`) |
| `fromPhysicalId` · `toPhysicalId` | 연결의 양 끝 |
| `type` | 연결 종류 (아래 표) |
| `userDefine` | 사용자가 직접 만든 연결이면 1 |
| `consumed` | 이미 소비된 연결이면 1 |
| `twinRowId` | 짝이 되는 연결 |

| 연결 종류(`type`) | 응답 키 | 화면 이름(ko) |
| --- | --- | --- |
| `prerequisite` | `prereq` | 종속 |
| `corequisite` | `coreq` | 공통 종속 |
| `independency` | `indep` | |
| `chgdecomposition` | `chgdecomposition` | |
| `stacking` | `stacking` | |
| `flowdownFrom` | `flowdownFrom` | |
| `group` | `group` | 그룹 종속 |

### 같은 클래스의 다른 API

모두 `/resources/changedependencies/services` 아래입니다.

| 메서드 | 주소 | 하는 일 |
| --- | --- | --- |
| GET | `/graph/{pid}?depth=` | 이 메모의 API |
| GET | `/graph/access/{pid}` | 현재 사용자가 이 객체의 종속 그래프를 편집할 수 있는지 (항목별 `"true"` / `"false"`) |
| GET | `/levelizedGraph/{pid}` | 기준 객체에서 앞 · 뒤 방향으로 단계(level)를 나눈 그래프 |
| GET | `/stacking/{fromId}/{toId}` | stacking 에 필요한 요소 |
| PUT | `/create` | 연결 만들기 (본문 JSON) |
| PUT | `/remove/{linkId}` | 연결 지우기 |

## 3. pid 로 연결 객체를 찾는 방법

relationship 을 expand 하지 않습니다. flat table(R2026x 는 `ChangeDependenciesV2`)에서 **기준 객체가 from 이나 to 에 들어 있는 행** 을 찾고, 반대쪽 끝 객체를 모으는 일을 `depth` 번 되풀이합니다.

1. 찾을 목록을 `[기준 physicalid]` 로 시작합니다 (`pid:` 를 뗀 값).
2. 목록의 id 가 **from 이든 to 이든** 걸린 행을 **연결 종류와 상관없이** 모두 가져옵니다. 목록이 500 개를 넘으면 500 개씩 나눠 조회합니다. 조회는 관리자 권한(`pushContext`)으로 합니다.

   ```
   query flattablerow ChangeDependenciesV2
     where "column[fromPhysicalId] matchlist '<id1>,<id2>' ',' OR column[toPhysicalId] matchlist '<id1>,<id2>' ','"
     select column[fromPhysicalId] column[toPhysicalId] column[type] column[userDefine] column[consumed] column[twinRowId] column[modified].generic
     dump |
   ```

3. 행의 양 끝 중 **처음 보는 객체** 를 그래프에 넣고 다음 목록에 넣습니다. 이미 본 객체는 다시 찾지 않습니다.
4. 행의 종류가 `group` 이면, 같은 to 를 가리키는 다른 `group` 행(`column[toPhysicalId]=='<to>'`)도 찾습니다. 그 행들의 from 객체, 즉 같은 묶음의 다른 변경도 그래프와 다음 목록에 넣습니다.
5. `depth` 를 1 줄이고 2 로 돌아갑니다. 다음 목록이 비면 멈춥니다. **`depth=0` 이면 끝까지** 따라갑니다.
6. 모인 객체들의 정보를 **현재 사용자 권한으로** 한 번에 읽습니다. 읽을 권한이 없는 값은 `#DENIED!` 로 옵니다.
   - 읽는 값: `exists`, `physicalid`, `type`, `name`, `current`, `owner`, `policy`, Synopsis, Title, `attribute[Change.Completion Date Due]`, CO · CA 하위 type 여부

그래서 화면이 부르는 `depth=1` 의 결과는 아래와 같습니다.

- 기준 CA 와 **직접** 연결된 객체입니다. 방향은 상관없습니다(기준이 기다리는 것 + 기준을 기다리는 것).
- 연결 종류 7가지를 모두 포함합니다.
- 기준 CA 가 `group` 으로 묶여 있으면 같은 묶음의 다른 변경도 들어옵니다.
- 상대가 다시 다른 객체와 연결된 것(2 단계)은 들어오지 않습니다.

### coreq(공통 종속)는 양쪽에 다 적힘

- `prereq` 등 다른 종류는 연결을 from 쪽 요소에만 적습니다.
- `coreq` 는 연결 하나를 **양쪽 요소 모두에** 적고, 각 요소의 `toId` 에 **상대편** 을 넣습니다. 행에 저장된 from · to 방향은 응답에서 의미가 없습니다.
- 그래서 기준 CA 의 `coreq` 에는 공통 종속으로 묶인 상대 CA 가 전부 나옵니다. 화면은 상위 · 하위 양쪽에서 `coreq` 를 읽어 "공통 종속" 줄로 그립니다.
- 공통 종속인지는 행의 `column[type]` 이 `corequisite` 인지로 압니다.

## 4. MQL 로 직접 보기

R2026x HotFix 6 실서버에서 creator 로 실행해 행이 나온 형태입니다. `<pid>` 에는 `pid:` 를 뗀 physicalid 를 넣습니다.

```
query flattablerow ChangeDependenciesV2 where "column[fromPhysicalId] matchlist '<pid>' ',' OR column[toPhysicalId] matchlist '<pid>' ','" select column[fromPhysicalId] column[toPhysicalId] column[type] dump |;
```

- `dump |`: 한 행을 한 줄로, 값 사이를 `|` 로 구분해 출력합니다. 서버 코드는 `dump #` 를 쓰지만 `#` 를 인자로 따로 넘깁니다. **mql 에 직접 칠 때 `#` 는 주석 시작** 이라 `#;` 이 지워지고 문장이 끝나지 않으니 다른 문자를 씁니다.
- 표 목록 · 정의: `list flattabletype;`, `print flattabletype ChangeDependenciesV2;` (ftcolumn 이 열 정의, 아래에 인덱스). 키워드는 `flattabletype` 입니다. `flattable` 만 쓰면 "Ambiguous keyword" 오류가 납니다.
- 어떤 표를 쓰는지는 `PLMJChangeDependencies.jar` 의 `ChangeDependenciesDBUtils` 에서 `query flattablerow` 문자열을 찾으면 보입니다.

막혔던 것:

| 증상 | 원인 |
| --- | --- |
| `ChangeDependencies` 로 조회하면 0건 | R2026x 는 `ChangeDependenciesV2` 를 씀. 옛 표도 목록에는 있음 |
| 다음 명령이 "Keyword 'query' not expected" · "Keyword 'list' not expected" | 앞 문장의 `dump #;` 에서 `#` 뒤가 주석이 되어 `;` 까지 사라짐. 앞 문장이 안 끝나 다음 명령이 이어 붙음. `dump |` 로 해결 |

## 5. 화면: 누가 부르는가

| 모듈 | 함수 | 부르는 주소 |
| --- | --- | --- |
| `DS/ENOChgServices/scripts/services/ChgDependencyServices` | `getCADependencies(id)` | `graph/<id>?depth=1` |
| 같은 모듈 | `getDependUserAccess(id)` | `graph/access/<id>` |
| `DS/XSRCommonComponents/utils/ChangeServiceProvider` | `getChangeActionForAnID(id)` | `graph/pid:<id>` (depth 없음, 첫 요소의 상태 이름 `currentNLS` 만 씀) |

- `ChgDependencyServices` 는 `ChgInfraService.makeWSCall` 로 호출합니다. 이 함수가 주소 끝에 `tenant=<테넌트>&timestamp=<new Date().getTime()>` 를 붙입니다. 질문의 주소 모양(`?depth=1&tenant=…&timestamp=…`)이 이 경로입니다.
- `getCADependencies` 에 넘기는 `id` 는 이미 `pid:<physicalid>` 모양입니다.
- `getCADependencies` 를 부르는 곳은 `DS/ENOChangeActionUX/scripts/Models/CADependencyModel` 하나뿐입니다.

### "종속" 탭이 그려지는 순서

1. `CADependencyModel.fetch(id)` 가 `getDependUserAccess` 와 `getCADependencies` 를 함께 부릅니다.
2. 응답 `elements` 의 아이콘 · 정책을 `ChgIDCardCommonServices.getAdditionObjectInfo` 로, 소유자 전체 이름을 `getDependencyOwnerFullName` 으로 채웁니다.
3. `CADependencyGridController` 가 둘로 나눕니다.
   - **상위(upstream)**: 기준 CA 자신의 `prereq` · `coreq` 가 가리키는 요소. 기준 CA 가 기다리는 변경입니다.
   - **하위(downstream)**: 다른 요소의 `prereq` · `coreq` 중 기준 CA 를 가리키는 것. 기준 CA 를 기다리는 변경입니다.
4. `DS/ENOChangeActionUX/scripts/Views/CADependenciesGridView` 가 `DS/DataGridView/DataGridView` 로 표시합니다.

## 6. 응답 모양

키 이름은 서버 상수와 화면 코드에서 확인했습니다. 값은 예시입니다.

```json
{
  "originid": "pid:AAAA...",
  "elements": [
    {
      "id": "pid:AAAA...",
      "type": "Change Action",
      "typeNLS": "Change Action",
      "name": "CA-00000001",
      "title": "...",
      "current": "In Work",
      "currentNLS": "작업 중",
      "owner": "user1",
      "duedate": "...",
      "prereq": [{ "id": "<연결 id>", "toId": "pid:BBBB...", "userDefine": true, "consumed": false, "twinId": "" }],
      "coreq": []
    },
    { "id": "pid:BBBB...", "...": "..." }
  ]
}
```

- `originid`: 기준 CA. `elements` 에 기준 CA 도 들어 있습니다.
- 연결은 `elements` 안의 각 요소에 종류별 배열(`prereq`, `coreq`, `indep`, `chgdecomposition`, `stacking`, `flowdownFrom`, `group`)로 붙습니다. `toId` 가 상대 요소의 `id` 입니다.

## 7. 확인 필요

- 실서버 응답에서 연결이 없는 종류의 빈 배열이 키째 빠지는지.
- 4 절의 MQL 결과가 화면의 종속 목록과 같은지, 일반 사용자 권한으로도 행이 보이는지.
- R2026x 서버의 조회 방법(3 절)이 R2025x 와 같은지. 표 이름 말고는 R2026x jar 로 확인하지 않았습니다.
