# 이슈 <Badge type="info" text="원본 분석" />

이슈는 해결해야 할 문제나 조사하고 개선할 점을 등록한 뒤, 담당자를 정해 **끝날 때까지 관리하는 업무** 입니다. 데이터로는 `Issue` 객체 하나에 담당자 같은 사람, 문제가 있는 대상 객체, 문제를 해결할 변경을 연결합니다.

2023x 무렵 저장 구조가 크게 바뀌었습니다. 예전 자료에 나오는 `Issue`, `Assigned Issue` 관계로 찾으면 지금 화면의 값이 나오지 않습니다.

## 한눈에 보기

```model
Company @ 1,3 회사, 조직
Issue @ 2,3 이슈
Person @ 3,1 사람
대상 객체 @ 3,2 부품, 문서 등
해결된 아이템 @ 3,3 고친 객체
솔루션 @ 3,4 변경, 프로젝트 등
컨텍스트 @ 3,5 배경 객체
Route @ 3,6 결재선
Issue -> Person : Change Coordinator, Technical Assignee, Change Contributor, Change Follower
Issue ~> 대상 객체 : Issue.Affected Item
Issue ~> 해결된 아이템 : Issue.Resolution Item
Issue -> 솔루션 : Resolved To
Issue -> 컨텍스트 : Additional Context
Issue -> Route : Object Route
Company -> Issue : Reporting Organization
```

- **사람은 모두 이슈에서 사람 쪽으로 연결합니다.** 조정자, 담당자, 참여자, 업무 관련자는 관계 이름으로 구별합니다. 사람 대신 사용자 그룹을 지정하면 `to` 쪽이 `Person` 이 아니라 `Group Proxy` 입니다.
- **영향 받은 아이템과 해결된 아이템은 관계가 아닙니다.** 점선으로 그린 [경로(path)](/data-model/path) 로 저장되어 `expand bus` 에 나오지 않습니다.
- 화면의 "솔루션" 과 "해결된 아이템" 은 서로 다른 항목입니다. 솔루션은 문제를 해결하려고 진행하는 변경, 프로젝트, 프로젝트 작업(`Resolved To` 관계)이고, 해결된 아이템은 그 결과로 고쳐진 객체입니다.
- **화면의 상태 이름과 실제 이름이 다릅니다.** 화면의 "작업 중" 은 `Active`, "완료됨" 은 `Closed` 입니다. [상태](#상태)
- 해결한 이슈도 취소한 이슈도 상태는 `Closed` 입니다. 인터페이스 `Issue Cancelled` 가 있으면 취소한 것입니다.

## 타입

| 타입 | 화면 이름 | 설명 | 정책 |
| --- | --- | --- | --- |
| `Issue` | 이슈 | 등록해서 해결할 때까지 관리하는 문제 하나 | `Issue` |
| `Issue` | 템플릿 | 이슈를 만들 때 고르는 템플릿. 인터페이스 `Issue Template Details` 를 가짐 | `Issue Template` |

**템플릿도 타입이 `Issue`** 입니다. 이슈만 찾거나 셀 때는 정책으로 거릅니다.

```text
temp query bus 'Issue' * * where "policy == 'Issue'"
    select id attribute[Title] current dump |;
```

이름은 자동 번호입니다. 화면에 보이는 제목은 이름이 아니라 `Title` 속성입니다.

## 관계

| 관계 | 시작(from) | 끝(to) | 화면 이름 |
| --- | --- | --- | --- |
| `Change Coordinator` | `Issue` | `Person`, `Group Proxy` | 조정자 |
| `Technical Assignee` | `Issue` | `Person`, `Group Proxy` | 담당자 |
| `Change Contributor` | `Issue` | `Person`, `Group Proxy` | 참여자 |
| `Change Follower` | `Issue` | `Person`, `Group Proxy` | 업무 관련자. 진행 상황을 통보받는 사람 |
| `Resolved To` | `Issue` | `Change Action` 같은 변경, `Task`(프로젝트 작업), `Project Space`(프로젝트) | 솔루션. 이 이슈를 해결하려고 진행하는 일 |
| `Additional Context` | `Issue` | 프로젝트 등 | 컨텍스트. 이슈를 이해하는 데 참고할 배경 객체 |
| `Reference Document` | `Issue` | 문서 | 첨부 파일 ([문서](/data-model/document)) |
| `Object Route` | `Issue` | `Route` | 승인 ([결재](/data-model/route)) |
| `Reporting Organization` | 조직 | `Issue` | 보고 조직 |
| `Design Responsibility` | 조직 | `Issue` | 담당 조직 |
| `Classified Item` | 분류 | `Issue` | 분류. 이슈가 속한 분류 항목 |

**경로로 저장된 것**

| 경로 | 주인 | 가리키는 것 | 화면 이름 |
| --- | --- | --- | --- |
| `Issue.Affected Item` | `Issue` | 문제가 있는 객체 (부품, 문서 등) | 영향 받은 아이템 |
| `Issue.Resolution Item` | `Issue` | 문제를 해결하면서 고친 객체 | 해결된 아이템 |

3D 화면에서 조립품 안의 구성품을 선택해 등록하면, `Issue.Affected Item` 경로 하나에 **맨 위 제품부터 그 구성품까지** 순서대로 저장됩니다. 실제 대상은 마지막 요소입니다. 선택한 지점의 좌표는 그 경로의 속성 `Issue 3D Location.X Axis`, `Y Axis`, `Z Axis` 에 있습니다.

::: details 예전 구조 (옮기지 않은 옛 데이터에서 볼 수 있음)
| 예전 | 지금 |
| --- | --- |
| `Issue` 관계 (`Issue` → 대상) | 경로 `Issue.Affected Item` |
| `Assigned Issue` 관계 (`Person` → `Issue`) | `Technical Assignee`. 방향이 반대로 바뀜 |
| `Co-Owners` 속성 (사용자 이름을 `~` 로 구분해 적음) | `Change Coordinator` 관계 |
| `Follower` 관계 (`Person` → `Issue`) | `Change Contributor`. 방향이 반대로 바뀜 |
| `Resolved To` 로 연결한 일반 객체 | 경로 `Issue.Resolution Item`. 변경, 프로젝트 작업, 프로젝트는 지금도 `Resolved To` 로 연결 |
:::

## 속성

| 속성 | 화면 이름 | 값 |
| --- | --- | --- |
| `Title` | 제목 | |
| `Priority` | 우선순위 | `Low` 낮음, `Medium` 보통, `High` 높음, `Urgent` 긴급, `Pre-assigned` 미리 할당됨 |
| `Change.Completion Date Due` | 완료 기한 | 날짜 |
| `Change.Start Date Estimated`, `Change.Completion Date Estimated` | 계획된 시작일, 완료일 | 날짜 |
| `Change.Start Date Actual`, `Change.Completion Date Actual` | 실제 시작일, 완료일 | 날짜. 상태가 바뀔 때 자동으로 들어감 |
| `Resolution Recommendation` | 권장 솔루션 | |
| `ResolutionStatement` | 완료 설명 | 완료할 때 적은 설명. **속성 이름에 공백이 없음** |
| `Action Taken` | 취한 조치 | |
| `Waiting On` | 승인 켜기, 끄기 | `Unassigned` 면 꺼짐. 켜면 `Analyst` |

- 날짜 속성은 이름이 `Change.` 으로 시작합니다. 예전 이름인 `Estimated End Date`, `Resolution Date` 에는 지금 화면의 값이 없습니다.
- `Waiting On` 은 "누구를 기다리는지" 라는 이름과 달리, 지금은 **이 이슈에 승인을 쓰는지** 를 저장합니다.

## 상태

정책 `Issue` 의 상태입니다.

| 실제 상태 | 화면 이름 | 이 상태가 될 때 자동으로 처리되는 일 |
| --- | --- | --- |
| `Create` | Draft / 초안 | |
| `Assign` | To Do / 할 일 | 비어 있으면 실제 시작일을 채움. 승인을 쓰면 결재선을 만듦 |
| `Active` | In Work / 작업 중 | 이 단계의 승인을 켰으면 결재선을 만듦. 기본은 꺼짐 |
| `Review` | In Approval / 승인 중 | 승인을 쓰면 결재선을 만듦 |
| `Closed` | Completed / 완료됨 | 비어 있으면 실제 완료일을 채움. 승급해서 끝나면 인터페이스 `Issue Resolved` 를 추가. "완료로 표시" 에서 취소됨을 고르면 `Issue Cancelled` 를 추가 |

어느 상태에서 결재선을 만드는지는 [설정](#설정) 에 따라 다릅니다. 표는 기본값일 때입니다.

정책 `Issue Template` 의 상태는 `PRIVATE`(Personal / 개인), `RELEASED`(Released / 릴리즈됨) 둘입니다.

## 동작별 데이터 변화

### 만들기

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 객체 | 타입 `Issue`, 정책 `Issue`, 이름은 자동 번호. 제목을 입력하지 않으면 `Title` 에 이름이 들어감 |
| 2 | 속성 | 완료 기한과 계획된 날짜를 검사. 이미 지난 날짜이거나 완료일이 시작일보다 앞서면 만들지 않음 |
| 3 | 사람 | 고른 조정자, 담당자, 참여자, 업무 관련자를 연결하고 읽기 권한을 줌 |
| 4 | 조직 | 고르지 않으면 이슈의 소유 조직을 보고 조직과 담당 조직으로 모두 연결 |
| 5 | 결재선 | 승인을 쓰고 초안 단계의 승인을 켜 두었으면 만듦 |

### 사람 추가

사람을 추가하면 연결과 함께 **이슈를 볼 권한** 도 줍니다. 담당자로 `userA` 를 추가하면 아래처럼 바뀝니다.

| 바뀌는 것 | 내용 |
| --- | --- |
| 연결 | `Issue` 에서 `Person` 으로 `Technical Assignee` |
| 권한 | 그 사람의 개인 협업 공간(`userA_PRJ`)에 읽기 권한을 [공유](/schema/api/access#공유). 공유 항목 이름은 `Assignee_Access` |
| 결재선 | 지금 상태에 진행 중인 결재선이 있고 담당자가 승인하는 단계이면, 추가한 사람의 결재 작업도 만듦 |

공유 항목 이름은 조정자 `Coowner_Access`, 참여자 `Contributor_Access`, 업무 관련자 `Follower_Access` 입니다. 코드에서 `connect` 만 호출하면 권한과 결재 작업이 빠집니다. [JPO 로 만들기](#jpo-로-만들기) 에 있는 메서드를 씁니다.

### 다음 단계로 승급하기

솔루션으로 연결한 **변경(CA, CO, CR)의 진행 상태** 를 먼저 검사합니다. 취소한 변경은 제외합니다.

| 승급하거나 강등할 때 | 막히는 조건 |
| --- | --- |
| 할 일 → 작업 중 | 연결한 변경이 있는데 하나도 작업을 시작하지 않음 |
| 작업 중 → 승인 중, 완료 | 연결한 변경 가운데 끝나지 않은 것이 있음 |
| 할 일, 작업 중에서 강등 | 연결한 변경이 이미 작업 중 |

- CA 와 CO 는 `In Work` 부터, CR 은 `Approved` 부터 작업을 시작한 것으로 봅니다.
- 연결한 변경이 없으면 권한만 검사합니다. 소유자, 조정자, 담당자, 참여자마다 할 수 있는 일이 상태별로 다릅니다.
- "승인이 필요하므로 이슈를 수동으로 승격시킬 수 없습니다" 는 **지금 상태에 진행 중인 결재선** 이 있을 때 나오는 메시지입니다. 결재자가 자기 결재 작업을 승인해 결재선이 완료되면 이슈가 자동으로 승급합니다.

### 완료로 표시

"해결됨" 과 "취소됨" 가운데 하나를 고릅니다. 어느 단계에 있든 `Closed` 로 **바로 바뀝니다.** 한 단계씩 승급하지 않으므로, 회사가 중간 상태의 승급 트리거에 등록한 처리는 실행되지 않는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 완료할 때 반드시 실행되어야 하는 처리라면, 이 버튼으로 완료해도 실행되는지 먼저 시험합니다.

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 속성 | 비어 있으면 실제 완료일 |
| 2 | 결재선 | 지금 상태에 진행 중인 결재선을 종료 |
| 3 | 인터페이스 | 해결됨은 `Issue Resolved`, 취소됨은 `Issue Cancelled` |
| 4 | 속성 | 완료 설명을 `ResolutionStatement` 에 |
| 5 | 상태 | `Closed` |

**해결됨** 은 아래 가운데 하나라도 해당하면 막힙니다. 취소됨은 결재와 변경을 검사하지 않고, 마지막 행의 규칙과 권한만 검사합니다.

| 메시지 | 원인 |
| --- | --- |
| 승인 프로세스가 진행 중이므로 … | 지금 상태에 진행 중인 결재선이 있음 |
| … 하나 이상의 승인 프로세스를 우회하므로 … | 승인을 쓰는 이슈인데 뒤 단계에 남은 승인이 있음 |
| 연결된 하나 이상의 해결 중인 변경이 최종 상태에 도달하지 못했으므로 … | 솔루션으로 연결한 변경이 끝나지 않음 |
| 관리자가 정의한 규칙에 따라 … | [설정](#설정) 에서 이 버튼을 꺼 둠 |

### 다시 열기

| 완료한 방법 | 돌아가는 상태 | 결재선 |
| --- | --- | --- |
| 해결됨 | `Active` (작업 중) | 그 단계의 승인을 켜 두었으면 다시 만듦 |
| 취소됨 | `Create` (초안) | 만들지 않음 |

완료할 때 추가한 인터페이스와 실제 완료일은 지워집니다.

### 소유자 변경, 삭제

- 소유자를 바꾸면 지금 상태에 진행 중인 결재선의 소유자, 조직, 협업 공간도 이슈와 같게 바뀝니다.
- `list expression 'AuthoringPrivilegesOnTargetOwnershipActive' select value dump;` 의 결과가 `true` 인 서버에서는, 새 소유자가 이슈의 조직과 협업 공간에서 기여자 역할 이상을 가지고 있어야 합니다.
- 이슈를 지우면 진행 중인 결재선을 종료하고 `Object Route` 연결을 해제합니다. 이슈를 통해 첨부 문서에 준 읽기 권한도 회수합니다. 결재선 객체는 지우지 않습니다.

## 바로 쓰는 쿼리

### 이슈 하나의 사람 모두 보기

```text
print bus 1234.5678.9012.3456 select owner
    from[Change Coordinator].to.name
    from[Technical Assignee].to.name
    from[Change Contributor].to.name
    from[Change Follower].to.name;
```

```text
business object  Issue Iss-0000012 A
    owner = userA
    from[Change Coordinator].to.name = userB
    from[Technical Assignee].to.name = userC
    from[Technical Assignee].to.name = userD
```

사람마다 한 행씩 나오므로 `dump` 를 쓰지 않는 편이 읽기 쉽습니다. 사용자 그룹이면 그룹 이름이 나옵니다. 그룹의 구성원은 `from[Technical Assignee].to[Group Proxy].from[Group Member].to.name` 으로 봅니다.

### 내가 담당자인 열린 이슈

이슈 전체를 검색하는 것보다 **사람 객체에서 연결을 거꾸로 따라가는 것** 이 빠릅니다.

```text
expand bus 'Person' 'userA' '-' to rel 'Technical Assignee' type 'Issue'
    select bus id attribute[Title] current attribute[Change.Completion Date Due]
    where "current != 'Closed'" dump |;
```

사용자 그룹으로 지정된 이슈는 나오지 않습니다. 그룹(`Group Proxy`) 에서 같은 방법으로 한 번 더 찾습니다.

### 이 부품의 이슈

이슈의 대상은 경로로 저장되어 `expand` 로는 찾을 수 없습니다. 부품의 **물리 id** 로 경로를 검색합니다.

```text
print bus 2345.6789.0123.4567 select physicalid dump;
query path type 'Issue.Affected Item' endswithany 부품물리id select owner.physicalid dump |;
```

조립품 안의 위치로 등록한 이슈까지 나오도록 경로의 마지막 요소로 찾습니다(`endswithany`). 한 이슈가 이 부품을 여러 위치에서 가리키면 같은 이슈가 여러 행 나옵니다. 개정한 부품이라면 리비전마다 물리 id 가 다르므로 리비전별로 찾습니다.

### 이슈의 영향 받은 아이템, 해결된 아이템

```text
print bus 1234.5678.9012.3456 select
    paths[Issue.Affected Item].path.id
    paths[Issue.Resolution Item].path.id;
print path 경로id select element.physicalid element.type element.kind;
```

첫째 문장으로 경로의 id 를 읽고, 둘째 문장으로 경로마다 들어 있는 요소를 읽습니다. 요소가 여러 개면 `element.physicalid` 의 마지막 값이 실제 대상입니다.

### 취소한 이슈와 해결한 이슈 구별하기

```text
temp query bus 'Issue' * * where "current == 'Closed' && interface[Issue Cancelled] == TRUE"
    select id attribute[Title] dump |;
temp query bus 'Issue' * * where "current == 'Closed' && interface[Issue Cancelled] == FALSE"
    select id attribute[Title] attribute[ResolutionStatement] dump |;
```

## JPO 로 만들기

이슈를 만들고 담당자와 영향 받은 아이템을 추가합니다. 권한과 조직도 함께 설정됩니다.

```java
import com.dassault_systemes.enovia.issue.factory.XIssueFactory;
import com.dassault_systemes.enovia.issue.modeler.IXIssue;
import com.dassault_systemes.enovia.issue.modeler.IXIssueCreateParameters;
import com.dassault_systemes.enovia.issue.service.IXIssueServices;
import com.matrixone.apps.common.Issue;

public String createIssue(Context context, String[] args) throws Exception {
    String title = args[0];
    String assignee = args[1];
    String partId = args[2];
    AttributeList attributes = new AttributeList();
    attributes.add(new Attribute(new AttributeType("Title"), title));
    attributes.add(new Attribute(new AttributeType("Priority"), "Medium"));
    boolean started = false;
    try {
        started = ContextUtil.startTransaction(context, true);
        IXIssueServices services = XIssueFactory.createIssueFactory();
        IXIssueCreateParameters params = services.createIssueCreateParameters();
        params.setType("Issue");
        params.setAttributes(attributes);
        params.addAssignees(List.of(assignee));
        IXIssue issue = services.createIssue(context, params);
        String partPhysicalId = DomainObject.newInstance(context, partId).getInfo(context, "physicalid");
        new Issue().addAffectedItem(context, issue.getPhysicalId(), partPhysicalId);
        if (started) {
            ContextUtil.commitTransaction(context);
        }
        return issue.getPhysicalId();
    } catch (Exception e) {
        if (started) {
            ContextUtil.abortTransaction(context);
        }
        throw e;
    }
}
```

- 승인을 쓰는 이슈로 만들려면 속성 목록에 `Waiting On` 을 `Analyst` 로 추가합니다. [설정](#설정) 이 기본값(`UserChoice`)인데 이 값을 넣지 않으면, 승인을 쓰지 않는 이슈가 되어 결재선이 생기지 않습니다.
- `addAffectedItem` 에는 객체 id 가 아니라 **물리 id** 를 전달합니다. 이미 등록된 대상인지는 물리 id 로 비교하고, 같으면 오류 없이 건너뜁니다. 객체 id 를 전달하면 이 비교가 맞지 않아, 오류가 나거나 같은 대상이 한 번 더 등록될 수 있습니다.
- 사람은 `issue.addUserAsAssignee(context, List.of("userB"))` 처럼 추가합니다. 조정자 `addUserAsCoowner`, 참여자 `addUserAsContributor`, 업무 관련자 `addUserAsFollower` 도 쓰는 방법이 같습니다. 이미 지정된 사람을 또 추가하면 오류가 납니다.
- 해결된 아이템은 `new Issue().addResolvedItem(context, issueId, 물리id)` 로 추가합니다.
- 이슈를 만들 때 라이선스를 확인하므로, 이슈 라이선스가 없는 사용자로 실행하면 오류가 납니다.

이미 있는 이슈의 값을 읽을 때는 `services.retrieveIssueFromDatabase(context, new BusinessObject(issueId))` 가 반환한 객체에서 `getAssignees(context)`, `getConnectedAffectedItemList(context)` 를 씁니다.

## 설정

배포 설정 화면(Data Setup)의 이슈 관리 항목입니다. 이슈 하나에 승인을 쓸지는 그 이슈 화면의 승인 버튼으로 켜고 끕니다.

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `ISS_ApprovalEnforcement` | `UserChoice` | 승인을 항상 쓸지(`Always`), 쓰지 않을지(`Never`), 이슈마다 고를지(`UserChoice`) |
| `ISS_ToDoEnableApproval` | 켜짐 | 할 일 단계에서 승인을 받음 |
| `ISS_ToDoApprovers` | `Assignees` | 할 일 단계에서 승인할 사람 |
| `ISS_InApprovalEnableApproval` | 켜짐 | 승인 중 단계에서 승인을 받음 |
| `ISS_InApprovalApprovers` | `Owner,Coordinators` | 승인 중 단계에서 승인할 사람 |
| `ISS_DraftEnableApproval`, `ISS_InWorkEnableApproval` | 꺼짐 | 초안, 작업 중 단계의 승인 |
| `ISS_ToDoMandateAllUsersApproval` 등 단계마다 하나 | 꺼짐 | 켜면 승인할 사람이 모두 승인해야 다음 단계로 승급. 끄면 한 명만 승인해도 승급 |
| `ISS_ResolutionClosure`, `ISS_CancellationClosure` | 켜짐 | 완료로 표시 버튼으로 해결됨, 취소됨을 쓸 수 있음 |
| `ISS_ResolutionReopening`, `ISS_CancelledReopening` | 켜짐 | 해결한 이슈, 취소한 이슈를 다시 열 수 있음 |

승인을 켰는데 그 단계에서 승인할 사람이 한 명도 없으면, 승급할 때 "승인 정의에 해당하는 멤버를 찾을 수 없습니다" 오류가 납니다. 담당자를 먼저 지정합니다.

자동으로 만든 결재선이 완료되면 이슈가 승급하고, 반려되면 이슈가 강등됩니다. 결재선의 구조는 [결재](/data-model/route) 에 있습니다.

## 내 서버에서 확인하기

| 보고 싶은 것 | 문장 |
| --- | --- |
| 관계의 양쪽 타입 | <code>print relationship 'Technical Assignee' select fromtype totype dump &#124;;</code> |
| 이슈가 쓸 수 있는 정책 | `print type 'Issue' select policy dump;` |
| 정책의 상태 | <code>print policy 'Issue' select state dump &#124;;</code> |
| 상태에 등록된 트리거 | <code>print policy 'Issue' select state[Active].trigger dump &#124;;</code> |
| 이슈의 속성 전부 | <code>print type 'Issue' select attribute.name attribute.owner dump &#124;;</code> |
| 옛 구조가 남은 이슈 | <code>temp query bus 'Issue' * * where "to[Assigned Issue] == TRUE" select id dump &#124;;</code> |
| 경로 정의 | `print pathtype 'Issue.Affected Item';` |

조회나 개발을 시작하기 전에 마지막 두 문장으로, 옛 구조의 데이터가 남아 있는지와 이 서버에 경로가 정의되어 있는지 확인합니다.
