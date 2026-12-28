# 변경 <Badge type="info" text="원본 분석" />

변경은 부품이나 문서를 고칠 때 **무엇을 왜 바꾸는지 남기고, 승인을 받아 릴리스하는 업무** 입니다. 변경을 나타내는 객체는 세 가지입니다.

- CR(`Change Request`, 변경 요청): 무엇을 왜 바꿔야 하는지 검토해 달라는 요청입니다.
- CO(`Change Order`, 변경 지시): 승인된 변경을 여러 CA 로 나누어 함께 진행하는 지시입니다.
- CA(`Change Action`, 변경 실행): 부품이나 문서 같은 대상을 실제로 고치고 릴리스하는 작업입니다. 대상을 폐기할 때도 씁니다.

셋을 항상 모두 만드는 것은 아닙니다. 서버 설정으로 막지 않았다면 CR 과 CO 없이 CA 만 만들어 진행할 수도 있습니다. 아래에서 "변경" 은 CR, CO, CA 를 함께 가리키고, "부품" 은 변경의 대상을 대표로 적은 말입니다.

대상 부품은 변경에 관계로 연결되어 있지 않고, [경로(path)](/data-model/path) 로 저장되어 있습니다. CR 의 대상은 CR 객체가 직접 가리킵니다. CA 의 대상은 CA 에 속한 객체인 `Proposed Activity`, `Realized Activity` 가 가리킵니다.

예전 자료의 `Change Affected Item`, `Implemented Item`, `Affected Item` 관계로 찾으면 지금 화면의 값이 나오지 않습니다. 무엇으로 바뀌었는지는 [옛 구조와 새 구조](#옛-구조와-새-구조) 에 있습니다.

버튼을 누를 때 바뀌는 데이터는 [변경: 동작별 데이터 변화](/data-model/change-actions), 찾는 문장은 [변경: 쿼리와 JPO](/data-model/change-queries) 에 있습니다.

## 한눈에 보기

**변경끼리, 사람, 결재선.** CR, CO, CA 는 결재선을 따로 가집니다. CR 의 사람과 결재선은 그림에서 뺐습니다.

```model
Change Request @ 1,1 변경 요청 (CR)
Change Analysis @ 1,4 영향 분석
Change Order @ 2,1 변경 지시 (CO)
Change Action @ 2,4 변경 실행 (CA)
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
Change Action @ 1,3 변경 실행 (CA)
제안된 변경 @ 2,1 Proposed Activity
활동 @ 2,3 Proposed Activity
실현된 변경 @ 2,5 Realized Activity
대상 부품 @ 3,2 제안에 등록한 객체
고친 부품 @ 3,4 실제로 고친 객체
결과 @ 3,6 새 리비전, 새 연결
Change Action -> 제안된 변경 : Proposed Activities
제안된 변경 -> 활동 : Proposed Activities
Change Action -> 실현된 변경 : Realized Activities
제안된 변경 ~> 대상 부품 : Proposed Activity.Where
활동 ~> 대상 부품 : Proposed Activity.What
실현된 변경 ~> 고친 부품 : Realized Activity.Where
실현된 변경 ~> 결과 : Realized Activity.After
```

- **CA 를 전개해도 대상 부품은 나오지 않습니다.** `expand bus` 는 관계만 따라가므로 `Proposed Activity`, `Realized Activity` 까지만 나옵니다. 부품은 이 두 객체의 경로에서 읽습니다.
- **제안된 변경은 계획이고, 실현된 변경은 기록입니다.** 제안된 변경은 사람이 등록합니다. 실현된 변경(화면에 따라 '구현된 변경' 으로도 나옴)은 **변경 컨텍스트로 작업**(Work Under)할 때, 곧 작업할 CA 를 먼저 골라 두고 부품을 고칠 때 자동으로 생깁니다. 그래서 같은 부품이 어느 한쪽에만 있을 수 있습니다.
- **제안된 변경은 두 단계로 저장됩니다.** 위 단계는 대상과 리비전(지금 리비전을 그대로 쓸지, 새 리비전을 만들지)을, 아래 단계는 대상에 할 일(수정, 릴리스, 폐기)을 담습니다. 아래 단계를 **활동** 이라고 부릅니다. 두 단계 모두 타입이 `Proposed Activity`, 관계가 `Proposed Activities` 입니다.
- **`Approved`(승인됨) 는 릴리스가 아닙니다.** 대상 부품은 CA 가 `Complete`(완료됨) 가 될 때 릴리스됩니다.
- **CO 에 속한 CA 는 보통 혼자 완료되지 않습니다.** 같은 CO 에 속한 변경이 모두 승인되고 CO 도 승인되어야 함께 완료됩니다. `CA Completion Exception` 속성으로 따로 완료하게 한 CA 만 예외입니다.
- **CA 의 제목은 `Title` 이 아니라 `Synopsis` 입니다.** CR 과 CO 의 제목은 `Title` 입니다.

## 타입

| 타입 | 화면 이름 | 설명 | 정책 |
| --- | --- | --- | --- |
| `Change Request` | Change Request | CR(변경 요청). 무엇을 왜 바꿔야 하는지 검토해 달라는 요청. 영향 받은 아이템을 등록하고 영향을 분석함 | `Request For Change` |
| `Change Order` | Change Order | CO(변경 지시). 승인된 변경을 여러 CA 와 하위 CO 로 나누어 진행하는 지시. 승인은 저마다 받고, 완료는 함께 함 | `Fast track Change` |
| `Change Action` | Change Action | CA(변경 실행). 부품이나 문서 같은 대상을 실제로 고치고 릴리스하거나 폐기하는 작업 | `Change Action` |
| `Change Analysis` | Impact Analysis / 영향 분석 | CR 의 요청대로 바꾸면 무엇이 영향을 받는지 검토한 결과 | `Change Analysis` |
| `Proposed Activity` | 제안된 변경 | CA 로 어떤 대상을 어떻게 바꿀지 적은 계획. 그 아래의 활동도 같은 타입 | `Proposed Activity` |
| `Realized Activity` | 실현된 변경 | CA 로 실제로 바꾼 것의 기록 | `Realized Activity` |

- **같은 이름이 여러 곳에 쓰입니다.** `Change Action` 은 타입의 이름이면서 정책과 관계의 이름이기도 합니다. `to[Change Action]` 은 타입이 아니라 CO 와 CA 를 연결하는 **관계** 입니다.
- 취소한 변경은 정책이 `Cancelled` 로 바뀝니다. `policy == 'Change Action'` 으로 거르면 취소한 변경은 빠집니다.
- 여러 CA 를 하나의 그룹으로 묶는 `Change Action Group`(변경 그룹)도 있습니다. CO 와는 다른 기능이고, 설정 `CHG_CHANGE_GROUP` 을 켠 서버에서만 씁니다.

## 관계

**변경끼리**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Change Action` | `Change Order` | `Change Action` | 이 CO 에 속한 CA. CA 하나는 CO 하나에만 속함 |
| `Change Breakdown` | `Change Order` | `Change Order` | 하위 CO |
| `Change Implementation` | `Change Request`, `Change Analysis` | `Change Order`, `Change Action` | 이 요청을 실행하는 CO, CA |
| `Change Analysis` | `Change Request` | `Change Analysis` | 이 요청의 영향 분석 |
| `Change Request Decomposition` | `Change Request` | `Change Request` | 하위 CR |
| `Resolved To` | `Issue` | 변경 | 이 변경으로 해결하는 [이슈](/data-model/issue) |

**사람.** 모두 변경에서 사람 쪽으로 연결합니다. 사용자 그룹을 지정하면 `to` 쪽이 `Group Proxy` 이고, 구성원은 거기서 `from[Group Member].to.name` 으로 읽습니다.

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Technical Assignee` | CR, CO, CA, 영향 분석 | `Person`, `Group Proxy` | 담당자. CA 의 담당자는 그 CA 를 변경 컨텍스트로 골라 작업할 수 있음 |
| `Change Reviewer` | CA | `Person` | 승인자. CA 의 결재선에 결재자로 들어갈 사람 |
| `Change Coordinator` | CR, CO | `Person`, `Group Proxy` | 변경 조정자. CR, CO 의 진행을 관리하는 사람. CA 에는 이 연결이 없고, 이 CA 가 속한 CO 의 조정자를 따름 |
| `Change Follower` | CR, CO, CA | `Person`, `Group Proxy` | 업무 관련자. 진행 상황을 통보받는 사람. CA 화면에는 '통보된 사용자' 로 나옴 |

**대상, 결재선, 참조**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Proposed Activities` | `Change Action` | `Proposed Activity` | 이 CA 의 제안된 변경 |
| `Proposed Activities` | `Proposed Activity` | `Proposed Activity` | 제안된 변경에 속한 활동 |
| `Realized Activities` | `Change Action` | `Realized Activity` | 이 CA 의 실현된 변경 |
| `Object Route` | CR, CO, CA | `Route`, `Route Template` | [결재선](/data-model/route). 결재선을 만들 때 쓸 템플릿을 미리 골라 두었으면 `to` 가 `Route Template` |
| `Reported Against Change` | CR, CO | 부품 등 | 보고 대상. 이 변경을 시작하게 된 원인 객체 |
| `Related Item` | CA | 문서 등 | 참조. 근거나 참고 자료로 연결한 객체. 예전에 연결한 것은 `Reference Document` 로 남아 있을 수 있음 |
| `Reference Document` | CR, CO | 문서 | 참조. 근거나 참고 자료로 연결한 문서 |

**경로로 저장된 것** ([경로](/data-model/path))

| 경로 | 주인 | 가리키는 것 |
| --- | --- | --- |
| `Proposed Activity.Where` | 제안된 변경 (CA 바로 아래의 `Proposed Activity`) | 바꾸겠다고 제안한 객체 |
| `Proposed Activity.What` | 활동 (제안된 변경 아래의 `Proposed Activity`) | 상태를 바꿀 객체 |
| `Realized Activity.Where` | `Realized Activity` | 고친 객체 |
| `Realized Activity.After` | `Realized Activity` | 바뀐 뒤의 객체나 연결. 새 리비전, 새 연결 등 |
| `Realized Activity.Before` | `Realized Activity` | 바뀌기 전의 객체나 연결 |
| `Change Request.Affected Item` | `Change Request` | 바꿔 달라고 CR 에 등록한 객체(화면 이름 '영향 받은 아이템') |
| `Abstract Change Analysis.Impact Basis` | `Change Analysis` | 영향 받은 아이템 가운데 이 영향 분석에서 검토할 객체(화면 이름 '분석 기준') |
| `Abstract Change Analysis.Impacted Item` | `Change Analysis` | 분석해 보니 함께 영향을 받는 객체(화면 이름 '영향') |

**select 로 따라가기**

| 지금 객체 | 읽을 것 | select |
| --- | --- | --- |
| CA | 이 CA 가 속한 CO | `to[Change Action].from[Change Order].name` |
| CA, CO | 이 변경을 요청한 CR | `to[Change Implementation].from[Change Request].name` |
| CA, CO | 영향 분석을 거쳐 연결된 CR | `to[Change Implementation].from[Abstract Change Analysis].to[Change Analysis].from.name` |
| CO | 이 CO 에 속한 CA | `from[Change Action].to.name` |
| CO | 상위 CO | `to[Change Breakdown].from.name` |
| CR | 이 요청을 실행하는 CO, CA | `from[Change Implementation].to.name` |
| 변경 | 담당자 | `from[Technical Assignee].to.name` |
| 변경 | 결재선 | `from[Object Route].to.name` |
| CA | 제안한 대상 | `from[Proposed Activities].to.paths[Proposed Activity.Where].path.element[0].physicalid` |
| CA | 상태를 바꿀 대상 | `from[Proposed Activities].to.from[Proposed Activities].to.paths[Proposed Activity.What].path.element[0].physicalid` |
| CA | 고친 객체 | `from[Realized Activities].to.paths[Realized Activity.Where].path.element[0].physicalid` |

마지막 세 행으로 읽는 값은 대상의 물리 id 입니다. 이름과 상태는 그 물리 id 로 객체를 다시 읽어 확인합니다.

### CO 구성과 종속

CO 와 함께 완료할 변경, 먼저 승인되어야 하는 변경은 `ChangeDependencies` 라는 flat table(업무 객체나 관계가 아니라 행으로만 저장하는 표)에도 한 행씩 저장됩니다. 승인과 완료를 검사할 때 이 테이블을 봅니다.

| `type` | `fromPhysicalId` | `toPhysicalId` | 뜻 |
| --- | --- | --- | --- |
| `chgdecomposition` | CO | CA, 하위 CO | CO 의 구성. CO 가 완료될 때 함께 완료됨 |
| `prerequisite` | 이 변경 | 먼저 승인되어야 하는 변경 | 종속. 그 변경이 `Approved` 이상이어야 이 변경을 승급할 수 있음 |
| `corequisite` | 한쪽 변경 | 다른 쪽 변경 | 상호 종속. 다른 쪽도 `In Approval` 이상이어야 승급할 수 있고, 완료는 양쪽이 모두 승인된 뒤에 됨 |

예전의 `Prerequisite` 관계는 이제 쓰지 않습니다. 이 테이블을 조회하는 문장은 [변경이 완료되지 않을 때](/data-model/change-queries#변경이-완료되지-않을-때) 에 있습니다.

## 옛 구조와 새 구조

예전 자료나 소스에 나온 이름으로 찾았는데 값이 나오지 않으면, 이 표에서 지금 쓰는 이름을 찾습니다.

| 예전 이름 | 예전 뜻 | 지금 볼 곳 |
| --- | --- | --- |
| `Change Affected Item` 관계 | CA → 바꿀 대상 | `Proposed Activities` 관계 다음에 경로 `Proposed Activity.Where` |
| `Implemented Item` 관계 | CA → 바꾼 결과 | `Realized Activities` 관계 다음에 경로 `Realized Activity.Where`, `Realized Activity.After` |
| `Affected Item` 관계 | `ECO`, `ECR` → 부품 | CR, CO, CA 에는 없음. `ECO`, `ECR` 은 CR, CO 보다 먼저 쓰던 다른 타입 |
| `Candidate Affected Item` 관계 | CR, CO → 대상 후보 | 경로 `Change Request.Affected Item` |
| `Requested Change` 속성(`For Release` 등) | 대상마다 요청한 변경의 종류 | 활동의 [Proposed Operation](#속성) 속성 |
| `Change Order` 관계, `Change Action` 관계 | CR → CO, CR → CA | 둘 다 `Change Implementation` |
| `Impact Analysis` 관계 | 변경 → 영향 분석 | CR 에서 `Change Analysis` 관계 |
| `Formal Change` 정책 | CO 의 정책 | `Fast track Change` |
| `Change Request` 정책 | CR 의 정책 | `Request For Change` |
| `Estimated Completion Date`, `Actual Completion Date` 등 | 날짜 | `Change.Completion Date Estimated`, `Change.Completion Date Actual` 등 |

- `emxECPart` 같은 OOTB JPO 에도 옛 관계를 읽는 코드가 남아 있습니다. 소스에 나온다고 해서 지금도 그 관계에 저장되는 것은 아닙니다.
- 새 구조로 옮기지 않은 변경은 옛 정책과 옛 관계를 그대로 가집니다. 이미 완료되었거나 구현된 `Formal Change` 는 옮기는 대상이 아니어서 옛 구조로 남습니다.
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
| `Change.Start Date Actual`, `Change.Completion Date Actual` | 실제 시작일, 완료일 | 날짜. 상태가 바뀔 때 자동으로 들어감 |
| `Reason For Cancel` | 취소한 사유 | |
| `CA Completion Exception` | 이 CA 를 CO 와 따로 완료할지. 비어 있으면 CO 와 함께 완료 | `Preprocess` CO 보다 먼저 완료, `Postprocess` 이 CA 가 승인되기 전이어도 CO 를 완료할 수 있고 CA 는 나중에 완료 ([완료 시점](/data-model/change-actions#완료와-릴리스)) |

**`Proposed Activity`**

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Proposed Operation` | 대상에 할 일. 새 리비전, 수정, 상태 변경 등 | 아래 표 |
| `Proposed Activity Status` | 제안된 변경의 진행 상태 | `Not Started` 시작되지 않음, `Started` 시작됨, `Partial` 부분, `Complete` 완료, `Rejected` 거부됨, `Ignored` 무시됨 |
| `Reason for Change` | 이 대상을 바꾸는 이유 | |

`Proposed Operation` 의 값은 할 일의 이름으로 시작하고, 뒤에 인자가 붙기도 합니다.

| 값의 앞부분 | 단계 | 뜻 |
| --- | --- | --- |
| `None` | 제안된 변경 | 지금 리비전을 그대로 씀. 할 일은 아래 단계인 활동에 있음 |
| `NewVersion`, `NewMinorVersion` | 제안된 변경 | 새 리비전, 새 마이너 리비전을 만듦 |
| `NewEvolution` | 제안된 변경 | 새 브랜치를 만듦 |
| `Modify` | 활동 | 수정 |
| `ChangeStatus` | 활동 | 상태 변경(화면 이름 '성숙도 변경') |

`ChangeStatus` 뒤의 목표 상태는 Base64 로 인코딩되어 있습니다. 릴리스하기로 한 활동의 값은 `ChangeStatus bo0 strUmVsZWFzZQ==` 입니다.

| 목표 | 값에 들어 있는 문자열 | 뜻 |
| --- | --- | --- |
| `Release` | `UmVsZWFzZQ==` | 릴리스 |
| `Obsolete` | `T2Jzb2xldGU=` | 폐기 |
| `Restore` | `UmVzdG9yZQ==` | 폐기한 것을 다시 릴리스 |

**`Realized Activity`**

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Realized Activity Status` | 실현된 변경의 처리 상태 | `Pending` 대기 중(처음 값), `Approved` 승인됨, `Rejected` 거부됨, `Transferred` 다른 변경으로 옮겨짐 |
| `Operation Summary` | 실제로 한 작업의 종류 | `Add` 추가, `Modify` 수정, `NewVersion` 새 리비전, `Replace` 대치, `Cut` 제거 등 |

**변경 제어.** 변경 제어(Change Control, 화면 이름 '변경 필수')는 CA 를 통해서만 이 객체를 고칠 수 있게 하는 설정입니다. 켜져 있는지, 지금 어느 CA 가 제어 중인지는 변경이 아니라 부품 쪽에 저장됩니다.

| `interface[Change Control]` | `attribute[Change Id]` | 뜻 |
| --- | --- | --- |
| `FALSE` | | 변경 제어가 꺼져 있음. CA 없이도 고칠 수 있음 |
| `TRUE` | 비어 있음 | 변경 제어가 켜져 있지만 지금 제어 중인 CA 는 없음. 개정하려면 변경 컨텍스트로 작업해야 함 |
| `TRUE` | CA(또는 변경 그룹)의 물리 id | 그 CA(또는 변경 그룹)가 제어 중 |

- CA 가 완료되면 `Change Id` 만 비워지고 `Change Control` 은 남습니다. 그래서 다음에 고칠 때도 CA 가 필요합니다.
- 변경 제어를 켜면 실제 제품은 `PLMReference.V_AuthorityControl`, `Part` 는 `Change Controlled` 속성도 함께 `TRUE` 가 됩니다.
- configured 제품은 변경 컨텍스트로 작업해 고쳐도 `Change Id` 가 비어 있습니다. configured 제품은 옵션이나 적용 시점에 따라 들어가는 하위 제품이 달라지게 관리하는 제품 구조입니다.
- 인터페이스 `Change Control Skipped` 가 추가된 객체에는 변경 제어가 적용되지 않습니다.

## 상태

CR, CO, CA 의 상태 이름은 거의 같습니다. **실제 이름과 화면 이름이 다른 상태가 둘** 있습니다. `Prepare` 는 화면에 초안, `Complete` 는 완료됨으로 나옵니다.

**CA** (정책 `Change Action`)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 승급할 때의 조건과 처리 |
| --- | --- | --- | --- |
| `Prepare` | Draft / 초안 | 대상과 담당자, 승인자를 정하는 중 | 새 리비전을 제안한 대상은 이때 개정함. 릴리스하거나 폐기할 대상은 이때부터 이 CA 가 제어함 |
| `In Work` | In Work / 작업 중 | 변경 컨텍스트로 작업해 대상을 고치는 중 | 대상이 모두 동결 상태인지 검사하고, 결재선을 만들어 시작함 |
| `In Approval` | In Approval / 승인 중 | CA 의 결재가 진행 중 | 결재가 끝나면 자동으로 승급됨. 정책에 승인 상태가 있는 대상은 그 상태로 승급함 |
| `Approved` | Approved / 승인됨 | 승인이 끝나고 완료를 기다리는 중. **대상은 아직 릴리스 전** | CO 가 없으면 자동으로, 있으면 CO 와 함께 승급됨. 이때 대상을 릴리스하거나 폐기함 |
| `Complete` | Completed / 완료됨 | 대상의 릴리스나 폐기까지 끝남 | |

**CO** (정책 `Fast track Change`)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 승급할 때의 조건과 처리 |
| --- | --- | --- | --- |
| `Prepare` | Draft / 초안 | 이 CO 로 진행할 CA 를 모으는 중 | 실제 시작일을 저장함 |
| `In Work` | In Work / 작업 중 | 이 CO 에 속한 CA 를 진행하는 중. CO 가 이 상태여야 CA 의 승인을 요청할 수 있음 | 이 CO 에 속한 변경(CA, 하위 CO)이 모두 승인되면 자동으로 승급됨. 결재선을 만들어 시작함 |
| `In Approval` | In Approval / 승인 중 | CO 의 결재가 진행 중 | 결재가 끝나면 자동으로 승급됨 |
| `Approved` | Approved / 승인됨 | 승인이 끝나고 완료를 기다리는 중 | 상위 CO 가 없으면 자동으로 승급됨. 이 CO 에 속한 변경을 모두 완료함 |
| `Complete` | Completed / 완료됨 | 이 CO 에 속한 변경까지 모두 완료됨 | |
| `Implemented` | Implemented / 구현됨 | 완료된 변경을 생산이나 현장에 실제로 적용했다고 표시하는 상태. 자동으로 승급되지 않으므로 적용을 마친 뒤 사용자가 승급함 | |

**CR** (정책 `Request For Change`)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 승급할 때의 조건과 처리 |
| --- | --- | --- | --- |
| `Prepare` | Draft / 초안 | 영향 받은 아이템을 등록하는 중 | 실제 시작일을 저장함 |
| `In Work` | In Work / 작업 중 | 영향을 분석하는 중 | 분석 유형(`Change Request.Analysis Type`)이 `Detailed`(세부사항)이면 영향 받은 아이템이 모두 영향 분석에 들어 있는지 검사함. 결재선을 만들어 시작함 |
| `In Approval` | In Approval / 승인 중 | CR 의 결재가 진행 중 | 설정을 켰으면 승인될 때 CO 를 만들어 연결함 |
| `Approved` | Approved / 승인됨 | 요청을 실행하는 CO, CA 를 진행하는 중 | 실행하는 CO, CA 가 모두 완료되었거나 취소되었는지 검사함 |
| `Complete` | Completed / 완료됨 | 요청을 실행하는 CO, CA 까지 모두 끝남 | |

**영향 분석** (정책 `Change Analysis`) 의 상태는 `In Work` 작업 중, `In Approval` **동결**(화면 영어 이름 Frozen), `Complete` 완료됨 셋입니다.

**보류와 취소** 는 위 표에 없습니다. 보류는 인터페이스로, 취소는 다른 정책으로 저장되기 때문입니다.

| | 저장되는 것 | 찾는 조건 |
| --- | --- | --- |
| 보류 | 상태는 그대로이고 인터페이스 `Change On Hold` 가 추가됨 | `interface[Change On Hold] == TRUE` |
| 취소 | **정책이 `Cancelled` 로 바뀜.** 상태도 `Cancelled` 가 됨 | `policy == 'Cancelled'` |

## 설정

**`ECMConfig` 페이지.** CA 의 대상으로 넣을 수 있는 타입과, 정책마다 어느 상태가 동결, 승인, 릴리스인지를 적어 둔 [page](/schema/api/admin-ui#page) 입니다. 새 정책을 만들었다면 여기에도 추가해야 CA 가 그 정책의 객체를 릴리스할 수 있습니다.

| 이름 | 뜻 | 비어 있으면 |
| --- | --- | --- |
| `FROZEN` | 동결 상태. CA 의 승인을 요청하려면 대상이 이 상태여야 함 | 대상이 동결되었는지 검사하지 않음 |
| `APPROVE` | 승인 상태. CA 가 승인될 때 대상을 이 상태로 승급함 | CA 가 승인되어도 대상의 상태는 그대로임 |
| `RELEASE` | 릴리스 상태. CA 가 완료될 때 대상을 이 상태로 승급함 | 이 정책의 객체는 대상으로 제안할 수 없고, CA 가 완료되어도 승급되지 않음 |
| `OBSOLETE` | 폐기 상태. 폐기하기로 한 대상을 CA 가 완료될 때 이 상태로 승급함 | 폐기를 제안할 수 없고, CA 가 완료되어도 승급되지 않음 |

아래는 한 가지 예입니다. 서버마다 고쳐 쓰므로 내 서버의 값을 확인합니다 <Badge type="danger" text="검증 필요" />.

| 정책 | 동결 | 승인 | 릴리스 | 폐기 |
| --- | --- | --- | --- | --- |
| `EC Part` | `Review` | `Approved` | `Release` | `Obsolete` |
| `VPLM_SMB_Definition` (실제 제품) | `FROZEN` | 비어 있음 | `RELEASED` | `OBSOLETE` |

CA 로 문서를 릴리스하려면 문서의 정책(`Document Release` 등)도 여기에 적혀 있어야 합니다.

이 페이지에는 실제 상태 이름이 아니라 [심볼릭 이름](/schema/#심볼릭-이름) 이 적혀 있습니다. **심볼릭 이름만 보고 실제 상태를 짐작하면 틀릴 수 있습니다.** 실제 제품의 `FROZEN` 상태는 심볼릭 이름이 `state_Approved` 입니다. 아래 문장으로 두 이름을 비교합니다.

```text
print policy 'VPLM_SMB_Definition' select property.name property.value dump |;
```

**배포 설정 화면(Data Setup) 의 값.** [expression](/schema/api/admin-ui#expression) 에 저장됩니다. 표의 기본값은 이 화면에 처음 표시되는 값입니다. **서버에 그 expression 이 없으면 기본값과 다르게 동작하는 설정이 있으므로**, [아래 문장](#내-서버에서-확인하기) 으로 expression 이 있는지부터 확인합니다.

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `DisableStandaloneCA` | 꺼짐 | 켜면 CO 에 속하지 않은 CA 는 승인을 요청하거나 완료할 수 없음 |
| `ECM_MandateChangeRequestOnChangeAction` | 꺼짐 | 켜면 CR 에 연결되지 않은 CA 는 승인을 요청하거나 완료할 수 없음 |
| `ECM_EnableRouteTemplateEnforcementForCA` | 꺼짐 | 켜면 CA 에 결재선 템플릿을 반드시 지정해야 함 |
| `ECM_AUTO_FREEZE_FOR_APPROVAL` | 꺼짐 | 켜면 승인을 요청할 때 대상을 동결 상태까지 자동으로 승급함. CA 의 담당자가 한 명 이하일 때만 적용됨 |
| `ChangeReviewerBaseline` | `OneLeader` | 승인자에게 필요한 역할. `OneLeader` 승인자 가운데 한 명 이상이 리더, `AllLeader` 승인자가 모두 리더, `All` 승인자나 소유자 가운데 한 명 이상이 리더, `Baseline` 대상마다 필요한 역할을 가진 사람이 있어야 함 |
| `ChangeReviewerIgnoreOwner`, `ChangeReviewerIgnoreContributors`, `ChangeReviewerIgnoreCoordinator` | 꺼짐 | 켜면 위 역할을 검사할 때 소유자, 담당자, 조정자를 각각 제외함. 그 사람 말고도 조건에 맞는 승인자가 있어야 함 |
| `EnableChangeActionDemoteOnRejection` | 꺼짐 | 켜면 결재가 반려될 때 CA 를 작업 중으로 강등함. CO 는 `EnableChangeOrderDemoteOnRejection`, CR 은 `EnableChangeRequestDemoteOnRejection` |
| `EnableReviseChangeControlCheck` | 켜짐 | 켜면 변경 제어가 적용된 객체를 변경 컨텍스트로 작업할 때만 개정할 수 있음 |
| `EnableFullChangeControlRemoval` | 켜짐 | 켜면 CA 를 취소할 때 대상의 변경 제어까지 끔. 취소하는 사람이 `ChangeControlRemovalLevel` 의 조건에 맞을 때만 적용됨 |
| `ChangeControlAddLevel`, `ChangeControlRemovalLevel` | `Access`, `Admin` | 변경 제어를 켤 수 있는 사람, 끌 수 있는 사람. `Access` 는 그 객체를 수정하거나 강등할 권한이 있는 사람, `Admin` 은 관리자 |
| `EnableProposedChangeDefaultAsModify` | 꺼짐 | 켜면 대상을 제안할 때 할 일의 기본값이 수정. 꺼져 있으면 대상의 지금 상태를 보고 정함 |
| `ECM_DefaultImplementingChangeOrderRequested` | 꺼짐 | 켜면 CR 이 승인될 때 CO 를 만들어 연결함 |

표의 **리더** 는 직책이 아닙니다. CA 의 조직과 협업 공간에서 리더 역할(`VPLMProjectLeader`)을 가진 사람입니다.

**expression 이 서버에 없을 때**

| 키 | 처리 |
| --- | --- |
| `EnableReviseChangeControlCheck`, `EnableFullChangeControlRemoval` | 기본값과 달리 꺼진 것으로 처리함. 단, 문서를 개정할 때는 `EnableReviseChangeControlCheck` 를 켜진 것으로 처리함 |
| `ChangeControlAddLevel`, `ChangeControlRemovalLevel` | 역할과 권한을 검사하지 않음 |
| `DisableStandaloneCA`, `ChangeReviewerBaseline` | `print expression` 으로 읽기 때문에 오류가 날 수 있음 <Badge type="danger" text="검증 필요" /> |
| 나머지 | 꺼진 것으로 처리함. 표의 기본값과 같음 |

**역할 설정이 적용되지 않는 서버.** `ChangeReviewerBaseline`, `EnableFullChangeControlRemoval`, `ChangeControlAddLevel`, `ChangeControlRemovalLevel` 은 로그인한 보안 컨텍스트의 협업 공간에 `SOLUTION` property 가 있고, 그 값에 `Team` 이 들어 있을 때만 적용됩니다. 그렇지 않은 서버에서는 이 설정을 바꾸어도 동작이 달라지지 않고, 승인자는 `ECMConfig` 에 적힌 승인자 역할로 검사합니다.

```text
print role '역할이름' select project.property[SOLUTION].value dump;
```

## 내 서버에서 확인하기

| 보고 싶은 것 | 문장 |
| --- | --- |
| 관계의 양쪽 타입 | <code>print relationship 'Proposed Activities' select fromtype totype dump &#124;;</code> |
| 이 서버의 변경 경로 | `list pathtype 'Proposed Activity*';`, `list pathtype 'Realized Activity*';` |
| 정책의 상태 | <code>print policy 'Change Action' select state dump &#124;;</code> |
| 상태에 등록된 트리거 | <code>print policy 'Change Action' select state[In Work].trigger dump &#124;;</code> |
| 정책마다 동결, 승인, 릴리스 상태 | <code>print page 'ECMConfig' select content dump &#124; output 'C:/work/ECMConfig.xml';</code> |
| 설정 하나 | `list expression 'DisableStandaloneCA' select value dump;` |
| 설정 모두 | <code>list expression 'ECM*' select name value dump &#124;;</code> |
| 옛 구조가 남은 CA | <code>temp query bus 'Change Action' * * where "from[Change Affected Item] == TRUE" select id current dump &#124;;</code> |
| 옛 정책이 남은 CO | <code>temp query bus 'Change Order' * * where "policy == 'Formal Change'" select id current dump &#124;;</code> |

트리거가 호출하는 JPO 는 [트리거 등록 확인](/trigger/register#_5-확인하기) 의 방법으로 찾습니다. 위 상태 표의 마지막 열에 적은 처리가 이 서버에도 등록되어 있는지는 이 결과로 확인합니다.
