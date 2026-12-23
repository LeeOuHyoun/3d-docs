# ChangeDependenciesDBUtils (Javadoc 정리)

`com.dassault_systemes.enovia.changedependencies.impl.ChangeDependenciesDBUtils` (`PLMJChangeDependencies.jar`) 의 공개 메서드 35 개를 Javadoc 꼴로 정리했습니다. Change Action 종속 관계가 저장된 flat table 을 직접 읽고 쓰는 도구 class 입니다. API 와 저장 구조는 [changeDependencies.md](./changeDependencies.md) 에 있습니다.

- 근거: enovia2025 의 `PLMJChangeDependencies.jar` (R2025x). R2026x 는 표 이름이 `ChangeDependenciesV2` 인 것만 실서버 jar 로 확인했고, 나머지는 R2025x 기준입니다.
- 원본에 인자 이름이 남아 있지 않아 인자 이름은 뜻에 맞게 붙였습니다.
- **연결을 새로 만들 때는 이 class 보다** `ChangeDependenciesFactory.getChangeDependenciesServices().createCorequisiteLink(...)` 같은 서비스 인터페이스를 씁니다. 서비스 쪽은 라이선스 확인 · 새 연결 검사 · 양쪽 객체 갱신까지 합니다 ([7 절](#7-연결-만들기)).

## 1. 공통 동작

- 모든 id 는 **`pid:` 를 뗀 physicalid** 입니다. 행 id 는 `rowuuid` 값입니다.
- 모든 메서드가 표를 **관리자 권한(`ContextUtil.pushContext`)** 으로 읽고 씁니다. 부른 사용자의 권한과 상관없이 행이 보입니다.
- 필수 인자가 `null` 이거나 빈 문자열이면 `Exception` 을 던집니다 (`"Input is null or empty"`, `"Invalid inputs"`).
- 목록을 돌려주는 메서드는 `ChangeDependencyLink` 를 돌려줍니다. 실제 객체는 연결 종류에 맞는 하위 class (`ChangeCorequisiteLink`, `ChangePrerequisiteLink` …) 입니다.

`ChangeDependencyLink` (`IChangeDependencyLink` 구현) 에서 읽는 값:

| 메서드 | 값 |
| --- | --- |
| `getLinkId()` | 행 id (`rowuuid`) |
| `getLinkFromId()` · `getLinkToId()` | 양 끝 physicalid |
| `getLinkType()` | 연결 종류 (`corequisite` …) |
| `isLinkAUserIntent()` | `userDefine` 이 `1` 이면 `true` |
| `isLinkConsumed()` · `isLinkConsumedByTransfer()` | `consumed` 열 (`1` 소비됨, `2` 이관으로 소비됨) |
| `getTwinId()` | `twinRowId` |
| `getLinkModifiedDate()` | 행 수정 시각 |

## 2. 상수

```java
/** flat table 이름. R2025x 는 "ChangeDependencies", R2026x 는 "ChangeDependenciesV2". */
public static final String flattableName = "ChangeDependencies";

/** 열 이름. add · mod flattablerow 에 씁니다. */
public static final String rowIdColName = "rowuuid";
public static final String fromPhysicalIdColName = "fromPhysicalId";
public static final String toPhysicalIdColName = "toPhysicalId";
public static final String typeColName = "type";
public static final String isUserDefineColName = "userDefine";
public static final String isConsumedColName = "consumed";
public static final String twinRowIdColName = "twinRowId";
public static final String modifiedColName = "modified";

/** 열 select 식. query flattablerow 의 where · select 에 씁니다. */
public static final String rowIdColNameSelectable = "column[rowuuid]";
public static final String fromPhysicalIdColNameSelectable = "column[fromPhysicalId]";
public static final String toPhysicalIdColNameSelectable = "column[toPhysicalId]";
public static final String typeColNameSelectable = "column[type]";
public static final String isUserDefineColNameSelectable = "column[userDefine]";
public static final String isConsumedColNameSelectable = "column[consumed]";
public static final String twinRowIdColNameSelectable = "column[twinRowId]";
public static final String modifiedColNameSelectable = "column[modified].generic";

/** 조회 결과(dump)의 값 구분자. */
public static final String dumpingSeparator = "#";
```

## 3. 행 하나 · 두 객체 사이 조회

```java
/**
 * 행 id 로 연결 하나를 읽습니다.
 * where: column[rowuuid]==<rowId>
 *
 * @param rowId 행 id (rowuuid)
 * @return 찾은 연결
 * @throws Exception 행이 없으면 "Row doesn't exist", 둘 이상이면 "Too many rows found"
 */
public static ChangeDependencyLink retrieveRowFromId(Context context, String rowId) throws Exception;

/**
 * from · to 가 정확히 일치하는 연결을 종류와 상관없이 모두 읽습니다. 방향을 따집니다.
 * where: column[fromPhysicalId]==<fromId> AND column[toPhysicalId]==<toId>
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> retrieveRowFromFromAndTo(Context context, String fromId, String toId) throws Exception;

/**
 * fromId → toId 방향의 종속(prerequisite) 연결을 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> retrievePrerequisteBetweenIds(Context context, String fromId, String toId) throws Exception;

/**
 * 두 객체 사이의 공통 종속(corequisite) 연결을 방향과 상관없이 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> retrieveCorequisteBetweenIds(Context context, String id1, String id2) throws Exception;

/**
 * fromId → toId 방향의 stacking 연결을 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryStackingLinkFromObjectToObject(Context context, String fromId, String toId) throws Exception;

/**
 * 두 객체 사이의 independency 연결을 방향과 상관없이 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryIndependencyLinksFromOrToObjects(Context context, String id1, String id2) throws Exception;
```

## 4. 객체 기준 목록 조회

```java
/**
 * 여러 객체 중 하나라도 from 이나 to 에 들어 있는 연결을 종류와 상관없이 모두 읽습니다.
 * 종속 그래프 API(graph/{pid}) 가 한 단계를 펼칠 때 쓰는 메서드입니다.
 * where: column[fromPhysicalId] matchlist '<id,id,...>' ',' OR column[toPhysicalId] matchlist '<id,id,...>' ','
 * id 가 500 개를 넘으면 500 개씩 나눠 조회해 합칩니다.
 *
 * @param ids physicalid 목록
 * @return 연결 목록. 없으면 빈 목록
 * @throws Exception ids 가 null 이거나 비었으면
 */
public static List<ChangeDependencyLink> queryAllLinksFromOrToObjectIds(Context context, List<String> ids) throws Exception;

/**
 * 위와 같고, 변경 분해(chgdecomposition) 연결만 읽습니다.
 */
public static List<ChangeDependencyLink> queryAllLinksFromOrToObjectIdsChgDecompositionOnly(Context context, List<String> ids) throws Exception;

/**
 * id 가 from 인 연결을 종류와 상관없이 모두 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllLinksFromObjectId(Context context, String id) throws Exception;

/**
 * id 가 to 인 연결을 종류와 상관없이 모두 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllLinksToObjectId(Context context, String id) throws Exception;

/**
 * id 가 from 이나 to 인 종속(prerequisite) · 공통 종속(corequisite) 연결을 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllPreOrCoRequisiteFromOrToObject(Context context, String id) throws Exception;

/**
 * id 가 from 이나 to 인 stacking 연결을 읽습니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllStackingFromOrToObject(Context context, String id) throws Exception;

/**
 * id 가 to 인 묶음(group) 연결을 읽습니다. 같은 묶음에 든 변경들을 찾을 때 씁니다.
 *
 * @param id 묶음 쪽 physicalid (연결의 to)
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllGroupLinksToObject(Context context, String id) throws Exception;

/**
 * id 가 from 인 묶음(group) 연결을 읽습니다. 그 변경이 들어 있는 묶음을 찾을 때 씁니다.
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllGroupLinksFromObject(Context context, String id) throws Exception;

/**
 * twinRowId 가 rowId 인 stacking 연결을 읽습니다.
 *
 * @param rowId 짝 행 id
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllStackingHavingThisIdAsTwinRow(Context context, String rowId) throws Exception;

/**
 * id 가 from 인 flowdownFrom 연결을 읽습니다 (id 가 아래쪽인 연결).
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllFlowdownWhereElementIsDownstream(Context context, String id) throws Exception;

/**
 * id 가 to 인 flowdownFrom 연결을 읽습니다 (id 가 위쪽인 연결).
 *
 * @return 연결 목록. 없으면 빈 목록
 */
public static List<ChangeDependencyLink> queryAllFlowdownWhereElementIsUpstream(Context context, String id) throws Exception;
```

## 5. 있는지 확인

연결이 하나라도 있으면 `true` 입니다.

```java
/** fromId → toId 방향의 종속(prerequisite) 연결이 있는지. */
public static boolean isPrerequisiteAlreadyExisting(Context context, String fromId, String toId) throws Exception;

/** 두 객체 사이에 공통 종속(corequisite) 연결이 있는지. 방향은 따지지 않습니다. */
public static boolean isCorequisteAlreadyExisting(Context context, String id1, String id2) throws Exception;

/** 두 객체 사이에 independency 연결이 있는지. 방향은 따지지 않습니다. */
public static boolean isIndependencyAlreadyExisting(Context context, String id1, String id2) throws Exception;

/** fromId → toId 방향의 flowdownFrom 연결이 있는지. */
public static boolean isFlowdownAlreadyExisting(Context context, String fromId, String toId) throws Exception;

/** fromId → toId 방향의 stacking 연결이 있는지. */
public static boolean isStackingAlreadyExisting(Context context, String fromId, String toId) throws Exception;

/** fromId → toId 방향의 변경 분해(chgdecomposition) 연결이 있는지. */
public static boolean isChangeDecompositionAlreadyExisting(Context context, String fromId, String toId) throws Exception;

/**
 * id 를 다스리는 객체가 있는지. id 가 to 인 변경 분해(chgdecomposition) 연결이 있으면 true.
 * 변경 분해 연결은 from 이 다스리는 쪽, to 가 다스림을 받는 쪽입니다.
 */
public static boolean isObjectGovernedByAnother(Context context, String id) throws Exception;

/**
 * governedId 를 governorId 가 다스리는지. governorId → governedId 방향의 변경 분해 연결이 있으면 true.
 *
 * @param governedId 다스림을 받는 쪽 (연결의 to)
 * @param governorId 다스리는 쪽 (연결의 from)
 */
public static boolean isObject1GovernedByObject2(Context context, String governedId, String governorId) throws Exception;

/**
 * id 를 다스리는 객체의 physicalid. id 가 to 인 변경 분해 연결의 from 입니다.
 *
 * @return 다스리는 객체의 physicalid. 연결이 없을 때의 값은 확인하지 않았습니다
 * @throws Exception 그런 연결이 둘 이상이면 "Too many rows found"
 */
public static String getGoverningObject(Context context, String id) throws Exception;

/**
 * 표에 행이 하나도 없는지. query flattablerow <표> limit 1 의 결과가 비면 true.
 */
public static boolean isFlattableEmpty(Context context) throws Exception;
```

## 6. 행 고치기 · 지우기

업무 규칙 검사 없이 표의 행만 바꿉니다. 실패하면 `"Unable to update link"` / `"Unable to delete link"` 를 담은 `Exception` 을 던집니다.

```java
/**
 * 연결을 소비됨으로 표시합니다.
 * mod flattablerow <표> <rowId> consumed 1
 */
public static void tagFlattablerowAsConsumed(Context context, String rowId) throws Exception;

/**
 * 연결을 이관으로 소비됨으로 표시합니다.
 * mod flattablerow <표> <rowId> consumed 2
 */
public static void tagFlattablerowAsConsumedByTransfer(Context context, String rowId) throws Exception;

/**
 * 연결을 사용자가 만든 것으로 표시합니다.
 * mod flattablerow <표> <rowId> userDefine 1
 */
public static void touchRow(Context context, String rowId) throws Exception;

/**
 * 짝 행 id 를 바꿉니다. twinRowId 가 null 이면 빈 문자열로 지웁니다.
 * mod flattablerow <표> <rowId> twinRowId <twinRowId>
 */
public static void resetTwinIdOnRow(Context context, String rowId, String twinRowId) throws Exception;

/**
 * 연결의 from 을 바꿉니다.
 * mod flattablerow <표> <rowId> fromPhysicalId <fromId>
 */
public static void resetFromIdOnRow(Context context, String rowId, String fromId) throws Exception;

/**
 * 연결의 to 를 바꿉니다.
 * mod flattablerow <표> <rowId> toPhysicalId <toId>
 */
public static void resetToIdOnRow(Context context, String rowId, String toId) throws Exception;

/**
 * 연결을 지웁니다.
 * delete flattablerow <표> <rowId>
 */
public static void removeFlattableRow(Context context, String rowId) throws Exception;
```

## 7. 연결 만들기

```java
/**
 * 표에 연결 행 하나를 추가합니다.
 * add flattablerow <표> rowuuid <rowId> fromPhysicalId <fromId> toPhysicalId <toId> type <type>
 *     userDefine <1|0> consumed <1|0> twinRowId <twinRowId 또는 "">
 *
 * type 이 corequisite · prerequisite · flowdownFrom 이면 추가 전에 업무 규칙(BL)
 * ECM_DependencyEstablishment 의 ValidateDependencyEstablishment 를 실행합니다.
 * 규칙에 넘기는 값은 FromObject, ToObject, KindOfLink(Codependency · Dependency · Flowdown), UserDefined 입니다.
 *
 * 라이선스 확인, 순환 · 중복 검사, 추가 뒤 양쪽 객체 갱신은 하지 않습니다.
 * 이것까지 하려면 IChangeDependenciesServices 의 create...Link 메서드를 씁니다.
 *
 * @param rowId      새 행 id. OOTB 는 matrix.util.UUID.getNewUUIDHEXString() 으로 만듭니다
 * @param fromId     from physicalid
 * @param toId       to physicalid
 * @param type       연결 종류 (corequisite, prerequisite, independency, chgdecomposition, stacking, flowdownFrom, group)
 * @param userDefine 사용자가 만든 연결이면 true
 * @param consumed   소비됨으로 만들려면 true. 새 연결은 false
 * @param twinRowId  짝 행 id. 없으면 null
 * @throws Exception 인자가 비었으면 "Invalid inputs", 업무 규칙이 막으면 "BusinessLogic execution failure",
 *                   MQL 이 실패하면 "Unable to create new link"
 */
public static void createDependencyLink(Context context, String rowId, String fromId, String toId, String type,
        boolean userDefine, boolean consumed, String twinRowId) throws Exception;
```

`IChangeDependenciesServices` (`ChangeDependenciesFactory.getChangeDependenciesServices()`) 의 만들기 메서드:

| 메서드 | 연결 종류 |
| --- | --- |
| `createPrerequisiteLink(context, fromId, toId, userDefine)` | prerequisite |
| `createCorequisiteLink(context, fromId, toId, userDefine)` | corequisite |
| `createIndependencyLink(context, fromId, toId, userDefine)` | independency |
| `createFlowdownLink(context, fromId, toId)` | flowdownFrom |
| `createChangeDecompositionLink(context, fromId, toId)` | chgdecomposition |

`createCorequisiteLink` 는 라이선스 확인 → 새 연결 검사 → 위 `createDependencyLink` → 양쪽 객체 갱신(JPO `UnifiedChangeActionECMTriggers` 의 `touchObjectFollowingDependencyEstablishment`) 순서로 처리합니다. 쓰기 트랜잭션 안에서 부릅니다.
