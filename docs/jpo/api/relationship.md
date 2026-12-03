# Relationship 메서드 사양 <Badge type="info" text="원본 분석" />

`matrix.db.Relationship` 의 메서드 가운데 JPO 에서 자주 쓰는 것을 **하는 일, 넘기는 값, 돌려받는 것** 으로 정리한 사양서입니다. `DomainRelationship` 이 이 클래스를 상속하므로 `open`, `getFrom`, `getAttributes` 같은 메서드는 `DomainRelationship` 변수에서도 그대로 부릅니다. 관계 id 만 있을 때 값을 읽고 바꾸는 기본 방법은 `DomainRelationship` 의 static 메서드입니다 ([관계 값 읽기](/jpo/api/read#관계-값-읽기), [관계 수정](/jpo/api/write#관계-수정)).

::: info 근거
enovia2025 `3dspace/WEB-INF/lib/eMatrixServletRMI.jar` 의 `Relationship` 과 상위 클래스 (`LatticeObject`, `ErrorObject`) class 파일을 `javap` 로 읽어 시그니처, 폐기 표시 (`Deprecated`), 동작을 확인했습니다. 다룬 범위는 OOTB JPO (`emx*`, `ENO*`) 가 `Relationship`, `DomainRelationship` 변수로 부르는 메서드와 static `getSelectRelationshipData`, `query` 입니다. 이 클래스의 메서드도 대부분 서버 호출 (`com.matrixone.jdl`) 하나로 끝나므로, 서버 안의 동작으로 정할 수 없는 것은 "검증 필요" 로 표시했습니다. 예제와 샘플은 같은 jar 로 컴파일해 확인했고, 서버에서 실행해 보지는 않았습니다.
:::

샘플: [XX_RelationshipApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_RelationshipApi_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 먼저 알아 둘 것

### 클래스 모양

| 항목 | 내용 |
| --- | --- |
| 패키지 | `matrix.db` (eMatrixServletRMI.jar) |
| 상속 | `LatticeObject` → `ErrorObject`. `getName()`, `isOpen()` 은 `ErrorObject`, `setAttributeValue` 는 `LatticeObject` 에 있음 |
| 하위 클래스 | `DomainRelationship` (xerinfra.jar), [select](#select) 결과인 `RelationshipWithSelect` |
| 관계 id | 이름 칸에 담깁니다. `new Relationship(relId)` 의 `relId` 가 그대로 들어가고 `getName()` 이 돌려줍니다 |
| 예외 | `matrix.util.MatrixException`. 서버 호출에서 난 예외도 `MatrixException` 으로 감싸서 던짐 |

### 변수에 담긴 값과 서버에서 읽는 값

`Relationship` 변수는 관계 id, 관계 종류, from 객체, to 객체를 칸에 담아 둡니다. `new Relationship(relId)` 는 관계 id 만 채우고, [open](#open) 이 서버에서 나머지를 채웁니다.

| 메서드 | 서버에 가는 때 | 돌려주는 값 |
| --- | --- | --- |
| `getName()` | 가지 않음 | 관계 id |
| `getTypeName()`, `getFrom()`, `getTo()` | 가지 않음 | 칸에 담긴 값. 열지 않았으면 `null` |
| `getRelationshipType()` | 가지 않음 | 관계 종류 칸으로 만든 `RelationshipType`. 열지 않았으면 `NullPointerException` |
| `open(context)` | 관계 종류 칸이 비었을 때만 | 관계 종류, from, to 칸을 채움 |
| `select`, `getAttributeValues`, `getAttributes`, `getPhysicalId`, `exists` | 부를 때마다 | 서버가 돌려준 값. 먼저 `open` 하지 않아도 됨 |

- `BusinessObject.connect` 가 돌려준 관계 변수는 관계 종류, from, to 칸이 이미 채워져 있습니다 ([connect](/jpo/api/business-object#connect)).
- [update](#update) 는 아무것도 하지 않습니다. 속성은 `setAttributes`, `setAttributeValue` 가 바로 저장합니다.
- [close](#close) 는 서버 연결만 버립니다. 칸은 닫은 뒤에도 남습니다.

### 표시

| 표시 | 뜻 |
| --- | --- |
| <Badge type="warning" text="폐기" /> | class 파일에 `Deprecated` 가 붙은 형태. 2025 jar 에서는 그대로 동작하지만 새 코드에는 함께 적은 대체 방법을 씁니다 |
| <Badge type="info" text="ErrorObject" /> | 상위 클래스 `ErrorObject` 에 선언된 메서드 |
| <Badge type="info" text="LatticeObject" /> | 상위 클래스 `LatticeObject` 에 선언된 메서드 |
| <Badge type="danger" text="검증 필요" /> | 원본으로 확인하지 못한 동작 |

### 표 읽는 법

- **형태** 열의 `relObj` 은 `Relationship` 인스턴스입니다. `DomainRelationship` 변수도 같습니다. `Relationship.` 으로 시작하면 static 메서드입니다.
- 이름 하나에 형태가 여럿이면 한 표에 모았습니다. 자주 쓰지 않는 형태는 표 아래 "다른 형태" 에 이름만 적었습니다.
- 관계 이름과 속성 이름은 화면 이름이 아니라 실제 이름을 넘깁니다 ([먼저 알아 둘 다섯 가지](/jpo/api/#먼저-알아-둘-다섯-가지)).

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| 관계 id 로 관계 변수 만들기 | `new Relationship(relId)` | [new Relationship](#new-relationship) |
| 관계 종류, from, to 객체 알아내기 | `relObj.open(context)` 뒤 `getTypeName()`, `getFrom()`, `getTo()` | [open](#open), [관계 종류와 양 끝](#관계-종류와-양-끝) |
| 관계가 있는지 확인 | `relObj.exists(context)` | [exists](#exists) |
| physical id 읽기 | `relObj.getPhysicalId(context)` | [getPhysicalId](#getphysicalid) |
| select 로 관계 값 읽기 | `relObj.select(context, selects, true)` | [select](#select) |
| 여러 관계의 값을 한 번에 읽기 | `Relationship.getSelectRelationshipData(context, relIdList, selects)` | [getSelectRelationshipData](#getselectrelationshipdata) |
| 속성 하나 읽기 | `relObj.getAttributeValues(context, name).getValue()` | [getAttributeValues](#getattributevalues) |
| 속성 모두 읽기 | `relObj.getAttributeValues(context)` | [getAttributeValues](#getattributevalues) |
| 속성 바꾸기 | `relObj.setAttributeValue(context, name, value)`, `relObj.setAttributes(context, attrs)` | [setAttributeValue](#setattributevalue), [setAttributes](#setattributes) |
| 관계 지우기 | `relObj.remove(context)` | [remove](#remove) |
| 조건으로 관계 찾기 (예전 방식) | `Relationship.query(...)` | [query](#query) |

## 관계 변수 만들기, 열기

관계 변수를 만들고, 서버에서 칸을 채우고, 있는지 확인하는 메서드입니다. `DomainRelationship` 변수를 얻는 방법은 [객체 얻기](/jpo/api/read#객체-얻기) 에 있습니다.

### new Relationship

서버에 가지 않고 관계 변수를 만듭니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `new Relationship()` | 없음 | 칸이 모두 빈 관계 |
| `new Relationship(relId)` | `relId`: 관계 id | 이름 칸에 `relId` 를 담은 관계. 관계 종류, from, to 칸은 비어 있음 |
| `new Relationship(relObj)` | `relObj`: 복사할 `Relationship` | 관계 id, 관계 종류를 복사하고 from, to 는 새 `BusinessObject` 로 복사한 관계. 서버 연결은 복사하지 않음 |

- 관계가 있는지 확인하지 않습니다. 없는 id 여도 이 단계에서는 예외가 나지 않습니다.
- 복사 형태는 `relObj.getRelationshipType()` 을 부릅니다. 열지 않은 `new Relationship(relId)` 를 넘기면 `NullPointerException` 이 납니다.

### open

서버에서 관계 종류, from 객체, to 객체를 읽어 칸에 담습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.open(context)` | 없음 | `void` |

- 관계 종류 칸이 이미 채워져 있으면 서버에 가지 않고 돌아갑니다. 한 번 연 관계를 다시 열어도 새로 읽지 않습니다.
- 관계 종류 칸이 비어 있으면 서버 호출 두 번 (`getRelationshipRoot`, `getRelationshipInfo`) 으로 from 객체와 나머지를 읽습니다. from, to 는 서버가 돌려준 id, 타입, 이름, 리비전, vault 를 칸에 담은 `BusinessObject` 입니다.
- from, to 의 id 만 필요하면 [select](#select) 로 `from.id`, `to.id` 를 읽는 것이 서버 호출 한 번입니다.

```java
Relationship relObj = new Relationship(relId);
relObj.open(context);
try {
    String relType = relObj.getTypeName();
    String fromId = relObj.getFrom().getObjectId(context);
    String toId = relObj.getTo().getObjectId(context);
} finally {
    relObj.close(context);
}
```

### close

서버 연결을 버립니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.close(context)` | 없음 | `void` |

- 서버에 가지 않습니다. 관계 id, 관계 종류, from, to 칸은 그대로 둡니다.

### isOpen

<Badge type="info" text="ErrorObject" /> 상위 클래스의 메서드입니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.isOpen()` | 없음 | `boolean`. 서버 연결이 있으면 `true` |

- `open` 뿐 아니라 서버에 가는 다른 메서드도 연결을 만듭니다. `true` 여도 칸이 채워졌다는 뜻은 아닙니다.

### exists

관계가 서버에 있는지 봅니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.exists(context)` | 없음 | `boolean`. 있으면 `true` |
| `Relationship.exists(context, relId)` | `relId`: 관계 id 나 physical id | `boolean`. `new Relationship(relId).exists(context)` 와 같음 |

- 관계 id 에 `.` 이 있으면 `id == 관계 id`, 없으면 `physicalid == 관계 id` 를 조건으로 관계를 찾습니다. 그래서 physical id 로도 확인할 수 있습니다.

### getPhysicalId

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.getPhysicalId(context)` | 없음 | `String`. select `physicalid` 의 값 |

- `BusinessObject.getPhysicalId` 와 달리 변수에 담아 두지 않고 부를 때마다 서버에서 읽습니다.

::: info 근거
eMatrixServletRMI.jar `Relationship` 바이트코드. `Relationship(String)` 은 `LatticeObject(String)` (이름 칸) 뒤 `_relationshipType`, `_typeName` 에 `null`. `Relationship(Relationship)` 은 넘긴 관계의 `getName()`, `getRelationshipType()` (`_typeName` 은 그 `getName().intern()`), `_to`, `_from`, `_origin` 을 `new BusinessObject(BusinessObject)` 로 복사. `RelationshipType(String)` 생성자는 이름에 `intern()` 을 바로 부름 (`null` 확인 없음). `open(Context)` 은 `_typeName` 이 `null` 이 아니면 바로 돌아가고, 아니면 `bosRelationship.getRelationshipRoot(session, getName(), visuals)` 와 `getRelationshipInfo(...)` 결과로 `_relationshipType` 에 `null`, `_typeName` 에 `relTypeName`, `_from` (`_origin`) 에 `new BusinessObject(root)`, `_to` 에 `new BusinessObject(target)`. `BusinessObject(bosBusinessObjectSt)` 는 name, type, revision, vault, objectid 를 칸에 넣음. `close` 는 `setObject(null)` 만. 서버 연결은 private `getRelationship(context)` 가 없으면 만듦. `exists(Context)` 는 `getName().indexOf('.') == -1` 이면 `"physicalid == $1"`, 아니면 `"id == $1"` 을 `RelationshipQueryParams.setWhereExpression` 에 넣고 `setWhereParams(이름)`, `exec(context)` 의 `hasNext()`. static `exists(context, id)` 는 `new Relationship(id).exists(context)`. `getPhysicalId` 는 `select(context, "physicalid")`. `ErrorObject.getObjectId(Context)` 는 이름 칸을 돌려줌. OOTB 예: emxCPDCountryBase_mxJPO.java:247-250 (`new Relationship`, `open`, `getFrom`, `close`), emxCPNMaterialBase_mxJPO.java:568-570 (`new DomainRelationship`, `open`, `getFrom().getObjectId(context)`), emxCommonInitiateRouteBase_mxJPO.java:980-982 (`DomainRelationship.connect` 뒤 `getPhysicalId`)
:::

## 관계 종류와 양 끝

관계 종류와 from, to 객체를 칸에서 꺼내는 메서드입니다. 모두 서버에 가지 않으므로 `new Relationship(relId)` 로 만든 변수는 먼저 [open](#open) 합니다.

### getTypeName, getRelationshipType

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.getTypeName()` | 없음 | `String`. 관계 종류 이름. 열지 않았으면 `null` |
| `relObj.getRelationshipType()` | 없음 | `matrix.db.RelationshipType`. 이름은 `getName()`. 열지 않았으면 `NullPointerException` |

- 관계 종류 이름만 필요하면 `getTypeName()` 을 씁니다.

### getFrom, getTo

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.getFrom()` | 없음 | `BusinessObject`. from 쪽 객체. 열지 않았으면 `null` |
| `relObj.getTo()` | 없음 | `BusinessObject`. to 쪽 객체. 열지 않았으면 `null` |

- id 는 `getObjectId(context)` 로 꺼냅니다. id 칸이 비어 있으면 타입, 이름, 리비전, vault 로 서버에 묻습니다 ([getObjectId](/jpo/api/business-object#getobjectid)). `DomainObject` 로 쓰려면 `new DomainObject(relObj.getFrom())` 처럼 감쌉니다.
- 방향 표기는 [관계의 방향](/jpo/api/#_3-관계에는-방향이-있습니다) 과 같습니다.

::: info 근거
eMatrixServletRMI.jar `Relationship` 바이트코드. `getTypeName()`, `getFrom()`, `getTo()` 는 `_typeName`, `_from`, `_to` 를 돌려주기만 함. `getRelationshipType()` 은 `_relationshipType` 이 `null` 이면 private `createRelationshipType()` (`new RelationshipType(_typeName)`) 으로 채워 돌려줌. OOTB 예: emxWorkspaceFolderBase_mxJPO.java:1541-1543 (`open` 뒤 `getRelationshipType().getName()`), emxOrganizationBase_mxJPO.java:2346-2349 (`new DomainObject(rel.getFrom())`)
:::

## 값 읽기

select 로 관계의 값을 읽거나 속성 값을 읽는 메서드입니다. 모두 먼저 `open` 하지 않아도 됩니다.

### select

select 로 이 관계의 값을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.select(context, selects, substitute)` | `selects`: select 목록 (`StringList`). `substitute`: 서버에 그대로 넘기는 `boolean`. 아래 형태는 `true` | `matrix.db.RelationshipWithSelect`. 값은 `getSelectData(select)`, 값이 여러 개인 select 는 `getSelectDataList(select)` |
| `relObj.select(context, select)` | `select`: select 하나 | `String`. 값. 결과에 그 select 가 없으면 `""` |
| `relObj.select(context, select1, select2)` | `select1`, `select2`: select 를 원하는 만큼 (가변 인자) | `matrix.util.StringList`. 서버가 돌려준 값을 그 순서대로 담음 |

- `BusinessObject` 와 달리 `select(context, selects)` 형태가 없습니다. 목록을 넘길 때는 `true` 를 함께 넘깁니다.
- select 문자열은 MQL `print connection` 에 쓰는 것과 같습니다. 끝 객체는 `from.id`, `to.id` (`DomainConstants.SELECT_FROM_ID`, `SELECT_TO_ID`), 속성은 `attribute[속성이름]` 입니다.
- 가변 인자 형태는 값만 돌려주므로 이름으로 꺼내는 첫 형태를 씁니다.
- `substitute` 로 결과가 어떻게 달라지는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 다른 형태: `relObj.select(context, select, substitute)`, `relObj.select(context, substitute, select1, select2)`.

```java
Relationship relObj = new Relationship(relId);
RelationshipWithSelect row = relObj.select(context, StringList.create(DomainConstants.SELECT_FROM_ID, DomainConstants.SELECT_TO_ID), true);
String fromId = row.getSelectData(DomainConstants.SELECT_FROM_ID);
```

### getSelectRelationshipData

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `StringList` 를 받는 형태를 씁니다. 결과를 `MapList` 로 받으려면 `DomainRelationship.getInfo(context, relIds, selects)` 를 씁니다 ([관계 값 읽기](/jpo/api/read#관계-값-읽기)).

여러 관계의 select 값을 한꺼번에 읽습니다. id 를 1000 개씩 묶어 서버에 보냅니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `Relationship.getSelectRelationshipData(context, relIdList, selects)` | `relIdList`: 관계 id 목록 (`StringList`). `selects`: select 목록 (`StringList`) | `matrix.db.RelationshipWithSelectList`. 관계마다 `RelationshipWithSelect` 하나. 값은 [select](#select) 와 같이 꺼냄 |
| `Relationship.getSelectRelationshipData(context, relIdList, selects, substitute)` | `substitute`: 서버에 그대로 넘기는 값. 위 형태는 `true` | 위와 같음 |
| `Relationship.getSelectRelationshipData(context, relIds, selects)` <Badge type="warning" text="폐기" /> | `relIds`: 관계 id 배열 (`String[]`) | 위와 같음 |
| `Relationship.getSelectRelationshipData(context, relIds, selects, substitute)` <Badge type="warning" text="폐기" /> | `relIds`: 관계 id 배열 (`String[]`) | 위와 같음 |

- 모든 형태가 `RelationshipQueryParams` 에 id, select, `substitute` 를 넣어 실행하고 결과를 목록으로 모읍니다.
- OOTB 가 가장 많이 쓰는 것은 `String[]` 를 받는 폐기 형태 `getSelectRelationshipData(context, relIds, selects)` 입니다.
- 다른 형태: `DateFormat` 을 받는 폐기 형태 둘 (`(context, relIds, selects, dateFormat)`, `(context, relIdList, selects, dateFormat, substitute)`). `DateFormat` 은 쓰지 않고 버립니다.

```java
for (RelationshipWithSelect row : Relationship.getSelectRelationshipData(context, relIdList, StringList.create(DomainConstants.SELECT_TO_ID))) {
    String toId = row.getSelectData(DomainConstants.SELECT_TO_ID);
}
```

### getAttributeValues

속성 값을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.getAttributeValues(context, name)` | `name`: 속성 이름 | `matrix.db.Attribute`. 값은 `getValue()`. 결과가 비면 `"Attribute is hidden or does not exist: <이름>"` `MatrixException` |
| `relObj.getAttributeValues(context, names)` | `names`: 속성 이름 목록 (`StringList`) | `matrix.db.AttributeList`. 속성마다 `Attribute` (`getName()`, `getValue()`) |
| `relObj.getAttributeValues(context)` | 없음 | `AttributeList`. 이 관계의 속성 전부 (빈 이름 목록을 넘김) |

- 서버에 `boolean` 하나를 함께 넘깁니다. 이름 하나 형태는 `true`, 나머지는 `false` 입니다. 이 값으로 결과가 어떻게 달라지는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />. `BusinessObject` 와 달리 `MX_DEPRECATE_HIDDEN` 설정은 보지 않습니다.
- 다른 형태: `relObj.getAttributeValues(context, name, hidden)`, `relObj.getAttributeValues(context, names, hidden)`, `relObj.getAttributeValues(context, hidden)`. 위 형태에 서버로 넘길 `boolean` 을 더한 것입니다.
- 관계 id 로 속성 하나를 `String` 으로 받으려면 `DomainRelationship.getAttributeValue(context, relId, name)` 가 간단합니다 ([관계 값 읽기](/jpo/api/read#관계-값-읽기)).

### getAttributes

속성 목록을 받습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.getAttributes(context)` | 없음 | `matrix.db.AttributeList`. 이 관계의 속성 전부 |
| `relObj.getAttributes(context, flag)` | `flag`: 서버에 넘기는 `boolean`. 위 형태는 `false` | `AttributeList` |

- [getAttributeValues](#getattributevalues) 와 다른 서버 호출 (`open`) 을 씁니다. 받는 정보의 차이와 `flag` 의 뜻은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- `BusinessObject.getAttributes(context)` 와 달리 `AttributeList` 를 바로 돌려줍니다.

::: info 근거
eMatrixServletRMI.jar `Relationship` 바이트코드. `select(Context, StringList, boolean)` 은 `bosRelationship.select(session, getObjectId(context), selects.toStringArray(), substitute)` 결과로 `RelationshipWithSelect`. `select(Context, String)` 과 `select(Context, String...)` 은 `true` 를 넘김. `select(Context, String, boolean)` 은 `StringList.create(select)` 로 부른 뒤 `getSelectData(select)`. 가변 인자 형태는 `getSelectData()` (`Map`) 의 `values()` 를 `StringList` 로. `RelationshipWithSelect.getSelectData(String)` 은 `getSelectHolder().getSelectData(String)` (`matrix.util.ObjectWithSelectDataHolder`, 없는 키는 `""`). `getSelectRelationshipData` 여섯 형태는 `(Context, StringList, StringList, DateFormat, boolean)` 으로 모임: `RelationshipQueryParams.getParams().setIds(ids).setSubstitute(b).setSelectStatements(selects).exec(context)` 의 `RelationshipQueryIterator` 를 `RelationshipWithSelectList` 로 모으고 닫음. 반복자는 `nextIdPage()` 로 id 를 `QueryParamsBase` 의 기본 `_pageSize` (1000) 개씩 꺼내 `bosInterface.getSelectRelationshipData` 를 부름. `DateFormat` 인자는 읽지 않음. `String[]` 형태 가운데 `(Context, String[], StringList)` 는 `DateFormatUtil.NO_DATE_FORMAT` 과 `true`, `boolean` 을 받는 형태는 `NO_DATE_FORMAT` 과 그 값, `DateFormat` 을 받는 형태는 그 `DateFormat` 과 `true` 를 넘기고, 폐기 표시가 없는 `(Context, StringList, StringList)` 와 `(…, boolean)` 은 `String[]` 로 바꿔 폐기 형태를 부름. `getAttributeValues(Context, StringList, boolean)` 은 `bosRelationship.getAttributeValues(session, getName(), names, b)`. `(Context, String)` 은 `true`, `(Context, StringList)` 와 `(Context)` 는 `false`, `(Context)` 와 `(Context, boolean)` 은 빈 `StringList`. 이름 하나 형태는 결과 크기가 0 이면 `MatrixException`. `getAttributes(Context)` 는 `getAttributes(context, false)` → `bosRelationship.open(session, getName(), b)` 의 `attributes` 로 `AttributeList`. OOTB 예: emxProgramMigrationRelationshipConversion_mxJPO.java:54-55 (`select(context, SELECT_NAME)`), emxEffectivityFrameworkBase_mxJPO.java:394 (`getSelectRelationshipData(context, new String[] {relId}, selects).getElement(0)`), emxPartMarkupBase_mxJPO.java:5795-5797 (`open` 없이 `getAttributeValues(context, StringList)`), emxInboxTaskBase_mxJPO.java:4240-4242 (`getAttributes(context)`)
:::

## 값 바꾸기

관계 속성을 바꾸는 메서드입니다. 데이터를 바꿉니다. 관계 id 만 있을 때는 `DomainRelationship.setAttributeValue(context, relId, name, value)` 가 간단합니다 ([관계 수정](/jpo/api/write#관계-수정)).

### setAttributeValue

<Badge type="info" text="LatticeObject" /> 상위 클래스의 메서드입니다.

속성 하나를 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.setAttributeValue(context, name, value)` | `name`: 속성 이름. `value`: 새 값 | `void` |

- 속성 하나를 담은 `AttributeList` 로 [setAttributes](#setattributes) 를 부릅니다. 바로 저장됩니다.
- `name` 이나 `value` 가 `null` 이면 `IllegalArgumentException` (`"Neither key nor value can be null"`) 을 던집니다. `MatrixException` 이 아니라서 `catch (MatrixException e)` 로는 잡히지 않습니다.
- `DomainRelationship` 변수에서는 `DomainRelationship` 이 다시 정의한 같은 이름의 메서드가 불립니다. `new Attribute(new AttributeType(name), value)` 로 넘기므로 `value` 가 `null` 이어도 이 예외 없이 값이 빈 속성으로 넘기고, 예외는 `FrameworkException` 으로 감싸 던집니다 ([관계 수정](/jpo/api/write#관계-수정)).

### setAttributes

속성 여러 개를 서버 호출 한 번으로 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.setAttributes(context, attrs)` | `attrs`: 바꿀 속성 목록 (`AttributeList`). 항목은 `new Attribute(new AttributeType(이름), 값)` | `void` |

```java
AttributeList attrs = new AttributeList();
attrs.add(new Attribute(new AttributeType(attrQty), "2"));
attrs.add(new Attribute(new AttributeType(attrFindNumber), "10"));
new Relationship(relId).setAttributes(context, attrs);
```

- 바로 저장되며 [update](#update) 는 필요 없습니다. 먼저 `open` 하지 않아도 됩니다.

### update

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.update(context)` | 없음 | `void`. 아무것도 하지 않음 |

- 메서드 몸체가 `return` 하나입니다. `setAttributes` 뒤에 불러도 되지만 부르지 않아도 결과가 같습니다.

::: info 근거
eMatrixServletRMI.jar `LatticeObject.setAttributeValue(Context, String, String)` 은 `AttributeList.create(name, value)` 로 `setAttributes`. `AttributeList.create(Object...)` 는 키나 값이 `null` 이면 `IllegalArgumentException`. `Relationship.setAttributes(Context, AttributeList)` 는 항목마다 `bosAttrLiteSt` 를 만들어 `bosRelationship.setAttributeValues(session, getName(), ...)` 한 번. `Relationship.update(Context)` 는 `return` 하나. xerinfra.jar `DomainRelationship.setAttributeValue(Context, String, String)` 은 `new Attribute(new AttributeType(name), value)` 하나를 담은 `AttributeList` 로 `setAttributes` 를 부르고 예외를 `FrameworkException` 으로 감쌈. `Attribute(AttributeType, String)` 은 `StringList.createNotNull(value)` 라서 `null` 은 빈 목록. OOTB 예: emxRouteBase_mxJPO.java:1152-1156 (`open`, `setAttributes`, `update`, `close`), emxNotificationUtilBase_mxJPO.java:1924 (`setAttributes`)
:::

## 삭제

### remove

관계를 지웁니다. 데이터를 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `relObj.remove(context)` | 없음 | `void`. `remove(context, false)` 와 같음 |
| `relObj.remove(context, flag)` | `flag`: 서버에 그대로 넘기는 `boolean` | `void` |

- `flag` 의 뜻은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 관계 id 로 끊을 때는 보통 `DomainRelationship.disconnect(context, relId)` 를 씁니다 ([연결 끊기](/jpo/api/delete#연결-끊기)).

::: info 근거
eMatrixServletRMI.jar `Relationship.remove(Context)` → `remove(context, false)` → `bosRelationship.Remove(session, getName(), flag)`. OOTB 예: emxLibraryCentralClassificationUsageBase_mxJPO.java:106-107 (`new Relationship(relId)` 뒤 `remove`)
:::

## 조건으로 찾기

### query

<Badge type="warning" text="폐기" /> 대체 메서드는 class 파일에 적혀 있지 않습니다. OOTB 의 다른 JPO 는 같은 일을 MQL `query connection type $1 where $2 select $3 dump` 로 합니다 ([MQL](/jpo/api/util/mql)).

관계 종류와 조건으로 관계를 찾아 select 값을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `Relationship.query(context, relPattern, vaultPattern, where, limit, selects, orderBy)` <Badge type="warning" text="폐기" /> | `relPattern`: 관계 이름이나 패턴. `vaultPattern`: vault 패턴. `where`: 조건식. `limit`: 최대 개수 (`short`). `selects`: select 목록 (`StringList`). `orderBy`: 정렬할 select 목록 (`StringList`) | `RelationshipWithSelectList`. 찾은 관계마다 `RelationshipWithSelect` |

- 인자를 서버 호출 (`queryRelationshipData`) 하나에 그대로 넘깁니다.

::: info 근거
eMatrixServletRMI.jar `Relationship.query(Context, String, String, String, short, StringList, StringList)` 는 `bosInterface.queryRelationshipData(session, relPattern, vaultPattern, where, selects, limit, orderBy)` 의 `objects` 로 `RelationshipWithSelectList`. 폐기 표시 있음. OOTB 예: emxOrganizationBase_mxJPO.java:2938 (`Relationship.query`), emxENCActionLinkAccessBase_mxJPO.java:1345 (`"query connection type $1 where $2 select $3 dump"`)
:::

## 다루지 않은 메서드

OOTB JPO 에서 거의 쓰지 않거나 다른 페이지의 메서드로 대신하는 것은 이름만 남깁니다.

::: details 이름 목록
- 이력: `getHistory`, `getFilteredHistory` ([이력](/jpo/api/util/history))
- 관계 종류: `setRelationshipType`, `getDescription` (관계 인스턴스가 아니라 관계 종류의 설명)
- 권한, 잠금: `checkAccess`, `setOwnership`, `getOwnership`, `lockForUpdate`, `reserve`, `unreserve`, `freeze`, `isFrozen`, `thaw`
- 펼치기 결과 정보: `getOrigin`, `isFiltered`, `getTip`, `getLevel`, `isExpand`, `getLineStyle`, `getForeground`
- 그 밖에: `removeGetAllObjects`, `unsetAttributes`, `getAttributesWithUnits`, `addBusinessInterface`, `removeBusinessInterface`, `getBusinessInterfaces`, `setEndPoint`, `setUpdateStamp`, `checkCEStamp`, `updateCEStamp`, `getDeletedRelationships`
:::

## 샘플 JPO

[XX_RelationshipApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_RelationshipApi_mxJPO.java) 에 이 페이지의 메서드를 메서드별로 담았습니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 돌려주는 값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getEnds` | `relId` | `Map` (`type`, `fromId`, `toId`, `physicalId`) | [open](#open) 뒤 [관계 종류와 양 끝](#관계-종류와-양-끝), [getPhysicalId](#getphysicalid), `finally` 에서 [close](#close) |
| `getValues` | `relId` | `Map` (`fromId`, `toId`, `quantity`) | `open` 없이 [select](#select) |
| `getValuesOfMany` | `relIds` (쉼표로 이은 관계 id) | `MapList` (관계마다 `relId`, `fromId`, `toId`) | 폐기되지 않은 [getSelectRelationshipData](#getselectrelationshipdata) 형태 |
| `getAttributes` | `relId` | `Map` (속성 이름 → 값) | [getAttributeValues](#getattributevalues) 로 속성 전부 |
| `updateQuantity` | `relId`, `quantity` | `String` (저장 뒤 다시 읽은 값) | [setAttributeValue](#setattributevalue) 뒤 `update` 없이 다시 읽기 |
| `removeConnection` | `relId` | `Boolean` (지웠으면 `true`, 없으면 `false`) | [exists](#exists), [remove](#remove) |

- 부르는 법은 [불러 보기](/jpo/api/#불러-보기) 와 같습니다. 프로그램 이름은 `XX_RelationshipApi` 입니다.

::: details XX_RelationshipApi_mxJPO.java

<<< @/../JPOSample/XX_RelationshipApi_mxJPO.java

:::

::: warning
샘플의 속성 (`attribute_MyQuantity`) 은 예시 이름입니다. 실제 스키마의 심볼릭 이름으로 바꿔야 합니다. `updateQuantity`, `removeConnection` 은 데이터를 바꿉니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::
