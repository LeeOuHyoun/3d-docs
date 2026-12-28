# DomainObject 와 select <Badge type="info" text="원본 분석" />

JPO 에서 객체를 읽고 쓰는 일은 거의 `DomainObject` 와 `DomainRelationship` 으로 합니다. 무엇을 읽을지는 **select 문자열** (`name`, `attribute[Title]`, `from[EBOM].to.id` ...) 로 정합니다.

샘플: [XX_MyPartUI_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartUI_mxJPO.java) (getRelatedObjects, getInfo, setAttributeValue)

## 클래스 관계

| 클래스 | 패키지 | 상속 | 쓰임 |
| --- | --- | --- | --- |
| `DomainObject` | `com.matrixone.apps.domain` | `matrix.db.BusinessObject` | 객체 하나 |
| `DomainRelationship` | `com.matrixone.apps.domain` | `matrix.db.Relationship` | 연결 하나 |
| `DomainConstants` | `com.matrixone.apps.domain` | | `SELECT_*`, `TYPE_*`, `RELATIONSHIP_*` 상수 |
| `MapList` | `com.matrixone.apps.domain.util` | `java.util.ArrayList` | 조회 결과. 요소는 `Map` (보통 `Hashtable` / `HashMap`) |
| `StringList` | `matrix.util` | `matrix.util.List` | select 목록, 값 목록 |
| `BusinessObject` | `matrix.db` | | 핵심 API. `open` / `close` 가 필요해 직접 쓰는 일은 적음 |

## 객체 얻기

```java
DomainObject obj = DomainObject.newInstance(context, objectId);
DomainObject empty = DomainObject.newInstance(context);
DomainObject plain = new DomainObject(objectId);
```

| 방법 | 설명 |
| --- | --- |
| `DomainObject.newInstance(context, id)` | 객체를 열어 타입을 읽고, 그 타입에 등록된 클래스 (`Part`, `Document` ...) 로 만듭니다. 등록된 클래스가 없으면 `DomainObject`. 가장 많이 씀 |
| `DomainObject.newInstance(context, type, app)` | 타입을 알 때. `app` 은 그 타입의 클래스가 들어 있는 앱의 이름으로, `DomainConstants` 의 `PROGRAM`, `ENGINEERING`, `TEAM` 등을 씀. `newInstance(context, TYPE_TASK, PROGRAM)` 뒤에 `setId(id)` |
| `DomainObject.newInstance(context)` | 빈 객체. `createObject` 전에 씀 |
| `new DomainObject(id)` | 타입을 조회하지 않고 id 만으로 `DomainObject` 를 만듦 |
| `obj.setId(id)` | 같은 인스턴스를 다른 id 로 재사용 |

::: tip 하위 클래스가 필요 없으면 new DomainObject(id)
`newInstance(context, id)` 는 타입을 알아내려고 객체를 한 번 엽니다. `getInfo`, `setAttributeValue` 처럼 `DomainObject` 의 메서드만 쓴다면 `new DomainObject(id)` 나 `setId(id)` 재사용으로 이 조회를 줄일 수 있습니다.
:::

## 정보 읽기

| 메서드 | 반환값 | 용도 |
| --- | --- | --- |
| `getInfo(context, String select)` | `String` | 값 하나 |
| `getInfo(context, StringList selects)` | `Map` | 값 여러 개. 키는 select 문자열 그대로 |
| `getInfo(context, StringList selects, Collection multiSelects)` | `Map` | `multiSelects` 에 넣은 select 는 항상 `StringList` 로 받음 |
| `getInfoList(context, String select)` | `StringList` | 값이 여러 개인 select 하나 (`from[X].to.id` 등) |
| `DomainObject.getInfo(context, String[] ids, StringList selects)` | `MapList` | 여러 객체를 한 번에. 열 function 에서 씀 |
| `BusinessObject.getSelectBusinessObjectData(context, StringList idList, StringList selects, true)` | `BusinessObjectWithSelectList` | 위와 같은 일을 하는 하위 API. 마지막 `true` 는 결과의 키에서 대괄호 안을 실제 이름으로 바꾼다는 뜻으로, 보통 `true` ([getInfo](/jpo/api/domain-object#getinfo)). OOTB 는 주로 `String[]` 를 받는 <Badge type="warning" text="폐기" /> 형태를 씀. 값은 `list.getElement(i).getSelectData(select)`, 여러 값은 `getSelectDataList(select)` |
| `getAttributeValue(context, attrName)` | `String` | 속성 하나 |
| `getAttributeMap(context)` | `Map` | 숨김 속성을 뺀 모든 속성. 키는 속성 이름, 값은 속성 값. 숨김 속성까지 읽으려면 `getAttributeMap(context, true)` |
| `isKindOf(context, type)` | `boolean` | 타입 (하위 포함) 확인 |

```java
StringList selects = new StringList();
selects.add(DomainConstants.SELECT_NAME);
selects.add(DomainConstants.SELECT_CURRENT);
selects.add(DomainObject.getAttributeSelect(attrStatus));
Map info = obj.getInfo(context, selects);
String name = (String) info.get(DomainConstants.SELECT_NAME);
String status = (String) info.get("attribute[" + attrStatus + "]");
```

### 여러 값 select

`from[X].to.id` 처럼 값이 여러 개일 수 있는 select 는 **읽는 메서드에 따라 결과가 다릅니다**.

| 읽는 방법 | 값이 하나일 때 | 값이 여러 개일 때 |
| --- | --- | --- |
| `obj.getInfo(context, select)`, `obj.getInfo(context, selects)` | `String` | `String`. 첫 값만 옴 |
| `obj.getInfoList(context, select)`, `multiSelects` 인자에 넣은 select | `StringList` | `StringList` |
| `DomainObject.getInfo(context, ids, selects)`, `findObjects` | `String` | `String`. 값들을 `\u0007` (`SelectConstants.cSelectDelimiter`) 로 이어 붙임 |
| `getRelatedObjects` | `String` | `StringList` |

값이 없으면 `null` 이거나 키가 없습니다. 어떤 자료형으로 오더라도 목록으로 바꾸려면 아래처럼 씁니다.

```java
Object value = map.get(select);
StringList ids = value instanceof StringList ? (StringList) value
        : value == null ? new StringList() : FrameworkUtil.split((String) value, SelectConstants.cSelectDelimiter);
```

- 처음부터 전부 받으려면 `getInfoList` 를 쓰거나 `multiSelects` 인자에 그 select 를 넣습니다. 항상 `StringList` 입니다.
- 메서드별 표는 [값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select) 에 있습니다.

::: warning DomainObject.MULTI_VALUE_LIST 는 쓰지 않습니다
예전 코드는 static 목록 `DomainObject.MULTI_VALUE_LIST` 에 select 를 넣었다 뺐습니다. 서버 전체가 함께 쓰는 목록이라 동시에 실행되는 다른 요청에 영향을 줍니다. R2025x 의 `DomainObject`, `FrameworkUtil` 은 이 목록을 읽지 않아서 넣어도 결과가 바뀌지 않습니다. 대신 `multiValueSelects` 인자를 씁니다.
:::

## 관계 따라가기 (getRelatedObjects)

가장 많이 쓰는 형태는 11 개 인자입니다.

```java
MapList list = obj.getRelatedObjects(context,
        relPattern,
        typePattern,
        objectSelects,
        relSelects,
        getTo,
        getFrom,
        (short) 1,
        objectWhere,
        relWhere,
        0);
```

| 순서 | 인자 | 자료형 | 설명 |
| --- | --- | --- | --- |
| 1 | `context` | `Context` | |
| 2 | 관계 패턴 | `String` | 관계 이름. 여러 개는 쉼표 (`"EBOM,Alternate"`). 전부는 `"*"` |
| 3 | 타입 패턴 | `String` | 타입 이름. 쉼표, `"*"` |
| 4 | 객체 select | `StringList` | 결과 Map 에 담을 객체 값 |
| 5 | 관계 select | `StringList` | 결과 Map 에 담을 연결 값 (`id[connection]` ...) |
| 6 | `getTo` | `boolean` | `true` 면 이 객체가 **to** 쪽인 관계를 따라감 → from 쪽 객체 (BOM 이면 부모) |
| 7 | `getFrom` | `boolean` | `true` 면 이 객체가 **from** 쪽인 관계를 따라감 → to 쪽 객체 (BOM 이면 자식) |
| 8 | 단계 | `short` | `1` 은 한 단계, `0` 은 끝까지 |
| 9 | 객체 where | `String` | `"current==Release"` 같은 식. 없으면 `null` / `""` |
| 10 | 관계 where | `String` | `"attribute[Quantity]==2"` 처럼 연결의 값으로 거르는 식. 없으면 `null` / `""` |
| 11 | 개수 제한 | `int` | `0` 이면 제한 없음. 안에서 `short` 로 바꾸므로 32767 까지 |

결과는 `MapList` 이고 Map 마다 아래 키가 있습니다.

| 키 | 내용 |
| --- | --- |
| 객체 select, 관계 select | 넣은 select 문자열 그대로 |
| `level` | 시작 객체로부터의 단계 (`"1"`, `"2"` ...) |
| `relationship` | 관계 이름 |

- 10 개 인자 (개수 제한 없음) 형태와 13 개 인자 형태는 <Badge type="warning" text="폐기" /> 되었습니다. 대신 11 개 인자 형태에 `0` 을 주거나 14 개 인자 형태 (`Pattern` 으로 결과를 한 번 더 거름) 를 씁니다. 형태 9 개의 인자 비교는 [getRelatedObjects](/jpo/api/domain-object#getrelatedobjects) 에 있습니다.
- 자식 목록 (예: BOM 의 하위 부품) 은 `getTo=false, getFrom=true` 입니다. 사용처 (where used, 이 부품이 들어 있는 상위 부품) 는 반대입니다.
- 화면(webapps)에서 관계를 따라갈 때는 [관계 탐색 (enorelnav)](/rest-api/navigate) 를 봅니다.

::: tip 패턴은 실제 이름으로
관계 / 타입 패턴에는 화면 표시 이름이 아니라 **스키마 이름** 을 넣습니다. 하드코딩하지 말고 `PropertyUtil.getSchemaProperty(context, "relationship_EBOM")` 이나 `DomainConstants.RELATIONSHIP_EBOM` 으로 얻습니다 ([심볼릭 이름](#심볼릭-이름)).
:::

## 쓰기

| 메서드 | 설명 |
| --- | --- |
| `setAttributeValue(context, attr, value)` | 속성 하나 |
| `setAttributeValues(context, Map)` | 속성 여러 개 한 번에 (속성 이름 → 값) |
| `setDescription(context, text)`, `setOwner(context, user)` | 설명, 소유자 |
| `setState(context, state)` | 목표 상태가 될 때까지 promote / demote 를 반복 |
| `promote(context)`, `demote(context)` | 다음 상태로 승급 (화면에는 '승격') / 이전 상태로 강등 |
| `createObject(context, type, name, rev, policy, vault)` | 생성 |
| `deleteObject(context)`, `DomainObject.deleteObjects(context, String[])` | 삭제 |
| `DomainRelationship.setAttributeValue(context, relId, attr, value)` | 관계 속성 (static) |

```java
Map attrs = new HashMap();
attrs.put(attrStatus, "Approved");
attrs.put(attrComment, comment);
obj.setAttributeValues(context, attrs);
```

값은 모두 문자열입니다. 날짜 속성은 서버에 설정된 형식 (보통 `MM/dd/yyyy hh:mm:ss a`) 의 문자열로 읽고 씁니다 ([날짜](/jpo/utils#날짜)).

### createObject

```java
DomainObject doc = DomainObject.newInstance(context);
doc.createObject(context, type, null, null, null, null);
String newId = doc.getId(context);
```

| 인자 | `null` 이면 |
| --- | --- |
| name (`""` 이나 공백만 있어도 같음) | `getUniqueName` 으로 고유 이름 생성 |
| revision | 정책의 첫 리비전 |
| policy | 타입의 기본 정책 |
| vault | 로그인 context 의 vault |

`createObject` 는 안에서 트랜잭션을 열고 닫습니다. 바깥에 이미 트랜잭션이 있으면 그 안에 묶입니다 ([트랜잭션](/jpo/transaction-context#트랜잭션)).

### 연결하기, 연결 해제하기

| 메서드 | 설명 |
| --- | --- |
| `DomainRelationship.connect(context, fromObj, relName, toObj)` | `DomainRelationship` 을 반환함 |
| `DomainRelationship.connect(context, fromId, relName, toId, preserve)` | id 로 연결. `preserve=true` 면 MQL `connect` 에 `preserve` 를 붙여 실행하고 from 쪽 객체의 수정 일시를 바꾸지 않음. 반환값 없음 |
| `obj.connectTo(context, relName, toObj)` / `connectFrom(...)` <Badge type="warning" text="폐기" /> | 이 객체를 기준으로 연결. 안에서 `DomainRelationship.connect(context, from, rel, to)` 를 호출하므로 새 코드는 이것을 씀 |
| `obj.addToObject(context, new RelationshipType(rel), id)` / `addFromObject(...)` | 생성 화면 프레임워크가 쓰는 형태. `addToObject` 는 이 객체가 from, `id` 의 객체가 to. `addFromObject` 는 반대 |
| `DomainRelationship.disconnect(context, relId)` | 연결 id 로 연결 해제. 여러 개는 `String[]` |
| `DomainRelationship.setToObject(context, relId, newToObj)` | 연결의 to 쪽 객체 바꾸기. `modifyTo` <Badge type="warning" text="폐기" /> 대신 씀 |

```java
DomainRelationship rel = DomainRelationship.connect(context, parentPart, relEbom, childPart);
rel.setAttributeValue(context, attrQty, "2");
```

## 검색 (findObjects)

MQL `temp query` 와 같습니다. 이름이나 조건으로 객체를 찾습니다.

```java
MapList found = DomainObject.findObjects(context, type, "*", whereExpr, new StringList(DomainConstants.SELECT_ID));
```

| 인자 (5 개 형태, `context` 다음부터) | 설명 |
| --- | --- |
| type | 타입 패턴 |
| vault | `"*"` 또는 vault 이름 |
| where | 조건식 |
| selects | 결과 select |

개수 제한과 정렬을 더한 6 ~ 8 개 인자 형태, 이름 / 리비전 / 소유자까지 받는 9 ~ 15 개 인자 형태도 있습니다 ([findObjects](/jpo/api/domain-object#findobjects)). 결과가 많을 수 있으므로 where 를 꼭 좁힙니다.

## select 문법

select 는 MQL `print bus ... select` 와 같은 문법입니다. 읽을 수 있는 값 전체는 [select 표현식](/schema/api/select) 에 있습니다.

### 객체

| select | 값 | 상수 |
| --- | --- | --- |
| `id`, `physicalid` | 객체 id. `physicalid` 는 REST 와 위젯이 주로 쓰는 32 자리 16 진수 id | `SELECT_ID`, `SELECT_PHYSICAL_ID` |
| `type`, `name`, `revision` | 타입, 이름, 리비전 (묶어서 TNR 이라고 부름) | `SELECT_TYPE`, `SELECT_NAME`, `SELECT_REVISION` |
| `current` | 현재 상태 이름 | `SELECT_CURRENT` |
| `policy`, `owner`, `vault` | 정책, 소유자, vault | `SELECT_POLICY`, `SELECT_OWNER`, `SELECT_VAULT` |
| `originated`, `modified` | 생성 / 수정 일시 | `SELECT_ORIGINATED`, `SELECT_MODIFIED` |
| `description` | 설명 | `SELECT_DESCRIPTION` |
| `state` | 정책의 상태 목록 (여러 값) | `SELECT_STATES` |
| `attribute[Title]` | 속성 값 | `DomainObject.getAttributeSelect(name)` |
| `attribute[Title].value` | 위와 같음 | |
| `type.kindof[Part]` | 타입이 `Part` 나 그 하위 타입인지. `TRUE` / `FALSE` | |
| `current.access[modify]` | 현재 사용자에게 `modify` 권한이 있는지. `TRUE` / `FALSE` | |
| `last.id`, `previous.id`, `next.id` | 최신 / 이전 / 다음 리비전의 id | `SELECT_LAST_ID` |
| `revisions` | 모든 리비전 (여러 값) | |
| `evaluate[revision==last]` | 식을 계산한 결과 | |
| `interface` | 객체에 적용된 interface(객체 하나에 속성 묶음을 더하는 관리 객체). 여러 값 | |
| `policy.property[PolicyClassification].value` | 정책에 붙인 property 의 값 | |

### 관계를 따라가는 select

`from[관계]` 는 이 객체가 from 쪽인 관계, `to[관계]` 는 to 쪽인 관계입니다.

| select | 값 |
| --- | --- |
| `from[EBOM].to.id` | 자식 객체 id (여러 값) |
| `to[EBOM].from.name` | 부모 객체 이름 |
| `from[EBOM].attribute[Quantity]` | 관계 속성 |
| `from[EBOM].id` | 연결 id |
| `from[EBOM]` | 이 관계로 연결된 것이 있는지. `True` / `False` |
| <code>from[EBOM&#124;to.id==ID].attribute[Quantity]</code> | 조건에 맞는 연결의 속성 값. 결과의 키가 바뀌므로 `getInfo(context, select, false)` 로 읽음 ([값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select)) |
| `from[Part Specification].to.from[X].to.name` | 여러 단계 |

### 관계

`DomainRelationship.getInfo(context, String[] relIds, StringList)` 나 `getRelatedObjects` 의 관계 select 에 씁니다.

| select | 값 | 상수 |
| --- | --- | --- |
| `id[connection]` | 연결 id (`getRelatedObjects` 안에서) | `SELECT_RELATIONSHIP_ID` |
| `name[connection]` | 관계 이름 | `SELECT_RELATIONSHIP_NAME` |
| `from.id`, `to.id`, `from.name`, `to.name` | 양 끝 객체 | `SELECT_FROM_ID`, `SELECT_TO_ID` ... |
| `attribute[Quantity]` | 관계 속성 | |

::: warning 속성 이름 오타는 잘 드러나지 않습니다
`attribute[없는이름]` 처럼 이름을 틀리면 예외 없이 `null` / 빈 값이 오는 것으로 보입니다. <Badge type="danger" text="검증 필요" /> 값이 계속 비어 있으면 MQL `print bus 타입 이름 리비전 select attribute[없는이름] dump;` 로 같은 select 의 값을 먼저 확인합니다.
:::

### `$<...>` 는 JPO 가 아니라 UI 정의에서

표 / 폼 / 메뉴 정의 (MQL) 에서는 `businessobject "$<attribute[attribute_Title].value>"` 처럼 select 를 `$<...>` 로 감쌉니다. 화면을 그릴 때 **안의 심볼릭 이름이 실제 이름으로 바뀌고, 그 자리에 객체의 값이 들어갑니다**. JPO 의 select 에는 이 문법을 쓰지 않고, `PropertyUtil` 로 얻은 실제 이름을 넣습니다.

## 심볼릭 이름

스키마 이름 (`Part`, `EBOM`, `Title`) 은 바뀔 수 있어서 코드에는 **심볼릭 이름** (`type_Part`, `relationship_EBOM`, `attribute_Title`) 을 쓰고 실행할 때 실제 이름으로 바꿉니다.

```java
String typePart = PropertyUtil.getSchemaProperty(context, "type_Part");
String relEbom = PropertyUtil.getSchemaProperty(context, "relationship_EBOM");
String stateRelease = PropertyUtil.getSchemaProperty(context, "policy", policyName, "state_Release");
```

| 접두어 | 예 |
| --- | --- |
| `attribute_` | `attribute_Title` |
| `type_` | `type_Part` |
| `relationship_` | `relationship_EBOM` |
| `role_`, `person_` | `person_UserAgent` |
| `policy_` | `policy_ECPart` |
| `format_`, `interface_`, `vault_` | `vault_eServiceProduction` |
| 상태 | `getSchemaProperty(context, "policy", 정책이름, "state_Release")` |

- 등록: `eServiceSchemaVariableMapping.tcl` 프로그램에 심볼릭 이름으로 property 를 만들고, `to` 로 실제 스키마를 가리키게 합니다.

```
add property attribute_MyStatus on program eServiceSchemaVariableMapping.tcl to attribute "My Status";
```

- 등록하지 않은 심볼릭 이름은 빈 문자열이 옵니다. 오류가 나지 않아 원인을 찾기 어렵습니다. `getRelatedObjects` 는 관계 패턴이 빈 값이면 `"*"` 로 바꿔 모든 관계를 따라갑니다.
- OOTB 상수 (`DomainConstants.TYPE_PART`, `RELATIONSHIP_EBOM`, `ATTRIBUTE_TITLE` ...) 도 클래스가 처음 로드될 때 같은 방법으로 채워집니다. 사용자 정의 스키마는 상수 클래스를 따로 만들어 같은 방식으로 둡니다.

## MapList, StringList

```java
MapList list = DomainObject.getInfo(context, ids, selects);
for (Object o : list) {
    Map row = (Map) o;
    String id = (String) row.get(DomainConstants.SELECT_ID);
}
list.sort(DomainConstants.SELECT_NAME, "ascending", "String");
```

| 메서드 | 설명 |
| --- | --- |
| `MapList.sort(key, "ascending" / "descending", "String" / "integer" / "date")` | 정렬 |
| `addSortKey(key, dir, type)` 여러 번 + `sort()` | 여러 키로 정렬 |
| `sortStructure(key, dir, type)` | 여러 단계로 전개한 목록 (`level` 이 있는 목록) 정렬. 부모 뒤에 자식이 오는 순서는 그대로 두고, 같은 부모의 자식끼리 정렬 |
| `new StringList(String)`, `new StringList(String[])`, `new StringList(List)` | 만들기 |
| `StringList.add`, `contains`, `get`, `size` | `java.util.List` 처럼 씀 |
