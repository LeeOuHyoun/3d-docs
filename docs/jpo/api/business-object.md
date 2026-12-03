# BusinessObject 메서드 사양 <Badge type="info" text="원본 분석" />

`matrix.db.BusinessObject` 의 메서드 가운데 JPO 에서 자주 쓰는 것을 **하는 일, 넘기는 값, 돌려받는 것** 으로 정리한 사양서입니다. `DomainObject` 가 이 클래스를 상속하므로 `open`, `getName()`, `exists`, `checkAccess` 같은 메서드는 `DomainObject` 변수에서도 그대로 부릅니다. 같은 일을 하는 `DomainObject` 메서드가 있으면 그쪽을 먼저 봅니다 ([DomainObject 메서드 사양](/jpo/api/domain-object)).

::: info 근거
enovia2025 `3dspace/WEB-INF/lib/eMatrixServletRMI.jar` 의 `BusinessObject` 와 상위 클래스 (`LatticeObject`, `ErrorObject`) class 파일을 `javap` 로 읽어 시그니처, 폐기 표시 (`Deprecated`), 동작을 확인했습니다. 다룬 범위는 OOTB JPO (`emx*`, `ENO*` 915 개 파일) 가 `BusinessObject`, `DomainObject` 변수로 자주 부르는 메서드와 그 형태입니다. 이 클래스의 메서드는 대부분 인자를 정리해 서버 호출 (`com.matrixone.jdl`) 하나로 넘기므로, jar 로는 어떤 서버 호출에 무엇을 넘기는지까지만 보입니다. 서버 안의 동작은 메서드 이름과 OOTB 사용처로 적었고, 그것으로도 정할 수 없는 것은 "검증 필요" 로 표시했습니다. 예제와 샘플은 같은 jar 로 컴파일해 확인했고, 서버에서 실행해 보지는 않았습니다.
:::

샘플: [XX_BusinessObjectApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_BusinessObjectApi_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 먼저 알아 둘 것

### 클래스 모양

| 항목 | 내용 |
| --- | --- |
| 패키지 | `matrix.db` (eMatrixServletRMI.jar) |
| 상속 | `LatticeObject` → `ErrorObject`. `getName()`, `isOpen()` 은 `ErrorObject` 에 있음 |
| 하위 클래스 | `DomainObject` (xerinfra.jar), [select](#select) 결과인 `BusinessObjectWithSelect` |
| 예외 | `matrix.util.MatrixException`. 서버 호출에서 난 예외도 `MatrixException` 으로 감싸서 던짐 |

### 변수에 담긴 값과 서버에서 읽는 값

`BusinessObject` 변수는 id, 타입, 이름, 리비전, vault 를 칸에 담아 둡니다. 생성자는 넘긴 값만 채우고, [open](#open) 이 서버에서 나머지를 채웁니다. [close](#close) 는 서버 연결만 버리므로 채운 칸은 닫은 뒤에도 남습니다.

| 메서드 | 서버에 가는 때 | 돌려주는 값 |
| --- | --- | --- |
| `getObjectId()`, `getName()`, `getTypeName()`, `getRevision()`, `getVault()` | 가지 않음 | 칸에 담긴 값. 채워지지 않았으면 `null` |
| `getObjectId(context)` | id 칸이 비었을 때 | 타입, 이름, 리비전, vault 로 서버에 물은 id |
| `getTypeName(context)`, `getVault(context)` | 그 칸이 비었을 때 | `open(context)` 으로 채운 값. 연 뒤 닫지 않음 |
| `getDescription(context)`, `getPolicy(context)`, `isLocked(context)`, `getLocker(context)` | 처음 한 번 | 서버에서 한 번 받아 둔 기본 정보 묶음 (`getBasics`) 의 값 |
| `getName(context)`, `getOwner(context)`, `getStates(context)`, `select`, `getAttributeValues` | 부를 때마다 | 서버가 돌려준 값 |

- `setDescription(context, ...)`, `setOwner(context, ...)`, `setPolicy(context, ...)` 는 기본 정보 묶음의 값만 바꿉니다. [update](#update) 를 불러야 서버에 저장됩니다.
- 기본 정보 묶음은 `close(context)` 가 버립니다. 닫은 뒤 다시 읽으면 서버에서 새로 받고, 저장하지 않은 변경은 사라집니다.
- `new BusinessObject(id)` 는 이름 칸에도 id 를 넣습니다. 열기 전의 `getName()` 은 이름이 아니라 id 입니다.
- 서버에 가는 메서드는 `open` 을 먼저 부르지 않아도 됩니다. 부를 때 서버 연결을 스스로 만들고, id 가 없으면 `getObjectId(context)` 로 구합니다. `open` 은 칸을 채우려고 부릅니다.

### 표시

| 표시 | 뜻 |
| --- | --- |
| <Badge type="warning" text="폐기" /> | class 파일에 `Deprecated` 가 붙은 형태. 2025 jar 에서는 그대로 동작하지만 새 코드에는 함께 적은 대체 메서드를 씁니다 |
| <Badge type="info" text="ErrorObject" /> | 상위 클래스 `ErrorObject` 에 선언된 메서드 |
| <Badge type="danger" text="검증 필요" /> | 원본으로 확인하지 못한 동작 |

### 표 읽는 법

- **형태** 열의 `bo` 는 `BusinessObject` 인스턴스입니다. `DomainObject` 변수도 같습니다. `BusinessObject.` 으로 시작하면 static 메서드입니다.
- 이름 하나에 형태가 여럿이면 한 표에 모았습니다. 자주 쓰지 않는 형태는 표 아래 "다른 형태" 에 이름만 적었습니다.
- 값은 화면 이름이 아니라 실제 이름 (타입, 관계, 속성, 정책) 을 넘깁니다 ([먼저 알아 둘 다섯 가지](/jpo/api/#먼저-알아-둘-다섯-가지)).

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| id 로 객체 변수 만들기 | `new BusinessObject(id)` | [new BusinessObject](#new-businessobject) |
| 타입, 이름, 리비전, vault 로 객체 변수 만들기 | `new BusinessObject(type, name, revision, vault)` | [new BusinessObject](#new-businessobject) |
| 서버에서 이름, 타입, 리비전, id 를 채우기 | `bo.open(context)` | [open](#open) |
| 객체가 있는지 확인 | `bo.exists(context)` | [exists](#exists) |
| 타입, 이름, 리비전으로 id 알아내기 | `bo.getObjectId(context)` | [getObjectId](#getobjectid) |
| physical id 읽기 | `bo.getPhysicalId(context)` | [getPhysicalId](#getphysicalid) |
| 정책, 소유자, 설명 읽기 | `bo.getPolicy(context)`, `bo.getOwner(context)`, `bo.getDescription(context)` | [기본 정보](#기본-정보) |
| 정책의 상태 목록과 현재 상태 | `bo.getStates(context)` | [getStates](#getstates) |
| select 로 값 읽기 | `bo.select(context, selects)` | [select](#select) |
| 여러 객체의 값을 한 번에 읽기 | `BusinessObject.getSelectBusinessObjectData(context, idList, selects, true)` | [getSelectBusinessObjectData](#getselectbusinessobjectdata) |
| 속성 하나 읽기 | `bo.getAttributeValues(context, name).getValue()` | [getAttributeValues](#getattributevalues) |
| 속성 하나 바꾸기 | `bo.setAttributeValue(context, name, value)` | [setAttributeValue](#setattributevalue) |
| 속성 여러 개를 한 번에 바꾸기 | `bo.setAttributes(context, attrs)` | [setAttributes](#setattributes) |
| 설명, 소유자 바꾸기 | `bo.setDescription(context, text)` 뒤 `bo.update(context)` | [update](#update) |
| 타입, 이름, 리비전, vault, 정책 바꾸기 | `bo.change(context, type, name, revision, vault, policy)` | [change](#change) |
| 새 객체 만들기 | `bo.create(context, policy)` | [create](#create) |
| 다음 리비전 만들기 | `bo.revise(context, newRev, vault)` | [revise](#revise) |
| 리비전 목록, 앞뒤 리비전 | `bo.getRevisions(context)` | [getRevisions](#getrevisions-getpreviousrevision-getnextrevision) |
| 관계 만들기, 끊기 | `bo.connect(...)`, `bo.disconnect(...)` | [connect](#connect), [disconnect](#disconnect) |
| 연결된 객체 펼치기 (예전 방식) | `bo.getExpansionIterator(...)` | [getExpansionIterator](#getexpansioniterator) |
| 상태 올리기, 내리기 | `bo.promote(context)`, `bo.demote(context)` | [promote, demote](/jpo/api/domain-object#promote-demote) |
| 로그인 사용자의 권한 하나 확인 | `bo.checkAccess(context, (short) AccessConstants.cModify)` | [checkAccess](#checkaccess) |
| 로그인 사용자의 권한을 한 번에 받기 | `bo.getAccessMask(context)` | [getAccessMask](#getaccessmask) |
| 권한 위임 (grant), 거두기 | `BusinessObject.grantAccessRights(...)`, `BusinessObject.revokeAccessRights(...)` | [grantAccessRights](#grantaccessrights), [revokeAccessRights](#revokeaccessrights) |
| 잠그기, 풀기 | `bo.lock(context)`, `bo.unlock(context)` | [lock, unlock](#lock-unlock) |
| 파일 목록 | `bo.getFiles(context)` | [getFiles](#getfiles) |
| 파일을 서버 폴더로 내려받기 | `bo.checkoutFiles(context, false, format, files, directory)` | [checkoutFiles](#checkoutfiles) |
| 객체 지우기 | `bo.remove(context)` | [remove](#remove) |

## 객체 변수 만들기, 열기

객체 변수를 만들고, 서버에서 칸을 채우고, 있는지 확인하고, id 를 꺼내는 메서드입니다. `DomainObject` 로 같은 일을 하는 방법은 [객체 얻기](/jpo/api/domain-object#객체-얻기) 에 있습니다.

### new BusinessObject

서버에 가지 않고 객체 변수를 만듭니다. 넘긴 값만 칸에 담습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `new BusinessObject()` | 없음 | 칸이 모두 빈 객체 |
| `new BusinessObject(id)` | `id`: 객체 id | id 칸과 이름 칸에 `id` 를 담은 객체 |
| `new BusinessObject(type, name, revision, vault)` | `type`: 타입 이름. `name`: 이름. `revision`: 리비전. `vault`: vault 이름 | 네 칸을 담은 객체. id 칸은 비어 있음 |
| `new BusinessObject(bo)` | `bo`: 복사할 `BusinessObject` | id, 이름, 타입, 리비전, vault 를 복사한 객체. 서버 연결과 기본 정보 묶음은 복사하지 않음 |

- 객체가 있는지, 값이 맞는지 확인하지 않습니다. 없는 id 여도 이 단계에서는 예외가 나지 않습니다.
- `new BusinessObject(id)` 와 네 인자 형태는 `throws MatrixException` 으로 선언되어 있어 `try` 나 `throws` 가 필요합니다.
- 타입, 이름, 리비전, vault 로 만든 객체의 id 는 [getObjectId](#getobjectid) 의 `context` 형태로 읽습니다. vault 는 보통 `context.getVault().getName()` 을 넘깁니다.
- 다른 형태: `new BusinessObject(type, name, revision)` (vault 없음), `new BusinessObject(type, name, revision, vault, id)` (다섯 칸 모두).

```java
BusinessObject bo = new BusinessObject(objectId);
BusinessObject byName = new BusinessObject(typePart, "P-0001", "A", context.getVault().getName());
```

### open

서버에서 객체를 찾아 id, 타입, 이름, 리비전, vault 칸을 채웁니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.open(context)` | 없음 | `void`. 찾지 못하면 `MatrixException` |
| `BusinessObject.open(context, id)` | `id`: 객체 id | 연 `BusinessObject`. `new BusinessObject(id)` 뒤 `open(context)` 과 같음 |
| `BusinessObject.open(context, type, name, revision, vault)` | `type`, `name`, `revision`, `vault`: 찾을 객체의 타입, 이름, 리비전, vault | 연 `BusinessObject`. 네 인자 생성자 뒤 `open(context)` 과 같음 |

- id 칸이 비어 있지 않으면 id 로, 비어 있으면 타입, 이름, 리비전, vault 로 찾습니다.
- 이미 열린 객체여도 부를 때마다 서버에 다시 묻습니다. 닫혀 있을 때만 열려면 `DomainObject` 의 [openObject](/jpo/api/domain-object#openobject) 를 씁니다.
- 다른 형태: `bo.open(context, true)`, `bo.open(context, false)` 는 둘 다 `open(context)` 과 같은 서버 호출을 합니다. `bo.open(context, visuals)` 는 `visuals` 의 설정을 함께 넘기고, `null` 이면 `open(context)` 과 같습니다.

```java
BusinessObject bo = new BusinessObject(objectId);
bo.open(context);
try {
    String name = bo.getName();
    String revision = bo.getRevision();
} finally {
    bo.close(context);
}
```

### close

서버 연결을 버립니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.close(context)` | 없음 | `void` |

- 서버에 가지 않습니다. 서버 연결과 기본 정보 묶음을 버리고, id, 타입, 이름, 리비전, vault 칸은 그대로 둡니다.
- 저장하지 않은 `setDescription`, `setOwner`, `setPolicy` 값도 함께 사라집니다. 먼저 [update](#update) 를 부릅니다.

### isOpen

<Badge type="info" text="ErrorObject" /> 상위 클래스의 메서드입니다.

서버 연결이 있는지 봅니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.isOpen()` | 없음 | `boolean`. 서버 연결이 있으면 `true` |

- `open` 뿐 아니라 서버에 가는 다른 메서드도 연결을 만듭니다. `true` 여도 칸이 채워졌다는 뜻은 아닙니다.
- `DomainObject.openObject` 가 이 값이 `false` 일 때만 `open` 을 부릅니다.

### exists

객체가 서버에 있는지 봅니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.exists(context)` | 없음 | `boolean`. 있으면 `true` |
| `BusinessObject.exists(context, id)` | `id`: 객체 id | `boolean`. `new BusinessObject(id).exists(context)` 와 같음 |

- 인스턴스 형태는 id 칸이 아니라 타입, 이름, 리비전, vault 칸을 서버에 넘깁니다. `new BusinessObject(id)` 로 만든 객체는 이름 칸에 든 id 가 그대로 넘어갑니다. static 형태가 이 방법을 씁니다.
- 타입, 이름, 리비전, vault 로 만든 객체에 쓰면 그 이름의 객체가 이미 있는지 묻는 셈입니다. OOTB 는 만들기 전에 이렇게 확인합니다.

```java
BusinessObject bo = new BusinessObject(typePart, "P-0001", "A", context.getVault().getName());
String id = bo.exists(context) ? bo.getObjectId(context) : null;
```

### getObjectId

id 를 꺼냅니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getObjectId()` | 없음 | `String`. id 칸의 값. 비었으면 `null` |
| `bo.getObjectId(context)` | 없음 | `String`. id 칸이 비었으면 타입, 이름, 리비전, vault 로 서버에 물어 칸에 담고 돌려줌 |

- 타입, 이름, 리비전, vault 로 만든 객체는 `getObjectId()` 가 `null` 입니다. `context` 형태를 쓰거나 먼저 [open](#open) 합니다.
- 그런 객체가 없을 때 `getObjectId(context)` 가 예외인지 빈 값인지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />. OOTB 는 [exists](#exists) 로 먼저 확인합니다.
- `DomainObject` 의 [getId](/jpo/api/domain-object#getid) 는 id 가 없으면 `getObjectId()` 대신 예외를 던집니다.

### getPhysicalId

physical id 를 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getPhysicalId(context)` | 없음 | `String`. select `physicalid` 의 값 |

- 처음 한 번만 [select](#select) 로 서버에서 읽고 변수에 담아 둡니다.

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. 생성자: `BusinessObject(String)` 은 `LatticeObject(String)` (이름 칸) 과 `_objectId` 에 같은 값, 네 인자 형태는 `(type, name, revision, vault)` 순서로 `_type`, 이름, `_revision`, `_vault`, 다섯 인자 형태는 다섯째가 `_objectId`, `BusinessObject(BusinessObject)` 는 `_objectId`, `_type`, `_revision`, `_vault`, 이름 등을 복사하고 `_context`, `_basics`, `_physicalId` 는 `null`. `open(Context)` → `open(context, true)` → `open(context, (Visuals) null)`: `_objectId` 가 비어 있지 않으면 `bosBusinessObject.open(session, id, visuals)`, 아니면 `openTNRV(session, type, name, revision, vault, visuals)`, 결과의 name, type, revision, vault, objectid 를 칸에 넣음. 열려 있는지 보지 않음. static `open` 두 형태는 생성자 뒤 `open(context)`. `close` 는 `setObject(null)`, `_basics`, `_context` 를 `null` 로. 서버 연결은 private `getBusinessObject(context)` 가 없으면 `context.getInterface().allocBusinessObject(session)` 로 만듦. `ErrorObject.isOpen()` 은 연결 (`_object`) 이 `null` 이 아닌지. `exists(Context)` 는 `bosBusinessObject.exists(session, getTypeName(), getName(), getRevision(), getVault())`, static `exists(context, id)` 는 `new BusinessObject(id).exists(context)`. `getObjectId(Context)` 는 `_objectId` 가 `null` 일 때 `bosBusinessObject.getObjectId(session, type, name, revision, vault)` 를 칸에 넣음. `getPhysicalId` 는 `_physicalId` 가 `null` 이면 `select(context, "physicalid")`. xerinfra.jar `DomainObject.openObject` 는 `isOpen()` 이 `false` 일 때만 `open(context)`. OOTB 예: emxClassificationBase_mxJPO.java:151-165 (네 인자 생성자, `exists`, `create`, `getObjectId()`), ENOCharacteristicBase_mxJPO.java:111-112 (`exists` 뒤 `getObjectId(context)`), emxBusinessUnitBase_mxJPO.java:324 (`open`)
:::

## 기본 정보

이름, 타입, 정책, 소유자, 설명처럼 객체마다 하나씩 있는 값을 읽는 메서드입니다. 여러 값을 한 번에 읽을 때는 [select](#select) 를 씁니다.

### getName

이름을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getName()` | 없음 | `String`. 이름 칸의 값. `new BusinessObject(id)` 로 만들고 열지 않았으면 id |
| `bo.getName(context)` | 없음 | `String`. `select(context, "name")` 으로 서버에서 읽은 이름 |

- `getName()` 은 <Badge type="info" text="ErrorObject" /> 에 선언되어 있습니다.
- `DomainObject` 는 `getName(context)` 를 다시 정의합니다 ([getName](/jpo/api/domain-object#getname)).

### getTypeName

타입 이름을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getTypeName()` | 없음 | `String`. 타입 칸의 값. 비었으면 `null` |
| `bo.getTypeName(context)` | 없음 | `String`. 타입 칸이 비었으면 `open(context)` 으로 채운 뒤 돌려줌 |

- `getTypeName(context)` 는 연 뒤 닫지 않습니다.

### getRevision, getVault

리비전과 vault 를 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getRevision()` | 없음 | `String`. 리비전 칸의 값. 비었으면 `null` |
| `bo.getVault()` | 없음 | `String`. vault 칸의 값. 비었으면 `null` |
| `bo.getVault(context)` | 없음 | `String`. vault 칸이 비었으면 `open(context)` 으로 채운 뒤 돌려줌 |

### getPolicy

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `getPolicy(context)` 를 씁니다.

정책을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getPolicy(context)` | 없음 | `matrix.db.Policy`. 이름은 `getName()` |
| `bo.getPolicy()` <Badge type="warning" text="폐기" /> | 없음 | 위와 같음. 이 변수로 서버에 간 적이 없으면 `MatrixException` |

- 기본 정보 묶음에서 읽습니다. 처음 한 번만 서버에 갑니다.

### getOwner

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `getOwner(context)` 를 씁니다.

소유자를 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getOwner(context)` | 없음 | `matrix.db.User`. 소유자 종류에 따라 `Person`, `Group`, `Role` 중 하나. 그 밖의 종류면 `null`. 이름은 `getName()` |
| `bo.getOwner()` <Badge type="warning" text="폐기" /> | 없음 | `User`. 이 변수로 서버에 간 적이 없으면 `MatrixException` |

- `getOwner(context)` 는 부를 때마다 서버에 갑니다.

### getDescription

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `getDescription(context)` 를 씁니다.

설명을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getDescription(context)` | 없음 | `String`. 설명 |
| `bo.getDescription()` <Badge type="warning" text="폐기" /> | 없음 | 위와 같음. 이 변수로 서버에 간 적이 없으면 `MatrixException` |

- 기본 정보 묶음에서 읽습니다. 같은 변수에서 `setDescription` 으로 바꾼 뒤에는 저장 전이어도 바꾼 값이 나옵니다.

### getStates

정책의 상태 목록을 받습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getStates(context)` | 없음 | `matrix.db.StateList`. 정책의 상태 (`State`) 를 차례로 담은 목록. 이름은 `getName()`, 지금 상태면 `isCurrent()` 가 `true` |

```java
String current = null;
for (State state : bo.getStates(context)) {
    if (state.isCurrent()) {
        current = state.getName();
    }
}
```

- 지금 상태 이름만 필요하면 select `current` 를 씁니다 ([select](#select)).
- 상태를 여러 단계 옮기는 `DomainObject.setState` 는 이 목록의 위치로 올릴지 내릴지 정합니다 ([setState](/jpo/api/domain-object#setstate)).

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `getTypeName()`, `getRevision()`, `getVault()`, `getObjectId()` 는 칸을 돌려주기만 함. `getTypeName(Context)`, `getVault(Context)` 는 칸이 `null` 이면 `open(context)` 뒤 칸을 돌려줌 (`close` 없음). `getName(Context)` 는 `select(context, "name")`. `ErrorObject.getName()` 은 이름 칸. `getPolicy(Context)`, `getDescription(Context)` 는 `_basics` 가 `null` 이면 `getBasics(context)` (`bosBusinessObject.getBasics(session, getObjectId(context))`) 로 채운 뒤 그 `policy` (`new Policy(이름)`), `description`. context 없는 형태는 `_context` 가 `null` 이면 `"BusinessObject method: <method> was called with null Context object."` 로 시작하는 `MatrixException`. `getOwner(Context)` 는 `bosBusinessObject.getOwner(session, id)` 의 종류가 0 이면 `Person`, 2 면 `Group`, 1, 4, 5, 6 이면 `Role`, 아니면 `null`. `getStates` 는 `bosBusinessObject.states(session, id)` 를 차례로 `new State(..., context, this)` 로 담음. xerinfra.jar `DomainObject.setState` 는 `getStates` 의 위치 차이로 `promote` / `demote` 를 고름. OOTB 예: emxCPNNotificationUtilBase_mxJPO.java:672 (`getPolicy(context).getName()`), ENOPeriodicReviewUIBase_mxJPO.java:2337 (`getOwner(context)`), emxCommonDocumentBase_mxJPO.java:2311 (`getStates`)
:::

## 값 읽기

select 로 값을 읽거나 속성 값을 읽는 메서드입니다. select 문자열은 [값 읽기 (getInfo)](/jpo/api/read#값-읽기-getinfo) 와 같습니다.

### select

select 로 이 객체의 값을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.select(context, selects)` | `selects`: select 목록 (`StringList`) | `matrix.db.BusinessObjectWithSelect`. 값은 `getSelectData(select)`, 값이 여러 개인 select 는 `getSelectDataList(select)` |
| `bo.select(context, selects, substitute)` | `substitute`: 서버에 그대로 넘기는 `boolean`. 위 형태는 `true` | 위와 같음 |
| `bo.select(context, select)` | `select`: select 하나 | `String`. 값. 결과에 그 select 가 없으면 `""` |
| `bo.select(context, select1, select2)` | `select1`, `select2`: select 를 원하는 만큼 (가변 인자) | `matrix.util.StringList`. 서버가 돌려준 값을 그 순서대로 담음 |

- 서버 호출 한 번으로 넘긴 select 를 모두 읽습니다. id 칸이 비었으면 먼저 `getObjectId(context)` 로 id 를 구합니다.
- 값이 여러 개인 select 의 값은 `getSelectData` 로 읽으면 `\u0007` 로 이어진 문자열 하나입니다. `getSelectDataList` 가 나눠 줍니다 ([값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select)).
- `getSelectData(select)` 는 결과에 없는 select 면 `""`, `getSelectDataList(select)` 는 `null` 을 돌려줍니다.
- 가변 인자 형태는 select 이름 없이 값만 돌려주므로 어느 값이 어느 select 의 것인지 순서로만 알 수 있습니다. 이름으로 꺼내는 첫 형태를 씁니다.
- `substitute` 로 결과가 어떻게 달라지는지는 class 파일로 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- `DomainObject` 의 [getInfo](/jpo/api/domain-object#getinfo) 가 같은 일을 하고 결과를 `Map` 으로 줍니다.
- 다른 형태: `bo.select(context, select, substitute)`, `bo.select(context, substitute, select1, select2)`. 위 형태에 `substitute` 를 더한 것입니다.

```java
BusinessObjectWithSelect row = bo.select(context, StringList.create(DomainConstants.SELECT_NAME, DomainConstants.SELECT_CURRENT));
String name = row.getSelectData(DomainConstants.SELECT_NAME);
String current = bo.select(context, DomainConstants.SELECT_CURRENT);
```

### getSelectBusinessObjectData

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `getSelectBusinessObjectData(context, idList, selects, true)` 를 씁니다. 결과를 `MapList` 로 받으려면 `DomainObject.getInfo(context, ids, selects)` 를 씁니다 ([여러 객체를 한 번에](/jpo/api/read#여러-객체를-한-번에)).

여러 객체의 select 값을 한꺼번에 읽습니다. id 를 1000 개씩 묶어 서버에 보냅니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `BusinessObject.getSelectBusinessObjectData(context, idList, selects, substitute)` | `idList`: 객체 id 목록 (`StringList`). `selects`: select 목록 (`StringList`). `substitute`: 서버에 그대로 넘기는 값. 보통 `true` | `matrix.db.BusinessObjectWithSelectList`. 객체마다 `BusinessObjectWithSelect` 하나. 값은 [select](#select) 와 같이 꺼냄 |
| `BusinessObject.getSelectBusinessObjectData(context, ids, selects)` <Badge type="warning" text="폐기" /> | `ids`: 객체 id 배열 (`String[]`). `substitute` 는 `true` | 위와 같음 |
| `BusinessObject.getSelectBusinessObjectData(context, ids, selects, substitute)` <Badge type="warning" text="폐기" /> | `ids`: 객체 id 배열 (`String[]`) | 위와 같음 |
| `BusinessObject.getSelectBusinessObjectData(context, idList, selects)` <Badge type="warning" text="폐기" /> | `idList`: 객체 id 목록 (`StringList`). `substitute` 는 `true` | 위와 같음 |

- 모든 형태가 `QueryParams` 에 id, select, `substitute` 를 넣어 실행하고 결과를 목록으로 모읍니다.
- OOTB 가 가장 많이 쓰는 것은 `String[]` 를 받는 폐기 형태 `getSelectBusinessObjectData(context, ids, selects)` 입니다.
- 다른 형태: `DateFormat` 을 받는 폐기 형태 셋 (`(context, ids, selects, dateFormat)`, `(context, ids, selects, dateFormat, substitute)`, `(context, idList, selects, dateFormat, substitute)`). `DateFormat` 은 쓰지 않고 버립니다.

```java
BusinessObjectWithSelectList rows = BusinessObject.getSelectBusinessObjectData(context, StringList.create(ids), StringList.create(DomainConstants.SELECT_NAME), true);
for (BusinessObjectWithSelect row : rows) {
    String name = row.getSelectData(DomainConstants.SELECT_NAME);
}
```

### getAttributeValues

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `getAttributeValues(context, name)` 을 씁니다.

속성 값을 읽습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getAttributeValues(context, name)` | `name`: 속성 이름 | `matrix.db.Attribute`. 값은 `getValue()`. 결과가 비면 `"Attribute is hidden or does not exist: <이름>"` `MatrixException` |
| `bo.getAttributeValues(context, names)` | `names`: 속성 이름 목록 (`StringList`) | `matrix.db.AttributeList`. 속성마다 `Attribute` (`getName()`, `getValue()`) |
| `bo.getAttributeValues(context)` | 없음 | `AttributeList`. 이 객체의 속성 전부 |
| `bo.getAttributeValues(context, hidden)` | `hidden`: 서버에 넘기는 `boolean` | `AttributeList` |
| `bo.getAttributeValues(context, names, hidden)` | `names`: 속성 이름 목록 (`StringList`). `hidden`: 서버에 넘기는 `boolean` | `AttributeList` |
| `bo.getAttributeValues(context, name, hidden)` <Badge type="warning" text="폐기" /> | `name`: 속성 이름. `hidden`: 서버에 넘기는 `boolean` | `Attribute` |

- 서버에 `boolean` 하나를 함께 넘깁니다. `hidden` 이 없는 형태는 `MX_DEPRECATE_HIDDEN` 설정 (context 의 custom data 나 환경 변수) 에 따라 정하고, `hidden` 형태는 `false` 를 넘겨도 그 설정이 켜져 있으면 `true` 로 넘깁니다. 이 값으로 결과가 어떻게 달라지는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 폐기 형태 `getAttributeValues(context, name, hidden)` 은 먼저 서버 환경 변수 `MX_DEPRECATE_HIDDEN` 을 봅니다. 값이 `ERROR` 면 `RuntimeException` 을 던집니다.
- 속성 하나는 `DomainObject` 의 [getAttributeValue](/jpo/api/domain-object#getattributevalue) 가 `String` 으로 바로 줍니다.

### getAttributes

속성 목록을 받습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getAttributes(context)` | 없음 | `matrix.db.BusinessObjectAttributes`. 목록은 `getAttributes()` (`AttributeList`) |
| `bo.getAttributes(context, names)` | `names`: 속성 이름 목록 (`StringList`) | `AttributeList` |
| `bo.getAttributes(context, hidden)` | `hidden`: 서버에 넘기는 `boolean` | `BusinessObjectAttributes` |
| `bo.getAttributes(context, names, hidden)` | `names`: 속성 이름 목록 (`StringList`). `hidden`: 서버에 넘기는 `boolean` | `AttributeList` |

- [getAttributeValues](#getattributevalues) 와 다른 서버 호출 (`getAttributes`, `getAttributesFromList`) 을 씁니다. 받는 정보의 차이는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 서버에 넘기는 `boolean` 은 `hidden` 이 없는 두 형태만 `MX_DEPRECATE_HIDDEN` 설정으로 정합니다. `hidden` 형태는 [getAttributeValues](#getattributevalues) 와 달리 넘긴 값을 그대로 넘깁니다.
- `DomainObject.getAttributeMap(context)` 가 이 메서드로 읽습니다 ([getAttributeMap](/jpo/api/domain-object#getattributemap)).

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `select(Context, StringList)` → `select(context, selects, true)` → `bosBusinessObject.select(session, getObjectId(context), selects.toStringArray(), substitute)` 의 첫 결과로 `BusinessObjectWithSelect`. `select(Context, String)` 은 `StringList.create(select)` 로 부르고 `getSelectData(select)`. `select(Context, String...)` → `select(context, true, selects)` 는 `getSelectData()` (`LinkedHashMap`) 의 `values()` 를 `StringList` 로. `matrix.util.ObjectWithSelectDataHolder.getSelectData(String)` 은 키가 없으면 `""`, `getSelectDataList(String)` 은 키가 없으면 `null`, 있으면 `SelectConstants.parseToStringList`. `getSelectBusinessObjectData` 일곱 형태는 `(Context, StringList, StringList, DateFormat, boolean)` 으로 모임: `KNLDeprecated.check(MX_OBSOLETE_METHOD)` (2025 jar 에서는 바로 돌아감), `QueryParams.getParams().setIds(ids).setSubstitute(b).setSelectStatements(selects).exec(context)` 의 `QueryIterator` 를 `BusinessObjectWithSelectList` 로 모으고 닫음. 반복자는 `nextIdPage()` 로 id 를 `QueryParamsBase` 의 기본 `_pageSize` (1000) 개씩 꺼내 `bosInterface.getSelectBusinessObjectData` 를 부름. `DateFormat` 인자는 읽지 않음. 폐기 표시가 없는 형태는 `(Context, StringList, StringList, boolean)` 하나이고 `String[]` 로 바꿔 폐기 형태를 부름. `getAttributeValues(Context, String)` 은 이름 하나로 목록 형태를 불러 크기가 0 이면 `MatrixException`, 아니면 첫 요소. `getAttributeValues(Context, StringList)`, `getAttributes(Context)`, `getAttributes(Context, StringList)` 는 `KNLDeprecated.isDeprecated(context, MX_DEPRECATE_HIDDEN)` 을 서버 호출 (`getAttributeValues`, `getAttributes`, `getAttributesFromList`) 의 `boolean` 으로 넘김. `getAttributeValues(Context, StringList, boolean)` 은 넘긴 값이 `false` 면 `isDeprecated` 결과를 넘기고, `getAttributes(Context, boolean)`, `getAttributes(Context, StringList, boolean)` 은 넘긴 값을 그대로 넘김. `getAttributeValues(Context, String, boolean)` 은 먼저 `KNLDeprecated.check(MX_DEPRECATE_HIDDEN)`: 환경 변수 값 (`Environment.getValue`) 이 `ERROR` 면 `RuntimeException`. OOTB 예: emxBusinessUnitBase_mxJPO.java:245 (`select`), ENOQuestionDataMigration_mxJPO.java:318 (`getSelectBusinessObjectData`), emxInboxTaskBase_mxJPO.java:6038 (`getAttributeValues(context, 이름).getValue()`), emxInboxTaskBase_mxJPO.java:4055 (`getAttributes(context)`)
:::

## 값 바꾸기

속성, 설명, 소유자, 정책, 이름을 바꾸는 메서드입니다. 데이터를 바꿉니다. 같은 일을 하는 `DomainObject` 메서드는 [값 수정](/jpo/api/write#값-수정) 에 있습니다.

### setAttributeValue

속성 하나를 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.setAttributeValue(context, name, value)` | `name`: 속성 이름. `value`: 새 값 | `void` |

- `Attribute` 하나를 담은 `AttributeList` 로 [setAttributes](#setattributes) 를 부릅니다. 바로 서버에 저장되며 [update](#update) 는 필요 없습니다.
- `DomainObject` 는 이 메서드를 다시 정의합니다 ([setAttributeValue](/jpo/api/domain-object#setattributevalue)).

### setAttributes

속성 여러 개를 서버 호출 한 번으로 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.setAttributes(context, attrs)` | `attrs`: 바꿀 속성 목록 (`AttributeList`). 항목은 `new Attribute(new AttributeType(이름), 값)` | `void` |

```java
AttributeList attrs = new AttributeList();
attrs.add(new Attribute(new AttributeType(attrStatus), "Approved"));
attrs.add(new Attribute(new AttributeType(attrQty), "2"));
bo.setAttributes(context, attrs);
```

- 이름에서 값 Map 으로 바꾸려면 `DomainObject` 의 [setAttributeValues](/jpo/api/domain-object#setattributevalues) 가 간단합니다.
- 다른 형태: `bo.setAttributeValues(context, attrs)` <Badge type="warning" text="폐기" /> (`LatticeObject`). 이 메서드를 씁니다.

### setDescription

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `setDescription(context, text)` 를 씁니다.

설명을 바꿉니다. 저장은 [update](#update) 가 합니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.setDescription(context, text)` | `text`: 새 설명 | `void`. 기본 정보 묶음의 설명만 바꿈 |
| `bo.setDescription(text)` <Badge type="warning" text="폐기" /> | `text`: 새 설명 | `void`. 이 변수로 서버에 간 적이 없으면 `MatrixException` |

```java
bo.setDescription(context, "설명");
bo.update(context);
```

### setOwner

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `setOwner(context, owner)` 를 씁니다.

소유자를 바꿉니다. 저장은 [update](#update) 가 합니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.setOwner(context, owner)` | `owner`: 새 소유자 이름 | `void`. 기본 정보 묶음의 소유자만 바꿈 |
| `bo.setOwner(context, user)` | `user`: 새 소유자 (`User`). `getName()` 만 씀 | `void` |
| `bo.setOwner(owner)` <Badge type="warning" text="폐기" /> | `owner`: 새 소유자 이름 | `void`. 이 변수로 서버에 간 적이 없으면 `MatrixException` |
| `bo.setOwner(user)` <Badge type="warning" text="폐기" /> | `user`: 새 소유자 (`User`) | `void`. 위와 같음 |

- `DomainObject.setOwner` 도 이 메서드 뒤 `update(context)` 로 저장합니다 ([setOwner](/jpo/api/domain-object#setowner)).

### setPolicy

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `setPolicy(context, policy)` 를 씁니다.

정책을 바꿉니다. 저장은 [update](#update) 가 합니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.setPolicy(context, policy)` | `policy`: 새 정책 (`Policy`). `new Policy(정책 이름)` | `void`. 기본 정보 묶음의 정책만 바꿈 |
| `bo.setPolicy(policy)` <Badge type="warning" text="폐기" /> | `policy`: 새 정책 (`Policy`) | `void`. 이 변수로 서버에 간 적이 없으면 `MatrixException` |

- OOTB 변환 JPO 는 `setPolicy(context, policy)` 뒤 `update(context)` 로 정책을 바꿉니다. 바뀐 정책에 같은 이름의 상태가 없을 때 서버가 어떻게 하는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- `DomainObject.setPolicy` 는 이 메서드 대신 [change](#change) 로 정책을 바꿉니다 ([setPolicy](/jpo/api/domain-object#setpolicy)).

### update

기본 정보 묶음을 서버에 저장합니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.update(context)` | 없음 | `void` |

- `setDescription(context, ...)`, `setOwner(context, ...)`, `setPolicy(context, ...)` 로 바꾼 값을 보냅니다. 묶음을 읽거나 바꾼 적이 없으면 아무것도 하지 않습니다.
- `setAttributeValue`, `setAttributes`, `change` 는 바로 저장되므로 필요 없습니다.

### change

타입, 이름, 리비전, vault, 정책을 한 번에 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.change(context, type, name, revision, vault, policy)` | `type`, `name`, `revision`, `vault`, `policy`: 바꾼 뒤의 값. 바꾸지 않을 것도 지금 값을 넘김 | `BusinessObject`. 서버가 돌려준 값으로 새로 만든 변수. 이 변수의 칸은 바뀌지 않음 |

- 바꾸지 않을 값에 `null` 이나 `""` 를 넘길 때의 동작은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />. `DomainObject` 의 `setName`, `setPolicy`, `setVault` 는 바꾸지 않을 값에 지금 값을 넘깁니다 ([setName](/jpo/api/domain-object#setname)).
- 다른 형태: `bo.change(context, visuals, type, name, revision, vault, policy)`. `visuals` 가 `null` 이면 위 형태와 같습니다.

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `setAttributeValue(Context, String, String)` 은 `new AttributeList(1)` 에 `new Attribute(new AttributeType(name), value)` 를 담아 `setAttributes`. `setAttributes(Context, AttributeList)` 는 항목마다 `getName()`, `getValue()`, `getValueList()` 등으로 `bosAttrLiteSt` 를 만들어 `bosBusinessObject.setAttributeValues(session, id, ...)` 한 번. `setDescription`, `setOwner`, `setPolicy` 의 context 형태는 `_basics` 가 `null` 이면 `getBasics(context)` 뒤 `description`, `owner` (`User` 는 `getName()`), `policy` (`Policy.getName()`) 칸만 바꿈. context 없는 형태는 `_context` 가 `null` 이면 `MatrixException`. `update(Context)` 는 `_basics` 가 있을 때만 `bosBusinessObject.update(session, id, _basics)`. `change(Context, String×5)` → `change(context, null, ...)` → `bosBusinessObject.change(session, id, visuals, type, name, revision, vault, policy, byte[])` 의 결과로 `new BusinessObject(...)` 를 돌려주고 이 변수의 칸은 건드리지 않음. xerinfra.jar `DomainObject.setDescription`, `setOwner` 는 이 메서드 뒤 `update(context)`, `setName`, `setPolicy`, `setVault` 는 `change` 에 나머지 지금 값 ([값 수정](/jpo/api/domain-object#값-수정) 근거). OOTB 예: emxControlledFolderBase_mxJPO.java:559 (`setAttributeValue`), emxCompanyBase_mxJPO.java:3461 (`setAttributes`), emxRouteTemplateBase_mxJPO.java:1683-1685 (`setDescription`, `setAttributes` 뒤 `update`), emxPartFamilyConversionBase_mxJPO.java:315-316 (`setPolicy` 뒤 `update`), emxCPDCountryBase_mxJPO.java:270 (`change`)
:::

## 만들기, 리비전, 복제

새 객체, 새 리비전, 복사본을 만드는 메서드입니다. 데이터를 바꿉니다. `DomainObject` 로 같은 일을 하는 방법은 [생성](/jpo/api/write#생성) 에 있습니다.

### create

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `DomainObject.createObject(context, type, name, revision, policy, vault)` 를 씁니다 ([createObject](/jpo/api/domain-object#createobject)). `BusinessObject` 에서 폐기되지 않은 것은 `create(context, createParams)` 와 `BusinessObject.make(context, createParams)` 뿐입니다.

새 객체를 만듭니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.create(context, policy)` <Badge type="warning" text="폐기" /> | `policy`: 정책 이름. 타입, 이름, 리비전, vault 는 생성자로 넣은 칸을 씀 | `void`. 만든 뒤 이 변수의 id, 타입, 이름, 리비전, vault 칸이 새 객체의 값으로 바뀜 |
| `bo.create(context, createParams)` | `createParams`: `CreateParameters`. 비어 있는 타입, 이름, 리비전, vault 는 이 변수의 칸으로 채움 | `void`. 위와 같음 |
| `BusinessObject.make(context, createParams)` | `createParams`: `CreateParameters` | 만든 `BusinessObject` |

- 만든 객체의 id 는 `bo.getObjectId()` 로 꺼냅니다.
- `DomainObject.createObject` 는 비어 있는 이름, 정책, 리비전, vault 를 기본값으로 채운 뒤 이 메서드를 부릅니다.
- 다른 형태: `Visuals`, `AttributeList`, `BusinessInterfaceList` 같은 인자를 더 받는 폐기 형태 9 개. OOTB JPO 는 `create(context, policy)` 만 씁니다.

```java
BusinessObject bo = new BusinessObject(typePart, "P-0001", "A", context.getVault().getName());
bo.create(context, policy);
String newId = bo.getObjectId();
```

### revise

다음 리비전을 만듭니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.revise(context, newRev, vault)` | `newRev`: 새 리비전 문자열. 보통 [getNextSequence](#getnextsequence) 결과. `vault`: 새 리비전의 vault | `BusinessObject`. 새 리비전 (서버가 돌려준 값으로 만든 변수) |
| `bo.revise(context, visuals, newRev, vault, inheritFiles)` | `visuals`: `null` 이면 됨. `inheritFiles`: `true` 면 파일을 새 리비전으로 이어받음. 위 형태는 `true` | 위와 같음 |

- `DomainObject` 의 [reviseObject](/jpo/api/domain-object#reviseobject) 가 마지막 리비전을 찾아 다음 리비전 문자열을 구한 뒤 이 메서드를 부릅니다. 보통 그쪽을 씁니다.
- 다른 형태: `Visuals`, physical id, `BusinessObject`, `ReviseParameters` 등을 받는 인스턴스 형태 (하나만 폐기) 와 여러 객체의 리비전을 한 번에 만드는 static 형태 (`BatchCloneReviseInputs` 를 받는 것 말고는 폐기). OOTB JPO 는 주로 위 첫 형태를 씁니다. 둘째 형태, physical id 를 더 받는 7 개 인자 형태, static `revise(context, BatchCloneReviseInputs)` 를 쓰는 곳도 한 곳씩 있습니다.

### getNextSequence

다음 리비전 문자열을 받습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getNextSequence(context)` | 없음 | `String`. 정책의 리비전 순서에서 이 객체의 리비전 다음 값 |

- 서버의 `nextMinorSequence` 를 부릅니다. `DomainObject.reviseObject` 는 마지막 리비전에서 이 값을 구합니다.

### getRevisions, getPreviousRevision, getNextRevision

같은 객체의 리비전을 찾습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getRevisions(context)` | 없음 | `matrix.db.BusinessObjectList`. 이 객체의 리비전들. `DomainObject` 는 첫 요소를 첫 리비전, 마지막 요소를 마지막 리비전으로 씀 |
| `bo.getPreviousRevision(context)` | 없음 | `BusinessObject`. 앞 리비전 |
| `bo.getNextRevision(context)` | 없음 | `BusinessObject`. 다음 리비전 |

- 앞뒤 리비전 메서드는 서버가 준 값으로 늘 새 변수를 만들어 돌려주므로 `null` 이 오지 않습니다. 앞이나 뒤 리비전이 없을 때 돌려받는 변수의 값은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 첫 리비전, 마지막 리비전은 `DomainObject` 의 [getLastRevision](/jpo/api/domain-object#getlastrevision) 등이 간단합니다.
- 다른 형태: 셋 다 `Visuals` 를 더 받는 형태가 있습니다.

### clone

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `DomainObject.cloneObject` 를 씁니다 ([cloneObject](/jpo/api/domain-object#cloneobject)).

복사본을 만듭니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.clone(context, newName, newRev, vault)` <Badge type="warning" text="폐기" /> | `newName`: 복사본 이름. `newRev`: 복사본 리비전. `vault`: 복사본 vault | `BusinessObject`. 복사본. 파일은 복사하고 이력은 복사하지 않음 |
| `bo.clone(context, cloneParams)` | `cloneParams`: `CloneParameters` | `BusinessObject`. 복사본 |

- 다른 형태: `Visuals` 와 파일, 이력 복사 여부 같은 인자를 더 받는 폐기 형태 10 개, `CloneParameters` 와 `GlobalCloneReviseParameters` 를 받는 형태, 여러 객체를 한 번에 복사하는 static 형태 9 개 (`BatchCloneReviseInputs` 를 받는 것 말고는 폐기).

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `create(Context, String)` → `create(context, policy, null)` → `new CreateParameters().setPolicy(policy).setVisuals(visuals)` 로 `create(Context, CreateParameters)`: 매개변수의 타입, 이름, 리비전, vault 가 비었으면 이 변수의 칸으로 채우고 `bosBusinessObject.createWith(session, ...)`, 결과의 type, name, revision, vault, objectid 를 칸에 넣음. `make` 는 `new BusinessObject().create(context, params)`. `revise(Context, String, String)` → `revise(context, null, newRev, vault)` → `revise(..., true)` → `ReviseParameters.getParams().setNewRev().setNewVault().setPhysicalId("").setMajorId("").setInheritFiles(b)` 로 `bosBusinessObject.revise(session, id, visuals, ...)`, 결과로 `new BusinessObject(...)`. `getNextSequence` 는 `bosBusinessObject.nextMinorSequence(session, id)`. `getRevisions` 는 `bosBusinessObject.revisions`, `getPreviousRevision` / `getNextRevision` 은 `previousRevision` / `nextRevision` 결과로 늘 `new BusinessObject(...)`. `clone(Context, String, String, String)` → `clone(context, null, ...)` → `(..., true)` → `(..., true, false)` → `CloneParameters.setCopyFiles(true).setCopyHistory(false)` 로 `clone(Context, CloneParameters, GlobalCloneReviseParameters)`. 폐기 표시: `create` 11 개 가운데 `(Context, CreateParameters)` 를 뺀 10 개 (`make` 는 폐기 아님), 인스턴스 `clone` 13 개 가운데 `(Context, CloneParameters)`, `(Context, CloneParameters, GlobalCloneReviseParameters)` 를 뺀 11 개, static `clone`, `revise` 는 `BatchCloneReviseInputs` 를 받는 형태를 뺀 전부. xerinfra.jar `DomainObject.createObject` 는 기본값을 채운 뒤 `create`, `reviseObject` 는 `getLastRevision` → `getNextSequence` → `revise` ([생성](/jpo/api/write#생성) 근거). OOTB 예: emxClassificationBase_mxJPO.java:161 (`create(context, policy)`), emxChangeBase_mxJPO.java:4208 (`revise(context, nextRev, vault)`), ENOProductSpecificationUIBase_mxJPO.java:267 (`getNextSequence`), emxControlledFolderBase_mxJPO.java:329 (`getRevisions`), emxWorkspaceFolderBase_mxJPO.java:2236 (`clone`)
:::

## 연결

관계를 만들고, 끊고, 연결된 객체를 펼치는 메서드입니다. 방향 표기 `A → B` 는 A 가 from 쪽, B 가 to 쪽이라는 뜻입니다 ([관계의 방향](/jpo/api/#_3-관계에는-방향이-있습니다)). 두 객체를 잇는 기본 방법은 [연결](/jpo/api/write#연결) 에 있습니다.

### connect

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `DomainRelationship.connect(context, from, rel, to)` 를 씁니다 ([연결](/jpo/api/write#연결)). `BusinessObject` 에서 폐기되지 않은 형태는 `connect(context, connectParams)` 뿐입니다.

이 객체와 다른 객체 사이에 관계를 만듭니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.connect(context, relType, isFrom, other)` <Badge type="warning" text="폐기" /> | `relType`: `new RelationshipType(관계 이름)`. `isFrom`: `true` 면 이 객체를 from 쪽에 둠 (`bo → other`), `false` 면 `other → bo`. `other`: 상대 객체. id 칸이 채워져 있어야 함 | `matrix.db.Relationship`. 만든 관계. 관계 id 는 `getName()` |
| `bo.connect(context, connectParams)` | `connectParams`: `ConnectParameters` (`setRelType`, `setFrom`, `setTarget` 으로 관계 이름, 방향, 상대 id 를 넣음) | `Relationship`. 만든 관계 |

- 상대 객체는 `getObjectId()` (context 없는 형태) 로 id 를 꺼내 넘깁니다. 타입, 이름, 리비전, vault 로 만든 상대는 먼저 [open](#open) 합니다.
- `DomainRelationship.connect(context, from, rel, to)` 는 안에서 `from.connect(context, new RelationshipType(rel), true, to)` 를 부릅니다.
- 다른 형태: `Visuals`, `AttributeList`, `BusinessInterfaceList` 등을 함께 받는 폐기 형태 7 개.

```java
BusinessObject parent = new BusinessObject(parentId);
Relationship rel = parent.connect(context, new RelationshipType(relStructure), true, new BusinessObject(childId));
String relId = rel.getName();
```

### disconnect

관계를 끊습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.disconnect(context, relType, isFrom, other)` | `relType`, `isFrom`, `other`: [connect](#connect) 와 같음 | `void` |
| `bo.disconnect(context, rel)` | `rel`: 끊을 관계 (`Relationship`). 관계 id 를 넣은 `new Relationship(relId)` | `void` |

- 첫 형태는 관계 종류, 방향, 상대 id 를 서버에 넘깁니다. 같은 상대와 같은 관계가 여럿일 때 무엇이 끊기는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 관계 id 를 알면 `DomainRelationship.disconnect(context, relId)` 를 씁니다 ([연결 끊기](/jpo/api/delete#연결-끊기)).

### getExpansionIterator

<Badge type="warning" text="폐기" /> 붙은 형태 대신 `DomainObject.getRelatedObjects` 를 씁니다 ([getRelatedObjects](/jpo/api/domain-object#getrelatedobjects)). 폐기되지 않은 형태는 `getExpansionIterator(context, expandParams)` 뿐입니다.

연결된 객체를 한 행씩 읽는 반복자를 받습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getExpansionIterator(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, limit, checkHidden, preventDuplicates, pageSize, isList)` <Badge type="warning" text="폐기" /> | `relPattern`, `typePattern`, `objectSelects`, `relSelects`, `getTo`, `getFrom`, `level`, `objectWhere`, `relWhere`, `limit`: `getRelatedObjects` 와 같은 뜻 (`level`, `limit` 는 `short`). `checkHidden`, `preventDuplicates`, `pageSize`, `isList`: `ExpandParams` 의 같은 이름 setter 로 넘김. OOTB 는 대부분 `false`, `false`, `100`, `false` | `matrix.db.ExpansionIterator`. 행마다 `RelationshipWithSelect` |
| `bo.getExpansionIterator(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, limit, checkHidden, preventDuplicates, pageSize)` <Badge type="warning" text="폐기" /> | 15 개 인자 형태에서 `isList` 를 뺀 것 (`isList` 는 `true`) | 위와 같음 |
| `bo.getExpansionIterator(context, expandParams)` | `expandParams`: `ExpandParams`. id 는 이 변수의 `getObjectId()` 로 채움 | 위와 같음 |

- OOTB 는 트랜잭션 안에서 부르고 결과를 바로 `FrameworkUtil.toMapList(iterator, (short) 0, null, null, null, null)` 로 `MapList` 로 바꿉니다. 이 메서드가 끝까지 읽은 뒤 반복자를 닫습니다. 트랜잭션 없이 읽을 때의 동작은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- `expandParams` 형태는 id 칸이 비어 있으면 id 가 `null` 로 넘어갑니다. 타입, 이름, 리비전, vault 로 만든 객체는 먼저 [open](#open) 합니다.
- 다른 형태: 인자를 더 받는 폐기 형태 5 개 (`fixedPoints`, `substituteIndxName`, `endObjWhere`, `derivedTypes`, `filters` 를 차례로 더함).

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `connect(Context, RelationshipType, boolean, BusinessObject)` → `connect(context, null, ...)` → `ConnectParameters` 에 `setRelType(relType.getName())`, `setFrom(isFrom)`, `setTarget(other.getObjectId())` 를 넣어 `connect(Context, ConnectParameters)`: `bosBusinessObject.connectWith(session, getObjectId(context), ...)` 결과로 `new Relationship(this, params.getFrom(), ...)`. `disconnect(Context, RelationshipType, boolean, BusinessObject)` 는 `bosBusinessObject.disconnect(session, id, relType.getName(), isFrom, other.getObjectId())`, `disconnect(Context, Relationship)` 은 `disconnectRelID(session, id, rel.getName())`. 폐기 표시: `connect` 는 `(Context, ConnectParameters)` 를 뺀 8 개. `getExpansionIterator` 14 개 인자 → 15 개 인자 (`isList` 에 `true`) → ... → 20 개 인자: `ExpandParams.getParams()` 에 `setId(getObjectId(context))`, `setRelPattern`, `setTypePattern`, `setGetTo`, `setGetFrom`, `setRecurse(level)`, `setObjWhere`, `setRelWhere`, `setEndObjWhere`, `setLimit`, `setCheckHidden`, `setPreventDuplicates`, `setSubstituteIndxName`, `setDerivedTypes`, `setBusSelects`, `setRelSelects`, `setPageSize`, `setFixedPoints`, `setIsList`, `setFilters` 뒤 `getExpansionIterator(Context, ExpandParams)`: `setId(getObjectId())` 뒤 `params.exec(context)`. xerinfra.jar `FrameworkUtil.toMapList(ExpansionIterator, short, Pattern, Pattern, Map, String)` 은 `hasNext` / `next` 로 모두 읽어 `MapList` 를 만든 뒤 `close()` (예외일 때도). `DomainRelationship.connect(context, from, relType, to)` 는 `from.connect(context, relType, true, to)` ([연결](/jpo/api/domain-object#연결) 근거). OOTB 예: emxClassificationBase_mxJPO.java:178 (`connect(context, new RelationshipType(...), true, 객체)`), emxBusinessUnitBase_mxJPO.java:326 (`false`), emxCommonMemberRelationshipBase_mxJPO.java:93 (`disconnect`), emxECPartBase_mxJPO.java:1861-1883 (`startTransaction` 안에서 `toMapList(getExpansionIterator(...), (short) 0, null, null, null, null)`)
:::

## 권한

로그인 사용자의 권한을 확인하고, 권한을 위임 (grant) 하거나 거두는 메서드입니다. 권한 이름으로 확인하는 방법과 소유권 공유는 [소유권 공유, 접근 권한](/jpo/api/util/access) 에 있습니다.

### checkAccess

로그인 사용자 (context 의 사용자) 가 이 객체에 그 권한을 가졌는지 봅니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.checkAccess(context, accessType)` | `accessType`: 권한 번호 (`short`). `matrix.db.AccessConstants` 상수를 `(short)` 로 바꿔 넘김 | `boolean`. 가졌으면 `true` |

| 상수 | 값 | 상수 | 값 |
| --- | --- | --- | --- |
| `cRead` | 0 | `cChangeOwner` | 9 |
| `cModify` | 1 | `cPromote` | 11 |
| `cDelete` | 2 | `cRevise` | 17 |
| `cCheckout` | 3 | `cFromConnect` | 22 |
| `cCheckin` | 4 | `cToConnect` | 23 |
| `cLock` | 5 | `cShow` | 31 |

```java
boolean canModify = bo.checkAccess(context, (short) AccessConstants.cModify);
```

- 권한 이름으로 묻는 [FrameworkUtil.hasAccess](/jpo/api/util/access#로그인-사용자의-권한-확인) 가 읽기 쉽습니다.

### getAccessMask

로그인 사용자의 권한을 한 번에 받습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getAccessMask(context)` | 없음 | `matrix.db.Access`. 권한마다 `hasReadAccess()`, `hasModifyAccess()`, `hasPromoteAccess()` 같은 `boolean` 메서드 |
| `bo.getAccessMask(context, value)` | `value`: 서버에 그대로 넘기는 문자열. 위 형태는 `""` | `Access` |

- 서버에 사용자 이름 (`context.getUser()`) 을 함께 넘깁니다.
- `value` 의 뜻은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.

```java
Access access = bo.getAccessMask(context);
boolean canRead = access.hasReadAccess();
```

### grantAccessRights

여러 객체에 권한을 위임 (grant) 합니다. 데이터를 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `BusinessObject.grantAccessRights(context, objects, access)` | `objects`: 대상 객체 목록 (`BusinessObjectList`). `access`: 줄 권한 (`Access`). 받는 사람은 `setUser(이름)`, 권한은 `setAllAccess(true)`, `setReadAccess(true)` 같은 setter 로 넣음 | `void` |
| `BusinessObject.grantAccessRights(context, objects, accessList)` | `accessList`: 줄 권한 여러 개 (`AccessList`) | `void` |

- 주는 사람 (grantor) 은 인자로 넘기지 않습니다. OOTB 는 `ContextUtil.pushContext(context, DomainConstants.PERSON_WORKSPACE_ACCESS_GRANTOR, null, null)` 로 사용자를 바꾼 뒤 부르고, xerinfra.jar `AccessUtil.grantAccess` 도 grantor 로 `pushContext` 한 뒤 부릅니다.
- `objects` 의 객체는 id 를 `getObjectId()` (context 없는 형태) 로 꺼냅니다. 타입, 이름, 리비전, vault 로 만든 객체는 먼저 [open](#open) 합니다. [revokeAccessRights](#revokeaccessrights) 도 같습니다.

```java
Access access = new Access();
access.setUser(personName);
access.setReadAccess(true);
BusinessObjectList objects = new BusinessObjectList();
objects.add(new BusinessObject(objectId));
ContextUtil.pushContext(context, DomainConstants.PERSON_WORKSPACE_ACCESS_GRANTOR, null, null);
try {
    BusinessObject.grantAccessRights(context, objects, access);
} finally {
    ContextUtil.popContext(context);
}
```

### revokeAccessRights

위임한 권한을 거둡니다. 데이터를 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `BusinessObject.revokeAccessRights(context, objects)` | `objects`: 대상 객체 목록 (`BusinessObjectList`) | `void`. 서버의 `revokeAll` |
| `BusinessObject.revokeAccessRights(context, objects, accessList)` | `accessList`: 거둘 권한 (`AccessList`). OOTB 는 줄 때 쓴 `Access` 를 담아 넘김 | `void`. 서버의 `revokeAccesses` |
| `BusinessObject.revokeAccessRights(context, objects, names)` | `names`: 이름 목록 (`StringList`) | `void`. 서버의 `revoke` |

- 첫 형태가 그 객체들의 grant 를 모두 거두는지, 셋째 형태의 이름이 grantor 인지 grantee 인지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 객체 하나에서 grantor, grantee 로 거두려면 `DomainObject` 의 [revokeAccess](/jpo/api/domain-object#revokeaccess) 를 씁니다.

### getGrantees

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getGrantees(context)` | 없음 | `StringList`. 이 객체에 grant 를 받은 사용자 이름 |
| `bo.getAccessForGrantor(context, grantor)` | `grantor`: 준 사람 이름 | `matrix.db.AccessList`. 그 사람이 준 권한 (`Access`) 목록 |

- `getAccessForGrantor` 는 id 를 `getObjectId()` (context 없는 형태) 로 꺼냅니다. 타입, 이름, 리비전, vault 로 만든 객체는 먼저 [open](#open) 합니다.

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `checkAccess(Context, short)` 는 `bosBusinessObject.checkAccess(session, getObjectId(context), short)`. `getAccessMask(Context)` → `getAccessMask(context, "")` → `bosBusinessObject.getAccessMask(session, id, context.getUser(), value)` 로 `new Access(..., context.getUser())`. `AccessConstants`: `cRead` 0, `cModify` 1, `cDelete` 2, `cCheckout` 3, `cCheckin` 4, `cLock` 5, `cChangeOwner` 9, `cPromote` 11, `cRevise` 17, `cFromConnect` 22, `cToConnect` 23, `cShow` 31 (`int` 상수). `Access` 에는 `has...Access()` 가 55 개. `grantAccessRights(Context, BusinessObjectList, Access)` 는 `new AccessList(access)` 로 `bosBusinessObject.grant(session, objects.getObjectIds(), ...)`. `BusinessObjectList.getObjectIds()` 는 요소마다 `getObjectId()`. `revokeAccessRights` 는 인자에 따라 `revokeAll(session, ids)`, `revoke(session, ids, names)`, `revokeAccesses(session, ids, ...)`. `getGrantees` 는 `bosBusinessObject.getGrantees(session, getObjectId(context))`, `getAccessForGrantor` 는 `getAccessForGrantor(session, grantor, getObjectId())`. xerinfra.jar `AccessUtil.grantAccess` 는 grantor 가 있으면 `pushContext(context, grantor, null, vault)` 뒤 `grantAccessRights` ([위임한 권한 거두기](/jpo/api/util/access#위임한-권한-거두기) 근거). OOTB 예: emxAssessmentBase_mxJPO.java:1174 (`checkAccess(context, (short) AccessConstants.cModify)`), ENOVirtualIntermediateBase_mxJPO.java:59 (`getAccessMask(context).hasReadAccess()`), emxECOBase_mxJPO.java:10268-10275 (`setAllAccess`, `setUser`, `pushContext` 뒤 `grantAccessRights`), emxECOBase_mxJPO.java:10398-10401 (`AccessList` 로 `revokeAccessRights`), emxRouteBase_mxJPO.java:5095 (`getGrantees`)
:::

## 잠금

객체를 잠그고 푸는 메서드입니다. 데이터를 바꿉니다.

### lock, unlock

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.lock(context)` | 없음 | `void`. 서버에서 잠근 뒤 기본 정보 묶음의 잠김 값을 `true` 로 둠 |
| `bo.unlock(context)` | 없음 | `void`. 서버에서 푼 뒤 `false` 로 둠 |

### isLocked, getLocker

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.isLocked(context)` | 없음 | `boolean`. 잠겨 있으면 `true` |
| `bo.getLocker(context)` | 없음 | `matrix.db.User` (`Person`). 잠근 사람. 이름은 `getName()` |

- 둘 다 기본 정보 묶음에서 읽습니다. 처음 읽은 뒤 다른 곳에서 잠기거나 풀린 것은 [close](#close) 하고 다시 읽어야 보입니다.
- 잠기지 않았을 때 `getLocker` 의 이름이 무엇인지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `lock` / `unlock` 은 `bosBusinessObject.lock` / `unlock(session, getObjectId(context))` 뒤 `_basics` 가 없으면 `getBasics(context)`, `isLocked` 칸을 `true` / `false`. `isLocked`, `getLocker` 는 `_basics` 가 없으면 `getBasics(context)` 뒤 `isLocked`, `new Person(locker)`. OOTB 예: emxDnDBase_mxJPO.java:370 (`lock`), emxECRBase_mxJPO.java:5673 (`unlock`)
:::

## 파일

객체에 체크인된 파일을 읽는 메서드입니다. 파일을 넣는 `checkinFromServer` 는 [DomainObject 메서드 사양](/jpo/api/domain-object#checkinfromserver) 에 있습니다.

### getFiles

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.getFiles(context)` | 없음 | `matrix.db.FileList`. 모든 포맷의 파일. 파일마다 `getName()`, `getFormat()` |
| `bo.getFiles(context, format)` | `format`: 포맷 이름. 대소문자까지 같아야 함 | `FileList`. 그 포맷의 파일만 |

```java
for (matrix.db.File file : bo.getFiles(context, DomainConstants.FORMAT_GENERIC)) {
    String fileName = file.getName();
}
```

### checkoutFiles

파일을 서버의 폴더로 내려받습니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.checkoutFiles(context, lock, format, files, directory)` | `lock`: 서버에 넘기는 `boolean`. OOTB 는 `false`. `format`: 포맷 이름. `files`: 내려받을 파일 (`FileList`). 이름만 씀. `directory`: 서버의 폴더. OOTB 는 `context.createWorkspace()` | `void` |

- `lock` 이 `true` 일 때 객체가 잠기는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.

### checkoutFile

<Badge type="warning" text="폐기" /> 대신 [checkoutFiles](#checkoutfiles) 를 씁니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.checkoutFile(context, lock, format, fileName, directory)` <Badge type="warning" text="폐기" /> | `fileName`: 파일 이름 하나. 나머지는 `checkoutFiles` 와 같음 | `void`. FCS 를 쓰는 store 가 아니면 `"File checkout is not supported on non-fcs stores"` `MatrixException` |

- 다른 형태: 폴더 대신 `OutputStream` 을 받는 폐기 형태.

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `getFiles(Context)` → `getFiles(context, null)`: `bosBusinessObject.files(session, id)` 를 펼쳐 포맷이 `null` 이거나 `format.equals(file.getFormat())` 인 것만 `FileList` 로. `checkoutFiles` 는 `allocBusinessObjectFile(session, id).checkoutToServer(lock, format, files.getNames(), directory)` 뒤 해제. `checkoutFile` 은 `FcsSupport.isCheckoutEligible` 이 `false` 면 `MatrixException`, 아니면 `FcsSupport.fcsCheckout`. OOTB 예: emxCommonDocumentBase_mxJPO.java:3181-3188 (`context.createWorkspace()` 에 `checkoutFiles(context, false, ...)`), emxCPNPDFUtilBase_mxJPO.java:909 (`getFiles`)
:::

## 삭제

### remove

객체를 지웁니다. 데이터를 바꿉니다.

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.remove(context)` | 없음 | `void`. `remove(context, false)` 와 같음 |
| `bo.remove(context, flag)` | `flag`: 서버에 그대로 넘기는 `boolean` | `void` |
| `BusinessObject.remove(context, ids)` | `ids`: 지울 객체 id 배열 (`String[]`) | `String[]`. 서버가 돌려준 id 배열 |

- `flag` 의 뜻과 static 형태가 돌려주는 id 가 무엇인지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- `DomainObject.deleteObject` 가 객체 하나를 지울 때 `remove(context)` 를 부릅니다. 트랜잭션과 함께 쓰는 법은 [객체 삭제](/jpo/api/delete#객체-삭제) 에 있습니다.
- 다른 형태: `BusinessObject.remove(context, ids, flag)`, `BusinessObject.remove(context, ids, flag1, flag2)`.

::: info 근거
eMatrixServletRMI.jar `BusinessObject` 바이트코드. `remove(Context)` → `remove(context, false)` → `bosBusinessObject.Remove(session, getObjectId(context), flag)`. static `remove(Context, String[])` → `(..., false)` → `(..., false, false)` → `bosInterface.removeLatticeObjects(session, ids, flag1, flag2)` 의 `objects`. xerinfra.jar `DomainObject.deleteObject` 는 지울 목록이 하나면 `remove(context)` ([삭제](/jpo/api/domain-object#삭제) 근거)
:::

## 그 밖에

### toString, equals

| 형태 | 넘기는 값 | 돌려받는 것 |
| --- | --- | --- |
| `bo.toString()` | 없음 | `String`. `타입.이름.리비전`. 비어 있는 칸은 `null` 로 찍힘 |
| `bo.equals(another)` | `another`: 비교할 `BusinessObject` | `boolean`. 아래 규칙 |

- `equals` 는 id, 타입, 이름, 리비전, vault 를 차례로 보면서 **양쪽 모두 값이 있는 칸만** 비교합니다. 다른 칸이 있으면 `false`, 없으면 `true` 입니다.
- 그래서 칸이 빈 객체 (`new BusinessObject()`) 는 어떤 객체와도 같다고 나옵니다. 같은 객체인지는 id 를 직접 비교합니다.
- `bo.equals(null)` 은 `false` 가 아닙니다. 이 객체에 값이 있는 칸이 하나라도 있으면 `NullPointerException`, 모두 비었으면 `true` 입니다.

::: info 근거
eMatrixServletRMI.jar `BusinessObject.toString()` 은 `getTypeName()`, `getName()`, `getRevision()` 을 recipe `\u0001.\u0001.\u0001` 로 이음. `equals(Object)` 는 `instanceof` 검사 없이 `(BusinessObject)` 로 바꿔 `equals(BusinessObject)` 를 부르고, `ClassCastException` 만 `false` 로 돌려줌 (`null` 은 그대로 넘어감). `equals(BusinessObject)` 는 `getObjectId()`, `getTypeName()`, `getName()`, `getRevision()`, `getVault()` 마다 이 객체의 값이 있으면 상대의 같은 칸을 읽어, 상대 값도 있고 다르면 `false`, 끝까지 가면 `true`
:::

## 다루지 않은 메서드

OOTB JPO 에서 거의 쓰지 않거나 다른 페이지의 메서드로 대신하는 것은 이름만 남깁니다.

::: details 이름 목록
- 상태: `promote`, `demote` ([promote, demote](/jpo/api/domain-object#promote-demote)), `enablePromotionToState`, `disablePromotionToState`, `overridePromotionRights`, `approveSignature`, `rejectSignature`, `ignoreSignature`, `unsignSignature`, `getSignatures`, `schedule`, `current`, `actualDate`, `startDate`, `endDate`, `duration`
- 관계: `expandSelect` (폐기 6 개. [getRelatedObjects](/jpo/api/domain-object#getrelatedobjects) 로 대신), `expand`, `expandTable`, `expandIntoStructuredSet`, `expandIntoStructuredSetSort`, `getToRelationship`, `getFromRelationship`, `getAllRelationship`, `dropConnect`
- 리비전, 복제: `createAsRevision`, `createAsComposee`, `addAsMajorRevision`, `addAsMinorRevision`, `insertRevisionBefore`, `removeRevisionFromChain`, `getNextMajorSequence`, `cloneUnderComposer`
- 소유권: `setAltOwner1`, `setAltOwner2`, `setOrganizationOwner`, `setProjectOwner`, `setOwnership`, `getAltOwner1`, `getAltOwner2`, `getOrganizationOwner`, `getProjectOwner`, `getAccessAll`, `getAccessForGrantKey`, `getAccessForGrantee`, `getAccessForGranteeGrantor`, `getGrantors`, `getAccessRights`, `hasMultipleGrants`
- 파일: `checkinFile` (폐기), `checkinFromServer` ([DomainObject](/jpo/api/domain-object#checkinfromserver)), `checkoutFilesForView`, `getFormats`, `getDefaultFormat`, `openForView`, `getAsynchronousStatus`, `checkinVcConnection`, `checkoutVcConnection`, `getVc...Info` 계열
- 그 밖에: `getBasics`, `getBusinessType`, `getPolicy2`, `getCreated`, `getModified`, `setVault`, `reserve`, `unreserve`, `lockForUpdate`, `getHistory`, `getFilteredHistory`, `getAttributesWithUnits`, `unsetAttributes`, `addBusinessInterface`, `removeBusinessInterface`, `getBusinessInterfaces`, `getMethods`, `getForms`, `getIcon`, `getImage`, `hasImage`, `getImageName`, `setUpdateStamp`, `checkCEStamp`, `updateCEStamp`, `getDeletedBusinessObjects`, `removeGetAllObjects`, `isFcsEnabled`
:::

## 샘플 JPO

[XX_BusinessObjectApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_BusinessObjectApi_mxJPO.java) 에 이 페이지의 메서드를 메서드별로 담았습니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 돌려주는 값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getBasics` | `objectId` | `Map` (`type`, `name`, `revision`, `vault`, `policy`, `owner`, `description`) | [open](#open) 뒤 칸 읽기, [기본 정보](#기본-정보), `finally` 에서 [close](#close) |
| `findPartId` | `name`, `revision` | `String` (객체 id. 없으면 `""`) | 네 인자 생성자, [exists](#exists), [getObjectId](#getobjectid) |
| `getValues` | `objectId` | `Map` (`name`, `current`, `status`) | [select](#select) 결과에서 이름으로 꺼내기 |
| `getValuesOfMany` | `objectIds` (쉼표로 이은 id) | `MapList` (객체마다 `id`, `name`, `current`) | 폐기되지 않은 [getSelectBusinessObjectData](#getselectbusinessobjectdata) 형태 |
| `updateDescription` | `objectId`, `description` | 없음 | [setDescription](#setdescription) 뒤 [update](#update) |
| `updateStatus` | `objectId`, `status` | `String` (저장 뒤 다시 읽은 값) | [setAttributeValue](#setattributevalue), [getAttributeValues](#getattributevalues) |
| `getAccess` | `objectId` | `Map` (`modify`, `read`, `promote`) | [checkAccess](#checkaccess), [getAccessMask](#getaccessmask) |
| `getStates` | `objectId` | `Map` (`states`, `current`) | [getStates](#getstates) |

- 부르는 법은 [불러 보기](/jpo/api/#불러-보기) 와 같습니다. 프로그램 이름은 `XX_BusinessObjectApi` 입니다.
- 새 코드에서 값을 읽을 때는 `DomainObject` 의 `getInfo` 가 결과를 `Map` 으로 줘서 간단합니다. 이 샘플은 `BusinessObject` 메서드를 직접 쓰는 OOTB 코드를 읽거나 고칠 때 참고합니다.

::: details XX_BusinessObjectApi_mxJPO.java

<<< @/../JPOSample/XX_BusinessObjectApi_mxJPO.java

:::

::: warning
샘플의 타입, 속성 (`type_MyPart`, `attribute_MyStatus`) 은 예시 이름입니다. 실제 스키마의 심볼릭 이름으로 바꿔야 합니다. `updateDescription`, `updateStatus` 는 데이터를 바꿉니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::
