# Relationship 메서드 사양 <Badge type="info" text="원본 분석" />

`matrix.db.Relationship` 은 연결 하나를 나타내는 클래스입니다. 이 페이지는 그 메서드 가운데 JPO 에서 자주 쓰는 것을 **하는 일, 파라미터, 반환값** 으로 정리한 사양서입니다. `DomainRelationship` 이 이 클래스를 상속하므로 `open`, `getFrom`, `getAttributes` 같은 메서드는 `DomainRelationship` 변수에서도 그대로 호출합니다. 연결 id 만 있을 때 값을 읽고 바꾸는 기본 방법은 `DomainRelationship` 의 static 메서드입니다 ([관계 값 읽기](/jpo/api/read#관계-값-읽기), [관계 수정](/jpo/api/write#관계-수정)).

샘플: [XX_RelationshipApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_RelationshipApi_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 먼저 알아 둘 것

### 클래스 정보

| 항목 | 내용 |
| --- | --- |
| 패키지 | `matrix.db` (eMatrixServletRMI.jar) |
| 상속 | `LatticeObject` → `ErrorObject`. `getName()`, `isOpen()` 은 `ErrorObject`, `setAttributeValue` 는 `LatticeObject` 에 있음 |
| 하위 클래스 | `DomainRelationship` (xerinfra.jar), [select](#select) 결과인 `RelationshipWithSelect` |
| 연결 id | 이름 필드에 저장합니다. `new Relationship(relId)` 의 `relId` 가 그대로 들어가므로, `getName()` 은 관계 이름이 아니라 연결 id 를 반환합니다 |
| 예외 | `matrix.util.MatrixException`. 서버 호출에서 난 예외도 `MatrixException` 으로 감싸서 던짐 |

### 변수에 담긴 값과 서버에서 읽는 값

`Relationship` 변수는 연결 id, 관계 종류, from 객체, to 객체를 필드에 저장합니다. `new Relationship(relId)` 는 연결 id 만 채우고, [open](#open) 이 나머지를 서버에서 읽어 채웁니다.

| 메서드 | 서버 호출 | 반환값 |
| --- | --- | --- |
| `getName()` | 없음 | 연결 id |
| `getTypeName()`, `getFrom()`, `getTo()` | 없음 | 필드에 저장된 값. 열지 않았으면 `null` |
| `getRelationshipType()` | 없음 | 관계 종류 필드로 만든 `RelationshipType`. 열지 않았으면 `NullPointerException` |
| `open(context)` | 관계 종류 필드가 비었을 때만 | 없음. 관계 종류, from, to 필드를 채움 |
| `select`, `getAttributeValues`, `getAttributes`, `getPhysicalId`, `exists` | 호출할 때마다 | 서버가 반환한 값. 먼저 `open` 하지 않아도 됨 |

- `BusinessObject.connect` 가 반환한 변수는 관계 종류, from, to 필드가 이미 채워져 있습니다 ([connect](/jpo/api/business-object#connect)).
- [update](#update) 는 아무것도 하지 않습니다. 속성은 `setAttributes`, `setAttributeValue` 가 바로 저장합니다.
- [close](#close) 는 열린 상태만 지웁니다. 채운 필드는 닫은 뒤에도 남습니다.

### 표시

| 표시 | 뜻 |
| --- | --- |
| <Badge type="warning" text="폐기" /> | `@Deprecated` 가 붙은 형태. R2025x 에서는 그대로 동작하지만 새 코드에는 함께 적은 대체 방법을 씁니다 |
| <Badge type="info" text="ErrorObject" /> | 상위 클래스 `ErrorObject` 에 선언된 메서드 |
| <Badge type="info" text="LatticeObject" /> | 상위 클래스 `LatticeObject` 에 선언된 메서드 |
| <Badge type="danger" text="검증 필요" /> | 확인하지 못해 추정으로 적은 동작 |

### 표 읽는 법

- **형태** 열의 `relObj` 은 `Relationship` 인스턴스입니다. `DomainRelationship` 변수도 같습니다. `Relationship.` 으로 시작하면 static 메서드입니다.
- 이름 하나에 형태가 여럿이면 한 표에 모았습니다. 자주 쓰지 않는 형태는 표 아래 "다른 형태" 에 이름만 적었습니다.
- 관계 이름과 속성 이름은 화면 이름이 아니라 실제 이름을 전달합니다 ([먼저 알아 둘 다섯 가지](/jpo/api/#먼저-알아-둘-다섯-가지)).

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| 연결 id 로 `Relationship` 변수 만들기 | `new Relationship(relId)` | [new Relationship](#new-relationship) |
| 관계 종류, from, to 객체 알아내기 | `relObj.open(context)` 뒤 `getTypeName()`, `getFrom()`, `getTo()` | [open](#open), [관계 종류와 양 끝](#관계-종류와-양-끝) |
| 연결이 있는지 확인 | `relObj.exists(context)` | [exists](#exists) |
| physical id 읽기 | `relObj.getPhysicalId(context)` | [getPhysicalId](#getphysicalid) |
| select 로 연결의 값 읽기 | `relObj.select(context, selects, true)` | [select](#select) |
| 여러 연결의 값을 한 번에 읽기 | `Relationship.getSelectRelationshipData(context, relIdList, selects)` | [getSelectRelationshipData](#getselectrelationshipdata) |
| 속성 하나 읽기 | `relObj.getAttributeValues(context, name).getValue()` | [getAttributeValues](#getattributevalues) |
| 속성 모두 읽기 | `relObj.getAttributeValues(context)` | [getAttributeValues](#getattributevalues) |
| 속성 바꾸기 | `relObj.setAttributeValue(context, name, value)`, `relObj.setAttributes(context, attrs)` | [setAttributeValue](#setattributevalue), [setAttributes](#setattributes) |
| 연결 해제하기 | `relObj.remove(context)` | [remove](#remove) |
| 조건으로 연결 찾기 (예전 방식) | `Relationship.query(...)` | [query](#query) |

## Relationship 변수 만들기, 열기

`Relationship` 변수를 만들고, 서버에서 읽은 값으로 필드를 채우고, 연결이 있는지 확인하는 메서드입니다. `DomainRelationship` 변수를 얻는 방법은 [객체 얻기](/jpo/api/read#객체-얻기) 에 있습니다.

### new Relationship

서버를 호출하지 않고 `Relationship` 변수를 만듭니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `new Relationship()` | 없음 | 필드가 모두 빈 `Relationship` |
| `new Relationship(relId)` | `relId`: 연결 id | 이름 필드에 `relId` 를 넣은 `Relationship`. 관계 종류, from, to 필드는 비어 있음 |
| `new Relationship(relObj)` | `relObj`: 복사할 `Relationship` | 연결 id, 관계 종류를 복사하고 from, to 는 새 `BusinessObject` 로 복사한 `Relationship`. 열린 상태는 복사하지 않음 |

- 연결이 있는지 확인하지 않습니다. 없는 id 여도 이 단계에서는 예외가 나지 않습니다.
- 복사 형태는 `relObj.getRelationshipType()` 을 호출합니다. 열지 않은 `new Relationship(relId)` 를 전달하면 `NullPointerException` 이 납니다.

### open

서버에서 관계 종류, from 객체, to 객체를 읽어 필드를 채웁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.open(context)` | 없음 | `void` |

- 관계 종류 필드가 이미 채워져 있으면 서버를 호출하지 않고 바로 끝납니다. 한 번 연 변수를 다시 열어도 새로 읽지 않습니다.
- 관계 종류 필드가 비어 있으면 서버 호출 두 번 (`getRelationshipRoot`, `getRelationshipInfo`) 으로 from 객체와 나머지를 읽습니다. from, to 는 서버가 반환한 id, 타입, 이름, 리비전, vault 를 필드에 채운 `BusinessObject` 입니다.
- 끝이 객체가 아니라 다른 연결이면 `open` 한 뒤에도 `getFrom()`, `getTo()` 가 `null` 일 수 있습니다.
- from, to 의 id 만 필요하면 [select](#select) 로 `from.id`, `to.id` 를 읽습니다. 이때는 서버 호출이 한 번입니다.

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

이 변수를 닫습니다. 객체 사이의 연결을 해제하는 것이 아닙니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.close(context)` | 없음 | `void` |

- 서버를 호출하지 않고 열린 상태만 지웁니다. 연결 id, 관계 종류, from, to 필드는 그대로 둡니다.

### isOpen

<Badge type="info" text="ErrorObject" /> 상위 클래스의 메서드입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.isOpen()` | 없음 | `boolean`. 열려 있으면 `true` |

- `open` 뿐 아니라 서버를 호출하는 다른 메서드를 써도 열린 상태가 됩니다. `true` 여도 필드가 채워졌다는 뜻은 아닙니다.

### exists

연결이 서버에 있는지 확인합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.exists(context)` | 없음 | `boolean`. 있으면 `true` |
| `Relationship.exists(context, relId)` | `relId`: 연결 id 나 physical id | `boolean`. `new Relationship(relId).exists(context)` 와 같음 |

- 전달한 id 에 `.` 이 있으면 `id == 전달한 id`, 없으면 `physicalid == 전달한 id` 를 조건으로 연결을 찾습니다. 그래서 physical id 로도 확인할 수 있습니다.

### getPhysicalId

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.getPhysicalId(context)` | 없음 | `String`. select `physicalid` 의 값 |

- `BusinessObject.getPhysicalId` 와 달리 변수에 저장해 두지 않고 호출할 때마다 서버에서 읽습니다.

## 관계 종류와 양 끝

관계 종류와 from, to 객체를 필드에서 꺼내는 메서드입니다. 모두 서버를 호출하지 않으므로 `new Relationship(relId)` 로 만든 변수는 먼저 [open](#open) 합니다.

### getTypeName, getRelationshipType

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.getTypeName()` | 없음 | `String`. 관계 종류 이름. 열지 않았으면 `null` |
| `relObj.getRelationshipType()` | 없음 | `matrix.db.RelationshipType`. 이름은 `getName()`. 열지 않았으면 `NullPointerException` |

- 관계 종류 이름만 필요하면 `getTypeName()` 을 씁니다.

### getFrom, getTo

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.getFrom()` | 없음 | `BusinessObject`. from 쪽 객체. 열지 않았으면 `null` |
| `relObj.getTo()` | 없음 | `BusinessObject`. to 쪽 객체. 열지 않았으면 `null` |

- id 는 `getObjectId(context)` 로 꺼냅니다. id 필드가 비어 있으면 타입, 이름, 리비전, vault 로 서버에서 조회합니다 ([getObjectId](/jpo/api/business-object#getobjectid)). `DomainObject` 로 쓰려면 `new DomainObject(relObj.getFrom())` 처럼 감쌉니다.
- 방향 표기는 [관계의 방향](/jpo/api/#_3-관계에는-방향이-있습니다) 과 같습니다.

## 값 읽기

select 로 연결의 값을 읽거나 속성 값을 읽는 메서드입니다. 모두 먼저 `open` 하지 않아도 됩니다.

### select

select 로 이 연결의 값을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.select(context, selects, substitute)` | `selects`: select 목록 (`StringList`). `substitute`: 결과의 키에서 대괄호 안을 실제로 찾은 이름으로 바꿀지. 아래 형태는 `true` | `matrix.db.RelationshipWithSelect`. 값은 `getSelectData(select)`, 값이 여러 개인 select 는 `getSelectDataList(select)` |
| `relObj.select(context, select)` | `select`: select 하나 | `String`. 값. 결과에 그 select 가 없으면 `""` |
| `relObj.select(context, select1, select2)` | `select1`, `select2`: select 를 원하는 만큼 (가변 인자) | `matrix.util.StringList`. 서버가 반환한 값을 그 순서대로 담음 |

- `BusinessObject` 와 달리 `select(context, selects)` 형태가 없습니다. 목록을 전달할 때는 `true` 를 함께 전달합니다.
- select 문자열은 MQL `print connection` 에 쓰는 것과 같습니다. 끝 객체는 `from.id`, `to.id` (`DomainConstants.SELECT_FROM_ID`, `SELECT_TO_ID`), 속성은 `attribute[속성이름]` 입니다.
- 가변 인자 형태는 값만 반환하므로 이름으로 꺼내는 첫 형태를 씁니다.
- 대괄호 안에 조건이나 `*` 를 적은 select 는 `substitute` 에 `false` 를 전달해야 넣은 select 그대로 꺼낼 수 있습니다 ([getInfo](/jpo/api/domain-object#getinfo) 의 `substitute` 와 같음).
- 다른 형태: `relObj.select(context, select, substitute)`, `relObj.select(context, substitute, select1, select2)`.

```java
Relationship relObj = new Relationship(relId);
RelationshipWithSelect row = relObj.select(context, StringList.create(DomainConstants.SELECT_FROM_ID, DomainConstants.SELECT_TO_ID), true);
String fromId = row.getSelectData(DomainConstants.SELECT_FROM_ID);
```

### getSelectRelationshipData

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `StringList` 를 받는 형태를 씁니다. 결과를 `MapList` 로 받으려면 `DomainRelationship.getInfo(context, relIds, selects)` 를 씁니다 ([관계 값 읽기](/jpo/api/read#관계-값-읽기)).

여러 연결의 select 값을 한꺼번에 읽습니다. id 를 1000 개씩 묶어 서버에 보냅니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `Relationship.getSelectRelationshipData(context, relIdList, selects)` | `relIdList`: 연결 id 목록 (`StringList`). `selects`: select 목록 (`StringList`) | `matrix.db.RelationshipWithSelectList`. 연결마다 `RelationshipWithSelect` 하나. 값은 [select](#select) 와 같이 꺼냄 |
| `Relationship.getSelectRelationshipData(context, relIdList, selects, substitute)` | `substitute`: [select](#select) 의 `substitute` 와 같음. 위 형태는 `true` | 위와 같음 |
| `Relationship.getSelectRelationshipData(context, relIds, selects)` <Badge type="warning" text="폐기" /> | `relIds`: 연결 id 배열 (`String[]`) | 위와 같음 |
| `Relationship.getSelectRelationshipData(context, relIds, selects, substitute)` <Badge type="warning" text="폐기" /> | `relIds`: 연결 id 배열 (`String[]`) | 위와 같음 |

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

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.getAttributeValues(context, name)` | `name`: 속성 이름 | `matrix.db.Attribute`. 값은 `getValue()`. 결과가 비면 `"Attribute is hidden or does not exist: <이름>"` `MatrixException` |
| `relObj.getAttributeValues(context, names)` | `names`: 속성 이름 목록 (`StringList`) | `matrix.db.AttributeList`. 속성마다 `Attribute` (`getName()`, `getValue()`) |
| `relObj.getAttributeValues(context)` | 없음 | `AttributeList`. 이 연결의 속성 전부. 숨김 (`hidden`) 속성은 뺌 |

- 이름 하나 형태는 숨김 속성도 읽습니다. 이름 목록 형태와 전부 형태는 숨김 속성을 뺍니다. `BusinessObject` 와 달리 `MX_DEPRECATE_HIDDEN` 설정은 보지 않습니다.
- 다른 형태: `relObj.getAttributeValues(context, name, hidden)`, `relObj.getAttributeValues(context, names, hidden)`, `relObj.getAttributeValues(context, hidden)`. `hidden` 이 `true` 면 숨김 속성까지, `false` 면 숨김이 아닌 속성만 읽습니다.
- 연결 id 로 속성 하나를 `String` 으로 받으려면 `DomainRelationship.getAttributeValue(context, relId, name)` 가 간단합니다 ([관계 값 읽기](/jpo/api/read#관계-값-읽기)).

### getAttributes

속성 값과 함께 속성마다 정해 둔 선택값 (range. `getChoices()` 로 꺼냄) 까지 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.getAttributes(context)` | 없음 | `matrix.db.AttributeList`. 이 연결의 속성 전부. 숨김 속성은 뺌 |
| `relObj.getAttributes(context, hidden)` | `hidden`: `true` 면 숨김 속성까지, `false` 면 숨김이 아닌 속성만. 위 형태는 `false` | `AttributeList` |

- 선택값이 많은 속성이 있으면 느려집니다. 값만 필요하면 [getAttributeValues](#getattributevalues) 를 씁니다.
- `BusinessObject.getAttributes(context)` 와 달리 `AttributeList` 를 바로 반환합니다.

## 값 바꾸기

연결의 속성 값을 바꾸는 메서드입니다. 데이터를 바꿉니다. 연결 id 만 있을 때는 `DomainRelationship.setAttributeValue(context, relId, name, value)` 가 간단합니다 ([관계 수정](/jpo/api/write#관계-수정)).

### setAttributeValue

<Badge type="info" text="LatticeObject" /> 상위 클래스의 메서드입니다.

속성 하나를 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.setAttributeValue(context, name, value)` | `name`: 속성 이름. `value`: 새 값 | `void` |

- 속성 하나를 담은 `AttributeList` 로 [setAttributes](#setattributes) 를 호출합니다. 바로 저장됩니다.
- `name` 이나 `value` 가 `null` 이면 `IllegalArgumentException` (`"Neither key nor value can be null"`) 을 던집니다. `MatrixException` 이 아니라서 `catch (MatrixException e)` 로는 잡히지 않습니다.
- `DomainRelationship` 변수에서는 `DomainRelationship` 이 다시 정의한 같은 이름의 메서드가 호출됩니다. `new Attribute(new AttributeType(name), value)` 로 바꿔 전달하므로 `value` 가 `null` 이어도 이 예외가 나지 않고 빈 값으로 전달됩니다. 다른 예외는 `FrameworkException` 으로 감싸 던집니다 ([관계 수정](/jpo/api/write#관계-수정)).

### setAttributes

속성 여러 개를 서버 호출 한 번으로 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.setAttributes(context, attrs)` | `attrs`: 바꿀 속성 목록 (`AttributeList`). 항목은 `new Attribute(new AttributeType(이름), 값)` | `void` |

```java
AttributeList attrs = new AttributeList();
attrs.add(new Attribute(new AttributeType(attrQty), "2"));
attrs.add(new Attribute(new AttributeType(attrFindNumber), "10"));
new Relationship(relId).setAttributes(context, attrs);
```

- `attrFindNumber` 는 다른 관계 속성의 실제 이름입니다.
- 바로 저장되며 [update](#update) 는 필요 없습니다. 먼저 `open` 하지 않아도 됩니다.

### update

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.update(context)` | 없음 | `void`. 아무것도 하지 않음 |

- 메서드 몸체가 `return` 하나입니다. `setAttributes` 뒤에 호출해도 되지만 호출하지 않아도 결과가 같습니다.

## 삭제

### remove

연결을 해제합니다. 데이터를 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `relObj.remove(context)` | 없음 | `void`. `remove(context, false)` 와 같음 |
| `relObj.remove(context, noError)` | `noError`: `true` 면 그 연결이 없어도 예외를 던지지 않음. `false` 면 예외 | `void` |

- 연결 id 로 해제할 때는 보통 `DomainRelationship.disconnect(context, relId)` 를 씁니다 ([연결 해제](/jpo/api/delete#연결-해제)).

## 조건으로 찾기

### query

<Badge type="warning" text="폐기" /> 공식 문서는 대신 `RelationshipQueryParams` 를 쓰라고 합니다. OOTB 의 다른 JPO 는 같은 일을 MQL `query connection type $1 where $2 select $3 dump` 로 합니다 ([MQL](/jpo/api/util/mql)).

관계 종류와 조건으로 연결을 찾아 select 값을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `Relationship.query(context, relPattern, vaultPattern, where, limit, selects, orderBy)` <Badge type="warning" text="폐기" /> | `relPattern`: 관계 이름이나 패턴. `vaultPattern`: vault 패턴. `where`: 조건식. `limit`: 최대 개수 (`short`). `selects`: select 목록 (`StringList`). `orderBy`: 정렬할 select 목록 (`StringList`). 앞에 `-` 를 붙이면 내림차순, 비우면 정렬하지 않음 | `RelationshipWithSelectList`. 찾은 연결마다 `RelationshipWithSelect` |

- 인자를 서버 호출 (`queryRelationshipData`) 하나에 그대로 전달합니다.

## 다루지 않은 메서드

OOTB JPO 에서 거의 쓰지 않거나 다른 페이지의 메서드로 대신하는 것은 이름만 남깁니다.

::: details 이름 목록
- 이력: `getHistory`, `getFilteredHistory` ([이력](/jpo/api/util/history))
- 관계 종류: `setRelationshipType`, `getDescription` (연결 하나가 아니라 관계 정의의 설명)
- 권한, 잠금: `checkAccess`, `setOwnership`, `getOwnership`, `lockForUpdate`, `reserve`, `unreserve`, `freeze`, `isFrozen`, `thaw`
- 전개 결과 정보: `getOrigin`, `isFiltered`, `getTip`, `getLevel`, `isExpand`, `getLineStyle`, `getForeground`
- 그 밖에: `removeGetAllObjects`, `unsetAttributes`, `getAttributesWithUnits`, `addBusinessInterface`, `removeBusinessInterface`, `getBusinessInterfaces`, `setEndPoint`, `setUpdateStamp`, `checkCEStamp`, `updateCEStamp`, `getDeletedRelationships`
:::

## 샘플 JPO

[XX_RelationshipApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_RelationshipApi_mxJPO.java) 에 이 페이지의 메서드를 메서드별로 담았습니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getEnds` | `relId` | `Map` (`type`, `fromId`, `toId`, `physicalId`) | [open](#open) 뒤 [관계 종류와 양 끝](#관계-종류와-양-끝), [getPhysicalId](#getphysicalid), `finally` 에서 [close](#close) |
| `getValues` | `relId` | `Map` (`fromId`, `toId`, `quantity`) | `open` 없이 [select](#select) |
| `getValuesOfMany` | `relIds` (쉼표로 이은 연결 id) | `MapList` (연결마다 `relId`, `fromId`, `toId`) | 폐기되지 않은 [getSelectRelationshipData](#getselectrelationshipdata) 형태 |
| `getAttributes` | `relId` | `Map` (속성 이름 → 값) | [getAttributeValues](#getattributevalues) 로 속성 전부 |
| `updateQuantity` | `relId`, `quantity` | `String` (저장 뒤 다시 읽은 값) | [setAttributeValue](#setattributevalue) 뒤 `update` 없이 다시 읽기 |
| `removeConnection` | `relId` | `Boolean` (지웠으면 `true`, 없으면 `false`) | [exists](#exists), [remove](#remove) |

- 호출하는 법은 [호출해 보기](/jpo/api/#호출해-보기) 와 같습니다. 프로그램 이름은 `XX_RelationshipApi` 입니다.

::: details XX_RelationshipApi_mxJPO.java

<<< @/../JPOSample/XX_RelationshipApi_mxJPO.java

:::

::: warning
샘플의 속성 (`attribute_MyQuantity`) 은 예시 이름입니다. 실제 스키마의 심볼릭 이름으로 바꿔야 합니다. `updateQuantity`, `removeConnection` 은 데이터를 바꿉니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::
