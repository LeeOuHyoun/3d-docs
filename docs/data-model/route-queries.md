# 결재: 쿼리와 JPO <Badge type="info" text="원본 분석" />

결재 데이터를 찾고 뽑는 문장과, 코드로 결재를 만들고 처리하는 방법입니다. 관계의 방향과 속성의 뜻은 [결재](/data-model/route), 단추마다 바뀌는 것은 [결재: 단추를 누르면](/data-model/route-actions) 에 있습니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 지금 내가 결재할 것, 검토할 것 | [내 결재함](#내-결재함) |
| 우리 그룹에 와서 아직 아무도 안 맡은 것 | [그룹에게 온 작업](#그룹에게-온-작업) |
| 이 문서가 거친 결재를 모두 | [이 객체의 결재 모두 보기](#이-객체의-결재-모두-보기) |
| 누가 무엇을 눌렀고 의견이 무엇인지 | [결재선과 결과 한 번에 보기](#결재선과-결과-한-번에-보기) |
| 지금 누구한테 가 있나 | [지금 누구 차례인가](#지금-누구-차례인가) |
| 거부했다가 다시 승인한 기록까지 | [이력으로 보기](#이력으로-보기) |
| 기한이 지난 결재 | [밀린 결재 찾기](#밀린-결재-찾기) |
| 반려되거나 소유자가 멈춘 결재 | [멈춘 결재 찾기](#멈춘-결재-찾기) |
| 결재는 끝났는데 문서가 그대로 | [끝났는데 대상이 그대로인 까닭 찾기](#끝났는데-대상이-그대로인-까닭-찾기) |
| 승급하면 결재가 생기는 타입 | [템플릿이 어디에 적용되나](#템플릿이-어디에-적용되나) |
| 그만둔 사람의 결재 넘기기 | [담당자를 한꺼번에 바꾸기](#담당자를-한꺼번에-바꾸기) |
| 코드로 결재 만들기 | [JPO 로 만들어 시작하기](#jpo-로-만들어-시작하기) |
| 코드로 승인하기 | [코드로 승인하기](#코드로-승인하기) |

## 내 결재함

결재함에 보이는 것은 두 가지입니다. **결재할 것** 은 내 앞으로 온 `Assigned` 작업이고, **검토할 것** 은 내가 소유한 결재에서 결재자가 끝낸 `Review` 작업입니다.

**결재할 것.** 작업 전체를 뒤지는 것보다 사람에서 거꾸로 찾는 것이 빠릅니다.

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

`Route Status` 조건을 빼면 반려되어 멈춘 결재의 작업까지 나옵니다. 화면의 결재함에는 멈춘 결재가 보이지 않습니다.

**검토할 것**

```text
temp query bus 'Inbox Task' * *
    where "current == 'Review' && from[Route Task].to.owner == 'userA' && from[Route Task].to.attribute[Route Status] != 'Stopped'"
    select id attribute[Title] owner dump |;
```

**몇 건인지만**

```text
eval expr 'count TRUE' on temp query bus 'Inbox Task' * *
    where "current == 'Assigned' && owner == 'userA' && from[Route Task].to.attribute[Route Status] != 'Stopped'";
```

작업이 많은 서버에서는 셋째 문장이 느릴 수 있습니다. 화면에 건수를 보일 것이면 첫 문장의 줄을 셉니다.

## 그룹에게 온 작업

그룹에게 온 작업은 소유자가 사람이 아니라서 위 문장에 나오지 않습니다. 내가 속한 그룹을 먼저 찾고, 그룹에서 작업을 찾습니다.

```text
expand bus 'Person' 'userA' '-' to rel 'Group Member' type 'Group Proxy' select bus id attribute[Title] dump |;
expand bus 그룹id to rel 'Project Task' type 'Inbox Task'
    select bus id attribute[Title] from[Route Task].to.attribute[Title]
    where "current != 'Complete' && from[Route Task].to.attribute[Route Status] != 'Stopped'"
    dump |;
```

누가 맡으면 `Project Task` 의 끝이 그 사람으로 바뀌므로 이 결과에서 빠집니다. 처음에 어느 그룹에게 갔는지는 `from[Candidate Assignee].to.name` 에 남습니다.

옛 방식의 역할, 그룹에게 온 작업은 끝이 `Route Task User` 객체입니다. 이름은 `attribute[Route Task User]` 에 `role_…`, `group_…` 로 들어 있습니다.

## 이 객체의 결재 모두 보기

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

- 이름이 같고 리비전만 다른 줄은 **다시 시작한 결재** 입니다. 지금 것만 보려면 `originated` 뒤, `select rel` 앞에 `where "islast == TRUE"` 를 더합니다.
- `Route Base State` 는 심볼릭 이름입니다. `state_InWork` 가 어느 상태인지는 `print policy 'MyDocPolicy' select property dump |` 로 봅니다.
- 문서를 개정하면 리비전마다 따로 결재를 받으므로, 앞 리비전의 결재는 앞 리비전에서 찾습니다.

## 결재선과 결과 한 번에 보기

`Route Node` 연결에 순서, 사람, 결과가 모두 있습니다. 아직 차례가 안 온 사람도 나옵니다.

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

- 첫 칸의 `1` 은 펼친 단계이고, 결재 순서는 리비전(`-`) 다음 칸입니다.
- 줄은 순서대로 나오지 않습니다. `Route Sequence` 로 정렬합니다. 숫자가 아니라 글자로 정렬하면 `10` 이 `2` 앞에 옵니다.
- `Approval Status` 가 `None` 이면 아직 안 했거나, 의견만 남기는 작업이거나, `Any` 단계에서 저절로 끝난 것입니다. 아직 차례가 안 왔는지는 `Route Sequence` 를 결재의 `Current Route Node` 와 견주어 봅니다. `Actual Completion Date` 로는 알 수 없습니다. 저절로 끝난 칸에서는 비어 있고, 다시 시작한 결재에는 옛 날짜가 남아 있을 수 있습니다.
- 의견에 줄바꿈이나 `|` 가 들어 있으면 줄이 깨집니다. 받아서 처리할 때는 [구분자](/schema/api/output) 를 잘 안 쓰는 글자로 바꾸거나 JPO 에서 읽습니다.

## 지금 누구 차례인가

```text
expand bus 2345.6789.0123.4567 to rel 'Route Task' type 'Inbox Task'
    select bus id current attribute[Title] from[Project Task].to.name attribute[Scheduled Completion Date]
    where "current != 'Complete'"
    dump |;
```

`Assigned` 면 그 사람이 할 차례, `Review` 면 **결재 소유자** 가 검토할 차례입니다.

줄이 하나도 없는데 `Route` 가 `In Process` 면 다음 작업이 생기지 못한 것입니다. `Route Status` 가 `Stopped` 인지 먼저 보고, 아니면 [다음 사람에게 안 넘어갈 때](/data-model/route-actions#승인) 를 봅니다.

문서에서 바로 볼 때는 이렇게 합니다. 결재가 하나일 때 쓰기 좋습니다.

```text
print bus 1234.5678.9012.3456 select
    from[Object Route].to.current
    from[Object Route].to.to[Route Task].from.current
    from[Object Route].to.to[Route Task].from.from[Project Task].to.name;
```

## 이력으로 보기

승인, 거부, 의견은 `Route` 의 이력에도 한 줄씩 남습니다. 재개하면 결재선의 칸은 새로 비워지지만 이력은 그대로라, **거부했다가 다시 승인한 과정** 은 이력에서 봅니다.

```text
print bus 2345.6789.0123.4567 select history;
```

| 이벤트 | 뜻 |
| --- | --- |
| `Approve`, `Reject`, `Abstain` | 승인, 거부, 취소(기권). 설명 칸에 누가, 어느 작업을, 의견과 함께 |
| `None` | 의견만 남기는 작업을 끝냄. 설명은 `was commented by` |
| `Review_Promote`, `Review_Demote` | 결재 소유자가 검토해서 통과시킴, 되돌림 |
| `Stop`, `Resume`, `Finish` | 중지, 재개, 끝남 |

- 설명에 `has been Auto-Completed` 가 있는 줄은 사람이 누른 것이 아니라 저절로 끝난 작업입니다. 이벤트 이름은 `Approve` 나 `Reject` 로 남으므로 승인, 거부를 셀 때 뺍니다.
- 전자 서명을 했으면 설명에 `with electronic signature` 가 들어갑니다.
- 대상 객체의 이력에는 승급만 남고 승인은 남지 않습니다. 대상에도 남기려면 `emxFramework.Routes.EnableFDA` 를 켭니다 ([설정](/data-model/route#설정)).
- 다시 시작한 결재는 `Route` 리비전마다 이력이 따로 있습니다. 옛 리비전의 이력도 함께 봅니다.

## 밀린 결재 찾기

오늘을 뜻하는 말이 없으므로 날짜를 적어 넣습니다 ([날짜](/schema/api/where#날짜)).

```text
temp query bus 'Inbox Task' * *
    where "current == 'Assigned' && attribute[Scheduled Completion Date] != '' && attribute[Scheduled Completion Date] < '12/24/2026' && from[Route Task].to.attribute[Route Status] == 'Started'"
    select id owner attribute[Scheduled Completion Date] from[Route Task].to.attribute[Title] dump |;
```

완료 예정일을 비워 두고 결재자가 정하게 한 작업은 나오지 않습니다. 오래된 순으로 보려면 작업이 생긴 날(`originated`)로 찾습니다.

## 멈춘 결재 찾기

반려된 것과 소유자가 멈춘 것이 모두 `Route Status` 가 `Stopped` 입니다. 거부한 칸이 있는지로 나눕니다. 다시 시작한 결재는 아직 차례가 안 온 칸에 옛 `Reject` 가 남아 있을 수 있으므로, 거부한 칸의 `Route Sequence` 가 `Current Route Node` 와 같은지도 봅니다.

**반려되어 멈춘 것**

```text
temp query bus 'Route' * *
    where "current == 'In Process' && attribute[Route Status] == 'Stopped' && from[Route Node].attribute[Approval Status] == 'Reject'"
    select id attribute[Title] owner dump |;
```

**소유자가 멈춘 것, 비활성인 사람 때문에 멈춘 것**

```text
temp query bus 'Route' * *
    where "current == 'In Process' && attribute[Route Status] == 'Stopped' && !(from[Route Node].attribute[Approval Status] == 'Reject')"
    select id attribute[Title] owner attribute[Stop Comments] dump |;
```

대상이 다른 까닭으로 내려가면서 함께 멈춘 결재도 둘째 문장에 나옵니다.

## 끝났는데 대상이 그대로인 까닭 찾기

대상 하나를 놓고 두 문장을 봅니다.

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

| 보이는 것 | 뜻 |
| --- | --- |
| 끝난 결재의 `Route Base State` 가 `Ad Hoc` | 상태에 걸지 않은 결재. 대상을 올리지 않음 |
| `Notify Route Owner` | 알리기만 하는 결재 |
| 같은 `Route Base State` 의 다른 줄이 `Complete` 가 아님 | 그 결재가 끝나야 올라감. `Define`(초안)도 막음 |
| `current` 가 `state` 의 마지막 값 | 더 갈 상태가 없음 |
| `current.satisfied` 가 `FALSE` | 정책의 서명을 못 채움 ([상황별 쿼리: 승급이 안 될 때](/schema/api/cases#승급이-안-될-때)) |
| `Route Target State` 가 지금 상태에서 갈 수 없는 상태 | 결재를 건 뒤 정책이 바뀌었거나 이미 다른 갈래로 감 |
| 모두 이상 없음 | 승급 트리거가 막았을 수 있음. 손으로 올려 막는 말을 봄 |

위 결과라면 첫 결재는 `Ad Hoc` 이라 대상을 올리지 않았고, 둘째 결재는 초안인 채로 대상의 승급을 막고 있습니다. 까닭 전체는 [마지막 승인 뒤](/data-model/route-actions#마지막-승인-뒤) 에 있습니다.

**`Ad Hoc` 으로 붙은 것 고치기.** **아직 안 끝난 결재** 에만 씁니다. 이미 끝난 결재는 값을 고쳐도 대상이 올라가지 않으므로 대상을 손으로 올립니다. 대상을 결재에서 뺐다가 승급 권한이 있는 사람이 다시 넣는 것이 가장 안전합니다. 급하면 연결의 값을 바꿉니다. 값은 심볼릭 이름입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'Object Route' type 'Route' select rel id attribute[Route Base State] dump |;
mod connection 5678.1234.9012.3456 'Route Base Policy' 'policy_MyDocPolicy' 'Route Base State' 'state_InWork';
```

## 템플릿이 어디에 적용되나

승급을 눌렀는데 결재가 생겼다면([승급이 결재를 만들 때](/data-model/route-actions#승급이-결재를-만들-때)), 어느 템플릿 때문인지 결재에서 봅니다.

```text
print bus 2345.6789.0123.4567 select from[Initiating Route Template].to.id from[Initiating Route Template].to.name dump |;
```

적용 대상이 있는 템플릿을 모두 보고, 하나를 골라 조건을 봅니다.

```text
temp query bus 'Route Template' * * where "from[Applies To] == TRUE && current == 'Active'"
    select id attribute[Title] dump |;
expand bus 템플릿id from rel 'Applies To' select bus id dump |;
print bus 적용대상id;
```

마지막 문장은 속성을 모두 보여 줍니다. 정책, 타입, 앞 상태, 뒤 상태와 조건식이 들어 있습니다.

## 담당자를 한꺼번에 바꾸기

그만두거나 자리를 옮긴 사람의 결재는 두 곳에 남아 있습니다. **이미 온 작업** 과 **아직 차례가 안 온 칸** 입니다. 비활성으로 바꾸기 전에 둘 다 넘깁니다. 비활성인 사람이 남아 있으면 그 단계에서 결재가 멈춥니다.

**먼저 몇 건인지 보기**

```text
expand bus 'Person' 'userA' '-' to rel 'Project Task' type 'Inbox Task'
    select bus id current where "current != 'Complete'" dump |;
expand bus 'Person' 'userA' '-' to rel 'Route Node' type 'Route,Route Template'
    select bus id current where "current != 'Complete' && current != 'Archive'" dump |;
```

둘째 문장에는 이미 끝낸 칸도 나옵니다. 그 결재가 아직 도는 중이기 때문입니다.

**온 작업 넘기기**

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

- `delegateTask` 의 셋째 값 `true` 는 `Allow Delegation` 이 `FALSE` 인 작업도 넘긴다는 뜻입니다.
- 담당자 연결, 작업의 소유자, 결재를 볼 권한, 알림까지 함께 바뀝니다. `Project Task` 만 MQL 로 바꾸면 소유자가 옛 사람 그대로라 새 사람이 승인할 수 없습니다.

**아직 안 온 칸 넘기기.** `Route Node` 연결의 끝을 바꿉니다. 작업이 생기기 전이므로 화면도 이 연결만 바꿉니다. 템플릿의 칸도 같은 방법입니다.

```text
expand bus 'Person' 'userA' '-' to rel 'Route Node' type 'Route,Route Template'
    select bus current attribute[Current Route Node]
    select rel id attribute[Route Sequence]
    dump |;
mod connection 5678.1234.9012.3456 to 새사람id;
```

| 나온 줄 | 바꾸나 |
| --- | --- |
| `Define` 인 결재, 템플릿 | 모두 바꿈 |
| `In Process` 인 결재 | `Route Sequence`(맨 뒤 칸)가 `Current Route Node` 보다 큰 줄만 |
| `Complete` 인 결재 | 바꾸지 않음. 끝난 기록이 바뀜 |

- 지금 차례인 칸은 위의 `delegateTask` 가 함께 바꾸므로, 온 작업을 먼저 넘긴 뒤에 이 문장을 씁니다.
- 새 사람이 결재와 대상을 볼 권한은 연결에 걸린 트리거가 넣습니다. `trigger off` 를 한 채로 바꾸지 않습니다. 넣는 JPO 는 `emxRoute:grantAccessOnRouteForMembers` 입니다. <Badge type="danger" text="검증 필요" />

## JPO 로 만들어 시작하기

사람 둘에게 차례로 승인을 받고, 끝나면 문서를 올리는 결재입니다.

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

넘기는 값은 차례로 이름, 설명, 소유자, 대상 id, 대상의 정책, 결재를 걸 상태, 결재 속성, 결재자입니다.

- 이름을 비우면 자동 번호가 붙습니다. `Title` 은 `attributes` 에 넣어도 이름으로 덮이므로 **만든 뒤에** 바꿉니다.
- 정책과 상태는 심볼릭 이름이 아니라 **실제 이름** 을 넘깁니다. 메서드가 심볼릭 이름으로 바꿔 저장합니다. 심볼릭 이름이 없는 정책, 상태에는 쓸 수 없습니다.
- 대상이 그 상태일 때만 시작합니다. 다음 상태의 결재를 미리 만들면 시작하지 않은 채로 남고, 대상이 그 상태로 올라갈 때 [저절로 시작](/data-model/route-actions#대상을-손으로-올릴-때) 됩니다.
- **`Route Base Purpose` 를 빼면 `Standard`** 가 됩니다. 결재자에게 `Route Action` 까지 안 주면 모두 `Notify Only` 라 아무도 승인하지 않은 채 끝납니다.
- 조직과 협업공간은 대상과 같게 맞춰집니다.

**결재자마다 더 줄 수 있는 값**

| 키 | 뜻 | 안 주면 |
| --- | --- | --- |
| `typeOfUser` | `Person`, `UserGroup`, `Role`, `Group` | 꼭 넣음 |
| `Route Sequence` | 같은 번호는 함께, 다른 번호는 차례로 | `1` |
| `Parallel Node Procession Rule` | `All`, `Any` | 서버의 기본값 |
| `Scheduled Completion Date` | 완료 예정일 | 결재자가 정하게 함 |
| `Date Offset From`, `Due Date Offset` | 며칠 뒤로 정할 때. 어느 날부터, 며칠. **둘을 함께 넣음** | 결재자가 정하게 함 |
| `Allow Delegation`, `Review Task` | 위임 허용, 소유자 검토 | 서버의 기본값 |

템플릿으로 만들 때는 `Route.createAndStartRouteFromTemplateAndReviewers` 를 씁니다. 결재가 끝난 뒤 할 일은 결재가 아니라 대상의 승급 트리거에 둡니다 ([Route 로 결재하고 promote](/trigger/lifecycle#route-로-결재하고-promote)).

## 코드로 승인하기

화면의 승인도 같은 일을 합니다. 작업에 결과와 의견을 쓰고 승급합니다.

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

- 거부는 `Reject` 를 넣습니다. 예상 실행이 `Approve` 인 작업에만 씁니다.
- **작업의 소유자로 로그인한 context** 로 부릅니다. 다른 사람이면 "작업 담당자만 … 승격시킬 수 있습니다" 로 막힙니다. 인자 없는 `ContextUtil.pushContext(context)` 처럼 `User Agent` 가 되면 통과하고, 다른 관리자 계정은 막힙니다. 이때도 이력의 설명에는 작업의 소유자가 승인한 것으로 적히므로, 본인이 누르지 않은 승인을 이렇게 처리하지 않습니다.
- 다음 사람의 작업 만들기, 결재 끝내기, 대상 승급은 모두 이 `promote` 안에서 트리거가 합니다. 그래서 마지막 승인은 오래 걸릴 수 있고, 대상의 승급이 실패하면 [결재만 끝날 수도](/data-model/route-actions#마지막-승인-뒤) 있습니다.
