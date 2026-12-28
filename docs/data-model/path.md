# 경로 (path) <Badge type="info" text="원본 분석" />

경로(path)는 객체 하나가 다른 객체를 가리킬 때, **그 객체까지 거쳐 가는 객체와 연결을 순서대로 담아 저장한 것** 입니다. 관계는 "무엇과 무엇이 연결되어 있는지" 만 나타내지만, 경로는 "이 조립품의 이 위치에 있는 구성품" 처럼 위치까지 나타낼 수 있습니다.

지금 버전의 [이슈](/data-model/issue) 와 [변경](/data-model/change) 은 대상 객체를 관계가 아니라 경로로 저장합니다. 그래서 화면에는 대상이 보이는데 `expand bus` 로는 나오지 않습니다.

## 한눈에 보기

```model
Issue @ 1,2 주인(owner)
맨 위 제품 @ 3,1 element[0]
인스턴스 @ 3,2 element[1]
대상 객체 @ 3,3 element[2], 마지막
Issue ~> 맨 위 제품 : Issue.Affected Item
Issue ~> 인스턴스 : 같은 경로
Issue ~> 대상 객체 : 같은 경로
```

| 하고 싶은 일 | 문장 |
| --- | --- |
| 이 객체가 가리키는 것 | `print bus 객체id select paths[Issue.Affected Item].path.id;` 다음에 `print path 경로id select element.physicalid;` |
| 이 객체를 가리키는 것 | `query path type 'Issue.Affected Item' endswithany 물리id select owner.physicalid dump;` |
| 이 객체가 가진 경로 모두 | `print bus 객체id select paths.path.type paths.path.id;` |
| 이 서버에 있는 경로 종류 | `list pathtype *;` |

경로 하나는 **주인 객체(owner) 하나** 와 **순서가 있는 요소(element) 하나 이상** 으로 이루어집니다. 부품 하나만 가리키면 요소도 하나입니다. 3D 조립품 안의 한 자리를 가리키면 맨 위 제품, 거쳐 가는 인스턴스, 대상 객체가 순서대로 들어갑니다. 어느 쪽이든 **마지막 요소가 실제 대상** 입니다.

## 관계와 비교

| | 관계 | 경로 |
| --- | --- | --- |
| 이루는 것 | 객체 둘 (from, to) | 주인 객체 하나와 요소 하나 이상 |
| 가리키는 쪽에서 읽기 | `from[관계].to.name` | `paths[경로].path.element[0].physicalid` (요소가 하나일 때) |
| 대상 쪽에서 읽기 | `to[관계].from.name` | select 로는 읽지 못함. [query path](#거꾸로-찾기) 로 찾음 |
| `expand bus`, `getRelatedObjects` | 나옴 | 안 나옴 |
| 속성, 인터페이스 | 가질 수 있음 | 가질 수 있음 |
| 정의 보기 | `print relationship 'EBOM';` | `print pathtype 'Issue.Affected Item';` |

## 경로 읽기

주인 객체에서 경로의 id 를 읽고, 그 id 로 경로에 들어 있는 요소를 읽습니다.

```text
print bus 1234.5678.9012.3456 select paths[Issue.Affected Item].path.id;
print path 6789.0123.4567.8901 select element.physicalid element.type element.kind;
```

항목마다 요소의 값이 순서대로 나옵니다. `element.physicalid` 의 **마지막 값** 이 실제 대상입니다.

요소가 항상 하나인 경로는 문장 하나로 읽습니다.

```text
print bus 1234.5678.9012.3456 select paths[Proposed Activity.Where].path.element[0].physicalid dump |;
```

| 항목 | 뜻 |
| --- | --- |
| `element.physicalid` | 요소의 물리 id. 여러 개면 순서대로 |
| `element[0].physicalid` | 첫 요소만 |
| `element.type`, `element.kind` | 타입, 객체인지 연결인지 |
| `element.majorid`, `element.logicalid` | 요소의 메이저 리비전 id, 개정해도 바뀌지 않는 id |
| `owner.physicalid`, `owner.type`, `owner.current` | 주인 객체의 값. 뒤에 객체의 [select](/schema/api/select) 를 붙임 |
| `attribute[이름]` | 경로가 가진 속성 |

요소의 이름이나 상태는 물리 id 로 객체를 다시 읽어 확인합니다. `print bus` 의 id 자리에 물리 id 를 그대로 쓸 수 있습니다.

```text
print bus 요소물리id select type name revision current dump |;
```

## 거꾸로 찾기

어떤 객체가 이 객체를 가리키는지 찾을 때는, 대상 객체의 **물리 id** 로 경로를 검색합니다. `1234.5678.9012.3456` 형식의 객체 id 가 아니라 물리 id 를 넣어야 합니다.

```text
print bus 2345.6789.0123.4567 select physicalid dump;
query path type 'Issue.Affected Item' endswithany 물리id select owner.physicalid owner.type owner.current dump |;
```

```text
Issue.Affected Item|A1B2C3D4E5F60000A1B2C3D4E5F60000|Issue|Active
```

첫 열은 경로의 종류이고, 둘째 열부터 `select` 에 적은 항목의 값입니다.

| 조건 | 찾는 것 |
| --- | --- |
| `endswithany 물리id` | 마지막 요소가 이 객체인 경로. **이 객체를 대상으로 가리키는 것을 찾을 때** |
| `startswithany 물리id` | 첫 요소가 이 객체인 경로. 이 제품 안의 자리를 가리키는 것을 모두 찾을 때 |
| `containing 물리id` | 이 객체가 요소로 들어 있는 경로. 순서는 상관없음 |
| `containsany 물리id` | 적은 객체 가운데 하나라도 요소로 들어 있는 경로 |

- `any` 로 끝나는 조건에는 물리 id 를 공백으로 구분해 여러 개 적을 수 있습니다.
- 뒤에 `where "owner.type == 'Issue'"` 처럼 조건을 추가하고, `limit 100` 으로 개수를 제한할 수 있습니다. 절은 `type`, 조건, `where`, `limit`, `select`, `dump` 순서로 적습니다.
- 경로의 종류를 모르면 `type *` 로 모두 찾습니다. 실제 제품은 내부 링크(`SemanticRelation`) 도 함께 나와 결과가 많을 수 있습니다.

## 업무에서 만나는 경로

| 경로 | 주인 | 가리키는 것 | 볼 곳 |
| --- | --- | --- | --- |
| `Issue.Affected Item` | `Issue` | 영향 받은 아이템 | [이슈](/data-model/issue#관계) |
| `Issue.Resolution Item` | `Issue` | 해결된 아이템 | [이슈](/data-model/issue#관계) |
| `Change Request.Affected Item` | `Change Request` | CR 의 대상으로 등록한 객체 | [변경](/data-model/change#관계) |
| `Proposed Activity.Where` | `Proposed Activity` | 바꾸겠다고 제안한 객체 | [변경](/data-model/change#관계) |
| `Proposed Activity.What` | `Proposed Activity` | 상태를 바꿀 객체 | [변경](/data-model/change#관계) |
| `Realized Activity.Where`, `Realized Activity.After` | `Realized Activity` | 실제로 고친 객체, 고친 결과 | [변경](/data-model/change#관계) |
| `SemanticRelation` | `PLMDocConnection`, 실제 제품 안의 객체 | 제품에 연결한 문서, CAD 모델 사이의 링크 | [문서](/data-model/document#관계) |

CA 의 대상을 가리키는 경로는 CA 가 아니라 CA 에 속한 `Proposed Activity`, `Realized Activity` 가 주인입니다. 그래서 CA 를 찾으려면 이 객체에서 관계를 한 번 더 거슬러 올라가야 합니다([이 부품의 변경 찾기](/data-model/change-queries#이-부품의-변경-찾기)). CR 은 CR 객체가 직접 주인입니다.

## JPO 에서 찾기

부품 하나를 대상으로 하는 이슈 가운데 아직 완료되지 않은 것을 조회합니다. `args[0]` 으로 부품 id 를 받는 메서드입니다. 화면 표의 `program` 으로 쓰려면 첫 줄을 `String partId = (String) ((Map) JPO.unpackArgs(args)).get("objectId");` 로 바꿉니다([표 program](/jpo/args#표-program)).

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

한 이슈가 같은 부품을 조립품의 여러 위치에서 가리키면 경로도 여러 개입니다. 그래서 같은 이슈는 한 번만 담습니다.

**경로를 MQL 로 직접 만들거나 지우지 않습니다.** 이슈의 `addAffectedItem`, 변경의 `addProposedChangeCurrentVersion` 처럼 업무 클래스의 메서드로 처리합니다. 권한 확인, 결재선 처리, 이미 등록된 대상인지 확인하는 일이 그 메서드 안에 들어 있습니다.

## 자주 겪는 문제

- **부품을 개정했더니 이슈가 보이지 않습니다.** 경로에는 대상을 등록할 때의 리비전이 저장되고, 물리 id 는 리비전마다 다릅니다. 이전 리비전의 물리 id 로도 찾아봅니다. 모든 리비전의 물리 id 는 `print bus 객체id select revisions.physicalid;` 로 읽습니다.
- **요소로 나온 객체를 읽을 수 없습니다.** 지워졌거나 볼 권한이 없을 수 있습니다. `print bus 물리id select exists dump;` 로 확인합니다.
- **경로가 하나도 없습니다.** 새 구조로 옮기지 않은 옛 데이터일 수 있습니다. 이슈라면 `print bus 객체id select from[Issue].to.name;` 처럼 옛 관계도 함께 봅니다.
