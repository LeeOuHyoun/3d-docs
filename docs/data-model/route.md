# 결재 <Badge type="info" text="원본 분석" />

결재 한 건은 `Route`(화면 이름 결재 라인) 객체 하나입니다. 결재할 객체는 `Object Route` 로, 결재할 사람은 `Route Node` 로 `Route` 에 이어집니다. 결재를 시작하면 차례가 된 사람마다 `Inbox Task`(화면 이름 결재 라인 작업) 객체가 하나씩 생기고, 그 사람의 결재함에는 이 객체가 보입니다.

단추를 누를 때 바뀌는 것은 [결재: 단추를 누르면](/data-model/route-actions), 찾고 뽑는 문장은 [결재: 쿼리와 JPO](/data-model/route-queries) 에 있습니다.

## 한눈에

**만들 때.** 결재선은 `Route` 와 연결만으로 이루어집니다. 아직 작업은 없습니다.

```model
결재 대상 @ 1,2 부품, 문서 등
Route @ 2,2 결재 한 건
Person @ 3,1 사람
Group Proxy @ 3,2 사용자 그룹
Route Task User @ 3,3 역할, 그룹
결재 대상 -> Route : Object Route
Route -> Person : Route Node
Route -> Group Proxy : Route Node
Route -> Route Task User : Route Node
```

**돌 때.** 시작하면 지금 차례인 사람의 `Inbox Task` 가 생깁니다.

```model
결재 대상 @ 1,1 부품, 문서 등
Route @ 2,1 결재 한 건
Inbox Task @ 2,3 결재 요청 하나
Person @ 3,3 담당자
Group Proxy @ 3,4 담당 그룹
결재 대상 -> Route : Object Route
Inbox Task -> Route : Route Task
Inbox Task -> Person : Project Task
Inbox Task -> Group Proxy : Project Task
```

- **결재선과 결재함은 다른 데이터입니다.** 결재선은 `Route Node` **연결**, 결재함은 `Inbox Task` **객체** 입니다. 둘은 `Route Node ID` 속성으로 짝이 맞습니다.
- **앞 단계가 끝나야 다음 사람의 `Inbox Task` 가 생깁니다.** 아직 차례가 아닌 사람은 결재함에서 찾을 수 없고 `Route Node` 에서 찾습니다.
- **승인, 반려는 상태가 아니라 속성입니다.** 승인해도 반려해도 `Inbox Task` 는 `Complete` 로 갑니다. 무엇을 눌렀는지는 `Approval Status` 에 있습니다.
- **`Project Task` 는 프로젝트 작업이 아닙니다.** `Inbox Task` 에서 담당자로 가는 관계의 이름입니다. 같은 이름의 정책도 있지만 결재와 관계없습니다.
- **반려된 결재는 상태가 `In Process` 그대로입니다.** 멈춘 것은 `Route Status` 가 `Stopped` 인 것으로 압니다.
- **대상을 언제 올릴지는 `Object Route` 연결에 적혀 있습니다.** 그 연결의 `Route Base State` 가 `Ad Hoc` 이면 결재가 끝나도 대상은 올라가지 않습니다.

## 타입

| 타입 | 화면 이름 | 무엇인가 | 정책 |
| --- | --- | --- | --- |
| `Route` | Route / 결재 라인 | 결재 한 건. 다시 시작하면 새 리비전이 생김 | `Route` |
| `Inbox Task` | Route Task / 결재 라인 작업 | 결재자 한 명(또는 그룹 하나)에게 온 요청 | `Inbox Task` |
| `Route Template` | Route Template / 결재 라인 템플릿 | 미리 짜 둔 결재선 | `Route Template` |
| `Route Task User` | Route Task User / 결재 라인 작업 사용자 | 역할이나 그룹을 결재자로 둘 때 사람 대신 서는 객체. 이름은 속성 `Route Task User` 에 `role_…`, `group_…` 로 들어감 | `Route Task User` |
| `Group Proxy` | User Group / 사용자 그룹 | 결재자로 둔 사용자 그룹. 멤버는 `from[Group Member].to` | |

- `Inbox Task` 의 화면 이름이 `Route Task` 인데, `Route Task` 라는 **관계** 도 따로 있습니다. 쿼리에서는 타입이 `Inbox Task`, 관계가 `Route Task` 입니다.
- 결재 대상은 정해진 타입이 없습니다. `Object Route` 의 from 쪽이 허용하는 타입이면 됩니다. 새로 만든 타입에서 결재를 쓰려면 이 관계에 타입을 더합니다 ([관계에 타입 추가](/schema/admin)).

## 관계

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Object Route` | 결재 대상 | `Route` | 이 객체를 결재한다. 대상에 템플릿을 미리 걸어 둘 때는 to 가 `Route Template` |
| `Route Node` | `Route`, `Route Template` | `Person`, `Group Proxy`, `Route Task User` | 결재선의 한 칸 |
| `Route Task` | `Inbox Task` | `Route` | 이 결재에서 생긴 작업 |
| `Project Task` | `Inbox Task` | `Person`, `Group Proxy`, `Route Task User` | 작업의 지금 담당자. `Route Task User` 는 옛 방식의 역할, 그룹 |
| `Candidate Assignee` | `Inbox Task` | `Group Proxy` | 처음 배정된 그룹. 누가 맡은 뒤에도 남음 |
| `Initiating Route Template` | `Route` | `Route Template` | 만들 때 쓴 템플릿 |
| `Project Route` | `Route` | `Person` | 만든 사람 |
| `Route Scope` | 작업공간, 폴더, 프로젝트 | `Route` | 결재자를 고를 수 있는 범위 |
| `Task Sub Route` | `Inbox Task` | `Route` | 작업에 딸린 하위 결재 |
| `Link Route Template` | `Route Template` | `Route Template` | 끝나면 이어서 만들 결재의 템플릿 |
| `Applies To` | `Route Template` | 적용 대상 | 어느 타입이 어느 상태를 지날 때 이 템플릿으로 결재를 만들지 ([승급이 결재를 만들 때](/data-model/route-actions#승급이-결재를-만들-때)) |

심볼릭 이름은 `relationship_ObjectRoute` 처럼 공백을 뺀 것입니다.

**select 로 따라가기**

| 시작 | 가고 싶은 곳 | select |
| --- | --- | --- |
| 결재 대상 | 결재 | `from[Object Route].to.name` |
| `Route` | 결재 대상 | `to[Object Route].from.name` |
| `Route` | 결재선의 사람 | `from[Route Node].to.name` |
| `Route` | 작업 | `to[Route Task].from.id` |
| `Inbox Task` | 결재 | `from[Route Task].to.name` |
| `Inbox Task` | 담당자 | `from[Project Task].to.name` |
| `Inbox Task` | 결재 대상 | `from[Route Task].to.to[Object Route].from.name` |

**연결에 이어진 연결.** 작업마다 대상이 다를 수 있어서, "이 작업은 이 대상" 을 연결로 한 번 더 적습니다. 보통은 위 표의 마지막 줄로 충분합니다.

| 관계 | 시작(from) | 끝(to) | select |
| --- | --- | --- | --- |
| `Node Content` | `Object Route` 연결 | `Route Node` 연결 | 칸에서 `tomid[Node Content].fromrel[Object Route].from.name` |
| `Task Content` | `Object Route` 연결 | `Inbox Task` 객체 | 작업에서 `to[Task Content].fromrel[Object Route].from.name` |

옛 결재 마법사로 만든 `Route` 에는 `Member Route`(`Route` 에서 멤버로) 연결이 더 있을 수 있습니다. 지금 위젯은 만들지 않습니다.

## 속성

**`Route` 객체**

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Route Status` | 결재가 돌고 있는지 | `Not Started`(시작되지 않음), `Started`(시작됨), `Stopped`(중지됨), `Finished`(종료됨) |
| `Route Completion Action` | 모두 끝나면 할 일 | `Promote Connected Object`(연결된 개체 진행), `Notify Route Owner`(결재 라인 소유자에게 알림) |
| `Route Base Purpose` | 결재 목적 | `Approval`(승인), `Review`(검토), `Standard`(표준) |
| `Auto Stop On Rejection` | 반려되면 언제 멈추나 | `Immediate`(즉시), `Deferred`(그 단계가 끝난 뒤) |
| `Demote On Rejection` | 반려되면 대상을 내릴지 | `Yes` 면 내림 |
| `Current Route Node` | 지금 단계의 번호 | `1`, `2` … |
| `Route Activity State` | 화면의 활동 상태 | `Awaiting Approval`(승인 대기 중), `Approved`(승인됨), `Rejected`(거부됨) 등 |
| `Restrict Members` | 결재자를 고를 범위 | `All`(전체), `Organization`(조직), 또는 작업공간·폴더·프로젝트의 id |
| `Requires ESign` | 승인할 때 전자 서명을 받을지 | `True`, `False` |
| `Stop Comments` | 멈춘 까닭 | 글자 |

**`Route Node` 연결** (결재선의 한 칸)

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Route Sequence` | 순서. **같은 번호는 함께(병렬), 다른 번호는 차례로(순차)** | `1`, `2` … |
| `Parallel Node Procession Rule` | 같은 번호가 여럿일 때 다음으로 가는 조건 | `All`(모두 끝나야), `Any`(한 명만 끝나면) |
| `Route Action` | 이 사람이 할 일. 화면 이름은 Expected Action(예상 실행) | `Approve`(승인), `Comment`(코멘트), `Notify Only`(알림 전용), `Information Only`(정보 전용), `Investigate`(조사) |
| `Title`, `Route Instructions` | 작업 제목, 지침 | 글자 |
| `Scheduled Completion Date` | 완료 예정일(화면 Due Date) | 날짜 |
| `Assignee Set Due Date` | 완료일을 결재자가 정하게 할지 | `Yes`, `No` |
| `Allow Delegation` | 다른 사람에게 넘길 수 있는지 | `TRUE`, `FALSE` |
| `Review Task` | 끝낸 작업을 결재 소유자가 한 번 더 볼지 | `Yes`, `No` |
| `Route Node ID` | `Inbox Task` 와 짝을 맞추는 값 | 연결의 `physicalid`. `id` 가 아님. 옛 데이터에는 `id` 가 들어 있을 수 있음 |

**`Inbox Task` 객체.** 시작할 때 위 표의 값이 복사되고, 다음 값이 더해집니다. `Route Sequence` 와 `Parallel Node Procession Rule` 은 복사되지 않으므로 순서는 `Route Node` 에서 읽습니다.

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Approval Status` | 무엇을 눌렀나 | `None`(없음), `Approve`(승인), `Reject`(거부), `Abstain`(화면에는 취소), `Ignore`(무시), `Signature Reset`(서명 재설정) |
| `Comments` | 결재 의견 | 글자 |
| `Reviewers Comments` | 소유자의 검토 의견 | 글자 |
| `Actual Completion Date` | 끝낸 날 | 날짜 |

- `Approval Status`, `Comments`, `Actual Completion Date` 는 사람이 작업을 끝내면 **`Route Node` 연결에도** 복사됩니다. 결재선만 읽어도 결과를 뽑을 수 있습니다. `Any` 단계나 거부 때문에 **저절로 끝난 작업은 복사되지 않으므로** `Inbox Task` 에서 봅니다.
- `Abstain` 의 한글 화면 이름이 "취소" 입니다. 결재를 취소한 것이 아니라 **기권** 입니다.

**`Object Route` 연결** (이 결재가 대상의 어느 상태에 걸렸나)

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Route Base Policy` | 대상의 정책 | 심볼릭 이름 (`policy_MyDocPolicy`) |
| `Route Base State` | 결재를 건 상태 | 심볼릭 이름 (`state_InWork`), 상태에 걸지 않으면 `Ad Hoc` |
| `Route Target State` | 끝나면 갈 상태 | 심볼릭 이름. 비면 바로 다음 상태 |

- 여기에는 화면 이름도 실제 이름도 아닌 **심볼릭 이름** 이 들어갑니다. 실제 이름을 넣으면 정책, 상태를 찾지 못합니다.
- 변경이나 이슈 화면에서 만든 결재는 이 연결에 어느 업무가 만들었는지(`Change Action`, `Change Order`, `Change Request`, `Issue`)도 적습니다. 이런 결재는 아래 [상태](#상태) 의 막는 규칙 몇 가지에서 빠집니다.

## 상태

**`Route` 정책**

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 갈 때 도는 것 |
| --- | --- | --- | --- |
| `Define` | Draft / 초안 | 결재선을 짜는 중 | 대상이 결재를 건 상태인지 검사, 첫 단계의 작업 만들기 |
| `In Process` | To Do / 할 일 | 결재 중. 멈춘 결재도 여기 있음 | 마지막 작업이 끝나면 OOTB 가 올림 |
| `Complete` | Completed / 완료됨 | 모두 끝남 | |
| `Archive` | Archived / 보관됨 | 보관 | |

`Route` 는 상태와 `Route Status` 를 **함께** 봐야 압니다.

| 상태 | `Route Status` | 뜻 |
| --- | --- | --- |
| `Define` | `Not Started` | 아직 시작 안 함 |
| `In Process` | `Started` | 도는 중 |
| `In Process` | `Stopped` | 반려되었거나 소유자가 멈춤 |
| `Complete` | `Finished` | 끝남 |

**`Inbox Task` 정책**

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 갈 때 도는 것 |
| --- | --- | --- | --- |
| `Assigned` | To Do / 할 일 | 결재자가 할 차례 | 담당자, 의견, 하위 결재 검사. `Review Task` 가 `No` 면 바로 `Complete` 까지 감 |
| `Review` | In Approval / 승인 중 | 결재자는 끝냈고 결재 소유자가 볼 차례. `Review Task` 가 `Yes` 일 때만 멈춤 | 결재 소유자인지, 검토 의견이 있는지 검사 |
| `Complete` | Completed / 완료됨 | 끝남 | 여기로 들어올 때 단계가 끝났는지 보고 다음 작업을 만들거나 결재를 끝냄 |

화면의 "승인 중" 은 결재자의 승인을 기다리는 상태가 **아닙니다**. 결재자를 기다리는 것은 "할 일"(`Assigned`) 입니다.

**`Route Template` 정책**

| 실제 상태 | 화면 이름 | 뜻 |
| --- | --- | --- |
| `Inactive` | Draft / 초안 | 짜는 중. 결재를 만들 때 고를 수 없음 |
| `Active` | Released / 릴리즈됨 | 쓸 수 있음 |
| `Archive` | Archived / 보관됨 | 더 쓰지 않음 |

## 설정

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `emxComponents.Routes.EnforceAssigneeApprovalComments` | `true` | 결재자의 의견을 꼭 받을지 |
| `emxComponents.Routes.EnforceOwnerReviewComments` | `true` | 결재 소유자의 검토 의견을 꼭 받을지 |
| `emxComponents.Routes.ShowCommentsForTaskApproval` | `true` | 승인할 때 의견 칸을 보일지 |
| `emxFramework.Routes.RouteVisibility` | `true` | 결재 목록에 내가 만든 것과 내가 결재자인 것을 함께 보일지 |
| `emxFramework.Routes.EnableFDA` | `false` | `true` 면 승인할 때 본인 확인을 하고, 대상 객체의 이력에도 승인을 남김 |
| `emxFramework.Routes.EnableMails` | `false` | 결재 메일을 보낼지 |
| `emxComponents.RouteTemplate.AppliesTo.SupportedPolicies` | `policy_Document` 등 | 템플릿의 적용 대상으로 고를 수 있는 정책의 심볼릭 이름, 쉼표로 구분 |
| `emxSystem.Route.StateBlockNone.Type` | (빈 값) | 상태에 걸지 않을 대상 타입의 심볼릭 이름, 쉼표로 구분. 여기 든 타입은 결재가 끝나도 **올리지 않음** |
| `emxFramework.AdHocRoutesBlockLifecycle` | 파일에 없음. 없으면 `false` 와 같음 | `true` 면 `Ad Hoc` 결재도 끝날 때까지 대상의 승급을 막음 |
| `emxSystem.Route.EnforceSignature` | 파일에 없음. 없으면 `true` 와 같음 | `true` 면 정책의 서명을 채우지 못한 대상은 결재가 끝나도 올리지 않음 |

처음 다섯은 `emxComponents.properties` 와 `emxSystem.properties` 에 나뉘어 있습니다. 서버에서 바꾼 값은 다를 수 있습니다.

**expression 으로 정하는 것.** 관리 화면에서 고르는 값은 expression 에 들어갑니다.

| expression | 값 | 뜻 |
| --- | --- | --- |
| `ENXAddRemoveRouteContent` | `false` | 도는 결재에 대상을 더하거나 빼거나, 그 결재를 지우지 못하게 함. 다른 값이거나 없으면 막지 않음 |
| `ENXRouteMandatory` | `true` | 적용 대상 규칙이 켜진 승급에서 조건에 맞는 템플릿이 없으면 승급을 막음 |
| `ENXESignRequiresESign` | `All` | 목적이 `Approval`, `Standard` 인 결재를 만들 때 `Requires ESign` 을 `True` 로 둠 |

## 내 서버에서 확인하기

**내 타입을 결재에 붙일 수 있나.** from 쪽에 내 타입(이나 그 부모)이 있어야 합니다.

```text
print relationship 'Object Route' select fromtype totype attribute dump |;
print relationship 'Route Node' select fromtype totype attribute dump |;
```

**상태와 트리거.** 이 묶음에서 "검사한다", "만든다" 고 적은 일은 대부분 정책의 트리거가 합니다. 빠져 있으면 그 일이 일어나지 않습니다.

```text
print policy 'Route' select state dump |;
print policy 'Route' select state[Define].trigger state[In Process].trigger dump |;
print policy 'Inbox Task' select state[Assigned].trigger state[Review].trigger state[Complete].trigger dump |;
print relationship 'Object Route' select trigger dump |;
```

**어떤 프로그램이 걸려 있나.** 괄호 안에 나온 이름으로 찾거나, 결재를 다루는 프로그램으로 거꾸로 찾습니다.

```text
temp query bus 'eService Trigger Program Parameters' * *
    where "attribute[eService Program Name] matchlist 'emxCommonInitiateRoute,emxCommonCompleteTask,emxInboxTask,emxRoute' ','"
    select current attribute[eService Program Name] attribute[eService Method Name] dump |;
```

`current` 가 `Active` 가 아니면 실행되지 않습니다 ([트리거 확인하기](/trigger/register#_5-확인하기)).

**결재 대상의 승급을 막는 검사가 있나.** 내 정책에 `emxTriggerUtil` 의 `eServiceCheckRoutes_if` 가 걸려 있어야 끝나지 않은 결재가 승급을 막습니다 ([손으로 올릴 때](/data-model/route-actions#대상을-손으로-올릴-때)).

```text
print policy 'MyDocPolicy' select state[In Work].trigger dump |;
temp query bus 'eService Trigger Program Parameters' * *
    where "attribute[eService Method Name] == 'eServiceCheckRoutes_if'"
    select current attribute[eService Program Name] dump |;
```

**상태의 심볼릭 이름.** `Route Base State` 에 넣을 이름입니다.

```text
print policy 'MyDocPolicy' select property dump |;
```

`state_InWork` 처럼 `state_` 로 시작하는 줄이 심볼릭 이름이고, `value` 뒤가 실제 상태 이름입니다. 상태에 심볼릭 이름이 없으면 그 상태에는 결재를 걸 수 없습니다.

**속성 값 목록과 expression**

```text
print attribute 'Route Action' select range dump |;
print attribute 'Approval Status' select range dump |;
list expression 'ENX*Route*' select name value dump |;
list expression 'ENXESign*' select name value dump |;
```
