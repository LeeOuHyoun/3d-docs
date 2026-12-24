# 경로(path)로 저장된 연결 <Badge type="info" text="원본 분석" />

화면에는 대상이 보이는데 `expand bus` 로는 안 나온다면, 관계가 아니라 **경로** 로 저장된 것일 수 있습니다. 2023x 무렵부터 [이슈](/data-model/issue) 와 [변경](/data-model/change) 은 "어떤 객체를 가리키는가" 를 이 방식으로 저장합니다.

## 한눈에

```model
Issue @ 1,2 주인(owner)
제품 @ 3,1 element[0]
인스턴스 @ 3,2 element[1]
부품 @ 3,3 마지막 = 실제 대상
Issue ~> 제품 : Issue.Affected Item
Issue ~> 인스턴스 : 같은 경로
Issue ~> 부품 : 같은 경로
```

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이 객체가 가리키는 것 | `print bus 객체id select paths[Issue.Affected Item].path.id;` 다음에 `print path 경로id select element.physicalid;` |
| 이 객체를 가리키는 것 | `query path type 'Issue.Affected Item' endswithany 물리id select owner.physicalid dump;` |
| 이 객체가 가진 경로 모두 | `print bus 객체id select paths.path.type paths.path.id;` |
| 이 서버에 있는 경로 종류 | `list pathtype *;` |

경로 하나는 **주인 객체 하나** 와 **순서가 있는 요소 여러 개** 로 되어 있습니다. 부품 하나만 가리키면 요소도 하나입니다. 3D 조립품 안의 한 자리를 가리키면 맨 위 제품, 인스턴스, 부품이 차례로 들어갑니다. 어느 쪽이든 **마지막 요소가 실제 대상** 입니다.

## 관계와 다른 점

| | 관계 | 경로 |
| --- | --- | --- |
| 잇는 것 | 객체 둘 | 주인 하나와 요소 여러 개 |
| 주인 쪽에서 읽기 | `from[관계].to.name` | `paths[경로].path.element[0].physicalid` |
| 대상 쪽에서 읽기 | `to[관계].from.name` | select 로는 못 읽음. [query path](#거꾸로-찾기) 로 찾음 |
| `expand bus`, `getRelatedObjects` | 나옴 | 안 나옴 |
| 속성, 인터페이스 | 붙일 수 있음 | 붙일 수 있음 |
| 정의 보기 | `print relationship 'EBOM';` | `print pathtype 'Issue.Affected Item';` |

## 경로 읽기

주인 객체에서 경로 id 를 받고, 경로마다 안에 든 요소를 봅니다.

```text
print bus 1234.5678.9012.3456 select paths[Issue.Affected Item].path.id;
print path 6789.0123.4567.8901 select element.physicalid element.type element.kind;
```

항목마다 요소가 차례대로 나옵니다. `element.physicalid` 가운데 **마지막** 이 실제 대상입니다.

요소가 언제나 하나인 경로는 한 번에 읽습니다.

```text
print bus 1234.5678.9012.3456 select paths[Proposed Activity.Where].path.element[0].physicalid dump |;
```

| 항목 | 뜻 |
| --- | --- |
| `element.physicalid` | 요소의 물리 id. 여러 개면 차례대로 |
| `element[0].physicalid` | 첫 요소만 |
| `element.type`, `element.kind` | 타입, 객체인지 연결인지 |
| `element.majorid`, `element.logicalid` | 리비전을 묶는 id |
| `owner.physicalid`, `owner.type`, `owner.current` | 주인 객체의 값. 뒤에 객체의 [select](/schema/api/select) 를 붙임 |
| `attribute[이름]` | 경로에 붙은 속성 |

요소에서 이름이나 상태를 바로 읽지는 않습니다. 물리 id 로 객체를 다시 읽습니다. 물리 id 는 `print bus` 의 id 자리에 그대로 쓸 수 있습니다.

```text
print bus 요소물리id select type name revision current dump |;
```

## 거꾸로 찾기

대상 객체의 **물리 id** 로 그것을 가리키는 경로를 찾습니다. 객체 id(`1234.5678.9012.3456`) 가 아니라 물리 id 입니다.

```text
print bus 2345.6789.0123.4567 select physicalid dump;
query path type 'Issue.Affected Item' endswithany 물리id select owner.physicalid owner.type owner.current dump |;
```

```text
Issue.Affected Item|A1B2C3D4E5F60000A1B2C3D4E5F60000|Issue|Active
```

첫 칸은 경로 종류이고, 그다음부터 `select` 에 적은 값입니다.

| 조건 | 찾는 것 |
| --- | --- |
| `endswithany 물리id` | 마지막 요소가 이 객체인 경로. **대상으로 삼은 것을 찾을 때** |
| `startswithany 물리id` | 첫 요소가 이 객체인 경로. 이 제품 안에서 찍은 것을 모두 찾을 때 |
| `containing 물리id` | 어디든 이 객체가 든 경로 |
| `containsany 물리id` | 적은 것 가운데 하나라도 든 경로 |

- `any` 가 붙은 것은 물리 id 를 빈칸으로 띄어 여러 개 넣을 수 있습니다.
- 뒤에 `where "owner.type == 'Issue'"` 처럼 조건을 더하고, `limit 100` 으로 개수를 막을 수 있습니다. 적는 차례는 `type`, 조건, `where`, `limit`, `select`, `dump` 입니다.
- 경로 종류를 모르면 `type *` 로 모두 찾습니다. 실제 제품은 내부 링크(`SemanticRelation`) 도 함께 나와 결과가 많을 수 있습니다.

## 업무에서 만나는 경로

| 경로 | 주인 | 가리키는 것 | 볼 곳 |
| --- | --- | --- | --- |
| `Issue.Affected Item` | `Issue` | 영향 받은 아이템 | [이슈](/data-model/issue#관계) |
| `Issue.Resolution Item` | `Issue` | 해결된 아이템 | [이슈](/data-model/issue#관계) |
| `Change Request.Affected Item` | `Change Request` | 요청에 올린 객체 | [변경](/data-model/change#관계) |
| `Proposed Activity.Where` | `Proposed Activity` | 바꾸겠다고 올린 객체 | [변경](/data-model/change#관계) |
| `Proposed Activity.What` | `Proposed Activity` | 상태를 바꿀 객체 | [변경](/data-model/change#관계) |
| `Realized Activity.Where`, `Realized Activity.After` | `Realized Activity` | 실제로 고친 객체, 그 결과 | [변경](/data-model/change#관계) |
| `SemanticRelation` | `PLMDocConnection`, 실제 제품 안의 객체 | 제품에 붙은 문서, CAD 가 서로 이어 둔 것 | [문서](/data-model/document#관계) |

CA 는 CA 가 아니라 그 아래의 `Proposed Activity`, `Realized Activity` 가 주인입니다. CA 까지 가려면 한 번 더 올라갑니다([이 부품이 걸린 변경](/data-model/change-queries#이-부품이-걸린-변경)). CR 은 CR 이 바로 주인입니다.

## JPO 에서 찾기

부품 하나에 걸린 열린 이슈를 받습니다. 표의 프로그램이나 메뉴의 건수 표시에 그대로 씁니다.

```java
public MapList getOpenIssuesOfPart(Context context, String[] args) throws Exception {
    String partId = args[0];
    String physicalId = DomainObject.newInstance(context, partId).getInfo(context, "physicalid");
    String result = MqlUtil.mqlCommand(context,
            "query path type $1 endswithany $2 select $3 $4 $5 dump $6",
            "Issue.Affected Item", physicalId,
            "owner.physicalid", "owner.current", "owner.attribute[Title]", "|");
    MapList issues = new MapList();
    HashSet<String> found = new HashSet<>();
    for (String line : result.split("\n")) {
        String[] column = line.split("\\|", 4);
        if (column.length == 4 && !"Closed".equals(column[2]) && found.add(column[1])) {
            Map<String, String> issue = new HashMap<>();
            issue.put("id", column[1]);
            issue.put("title", column[3].trim());
            issues.add(issue);
        }
    }
    return issues;
}
```

한 이슈가 같은 부품을 조립품의 여러 위치에서 가리키면 경로도 여러 개입니다. 그래서 이슈마다 한 번만 담습니다.

**경로를 직접 만들거나 지우지 않습니다.** 이슈의 `addAffectedItem`, 변경의 `addProposedChangeCurrentVersion` 처럼 업무 클래스를 부릅니다. 권한 확인과 결재선, 이미 붙은 것인지 확인하는 일이 그 안에 들어 있습니다.

## 헤매기 쉬운 곳

- **부품을 개정했더니 이슈가 안 보입니다.** 물리 id 는 리비전마다 다르고, 경로에는 붙일 때 그 리비전의 물리 id 가 들어 있습니다. 옛 리비전에서도 찾아봅니다. 모든 리비전의 물리 id 는 `print bus 객체id select revisions.physicalid;` 로 받습니다.
- **요소의 객체가 안 열립니다.** 지워졌거나 볼 권한이 없을 수 있습니다. `print bus 물리id select exists dump;` 로 봅니다.
- **경로가 하나도 없습니다.** 새 구조로 옮기지 않은 옛 데이터일 수 있습니다. 이슈라면 `print bus 객체id select from[Issue].to.name;` 처럼 옛 관계도 함께 봅니다.
