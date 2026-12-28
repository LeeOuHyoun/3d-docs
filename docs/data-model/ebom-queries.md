# EBOM: 쿼리와 JPO <Badge type="info" text="원본 분석" />

BOM 을 조회하고 계산하고 고치는 문장을 하고 싶은 일별로 모았습니다. 관계의 방향과 속성은 [EBOM](/data-model/ebom), 동작마다 바뀌는 데이터는 [EBOM: 동작별 데이터 변화](/data-model/ebom-actions) 에 있습니다. 회사의 BOM 관계가 따로 있으면 `EBOM` 만 그 이름으로 바꿔 씁니다. 아래에서 BOM 라인은 `EBOM` 연결 하나를 뜻합니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 자식과 수량, 맨 아래 단계까지 전개 | [BOM 전개하기](#bom-전개하기) |
| 화면의 Latest, Latest Release 처럼 보기 | [최신 리비전으로 전개하기](#최신-리비전으로-전개하기) |
| 부품마다 들어가는 총 수량 | [총 수량 구하기](#총-수량-구하기) |
| 이 부품을 쓰는 조립품(역전개) | [이 부품의 사용처](#이-부품의-사용처) |
| 대체 부품, 대용 부품 | [대체 부품과 대용 부품 보기](#대체-부품과-대용-부품-보기) |
| 릴리스할 때의 BOM, 리비전이 바뀌기 전의 자식 | [자식의 리비전이 바뀌기 전 BOM 보기](#자식의-리비전이-바뀌기-전-bom-보기) |
| 릴리스를 막는 자식, 찾기 번호가 빠진 BOM 라인 | [BOM 점검하기](#bom-점검하기) |
| 짝이 되는 실제 제품, 짝이 없는 BOM 라인 | [부품과 실제 제품의 짝 보기](#부품과-실제-제품의-짝-보기) |
| CAD 와 3D 앱에서 만든 제품 구조 | [제품 구조 전개하기](#제품-구조-전개하기) |
| 코드로 BOM 라인 추가 | [JPO 로 BOM 라인 추가하기](#jpo-로-bom-라인-추가하기) |

## BOM 전개하기

**바로 아래 단계.** 화면의 한 행이 결과의 한 행입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id current
    select rel id attribute[Find Number] attribute[Quantity] attribute[Unit of Measure]
    dump |;
```

```text
1|EBOM|to|MyPart|MP-0000002|1|2345.6789.0123.4567|Release|5678.1234.9012.3456|10|2.0|EA (each)
```

**맨 아래 단계까지.** `recurse to all` 을 넣습니다. 첫째 열이 단계입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all
    select bus id current
    select rel attribute[Find Number] attribute[Quantity]
    dump | output 'C:/work/bom.txt';
```

- 화면과 같은 순서로 보려면 연결의 `TreeOrder` 를 함께 읽어 작은 값부터 정렬합니다. 찾기 번호 순서와 다를 수 있습니다.
- 같은 부품이 여러 자리에 있으면 여러 번 나옵니다. 어떤 부품이 있는지만 보려면 `preventduplicates` 를 씁니다 ([자주 쓰는 문장](/schema/api/expand#자주-쓰는-문장)).

## 최신 리비전으로 전개하기

위 문장이 보여 주는 것은 화면의 **As Stored**, 곧 저장된 리비전 그대로입니다. BOM 라인은 자식의 옛 리비전을 가리키고 있을 수 있습니다.

**최신 리비전이 아닌 자식만 보기**

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id current last last.id last.current where "islast == FALSE"
    dump |;
```

**화면의 Latest 처럼 전개하기.** 자식을 최신 리비전으로 바꾸고, **그 리비전의 BOM** 을 다시 전개합니다. 최신 리비전의 하위 구성이 옛 리비전과 다를 수 있어서 `recurse to all` 한 번으로는 안 됩니다. 한 단계씩 전개합니다.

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

- 호출할 때는 `level` 에 `1`, `rows` 에 빈 `MapList` 를 전달합니다.
- 화면의 Latest Release 는 최신이 아니라 **릴리스된 것 가운데 가장 최근** 리비전입니다. `last.id` 대신 `last` 에서 `previous` 로 거슬러 가며 `Release` 나 `Complete` 인 리비전을 찾고, 없으면 그 자식을 결과에서 뺍니다.
- 리비전을 바꿔 가며 전개하므로 저장된 BOM 에는 없던 순환이 생길 수 있습니다. 단계가 지나치게 깊어지면 멈추는 조건을 넣습니다.

## 총 수량 구하기

최상위 부품 하나에 부품마다 모두 몇 개가 들어가는지 구합니다. 맨 위 단계부터 단계마다 수량을 **곱하고**, 같은 부품끼리 **더합니다.** 조립품이 2개 들어가고 그 조립품마다 부품이 3개 있으면, 부품은 모두 6개입니다.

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

- 결과는 부모 바로 다음에 그 자식이 오는 순서입니다. 그래서 단계마다 곱한 수량만 저장해 두면 됩니다. 결과를 정렬한 뒤에 계산하면 틀립니다.
- 단위가 다른 수량은 더하면 안 되므로 단위별로 나눠 더했습니다. OOTB 의 합계 보고서는 단위를 구별하지 않습니다. BOM 화면의 합쳐 보기는 단위가 `EA (each)` 인 BOM 라인만 합칩니다.
- 중간 조립품도 결과에 나옵니다. 맨 아래 부품만 필요하면 `from[EBOM]` 이 `FALSE` 인 것만 남깁니다.

## 이 부품의 사용처

```text
expand bus 1234.5678.9012.3456 to rel 'EBOM,EBOM Pending'
    select bus id current islast
    select rel id attribute[Quantity]
    dump |;
```

- 부모의 옛 리비전도 함께 나옵니다. 최신 리비전인 부모만 보려면 `select bus … where "islast == TRUE"` 를 붙입니다.
- 맨 위 조립품만 보려면 `recurse to end` 를 씁니다 ([사용처를 맨 위까지](/schema/api/expand#자주-쓰는-문장)).

**이 부품의 다른 리비전이 쓰이는지 확인하기.** 새 리비전만 조회하면, 이전 리비전이 쓰이고 있어도 사용처가 없다고 잘못 판단할 수 있습니다.

```text
temp query bus 'Part' 'MP-0000001' * where "to[EBOM] == TRUE"
    select id current to[EBOM].from.name dump |;
```

**대체·예비·대용 부품으로 쓰이는 곳.** `EBOM` 만 보면 나오지 않습니다.

```text
print bus 1234.5678.9012.3456 select
    to[Alternate].from.name
    to[Spare Part].from.name
    to[EBOM Substitute].fromrel.from.name
    to[EBOM Substitute].fromrel.to.name;
```

마지막 두 항목이 대용 부품입니다. `fromrel` 은 대용 부품이 연결된 BOM 라인이고, 그 BOM 라인의 부모와 원래 자식이 나옵니다.

## 대체 부품과 대용 부품 보기

**대체 부품(Alternate)** 은 부품에 연결되어 있습니다.

```text
print bus 1234.5678.9012.3456 select from[Alternate].to.id from[Alternate].to.name;
```

**대용 부품(Substitute)** 은 BOM 라인에 연결되어 있어서, BOM 을 전개하면서 함께 읽습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id
    select rel id attribute[Find Number] frommid[EBOM Substitute].to.name frommid[EBOM Substitute].attribute[Quantity]
    dump |;
```

대용 부품이 없는 BOM 라인은 뒤쪽 열이 비어 있고, 둘 이상이면 값이 여러 개 나옵니다. 그만큼 열이 밀리므로, 값이 여러 개일 수 있는 항목은 맨 뒤에 둡니다 ([값이 여러 개일 때](/schema/api/output#값이-여러-개일-때)).

## 자식의 리비전이 바뀌기 전 BOM 보기

BOM 라인이 자식의 새 리비전을 가리키게 바뀌면(float) `EBOM` 에는 새 리비전만 남습니다. 바뀌기 전의 BOM 라인은 `EBOM History` 에 있습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM History'
    select bus id
    select rel attribute[Quantity] attribute[Start Effectivity Date] attribute[End Effectivity Date]
    dump |;
```

**특정 날짜의 BOM.** 그날 유효했던 BOM 라인을 두 관계에서 함께 찾습니다. 12월 1일이라면 이렇게 씁니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM,EBOM History'
    select bus id
    select rel attribute[Quantity]
        where "attribute[Start Effectivity Date] <= '12/01/2026' && (attribute[End Effectivity Date] == '' || attribute[End Effectivity Date] > '12/01/2026')"
    dump |;
```

- 유효 시작일은 부모를 릴리스할 때 채워집니다. 부모가 개발 단계이거나 MQL 로 상태만 바꾼 부품이면 유효 시작일이 비어 있어서 이 문장에 나오지 않습니다.
- BOM 라인의 부품을 **다른 부품으로** 바꾸거나 BOM 라인을 제거한 기록은 `EBOM History` 에 남지 않습니다. 새 리비전으로 바꾼 기록은 수동으로 했어도 남습니다. 남지 않은 기록은 부모의 이력에서 찾습니다: `print bus 1234.5678.9012.3456 select history dump;` ([이력 읽기](/schema/api/history#이력-읽기)).

## BOM 점검하기

**릴리스를 막을 자식.** 양산 부품의 바로 아래 자식 가운데 아직 릴리스되지 않았거나, 릴리스되었어도 단계가 `Development` 인 것입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id current policy attribute[Release Phase]
        where "(current != 'Release' && current != 'Complete') || attribute[Release Phase] == 'Development'"
    dump |;
```

**릴리스된 부모 아래에 있는, 릴리스되지 않은 자식.** 서버 전체에서 찾으므로 BOM 라인이 많으면 오래 걸립니다. 먼저 `limit` 을 넣고 봅니다.

```text
query connection type 'EBOM'
    where "from.current == 'Release' && to.current != 'Release' && to.current != 'Complete'"
    limit 100
    select from.name from.revision to.name to.revision to.current dump |;
```

**찾기 번호가 빠진 BOM 라인.** 코드에서 `connect` 만 호출해 만든 BOM 라인에 많습니다.

```text
query connection type 'EBOM' where "attribute[Find Number] == ''"
    limit 100
    select id from.name to.name originated dump |;
```

점검하는 순서는 [상황별 쿼리의 BOM 을 점검할 때](/schema/api/cases)에 있습니다.

## 부품과 실제 제품의 짝 보기

**부품에서 실제 제품으로.** 사양 문서와 섞이지 않도록 끝 객체의 타입을 적습니다.

```text
print bus 1234.5678.9012.3456 select attribute[isVPMVisible]
    from[Part Specification].to[VPMReference].id
    from[Part Specification].to[VPMReference].majorrevision
    from[Part Specification].to[VPMReference].current;
```

**실제 제품에서 부품으로**

```text
print bus 2345.6789.0123.4567 select to[Part Specification].from.id to[Part Specification].from.name;
```

**BOM 라인과 인스턴스의 짝.** 마지막 열이 비어 있으면, 그 BOM 라인의 짝이 되는 인스턴스가 제품 구조에 없는 것입니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM'
    select bus id attribute[isVPMVisible] from[Part Specification].to[VPMReference].id
    select rel id attribute[isVPMVisible] frommid[VPLMInteg-VPLMProjection].torel.physicalid
    dump |;
```

비어 있으면 이 순서로 확인합니다.

1. 부모와 자식의 `isVPMVisible` 이 둘 다 `TRUE` 인지
2. 부모와 자식 모두 짝이 되는 실제 제품이 있는지
3. BOM 라인의 `isVPMVisible` 이 `TRUE` 인지
4. 저장한 사람의 역할과 배포 설정이 [조건](/data-model/ebom-actions#실제-제품과-맞추기)에 맞는지

## 제품 구조 전개하기

```text
expand bus 2345.6789.0123.4567 from rel 'VPMInstance' recurse to all
    select bus id attribute[PLMEntity.V_Name] majorrevision current
    select rel id attribute[PLMInstance.PLM_ExternalID]
    dump |;
```

- 같은 제품이 3개 들어가면 **행이 3개** 나옵니다. 수량은 행을 세어 구합니다.
- 품번은 `attribute[EnterpriseExtension.V_PartNumber]` 입니다. 이 확장(interface)을 적용한 제품에만 있습니다.
- 제품의 3D 형상과 도면은 `VPMRepInstance` 로 연결됩니다. 구조와 함께 보려면 `rel 'VPMInstance,VPMRepInstance'` 로 씁니다.

이 제품의 사용처는 방향만 바꿔 찾습니다.

```text
expand bus 2345.6789.0123.4567 to rel 'VPMInstance' select bus id attribute[PLMEntity.V_Name] current dump |;
```

## JPO 로 BOM 라인 추가하기

화면과 같은 서비스를 호출하면 검사, 빈 값 채우기(찾기 번호, 단위, 순서), 제품 구조 반영까지 함께 처리됩니다.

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

- `getService` 의 세 번째 인자는 두 번째 인자가 무엇의 id 인지를 정합니다. `false` 면 부모 부품의 id, `true` 면 BOM 라인(`EBOM` 연결)의 id 입니다.
- `setCollaboratToDesign(true)` 를 호출하면 추가한 BOM 라인을 [실제 제품의 구조에도 반영](/data-model/ebom-actions#실제-제품과-맞추기) 합니다. 호출하지 않으면 부품 BOM 만 바뀝니다.
- 만든 연결의 id 를 반환합니다. [Instance Mode](/data-model/ebom-actions#bom-라인-추가) 이면 수량만큼 여러 개입니다.
- `Find Number` 를 지정하지 않으면 다음 번호가 들어갑니다. 지정하면 같은 번호가 있는지 검사합니다.
- 변경 제어(Change Control, CA 를 통해서만 고칠 수 있게 하는 설정)가 켜진 부모라면 작업할 CA 를 먼저 지정합니다. `add` 앞에서 `ECMUtil.setWorkUnderChange(context, caId)`, 끝난 뒤 `finally` 에서 `ECMUtil.clearWorkUnderChange(context)` 를 호출합니다. `com.dassault_systemes.enovia.partmanagement.modeler.util` 에 있습니다.
- 검사를 통과하지 못하면 예외가 발생합니다. 메시지마다의 원인은 [막히는 경우](/data-model/ebom-actions#막히는-경우)에 있습니다.
- BOM 라인을 고치거나 제거할 때는 `IBOMService.getService(context, 연결id, true)` 로 받아 `modify`, `remove` 를 호출합니다.
- 엔지니어링 라이선스를 확인하므로, 라이선스가 없는 사용자로 실행하면 막힙니다.
