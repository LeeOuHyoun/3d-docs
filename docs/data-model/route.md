# 결재 <Badge type="info" text="원본 분석" />

결재는 부품, 문서, 변경 같은 객체를 정해진 사람에게 순서대로 보내 **승인이나 검토를 받는 업무** 입니다. 데이터로는 결재선(`Route`, 화면 이름 '결재 라인') 객체 하나가 결재 한 건입니다. 결재할 대상은 `Object Route` 로, 결재할 사람은 `Route Node` 로 결재선에 연결합니다. 결재를 시작하면 차례가 된 사람마다 결재 작업(`Inbox Task`, 화면 이름 '결재 라인 작업') 객체가 하나씩 생기고, 그 사람의 결재함에 나타납니다.

버튼을 누를 때 바뀌는 데이터는 [결재: 동작별 데이터 변화](/data-model/route-actions), 찾는 문장은 [결재: 쿼리와 JPO](/data-model/route-queries) 에 있습니다.

## 한눈에 보기

**시작하기 전.** 결재선에 대상과 결재자만 연결되어 있습니다. 결재 작업은 아직 없습니다.

```model
결재 대상 @ 1,2 부품, 문서 등
Route @ 2,2 결재선
Person @ 3,1 사람
Group Proxy @ 3,2 사용자 그룹
Route Task User @ 3,3 역할, 예전 그룹
결재 대상 -> Route : Object Route
Route -> Person : Route Node
Route -> Group Proxy : Route Node
Route -> Route Task User : Route Node
```

**시작한 뒤.** 지금 차례인 사람의 결재 작업(`Inbox Task`)이 생깁니다.

```model
결재 대상 @ 1,1 부품, 문서 등
Route @ 2,1 결재선
Inbox Task @ 2,3 결재 작업
Person @ 3,3 담당자
Group Proxy @ 3,4 담당 그룹
결재 대상 -> Route : Object Route
Inbox Task -> Route : Route Task
Inbox Task -> Person : Project Task
Inbox Task -> Group Proxy : Project Task
```

- **결재자의 순서와 결재 작업은 다른 데이터입니다.** 누가 몇 번째인지는 `Route Node` **연결** 에, 지금 처리할 작업은 `Inbox Task` **객체** 에 있습니다. 둘은 `Route Node ID` 속성으로 짝을 맞춥니다.
- **앞 단계가 끝나야 다음 사람의 `Inbox Task` 가 생깁니다.** 아직 차례가 아닌 결재자는 `Inbox Task` 로는 찾을 수 없고 `Route Node` 에서 찾습니다.
- **승인했는지 반려했는지는 상태가 아니라 속성에 있습니다.** 어느 쪽이든 `Inbox Task` 의 상태는 `Complete` 가 되고, 결과는 `Approval Status` 속성에 저장됩니다.
- **`Project Task` 는 프로젝트 작업이 아닙니다.** `Inbox Task` 와 그 담당자를 연결하는 관계의 이름입니다. 같은 이름의 정책도 있지만 결재와 관계없습니다.
- **반려되어도 결재선의 상태는 `In Process` 그대로입니다.** 중지되었는지는 `Route Status` 가 `Stopped` 인지로 확인합니다.
- **결재가 끝났을 때 대상을 승급할지는 두 곳에서 정해집니다.** `Route` 의 `Route Completion Action` 이 `Promote Connected Object` 이고, `Object Route` 연결의 `Route Base State` 가 `Ad Hoc` 이 아니어야 대상이 승급됩니다.

## 타입

| 타입 | 화면 이름 | 설명 | 정책 |
| --- | --- | --- | --- |
| `Route` | Route / 결재 라인 | 결재선. 누가 어떤 순서로 승인하거나 검토할지 정하고 진행하는 객체. 다시 시작하면 새 리비전이 생김 | `Route` |
| `Inbox Task` | Route Task / 결재 라인 작업 | 결재 작업. 차례가 된 결재자 한 명(또는 그룹 하나)이 처리할 일 | `Inbox Task` |
| `Route Template` | Route Template / 결재 라인 템플릿 | 결재선 템플릿. 자주 쓰는 결재선을 미리 만들어 둔 것 | `Route Template` |
| `Route Task User` | Route Task User / 결재 라인 작업 사용자 | 역할이나 예전 방식의 그룹(MQL group)을 결재자로 지정했을 때 그 자리를 나타내는 객체. 어느 역할이나 그룹인지는 속성 `Route Task User` 에 `role_…`, `group_…` 로 저장됨 | `Route Task User` |
| `Group Proxy` | User Group / 사용자 그룹 | 사용자 그룹. 지금 결재 화면에서 고르는 그룹이 이것. 구성원은 `from[Group Member].to` | |

- `Inbox Task` 의 화면 이름이 `Route Task` 인데, `Route Task` 라는 **관계** 도 따로 있습니다. 쿼리에서는 타입이 `Inbox Task`, 관계가 `Route Task` 입니다.
- 결재할 수 있는 타입은 `Object Route` 관계의 `from` 쪽에 정해져 있습니다. 새로 만든 타입에서 결재를 쓰려면 이 관계에 그 타입을 추가합니다 ([관계에 타입 추가](/schema/admin)).

## 관계

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Object Route` | 결재 대상 | `Route` | 이 결재선으로 결재할 객체. 대상에 쓸 템플릿을 미리 정해 둘 때는 `to` 가 `Route Template` |
| `Route Node` | `Route`, `Route Template` | `Person`, `Group Proxy`, `Route Task User` | 결재선 노드. 결재선에 들어간 결재자 한 명(또는 그룹 하나)과 그 순서 |
| `Route Task` | `Inbox Task` | `Route` | 결재 작업이 속한 결재선 |
| `Project Task` | `Inbox Task` | `Person`, `Group Proxy`, `Route Task User` | 결재 작업의 현재 담당자. `Route Task User` 는 역할이나 예전 방식의 그룹일 때 |
| `Candidate Assignee` | `Inbox Task` | `Group Proxy` | 결재 작업을 처음 배정받은 그룹. 그룹의 한 사람이 작업을 맡은 뒤에도 남음 |
| `Initiating Route Template` | `Route` | `Route Template` | 결재선을 만들 때 쓴 템플릿 |
| `Project Route` | `Route` | `Person` | 결재선의 소유자. 처음에는 만든 사람이고, 소유자를 바꾸면 이 연결도 바뀜 |
| `Route Scope` | 작업공간(`Workspace`), 폴더(`Workspace Vault`), 프로젝트(`Project Space`) | `Route` | 결재자를 고를 수 있는 범위 |
| `Task Sub Route` | `Inbox Task` | `Route` | 결재 작업 안에서 따로 진행하는 하위 결재선 |
| `Link Route Template` | `Route Template` | `Route Template` | 이 결재가 끝나면 이어서 만들 결재선의 템플릿 |
| `Applies To` | `Route Template` | 적용 대상 | 어떤 타입을 어떤 상태에서 승급할 때 이 템플릿으로 결재선을 만들지 ([승급하면 결재선이 생기는 경우](/data-model/route-actions#승급하면-결재선이-생기는-경우)) |

이 관계들의 [심볼릭 이름](/schema/#심볼릭-이름)(실제 이름 대신 코드에서 쓰는 고정된 이름)은 `relationship_ObjectRoute` 처럼 `relationship_` 뒤에 공백을 뺀 관계 이름을 붙인 것입니다.

**select 로 따라가기**

| 지금 객체 | 읽을 것 | select |
| --- | --- | --- |
| 결재 대상 | 결재선 | `from[Object Route].to.name` |
| `Route` | 결재 대상 | `to[Object Route].from.name` |
| `Route` | 결재자 | `from[Route Node].to.name` |
| `Route` | 결재 작업 | `to[Route Task].from.id` |
| `Inbox Task` | 결재선 | `from[Route Task].to.name` |
| `Inbox Task` | 담당자 | `from[Project Task].to.name` |
| `Inbox Task` | 결재 대상 | `from[Route Task].to.to[Object Route].from.name` |

**끝이 객체가 아니라 연결인 관계.** 결재 작업마다 대상이 다를 수 있어서, 어느 작업이 어느 대상의 것인지 연결로 한 번 더 저장합니다. 보통은 위 표의 마지막 행으로 충분합니다.

| 관계 | 시작(from) | 끝(to) | select |
| --- | --- | --- | --- |
| `Node Content` | `Object Route` 연결 | `Route Node` 연결 | `Route Node` 에서 `tomid[Node Content].fromrel[Object Route].from.name` |
| `Task Content` | `Object Route` 연결 | `Inbox Task` 객체 | `Inbox Task` 에서 `to[Task Content].fromrel[Object Route].from.name` |

예전 화면의 결재 마법사로 만든 결재선에는 `Member Route`(`Route` 에서 구성원으로) 연결이 더 있을 수 있습니다. 지금 결재 위젯은 이 연결을 만들지 않습니다.

## 속성

**`Route` 객체**

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Route Status` | 결재가 진행 중인지 | `Not Started`(시작되지 않음), `Started`(시작됨), `Stopped`(중지됨), `Finished`(종료됨) |
| `Route Completion Action` | 결재가 모두 끝나면 자동으로 할 일 | `Promote Connected Object`(연결된 개체 진행), `Notify Route Owner`(결재 라인 소유자에게 알림) |
| `Route Base Purpose` | 결재 목적 | `Approval`(승인), `Review`(검토), `Standard`(표준) |
| `Auto Stop On Rejection` | 반려되면 결재를 언제 중지할지 | `Immediate`(즉시), `Deferred`(그 단계가 끝난 뒤) |
| `Demote On Rejection` | 반려되면 대상을 강등할지 | `Yes` 면 강등 |
| `Current Route Node` | 지금 단계의 번호 | `1`, `2` … |
| `Route Activity State` | 화면의 활동 상태 | `Awaiting Approval`(승인 대기 중), `Approved`(승인됨), `Rejected`(거부됨) 등 |
| `Restrict Members` | 결재자를 고를 범위 | `All`(전체), `Organization`(조직), 또는 작업공간·폴더·프로젝트의 id |
| `Requires ESign` | 승인할 때 전자 서명을 받을지 | `True`, `False` |
| `Stop Comments` | 중지한 사유 | 문자열 |

**`Route Node` 연결** (결재선 노드)

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Route Sequence` | 순서. **번호가 같으면 동시에(병렬), 다르면 순서대로(순차) 진행** | `1`, `2` … |
| `Parallel Node Procession Rule` | 번호가 같은 결재자가 여러 명일 때 다음 단계로 넘어가는 조건 | `All`(모두 끝내야 함), `Any`(한 명만 끝내면 됨) |
| `Route Action` | 이 결재자가 할 일. 화면 이름은 Expected Action(예상 실행) | `Approve`(승인), `Comment`(코멘트), `Notify Only`(알림 전용), `Information Only`(정보 전용), `Investigate`(조사) |
| `Title`, `Route Instructions` | 결재 작업의 제목, 지침 | 문자열 |
| `Scheduled Completion Date` | 완료 예정일(화면 Due Date) | 날짜 |
| `Assignee Set Due Date` | 완료일을 결재자가 정하게 할지 | `Yes`, `No` |
| `Allow Delegation` | 다른 사람에게 위임할 수 있는지 | `TRUE`, `FALSE` |
| `Review Task` | 결재자가 끝낸 작업을 결재선 소유자가 한 번 더 검토할지 | `Yes`, `No` |
| `Route Node ID` | `Inbox Task` 와 짝을 맞추는 값 | 연결의 `physicalid`. `id` 가 아님. 옛 데이터에는 `id` 가 들어 있을 수 있음 |

**`Inbox Task` 객체.** 결재 작업이 만들어질 때 위 표의 값이 복사됩니다. 그 밖에 아래 속성이 있습니다. `Route Sequence` 와 `Parallel Node Procession Rule` 은 복사되지 않으므로 순서는 `Route Node` 에서 읽습니다.

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Approval Status` | 결재자가 고른 결과 | `None`(없음), `Approve`(승인), `Reject`(반려. 화면 이름은 '거부'), `Abstain`(기권), `Ignore`(무시), `Signature Reset`(서명 재설정) |
| `Comments` | 결재 의견 | 문자열 |
| `Reviewers Comments` | 결재선 소유자의 검토 의견 | 문자열 |
| `Actual Completion Date` | 끝낸 날 | 날짜 |

- `Approval Status`, `Comments`, `Actual Completion Date` 는 사람이 결재 작업을 끝내면 **`Route Node` 연결에도** 복사됩니다. 그래서 결재선만 읽어도 결과를 조회할 수 있습니다. `Any` 단계에서 다른 사람이 먼저 끝냈거나 반려되어 **자동으로 끝난 작업의 값은 복사되지 않으므로** `Inbox Task` 에서 확인합니다.
- `Abstain` 은 기권입니다. 지금 결재 위젯에는 "기권" 으로 나오지만 예전 화면에는 "취소" 로 나옵니다. 결재를 취소했다는 뜻이 아닙니다.

**`Object Route` 연결** (대상의 어느 상태에서 받는 결재인지)

| 속성 | 뜻 | 값 |
| --- | --- | --- |
| `Route Base Policy` | 대상의 정책 | 심볼릭 이름 (`policy_MyDocPolicy`) |
| `Route Base State` | 결재를 받을 때의 대상 상태. 대상이 이 상태일 때만 결재를 시작함 | 심볼릭 이름 (`state_InWork`). 특정 상태로 정하지 않으면 `Ad Hoc` |
| `Route Target State` | 결재가 끝나면 대상을 승급할 상태 | 심볼릭 이름. 비어 있으면 바로 다음 상태 |

- 여기에는 화면 이름도 실제 이름도 아닌 **심볼릭 이름** 이 들어갑니다. 실제 이름을 넣으면 정책, 상태를 찾지 못합니다.
- 변경이나 이슈 화면에서 만든 결재선이면, 어느 업무에서 만들었는지(`Change Action`, `Change Order`, `Change Request`, `Issue`)도 이 연결에 저장됩니다. 이런 결재선은 진행 중에 대상을 추가하거나 빼지 못하게 하는 제한([설정](#설정) 의 `ENXAddRemoveRouteContent`)을 받지 않습니다. 대신 관리자(`VPLMAdmin`)가 아니면 지울 수 없습니다.

## 상태

**`Route` 정책**

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 승급할 때의 조건과 처리 |
| --- | --- | --- | --- |
| `Define` | Draft / 초안 | 결재선을 작성하는 중 | 대상이 `Route Base State` 의 상태인지 검사하고, 첫 단계의 결재 작업을 만듦 |
| `In Process` | To Do / 할 일 | 결재 진행 중. 중지된 결재선도 이 상태임 | 마지막 결재 작업이 끝나면 자동으로 승급 |
| `Complete` | Completed / 완료됨 | 결재가 모두 끝남 | |
| `Archive` | Archived / 보관됨 | 완료된 결재선을 보관하는 상태 | |

결재가 진행 중인지 중지되었는지는 상태와 `Route Status` 를 **함께** 봐야 알 수 있습니다.

| 상태 | `Route Status` | 뜻 |
| --- | --- | --- |
| `Define` | `Not Started` | 아직 시작하지 않음 |
| `In Process` | `Started` | 진행 중 |
| `In Process` | `Stopped` | 반려되었거나 소유자가 중지함 |
| `Complete` | `Finished` | 완료 |

**`Inbox Task` 정책**

| 실제 상태 | 화면 이름 | 뜻 | 조건과 처리 |
| --- | --- | --- | --- |
| `Assigned` | To Do / 할 일 | 결재자가 처리할 차례 | 승급할 때 담당자, 의견, 하위 결재선을 검사. `Review Task` 가 `No` 면 `Complete` 까지 한 번에 승급 |
| `Review` | In Approval / 승인 중 | 결재자는 끝냈고 결재선 소유자가 검토할 차례. `Review Task` 가 `Yes` 일 때만 이 상태에 머무름 | 승급할 때 결재선 소유자인지, 검토 의견이 있는지 검사 |
| `Complete` | Completed / 완료됨 | 결재 작업을 끝냄 | 이 상태가 되면 같은 단계의 작업이 모두 끝났는지 확인하고, 다음 단계의 결재 작업을 만들거나 결재선을 완료함 |

화면의 "승인 중" 은 결재자의 승인을 기다리는 상태가 **아닙니다**. 결재자를 기다리는 것은 "할 일"(`Assigned`) 입니다.

**`Route Template` 정책**

| 실제 상태 | 화면 이름 | 뜻 |
| --- | --- | --- |
| `Inactive` | Draft / 초안 | 작성 중. 결재선을 만들 때 고를 수 없음 |
| `Active` | Released / 릴리즈됨 | 결재선을 만들 때 고를 수 있음 |
| `Archive` | Archived / 보관됨 | 더 쓰지 않음 |

## 설정

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `emxComponents.Routes.EnforceAssigneeApprovalComments` | `true` | 결재자가 의견을 반드시 입력해야 하는지 |
| `emxComponents.Routes.EnforceOwnerReviewComments` | `true` | 결재선 소유자가 검토 의견을 반드시 입력해야 하는지 |
| `emxComponents.Routes.ShowCommentsForTaskApproval` | `true` | 승인할 때 의견 입력란을 표시할지 |
| `emxFramework.Routes.RouteVisibility` | `true` | 결재 목록에 내가 만든 결재선과 내가 결재자인 결재선을 함께 표시할지 |
| `emxFramework.Routes.EnableFDA` | `false` | `true` 면 승인할 때 본인 확인을 하고, 대상 객체의 이력에도 승인을 남김 |
| `emxFramework.Routes.EnableMails` | `false` | 결재 메일을 보낼지 |
| `emxComponents.RouteTemplate.AppliesTo.SupportedPolicies` | `policy_Document` 등 | 템플릿의 적용 대상으로 고를 수 있는 정책의 심볼릭 이름, 쉼표로 구분 |
| `emxSystem.Route.StateBlockNone.Type` | (빈 값) | 결재를 받을 상태를 정하지 않는 대상 타입의 심볼릭 이름, 쉼표로 구분. 여기에 적은 타입은 결재가 끝나도 **승급되지 않음** |
| `emxFramework.AdHocRoutesBlockLifecycle` | 파일에 없음. 없으면 `false` 와 같음 | `true` 면 `Ad Hoc` 결재도 끝날 때까지 대상의 승급을 막음 |
| `emxSystem.Route.EnforceSignature` | 파일에 없음. 없으면 `true` 와 같음 | `true` 면 정책의 서명(signature. 승급하기 전에 받는 승인으로, 결재선과 다른 기능)이 끝나지 않은 대상은 결재가 끝나도 승급되지 않음 |

`emxComponents.` 로 시작하는 키와 `emxFramework.Routes.RouteVisibility` 는 `emxComponents.properties` 에, 나머지는 `emxSystem.properties` 에 있습니다. 파일에 없는 키는 [`emxFrameworkCustom.properties`](/properties/system-settings#emxframeworkcustom-properties) 에 추가해서 값을 정합니다. 서버에서 값을 바꾸었다면 이 표와 다를 수 있습니다.

**expression 에 저장되는 설정.** 관리 화면에서 고른 값은 expression 에 저장됩니다.

| expression | 값 | 뜻 |
| --- | --- | --- |
| `ENXAddRemoveRouteContent` | `false` | 진행 중인 결재선에 대상을 추가하거나 빼지 못하고, 그 결재선을 지우지도 못하게 함. 다른 값이거나 없으면 막지 않음 |
| `ENXRouteMandatory` | `true` | 적용 대상 규칙이 켜진 승급에서 조건에 맞는 템플릿이 없으면 승급을 막음 |
| `ENXESignRequiresESign` | `All` | 목적이 `Approval`, `Standard` 인 결재선을 만들 때 `Requires ESign` 을 `True` 로 설정 |

## 내 서버에서 확인하기

**내 타입을 결재할 수 있는지.** 첫째 문장의 결과에서 `from` 쪽에 내 타입이나 그 상위 타입이 있어야 합니다.

```text
print relationship 'Object Route' select fromtype totype attribute dump |;
print relationship 'Route Node' select fromtype totype attribute dump |;
```

**상태와 트리거.** 결재 페이지에서 "검사함", "만듦" 이라고 설명한 처리는 대부분 정책의 트리거가 합니다. 트리거가 빠져 있으면 그 처리는 실행되지 않습니다.

```text
print policy 'Route' select state dump |;
print policy 'Route' select state[Define].trigger state[In Process].trigger dump |;
print policy 'Inbox Task' select state[Assigned].trigger state[Review].trigger state[Complete].trigger dump |;
print relationship 'Object Route' select trigger dump |;
```

**등록된 프로그램.** 위 결과의 괄호 안에 나온 이름으로 찾거나, 결재를 처리하는 프로그램의 이름으로 찾습니다.

```text
temp query bus 'eService Trigger Program Parameters' * *
    where "attribute[eService Program Name] matchlist 'emxCommonInitiateRoute,emxCommonCompleteTask,emxInboxTask,emxRoute' ','"
    select current attribute[eService Program Name] attribute[eService Method Name] dump |;
```

`current` 가 `Active` 가 아니면 실행되지 않습니다 ([트리거 확인하기](/trigger/register#_5-확인하기)).

**결재 대상의 승급을 막는 검사가 등록되어 있는지.** 내 정책에 `emxTriggerUtil` 의 `eServiceCheckRoutes_if` 가 등록되어 있어야, 끝나지 않은 결재가 있을 때 승급이 막힙니다 ([대상을 직접 승급할 때](/data-model/route-actions#대상을-직접-승급할-때)).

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

`state_InWork` 처럼 `state_` 로 시작하는 것이 심볼릭 이름이고, `value` 뒤가 실제 상태 이름입니다. 심볼릭 이름이 없는 상태는 `Route Base State` 로 지정할 수 없습니다.

**속성 값 목록과 expression**

```text
print attribute 'Route Action' select range dump |;
print attribute 'Approval Status' select range dump |;
list expression 'ENX*Route*' select name value dump |;
list expression 'ENXESign*' select name value dump |;
```
