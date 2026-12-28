# 변경: 쿼리와 JPO <Badge type="info" text="원본 분석" />

부품에서 변경을 찾고, 변경의 대상 객체를 조회하고, 진행이 막힌 원인을 찾는 문장입니다. 구조는 [변경](/data-model/change), 버튼을 누를 때 바뀌는 데이터는 [변경: 동작별 데이터 변화](/data-model/change-actions) 에 있습니다.

부품과 변경은 [경로](/data-model/path) 로 연결되어 있어 **물리 id** 로 찾습니다. 객체 id 와 다른 값입니다.

```text
print bus 'MyPart' 'MP-0000001' 'A' select physicalid dump;
```

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 이 부품을 대상으로 하는 변경 | [이 부품의 변경 찾기](#이-부품의-변경-찾기) |
| 이 변경의 대상 객체 전체 | [변경의 대상 객체 모두 보기](#변경의-대상-객체-모두-보기) |
| 승인했는데 부품이 릴리스되지 않는 원인 | [승인했는데 부품이 릴리스되지 않을 때](#승인했는데-부품이-릴리스되지-않을-때) |
| 변경이 승인됨에서 완료되지 않는 원인 | [변경이 완료되지 않을 때](#변경이-완료되지-않을-때) |
| 변경 제어 때문에 부품을 승급하거나 개정하지 못할 때 | [변경 제어 때문에 막힐 때](#변경-제어-때문에-막힐-때) |
| 담당자, 승인자, 결재선 상태 | [담당자, 승인자, 결재선 보기](#담당자-승인자-결재선-보기) |
| 내가 담당인 열린 변경 | [내가 담당인 열린 변경](#내가-담당인-열린-변경) |
| 보류하거나 취소한 변경 | [보류와 취소한 변경](#보류와-취소한-변경) |
| 코드로 CA 를 만들고 릴리스 대상 추가 | [JPO 로 CA 를 만들고 릴리스 대상 추가하기](#jpo-로-ca-를-만들고-릴리스-대상-추가하기) |

## 이 부품의 변경 찾기

부품에서 CA(변경 실행)로 가는 관계는 없습니다. 경로를 거꾸로 찾고, 주인 객체(`owner`)에서 관계를 따라 CA 를 찾습니다.

**제안된 변경으로 등록된 CA**

```text
query path type 'Proposed Activity.Where' endswithany 물리id
    select owner.to[Proposed Activities].from.name
        owner.to[Proposed Activities].from.current
        owner.attribute[Proposed Operation] dump |;
```

**실현된 변경으로 기록된 CA**

```text
query path type 'Realized Activity.Where' endswithany 물리id
    select owner.to[Realized Activities].from.name
        owner.to[Realized Activities].from.current
        owner.attribute[Realized Activity Status] dump |;
```

```text
Realized Activity.Where|CA-0000012|In Work|Pending
```

첫 번째 열은 경로 이름입니다.

- 두 문장을 **모두** 실행합니다. 제안된 변경에만 있고 아직 수정하지 않은 부품은 첫 번째 문장에만, 제안 없이 변경 컨텍스트로 작업해 수정한 부품은 두 번째 문장에만 나옵니다.
- 이 리비전을 **새로 만든** CA 는 두 번째 문장의 경로를 `'Realized Activity.After'` 로 바꿔 찾습니다.
- **물리 id 는 리비전마다 다릅니다.** 결과가 없으면 다른 리비전으로도 찾습니다. `print bus 'MyPart' 'MP-0000001' 'A' select revisions.physicalid;` 로 모두 받아 `endswithany` 뒤에 공백으로 구분해 적습니다.
- 지금 이 부품을 제어 중인 CA 하나만 알면 될 때는 [변경 제어 때문에 막힐 때](#변경-제어-때문에-막힐-때) 의 문장이 빠릅니다.

**CR(변경 요청)과 보고 대상**

```text
query path type 'Change Request.Affected Item' endswithany 물리id
    select owner.name owner.current dump |;
print bus 'MyPart' 'MP-0000001' 'A' select to[Reported Against Change].from.name dump |;
```

**JPO.** 부품 하나를 대상으로 하는 CA 를 모두 조회합니다. 같은 CA 가 제안된 변경과 실현된 변경에 모두 있으면 `kind` 가 다른 두 행으로 나옵니다.

```java
public MapList getChangesOfPart(Context context, String[] args) throws Exception {
    String physicalId = DomainObject.newInstance(context, args[0]).getInfo(context, "physicalid");
    String[][] sources = {
        {"Proposed Activity.Where", "Proposed Activities"},
        {"Realized Activity.Where", "Realized Activities"},
        {"Realized Activity.After", "Realized Activities"}
    };
    MapList changes = new MapList();
    for (String[] source : sources) {
        String change = "owner.to[" + source[1] + "].from.";
        String result = MqlUtil.mqlCommand(context,
                "query path type $1 endswithany $2 select $3 $4 $5 dump $6",
                source[0], physicalId, change + "physicalid", change + "name", change + "current", "|");
        for (String line : result.split("\n")) {
            String[] column = line.trim().split("\\|", 4);
            if (column.length == 4) {
                Map<String, String> row = new HashMap<>();
                row.put("kind", column[0]);
                row.put("id", column[1]);
                row.put("name", column[2]);
                row.put("current", column[3]);
                changes.add(row);
            }
        }
    }
    return changes;
}
```

## 변경의 대상 객체 모두 보기

```text
print bus 1234.5678.9012.3456 select
    from[Proposed Activities].to.paths[Proposed Activity.Where].path.element[0].physicalid
    from[Realized Activities].to.paths[Realized Activity.Where].path.element[0].physicalid
    from[Realized Activities].to.paths[Realized Activity.After].path.element[0].physicalid;
```

차례대로 제안한 대상, 고친 객체, 고친 결과(새 리비전이나 새 연결)입니다. 나온 물리 id 로 객체를 다시 읽습니다.

```text
print bus 물리id select type name revision current dump |;
```

CR 이면 `paths[Change Request.Affected Item].path.element[0].physicalid` 로 영향 받은 아이템을 봅니다.

**대상에 할 일까지** 보려면 두 단계를 전개합니다. 단계 `1` 이 제안된 변경, 그 아래 단계 `2` 가 활동입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'Proposed Activities' recurse to 2
    select bus attribute[Proposed Operation] attribute[Proposed Activity Status]
        paths[Proposed Activity.Where].path.element[0].physicalid dump |;
```

`None` 아래에 `ChangeStatus … strUmVsZWFzZQ==` 가 있으면 릴리스하기로 한 부품입니다. 값을 읽는 법은 [Proposed Operation](/data-model/change#속성) 에 있습니다.

**JPO.** 제안한 것, 고친 것, 새로 생긴 리비전을 한 번씩만 모읍니다. 고친 결과가 연결이면 객체가 아니므로 뺍니다.

```java
public MapList getObjectsOfChange(Context context, String[] args) throws Exception {
    String[] paths = {"Proposed Activity.Where", "Realized Activity.Where", "Realized Activity.After"};
    StringList selects = new StringList();
    for (String path : paths) {
        selects.add("paths[" + path + "].path.element[0].kind");
        selects.add("paths[" + path + "].path.element[0].physicalid");
    }
    MapList activities = DomainObject.newInstance(context, args[0]).getRelatedObjects(context,
            "Proposed Activities,Realized Activities", "Proposed Activity,Realized Activity",
            selects, new StringList(), false, true, (short) 1, "", "", 0);
    LinkedHashSet<String> ids = new LinkedHashSet<>();
    for (Object row : activities) {
        Map<?, ?> activity = (Map<?, ?>) row;
        for (String path : paths) {
            if ("businessobject".equalsIgnoreCase((String) activity.get("paths[" + path + "].path.element[0].kind"))) {
                ids.add((String) activity.get("paths[" + path + "].path.element[0].physicalid"));
            }
        }
    }
    if (ids.isEmpty()) {
        return new MapList();
    }
    return DomainObject.getInfo(context, ids.toArray(new String[0]),
            new StringList(new String[] {"id", "type", "name", "revision", "current"}));
}
```

CO(변경 지시)에 속한 CA 와 하위 CO 를 모두 모으려면 먼저 CO 에서 전개합니다.

```text
expand bus 2345.6789.0123.4567 from rel 'Change Action,Change Breakdown' recurse to all
    select bus id attribute[Synopsis] current dump |;
```

## 승인했는데 부품이 릴리스되지 않을 때

부품은 CA 가 `Approved` 가 아니라 `Complete` 가 될 때 릴리스됩니다. 위에서부터 차례로 봅니다.

**1. 변경이 완료되었는지 확인하기**

```text
print bus 1234.5678.9012.3456 select policy current
    interface[Change On Hold] attribute[CA Completion Exception]
    to[Change Action].from.name to[Change Action].from.current;
```

| 결과 | 뜻 |
| --- | --- |
| `current` 가 `Approved` | 아직 완료되지 않음. [변경이 완료되지 않을 때](#변경이-완료되지-않을-때) |
| `current` 가 `Complete` | 변경은 완료됨. 2번으로 |
| `policy` 가 `Cancelled` | 취소한 변경. 릴리스하지 않음 |

**2. 그 부품이 릴리스 대상인지 확인하기**

```text
query path type 'Proposed Activity.What' endswithany 물리id
    select owner.to[Proposed Activities].from.to[Proposed Activities].from.name
        owner.attribute[Proposed Operation]
        owner.attribute[Proposed Activity Status] dump |;
query path type 'Realized Activity.Where' endswithany 물리id
    select owner.to[Realized Activities].from.name
        owner.attribute[Realized Activity Status] dump |;
```

| 조회 결과 | 뜻 |
| --- | --- |
| 첫 번째 문장에 `strUmVsZWFzZQ==` 와 함께 나옴 | 릴리스하기로 한 부품. 3번으로 |
| 두 번째 문장에 `Pending`, `Approved` 로 나옴 | 고친 부품이라 릴리스 대상. 3번으로 |
| 두 번째 문장에 `Rejected`, `Transferred` 로만 나옴 | 이 변경에서 빠졌거나 다른 변경으로 옮긴 것 |
| 어디에도 없음 | 릴리스 대상이 아니었음. 제안된 변경에 수정으로만 등록했거나 **다른 리비전** 을 등록했을 수 있음 |

- 활동은 제안된 변경 아래에 있으므로 첫 번째 문장은 `Proposed Activities` 관계를 두 번 따라갑니다.
- 이 변경에서 새로 만든 리비전이면 두 번째 문장을 `'Realized Activity.After'` 로도 실행합니다.

**3. 부품의 정책에 릴리스 상태가 정해져 있는지 확인하기**

```text
print bus 물리id select policy current dump |;
```

[ECMConfig](/data-model/change#설정) 에 그 정책의 `RELEASE` 가 없으면 오류 없이 건너뜁니다. 회사가 새로 만든 정책이면 이것부터 확인합니다. configured 제품(옵션이나 적용 시점에 따라 하위 제품이 달라지게 관리하는 제품 구조)도 건너뜁니다.

**4. 부품이 승급할 수 있는 상태인지 확인하기**

```text
print bus 물리id select current policy current.access[promote] current.satisfied dump |;
```

릴리스 상태까지 승급하는 동안 부품에 등록된 승급 트리거와 조건을 그대로 거칩니다. [승급이 안 될 때](/schema/api/cases#승급이-안-될-때) 의 순서대로 확인합니다. BOM 의 자식이 아직 릴리스되지 않아 막힐 수도 있습니다([부품 릴리스](/data-model/ebom-actions#부품-릴리스)).

## 변경이 완료되지 않을 때

CO 에 속한 CA 는 **CO 가 완료될 때까지 `Approved` 상태로 기다리는 것이 정상** 입니다. CO 부터 확인합니다. CO 에 속하지 않은 CA 는 승인되면 자동으로 완료되므로, `Approved` 에 멈춰 있으면 3번부터 확인합니다.

**1. CO 와 하위 변경의 상태**

```text
print bus 2345.6789.0123.4567 select policy current interface[Change On Hold]
    to[Change Breakdown].from.name to[Change Breakdown].from.current;
expand bus 2345.6789.0123.4567 from rel 'Change Action,Change Breakdown'
    select bus policy current interface[Change On Hold]
        attribute[CA Completion Exception] dump |;
```

첫 번째 문장은 CO 자신과 상위 CO, 두 번째 문장은 이 CO 에 속한 CA 와 하위 CO 마다 정책, 상태, 보류 여부, 완료 예외 표시입니다.

| 결과 | 원인과 조치 |
| --- | --- |
| 하위 변경 가운데 `Approved` 전인 것이 있음 | 그 변경이 먼저 승인되게 진행함. 필요 없으면 취소하거나 CO 에서 뺌 |
| 하위 변경은 모두 `Approved` 인데 CO 가 `In Work` | CO 가 자동으로 승급하다 막혔을 수 있음. 2번의 결재선 템플릿을 확인하고, CO 를 직접 승급해 오류 메시지를 확인함 |
| CO 가 `In Approval` | CO 의 결재가 끝나지 않음. 2번 |
| CO 가 `Approved` | 상위 CO(`Change Breakdown`)가 있으면 그것을 기다림. 없으면 3번, 4번 |
| `interface[Change On Hold]` 가 `TRUE` | 보류 중. 재개함 |

CO 는 정책이 `Cancelled` 인 변경과 `Postprocess` 로 지정한 CA 를 기다리지 않고 승급합니다.

**2. CO 의 결재선**

```text
expand bus 2345.6789.0123.4567 from rel 'Object Route'
    select bus attribute[Route Status] current dump |;
```

업무 규칙이 따로 없으면 `Route Template` 이 활성 상태로 정확히 하나 연결되어 있어야 결재선이 만들어집니다. `Route` 가 진행 중이면 [지금 누구 차례인지 보기](/data-model/route-queries#지금-누구-차례인지-보기) 로 확인합니다.

**3. 먼저 승인되어야 하는 변경**

```text
query flattablerow 'ChangeDependencies'
    where "column[fromPhysicalId]=='변경물리id' AND column[type]=='prerequisite'"
    select column[toPhysicalId] column[type] dump |;
```

첫 번째 열은 행의 id 이고, 두 번째 열이 먼저 승인되어야 하는 변경의 물리 id 입니다. 그 변경을 **취소해도 종속이 풀리지 않습니다.** 취소된 변경에 종속되어 있어도 막히므로, 이 변경에서 종속을 삭제합니다. 상호 종속도 같습니다. 상호 종속은 `corequisite` 로, CO 의 구성은 `chgdecomposition` 으로 찾습니다. OOTB 는 이 테이블을 관리자 권한으로 읽습니다. 일반 사용자에게는 나오지 않을 수 있습니다 <Badge type="danger" text="검증 필요" />.

CO 에 속한 CA 가 `chgdecomposition` 행에 없으면 CO 가 완료되어도 함께 완료되지 않을 수 있습니다. 화면이 아니라 관계만 직접 연결한 변경인지 확인합니다.

**4. 대상 부품의 승급이 막히는 경우**

위가 모두 정상인데 완료되지 않는다면 대상 가운데 하나가 릴리스되지 못한 것일 수 있습니다. 화면이나 서버 로그의 오류 메시지를 [완료가 막힐 때의 오류 메시지](/data-model/change-actions#완료와-릴리스) 와 대조합니다. 메시지가 남아 있지 않으면 [변경의 대상 객체 모두 보기](#변경의-대상-객체-모두-보기) 로 대상을 조회한 뒤 [승급이 안 될 때](/schema/api/cases#승급이-안-될-때) 의 문장을 하나씩 실행합니다.

## 변경 제어 때문에 막힐 때

**1. 변경 제어 때문인지 확인하기**

```text
print bus 'MyPart' 'MP-0000001' 'A' select current interface[Change Control]
    attribute[Change Id] interface[Change Control Skipped] dump |;
```

```text
In Work|TRUE|A1B2C3D4E5F60000A1B2C3D4E5F60000|FALSE
```

**2. 제어 중인 변경 확인하기.** 세 번째 열이 제어 중인 CA 의 물리 id 입니다.

```text
print bus A1B2C3D4E5F60000A1B2C3D4E5F60000
    select type name current owner from[Technical Assignee].to.name dump |;
```

`type` 이 `Change Action Group` 이면 여러 CA 를 묶은 변경 그룹입니다.

| 결과 | 원인과 조치 |
| --- | --- |
| `Change Id` 가 있고 그 CA 가 `Prepare`, `In Work` | 진행 중인 CA 가 제어 중임. 그 CA 로 릴리스하거나 [제어를 해제함](/data-model/change-actions#변경이-제어-중인-객체를-수정할-때) |
| `Change Id` 가 있고 그 CA 가 `In Approval`, `Approved` | 이 부품은 강등하는 것도 막힘. CA 가 완료되기를 기다림. 꼭 고쳐야 하면 CA 를 `In Work` 까지 강등함. 진행 중이던 결재는 중지됨 |
| `Change Id` 가 있는데 그 CA 가 `Complete`, `Cancelled` 이거나 없음 | 제어가 해제되지 않고 남은 값일 수 있음. 직접 지우지 말고 관리자가 원인을 확인 |
| `Change Control` 만 `TRUE` | 제어 중인 CA 는 없지만 변경 제어가 켜져 있음. 개정하거나 BOM 을 고치려면 변경 컨텍스트로 작업해야 함 |
| 모두 `FALSE`, 빈 값 | 변경 제어 때문이 아님. [내 권한 보기](/schema/api/access#내-권한-보기), [잠금](/schema/api/access#잠금), [승급이 안 될 때](/schema/api/cases#승급이-안-될-때) |

**지금 변경이 제어 중인 부품 모두 보기**

```text
temp query bus 'MyPart' * * where "attribute[Change Id] != ''"
    select id current attribute[Change Id] dump |;
```

**`Change Id` 가 비어 있어도 막히는 경우** 가 있습니다. 삭제할 때 "열린 Change Action의 영향을 받아서" 라는 메시지가 나오거나, 문서를 개정할 때 변경 개체를 사용하라는 메시지가 나올 때입니다. [이 부품의 변경 찾기](#이-부품의-변경-찾기) 의 문장으로 취소되지 않은 변경을 찾습니다.

## 담당자, 승인자, 결재선 보기

```text
print bus 1234.5678.9012.3456 select owner
    from[Technical Assignee].to.name
    from[Change Reviewer].to.name
    from[Change Follower].to.name
    to[Change Action].from[Change Order].from[Change Coordinator].to.name;
```

마지막이 변경 조정자입니다. CA 에는 조정자가 없어 이 CA 가 속한 CO 에서 읽습니다. 사람 대신 사용자 그룹을 지정했으면 그룹이 나옵니다.

```text
expand bus 1234.5678.9012.3456 from rel 'Object Route' type 'Route'
    select bus id current attribute[Route Status] select rel attribute[Route Base State] dump |;
```

조회된 `Route` 의 결재선 노드와 의견은 [결재선과 결과 한 번에 보기](/data-model/route-queries#결재선과-결과-한-번에-보기) 로 확인합니다.

## 내가 담당인 열린 변경

```text
expand bus 'Person' 'userA' '-' to rel 'Technical Assignee' type 'Change Action'
    select bus id attribute[Synopsis] current attribute[Change.Completion Date Due]
    where "current != 'Complete' && current != 'Cancelled'" dump |;
```

- CR, CO 까지 보려면 `type` 에 `'Change Action,Change Order,Change Request'` 를 적습니다. CO(`Fast track Change`)에는 `Complete` 다음 상태인 `Implemented` 도 있으므로, CO 를 포함할 때는 `where` 조건에 `current != 'Implemented'` 도 함께 넣습니다. 제목은 CA 만 `Synopsis` 이고 나머지는 `Title` 입니다.
- 승인자로 지정된 변경은 관계를 `'Change Reviewer'` 로 바꿉니다. 지금 결재할 차례인 작업은 [내 결재함](/data-model/route-queries#내-결재함) 으로 찾습니다.
- 사용자 그룹에 배정한 변경은 사람과 연결되지 않아 빠집니다. 사용자 그룹 객체(`Group Proxy`)에서 같은 문장을 실행합니다.

## 보류와 취소한 변경

```text
temp query bus 'Change Action,Change Order,Change Request' * *
    where "interface[Change On Hold] == TRUE" select id current owner dump |;
temp query bus 'Change Action,Change Order,Change Request' * *
    where "policy == 'Cancelled'" select id attribute[Reason For Cancel] dump |;
```

보류한 변경은 상태가 그대로라 상태로는 찾을 수 없습니다.

## JPO 로 CA 를 만들고 릴리스 대상 추가하기

CA 를 만들고, 담당자를 지정한 뒤, 부품 하나를 **릴리스할 대상으로** 추가합니다.

```java
import com.dassault_systemes.enovia.change.factory.IPublicChangeFactory;
import com.dassault_systemes.enovia.change.interfaces.changeaction.IPublicChangeAction;
import com.dassault_systemes.enovia.change.interfaces.changeaction.IPublicProposedActivity;
import com.dassault_systemes.enovia.change.interfaces.changeaction.IPublicProposedChange;

public String createChangeForRelease(Context context, String[] args) throws Exception {
    String title = args[0];
    String description = args[1];
    String assignee = args[2];
    String partId = args[3];
    boolean started = false;
    try {
        started = ContextUtil.startTransaction(context, true);
        IPublicChangeAction change = IPublicChangeFactory.createChangeActionFactory()
                .createChangeAction(context, "Change Action", "Change Action", title, description);
        change.addUserAsAssignee(context, assignee);
        IPublicProposedChange proposed = change.addProposedChangeCurrentVersion(context,
                new BusinessObject(partId), description);
        proposed.addChangeMaturityActivity(context,
                IPublicProposedActivity.MaturityTargetState.RELEASED, description);
        String changeId = change.getChangeActionBusinessObject().getObjectId(context);
        if (started) {
            ContextUtil.commitTransaction(context);
        }
        return changeId;
    } catch (Exception e) {
        if (started) {
            ContextUtil.abortTransaction(context);
        }
        throw e;
    }
}
```

- **`addProposedChangeCurrentVersion` 까지만 호출하면 릴리스되지 않습니다.** 대상만 들어가고 할 일이 비어 있습니다.
- 새 리비전을 만들 변경이면 `addProposedChangeNewVersion` 을 호출합니다. 새 리비전은 CA 를 `In Work` 로 승급할 때 생깁니다. 새 리비전을 만드는 제안에는 릴리스 활동을 추가할 수 없습니다.
- 승인자는 `addUserAsReviewer`, 결재선 템플릿은 `addApprovalRouteTemplate(context, 템플릿id)` 로 지정합니다.
- 이미 있는 CA 는 `IPublicChangeFactory.createChangeActionFactory().retrieveChangeAction(context, 변경id)` 로 가져옵니다. 제안된 변경은 `retrieveProposedChanges(context)`, 실현된 변경은 `retrieveRealizedChanges(context)` 로 읽습니다.
- 보류, 재개, 취소는 `setChangeActionOnHold`, `resumeChangeAction`, `cancelChangeAction(context, 사유)` 입니다. 모두 트랜잭션 안에서 호출합니다.
