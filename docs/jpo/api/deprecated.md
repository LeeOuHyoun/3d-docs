---
pageClass: replace-table
---

# 폐기 메서드 대체표 <Badge type="info" text="원본 분석" />

폐기 (`@Deprecated`) 메서드는 지금은 동작하지만 새 코드에는 쓰지 않습니다. 옛 코드를 고치거나 리뷰할 때 대신 쓸 것을 찾는 표이며, R2025x jar 기준입니다. 자주 만나는 것만 실었고, 여기 없는 것은 [DomainObject](/jpo/api/domain-object), [BusinessObject](/jpo/api/business-object), [Relationship](/jpo/api/relationship), [Context](/jpo/api/context) 사양에서 찾습니다.

## 자주 나오는 것

### context 없는 getI18nString

::: code-group

```java [바꾸기 전]
String a = i18nNow.getI18nString(key, resourceFile, language);
String b = UINavigatorUtil.getI18nString(key, resourceFile, language);
```

```java [바꾸기 후]
String a = EnoviaResourceBundle.getProperty(context, resourceFile, context.getLocale(), key);
String b = EnoviaResourceBundle.getProperty(context, resourceFile, MessageUtil.getLocale(language), key);
```

:::

로그인 사용자의 언어로 읽던 코드는 `context.getLocale()` 을, 메일 수신자의 언어나 `"en"` 처럼 언어를 따로 정하던 코드는 `MessageUtil.getLocale(language)` 를 전달합니다. 인자 순서도 바뀝니다.

- 옛 형태는 서버 클래스패스의 파일만 읽습니다. 바꾼 형태는 DB 의 page 객체를 먼저 읽으므로, 둘의 내용이 다르면 문구가 달라집니다.
- 키가 없으면 키가 그대로 나오는 것은 같습니다. 값이 빈 문자열이면 옛 형태는 키를, 바꾼 형태는 `""` 를 반환합니다.
- 바꾼 형태는 `locale` 이나 `key` 가 `null` 이면 `NullPointerException` 이 나고, 키와 파일 이름의 앞뒤 공백을 제거하지 않습니다.

사양은 [다국어 문구 읽기](/jpo/api/util/resource#다국어-문구-읽기) 에 있습니다.

### context 없는 getSchemaProperty

::: code-group

```java [바꾸기 전]
String name = PropertyUtil.getSchemaProperty(symbolic);
String state = PropertyUtil.getSchemaProperty("policy", policy, symbolic);
```

```java [바꾸기 후]
String name = PropertyUtil.getSchemaProperty(context, symbolic);
String state = PropertyUtil.getSchemaProperty(context, "policy", policy, symbolic);
```

:::

읽는 캐시와 반환값은 같습니다. 옛 형태는 context 를 안에서 따로 얻고 (JPO 밖에서는 새로 접속할 수 있음), 바꾼 형태는 전달한 context 를 씁니다 ([스키마 이름](/jpo/api/util/schema#실제-이름으로-바꾸기)).

### 옛 getRelatedObjects 형태

::: code-group

```java [바꾸기 전]
obj.getRelatedObjects(context, rel, type, selects, relSelects, false, true, (short) 1, where, relWhere);
obj.getRelatedObjects(context, rel, type, selects, relSelects, false, true, (short) 1, where, relWhere, typePattern, relPattern, includeMap);
obj.getRelatedObjects(context, rel, type, false, true, 1, selects, relSelects, where, relWhere, includeRel, includeType, includeMap);
```

```java [바꾸기 후]
obj.getRelatedObjects(context, rel, type, selects, relSelects, false, true, (short) 1, where, relWhere, 0);
obj.getRelatedObjects(context, rel, type, selects, relSelects, false, true, (short) 1, where, relWhere, 0, typePattern, relPattern, includeMap);
obj.getRelatedObjects(context, rel, type, false, true, 1, selects, relSelects, where, relWhere, 0, includeRel, includeType, includeMap);
```

:::

결과는 같습니다. 옛 형태는 `limit` 자리에 `0` (제한 없음) 을 넣어 바꾼 형태를 호출합니다 ([getRelatedObjects](/jpo/api/domain-object#getrelatedobjects)).

### MqlUtil.mqlCommand 의 폐기 형태

::: code-group

```java [바꾸기 전]
MqlUtil.mqlCommand(context, cmd);
MqlUtil.mqlCommand(context, mql, cmd);
MqlUtil.mqlCommand(context, cmd, true);
```

```java [바꾸기 후]
MqlUtil.mqlCommand(context, cmd, false, false);
MqlUtil.mqlCommand(context, cmd, false, false);
MqlUtil.mqlCommand(context, cmd, true, false);
```

:::

실행과 반환값, 예외는 같습니다. 다만 `mql` 객체를 전달하던 형태를 바꾸면 그 객체에는 결과와 오류가 남지 않으므로 `mql.getResult()` 대신 반환값을, `mql.getError()` 대신 예외 메시지를 씁니다. 명령에 값이 들어가면 `$1` 자리를 쓰는 형태로 바꿉니다 ([MQL 실행](/jpo/api/util/mql#값이-없는-명령-실행하기)).

## 값 읽기, 연결 (DomainObject)

| 폐기된 메서드 | 대신 쓸 것 | 달라지는 점 |
| --- | --- | --- |
| `obj.getId()` | [`obj.getObjectId()`](/jpo/api/domain-object#getid) | id 가 없으면 예외 대신 `null` |
| `obj.getName(context)` | [`obj.getInfo(context, DomainConstants.SELECT_NAME)`](/jpo/api/domain-object#getname) | 열 때 받은 값이 아니라 select 로 읽음. 객체를 여는 것은 같음 |
| `obj.getType(context)` | [`obj.getInfo(context, DomainConstants.SELECT_TYPE)`](/jpo/api/domain-object#gettype) | 타입 객체에서 읽던 이름을 select 로 읽음. 객체를 여는 것은 같음 |
| `obj.getCurrentState(context)` | [`obj.getInfo(context, DomainConstants.SELECT_CURRENT)`](/jpo/api/domain-object#getcurrentstate) | `State` 가 아니라 상태 이름 `String`. `State` 가 필요하면 `obj.getStates(context)` 에서 `isCurrent()` 인 것을 찾음 |
| `obj.getRevisions(context, selects, useCache)` | [`obj.getRevisionsInfo(context, selects, multiSelects)`](/jpo/api/domain-object#getrevisions) | `state` 처럼 값을 `StringList` 로 받던 select 는 `multiSelects` 에 넣어야 함. 그 밖의 select 는 값이 여러 개면 첫 값이 아니라 `\u0007` 로 이은 문자열이고, 값이 없으면 `null` 이 아니라 `""`. 두 목록 모두 `null` 이면 `NullPointerException`. 정책에 메이저 리비전 순서만 있으면 메이저 리비전 목록. 지난 결과를 다시 쓰지 않음 |
| `obj.getApprovalsInfo(context)` | 없음. 서명은 [`obj.getSignaturesDetails(context, fromState, toState)`](/jpo/api/domain-object#getapprovalsinfo), 결재선은 `DomainConstants.RELATIONSHIP_OBJECT_ROUTE` 로 [`obj.getRelatedObjects(…)`](/jpo/api/domain-object#getrelatedobjects) | 모든 상태의 서명과 결재선을 `MapList` 하나로 모아 주던 메서드. `getSignaturesDetails` 는 지정한 두 상태 사이의 서명만 읽음 |
| `obj.connect(context, rel, other, isFrom)` | [`DomainRelationship.connect(context, from, rel, to)`](/jpo/api/domain-object#connect) | `isFrom` 이 `true` 면 `from` 은 `other`, `false` 면 `from` 은 `obj` |
| `obj.connectTo(context, rel, other)` | [`DomainRelationship.connect(context, obj, rel, other)`](/jpo/api/domain-object#connectto) | 같음 |
| `DomainObject.findObjects` (인자 13 개) | [`DomainObject.findObjects(…, DomainConstants.NEW_MULTI_VALUE_LIST)` (인자 14 개)](/jpo/api/domain-object#findobjects) | 같음 |
| `DomainObject.querySelect(…, selects, mapList, flag)` | [`DomainObject.findObjects(context, type, name, revision, owner, vaultName, where, expandType, selects)`](/jpo/api/domain-object#queryselect) | 같음. 뒤의 `mapList`, `flag` 는 원래 쓰지 않음. 인자 7 개 형태는 `DomainObject.findObjects(context, type, vaultName, where, selects)` 로 바꿈 |

## 하위 API (BusinessObject, Relationship, 타입)

| 폐기된 메서드 | 대신 쓸 것 | 달라지는 점 |
| --- | --- | --- |
| `bo.setDescription(text)` | [`bo.setDescription(context, text)`](/jpo/api/business-object#setdescription) | 변수에 저장된 context 가 없어도 됨. 변수가 `DomainObject` 이면 값만 바꾸지 않고 **바로 DB 에 저장함** |
| `bo.getPolicy()` | [`bo.getPolicy(context)`](/jpo/api/business-object#getpolicy) | 변수에 저장된 context 가 없어도 됨 |
| `bo.getAltOwner1(context)` | `bo.getOrganizationOwner(context)` | 같음 |
| `bo.connect(context, relType, isFrom, other)` | [`DomainRelationship.connect(context, from, rel, to)`](/jpo/api/business-object#connect) 또는 `bo.connect(context, connectParams)` | `isFrom` 이 `true` 면 `from` 은 `bo`, `false` 면 `from` 은 `other`. `DomainRelationship.connect` 는 `DomainObject` 를 받고, 두 객체를 열고 트랜잭션으로 묶음. 예외는 `FrameworkException` |
| `bo.create(context, policy)` | [`obj.createObject(context, type, name, revision, policy, vaultName)`](/jpo/api/business-object#create) 또는 `bo.create(context, createParams)` | `createObject` 는 타입, 이름, 리비전, vault 를 인자로 받고 트랜잭션으로 묶음. `null` 인 값은 기본값으로 채우지만 `""` 는 이름만 채움. 예외는 `FrameworkException` |
| `bo.expandSelect(context, …, level)` (인자 8 개) | [`obj.getRelatedObjects(…, level, "", "", 0)`](/jpo/api/domain-object#getrelatedobjects) | `ExpansionWithSelect` 가 아니라 `MapList`. 객체와 관계의 select 가 한 `Map` 에 들어가 같은 이름이면 **관계 값이 객체 값을 덮어씀**. `type`, `level`, `relationship` 키가 늘 들어감. 예외는 `FrameworkException` |
| `bo.getExpansionIterator(context, …)` (인자 15 개) | [`bo.getExpansionIterator(context, expandParams)`](/jpo/api/business-object#getexpansioniterator) 또는 `obj.getRelatedObjects(…)` | `expandParams` 형태는 지금처럼 하나씩 꺼냄. `expandParams` 는 `ExpandParams.getParams()` 로 만듦 (생성자는 폐기). `getRelatedObjects` 는 `MapList` 로 한 번에 받고, 객체와 관계의 select 이름이 같으면 관계 값이 덮어씀 |
| `bo.checkoutFile(context, lock, format, fileName, directory)` | [`bo.checkoutFiles(context, lock, format, files, directory)`](/jpo/api/business-object#checkoutfile) | 파일 이름 대신 `FileList`. `directory` 는 서버의 폴더 (보통 `context.createWorkspace()`). FCS store 가 아니면 예외가 나던 제한이 없음 |
| `bo.checkinFromServer(context, unlock, append, format, store, files)` | [`obj.checkinFromServer(context, unlock, append, format, store, fileNames)`](/jpo/api/domain-object#checkinfromserver) | `FileList` 대신 `context.createWorkspace()` 폴더 안의 파일 이름 `StringList`. 다른 폴더의 경로는 전달할 수 없음. `format` 이 `null` 이면 정책의 기본 포맷이 아니라 `DomainConstants.FORMAT_GENERIC`. 예외는 `FrameworkException` |
| `BusinessObject.getSelectBusinessObjectData(context, ids, selects)` | [`BusinessObject.getSelectBusinessObjectData(context, StringList.create(ids), selects, true)`](/jpo/api/business-object#getselectbusinessobjectdata) | 같음 |
| `Relationship.getSelectRelationshipData(context, ids, selects)` | [`Relationship.getSelectRelationshipData(context, StringList.create(ids), selects)`](/jpo/api/relationship#getselectrelationshipdata) | 같음 |
| `relationshipWithSelect.getTargetData()` | `relationshipWithSelect.getTargetSelectData(key)`, 값이 여러 개면 `relationshipWithSelect.getTargetSelectDataList(key)` | `Hashtable` 전체가 아니라 select 하나씩 읽음. 옛 형태는 값이 여러 개면 `StringList` 였지만 `getTargetSelectData` 는 `\u0007` 로 이은 `String`. 없는 키는 `""` (`List` 형태는 `null`) |
| `relationshipWithSelect.getRelationshipData()` | `relationshipWithSelect.getSelectData(key)`, 값이 여러 개면 `relationshipWithSelect.getSelectDataList(key)` | 위와 같음 |
| `query.evaluate(context)` | `query.getIterator(context, selects, pageSize)` | `BusinessObjectList` 가 아니라 `QueryIterator`. 읽을 select 를 함께 전달. 트랜잭션이 없으면 안에서 시작하므로 `try (QueryIterator it = …)` 로 **반드시 닫음** |
| `query.open(context)` | 없음 | 저장해 둔 query 의 조건을 변수로 읽어 오는 메서드 |
| `businessType.getPoliciesForPerson(context, false)` | `mxType.getPolicies(context, type, true)` | `PolicyList` 가 아니라 정책마다 이름과 포맷 등을 담은 `MapList`. 정책마다 서버를 여러 번 호출함. `PolicyList` 가 필요하면 `businessType.getAllPoliciesForPerson(context)` 를 쓰며, 숨긴 정책도 나옴 |
| `derivableType.getParent(context)` | `derivableType.getParents(context)` 의 첫 요소 | `StringList` 반환. 부모가 없으면 옛 형태는 `""`, 바꾼 형태는 빈 목록이므로 `isEmpty()` 를 먼저 확인 |
| `dimension.getUnits(context)` | `dimension.getAllUnits(context).filterHidden()` | `filterHidden()` 을 빼면 숨긴 단위도 나옴. 옛 형태는 보통 숨긴 단위를 뺐음 |

## 목록

| 폐기된 메서드 | 대신 쓸 것 | 달라지는 점 |
| --- | --- | --- |
| `list.elementAt(i)` | [`list.get(i)`](/jpo/api/util/string-list#목록-만들기) | 같음 |
| `list.setElementAt(value, i)` | `list.set(i, value)` | 인자 순서가 반대. 바꾸기 전 값을 반환 |
| `list.firstElement()` | `list.isEmpty()` 를 확인한 뒤 `list.get(0)` | 빈 목록에서 옛 형태는 `null`, `get(0)` 은 예외 |
| `listItr.next()` | `iterator.hasNext()` (`iterator = list.iterator()`) | `ListItr` 는 클래스 전체가 폐기. 옛 `next()` 는 다음으로 옮긴 뒤 `boolean` 을 반환하고 `null` 요소에서 멈춤. 옛 형태는 목록의 복사본을 돌아서 반복 중에 목록을 고쳐도 됐지만, `Iterator` 는 `ConcurrentModificationException` 이 남. 목록이 `null` 이면 `NullPointerException` |
| `listItr.obj()`, `listItr.value()` | `iterator.next()` | `Iterator.next()` 는 다음으로 옮기면서 요소를 반환하므로 반복마다 한 번만 호출 |
| `listItr.reset()` | `iterator = list.iterator()` | 새 `Iterator` 를 만듦 |

## MQL, 설정값, 문구, context

| 폐기된 메서드 | 대신 쓸 것 | 달라지는 점 |
| --- | --- | --- |
| `mql.executeCommand(context, cmd)` | [`MqlUtil.mqlCommand(context, cmd, false, false)`](/jpo/api/util/mql#mql-명령-실행하기) | `boolean` 대신 결과 `String` (끝 글자 하나를 잘라 냄). 실패하면 `false` 가 아니라 `FrameworkException` |
| `mql.executeCommand(context, cmd, values)` | [`MqlUtil.mqlCommand(context, cmd, values)`](/jpo/api/util/mql#mql-명령-실행하기) | 위와 같음 |
| `mql.getResult()` | `MqlUtil.mqlCommand` 의 반환값 | 끝 글자 하나를 잘라 낸 값 |
| `mql.getError()` | `FrameworkException` 의 `error.getMessage()` | 실패를 예외로 받음. 메시지도 끝 글자 하나를 잘라 냄 |
| `mql.open(context)`, `mql.close(context)` | 없음. 지움 | 아무 일도 하지 않는 메서드 |
| `FrameworkProperties.getProperty(key)` | [`EnoviaResourceBundle.getProperty(context, key)`](/jpo/api/util/resource#설정-값-읽기) | DB 의 page 객체와 회사별 키 (`키.회사이름`) 를 먼저 찾음. 옛 형태는 서버 클래스패스의 파일만 읽음 |
| `FrameworkProperties.getProperty(context, key)` | [`EnoviaResourceBundle.getProperty(context, key)`](/jpo/api/util/resource#설정-값-읽기) | 같음 |
| `new i18nNow().GetString(resourceFile, language, key)` | [`EnoviaResourceBundle.getProperty(context, resourceFile, context.getLocale(), key)`](/jpo/api/util/resource#다국어-문구-읽기) | 키가 없으면 `""` 가 아니라 키. 언어를 따로 정하던 코드는 `MessageUtil.getLocale(language)` 를 전달. 나머지는 [getI18nString](#context-없는-geti18nstring) 과 같음 |
| `PropertyUtil.getAliasForAdmin(context, adminType, name, true)` | [`FrameworkUtil.getAliasForAdmin(context, adminType, name, true)`](/jpo/api/util/schema#심볼릭-이름으로-바꾸기) | 같음 |
| `ContextUtil.getAnonymousContext()` | [`ContextUtil.runInAnonymousContext(callable)`](/jpo/api/util/transaction#context-없이-실행하기) | `Context` 를 반환받지 않고 `callable` 안에서 작업. 새로 접속한 context 는 끝나면 닫음 |
| `context.isConnected()` | [없음](/jpo/api/context#isconnected) | 늘 `true` 를 반환하므로 조건을 지움 |
| `context.setApplication(name)` | [없음](/jpo/api/context#setapplication-getapplication) | 아무 일도 하지 않으므로 지움 |

## 사용자, 역할, 작업 공간

| 폐기된 메서드 | 대신 쓸 것 | 달라지는 점 |
| --- | --- | --- |
| `person.getAssignments(context)` | `person.getAllAssignments(context)` | 변수에 읽어 둔 값이 아니라 서버에서 다시 읽음. `open` 하지 않아도 됨 |
| `role.getAssignments(context)` | `role.getAllAssignments(context)` | 같음 |
| `Role.getRoles(context)` | `Role.getAll(context).filterHidden()` | `filterHidden()` 을 빼면 숨긴 역할도 나옴. 옛 형태는 보통 숨긴 역할을 뺐음 |
| `workspace.getSubscriptionManager()` | `new SubscriptionManager(workspace)` | 같음 |
| `workspace.getWorkspaceMembers(context, selects, where)` | `workspace.getRelatedObjects(context, relMember, DomainConstants.TYPE_PERSON, selects, null, false, true, (short) 1, where, "", 0)` | 같음. `relMember` 는 `relationship_WorkspaceMember` 의 실제 이름 |
| `vault.getTopLevelVault(context, selects)` | 없음 | 하위 폴더 관계를 위로 끝까지 따라가 마지막 행을 반환하고, 위가 없으면 이 폴더의 값을 반환 |
| `vault.setContentRelationshipType(rel)` | 없음 | 이 변수의 `addItems`, `getItems` 가 쓸 관계 이름 (기본값 `Vaulted Objects`) 을 바꾸는 메서드. 지우면 기본 관계로 동작하므로 그대로 둠 |
| `WorkspaceVault.getWorkspaceVaultParentId(context, objectId)` | `obj.getInfo(context, StringList.create(WorkspaceVault.SELECT_VAULT_HOLDER_ID, WorkspaceVault.SELECT_PARENT_VAULT_ID))` | 값 두 개를 `Map` 으로 받음. 옛 형태는 앞의 값이 비면 뒤의 값을 반환 |
