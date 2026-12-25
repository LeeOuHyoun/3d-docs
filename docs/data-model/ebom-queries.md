# EBOM: 쿼리와 JPO <Badge type="info" text="원본 분석" />

BOM 을 찾고 세고 바꾸는 문장을 하고 싶은 일별로 모았습니다. 관계의 방향과 속성은 [EBOM](/data-model/ebom), 단추를 누를 때 바뀌는 것은 [EBOM: 단추를 누르면](/data-model/ebom-actions) 에 있습니다. 회사의 BOM 관계가 따로 있으면 `EBOM` 만 그 이름으로 바꿔 씁니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 자식과 수량, 끝까지 펼치기 | [BOM 펼치기](#bom-펼치기) |
| 화면의 Latest, Latest Release 처럼 보기 | [최신 리비전으로 펼치기](#최신-리비전으로-펼치기) |
| 부품마다 모두 몇 개 들어가나 | [총 수량 구하기](#총-수량-구하기) |
| 이 부품을 쓰는 조립품 | [이 부품이 쓰인 곳](#이-부품이-쓰인-곳) |
| 대체 부품, 대용 부품 | [대체와 대용 보기](#대체와-대용-보기) |
| 릴리스할 때의 BOM, 옛 자식 | [옛 BOM 보기](#옛-bom-보기) |
| 릴리스를 막는 자식, 옛 리비전을 쓰는 줄 | [BOM 점검하기](#bom-점검하기) |
| 짝이 되는 실제 제품, 어긋난 줄 | [부품과 실제 제품의 짝 보기](#부품과-실제-제품의-짝-보기) |
| CAD 제품 구조 | [실제 제품 구조 펼치기](#실제-제품-구조-펼치기) |
| 코드로 줄 넣기 | [JPO 로 BOM 줄 넣기](#jpo-로-bom-줄-넣기) |

## BOM 펼치기

**바로 아래.** 화면의 한 줄이 결과 한 줄입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id current
    select rel id attribute[Find Number] attribute[Quantity] attribute[Unit of Measure]
    dump |;
```

```text
1|EBOM|to|MyPart|MP-0000002|1|2345.6789.0123.4567|Release|5678.1234.9012.3456|10|2.0|EA (each)
```

**끝까지.** `recurse to all` 을 넣습니다. 첫 칸이 단계입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all
    select bus id current
    select rel attribute[Find Number] attribute[Quantity]
    dump | output 'C:/work/bom.txt';
```

- 화면의 차례대로 보려면 연결의 `TreeOrder` 를 함께 읽어 작은 것부터 늘어놓습니다. 찾기 번호 순서와 다를 수 있습니다.
- 같은 부품이 여러 자리에 있으면 여러 번 나옵니다. 종류만 보려면 `preventduplicates` 를 씁니다 ([자주 쓰는 문장](/schema/api/expand#자주-쓰는-문장)).

## 최신 리비전으로 펼치기

위 문장이 보여 주는 것은 화면의 **As Stored**, 곧 저장된 리비전 그대로입니다. 줄은 옛 리비전을 가리키고 있을 수 있습니다.

**최신과 다른 줄만 보기**

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id current last last.id last.current where "islast == FALSE"
    dump |;
```

**화면의 Latest 처럼 펼치기.** 자식을 최신 리비전으로 바꾸고, **그 리비전의 BOM** 을 다시 펼칩니다. 최신 리비전의 아래 구성이 옛 리비전과 다를 수 있어서 `recurse to all` 한 번으로는 안 됩니다. 한 단계씩 내려갑니다.

```java
public void expandLatest(Context context, String parentId, int level, MapList rows) throws Exception {
    StringList busSelects = new StringList();
    busSelects.add("name");
    busSelects.add("last");
    busSelects.add("last.id");
    busSelects.add("last.current");
    StringList relSelects = new StringList("attribute[Quantity]");
    MapList children = DomainObject.newInstance(context, parentId).getRelatedObjects(context,
            "EBOM", "*", busSelects, relSelects, false, true, (short) 1, null, null, 0);
    for (Object item : children) {
        Map<String, Object> child = new HashMap<>((Map<String, Object>) item);
        child.put("level", String.valueOf(level));
        rows.add(child);
        expandLatest(context, (String) child.get("last.id"), level + 1, rows);
    }
}
```

- 부를 때는 `level` 에 `1`, `rows` 에 빈 `MapList` 를 줍니다.
- 화면의 Latest Release 는 최신이 아니라 **릴리스된 것 가운데 가장 최근** 리비전입니다. `last.id` 대신 `last` 에서 `previous` 로 거슬러 올라가며 `Release` 나 `Complete` 인 리비전을 찾고, 없으면 그 줄을 뺍니다.
- 리비전을 바꿔 가며 내려가므로 저장된 BOM 에는 없던 순환이 생길 수 있습니다. 단계가 지나치게 깊어지면 멈추게 합니다.

## 총 수량 구하기

최상위 하나에 각 부품이 모두 몇 개 들어가는지입니다. 위에서부터 수량을 **곱해** 내려가고, 같은 부품끼리 **더합니다.** 2개짜리 아래에 3개가 있으면 6개입니다.

```java
import java.math.BigDecimal;

public Map<String, BigDecimal> getTotalQuantity(Context context, String[] args) throws Exception {
    StringList busSelects = new StringList();
    busSelects.add("name");
    busSelects.add("revision");
    StringList relSelects = new StringList();
    relSelects.add("attribute[Quantity]");
    relSelects.add("attribute[Unit of Measure]");
    MapList rows = DomainObject.newInstance(context, args[0]).getRelatedObjects(context,
            "EBOM", "*", busSelects, relSelects, false, true, (short) 0, null, null, 0);
    Map<Integer, BigDecimal> path = new HashMap<>();
    path.put(0, BigDecimal.ONE);
    Map<String, BigDecimal> totals = new LinkedHashMap<>();
    for (Object item : rows) {
        Map<?, ?> row = (Map<?, ?>) item;
        int level = Integer.parseInt((String) row.get("level"));
        BigDecimal quantity = path.get(level - 1).multiply(new BigDecimal((String) row.get("attribute[Quantity]")));
        path.put(level, quantity);
        String key = row.get("name") + " " + row.get("revision") + " " + row.get("attribute[Unit of Measure]");
        totals.merge(key, quantity, BigDecimal::add);
    }
    return totals;
}
```

- 결과가 부모 바로 다음에 자식이 오는 차례라서 단계별 수량만 기억하면 됩니다. 결과를 정렬한 뒤에 계산하면 틀립니다.
- 단위가 다르면 더하면 안 되므로 단위까지 묶었습니다. OOTB 의 합계 보고서는 단위를 보지 않습니다. BOM 화면의 합쳐 보기는 단위가 `EA (each)` 인 줄만 합칩니다.
- 중간 조립품도 결과에 나옵니다. 맨 아래 부품만 필요하면 `from[EBOM]` 이 `FALSE` 인 것만 남깁니다.

## 이 부품이 쓰인 곳

```text
expand bus 1234.5678.9012.3456 to rel 'EBOM,EBOM Pending'
    select bus id current islast
    select rel id attribute[Quantity]
    dump |;
```

- 보통 부모의 옛 리비전까지 나옵니다. 지금 쓰는 것만 보려면 `select bus … where "islast == TRUE"` 를 붙입니다.
- 맨 위 조립품만 보려면 `recurse to end` 를 씁니다 ([쓰인 곳을 맨 위까지](/schema/api/expand#자주-쓰는-문장)).

**이 리비전 말고 다른 리비전이 쓰이고 있나.** 새 리비전만 보고 "아무 데도 안 쓰인다" 고 판단하는 실수를 막습니다.

```text
temp query bus 'Part' 'MP-0000001' * where "to[EBOM] == TRUE"
    select id current to[EBOM].from.name dump |;
```

**대체, 대용으로 쓰인 곳.** `EBOM` 만 보면 빠집니다.

```text
print bus 1234.5678.9012.3456 select
    to[Alternate].from.name
    to[Spare Part].from.name
    to[EBOM Substitute].fromrel.from.name
    to[EBOM Substitute].fromrel.to.name;
```

마지막 두 줄이 대용입니다. `fromrel` 은 대용이 달린 BOM 줄이고, 그 줄의 부모와 원래 자식이 나옵니다.

## 대체와 대용 보기

**대체(Alternate)** 는 부품에 달려 있습니다.

```text
print bus 1234.5678.9012.3456 select from[Alternate].to.id from[Alternate].to.name;
```

**대용(Substitute)** 은 BOM 줄에 달려 있어서, 줄을 펼치면서 함께 읽습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id
    select rel id attribute[Find Number] frommid[EBOM Substitute].to.name frommid[EBOM Substitute].attribute[Quantity]
    dump |;
```

대용이 없는 줄은 뒤 칸이 비고, 둘 이상이면 값이 여러 개 나옵니다. 칸이 밀리므로 여러 개일 수 있는 항목은 맨 뒤에 둡니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)).

## 옛 BOM 보기

자식의 새 리비전으로 줄이 옮겨지면(float) `EBOM` 에는 새 리비전만 남습니다. 옮기기 전의 줄은 `EBOM History` 에 있습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM History'
    select bus id
    select rel attribute[Quantity] attribute[Start Effectivity Date] attribute[End Effectivity Date]
    dump |;
```

**어느 날의 BOM.** 그날 유효했던 줄을 두 관계에서 함께 고릅니다. 12월 1일이라면 이렇게 씁니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM,EBOM History'
    select bus id
    select rel attribute[Quantity]
        where "attribute[Start Effectivity Date] <= '12/01/2026' && (attribute[End Effectivity Date] == '' || attribute[End Effectivity Date] > '12/01/2026')"
    dump |;
```

- 유효 시작일은 부모를 릴리스할 때 채워집니다. 개발 단계의 부품이나 MQL 로 상태만 바꾼 부품은 비어 있어서 이 문장에 나오지 않습니다.
- 줄을 **다른 부품으로** 바꾸거나 지운 것은 `EBOM History` 에 남지 않습니다. 새 리비전으로 옮긴 것은 손으로 했어도 남습니다. 남지 않은 것은 부모의 이력을 봅니다: `print bus 1234.5678.9012.3456 select history dump;` ([이력 읽기](/schema/api/history#이력-읽기)).

## BOM 점검하기

**릴리스를 막을 자식.** 양산 부품의 바로 아래에서 아직 릴리스되지 않았거나, 릴리스됐어도 단계가 `Development` 인 것입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id current policy attribute[Release Phase]
        where "(current != 'Release' && current != 'Complete') || attribute[Release Phase] == 'Development'"
    dump |;
```

**릴리스된 부모에 붙은 릴리스 안 된 자식.** 서버 전체에서 찾으므로 줄이 많으면 오래 걸립니다. `limit` 을 넣고 먼저 봅니다.

```text
query connection type 'EBOM'
    where "from.current == 'Release' && to.current != 'Release' && to.current != 'Complete'"
    limit 100
    select from.name from.revision to.name to.revision to.current dump |;
```

**수량이나 찾기 번호가 빠진 줄.** 코드로 `connect` 만 해서 만든 줄에서 자주 보입니다.

```text
query connection type 'EBOM' where "attribute[Find Number] == ''"
    limit 100
    select id from.name to.name originated dump |;
```

차례로 짚어 가는 방법은 [상황별 쿼리의 BOM 을 점검할 때](/schema/api/cases)에 있습니다.

## 부품과 실제 제품의 짝 보기

**부품에서 제품으로.** 사양 문서와 섞이지 않도록 끝의 타입을 적습니다.

```text
print bus 1234.5678.9012.3456 select attribute[isVPMVisible]
    from[Part Specification].to[VPMReference].id
    from[Part Specification].to[VPMReference].majorrevision
    from[Part Specification].to[VPMReference].current;
```

**제품에서 부품으로**

```text
print bus 2345.6789.0123.4567 select to[Part Specification].from.id to[Part Specification].from.name;
```

**줄과 인스턴스의 짝.** 마지막 칸이 비면 그 줄은 제품 구조에 없는 것입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id attribute[isVPMVisible] from[Part Specification].to[VPMReference].id
    select rel id attribute[isVPMVisible] frommid[VPLMInteg-VPLMProjection].torel.physicalid
    dump |;
```

비어 있을 때는 이 차례로 봅니다.

1. 부모와 자식의 `isVPMVisible` 이 둘 다 `TRUE` 인가
2. 부모와 자식 모두 짝 제품이 있는가
3. 줄의 `isVPMVisible` 이 `TRUE` 인가
4. 모두 맞으면 저장할 때의 역할과 [설정](/data-model/ebom-actions#실제-제품과-맞추기)

## 실제 제품 구조 펼치기

```text
expand bus 2345.6789.0123.4567 from rel 'VPMInstance' recurse to all
    select bus id attribute[PLMEntity.V_Name] majorrevision current
    select rel id attribute[PLMInstance.PLM_ExternalID]
    dump |;
```

- 같은 부품이 3개면 **줄이 3개** 나옵니다. 수량은 줄을 세어 구합니다.
- 품번은 `attribute[EnterpriseExtension.V_PartNumber]` 입니다. 확장이 붙은 제품에만 있습니다.
- 조립품 안에 들어간 3D 모양과 도면은 `VPMRepInstance` 로 이어집니다. 구조와 함께 보려면 `rel 'VPMInstance,VPMRepInstance'` 로 씁니다.

이 제품이 쓰인 곳은 방향만 바꿉니다.

```text
expand bus 2345.6789.0123.4567 to rel 'VPMInstance' select bus id attribute[PLMEntity.V_Name] current dump |;
```

## JPO 로 BOM 줄 넣기

화면과 같은 서비스를 부르면 검사, 찾기 번호, 단위, 순서, 실제 제품 반영까지 함께 됩니다.

```java
import com.dassault_systemes.enovia.bom.modeler.interfaces.input.IBOMIngress;
import com.dassault_systemes.enovia.bom.modeler.interfaces.services.IBOMService;

public String addBomLine(Context context, String[] args) throws Exception {
    String parentId = args[0];
    String childId = args[1];
    Map<String, String> attributes = new HashMap<>();
    attributes.put("Quantity", "3");
    attributes.put("Unit of Measure", "EA (each)");
    IBOMIngress line = IBOMIngress.getService();
    line.setChildId(childId);
    line.setBOMAttributeMap(attributes);
    IBOMService bom = IBOMService.getService(context, parentId, false);
    bom.setCollaboratToDesign(true);
    bom.add(context, line);
    return bom.getInstanceIds().join("|");
}
```

- 만들어진 연결 id 가 돌아옵니다. [인스턴스 모드](/data-model/ebom-actions#bom-줄-추가)이면 수량만큼 여러 개입니다.
- `Find Number` 를 안 주면 다음 번호가 들어갑니다. 주면 같은 번호가 있는지 검사합니다.
- 변경 제어가 켜진 부모라면 먼저 작업할 변경을 정합니다. `add` 앞에서 `ECMUtil.setWorkUnderChange(context, 변경id)`, 끝난 뒤 `finally` 에서 `ECMUtil.clearWorkUnderChange(context)` 를 부릅니다. `com.dassault_systemes.enovia.partmanagement.modeler.util` 에 있습니다.
- 막히면 예외가 납니다. 글자는 [막히는 경우](/data-model/ebom-actions#막히는-경우)의 말입니다.
- 줄을 고치거나 뺄 때는 `IBOMService.getService(context, 연결id, true)` 로 받아 `modify`, `remove` 를 부릅니다.
- 라이선스를 확인하므로 엔지니어링 라이선스가 없는 사용자로 돌리면 막힙니다.
