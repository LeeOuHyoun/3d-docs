# 객체 삭제, 연결 해제 <Badge type="info" text="원본 분석" />

객체를 지우고 연결을 해제하는 메서드입니다. 객체는 객체 id 로, 연결은 연결 id (`id[connection]`) 로 지정합니다. 예제의 `part`, `relPartDocument` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다.

샘플: [XX_ObjectApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_ObjectApi_mxJPO.java) 의 `deleteParts`, `removeDocuments` ([메서드별 설명](/jpo/api/#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 메서드 | 파라미터 |
| --- | --- | --- |
| 객체 하나 지우기 | `obj.deleteObject(context)` | 없음 (`obj` 가 지울 객체) |
| 객체 여러 개 지우기 | `DomainObject.deleteObjects(context, ids)` | 객체 id 배열 |
| 연결 하나 해제하기 | `DomainRelationship.disconnect(context, relId)` | 연결 id |
| 연결 여러 개 해제하기 | `DomainRelationship.disconnect(context, relIds)` | 연결 id 배열 |

객체 삭제와 연결 해제는 다릅니다. 연결을 해제하면 연결만 없어지고 양쪽 객체는 남습니다.

## 객체 삭제

| 메서드 | 하는 일 | 반환값 |
| --- | --- | --- |
| `obj.deleteObject(context)` | 객체 하나를 지움. 안에서 트랜잭션을 열고 닫음 | `void` |
| `DomainObject.deleteObjects(context, ids)` | 여러 개를 한 트랜잭션으로 지움. 하나라도 실패하면 모두 되돌림 | `void` |
| `MqlUtil.mqlCommand(context, "delete bus $1", id)` | MQL 로 지움 | `String` |

```java
DomainObject.newInstance(context, objectId).deleteObject(context);

DomainObject.deleteObjects(context, ids);
```

- 실패하면 예외가 납니다 (예: 삭제 권한이 없거나 트리거가 막음). `deleteObject` 는 지우다 실패하면 메시지만 담은 `java.lang.Exception` 을 던지므로 `catch (FrameworkException e)` 로는 잡히지 않습니다 ([deleteObject](/jpo/api/domain-object#deleteobject)).
- <Badge type="warning" text="폐기" /> 된 `delete(context)` 는 `deleteObject(context)` 와 같습니다.
- 바깥에 트랜잭션이 있으면 그 안에 묶여서, 바깥이 취소되면 삭제도 되돌아갑니다 ([여러 변경을 한 묶음으로](/jpo/api/write#여러-변경을-한-묶음으로)).
- id 목록이 `StringList` 면 `list.toStringArray()` 로 배열로 바꿔 전달합니다.

## 연결 해제

| 메서드 | 하는 일 | 반환값 |
| --- | --- | --- |
| `DomainRelationship.disconnect(context, relId)` | 연결 하나를 해제함 | `void` |
| `DomainRelationship.disconnect(context, relIds)` | 여러 연결을 한 트랜잭션으로 해제함 | `void` |
| `DomainRelationship.disconnect(context, relId, preserve)` | MQL `disconnect connection $1` 로 해제함. `preserve` 가 `true` 면 from 쪽 객체의 수정 일시를 바꾸지 않음 (MQL 에 `preserve` 를 덧붙임) | `void` |
| `MqlUtil.mqlCommand(context, "disconnect bus $1 relationship $2 from $3", toId, 관계이름, fromId)` | 연결 id 없이 두 객체 id 와 관계 이름으로 해제함 | `String` |

`disconnect` 에는 연결 id 가 있어야 합니다. 조회할 때 같이 받아 둡니다.

| 연결 id 를 받는 방법 | select | 결과 |
| --- | --- | --- |
| `getRelatedObjects` 의 관계 select | `DomainConstants.SELECT_RELATIONSHIP_ID` (`id[connection]`) | 연결된 객체의 값과 그 연결 id 가 같은 행에 들어 있음 |
| `obj.getInfoList(context, select)` | `from[관계이름].id`, `to[관계이름].id` | 그 관계로 만든 연결 전부의 id |

부품과 문서의 연결을 모두 해제하는 예:

```java
StringList relIds = part.getInfoList(context, "from[" + relPartDocument + "].id");
if (!relIds.isEmpty()) {
    DomainRelationship.disconnect(context, relIds.toStringArray());
}
```

고른 문서만 연결을 해제하는 예 (`removeDocIds` 는 연결을 해제할 문서 id 의 `StringList`):

```java
MapList docs = part.getRelatedObjects(context, relPartDocument, "*",
        StringList.create(DomainConstants.SELECT_ID), StringList.create(DomainConstants.SELECT_RELATIONSHIP_ID),
        false, true, (short) 1, null, null, 0);
StringList relIds = new StringList();
for (Object o : docs) {
    Map row = (Map) o;
    if (removeDocIds.contains(row.get(DomainConstants.SELECT_ID))) {
        relIds.add((String) row.get(DomainConstants.SELECT_RELATIONSHIP_ID));
    }
}
if (!relIds.isEmpty()) {
    DomainRelationship.disconnect(context, relIds.toStringArray());
}
```

- 연결된 객체까지 지우려면 연결을 해제한 뒤 [객체 삭제](#객체-삭제) 를 따로 호출합니다.
- 연결을 해제하지 않고 끝 객체만 바꾸려면 `DomainRelationship.setToObject` / `setFromObject` 를 씁니다 ([관계 수정](/jpo/api/write#관계-수정)).
