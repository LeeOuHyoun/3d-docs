# 스키마 이름, 타입·정책·속성 정보 <Badge type="info" text="원본 분석" />

심볼릭 이름과 실제 이름을 서로 바꾸고, 객체 없이 타입, 정책, 속성 같은 관리 객체의 정보를 읽는 메서드입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다.

샘플: [XX_UtilSchema_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilSchema_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 심볼릭 이름을 실제 이름으로 | [`PropertyUtil.getSchemaProperty(context, "type_MyPart")`](#실제-이름으로-바꾸기) |
| 실제 이름을 심볼릭 이름으로 | [`FrameworkUtil.getAliasForAdmin(context, "type", type, true)`](#심볼릭-이름으로-바꾸기) |
| 심볼릭 상태 이름을 실제 상태 이름으로 | [`PropertyUtil.getSchemaProperty(context, "policy", policy, "state_Release")`](#실제-상태-이름으로-바꾸기) |
| 실제 상태 이름을 심볼릭 상태 이름으로 | [`FrameworkUtil.reverseLookupStateName(context, policy, current)`](#심볼릭-상태-이름으로-바꾸기) |
| 타입, 정책 같은 관리 객체의 property 읽기 | [`PropertyUtil.getAdminProperty(context, "type", typePart, "MyVersioning")`](#관리-객체의-property) |
| 관리 객체의 property 쓰기, 지우기 | [`PropertyUtil.setAdminProperty`, `PropertyUtil.removeAdminProperty`](#관리-객체의-property) |
| 타입 이름만으로 상속 관계 확인 | [`mxType.isOfParentType(context, type, typePart)`](#상속-관계-확인) |
| 타입의 맨 위 타입 | [`FrameworkUtil.getBaseType(context, type, null)`](#맨-위-타입) |
| 타입에 쓸 수 있는 정책 목록 | [`mxType.getPolicies(context, typePart, false)`](#정책-목록) |
| 타입의 기본 정책과 첫 리비전 | [`mxType.getDefaultPolicy(context, typeDocument, false)`](#기본-정책) |
| 타입에 정의된 속성 목록 | [`mxType.getAttributes(context, typePart)`](#속성-목록) |
| 타입에 그 속성이 있는지 | [`FrameworkUtil.isAttributeOnType(context, typePart, attrStatus)`](#속성이-있는지) |
| 속성의 범위 값 | [`FrameworkUtil.getRanges(context, attrStatus)`](#범위-값) |
| 속성 값을 읽는 select 만들기 | [`DomainObject.getAttributeSelect(attrStatus)`](#속성-select-만들기) |
| 속성에 단위가 있는지, 저장 단위 | [`UOMUtil.isAssociatedWithDimension`, `UOMUtil.getDBunit`](#단위가-있는-속성) |
| 값을 저장 단위로 바꾸기 | [`UOMUtil.convertToDefaultUnit(context, attr, value, unit)`](#단위가-있는-속성) |
| 객체의 타입, 상태, 리비전, 속성 값 읽고 바꾸기 | [`obj.getInfo` 같은 DomainObject 메서드](#객체의-값-읽고-바꾸기) |

## 심볼릭 이름과 실제 이름

**심볼릭 이름** 은 스키마의 실제 이름을 대신하는 고정된 이름입니다. 실제 이름은 바뀔 수 있어서 코드에는 심볼릭 이름 (`type_MyPart`) 을 적고, 실행할 때 실제 이름 (`My Part`) 으로 바꿉니다. 등록 방법과 배경은 [심볼릭 이름](/jpo/domain-object#심볼릭-이름) 에 있습니다.

### 실제 이름으로 바꾸기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PropertyUtil.getSchemaProperty(context, symbolicName)` | `symbolicName`: 심볼릭 이름 (`type_MyPart`, `relationship_MyPartDocument`, `attribute_MyStatus`, `policy_...`, `role_...`) | `String`. 실제 이름. 등록 안 된 이름이나 `null`, `""` 이면 `""` |

| 호출 | 결과 |
| --- | --- |
| `getSchemaProperty(context, "type_MyPart")` | `My Part` (예시) |
| `getSchemaProperty(context, "type_MyPartt")` (등록 안 된 이름) | `""` |
| `getSchemaProperty(context, null)`, `(context, "")` | `""`. 서버를 호출하지 않음 |

```java
String typePart = PropertyUtil.getSchemaProperty(context, "type_MyPart");
if (typePart.isEmpty()) {
    throw new FrameworkException("type_MyPart is not registered");
}
```

- 처음 호출할 때만 MQL `print program eServiceSchemaVariableMapping.tcl select property[type_MyPart].to dump` 를 실행합니다. 결과 `type My Part` 에서 첫 단어 (관리 객체 종류) 를 뺀 나머지를 반환하고, 서버 메모리의 캐시에 테넌트 (클라우드에서 회사를 나누는 단위. 직접 설치한 서버는 하나) 별로 저장합니다. 다음부터는 캐시의 값을 반환합니다.
- 등록 안 된 이름은 캐시에 저장하지 않습니다. 호출할 때마다 MQL 을 다시 실행하고 늘 `""` 을 반환합니다.
- `""` 을 그대로 전달하면 오류 없이 엉뚱한 결과가 나올 수 있습니다 (`getRelatedObjects` 는 관계 패턴이 비면 모든 관계를 따라감). 위처럼 비었는지 확인합니다.
- 예외를 던지지 않습니다. 안에서 `FrameworkException` 이 나면 스택 트레이스만 출력하고 `""` 을 반환합니다.
- 심볼릭 이름의 등록을 바꿔도 캐시에 저장된 값은 그대로입니다. 바꾼 뒤에는 관리자 메뉴 [Reload Cache](/deploy/#reload-cache) 를 실행합니다. 이 메뉴가 안에서 `PropertyUtil.cacheSymbolicNames(context)` 를 호출해 캐시를 비웁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PropertyUtil.getSchemaProperty(symbolicName)` <Badge type="warning" text="폐기" /> | 폐기. context 를 받지 않아 안에서 context 를 따로 얻어 (`ContextUtil.runInAnonymousContext`) 같은 캐시를 읽음. OOTB JPO 에 이 형태가 아직 많이 남아 있음 |

### 심볼릭 이름으로 바꾸기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.getAliasForAdmin(context, adminType, name, true)` | `adminType`: 관리 객체 종류 (`type`, `relationship`, `attribute`, `policy`, `role` ...). `name`: 실제 이름. `true`: 캐시에 저장된 값을 씀 | `String`. 심볼릭 이름 (`type_MyPart`). 등록 안 됐거나 없는 이름이면 `null`. `adminType`, `name` 이 비어도 `null` |

| 호출 | 결과 |
| --- | --- |
| `getAliasForAdmin(context, "type", "My Part", true)` | `type_MyPart` (예시) |
| `getAliasForAdmin(context, "type", "", true)` | `null`. 서버를 호출하지 않음 |

```java
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_TYPE, DomainConstants.SELECT_POLICY));
String symbolicType = FrameworkUtil.getAliasForAdmin(context, "type", (String) info.get(DomainConstants.SELECT_TYPE), true);
String symbolicPolicy = FrameworkUtil.getAliasForAdmin(context, "policy", (String) info.get(DomainConstants.SELECT_POLICY), true);
```

- 처음 찾을 때 MQL 을 두 번 실행합니다. `list 종류 이름` 으로 그 관리 객체가 있는지 보고, `list property to 종류 이름 on program eServiceSchemaVariableMapping.tcl` 결과의 첫 단어를 반환합니다. 찾은 값은 테넌트별로 캐시에 저장합니다.
- 등록 안 된 이름은 캐시에 저장하지 않아 호출할 때마다 MQL 을 두 번 실행합니다.
- 마지막 인자를 `false` 로 주면 캐시에 값이 있어도 매번 MQL 로 다시 읽습니다. OOTB JPO 도 대부분 `true` 를 줍니다.
- MQL 이 실패하면 `System.out` 에 `Can't get symbolic name for 종류 이름` 을 출력하고 `null` 을 반환합니다.
- 상태 이름은 이 메서드로 바꾸지 못합니다 ([심볼릭 상태 이름으로 바꾸기](#심볼릭-상태-이름으로-바꾸기)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PropertyUtil.getAliasForAdmin(context, adminType, name, useCache)` <Badge type="warning" text="폐기" /> | 폐기. `FrameworkUtil.getAliasForAdmin` 이 안에서 이 메서드를 그대로 호출함 |
| `DomainObject.getAliasForName(context, name, useCache)` <Badge type="warning" text="폐기" /> | 폐기. `getAliasForAdmin(context, "attribute", name, useCache)` 를 그대로 호출 ([getAliasForName](/jpo/api/domain-object#getaliasforname)) |
| `FrameworkUtil.getTypeRegistrationName(context, type, servletContext)` <Badge type="warning" text="폐기" /> | 폐기. `ServletContext` 는 쓰지 않고 `type` 으로 같은 캐시를 읽음. 오류면 `null` |

## 상태 이름

상태의 심볼릭 이름 (`state_Release`) 은 정책에 붙인 property (이름과 값의 쌍. `property state_Release value Release`) 로 등록합니다. 그래서 심볼릭 이름과 실제 이름을 서로 바꿀 때 정책 이름도 함께 전달합니다. 정책마다 상태 이름이 다른 예는 [state 이름과 심볼릭 이름](/schema/policy#state-이름과-심볼릭-이름) 에 있습니다.

### 실제 상태 이름으로 바꾸기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PropertyUtil.getSchemaProperty(context, "policy", policy, symbolicState)` | `policy`: 정책의 실제 이름 (객체의 `policy` select 값). `symbolicState`: 심볼릭 상태 이름 (`state_Release`) | `String`. 실제 상태 이름. 등록 안 된 상태 이름이거나 인자가 하나라도 `null`, `""` 이면 `""`. MQL 이 실패하면 (정책이 없을 때 등) `null` |

| 호출 | 결과 |
| --- | --- |
| `getSchemaProperty(context, "policy", "My Part Policy", "state_Release")` | `Release` (예시) |
| `getSchemaProperty(context, "policy", "", "state_Release")` | `""`. 서버를 호출하지 않음 |
| `getSchemaProperty(context, "policy", null, "state_Release")` | `""` |
| `getSchemaProperty(context, "policy", "My Part Policy", "")` | `""` |

```java
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_POLICY, DomainConstants.SELECT_CURRENT));
String policy = (String) info.get(DomainConstants.SELECT_POLICY);
String current = (String) info.get(DomainConstants.SELECT_CURRENT);
String release = PropertyUtil.getSchemaProperty(context, "policy", policy, "state_Release");
boolean released = current.equals(release);
```

위 변수의 값 (예시): `policy` 는 `My Part Policy`, `release` 는 `Release`.

- 같은 정책의 같은 상태는 처음 한 번만 MQL `print policy "정책" select property[state_Release].value dump;` 을 실행합니다. 결과는 서버 메모리 (static `Hashtable`) 에 저장하고, Reload Cache 를 실행해도 비우지 않습니다. `""` 도 저장하므로, 한 번 읽은 뒤에 정책에 상태 property 를 추가했으면 서버를 다시 시작하기 전까지 `""` 이 나옵니다.
- MQL 이 실패한 결과 (`null`) 는 저장하지 않습니다. 정책 이름이 틀리면 호출할 때마다 MQL 을 실행하고 `null` 을 반환합니다. 그래서 위 예제는 `release` 가 `null` 이어도 예외가 나지 않게 `current.equals(release)` 로 비교합니다.
- 예외를 던지지 않습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.lookupStateName(context, policy, symbolicState)` | 캐시에 저장하지 않아 호출할 때마다 MQL 을 실행함. 결과가 비면 `null`, 정책이 없으면 `FrameworkException` |
| `PropertyUtil.getSchemaProperty("policy", policy, symbolicState)` <Badge type="warning" text="폐기" /> | 폐기. context 를 받는 형태에 `null` 을 넣어 호출함 (이때는 안에서 context 를 따로 얻음) |
| `PropertyUtil.getAdminProperty(context, "policy", policy, symbolicState)` | 같은 property 값을 읽는 일반 메서드 ([관리 객체의 property](#관리-객체의-property)). 상태 이름은 OOTB JPO 처럼 `getSchemaProperty` 로 읽음 |

### 심볼릭 상태 이름으로 바꾸기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.reverseLookupStateName(context, policy, state)` | `policy`: 정책의 실제 이름. `state`: 실제 상태 이름 (`current` select 값) | `String`. 심볼릭 상태 이름 (`state_Release`). 못 찾거나 인자가 `null` 이면 `null` |

| 호출 | 결과 |
| --- | --- |
| `reverseLookupStateName(context, "My Part Policy", "Release")` | `state_Release` (예시) |
| `reverseLookupStateName(context, null, "Release")` | `null`. 서버를 호출하지 않음 |

```java
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_POLICY, DomainConstants.SELECT_CURRENT));
String symbolicState = FrameworkUtil.reverseLookupStateName(context,
        (String) info.get(DomainConstants.SELECT_POLICY), (String) info.get(DomainConstants.SELECT_CURRENT));
```

- 캐시에 저장하지 않아 호출할 때마다 MQL `print policy 정책 select property dump |` 를 실행합니다. `이름 value 값` 모양의 property 중 값이 `state` 와 같은 첫 property 의 이름을 반환합니다. 이름에 `BaselineMapped` 가 들어간 property 는 건너뜁니다.
- 못 찾거나 정책이 없어 MQL 이 실패해도 예외를 던지지 않고 `null` 을 반환합니다.
- 상태를 비교할 때는 이 메서드를 쓰지 말고 [실제 상태 이름으로 바꾸기](#실제-상태-이름으로-바꾸기) 로 얻은 이름과 `current` 를 비교합니다. 그쪽은 결과를 캐시에 저장해 MQL 을 매번 실행하지 않습니다.

## 관리 객체의 property

property 는 타입, 정책, 속성, 파일 포맷 같은 관리 객체에 붙이는 이름과 값의 쌍입니다 (`property MyVersioning value false`). 아래는 그 값을 읽고 쓰는 메서드입니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `PropertyUtil.getAdminProperty(context, adminType, name, property)` | `adminType`: `type`, `policy`, `attribute`, `format` ... (`null` 이면 `person`). `name`: 관리 객체 이름 (`null` 이면 로그인 사용자). `property`: property 이름 | `String`. property 값. 없는 property 면 `""` |
| `PropertyUtil.setAdminProperty(context, adminType, name, property, value)` | `value`: 넣을 값. `null` 이면 `NullPointerException`, `"null"` (대소문자 무시) 이면 아무것도 하지 않음 | 없음. 슈퍼유저로 property 를 추가하거나 바꿈 |
| `PropertyUtil.removeAdminProperty(context, adminType, name, property)` | 위와 같음 | 없음. property 가 있을 때만 슈퍼유저로 지움 |

```java
String policy = part.getInfo(context, DomainConstants.SELECT_POLICY);
String classification = PropertyUtil.getAdminProperty(context, "policy", policy, "PolicyClassification");
String versioning = PropertyUtil.getAdminProperty(context, "type", typePart, "MyVersioning");
PropertyUtil.setAdminProperty(context, "type", typePart, "MyVersioning", "false");
PropertyUtil.removeAdminProperty(context, "type", typePart, "MyVersioning");
```

- `getAdminProperty` 는 그 관리 객체를 처음 읽을 때 property 를 모두 읽어 (`print 종류 "이름" select property.name property.value dump ~|~`) 서버 메모리의 캐시에 테넌트, 종류, 이름별로 저장합니다. 다음부터는 캐시의 값을 반환합니다. 캐시에 없는 property 이름이면 그 이름으로 MQL 을 한 번 더 실행하고, 결과가 `""` 이어도 저장합니다.
- `setAdminProperty`, `removeAdminProperty` 로 바꾸면 캐시의 값도 함께 바뀝니다. MQL 로 직접 바꾼 값은 캐시에 반영되지 않으므로 [Reload Cache](/deploy/#reload-cache) 를 실행해야 읽을 수 있습니다.
- 없는 관리 객체면 MQL 오류로 `FrameworkException` 이 납니다.
- `setAdminProperty` 와 `removeAdminProperty` 는 MQL 을 슈퍼유저 (User Agent) 로 실행합니다 (`modify 종류 "이름" property "property이름" value "값"`, `modify 종류 "이름" remove property "property이름"`). 로그인 사용자의 권한과 관계없이 스키마가 바뀌므로 꼭 필요할 때만 씁니다.
- `setAdminProperty` 는 지금 값과 같으면 아무것도 하지 않습니다. 바꾼 뒤에는 `framework.ui.CacheManager` 로 다른 앱 서버의 캐시도 바꿉니다 (서버 목록이 설정되어 있을 때). `removeAdminProperty` 는 이 서버의 캐시만 바꿉니다.
- 정책이 양산용인지 개발용인지 같은 분류 (`Production`, `Development`) 는 정책의 `PolicyClassification` property 에 적혀 있습니다. 위 예제처럼 읽습니다 (OOTB emxECPartBase_mxJPO.java).
- `getAdminProperty` 는 읽은 결과를 `~|~` 로 나눠 앞 절반을 이름, 뒤 절반을 값으로 짝짓습니다. Java 의 `split` 은 끝에 있는 빈 문자열을 버리므로, 값이 없는 property 가 마지막에 있으면 짝이 밀려 다른 property 의 값이 나올 수 있습니다 <Badge type="danger" text="검증 필요" />.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `PropertyUtil.getSchemaProperty(context, adminType, name, property)` | 같은 property 값을 읽지만 비우지 않는 다른 캐시에 저장함. 그래서 `setAdminProperty` 로 바꿔도 예전 값이 나옴. 상태 이름을 읽을 때만 씀 |
| `FrameworkUtil.getPolicyClassification(context, policy)` | `PolicyClassification` 만 읽음. 캐시에 저장하지 않아 호출할 때마다 MQL 을 실행함. 값이 비면 `FrameworkException` |

## 타입 정보

객체 없이 타입 이름으로 상속 관계, 정책, 속성을 읽습니다. 타입 이름은 실제 이름을 전달합니다. MQL 에서 보는 방법은 [상속 확인](/schema/admin#상속-확인) 에 있습니다.

### 상속 관계 확인

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `mxType.isOfParentType(context, type, parentType)` | `type`: 확인할 타입. `parentType`: 상위 타입 | `boolean`. `type` 이 `parentType` 이거나 그 하위 타입이면 `true` |

| 호출 | 결과 |
| --- | --- |
| `isOfParentType(context, "My Part", "My Part")` | `true`. 서버를 호출하지 않음 |
| `isOfParentType(context, null, typePart)` | `FrameworkException` (안에서 난 `NullPointerException` 을 감싸 던짐) |

```java
String typeSubPart = PropertyUtil.getSchemaProperty(context, "type_MySubPart");
boolean isPart = mxType.isOfParentType(context, typeSubPart, typePart);
```

- 두 이름이 같으면 서버를 호출하지 않고 `true` 를 반환합니다. 다르면 MQL `print type 상위타입 select derivative[타입] dump` 를 실행해 결과가 `TRUE` (대소문자 무시) 인지 봅니다. 결과를 캐시에 저장하지 않으므로, 반복문에서 같은 타입을 여러 번 확인하면 그만큼 MQL 을 실행합니다.
- `parentType` 이 없는 타입 이름이면 MQL 오류로 `FrameworkException` 이 납니다.
- 객체가 있으면 `obj.isKindOf(context, type)` ([isKindOf](/jpo/api/domain-object#iskindof)) 를 쓰거나, 다른 값과 함께 읽을 때 select `type.kindof[타입]` 을 `getInfo` 에 넣습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `obj.isKindOf(context, type)` | 객체가 있을 때 쓰는 DomainObject 메서드 (객체 id 로 MQL). 타입 이름만 있을 때는 쓸 수 없음 |

### 맨 위 타입

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.getBaseType(context, type, null)` | `type`: 타입 이름. 세 번째 인자 (`Vault`) 는 쓰지 않음 | `String`. 맨 위 타입의 이름 (MQL `print type 타입 select kindof dump` 의 결과). `type` 이 `""` 이면 `""`, `null` 이면 `NullPointerException` |

| 호출 | 결과 |
| --- | --- |
| `getBaseType(context, typeSubPart, null)` | `My Part` (예시) |
| `getBaseType(context, "", null)` | `""`. 서버를 호출하지 않음 |
| `getBaseType(context, null, null)` | `NullPointerException` |

```java
String typeSubPart = PropertyUtil.getSchemaProperty(context, "type_MySubPart");
String topType = FrameworkUtil.getBaseType(context, typeSubPart, null);
```

- 결과를 서버 메모리 (static `Hashtable`) 에 저장하고 비우지 않습니다. 같은 타입은 처음 한 번만 MQL 을 실행합니다.
- OOTB JPO 는 결과를 타입 이름과 바로 비교합니다 (emxPartMarkupBase_mxJPO.java 의 `sTopLevelType.equals(TYPE_PART)`, emxQuickFileAccessBase_mxJPO.java 의 `strRootType`).
- 객체가 있으면 select `type.kindof` 를 다른 값과 함께 `getInfo` 로 읽습니다 (OOTB emxExtendedHeaderBase_mxJPO.java).

### 정책 목록

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `mxType.getPolicies(context, type, false)` | `type`: 타입 이름. `false`: 타입에 지정된 정책을 모두 읽음 (`BusinessType.getPolicies`) | `MapList`. 정책마다 Map. 키는 `name`, `description`, `revision` (첫 리비전), `formats` (쓸 수 있는 파일 포맷. `StringList`), `defaultFormat` (기본 파일 포맷), `store` (체크인한 파일을 저장하는 곳) |

```java
MapList policies = mxType.getPolicies(context, typePart, false);
StringList policyNames = new StringList();
for (Object o : policies) {
    Map policy = (Map) o;
    policyNames.add((String) policy.get("name"));
}
```

- 서버를 여러 번 호출합니다. 타입을 연 다음, 정책마다 정책을 열고 MQL 을 세 번 실행합니다 (`format`, `defaultformat`, `store`). 결과는 캐시에 저장하지 않습니다.
- 세 번째 인자를 `true` 로 주면 로그인 사용자가 이 타입의 객체를 만들 수 있는 (`create` 권한이 있는) 정책만 나옵니다 (`BusinessType.getPoliciesForPerson`). OOTB 는 만들 권한이 있는지 확인할 때 이 형태를 씁니다 (emxENCActionLinkAccessBase_mxJPO.java, emxProjectSpaceBase_mxJPO.java).
- 숨김 (hidden) 정책은 `true`, `false` 어느 쪽으로도 나오지 않습니다.
- `FrameworkException` 이 아니라 `MatrixException` 을 던집니다. 없는 타입이면 타입을 열 때 예외가 납니다.
- 객체에 지정된 정책 하나는 `getInfo(context, DomainConstants.SELECT_POLICY)` 로 읽습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `obj.getPolicies(context)` <Badge type="warning" text="폐기" /> | 폐기. 객체의 타입으로 `mxType.getPolicies(context, type, false)` 를 호출 ([getPolicies](/jpo/api/domain-object#getpolicies)) |
| `FrameworkUtil.getPolicyNames(context, type)` | 이름만 반환함 (MQL `print type 타입 select policy dump \|` 결과를 테넌트별로 캐시에 저장함). OOTB 에서 쓰지 않음 |

### 기본 정책

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `mxType.getDefaultPolicy(context, type, false)` | `type`: 타입 이름 | `Map`. `getPolicies(context, type, false)` 목록의 첫 번째 Map (키는 [정책 목록](#정책-목록) 과 같음). 정책이 없으면 `null` |

```java
Map defaultPolicy = mxType.getDefaultPolicy(context, typeDocument, false);
String policy = (String) defaultPolicy.get("name");
String firstRevision = (String) defaultPolicy.get("revision");
```

- 정책 이름은 `get("name")`, 그 정책의 첫 리비전은 `get("revision")` 입니다.
- `getPolicies` 목록의 첫 번째를 고릅니다. 정책을 모두 읽고 첫 번째만 쓰므로 서버를 호출하는 횟수는 `getPolicies` 와 같습니다.
- 실패하면 `FrameworkException` 입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `obj.getDefaultPolicy(context, type)` | 안에서 `mxType.getDefaultPolicy(context, type, false)` 의 `name` 만 꺼냄. 객체 변수가 있어야 호출할 수 있음 ([getDefaultPolicy](/jpo/api/domain-object#getdefaultpolicy)) |

### 속성 목록

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `mxType.getAttributes(context, type)` | `type`: 타입 이름 | `MapList`. 속성마다 Map. 키는 `name`, `type` (자료형. `string`, `integer`, `real`, `boolean`, `timestamp` 등), `description`, `default` (기본값), `choices` (범위 값 `StringList`) |
| `mxType.getAttributes(context, type, true)` | 세 번째 인자 `true`: 자료형이 `string` 인 속성의 multiline 도 읽음 | 위 키에 `multiline` 이 더해짐. `string` 이면 MQL 결과 (`TRUE` / `FALSE`), 아니면 `"false"` |

```java
MapList attributes = mxType.getAttributes(context, typePart);
for (Object o : attributes) {
    Map attribute = (Map) o;
    String name = (String) attribute.get("name");
    String dataType = (String) attribute.get("type");
    StringList choices = (StringList) attribute.get("choices");
}
```

- 안에서 읽기 트랜잭션을 시작하고 끝냅니다 (`ContextUtil.startTransaction(context, false)`, `commitTransaction`). 실패하면 `abortTransaction` 을 호출하고 `FrameworkException` 을 던집니다.
- 타입을 열고, 속성마다 `AttributeType` 을 열어 읽습니다. 결과는 캐시에 저장하지 않습니다.
- `type` 값은 `AttributeType.getDataType()` 으로 읽은 자료형 이름입니다.
- 부모 타입에서 물려받은 속성도 들어 있습니다. 숨김 (hidden) 속성은 빠집니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainObject.getTypeAttributes(context, type)` <Badge type="tip" text="protected" /> | `protected`. 안에서 `mxType.getAttributes(context, type)` 를 그대로 호출 |
| `DomainObject.getTypeAttributeNames(context, type)` <Badge type="tip" text="protected" /> | `protected`. 이름만 반환함 (`BusinessType.getAttributeTypes`) |

### 속성이 있는지

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.isAttributeOnType(context, type, attribute)` | `type`: 타입 이름. `attribute`: 속성 이름 | `boolean`. 타입의 속성 목록에 같은 이름 (대소문자 구분) 이 있으면 `true` |

```java
boolean hasStatus = FrameworkUtil.isAttributeOnType(context, typePart, attrStatus);
```

- 호출할 때마다 MQL `print type 타입 select attribute dump |` 를 한 번 실행해 이름만 비교합니다. 속성마다 서버를 호출하는 `mxType.getAttributes` 로 목록을 받아 찾는 것보다 서버 호출이 적습니다.
- 없는 타입 이름이면 MQL 오류로 `FrameworkException` 이 납니다.

## 속성 정보

### 범위 값

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.getRanges(context, attribute)` | `attribute`: 속성 이름 | `StringList`. 속성의 범위 값 가운데 목록에서 고를 수 있는 값 (`AttributeType.getChoices()`). `> 0` 같은 크기 비교나 와일드카드가 든 범위는 나오지 않음. 고를 값이 없으면 빈 목록 |

```java
StringList statusRanges = FrameworkUtil.getRanges(context, attrStatus);
```

위 변수의 값 (예시): `[Approved, Rejected]`.

- 결과를 캐시에 저장하지 않고 호출할 때마다 `AttributeType` 을 열어 읽고 닫습니다. 없는 속성 이름이면 `FrameworkException` 이 납니다.
- [속성 목록](#속성-목록) 의 `choices` 도 같은 `getChoices()` 값입니다.
- 범위 값을 화면 이름으로 바꾸는 방법은 [설정값, 다국어 문구](/jpo/api/util/resource) 에 있습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `mxAttr.getChoices(context, attribute)` | 같은 코드 (`AttributeType.open` → `getChoices()` → `close`). 예외를 `FrameworkException` 으로 바꾸지 않고 `MatrixException` 그대로 던짐 |

### 속성 select 만들기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getAttributeSelect(attribute)` | `attribute`: 속성 이름 | `String`. `attribute[이름]`. `null` 이면 `ERROR: NULL ATTRIBUTE`. 서버를 호출하지 않음 |

```java
String statusSelect = DomainObject.getAttributeSelect(attrStatus);
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_NAME, statusSelect));
String status = (String) info.get(statusSelect);
```

위 변수의 값 (예시): `statusSelect` 는 `attribute[My Status]`, `status` 는 `Approved`.

- 결과 Map 에서 값을 꺼낼 때도 넣은 select 문자열을 그대로 키로 씁니다.
- 자세한 것은 [getAttributeSelect](/jpo/api/domain-object#getattributeselect) 에 있습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `DomainRelationship.getAttributeSelect(attribute)` | 만드는 문자열이 `attribute[이름].value` 로 다름. 섞어 쓰면 결과 Map 의 키가 달라짐 |

## 단위가 있는 속성

길이, 무게 같은 숫자 속성에는 [dimension](/schema/api/admin-schema#dimension) (`mm`, `m` 처럼 같은 종류의 단위를 모은 관리 객체) 을 지정할 수 있습니다. 이런 속성은 값을 저장 단위로 바꿔 저장하고, 입력한 값과 단위도 따로 갖고 있습니다. 여기서는 로직에 필요한 메서드 다섯 개만 다룹니다. 나머지 `UOMUtil` 메서드 (화면 표시 문자열, 사용자 단위계 기준 값) 는 [다루지 않은 메서드](#다루지-않은-메서드) 에 있습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `UOMUtil.isAssociatedWithDimension(context, attribute)` | `attribute`: 속성 이름 | `boolean`. 단위가 있는 속성이면 `true`. 등록 안 된 속성 이름이어도 예외 없이 `false` |
| `UOMUtil.getDBunit(context, attribute)` | 위와 같음 | `String`. 저장 단위 (dimension 의 기준 단위) 이름. 단위가 없는 속성이면 `""` |
| `UOMUtil.getDimensionUnits(context, attribute)` | 위와 같음 | `StringList`. 쓸 수 있는 단위 이름. 단위가 없으면 빈 목록 |
| `UOMUtil.getInputunit(context, objectId, attribute)` | `objectId`: 객체 id | `String`. 그 객체에 값을 넣을 때 쓴 단위 |
| `UOMUtil.convertToDefaultUnit(context, attribute, value, unit)` | `value`: 숫자 문자열. `unit`: `value` 의 단위 이름 | `String`. 저장 단위로 바꾼 값 |

| 호출 | 결과 |
| --- | --- |
| `convertToDefaultUnit(context, attr, "25", 저장단위)` | `25`. 전달한 값 그대로 |
| `convertToDefaultUnit(context, attr, "10", "mm")` (`mm` 의 multiplier `0.001`, offset `0` 일 때) | `0.01` |
| 위에서 값이 `"0.1"` 일 때 | `1.0E-4` |
| 위에서 값이 `"1,000"` 일 때 | `0.001` (`,` 를 `.` 로 읽어 `1.0` 으로 봄) |
| `convertToDefaultUnit(context, attr, "25", "없는단위")` | `25`. 예외 없이 그대로 |

```java
String attrLength = PropertyUtil.getSchemaProperty(context, "attribute_MyLength");
if (UOMUtil.isAssociatedWithDimension(context, attrLength)) {
    String dbUnit = UOMUtil.getDBunit(context, attrLength);
    StringList units = UOMUtil.getDimensionUnits(context, attrLength);
    String inputUnit = UOMUtil.getInputunit(context, objectId, attrLength);
    String dbValue = UOMUtil.convertToDefaultUnit(context, attrLength, "25", "mm");
}
```

- 모두 결과를 캐시에 저장하지 않고, 호출할 때마다 서버에서 속성의 dimension (`AttributeType.getDimension`) 을 읽습니다. `getInputunit` 은 객체를 열어 읽습니다.
- `convertToDefaultUnit` 은 `unit` 이 저장 단위면 `value` 를 그대로 반환하고, 아니면 그 단위의 `값 × multiplier + offset` 을 계산합니다 (`Unit.normalize`). 결과는 `String.valueOf(double)` 이라 `0.01`, `25.0`, `1.0E-4` 같은 모양입니다.
- `unit` 이 그 속성의 단위가 아니거나 `value` 가 숫자가 아니어도 예외 없이 `value` 를 그대로 반환합니다. 바뀌었는지 알려면 결과와 `value` 를 비교합니다.
- OOTB 는 객체의 입력 값을 select `attribute[속성].inputvalue` 로도 읽습니다 (emxPartMarkupBase_mxJPO.java).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `UOMUtil.getSystemunit(context, null, attribute, null)` | 객체 id 와 단위계 (미터법인지 야드파운드법인지) 를 비워 전달하면 `getDBunit` 과 같은 저장 단위를 반환함. OOTB 화면 코드가 이 형태로 씀 |

## 객체의 값 읽고 바꾸기

이 페이지의 클래스 (`FrameworkUtil`, `mxBus`) 에도 객체 하나의 타입, 상태, 리비전, 속성을 읽고 바꾸는 메서드가 있습니다. 모두 DomainObject 에 같은 일을 하는 메서드가 있으므로 그것을 씁니다.

| 쓸 메서드 | 하는 일 |
| --- | --- |
| `obj.getInfo(context, selects)` | 타입, 현재 상태, 리비전, 속성 같은 값을 한 번에 읽음 ([값 읽기](/jpo/api/read#값-읽기-getinfo), [타입, 존재, 리비전](/jpo/api/read#타입-존재-리비전)) |
| `obj.setAttributeValues(context, attrs)`, `obj.setOwner(context, user)` ... | 값을 바꿈 ([값 수정](/jpo/api/write#값-수정)) |

```java
String statusSelect = DomainObject.getAttributeSelect(attrStatus);
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_TYPE, DomainConstants.SELECT_CURRENT,
        "last.id", "previous.id", statusSelect));
String current = (String) info.get(DomainConstants.SELECT_CURRENT);
boolean revised = UIUtil.isNotNullAndNotEmpty((String) info.get("previous.id"));
```

`revised` 는 이전 리비전이 있으면 `true` 입니다. 최초 리비전에서는 `previous.id` 값이 `null` 이므로 `null` 과 `""` 를 함께 확인합니다. 현재 상태가 정책에서 몇 번째인지는 `state` 목록에서 찾습니다.

```java
Map info = part.getInfo(context, StringList.create("state", DomainConstants.SELECT_CURRENT), StringList.create("state"));
StringList states = (StringList) info.get("state");
int position = states.indexOf(info.get(DomainConstants.SELECT_CURRENT)) + 1;
```

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.getType(context, bo)` | `getInfo(context, DomainConstants.SELECT_TYPE)` 과 같은 값. 객체를 열어 `getBusinessType` 으로 읽음 |
| `obj.getType(context)` <Badge type="warning" text="폐기" /> | 폐기. 안에서 `FrameworkUtil.getType` 을 호출 ([getType](/jpo/api/domain-object#gettype)) |
| `FrameworkUtil.getCurrentState(context, bo)`, `mxBus.getCurrentState(context, obj)` | 정책의 상태를 모두 받아 `isCurrent()` 인 `State` 객체를 찾아 반환함. 상태 이름은 `getInfo(context, DomainConstants.SELECT_CURRENT)` 로 읽음 |
| `obj.getCurrentState(context)` <Badge type="warning" text="폐기" /> | 폐기. 같은 방법으로 `State` 를 찾음 ([getCurrentState](/jpo/api/domain-object#getcurrentstate)) |
| `FrameworkUtil.getCurrentStateName(context, objectId)` | `getInfo(context, DomainConstants.SELECT_CURRENT)` 과 같음 (MQL `print bus id select current dump`). id 가 비거나 결과가 비면 `FrameworkException` |
| `FrameworkUtil.getCurrentStateOfBusObj(context, bo)` | 현재 상태가 몇 번째인지 (1 부터) 를 반환함. 위 예제처럼 `state` 목록에서 구하면 됨. OOTB 에서 쓰지 않음 |
| `mxBus.getState(context, obj, stateName)` | 정책의 `State` 객체 하나를 이름으로 찾음 (대소문자 무시). 상태 이름 목록은 select `state` 로 읽음 |
| `FrameworkUtil.getLastRevision(context, objectId)` | 마지막 리비전의 id 를 반환함. select `last.id` 로 읽은 값과 같음. 리비전 목록이 비면 `NullPointerException` |
| `FrameworkUtil.isRevisedBusObj(context, bo)` | 이전 리비전이 있는지를 반환함. 위 예제처럼 select `previous.id` 가 비었는지로 확인하면 됨 |
| `FrameworkUtil.getAttribute(context, bo, attribute)`, `mxBus.getAttributeValue(context, obj, attribute)` | `obj.getAttributeValue(context, attribute)` 와 같음 (`attribute[이름]` select) |
| `FrameworkUtil.getRelAttribute(context, rel, attribute)` | `DomainRelationship.getAttributeValue(context, relId, attribute)` 와 같은 일. 연결을 열고 속성 목록을 순회하며 이름이 같은 값을 찾음. 없으면 `""` |
| `mxBus.getAttribute(context, obj, attribute)` | `Attribute` 객체를 반환함. 값은 `obj.getAttributeValue(context, attribute)`, 자료형과 범위 값은 `obj.getAttributeDetails(context)` 로 읽음 |
| `mxBus.getAttributeValues(context, obj)` | `obj.getAttributeMap(context)` 와 같은 일. 여러 값 속성도 `StringList` 가 아니라 `getValue()` 의 문자열 하나로 넣음 |
| `mxBus.getAttributeDetails(context, obj)` | `obj.getAttributeDetails(context)` 와 같은 일. 키가 `attributeName`, `attributeValue`, `attributeType`, `attributeChoices`, `attributeMultiline` 로 다름 |
| `mxBus.getBasics(context, obj, names)` | `owner`, `modified` 같은 기본 정보를 `String[]` 로 반환함. `obj.getInfo(context, selects)` 로 읽으면 됨 |
| `mxBus.print(context, obj, selects, multiSelects)` | `obj.getInfo(context, selects, multiSelects)` 와 같은 일 |
| `mxBus.expand(...)` (2 형태) | `obj.getRelatedObjects(...)` 와 같은 일 (`BusinessObject.expandSelect`) |
| `mxBus.setAttributeValue(context, obj, attribute, value)` | `obj.setAttributeValue(context, attribute, value)` 와 같음 |
| `mxBus.setAttributeValues(context, obj, attrs)` | `obj.setAttributeValues(context, attrs)` 와 같은 일. 값이 `StringList` 면 `ClassCastException` (`mxAttr.createAttributeList` 가 값을 모두 `String` 으로 꺼냄) |
| `mxBus.setDescription`, `mxBus.setOwner` | `obj.setDescription`, `obj.setOwner` 와 같음 (`BusinessObject` 의 값을 바꾸고 `update` 로 저장) |
| `mxBus.change(context, obj, type, name, revision, vault, policy)` | 타입, 이름, 리비전, vault, 정책을 한 번에 바꿈 (`null` 인 항목은 그대로 둠). 안에서 `BusinessObject.change` 를 호출. 하나만 바꿀 때는 `obj.setName`, `obj.setPolicy`, `obj.setVault` 를 씀 |
| `mxBus.create(context, type, name, revision, policy, vault)` | `obj.createObject(context, type, name, revision, policy, vault)` 와 같은 일 |
| `mxBus.copy(context, obj, name, revision, vault)` | `obj.cloneObject(...)` 와 같은 일 |
| `mxBus.revise(context, obj, revision, vault)` | `obj.reviseObject(context, revision, true)` 와 같은 일 |
| `mxBus.delete(context, obj)` | `obj.deleteObject(context)` 와 같은 일 |
| `mxBus.promote`, `mxBus.demote` | `obj.promote(context)`, `obj.demote(context)` 와 같은 일 |
| `mxBus.gotoTargetState(context, obj, state)` (2 형태) | `obj.setState(context, state)` 와 같은 일 |
| `mxBus.lock`, `mxBus.unlock` | `obj.lock(context)`, `obj.unlock(context)` (`BusinessObject` 메서드) 와 같은 일 |

## 샘플 JPO

[XX_UtilSchema_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilSchema_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `toActualName` | `symbolicName` | `String` (등록 안 됐으면 `""`) | `getSchemaProperty` ([실제 이름으로 바꾸기](#실제-이름으로-바꾸기)) |
| `toSymbolicName` | `adminType` (`type` ...), `name` | `String` (등록 안 됐으면 `null`) | `getAliasForAdmin` ([심볼릭 이름으로 바꾸기](#심볼릭-이름으로-바꾸기)) |
| `isReleased` | `objectId` | `Boolean` | 정책의 `state_Release` 를 실제 이름으로 바꿔 `current` 와 비교 ([실제 상태 이름으로 바꾸기](#실제-상태-이름으로-바꾸기)) |
| `getCurrentStateSymbolicName` | `objectId` | `String` (`state_Release` ...) | `reverseLookupStateName` ([심볼릭 상태 이름으로 바꾸기](#심볼릭-상태-이름으로-바꾸기)) |
| `getTypeProperty` | `type`, `property` | `String` | `getAdminProperty` ([관리 객체의 property](#관리-객체의-property)) |
| `isMyPartType` | `type` | `Boolean` | `mxType.isOfParentType` ([상속 관계 확인](#상속-관계-확인)) |
| `getPolicyNames` | `type` | `StringList` | `mxType.getPolicies` 의 `name` ([정책 목록](#정책-목록)) |
| `getDefaultPolicy` | `type` | `Map` (`policy`, `firstRevision`. 정책이 없으면 빈 Map) | `mxType.getDefaultPolicy` ([기본 정책](#기본-정책)) |
| `getTypeAttributes` | `type` | `MapList` | `mxType.getAttributes` ([속성 목록](#속성-목록)) |
| `hasStatusAttribute` | `type` | `Boolean` | `isAttributeOnType` ([속성이 있는지](#속성이-있는지)) |
| `getRanges` | `symbolicAttribute` | `StringList` | `getRanges` ([범위 값](#범위-값)) |
| `getStatus` | `objectId` | `String` | `getAttributeSelect` 로 만든 select 를 `getInfo` 로 읽기 ([속성 select 만들기](#속성-select-만들기)) |
| `getUnitInfo` | `objectId`, `symbolicAttribute` | `Map` (`hasUnit`, `dbUnit`, `units`, `inputUnit`) | 단위 정보 ([단위가 있는 속성](#단위가-있는-속성)) |
| `toDbUnitValue` | `symbolicAttribute`, `value`, `unit` | `String` | `convertToDefaultUnit` ([단위가 있는 속성](#단위가-있는-속성)) |

::: details XX_UtilSchema_mxJPO.java

<<< @/../JPOSample/util/XX_UtilSchema_mxJPO.java

:::

::: warning
샘플의 타입, 관계, 속성 이름은 예시입니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `PropertyUtil` | `cacheSymbolicNames()` <Badge type="warning" text="폐기" />, `cacheSymbolicNames(context)`, `checkSymbolicNamesCache`, `loadSymbolicNamesCache` (2 형태) | 내부용 |
| `PropertyUtil` | `refreshAliasForAdmin` <Badge type="warning" text="폐기" /> (protected) | 내부용 |
| `PropertyUtil` | `loadAdminProperties`, `loadAdmintoProperties`, `updateAdminProperty`, `clearAdminPropertyCache`, `getAdminPropertyCacheKey` | 내부용 |
| `PropertyUtil` | `getAdmintoProperty` | 앱 전용 |
| `FrameworkUtil` | `getTypeApplicationName` | 내부용 |
| `FrameworkUtil` | `lookupObject` (2 형태) | 내부용 |
| `FrameworkUtil` | `getAttributeDataType` | 내부용 |
| `FrameworkUtil` | `toAttributeList`, `toMap(AttributeList)`, `toMap(context, AttributeList)`, `toMap(context, AttributeTypeList)` | 내부용 |
| `FrameworkUtil` | `isAttributeHidden` | 화면용 |
| `FrameworkUtil` | `getTypesList` | OOTB 에서 쓰지 않음 |
| `FrameworkUtil` | `getBusinessObjectRevisions` (2 형태) | OOTB 에서 쓰지 않음 |
| `FrameworkUtil` | `attributeHasChoicesOnly` | OOTB JPO 에서 쓰지 않음 |
| `FrameworkUtil` | `getNonHiddenAttributeNames` | OOTB 에서 쓰지 않음 |
| `mxAttr` | `createAttributeList` | OOTB 에서 쓰지 않음 |
| `mxBus` | `getAttributes`, `getBusinessObject` (2 형태, protected) | 내부용 |
| `UOMUtil` | `isUOMAttributeExpression`, `isAttributeExpression`, `isSimpleAttributeExpression`, `getAttrNameFromSelect` | 화면용 |
| `UOMUtil` | `convertToI18nUnitName` (2 형태), `formatDisplayValue` (2 형태), `getInputValue` (2 형태) | 화면용 |
| `UOMUtil` | `getDBValue` (2 형태), `getDBToString` (2 형태), `getInputToString` (2 형태) | OOTB 에서 쓰지 않음 |
| `UOMUtil` | `getSystemValue` (4 형태), `getSystemToString` (4 형태), `getSystemunit` (사용자 단위계를 쓰는 4 형태) | 사용자의 단위계 설정에 따라 결과가 달라짐 |
| `UOMUtil` | `getInputunit(context, id, attribute, isRelationship)` | 연결의 속성에 쓰는 형태 |
:::
