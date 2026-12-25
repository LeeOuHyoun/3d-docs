# 변경 <Badge type="info" text="원본 분석" />

변경은 객체 셋으로 나뉩니다. `Change Request`(CR) 는 요청, `Change Order`(CO) 는 묶음, `Change Action`(CA) 은 부품을 실제로 고치고 릴리스하는 작업입니다. 대상 부품은 변경에 직접 이어지지 않습니다. CA 아래에 생기는 작은 객체가 [경로(path)](/data-model/path) 로 부품을 가리킵니다.

예전 자료의 `Change Affected Item`, `Implemented Item`, `Affected Item` 관계로 찾으면 지금 화면의 값이 나오지 않습니다. 무엇으로 바뀌었는지는 [옛 구조와 새 구조](#옛-구조와-새-구조) 에 있습니다.

단추를 누를 때 바뀌는 것은 [변경: 단추를 누르면](/data-model/change-actions), 찾고 뽑는 문장은 [변경: 쿼리와 JPO](/data-model/change-queries) 에 있습니다.

## 한눈에

**변경끼리, 사람, 결재선.** CO 와 CA 는 결재선을 따로 가집니다.

```model
Change Request @ 1,1 요청 (CR)
Change Analysis @ 1,4 영향 분석
Change Order @ 2,1 묶음 (CO)
Change Action @ 2,4 작업 (CA)
CO 결재선 @ 3,1 Route
조정자 @ 3,2 Person
CA 결재선 @ 3,4 Route
담당자, 승인자 @ 3,5 Person
Change Request -> Change Order : Change Implementation
Change Request -> Change Analysis : Change Analysis
Change Analysis -> Change Action : Change Implementation
Change Order -> Change Action : Change Action
Change Order -> CO 결재선 : Object Route
Change Order -> 조정자 : Change Coordinator
Change Action -> CA 결재선 : Object Route
Change Action -> 담당자, 승인자 : Technical Assignee, Change Reviewer
```

**CA 와 대상 부품.** 실선은 관계, 점선은 경로입니다.

```model
Change Action @ 1,3 작업 (CA)
제안 @ 2,1 Proposed Activity
활동 @ 2,3 Proposed Activity
실제 @ 2,5 Realized Activity
대상 부품 @ 3,2 바꾸겠다고 올린 것
고친 부품 @ 3,4 실제로 고친 것
결과 @ 3,6 새 리비전, 새 연결
Change Action -> 제안 : Proposed Activities
제안 -> 활동 : Proposed Activities
Change Action -> 실제 : Realized Activities
제안 ~> 대상 부품 : Proposed Activity.Where
활동 ~> 대상 부품 : Proposed Activity.What
실제 ~> 고친 부품 : Realized Activity.Where
실제 ~> 결과 : Realized Activity.After
```

- **CA 를 펼쳐도 부품은 안 나옵니다.** `expand bus` 는 관계만 따라가므로 `Proposed Activity`, `Realized Activity` 까지만 나옵니다. 거기서 부품은 경로로 읽습니다.
- **제안은 계획, 실제는 기록입니다.** 제안(화면 이름 제안된 변경)은 사람이 넣습니다. 실제(화면 이름 실현된 변경, 구현된 변경)는 변경 아래에서 고칠 때 저절로 생깁니다. 같은 부품이 한쪽에만 있을 수 있습니다.
- **제안은 두 층입니다.** 위층은 대상과 리비전(지금 것 그대로, 새 리비전)을, 아래층은 활동(수정, 릴리스, 폐기)을 담습니다. 두 층 모두 타입이 `Proposed Activity`, 관계가 `Proposed Activities` 입니다.
- **`Approved`(승인됨) 는 릴리스가 아닙니다.** 대상 부품은 CA 가 `Complete`(완료됨) 가 될 때 릴리스됩니다.
- **CO 에 든 CA 는 혼자 완료되지 않습니다.** 같은 CO 에 든 변경이 모두 승인되고 CO 도 승인되어야 함께 완료됩니다.
- **CA 의 제목은 `Title` 이 아니라 `Synopsis` 입니다.** CR 과 CO 의 제목은 `Title` 입니다.

## 타입

| 타입 | 화면 이름 | 무엇인가 | 정책 |
| --- | --- | --- | --- |
| `Change Request` | Change Request | 바꿔 달라는 요청. 영향 받은 아이템을 올리고 영향을 분석함 | `Request For Change` |
| `Change Order` | Change Order | CA 와 하위 CO 를 묶어 함께 승인하고 완료 | `Fast track Change` |
| `Change Action` | Change Action | 부품을 고치고 릴리스하는 작업 | `Change Action` |
| `Change Analysis` | Impact Analysis / 영향 분석 | CR 의 영향을 따진 결과 | `Change Analysis` |
| `Proposed Activity` | 제안된 변경 | 무엇을 할지 적은 것. 제안과 그 활동 | `Proposed Activity` |
| `Realized Activity` | 실현된 변경 | 실제로 한 일의 기록 | `Realized Activity` |

- **같은 이름이 여러 곳에 쓰입니다.** `Change Action` 은 타입, 정책, 관계의 이름입니다. `to[Change Action]` 은 타입이 아니라 CO 와 CA 를 잇는 **관계** 입니다.
- 취소한 변경은 정책이 `Cancelled` 로 바뀝니다. `policy == 'Change Action'` 으로 거르면 취소한 것이 빠집니다.
- CA 여러 개를 한 덩어리로 다루는 `Change Action Group`(변경 그룹)도 있습니다. 설정 `CHG_CHANGE_GROUP` 을 켠 서버에서만 씁니다.

## 관계

**변경끼리**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Change Action` | `Change Order` | `Change Action` | CO 에 든 CA. CA 하나에 CO 는 하나 |
| `Change Breakdown` | `Change Order` | `Change Order` | 하위 CO |
| `Change Implementation` | `Change Request`, `Change Analysis` | `Change Order`, `Change Action` | 요청을 실행하는 변경 |
| `Change Analysis` | `Change Request` | `Change Analysis` | 요청의 영향 분석 |
| `Change Request Decomposition` | `Change Request` | `Change Request` | 하위 CR |
| `Resolved To` | `Issue` | 변경 | 이 변경으로 해결하는 [이슈](/data-model/issue) |

**사람.** 모두 변경에서 나가는 연결입니다. 사용자 그룹을 넣으면 끝이 `Group Proxy` 이고, 구성원은 거기서 `from[Group Member].to.name` 으로 봅니다.

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Technical Assignee` | CR, CO, CA, 영향 분석 | `Person`, `Group Proxy` | 담당자. CA 에서는 변경 아래에서 고칠 수 있는 사람 |
| `Change Reviewer` | CA | `Person` | 승인자 |
| `Change Coordinator` | CR, CO | `Person`, `Group Proxy` | 변경 조정자. CA 에는 없고 CO 의 조정자를 따름 |
| `Change Follower` | CR, CO, CA | `Person`, `Group Proxy` | 업무 관련자 |

**대상과 그 밖**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Proposed Activities` | `Change Action` | `Proposed Activity` | 제안 |
| `Proposed Activities` | `Proposed Activity` | `Proposed Activity` | 그 제안의 활동 |
| `Realized Activities` | `Change Action` | `Realized Activity` | 실제로 한 일 |
| `Object Route` | CR, CO, CA | `Route`, `Route Template` | [결재선](/data-model/route), 미리 붙여 둔 결재선 템플릿 |
| `Reported Against Change` | CR, CO | 부품 등 | 보고 대상. 변경을 낸 까닭이 된 객체 |
| `Related Item` | CA | 문서 등 | 참조. 예전에 붙인 것은 `Reference Document` 로 남아 있을 수 있음 |
| `Reference Document` | CR, CO | 문서 | 참조 |

**경로로 저장된 것** ([경로](/data-model/path))

| 경로 | 주인 | 가리키는 것 |
| --- | --- | --- |
| `Proposed Activity.Where` | 제안 (CA 바로 아래의 `Proposed Activity`) | 대상 객체 |
| `Proposed Activity.What` | 활동 (제안 아래의 `Proposed Activity`) | 상태를 바꿀 객체 |
| `Realized Activity.Where` | `Realized Activity` | 고친 객체 |
| `Realized Activity.After` | `Realized Activity` | 고친 뒤의 것. 새 리비전이나 새 연결 |
| `Realized Activity.Before` | `Realized Activity` | 고치기 전의 것 |
| `Change Request.Affected Item` | `Change Request` | 영향 받은 아이템 |
| `Abstract Change Analysis.Impact Basis` | `Change Analysis` | 분석 기준 |
| `Abstract Change Analysis.Impacted Item` | `Change Analysis` | 영향 |

**select 로 따라가기**

| 시작 | 가고 싶은 곳 | select |
| --- | --- | --- |
| CA | CO | `to[Change Action].from[Change Order].name` |
| CA, CO | CR | `to[Change Implementation].from[Change Request].name` |
| CA, CO | 영향 분석을 거친 CR | `to[Change Implementation].from[Abstract Change Analysis].to[Change Analysis].from.name` |
| CO | 든 CA | `from[Change Action].to.name` |
| CO | 상위 CO | `to[Change Breakdown].from.name` |
| CR | 실행하는 변경 | `from[Change Implementation].to.name` |
| 변경 | 담당자 | `from[Technical Assignee].to.name` |
| 변경 | 결재 | `from[Object Route].to.name` |
| CA | 제안한 대상 | `from[Proposed Activities].to.paths[Proposed Activity.Where].path.element[0].physicalid` |
| CA | 상태를 바꿀 대상 | `from[Proposed Activities].to.from[Proposed Activities].to.paths[Proposed Activity.What].path.element[0].physicalid` |
| CA | 고친 객체 | `from[Realized Activities].to.paths[Realized Activity.Where].path.element[0].physicalid` |

경로에서는 물리 id 까지만 나옵니다. 이름과 상태는 그 id 로 객체를 다시 읽습니다.

### 묶음과 종속

함께 완료할 변경과 먼저 끝나야 하는 변경은 `ChangeDependencies` 라는 표(flat table)에도 한 줄씩 적힙니다. 승인과 완료를 검사할 때 이 표를 봅니다.

| `type` | `fromPhysicalId` | `toPhysicalId` | 뜻 |
| --- | --- | --- | --- |
| `chgdecomposition` | CO | CA, 하위 CO | 묶음. CO 가 완료될 때 함께 완료 |
| `prerequisite` | 이 변경 | 먼저 끝나야 하는 변경 | 종속. 그 변경이 `Approved` 이상이어야 이 변경이 진행됨 |
| `corequisite` | 한쪽 변경 | 다른 쪽 변경 | 상호 종속. 다른 쪽도 `In Approval` 이상이어야 진행됨 |

예전의 `Prerequisite` 관계는 이제 쓰지 않습니다. 표를 읽는 문장은 [변경이 완료로 안 넘어갈 때](/data-model/change-queries#변경이-완료로-안-넘어갈-때) 에 있습니다.

## 옛 구조와 새 구조

예전 자료나 소스를 보고 찾다가 막혔다면 이 표에서 지금 볼 곳을 찾습니다.

| 예전 이름 | 예전 뜻 | 지금 볼 곳 |
| --- | --- | --- |
| `Change Affected Item` 관계 | CA → 바꿀 대상 | `Proposed Activities` 관계 다음에 경로 `Proposed Activity.Where` |
| `Implemented Item` 관계 | CA → 바꾼 결과 | `Realized Activities` 관계 다음에 경로 `Realized Activity.Where`, `Realized Activity.After` |
| `Affected Item` 관계 | `ECO`, `ECR` → 부품 | CR, CO, CA 에는 없음. `ECO`, `ECR` 은 더 예전의 다른 타입 |
| `Candidate Affected Item` 관계 | CR, CO → 후보 | 경로 `Change Request.Affected Item` |
| `Requested Change` 속성(`For Release` 등) | 대상마다 할 일 | 활동의 [Proposed Operation](#속성) 속성 |
| `Change Order` 관계, `Change Action` 관계 | CR → CO, CR → CA | 둘 다 `Change Implementation` |
| `Impact Analysis` 관계 | 변경 → 영향 분석 | CR 에서 `Change Analysis` 관계 |
| `Formal Change` 정책 | CO 의 정책 | `Fast track Change` |
| `Change Request` 정책 | CR 의 정책 | `Request For Change` |
| `Estimated Completion Date`, `Actual Completion Date` 등 | 날짜 | `Change.Completion Date Estimated`, `Change.Completion Date Actual` 등 |

- `emxECPart` 같은 OOTB JPO 에도 옛 관계를 읽는 코드가 남아 있습니다. 소스에 보인다고 지금 그 관계에 저장되는 것은 아닙니다.
- 새 구조로 옮기지 않은 변경은 옛 정책과 옛 관계를 그대로 가집니다. 이미 완료, 구현된 `Formal Change` 는 옮기는 대상이 아니라서 옛 모양으로 남습니다.
- 상태 이름도 바뀌었습니다. 옛 CO 의 `Propose`, `Prepare`, `In Review` 는 `Prepare` 로 옮겨집니다. 옛 CR 의 `Create` 는 `Prepare`, `Evaluate` 는 `In Work`, `In Review` 는 `In Approval`, `In Process CO` 는 `Approved` 로 옮겨집니다.

## 속성

**변경 객체**

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Synopsis` | CA 의 제목 | |
| `Title` | CR, CO, 영향 분석의 제목 | |
| `Severity` | 심각도 | `Low` 낮음, `Medium` 보통, `High` 높음 |
| `Change.Completion Date Due` | 완료 기한 | 날짜 |
| `Change.Start Date Estimated`, `Change.Completion Date Estimated` | 계획된 시작일, 완료일 | 날짜 |
| `Change.Start Date Actual`, `Change.Completion Date Actual` | 실제 시작일, 완료일 | 날짜. 상태가 바뀔 때 저절로 들어감 |
| `Reason For Cancel` | 취소한 까닭 | |
| `CA Completion Exception` | CO 와 따로 완료할 CA 의 표시. 비었으면 함께 완료 | `Preprocess` CO 보다 먼저, `Postprocess` 승인 전이어도 CO 를 막지 않고 나중에 ([언제 완료되나](/data-model/change-actions#완료와-릴리스)) |

**`Proposed Activity`**

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Proposed Operation` | 무엇을 할지 | 아래 표 |
| `Proposed Activity Status` | 진행 | `Not Started` 시작되지 않음, `Started` 시작됨, `Partial` 부분, `Complete` 완료, `Rejected` 거부됨, `Ignored` 무시됨 |
| `Reason for Change` | 변경 이유 | |

`Proposed Operation` 은 동작 이름으로 시작하고, 뒤에 인자가 붙기도 합니다.

| 시작하는 글자 | 층 | 뜻 |
| --- | --- | --- |
| `None` | 제안 | 지금 리비전 그대로. 할 일은 아래 활동에 있음 |
| `NewVersion`, `NewMinorVersion` | 제안 | 새 리비전, 새 마이너 리비전 |
| `NewEvolution` | 제안 | 새 브랜치 |
| `Modify` | 활동 | 수정 |
| `ChangeStatus` | 활동 | 상태 변경. 화면 이름은 성숙도 변경 |

`ChangeStatus` 뒤의 목표는 Base64 로 적혀 있습니다. 릴리스하기로 한 활동의 값은 `ChangeStatus bo0 strUmVsZWFzZQ==` 입니다.

| 목표 | 값에 든 글자 | 뜻 |
| --- | --- | --- |
| `Release` | `UmVsZWFzZQ==` | 릴리스 |
| `Obsolete` | `T2Jzb2xldGU=` | 폐기 |
| `Restore` | `UmVzdG9yZQ==` | 폐기한 것을 다시 릴리스 |

**`Realized Activity`**

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Realized Activity Status` | 이 기록이 어떻게 됐나 | `Pending` 처음, `Approved` 승인됨, `Rejected` 거부됨, `Transferred` 다른 변경으로 옮김 |
| `Operation Summary` | 한 일 | `Add`, `Modify`, `NewVersion`, `Replace`, `Cut` 등 |

**변경이 잡은 객체.** 부품 쪽에 붙는 표시입니다. 화면 이름은 변경 필수입니다.

| `interface[Change Control]` | `attribute[Change Id]` | 뜻 |
| --- | --- | --- |
| `FALSE` | | 변경이 필요 없는 객체 |
| `TRUE` | 비어 있음 | 변경 필수. 변경 아래에서만 개정할 수 있음. 지금 잡은 변경은 없음 |
| `TRUE` | CA(또는 변경 그룹)의 물리 id | 그 변경이 잡고 있음 |

- 변경이 완료되면 `Change Id` 만 비고 `Change Control` 은 남습니다. 다음에 고칠 때도 변경이 필요합니다.
- 실제 제품은 `PLMReference.V_AuthorityControl`, `Part` 는 `Change Controlled` 속성도 함께 `TRUE` 가 됩니다.
- 구성된(configured) 제품은 변경 아래에서 고쳐도 `Change Id` 가 비어 있습니다. 옵션으로 변형을 나누는 제품 구조를 말합니다.
- 인터페이스 `Change Control Skipped` 가 붙은 객체는 변경 제어를 건너뜁니다.

## 상태

CR, CO, CA 의 상태 이름은 거의 같지만 **실제 이름과 화면 이름이 다른 것이 둘** 있습니다. `Prepare` 는 화면에서 초안, `Complete` 는 완료됨입니다.

**CA** (정책 `Change Action`)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 갈 때 도는 것 |
| --- | --- | --- | --- |
| `Prepare` | Draft / 초안 | 대상과 사람을 정함 | 새 리비전 제안이면 개정하고, 릴리스할 대상을 잡음 |
| `In Work` | In Work / 작업 중 | 변경 아래에서 고침 | 대상이 모두 동결인지 검사하고 결재선을 만듦 |
| `In Approval` | In Approval / 승인 중 | 결재를 받음 | 결재가 끝나면 저절로 올라감. 대상을 승인 상태로 올림 |
| `Approved` | Approved / 승인됨 | 완료를 기다림. **아직 릴리스 전** | CO 가 없으면 저절로, 있으면 CO 와 함께 올라감. 대상을 릴리스함 |
| `Complete` | Completed / 완료됨 | 대상까지 릴리스됨 | |

**CO** (정책 `Fast track Change`)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 갈 때 도는 것 |
| --- | --- | --- | --- |
| `Prepare` | Draft / 초안 | CA 를 모음 | 실제 시작일이 들어감 |
| `In Work` | In Work / 작업 중 | 든 CA 를 진행함. CA 를 승인에 올리려면 CO 가 이 상태여야 함 | 든 변경이 모두 승인되면 저절로 올라감. 결재선을 만듦 |
| `In Approval` | In Approval / 승인 중 | CO 의 결재를 받음 | 결재가 끝나면 저절로 올라감 |
| `Approved` | Approved / 승인됨 | 완료를 기다림 | 상위 CO 가 없으면 저절로 올라감. 든 변경을 모두 완료함 |
| `Complete` | Completed / 완료됨 | 든 변경까지 완료됨 | |
| `Implemented` | Implemented / 구현됨 | 완료 다음 단계 | |

**CR** (정책 `Request For Change`)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 갈 때 도는 것 |
| --- | --- | --- | --- |
| `Prepare` | Draft / 초안 | 영향 받은 아이템을 올림 | 실제 시작일이 들어감 |
| `In Work` | In Work / 작업 중 | 영향을 분석함 | 세부 분석이면 영향 받은 아이템이 모두 분석에 들었는지 검사하고, 결재선을 만듦 |
| `In Approval` | In Approval / 승인 중 | 요청의 결재를 받음 | 설정을 켰으면 승인되면서 CO 를 만듦 |
| `Approved` | Approved / 승인됨 | 실행하는 CO, CA 를 진행함 | 실행하는 변경이 모두 완료, 취소인지 검사 |
| `Complete` | Completed / 완료됨 | 실행하는 변경까지 끝남 | |

**영향 분석** (정책 `Change Analysis`) 은 `In Work` 작업 중, `In Approval` **동결**(화면 영어 이름 Frozen), `Complete` 완료됨 셋입니다.

**보류와 취소** 는 위 상태에 없습니다.

| | 저장되는 모양 | 찾는 조건 |
| --- | --- | --- |
| 보류 | 상태는 그대로 두고 인터페이스 `Change On Hold` 를 붙임 | `interface[Change On Hold] == TRUE` |
| 취소 | **정책이 `Cancelled` 로 바뀜.** 상태도 `Cancelled` | `policy == 'Cancelled'` |

## 설정

**`ECMConfig` 페이지.** 변경에 넣을 수 있는 타입과, 정책마다 어느 상태가 동결, 승인, 릴리스인지 적은 [page](/schema/api/admin-ui#page) 입니다. 새 정책을 만들었다면 여기에도 적어야 변경이 그 객체를 릴리스합니다.

| 이름 | 뜻 | 비어 있으면 |
| --- | --- | --- |
| `FROZEN` | 승인에 올리기 전에 되어 있어야 하는 상태 | 동결인지 검사하지 않음 |
| `APPROVE` | CA 가 승인될 때 올릴 상태 | 승인 때는 그대로 둠 |
| `RELEASE` | CA 가 완료될 때 올릴 상태 | 제안에 넣을 수 없고, 완료 때도 올리지 않음 |
| `OBSOLETE` | 폐기 활동이 올릴 상태 | 폐기 활동을 넣을 수 없고, 완료 때도 올리지 않음 |

예를 들면 이렇게 적혀 있습니다. 서버마다 고쳐 쓰므로 자기 서버의 값을 확인합니다 <Badge type="danger" text="검증 필요" />.

| 정책 | 동결 | 승인 | 릴리스 | 폐기 |
| --- | --- | --- | --- | --- |
| `EC Part` | `Review` | `Approved` | `Release` | `Obsolete` |
| `VPLM_SMB_Definition` (실제 제품) | `FROZEN` | 비어 있음 | `RELEASED` | `OBSOLETE` |

문서를 변경으로 릴리스하려면 문서의 정책(`Document Release` 등)도 여기에 적혀 있어야 합니다.

페이지에는 실제 상태 이름이 아니라 [심볼릭 이름](/schema/#심볼릭-이름) 이 적혀 있습니다. **심볼릭 이름만 보고 짐작하지 않습니다.** 실제 제품의 `FROZEN` 상태는 심볼릭 이름이 `state_Approved` 입니다. 아래 문장으로 맞춰 봅니다.

```text
print policy 'VPLM_SMB_Definition' select property.name property.value dump |;
```

**배포 설정 화면(Data Setup) 의 값.** [expression](/schema/api/admin-ui#expression) 으로 저장됩니다. 기본값은 이 화면이 처음에 보여 주는 값입니다. **서버에 그 expression 이 아예 없으면 기본값대로 돌지 않으므로**, [아래 문장](#내-서버에서-확인하기) 으로 이름이 있는지부터 봅니다.

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `DisableStandaloneCA` | 끔 | 켜면 CO 없는 CA 는 승인에 올리거나 완료할 수 없음 |
| `ECM_MandateChangeRequestOnChangeAction` | 끔 | 켜면 CR 에 이어지지 않은 CA 는 승인에 올리거나 완료할 수 없음 |
| `ECM_EnableRouteTemplateEnforcementForCA` | 끔 | 켜면 CA 에 결재선 템플릿이 꼭 있어야 함 |
| `ECM_AUTO_FREEZE_FOR_APPROVAL` | 끔 | 켜면 승인에 올릴 때 대상을 동결까지 올려 줌. 담당자가 한 명 이하일 때만 |
| `ChangeReviewerBaseline` | `OneLeader` | 승인자의 자격. `OneLeader` 승인자 한 명은 리더, `AllLeader` 모두 리더, `All` 승인자나 소유자 한 명이 리더, `Baseline` 대상마다 자격이 있는 사람 |
| `ChangeReviewerIgnoreOwner`, `ChangeReviewerIgnoreContributors`, `ChangeReviewerIgnoreCoordinator` | 끔 | 켜면 소유자, 담당자, 조정자는 위 자격을 따질 때 빠짐 |
| `EnableChangeActionDemoteOnRejection` | 끔 | 켜면 반려할 때 CA 를 내림. CO, CR 은 이름 가운데가 `ChangeOrder`, `ChangeRequest` |
| `EnableReviseChangeControlCheck` | 켬 | 변경 필수 객체는 변경 아래에서만 개정할 수 있음 |
| `EnableFullChangeControlRemoval` | 켬 | 변경을 취소할 때 변경 필수 표시까지 지움. 취소하는 사람에게 `ChangeControlRemovalLevel` 자격이 있을 때만 |
| `ChangeControlAddLevel`, `ChangeControlRemovalLevel` | `Access`, `Admin` | 변경 필수를 손으로 켤 수 있는 사람, 끌 수 있는 사람 |
| `EnableProposedChangeDefaultAsModify` | 끔 | 제안에 넣을 때 기본 활동을 수정으로 할지. 끄면 대상의 상태를 보고 정함 |
| `ECM_DefaultImplementingChangeOrderRequested` | 끔 | 켜면 CR 이 승인될 때 CO 를 만듦 |

**이름이 없을 때 코드가 하는 일**

| 키 | 하는 일 |
| --- | --- |
| `켬` 인 두 줄 | 꺼진 것으로 봄. 단, 문서 개정은 `EnableReviseChangeControlCheck` 를 켜진 것으로 봄 |
| `ChangeControlAddLevel`, `ChangeControlRemovalLevel` | 자격을 따지지 않음 |
| `DisableStandaloneCA`, `ChangeReviewerBaseline` | 읽는 문장이 `print expression` 이라 오류가 날 수 있음 <Badge type="danger" text="검증 필요" /> |
| 나머지 | 꺼진 것으로 봄. 표의 기본값과 같음 |

**자격 설정이 쓰이지 않는 서버.** `ChangeReviewerBaseline`, `EnableFullChangeControlRemoval`, `ChangeControlAddLevel`, `ChangeControlRemovalLevel` 은 로그인한 역할의 협업공간에 `SOLUTION` property 가 있고 그 값에 `Team` 이 들어 있을 때만 씁니다. 아니면 이 설정을 바꾸어도 달라지는 것이 없습니다. 승인자의 자격은 `ECMConfig` 에 적힌 승인자 역할로 봅니다.

```text
print role '역할이름' select project.property[SOLUTION].value dump;
```

## 내 서버에서 확인하기

| 보고 싶은 것 | 문장 |
| --- | --- |
| 관계의 양쪽 타입 | <code>print relationship 'Proposed Activities' select fromtype totype dump &#124;;</code> |
| 이 서버의 변경 경로 | `list pathtype 'Proposed Activity*';`, `list pathtype 'Realized Activity*';` |
| 정책의 상태 | <code>print policy 'Change Action' select state dump &#124;;</code> |
| 상태에 걸린 트리거 | <code>print policy 'Change Action' select state[In Work].trigger dump &#124;;</code> |
| 정책마다 동결, 승인, 릴리스 상태 | <code>print page 'ECMConfig' select content dump &#124; output 'C:/work/ECMConfig.xml';</code> |
| 설정 하나 | `list expression 'DisableStandaloneCA' select value dump;` |
| 설정 모두 | <code>list expression 'ECM*' select name value dump &#124;;</code> |
| 옛 구조가 남은 CA | <code>temp query bus 'Change Action' * * where "from[Change Affected Item] == TRUE" select id current dump &#124;;</code> |
| 옛 정책이 남은 CO | <code>temp query bus 'Change Order' * * where "policy == 'Formal Change'" select id current dump &#124;;</code> |

트리거가 부르는 JPO 는 [트리거 등록 확인](/trigger/register#_5-확인하기) 의 방법으로 찾습니다. 위 상태 표의 마지막 칸이 이 서버에서도 그대로인지는 이 결과로 맞춰 봅니다.
