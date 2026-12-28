# 결재: 쿼리와 JPO <Badge type="info" text="원본 분석" />

결재 데이터를 조회하는 문장과, 코드로 결재선을 만들고 승인하는 방법입니다. 관계의 방향과 속성의 뜻은 [결재](/data-model/route), 버튼을 누를 때 바뀌는 데이터는 [결재: 동작별 데이터 변화](/data-model/route-actions) 에 있습니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 내가 지금 결재하거나 검토할 작업 | [내 결재함](#내-결재함) |
| 우리 그룹에 배정되었지만 아직 아무도 맡지 않은 작업 | [그룹에 배정된 작업](#그룹에-배정된-작업) |
| 이 문서가 받은 결재 전체 | [객체가 받은 결재 모두 보기](#객체가-받은-결재-모두-보기) |
| 누가 승인했고 의견은 무엇인지 | [결재선과 결과 한 번에 보기](#결재선과-결과-한-번에-보기) |
| 지금 누가 처리할 차례인지 | [지금 누구 차례인지 보기](#지금-누구-차례인지-보기) |
| 반려했다가 다시 승인한 기록까지 | [이력으로 보기](#이력으로-보기) |
| 기한이 지난 결재 | [기한이 지난 결재 찾기](#기한이-지난-결재-찾기) |
| 반려되거나 소유자가 중지한 결재 | [중지된 결재 찾기](#중지된-결재-찾기) |
| 결재는 끝났는데 문서가 승급되지 않은 원인 | [결재가 끝났는데 대상이 승급되지 않은 원인 찾기](#결재가-끝났는데-대상이-승급되지-않은-원인-찾기) |
| 승급하면 결재선이 생기는 타입 | [템플릿의 적용 대상 보기](#템플릿의-적용-대상-보기) |
| 퇴사한 사람이 맡은 결재의 담당자 바꾸기 | [담당자를 한꺼번에 바꾸기](#담당자를-한꺼번에-바꾸기) |
| 코드로 결재선 만들기 | [JPO 로 만들어 시작하기](#jpo-로-만들어-시작하기) |
| 코드로 승인하기 | [코드로 승인하기](#코드로-승인하기) |

## 내 결재함

결재함에는 두 종류의 작업이 나옵니다. **결재할 작업** 은 나에게 배정된 `Assigned` 작업입니다. **검토할 작업** 은 내가 소유한 결재선에서 결재자가 끝내고 내 검토를 기다리는 `Review` 작업입니다.

**결재할 작업.** 모든 작업에서 찾는 것보다 사람(`Person`)에 연결된 작업을 찾는 것이 빠릅니다.

```text
expand bus 'Person' 'userA' '-' to rel 'Project Task' type 'Inbox Task'
    select bus id attribute[Title] attribute[Route Action] attribute[Scheduled Completion Date]
        from[Route Task].to.id from[Route Task].to.attribute[Title]
    where "current == 'Assigned' && from[Route Task].to.attribute[Route Status] != 'Stopped'"
    dump |;
```

```text
1|Project Task|from|Inbox Task|IT-0000031|1|1234.5678.9012.3456|1차 승인|Approve|12/28/2026 5:00:00 PM|2345.6789.0123.4567|도면 승인
```

`Route Status` 조건을 빼면 소유자가 중지한 결재의 작업까지 나옵니다. 중지해도 작업은 `Assigned` 그대로 남기 때문입니다. 화면의 결재함에는 중지된 결재가 보이지 않습니다.

**검토할 작업**

```text
temp query bus 'Inbox Task' * *
    where "current == 'Review' && from[Route Task].to.owner == 'userA' && from[Route Task].to.attribute[Route Status] != 'Stopped'"
    select id attribute[Title] owner dump |;
```

**건수만 조회하기**

```text
eval expr 'count TRUE' on temp query bus 'Inbox Task' * *
    where "current == 'Assigned' && owner == 'userA' && from[Route Task].to.attribute[Route Status] != 'Stopped'";
```

작업이 많은 서버에서는 이 문장이 느릴 수 있습니다. 화면에 건수를 표시할 때는 첫 번째 문장의 결과 행을 세는 편이 낫습니다.

## 그룹에 배정된 작업

그룹에 배정된 작업은 사람이 아니라 그룹에 연결되고 소유자도 사람이 아니므로, 위 문장의 결과에 나오지 않습니다. 내가 속한 그룹을 먼저 찾고, 그 그룹에 연결된 작업을 찾습니다.

```text
expand bus 'Person' 'userA' '-' to rel 'Group Member' type 'Group Proxy' select bus id attribute[Title] dump |;
expand bus 그룹id to rel 'Project Task' type 'Inbox Task'
    select bus id attribute[Title] from[Route Task].to.attribute[Title]
    where "current != 'Complete' && from[Route Task].to.attribute[Route Status] != 'Stopped'"
    dump |;
```

그룹의 한 사람이 작업을 맡으면 `Project Task` 의 `to` 쪽이 그 사람으로 바뀌므로 이 결과에서 빠집니다. 처음에 배정된 그룹은 `from[Candidate Assignee].to.name` 으로 확인합니다.

역할이나 예전 방식의 그룹(MQL group)에 배정된 작업은 `Project Task` 의 `to` 쪽이 `Route Task User` 객체입니다. 어느 역할이나 그룹인지는 `attribute[Route Task User]` 에 `role_…`, `group_…` 로 저장되어 있습니다.

## 객체가 받은 결재 모두 보기

```text
expand bus 1234.5678.9012.3456 from rel 'Object Route' type 'Route'
    select bus id attribute[Title] current attribute[Route Status] islast originated
    select rel attribute[Route Base State]
    dump |;
```

```text
1|Object Route|to|Route|R-0000008|1|2345.6789.0123.4567|도면 승인|Complete|Finished|FALSE|12/01/2026 9:10:00 AM|state_InWork
1|Object Route|to|Route|R-0000008|2|3456.7890.1234.5678|도면 승인|Complete|Finished|TRUE|12/03/2026 2:20:00 PM|state_InWork
```

- 이름이 같고 리비전만 다른 행은 **다시 시작한 결재** 입니다. 최신 리비전만 보려면 `originated` 와 `select rel` 사이에 `where "islast == TRUE"` 를 넣습니다.
- `Route Base State` 의 값은 심볼릭 이름입니다. `state_InWork` 가 어느 상태인지는 `print policy 'MyDocPolicy' select property dump |` 로 확인합니다.
- 결재는 문서의 리비전마다 따로 받습니다. 이전 리비전의 결재는 이전 리비전의 id 로 조회합니다.

## 결재선과 결과 한 번에 보기

`Route Node` 연결에 결재 순서와 결과가 모두 있습니다. 아직 차례가 되지 않은 결재자도 나옵니다.

```text
expand bus 2345.6789.0123.4567 from rel 'Route Node'
    select rel attribute[Route Sequence] attribute[Title] attribute[Route Action]
        attribute[Approval Status] attribute[Comments] attribute[Actual Completion Date]
    dump |;
```

```text
1|Route Node|to|Person|userA|-|1|1차 승인|Approve|Approve|확인했습니다|12/02/2026 10:05:00 AM
1|Route Node|to|Person|userB|-|2|2차 승인|Approve|None||
```

- 첫 번째 열의 `1` 은 결재 순서가 아니라 전개한 단계입니다. 결재 순서는 리비전(`-`) 다음 열입니다.
- 결과가 결재 순서대로 나온다는 보장이 없으므로 `Route Sequence` 로 정렬합니다. 값이 문자열이므로 숫자로 바꿔서 정렬합니다. 문자열 그대로 정렬하면 `10` 이 `2` 앞에 옵니다.
- `Approval Status` 가 `None` 이면 아직 처리하지 않았거나, 의견만 남기는 작업이거나, 다른 결재자가 먼저 끝냈거나(`Any` 단계) 반려해서 자동으로 끝난 것입니다. 차례가 되었는지는 `Route Sequence` 를 결재선의 `Current Route Node` 와 비교합니다. `Actual Completion Date` 로는 알 수 없습니다. 자동으로 끝난 노드에는 비어 있고, 다시 시작한 결재선에는 이전 날짜가 남아 있을 수 있기 때문입니다.
- 의견에 줄바꿈이나 `|` 가 들어 있으면 결과의 행과 열이 어긋납니다. 프로그램에서 처리할 때는 [구분자](/schema/api/output) 를 의견에 쓰지 않을 문자로 바꾸거나 JPO 에서 읽습니다.

## 지금 누구 차례인지 보기

```text
expand bus 2345.6789.0123.4567 to rel 'Route Task' type 'Inbox Task'
    select bus id current attribute[Title] from[Project Task].to.name attribute[Scheduled Completion Date]
    where "current != 'Complete'"
    dump |;
```

`current` 가 `Assigned` 면 그 담당자가 처리할 차례이고, `Review` 면 **결재선 소유자** 가 검토할 차례입니다.

결과가 한 행도 없는데 `Route` 가 `In Process` 면 다음 단계의 작업이 만들어지지 않은 것입니다. `Route Status` 가 `Stopped` 인지 먼저 확인하고, 아니면 [다음 단계로 넘어가지 않을 때](/data-model/route-actions#승인) 를 봅니다.

문서에서 바로 조회할 수도 있습니다. 연결된 결재선이 여러 개면 어느 값이 어느 결재선의 것인지 구별하기 어려우므로, 결재선이 하나일 때 씁니다.

```text
print bus 1234.5678.9012.3456 select
    from[Object Route].to.current
    from[Object Route].to.to[Route Task].from.current
    from[Object Route].to.to[Route Task].from.from[Project Task].to.name;
```

## 이력으로 보기

승인, 반려, 의견은 `Route` 의 이력에도 한 건씩 남습니다. 결재를 재개하면 반려한 노드의 결과는 지워지지만 이력은 그대로 남으므로, **반려했다가 다시 승인한 과정** 은 이력에서 확인합니다.

```text
print bus 2345.6789.0123.4567 select history;
```

| 이벤트 | 뜻 |
| --- | --- |
| `Approve`, `Reject`, `Abstain` | 승인, 반려, 기권. 설명에 처리한 사람, 작업, 의견이 들어감 |
| `None` | 의견만 남기는 작업을 끝냄. 설명은 `was commented by` |
| `Review_Promote`, `Review_Demote` | 결재선 소유자가 검토를 끝냄, 결재자에게 돌려보냄 |
| `Start`, `Stop`, `Resume`, `Finish` | 시작, 중지, 재개, 완료 |

- 설명에 `has been Auto-Completed` 가 있으면 사람이 처리한 것이 아니라 자동으로 끝난 작업입니다. 이벤트 이름은 `Approve` 나 `Reject` 로 남으므로 승인과 반려를 셀 때 뺍니다.
- 전자 서명을 했으면 설명에 `with electronic signature` 가 들어갑니다.
- 대상 객체의 이력에는 승급만 남고 승인은 남지 않습니다. 대상에도 남기려면 `emxFramework.Routes.EnableFDA` 를 `true` 로 바꿉니다. 이렇게 하면 승인할 때 본인 확인도 합니다 ([설정](/data-model/route#설정)).
- 다시 시작한 결재는 `Route` 리비전마다 이력이 따로 있습니다. 이전 리비전의 이력도 함께 봅니다.

## 기한이 지난 결재 찾기

MQL 에는 오늘을 뜻하는 값이 없으므로 기준 날짜를 직접 적습니다 ([날짜](/schema/api/where#날짜)).

```text
temp query bus 'Inbox Task' * *
    where "current == 'Assigned' && attribute[Scheduled Completion Date] != '' && attribute[Scheduled Completion Date] < '12/24/2026' && from[Route Task].to.attribute[Route Status] == 'Started'"
    select id owner attribute[Scheduled Completion Date] from[Route Task].to.attribute[Title] dump |;
```

완료 예정일을 결재자가 정하게 해서 아직 비어 있는 작업은 나오지 않습니다. 이런 작업까지 찾으려면 작업이 만들어진 날(`originated`)을 조건으로 씁니다.

## 중지된 결재 찾기

반려된 결재와 소유자가 중지한 결재는 모두 `Route Status` 가 `Stopped` 입니다. 둘은 반려한 노드가 있는지로 구별합니다. 다시 시작한 결재선은 아직 차례가 되지 않은 노드에 이전의 `Reject` 가 남아 있을 수 있으므로, 반려한 노드의 `Route Sequence` 가 `Current Route Node` 와 같은지도 확인합니다.

**반려되어 중지된 결재**

```text
temp query bus 'Route' * *
    where "current == 'In Process' && attribute[Route Status] == 'Stopped' && from[Route Node].attribute[Approval Status] == 'Reject'"
    select id attribute[Title] owner dump |;
```

**소유자가 중지했거나, 비활성인 사람 때문에 중지된 결재**

```text
temp query bus 'Route' * *
    where "current == 'In Process' && attribute[Route Status] == 'Stopped' && !(from[Route Node].attribute[Approval Status] == 'Reject')"
    select id attribute[Title] owner attribute[Stop Comments] dump |;
```

대상이 다른 이유로 강등되면서 함께 중지된 결재도 두 번째 문장의 결과에 나옵니다.

## 결재가 끝났는데 대상이 승급되지 않은 원인 찾기

대상 하나에 대해 아래 두 문장을 실행합니다.

```text
print bus 1234.5678.9012.3456 select policy current current.satisfied state;
expand bus 1234.5678.9012.3456 from rel 'Object Route' type 'Route'
    select bus current attribute[Route Status] attribute[Route Completion Action]
    select rel attribute[Route Base Policy] attribute[Route Base State] attribute[Route Target State]
    dump |;
```

```text
1|Object Route|to|Route|R-0000008|1|Complete|Finished|Promote Connected Object|policy_MyDocPolicy|Ad Hoc|
1|Object Route|to|Route|R-0000011|1|Define|Not Started|Promote Connected Object|policy_MyDocPolicy|state_InWork|
```

| 결과 | 뜻 |
| --- | --- |
| 끝난 결재의 `Route Base State` 가 `Ad Hoc` | 결재받을 상태를 정하지 않은 결재. 끝나도 대상을 승급하지 않음 |
| `Route Completion Action` 이 `Notify Route Owner` | 끝나면 알리기만 하는 결재선 |
| `Route Base State` 가 같은 다른 결재선이 `Complete` 가 아님 | 그 결재까지 끝나야 승급됨. `Define`(초안)이어도 막음 |
| `current` 가 `state` 의 마지막 값 | 더 승급할 상태가 없음 |
| `current.satisfied` 가 `FALSE` | 정책의 서명이 끝나지 않음 ([상황별 쿼리: 승급이 안 될 때](/schema/api/cases#승급이-안-될-때)) |
| `Route Target State` 가 지금 상태에서 갈 수 없는 상태 | 결재선을 만든 뒤 정책이 바뀌었거나, 대상이 이미 다른 갈래의 상태로 승급됨 |
| 모두 이상 없음 | 승급할 때 실행되는 트리거가 막았을 수 있음. 직접 승급해서 오류 메시지를 확인 |

위 예에서는 첫 번째 결재가 `Ad Hoc` 이라 대상을 승급하지 않았고, 두 번째 결재는 초안인 채로 대상의 승급을 막고 있습니다. 원인 전체는 [마지막 승인 뒤](/data-model/route-actions#마지막-승인-뒤) 에 있습니다.

**`Ad Hoc` 으로 연결된 대상 고치기.** **아직 끝나지 않은 결재** 에만 씁니다. 이미 끝난 결재는 값을 고쳐도 대상이 승급되지 않으므로 대상을 직접 승급합니다. 가장 안전한 방법은 승급 권한이 있는 사람이 대상을 결재선에서 뺐다가 다시 추가하는 것입니다. 그럴 수 없으면 연결의 값을 바꿉니다. 값은 심볼릭 이름입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'Object Route' type 'Route' select rel id attribute[Route Base State] dump |;
mod connection 5678.1234.9012.3456 'Route Base Policy' 'policy_MyDocPolicy' 'Route Base State' 'state_InWork';
```

## 템플릿의 적용 대상 보기

승급을 눌렀는데 결재선이 생겼다면([승급하면 결재선이 생기는 경우](/data-model/route-actions#승급하면-결재선이-생기는-경우)), 어느 템플릿으로 만들어졌는지 결재선에서 확인합니다.

```text
print bus 2345.6789.0123.4567 select from[Initiating Route Template].to.id from[Initiating Route Template].to.name dump |;
```

적용 대상이 있는 템플릿을 모두 찾은 뒤, 하나를 골라 조건을 확인합니다.

```text
temp query bus 'Route Template' * * where "from[Applies To] == TRUE && current == 'Active'"
    select id attribute[Title] dump |;
expand bus 템플릿id from rel 'Applies To' select bus id dump |;
print bus 적용대상id;
```

마지막 문장은 적용 대상의 속성을 모두 보여 줍니다. 정책, 타입, 승급 전과 후의 상태, 조건식이 들어 있습니다.

## 담당자를 한꺼번에 바꾸기

퇴사하거나 부서를 옮긴 사람의 결재는 두 곳에 남아 있습니다. **이미 배정된 작업** 과 **아직 차례가 되지 않은 노드** 입니다. 그 사람을 비활성으로 바꾸기 전에 둘 다 새 담당자로 바꿉니다. 비활성인 사람이 남아 있으면 그 단계에서 결재가 중지됩니다.

**먼저 건수 확인하기**

```text
expand bus 'Person' 'userA' '-' to rel 'Project Task' type 'Inbox Task'
    select bus id current where "current != 'Complete'" dump |;
expand bus 'Person' 'userA' '-' to rel 'Route Node' type 'Route,Route Template'
    select bus id current where "current != 'Complete' && current != 'Archive'" dump |;
```

두 번째 문장에는 그 사람이 이미 처리한 노드도 나옵니다. 결재선 자체는 아직 끝나지 않았기 때문입니다.

**배정된 작업 위임하기**

```java
import com.matrixone.apps.common.InboxTask;

public void moveTasks(Context context, String[] args) throws Exception {
    String fromUser = args[0];
    String toPersonId = PersonUtil.getPersonObjectID(context, args[1]);
    String where = "current == 'Assigned' && owner == '" + fromUser + "'";
    StringList selects = new StringList("id");
    MapList tasks = DomainObject.findObjects(context, "Inbox Task", "*", where, selects);
    for (Object row : tasks) {
        InboxTask task = new InboxTask();
        task.setId((String) ((Map<?, ?>) row).get("id"));
        task.delegateTask(context, toPersonId, true);
    }
}
```

- `delegateTask` 의 세 번째 파라미터를 `true` 로 주면 `Allow Delegation` 이 `FALSE` 인 작업도 위임합니다.
- 담당자 연결과 작업의 소유자가 함께 바뀌고, 새 담당자에게 결재선을 볼 권한과 알림이 갑니다. MQL 로 `Project Task` 만 바꾸면 소유자가 이전 사람 그대로여서 새 담당자가 승인할 수 없습니다.

**아직 차례가 되지 않은 노드 바꾸기.** `Route Node` 연결의 `to` 쪽을 새 담당자로 바꿉니다. 아직 작업이 만들어지지 않았으므로 화면에서도 이 연결만 바꿉니다. 템플릿의 노드도 같은 방법으로 바꿉니다.

```text
expand bus 'Person' 'userA' '-' to rel 'Route Node' type 'Route,Route Template'
    select bus current attribute[Current Route Node]
    select rel id attribute[Route Sequence]
    dump |;
mod connection 5678.1234.9012.3456 to 새사람id;
```

| 조회된 행 | 바꿀지 |
| --- | --- |
| `Define` 인 결재선, 템플릿 | 모두 바꿈 |
| `In Process` 인 결재선 | `Route Sequence`(마지막 열)가 `Current Route Node` 보다 큰 행만 바꿈 |
| `Complete` 인 결재선 | 바꾸지 않음. 바꾸면 끝난 결재의 기록이 달라짐 |

- 지금 차례인 노드는 위의 `delegateTask` 가 함께 바꿉니다. 그래서 배정된 작업을 먼저 위임한 뒤에 이 문장을 실행합니다.
- 새 담당자가 결재선과 대상을 볼 권한은 이 관계에 등록된 트리거가 추가합니다. 그래서 `trigger off` 상태에서 바꾸면 안 됩니다. 권한을 추가하는 JPO 는 `emxRoute:grantAccessOnRouteForMembers` 입니다. <Badge type="danger" text="검증 필요" />

## JPO 로 만들어 시작하기

두 사람에게 차례로 승인을 받고, 끝나면 문서를 승급하는 결재선을 만들어 바로 시작하는 예제입니다.

```java
import com.matrixone.apps.common.Route;

public String startApproval(Context context, String[] args) throws Exception {
    String docId = args[0];
    String[] approvers = { "userA", "userB" };
    StringList selects = new StringList();
    selects.add("policy");
    selects.add("current");
    Map<?, ?> doc = DomainObject.newInstance(context, docId).getInfo(context, selects);

    Map<String, String> attributes = new HashMap<>();
    attributes.put("Route Base Purpose", "Approval");
    attributes.put("Route Completion Action", "Promote Connected Object");
    attributes.put("Auto Stop On Rejection", "Immediate");

    MapList reviewers = new MapList();
    for (int i = 0; i < approvers.length; i++) {
        Map<String, String> reviewer = new HashMap<>();
        reviewer.put("typeOfUser", "Person");
        reviewer.put("approver", approvers[i]);
        reviewer.put("Title", (i + 1) + "차 승인");
        reviewer.put("Route Instructions", "도면을 확인하고 승인해 주세요.");
        reviewer.put("Route Action", "Approve");
        reviewer.put("Route Sequence", String.valueOf(i + 1));
        reviewers.add(reviewer);
    }

    Route route = Route.createAndStartRouteFromReviewers(context, "", "문서 승인", context.getUser(), docId,
            (String) doc.get("policy"), (String) doc.get("current"), attributes, reviewers);
    route.setAttributeValue(context, "Title", "문서 승인");
    return route.getId(context);
}
```

`createAndStartRouteFromReviewers` 의 파라미터는 `context` 다음부터 차례로 이름, 설명, 소유자, 대상 id, 대상의 정책, 결재받을 상태, 결재선의 속성, 결재자 목록입니다.

- 이름을 빈 문자열로 주면 자동 번호가 붙습니다. `Title` 은 `attributes` 에 넣어도 이름으로 덮어쓰이므로 **만든 뒤에** 바꿉니다.
- 정책과 상태는 심볼릭 이름이 아니라 **실제 이름** 을 전달합니다. 메서드가 심볼릭 이름으로 바꿔 저장합니다. 심볼릭 이름이 없는 정책이나 상태에는 쓸 수 없습니다.
- 대상의 지금 상태가 결재받을 상태와 같을 때만 결재가 시작됩니다. 다음 상태에서 받을 결재를 미리 만들면 시작하지 않은 채로 남고, 대상이 그 상태로 승급될 때 [자동으로 시작](/data-model/route-actions#대상을-직접-승급할-때)됩니다.
- **`Route Base Purpose` 를 주지 않으면 `Standard`** 가 됩니다. 결재자에게 `Route Action` 도 주지 않으면 모두 `Notify Only` 가 되어, 아무도 승인하지 않은 채 결재가 끝납니다.
- 결재선의 조직과 협업 공간은 대상과 같게 정해집니다.

**결재자마다 지정할 수 있는 값**

| 키 | 뜻 | 주지 않으면 |
| --- | --- | --- |
| `typeOfUser` | 결재자의 종류. `Person`, `UserGroup`, `Role`, `Group` | 반드시 줘야 함 |
| `Route Sequence` | 순서. 번호가 같으면 동시에, 다르면 차례로 진행 | `1` |
| `Parallel Node Procession Rule` | 번호가 같은 결재자가 모두 끝내야 하는지(`All`), 한 명만 끝내면 되는지(`Any`) | 서버의 기본값 |
| `Scheduled Completion Date` | 완료 예정일 | 결재자가 정하게 함 |
| `Date Offset From`, `Due Date Offset` | 완료 예정일을 기준일에서 며칠 뒤로 정할 때의 기준일과 일수. **둘을 함께 줌** | 결재자가 정하게 함 |
| `Allow Delegation`, `Review Task` | 위임을 허용할지, 결재선 소유자가 검토할지 | 서버의 기본값 |

템플릿으로 만들 때는 `Route.createAndStartRouteFromTemplateAndReviewers` 를 씁니다. 결재가 끝난 뒤 실행할 처리는 결재선이 아니라 대상의 승급 트리거로 등록합니다 ([결재선(Route)으로 결재하고 승급하기](/trigger/lifecycle#결재선-route-으로-결재하고-승급하기)).

## 코드로 승인하기

작업에 결과와 의견을 저장하고 승급합니다. 화면에서 승인을 누를 때도 같은 처리를 합니다.

```java
public void approveTask(Context context, String[] args) throws Exception {
    String taskId = args[0];
    String comments = args[1];
    boolean started = false;
    try {
        started = ContextUtil.startTransaction(context, true);
        Map<String, String> attributes = new HashMap<>();
        attributes.put("Approval Status", "Approve");
        attributes.put("Comments", comments);
        DomainObject task = DomainObject.newInstance(context, taskId);
        task.setAttributeValues(context, attributes);
        task.promote(context);
        if (started) {
            ContextUtil.commitTransaction(context);
        }
    } catch (Exception e) {
        if (started) {
            ContextUtil.abortTransaction(context);
        }
        throw e;
    }
}
```

- 반려하려면 `Approval Status` 에 `Reject` 를 넣습니다. 예상 실행이 `Approve` 인 작업에만 씁니다.
- **작업의 소유자로 로그인한 context** 로 호출합니다. 다른 사용자면 "작업 담당자만 … 승격시킬 수 있습니다" 라는 오류가 납니다. 사용자를 지정하지 않은 `ContextUtil.pushContext(context)` 로 `User Agent` 가 되면 승인할 수 있고, 다른 관리자 계정은 막힙니다. 하지만 이때도 이력에는 작업의 소유자가 승인한 것으로 남습니다. 본인이 승인하지 않은 작업을 이 방법으로 처리하지 않습니다.
- 다음 단계의 작업 만들기, 결재선 완료, 대상 승급은 모두 이 `promote` 를 호출할 때 실행되는 트리거가 합니다. 그래서 마지막 승인은 오래 걸릴 수 있고, 대상의 승급이 실패하면 [결재만 끝날 수도](/data-model/route-actions#마지막-승인-뒤) 있습니다.
