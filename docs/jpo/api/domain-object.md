# DomainObject 메서드 사양 <Badge type="info" text="원본 분석" />

`com.matrixone.apps.domain.DomainObject` 에 선언된 메서드를 모두 모아 **하는 일, 파라미터, 반환값** 으로 정리한 사양서입니다. 자주 쓰는 메서드를 하고 싶은 일 순서로 보려면 [객체 조회](/jpo/api/read), [객체 생성, 수정](/jpo/api/write), [객체 삭제, 연결 해제](/jpo/api/delete) 를 먼저 봅니다. 예제의 `part`, `relStructure` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다.

샘플: [XX_DomainObjectApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_DomainObjectApi_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 먼저 알아 둘 것

### 클래스 정보

| 항목 | 내용 |
| --- | --- |
| 패키지 | `com.matrixone.apps.domain` (xerinfra.jar) |
| 상속 | `matrix.db.BusinessObject` 를 상속. `promote`, `demote`, `open`, `close` 같은 메서드는 여기서 옴 ([BusinessObject 메서드 사양](/jpo/api/business-object)) |
| 구현 | `DomainConstants`, `DomainSymbolicConstants`, `ImageHolder`. 그래서 `DomainObject.SELECT_NAME` 처럼 상수를 바로 씀 |
| 예외 | 대부분 `FrameworkException` (`matrix.util.MatrixException` 의 하위 클래스). 몇몇은 `Exception`, `MatrixException` |

### 표시

| 표시 | 뜻 |
| --- | --- |
| <Badge type="warning" text="폐기" /> | `@Deprecated` 가 붙은 메서드 (61 개 형태). 지금은 동작하지만 새 코드에는 쓰지 않고, 함께 적은 대체 메서드를 씁니다 |
| <Badge type="tip" text="protected" /> | `DomainObject` 를 상속한 클래스 안에서만 호출할 수 있음. JPO 에서 직접 호출하지 않습니다 |
| <Badge type="info" text="BusinessObject" /> | `DomainObject` 가 아니라 상속받은 `BusinessObject` 에 선언된 메서드 |
| <Badge type="danger" text="검증 필요" /> | 확인하지 못해 추정으로 적은 동작 |

### 표 읽는 법

- **형태** 열의 `obj` 는 `DomainObject` 인스턴스, `DomainObject.` 으로 시작하면 static 메서드입니다.
- 이름 하나에 인자가 다른 형태 (오버로드) 가 여러 개면 한 표에 행으로 모았습니다.
- 값은 모두 문자열이고, 타입 / 관계 / 속성 / 상태 이름은 화면 이름이 아니라 실제 이름을 전달합니다 ([먼저 알아 둘 다섯 가지](/jpo/api/#먼저-알아-둘-다섯-가지)).

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 메서드 | 사양 |
| --- | --- | --- |
| id 로 타입에 맞는 클래스 (`Part` ...) 의 객체 얻기 | `DomainObject.newInstance(context, id)` | [newInstance](#newinstance) |
| 애플리케이션 클래스 (`engineering.Part` ...) 로 객체 얻기 | `DomainObject.newInstance(context, id, app)` | [newInstance](#newinstance) |
| 타입을 알 때 객체를 열지 않고 하위 클래스 객체 만들기 | `DomainObject.newInstance(context, type, app)` | [newInstance](#newinstance) |
| 타입 조회 없이 id 만 담은 객체 만들기 | `new DomainObject(id)` | [new DomainObject](#new-domainobject) |
| 객체 변수 하나를 다른 id 로 다시 쓰기 | `obj.setId(id)` | [setId](#setid) |
| 객체 id 꺼내기 (타입, 이름, 리비전으로 만든 객체 포함) | `obj.getId(context)` | [getId](#getid) |
| 연결된 Image Holder 객체 얻기 | `obj.getImageObject(context)` | [getImageObject](#getimageobject) |
| 값 하나 읽기 | `obj.getInfo(context, select)` | [getInfo](#getinfo) |
| 값 여러 개를 한 번에 읽기 | `obj.getInfo(context, selects)` | [getInfo](#getinfo) |
| 값이 여러 개인 select 를 다른 값과 함께 목록으로 읽기 | `obj.getInfo(context, selects, multiSelects)` | [getInfo](#getinfo) |
| 여러 객체의 값을 한 번에 읽기 | `DomainObject.getInfo(context, ids, selects)` | [getInfo](#getinfo) |
| 값이 여러 개인 select 하나를 목록으로 읽기 | `obj.getInfoList(context, select)` | [getInfoList](#getinfolist) |
| 그 타입이거나 하위 타입인지 확인 | `obj.isKindOf(context, type)` | [isKindOf](#iskindof) |
| 속성 하나 읽기 | `obj.getAttributeValue(context, name)` | [getAttributeValue](#getattributevalue) |
| 모든 속성을 이름 → 값으로 읽기 | `obj.getAttributeMap(context, true)` | [getAttributeMap](#getattributemap) |
| 속성의 타입, 선택값까지 읽기 | `obj.getAttributeDetails(context)` | [getAttributeDetails](#getattributedetails) |
| 속성 값 select 만들기 | `DomainObject.getAttributeSelect(name)` | [getAttributeSelect](#getattributeselect) |
| 타입, 이름 패턴, 조건으로 객체 찾기 | `DomainObject.findObjects(context, type, name, revision, ...)` | [findObjects](#findobjects) |
| 개수를 제한하고 정렬해서 찾기 | `DomainObject.findObjects(context, type, vault, where, selects, limit, orderBy)` | [findObjects](#findobjects) |
| 연결하기 전에 순환 구조가 되는지 확인하기 | `DomainObject.multiLevelRecursionCheck(context, fromId, toId, relPattern, checkRevisions)` | [multiLevelRecursionCheck](#multilevelrecursioncheck) |
| 연결된 객체 목록 받기 (한 단계, 여러 단계) | `obj.getRelatedObjects(context, ..., limit)` | [getRelatedObjects](#getrelatedobjects) |
| 전개한 결과를 타입, 관계, 값 패턴으로 한 번 더 거르기 | `obj.getRelatedObjects(context, ..., limit, includeType, includeRel, includeMap)` | [getRelatedObjects](#getrelatedobjects) |
| 바로 연결된 객체 하나만 받기 | `obj.getRelatedObject(context, relPattern, isFrom, objectSelects, relSelects)` | [getRelatedObject](#getrelatedobject) |
| 그 관계로 연결된 것이 있는지 확인 | `obj.hasRelatedObjects(context, rel, isFrom)` | [hasRelatedObjects](#hasrelatedobjects) |
| 이 객체 → 다른 객체 (id) 로 연결하기 | `obj.addToObject(context, relType, id)` | [addToObject](#addtoobject) |
| 다른 객체 (id) → 이 객체로 연결하기 | `obj.addFromObject(context, relType, id)` | [addFromObject](#addfromobject) |
| 방향을 boolean 으로 골라 하나 연결하기 | `obj.addRelatedObject(context, relType, isFrom, id)` | [addRelatedObject](#addrelatedobject) |
| 여러 객체를 한 트랜잭션으로 연결하기 | `obj.addRelatedObjects(context, relType, isFrom, ids)` | [addRelatedObjects](#addrelatedobjects) |
| 이름, 정책까지 정해 만들면서 바로 연결하기 | `obj.createAndConnect(context, type, name, revision, policy, vault, rel, other, isFrom)` | [createAndConnect](#createandconnect) |
| 상대가 하나뿐이어야 하는 관계에서 상대 바꾸기, 연결 해제하기 | `obj.setRelatedObject(context, rel, isFrom, id)` | [setRelatedObject](#setrelatedobject) |
| 새 객체 만들기 (비운 인자는 기본값) | `obj.createObject(context, type, name, revision, policy, vault)` | [createObject](#createobject) |
| 타입의 기본 정책 이름 알아내기 | `obj.getDefaultPolicy(context, type)` | [getDefaultPolicy](#getdefaultpolicy) |
| 정책의 첫 리비전 알아내기 | `obj.getDefaultRevision(context, policy)` | [getDefaultRevision](#getdefaultrevision) |
| 겹치지 않게 붙일 이름, 리비전 문자열 만들기 | `obj.getUniqueName(prefix)` | [getUniqueName](#getuniquename) |
| 채번기로 이름 받기 | `DomainObject.getAutoGeneratedName(context, generator, series)` | [getAutoGeneratedName](#getautogeneratedname) |
| 객체 복사본 만들기 | `obj.cloneObject(context, newName, null, null, false, false)` | [cloneObject](#cloneobject) |
| 속성 하나 바꾸기 | `obj.setAttributeValue(context, attr, value)` | [setAttributeValue](#setattributevalue) |
| 속성 여러 개를 한 번에 바꾸기 | `obj.setAttributeValues(context, attrs)` | [setAttributeValues](#setattributevalues) |
| 설명 바꾸기 | `obj.setDescription(context, text)` | [setDescription](#setdescription) |
| 이름 바꾸기 | `obj.setName(context, name)` | [setName](#setname) |
| 소유자 바꾸기 | `obj.setOwner(context, user)` | [setOwner](#setowner) |
| 정책 바꾸기 | `obj.setPolicy(context, policy)` | [setPolicy](#setpolicy) |
| vault 바꾸기 | `obj.setVault(context, vault)` | [setVault](#setvault) |
| 마지막 리비전인지 확인하기 | `obj.isLastRevision(context)` | [isLastRevision](#islastrevision) |
| 마지막 리비전 얻기 | `obj.getLastRevision(context)` | [getLastRevision](#getlastrevision) |
| 바로 이전 리비전 얻기 | `obj.getPreviousRevision(context)` | [getPreviousRevision](#getpreviousrevision) |
| 모든 리비전의 값을 한 번에 읽기 | `obj.getRevisionsInfo(context, selects, multiSelects)` | [getRevisionsInfo](#getrevisionsinfo) |
| 리비전 이름을 정해 다음 리비전 만들기 | `obj.reviseObject(context, revision, withFiles)` | [reviseObject](#reviseobject) |
| 목표 상태까지 한 번에 옮기기 | `obj.setState(context, state)` | [setState](#setstate) |
| 다음 상태로 한 단계 승급하기 (promote, 화면에는 "승격") | `obj.promote(context)` | [promote, demote](#promote-demote) |
| 이전 상태로 한 단계 강등하기 (demote) | `obj.demote(context)` | [promote, demote](#promote-demote) |
| 두 상태 사이 서명과 승인 여부 읽기 | `obj.getSignaturesDetails(context, fromState, toState)` | [getSignaturesDetails](#getsignaturesdetails) |
| 객체 하나 지우기 | `obj.deleteObject(context)` | [deleteObject](#deleteobject) |
| 여러 객체를 한 트랜잭션으로 지우기 | `DomainObject.deleteObjects(context, ids)` | [deleteObjects](#deleteobjects) |
| 체크인된 파일 이름과 포맷 목록 받기 | `obj.getAllFormatFiles(context)` | [getAllFormatFiles](#getallformatfiles) |
| 서버 workspace 의 파일을 체크인하기 | `obj.checkinFromServer(context, unlock, append, format, store, fileNames)` | [checkinFromServer](#checkinfromserver) |
| 협업 공간, 조직 바꾸기 | `obj.setPrimaryOwnership(context, project, organization)` | [setPrimaryOwnership](#setprimaryownership) |
| 협업 공간, 조직 비우기 | `obj.removePrimaryOwnership(context)` | [removePrimaryOwnership](#removeprimaryownership) |
| 소유자, 협업 공간, 조직을 한 번에 바꾸기 | `obj.TransferOwnership(context, owner, project, organization)` | [TransferOwnership](#transferownership) |
| 부여된 접근 권한 회수하기 | `obj.revokeAccess(context, grantor, grantee)` | [revokeAccess](#revokeaccess) |

## 이름으로 찾기

DomainObject 에 선언된 메서드 123 개 (생성자 포함) 입니다. **형태** 는 오버로드 개수입니다. **구분** 의 `1 / 2` 는 전체 2 개 형태 가운데 1 개만 그렇다는 뜻입니다.

| 메서드 | 형태 | 구분 | 절 |
| --- | --- | --- | --- |
| [abortTransaction](#aborttransaction) | 1 | <Badge type="warning" text="폐기" /> | [트랜잭션, 권한 전환](#트랜잭션-권한-전환) |
| [addFromObject](#addfromobject) | 1 |  | [연결](#연결) |
| [addFromObjects](#addfromobjects) | 2 | <Badge type="warning" text="폐기" /> 1 / 2 | [연결](#연결) |
| [addRelatedObject](#addrelatedobject) | 1 |  | [연결](#연결) |
| [addRelatedObjects](#addrelatedobjects) | 2 | <Badge type="warning" text="폐기" /> 1 / 2 | [연결](#연결) |
| [addToObject](#addtoobject) | 1 |  | [연결](#연결) |
| [addToObjects](#addtoobjects) | 2 | protected 1, <Badge type="warning" text="폐기" /> 1 / 2 | [연결](#연결) |
| [backupFile](#backupfile) | 1 | protected | [파일](#파일) |
| [changeOwner](#changeowner) | 1 | <Badge type="warning" text="폐기" /> | [값 수정](#값-수정) |
| [changePolicy](#changepolicy) | 1 | <Badge type="warning" text="폐기" /> | [값 수정](#값-수정) |
| [changeVault](#changevault) | 1 | <Badge type="warning" text="폐기" /> | [값 수정](#값-수정) |
| [checkinFromServer](#checkinfromserver) | 2 |  | [파일](#파일) |
| [clear](#clear) | 1 |  | [객체 얻기](#객체-얻기) |
| [cloneObject](#cloneobject) | 4 |  | [생성, 복제](#생성-복제) |
| [cloneWithFileMove](#clonewithfilemove) | 1 |  | [생성, 복제](#생성-복제) |
| [closeObject](#closeobject) | 1 |  | [객체 얻기](#객체-얻기) |
| [commitTransaction](#committransaction) | 1 | <Badge type="warning" text="폐기" /> | [트랜잭션, 권한 전환](#트랜잭션-권한-전환) |
| [confirmDelete](#confirmdelete) | 1 | <Badge type="warning" text="폐기" /> | [삭제](#삭제) |
| [connect](#connect) | 1 | <Badge type="warning" text="폐기" /> | [연결](#연결) |
| [connectFrom](#connectfrom) | 1 | <Badge type="warning" text="폐기" /> | [연결](#연결) |
| [connectTo](#connectto) | 1 | <Badge type="warning" text="폐기" /> | [연결](#연결) |
| [createAndConnect](#createandconnect) | 3 |  | [연결](#연결) |
| [createObject](#createobject) | 2 |  | [생성, 복제](#생성-복제) |
| [createRevision](#createrevision) | 1 | <Badge type="warning" text="폐기" /> | [리비전](#리비전) |
| [debug](#debug) | 3 | protected, <Badge type="warning" text="폐기" /> | [그 밖에](#그-밖에) |
| [delete](#delete) | 2 | <Badge type="warning" text="폐기" /> | [삭제](#삭제) |
| [deleteObject](#deleteobject) | 2 |  | [삭제](#삭제) |
| [deleteObjects](#deleteobjects) | 1 | static | [삭제](#삭제) |
| [demoteWithBL](#demotewithbl) | 1 |  | [상태, 서명](#상태-서명) |
| [new DomainObject](#new-domainobject) | 4 |  | [객체 얻기](#객체-얻기) |
| [editBasicInfo](#editbasicinfo) | 1 | <Badge type="warning" text="폐기" /> | [값 수정](#값-수정) |
| [expandSelect](#expandselect) | 3 | <Badge type="warning" text="폐기" /> | [관계 따라가기](#관계-따라가기) |
| [findObjects](#findobjects) | 11 | static, <Badge type="warning" text="폐기" /> 1 / 11 | [검색](#검색) |
| [getAliasForName](#getaliasforname) | 1 | static, <Badge type="warning" text="폐기" /> | [값 읽기](#값-읽기) |
| [getAllFiles](#getallfiles) | 1 |  | [파일](#파일) |
| [getAllFormatFiles](#getallformatfiles) | 1 |  | [파일](#파일) |
| [getApprovalsInfo](#getapprovalsinfo) | 1 | <Badge type="warning" text="폐기" /> | [상태, 서명](#상태-서명) |
| [getAttribute](#getattribute) | 1 | <Badge type="warning" text="폐기" /> | [속성](#속성) |
| [getAttributeDetails](#getattributedetails) | 1 |  | [속성](#속성) |
| [getAttributeMap](#getattributemap) | 2 |  | [속성](#속성) |
| [getAttributeNames](#getattributenames) | 1 | protected | [속성](#속성) |
| [getAttributeSelect](#getattributeselect) | 1 | static | [속성](#속성) |
| [getAttributeValue](#getattributevalue) | 1 |  | [속성](#속성) |
| [getAutoGeneratedName](#getautogeneratedname) | 1 | static | [생성, 복제](#생성-복제) |
| [getBasicInfo](#getbasicinfo) | 1 | <Badge type="warning" text="폐기" /> | [기본 정보](#기본-정보) |
| [getBusinessObjectData](#getbusinessobjectdata) | 1 |  | [값 읽기](#값-읽기) |
| [getBusSelectList](#getbusselectlist) | 1 | <Badge type="warning" text="폐기" /> | [값 읽기](#값-읽기) |
| [getCachedData](#getcacheddata) | 1 | protected, <Badge type="warning" text="폐기" /> | [그 밖에](#그-밖에) |
| [getCurrentState](#getcurrentstate) | 1 | <Badge type="warning" text="폐기" /> | [기본 정보](#기본-정보) |
| [getDecoratedOid](#getdecoratedoid) | 1 |  | [객체 얻기](#객체-얻기) |
| [getDefaultName](#getdefaultname) | 1 | protected | [생성, 복제](#생성-복제) |
| [getDefaultPolicy](#getdefaultpolicy) | 1 |  | [생성, 복제](#생성-복제) |
| [getDefaultRevision](#getdefaultrevision) | 1 |  | [생성, 복제](#생성-복제) |
| [getDefaultVault](#getdefaultvault) | 1 |  | [생성, 복제](#생성-복제) |
| [getErrorMessage](#geterrormessage) | 1 | static | [기본 정보](#기본-정보) |
| [getFirstRevision](#getfirstrevision) | 1 | protected | [리비전](#리비전) |
| [getId](#getid) | 2 | <Badge type="warning" text="폐기" /> 1 / 2 | [객체 얻기](#객체-얻기) |
| [getImageObject](#getimageobject) | 1 |  | [기본 정보](#기본-정보) |
| [getInfo](#getinfo) | 10 | static 4 / 10 | [값 읽기](#값-읽기) |
| [getInfoList](#getinfolist) | 2 |  | [값 읽기](#값-읽기) |
| [getLastRevision](#getlastrevision) | 1 |  | [리비전](#리비전) |
| [getLicenseReservedAPPS](#getlicensereservedapps) | 1 |  | [그 밖에](#그-밖에) |
| [getMajorRevisions](#getmajorrevisions) | 1 |  | [리비전](#리비전) |
| [getName](#getname) | 1 | <Badge type="warning" text="폐기" /> | [기본 정보](#기본-정보) |
| [getNextStateSignature](#getnextstatesignature) | 1 |  | [상태, 서명](#상태-서명) |
| [getObject](#getobject) | 3 | static, <Badge type="warning" text="폐기" /> | [객체 얻기](#객체-얻기) |
| [getObjectDetails](#getobjectdetails) | 1 | static | [기본 정보](#기본-정보) |
| [getObjects](#getobjects) | 1 | <Badge type="warning" text="폐기" /> | [관계 따라가기](#관계-따라가기) |
| [getObjectSelectList](#getobjectselectlist) | 1 |  | [값 읽기](#값-읽기) |
| [getParentInfo](#getparentinfo) | 1 | protected, <Badge type="warning" text="폐기" /> | [관계 따라가기](#관계-따라가기) |
| [getPolicies](#getpolicies) | 1 | <Badge type="warning" text="폐기" /> | [기본 정보](#기본-정보) |
| [getPreviousRevision](#getpreviousrevision) | 1 |  | [리비전](#리비전) |
| [getRelatedObject](#getrelatedobject) | 1 |  | [관계 따라가기](#관계-따라가기) |
| [getRelatedObjects](#getrelatedobjects) | 9 | <Badge type="warning" text="폐기" /> 3 / 9 | [관계 따라가기](#관계-따라가기) |
| [getRelationship](#getrelationship) | 1 | protected, <Badge type="warning" text="폐기" /> | [관계 따라가기](#관계-따라가기) |
| [getRelationshipSelectList](#getrelationshipselectlist) | 1 |  | [값 읽기](#값-읽기) |
| [getRevision](#getrevision) | 1 | <Badge type="warning" text="폐기" /> | [기본 정보](#기본-정보) |
| [getRevisions](#getrevisions) | 1 | <Badge type="warning" text="폐기" /> | [리비전](#리비전) |
| [getRevisionsInfo](#getrevisionsinfo) | 2 |  | [리비전](#리비전) |
| [getRouteInfoForBranches](#getrouteinfoforbranches) | 1 |  | [상태, 서명](#상태-서명) |
| [getRouteInfoForStates](#getrouteinfoforstates) | 1 | <Badge type="warning" text="폐기" /> | [상태, 서명](#상태-서명) |
| [getShortUniqueName](#getshortuniquename) | 3 | <Badge type="warning" text="폐기" /> 1 / 3 | [생성, 복제](#생성-복제) |
| [getSignaturesDetails](#getsignaturesdetails) | 2 |  | [상태, 서명](#상태-서명) |
| [getState](#getstate) | 1 | protected, <Badge type="warning" text="폐기" /> | [기본 정보](#기본-정보) |
| [getType](#gettype) | 1 | <Badge type="warning" text="폐기" /> | [기본 정보](#기본-정보) |
| [getTypeAttributeNames](#gettypeattributenames) | 1 | static, protected | [속성](#속성) |
| [getTypeAttributes](#gettypeattributes) | 1 | static, protected | [속성](#속성) |
| [getUniqueName](#getuniquename) | 4 | <Badge type="warning" text="폐기" /> 1 / 4 | [생성, 복제](#생성-복제) |
| [gotoState](#gotostate) | 1 | <Badge type="warning" text="폐기" /> | [상태, 서명](#상태-서명) |
| [hasObjects](#hasobjects) | 1 | protected, <Badge type="warning" text="폐기" /> | [관계 따라가기](#관계-따라가기) |
| [hasRelatedObjects](#hasrelatedobjects) | 1 |  | [관계 따라가기](#관계-따라가기) |
| [isKindOf](#iskindof) | 1 |  | [값 읽기](#값-읽기) |
| [isLastRevision](#islastrevision) | 1 |  | [리비전](#리비전) |
| [multiLevelRecursionCheck](#multilevelrecursioncheck) | 1 | static | [검색](#검색) |
| [newInstance](#newinstance) | 8 | static | [객체 얻기](#객체-얻기) |
| [openObject](#openobject) | 1 |  | [객체 얻기](#객체-얻기) |
| [popContext](#popcontext) | 1 | static, protected, <Badge type="warning" text="폐기" /> | [트랜잭션, 권한 전환](#트랜잭션-권한-전환) |
| [promoteWithBL](#promotewithbl) | 1 |  | [상태, 서명](#상태-서명) |
| [pushContext](#pushcontext) | 2 | static, protected, <Badge type="warning" text="폐기" /> | [트랜잭션, 권한 전환](#트랜잭션-권한-전환) |
| [querySelect](#queryselect) | 2 | static, <Badge type="warning" text="폐기" /> | [검색](#검색) |
| [removePrimaryOwnership](#removeprimaryownership) | 1 |  | [소유권, 접근 권한](#소유권-접근-권한) |
| [resetAttributes](#resetattributes) | 1 |  | [값 수정](#값-수정) |
| [reviseObject](#reviseobject) | 2 |  | [리비전](#리비전) |
| [revokeAccess](#revokeaccess) | 1 |  | [소유권, 접근 권한](#소유권-접근-권한) |
| [setAttributeValue](#setattributevalue) | 1 |  | [값 수정](#값-수정) |
| [setAttributeValues](#setattributevalues) | 1 |  | [값 수정](#값-수정) |
| [setCachedData](#setcacheddata) | 1 | protected, <Badge type="warning" text="폐기" /> | [그 밖에](#그-밖에) |
| [setDebug](#setdebug) | 1 | static, <Badge type="warning" text="폐기" /> | [그 밖에](#그-밖에) |
| [setDescription](#setdescription) | 1 |  | [값 수정](#값-수정) |
| [setId](#setid) | 1 |  | [객체 얻기](#객체-얻기) |
| [setLicenseReservedAPPS](#setlicensereservedapps) | 1 |  | [그 밖에](#그-밖에) |
| [setName](#setname) | 1 |  | [값 수정](#값-수정) |
| [setOwner](#setowner) | 1 |  | [값 수정](#값-수정) |
| [setPolicy](#setpolicy) | 1 |  | [값 수정](#값-수정) |
| [setPrimaryOwnership](#setprimaryownership) | 2 |  | [소유권, 접근 권한](#소유권-접근-권한) |
| [setRelatedObject](#setrelatedobject) | 1 |  | [연결](#연결) |
| [setRelationship](#setrelationship) | 1 | protected, <Badge type="warning" text="폐기" /> | [연결](#연결) |
| [setSavePoint](#setsavepoint) | 1 | static, <Badge type="warning" text="폐기" /> | [트랜잭션, 권한 전환](#트랜잭션-권한-전환) |
| [setState](#setstate) | 2 |  | [상태, 서명](#상태-서명) |
| [setVault](#setvault) | 1 |  | [값 수정](#값-수정) |
| [startTransaction](#starttransaction) | 1 | <Badge type="warning" text="폐기" /> | [트랜잭션, 권한 전환](#트랜잭션-권한-전환) |
| [TransferOwnership](#transferownership) | 1 |  | [소유권, 접근 권한](#소유권-접근-권한) |
| [validateSelectedAttributes](#validateselectedattributes) | 2 |  | [속성](#속성) |

## 객체 얻기

객체 변수를 만들고, 다른 객체를 가리키게 하고, id 를 꺼내고, 열고 닫는 메서드입니다. 대부분 서버를 호출하지 않고 변수에 id 만 저장합니다. 어떤 것을 쓸지는 [객체 얻기](/jpo/api/read#객체-얻기) 에도 정리되어 있습니다.

### new DomainObject

서버를 호출하지 않고 객체 변수를 만듭니다. 타입을 읽지 않으므로 클래스는 언제나 `DomainObject` 입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `new DomainObject()` | 없음 | id 가 없는 빈 객체 |
| `new DomainObject(id)` | `id`: 객체 id | 그 id 를 담은 객체 |
| `new DomainObject(decoratedOid)` | `decoratedOid`: `DecoratedOid`. 안의 id (`getOID()`) 만 씀 | 그 id 를 담은 객체 |
| `new DomainObject(bo)` | `bo`: `BusinessObject` | `bo` 의 id, 이름, 타입, 리비전, vault 를 복사한 객체. 열린 상태는 복사하지 않음 |

- 객체가 있는지, id 가 맞는지 확인하지 않습니다. 이 단계에서는 없는 id 여도 예외가 나지 않습니다.
- `DomainObject(String)`, `DomainObject(DecoratedOid)` 는 `throws Exception` 으로 선언되어 있어 `try` 나 `throws Exception` 이 필요합니다.
- `new DomainObject(id)` 는 이름 필드에도 id 를 넣습니다. 열기 전에 context 없는 `getName()` 을 호출하면 이름이 아니라 id 를 반환합니다.
- `Part`, `Document` 같은 하위 클래스가 필요하면 [newInstance](#newinstance) 를 씁니다.

```java
DomainObject plain = new DomainObject(objectId);
String name = plain.getInfo(context, DomainConstants.SELECT_NAME);
DomainObject lastPart = new DomainObject(part.getLastRevision(context));
```

### newInstance

id 로 그 타입에 등록된 클래스 (`Part`, `Document` ...) 의 객체를 만듭니다. id 대신 타입 이름을 전달하면 그 타입 클래스의 빈 객체를 만듭니다. OOTB 가 가장 많이 쓰는 형태는 `newInstance(context, id)` 입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.newInstance(context)` | 없음 | id 가 없는 빈 `DomainObject`. [생성](/jpo/api/write#생성) 전에 씀 |
| `DomainObject.newInstance(context, id)` | `id`: 객체 id. id 모양이 아니면 타입 이름으로 봄 | id 를 담은, 타입에 맞는 클래스의 객체. 타입 이름이면 그 클래스의 빈 객체 |
| `DomainObject.newInstance(context, id, app)` | `app`: 애플리케이션 이름 (`DomainConstants.ENGINEERING` = `"Engineering"`, `PROGRAM` = `"Program"` ...). 대소문자 무관. `null` 이면 주지 않은 것과 같음 | 위와 같고, 그 애플리케이션의 매핑 파일에서도 클래스를 찾음 |
| `DomainObject.newInstance(context, id, app, intf)` | `intf`: interface 이름. 객체에 이 interface 가 추가되어 있으면 타입 대신 interface 로 클래스를 찾음 (매핑 파일의 `interface_` 항목) | 위와 같음 |
| `DomainObject.newInstance(context, bo)` | `bo`: `BusinessObject` | `bo` 의 id 를 담은, 타입에 맞는 클래스의 객체 |
| `DomainObject.newInstance(context, bo, app)` | `bo`, `app`: 위와 같음 | 위와 같고 `app` 의 매핑 파일에서도 찾음 |
| `DomainObject.newInstance(context, decoratedOid)` | `decoratedOid`: `DecoratedOid` (`"type:타입#id"` 를 푼 것) | 그 안의 타입으로 찾은 클래스의 객체. 타입이 비어 있으면 `DomainObject` |
| `DomainObject.newInstance(context, decoratedOid, app)` | `decoratedOid`, `app`: 위와 같음 | 위와 같고 `app` 의 매핑 파일에서도 찾음 |

객체를 여는지는 형태마다 다릅니다.

| 형태 | 서버에서 하는 일 |
| --- | --- |
| `newInstance(context)`, 타입 이름을 전달한 형태, `DecoratedOid` 형태 | 객체를 열지 않음 |
| `newInstance(context, id ...)` | 타입을 읽으려고 `new BusinessObject(id)` 를 따로 열고 닫음. `intf` 를 주면 MQL `print bus` 를 한 번 더 호출 |
| `newInstance(context, bo ...)` | `bo` 가 닫혀 있으면 열고, 타입을 읽은 뒤 닫음. 열려 있었으면 그대로 둠 |

- 어느 형태든 반환받은 객체는 열려 있지 않고 id 만 담겨 있습니다 (`bo` 형태도 이름, 리비전은 복사하지 않음).
- 문자열이 `11111.22222.33333.44444` 처럼 점으로 이은 숫자 네 개이거나, 32 자 이상의 16 진수 (physicalid) 가 들어 있으면 id 로 봅니다. 그 밖의 문자열은 타입 이름으로 봐서 id 없는 객체가 옵니다. 잘못된 id 를 전달해도 예외 없이 빈 객체가 올 수 있습니다.
- `id` 로 보인 값의 객체가 없으면 타입을 읽을 때 `FrameworkException` 이 납니다. `null` 을 전달하면 `NullPointerException` 입니다.
- 타입을 이미 알면 `newInstance(context, type)` 나 `newInstance(context, type, app)` 로 클래스만 정하고 `setId(id)` 로 id 를 넣어 객체 열기를 건너뜁니다 (OOTB `emxGenericDocumentBase_mxJPO.java`, `emxECPartBase_mxJPO.java`).

클래스는 매핑 파일 (`.properties`) 에서 아래 순서로 찾습니다.

1. `emxFramework.BeanMapping.PreliminarySearchFiles` 의 파일 (OOTB 값은 `emxIntegrationsBeanMappingFile`, `emxmxclearcaseMappingFile`)
2. `app` 을 주면 `emx<app>MappingFile` (예: `emxEngineeringMappingFile`). `emxFramework.ApplicationList` 에 있는 애플리케이션만 읽음
3. `emxCommonMappingFile`

- 파일의 항목은 `type_Part=com.matrixone.apps.common.Part` 처럼 심볼릭 이름 = 클래스 이름입니다. 타입이 없으면 같은 파일에서 상위 타입을 차례로 찾고, 그래도 없으면 다음 파일에서 찾습니다.
- 끝까지 없으면 `DomainObject` 입니다. 찾은 클래스가 `DomainObject` 하위가 아니면 `FrameworkException` 입니다.

| 호출한 형태 (타입이 `Part` 인 id) | 받는 클래스 |
| --- | --- |
| `DomainObject.newInstance(context, id)` | `com.matrixone.apps.common.Part` |
| `DomainObject.newInstance(context, id, DomainConstants.ENGINEERING)` | `com.matrixone.apps.engineering.Part` |
| 어느 매핑 파일에도 없는 타입 | `com.matrixone.apps.domain.DomainObject` |

```java
DomainObject empty = DomainObject.newInstance(context);
DomainObject engPart = DomainObject.newInstance(context, objectId, DomainConstants.ENGINEERING);
DomainObject typed = DomainObject.newInstance(context, typePart);
typed.setId(objectId);
DomainObject prevPart = DomainObject.newInstance(context, part.getPreviousRevision(context));
```

### getObject

<Badge type="warning" text="폐기" /> 대신 `newInstance` 를 씁니다. (안에서 같은 인자로 `newInstance` 만 호출)

같은 인자로 [newInstance](#newinstance) 를 호출해 반환합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getObject(context, id)` | `id`: 객체 id | `newInstance(context, id)` 결과 |
| `DomainObject.getObject(context, bo)` | `bo`: `BusinessObject` | `newInstance(context, bo)` 결과 |
| `DomainObject.getObject(context, decoratedOid)` | `decoratedOid`: `DecoratedOid` | `newInstance(context, decoratedOid.getOID())` 결과. 안의 타입은 쓰지 않고 객체를 열어 다시 읽음 |

### setId

같은 객체 변수가 다른 id 를 가리키게 합니다. 반복문에서 객체 변수 하나를 다시 쓸 때 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setId(id)` | `id`: 객체 id | 없음 (`void`) |

- 지금 id 가 있고 새 id 와 다르면 먼저 [clear](#clear) 를 호출합니다 (닫고 캐시를 비움). 같은 id 면 비우지 않습니다.
- 서버를 호출하지 않고 타입도 다시 읽지 않습니다. 클래스는 그대로라서 `Part` 객체에 문서 id 를 넣어도 `Part` 객체입니다.
- 이름, 타입, 리비전 필드는 바꾸지 않습니다. context 없는 `getName()`, `getTypeName()`, `getRevision()` 은 다시 열기 전까지 이전 객체의 값을 반환합니다. `getInfo` 처럼 안에서 객체를 여는 메서드는 새 id 로 읽습니다.
- `null`, `""` 도 그대로 넣습니다. 예외 없이 디버그 경고만 남깁니다 ([setDebug](#setdebug) 로 켠 때만 출력).
- id 가 비면 `BusinessObject.open` 은 남아 있는 타입, 이름, 리비전, vault 로 엽니다. 이전 객체를 열었던 변수에 빈 id 를 넣으면 다음 `getInfo`, `getId(context)` 가 이전 객체를 다시 열려고 하므로 빈 id 는 넣기 전에 거릅니다.

```java
DomainObject obj = DomainObject.newInstance(context);
for (String id : ids) {
    obj.setId(id);
    String name = obj.getInfo(context, DomainConstants.SELECT_NAME);
}
```

### getId

객체 id 를 꺼냅니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getId(context)` | 없음 | `String`. 객체 id. 닫혀 있으면 열어서 읽고 다시 닫음 |
| `obj.getId()` <Badge type="warning" text="폐기" /> | 없음 | `String`. 변수에 저장된 id. 서버를 호출하지 않음 |

- 둘 다 id 가 없으면 `FrameworkException` (`emxFramework.Beans.DomainObject.MissingObjectId` 문구) 입니다.
- `getId(context)` 는 열면서 id 를 받아 오므로 타입, 이름, 리비전, vault 만 담긴 객체 (`new BusinessObject(type, name, revision, vault)` 로 만든 것) 에서도 id 가 나옵니다. `getId()` 는 이런 객체에서 예외입니다.
- id 를 담은 객체 (`newInstance(context, id)`, `new DomainObject(id)`) 라도 닫혀 있으면 `getId(context)` 는 서버를 한 번 호출합니다.
- `getId()` 대신 `getObjectId()` (`BusinessObject` 메서드) 를 씁니다. 같은 필드를 읽고, id 가 없으면 예외 대신 `null` 을 반환합니다.
- 새로 만든 객체의 id 는 [생성](/jpo/api/write#생성) 처럼 `createObject` 뒤에 `getId(context)` 로 꺼냅니다.

```java
DomainObject byTnr = new DomainObject(new BusinessObject(typePart, "P-0001", "A", context.getVault().getName()));
String id = byTnr.getId(context);
String partId = part.getObjectId();
```

### getDecoratedOid

타입과 id 를 함께 담은 `DecoratedOid` 를 만듭니다. OOTB JPO 에서는 쓰지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getDecoratedOid(context)` | 없음 | `DecoratedOid`. `toString()` 은 `"type:타입#id"` |

- 타입은 `getType(context)` (객체를 열어 읽음), id 는 `getId()` 로 채웁니다. 이 값을 `newInstance(context, decoratedOid)` 에 전달하면 타입을 다시 읽지 않습니다.

### openObject

객체가 닫혀 있으면 엽니다. 반환값을 [closeObject](#closeobject) 에 전달하면 이번에 연 경우에만 닫습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.openObject(context)` | 없음 | `boolean`. 이번에 열었으면 `true`, 이미 열려 있었으면 `false` |

- 이미 열려 있으면 서버를 호출하지 않습니다. 열다 실패하면 `FrameworkException` 입니다.
- 열면 id, 타입, 이름, 리비전, vault 가 채워져 context 없는 `getName()`, `getTypeName()`, `getRevision()` 으로 꺼낼 수 있습니다 ([open / close](/jpo/api/read#ootb-에-남아-있는-방식-open-close)).
- `getName(context)`, `getId(context)`, `getInfo` 같은 메서드도 안에서 `openObject` 와 `closeObject` 로 열고 닫습니다. 새 코드는 [getInfo](#getinfo) 로 읽습니다.

```java
boolean opened = part.openObject(context);
try {
    String name = part.getName();
    String revision = part.getRevision();
} finally {
    part.closeObject(context, opened);
}
```

### closeObject

두 번째 인자가 `true` 일 때만 객체를 닫습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.closeObject(context, close)` | `close`: `true` 면 닫음, `false` 면 아무것도 안 함. 보통 `openObject` 결과를 넣음 | 없음 |

- 닫을 때 난 `MatrixException` 은 버립니다. 닫을 때는 서버를 호출하지 않고 변수의 열린 상태와 기본 정보 캐시만 지웁니다 ([close](/jpo/api/business-object#close)).
- `closeObject(context, true)` 는 다른 코드가 열어 둔 것도 닫습니다.

### clear

객체 변수에 저장된 캐시를 비우고 닫습니다. 가리키는 객체는 바뀌지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.clear()` | 없음 | 없음 |

- 비우는 것: `setCachedData` 캐시, `getRevisions(context, selects, true)` 가 담아 둔 리비전 목록, `getInfo` 등이 다시 쓰는 select 목록 (`getObjectSelectList`, `getRelationshipSelectList`). 비운 뒤 객체를 닫습니다.
- id, 이름, 타입, 리비전은 그대로입니다.
- id 가 바뀔 때는 `setId` 가 알아서 호출하므로 `clear()` 다음 `setId(id)` (OOTB `emxResourcePlanTemplateBase_mxJPO.java`) 의 `clear()` 는 같은 id 를 다시 넣을 때만 차이가 납니다.
- OOTB 의 `.clear()` 는 대부분 `StringList`, `MapList`, `Map` 의 것입니다.

## 기본 정보

이름, 타입, 상태 같은 기본 값을 읽는 메서드입니다. 이름, 타입, 리비전, 상태를 읽는 getter 는 모두 폐기되었고 [getInfo](#getinfo) 로 대신합니다.

### getName

<Badge type="warning" text="폐기" /> 대신 `getInfo(context, DomainConstants.SELECT_NAME)` 을 씁니다. (안에서 객체를 열어 열 때 받은 이름을 반환함)

객체의 이름을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getName(context)` | 없음 | `String`. 이름 |

- `getInfo` 를 호출하지 않고 `openObject` → `getName()` → `closeObject` 로 읽습니다. 닫혀 있으면 호출할 때마다 엽니다.

### getType

<Badge type="warning" text="폐기" /> 대신 `getInfo(context, DomainConstants.SELECT_TYPE)` 을 씁니다. (안에서 객체를 열어 타입 이름을 반환함)

객체의 타입 이름을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getType(context)` | 없음 | `String`. 타입 이름 |

- `openObject` → `FrameworkUtil.getType(context, this)` → `closeObject` 로 읽습니다.

### getRevision

<Badge type="warning" text="폐기" /> 대신 `getInfo(context, DomainConstants.SELECT_REVISION)` 을 씁니다. (안에서 객체를 열어 열 때 받은 리비전을 반환함)

객체의 리비전을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRevision(context)` | 없음 | `String`. 리비전 |

- `openObject` → `getRevision()` → `closeObject` 로 읽고, 실패하면 `FrameworkException` 입니다.

### getCurrentState

<Badge type="warning" text="폐기" /> 상태 이름만 필요하면 대신 `getInfo(context, DomainConstants.SELECT_CURRENT)` 를 씁니다. (OOTB `emxECRBase_mxJPO.java` 도 `getCurrentState(context).getName()` 을 이렇게 바꿔 둠)

현재 상태를 `State` 객체로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getCurrentState(context)` | 없음 | `matrix.db.State`. 현재 상태. 못 찾으면 `null` |

- 객체를 열고 `getStates(context)` (정책의 상태 목록) 에서 `isCurrent()` 인 것을 고릅니다. `State` 객체가 꼭 필요하면 `getStates(context)` 를 직접 씁니다.

### getState

<Badge type="warning" text="폐기" /> 대신 `getStates(context)` 에서 이름으로 고릅니다. (안에서 하는 일과 같음)
<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

정책의 상태 하나를 이름으로 찾습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `getState(context, stateName)` | `stateName`: 상태 이름. 대소문자 무관 | `matrix.db.State`. 없으면 `null` |

### getPolicies

<Badge type="warning" text="폐기" /> 대신 `mxType.getPolicies(context, type, false)` 를 씁니다. (안에서 이 객체의 타입으로 이것만 호출. OOTB `emxChangeBase_mxJPO.java` 도 이렇게 바꿔 둠)

이 객체의 **타입** 에 쓸 수 있는 정책 목록을 받습니다. 객체에 지정된 정책 하나는 `getInfo(context, DomainConstants.SELECT_POLICY)` 로 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getPolicies(context)` | 없음 | `MapList`. 정책마다 Map 하나. 키는 `name`, `description`, `revision` (첫 리비전), `formats` (`StringList`), `defaultFormat`, `store` |

### getObjectDetails

id 하나로 physicalid, 타입, 이름, Title, V_Name 을 한 번에 읽습니다. OOTB JPO 에서는 쓰지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getObjectDetails(context, id)` | `id`: 객체 id | `Map`. 키는 `physicalid`, `type`, `name`, `attribute[Title]`, `attribute[V_Name]`, `id`. 값은 `String` |

- `new DomainObject(id).getInfo(context, selects)` 와 같습니다. 두 속성 키는 `DomainConstants.SELECT_ATTRIBUTE_TITLE`, `SELECT_ATTRIBUTE_VNAME` (`attribute_Title`, `attribute_V_Name` 의 실제 이름) 이고, `id` 는 `getInfo` 가 더한 것입니다.
- `throws Exception` 으로 선언되어 있습니다.

### getBasicInfo

<Badge type="warning" text="폐기" /> 대신 `getInfo(context, selects)` 와 [getAttributeMap](#getattributemap) 을 씁니다. (안에서 MQL `print bus` 로 기본 항목을, `getAttributes` 로 속성을 읽음)

기본 항목과 속성을 두 행짜리 `MapList` 로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getBasicInfo(context)` | 없음 | `MapList` 두 행. 0 번 행: `type`, `name`, `revision`, `owner`, `description`. 1 번 행: 속성 이름 → 속성 정보 Map (`name`, `value`, `type`, `choices`, `multiline`) |

- 0 번 행은 MQL `print bus $1 select type name revision owner description dump` 결과를 `|~|` 로 잘라 채웁니다. 자를 때 `StringTokenizer` 를 써서 `|` 와 `~` 를 각각 구분 문자로 보고 빈 값을 건너뜁니다. 리비전이 비어 있거나 설명에 `|`, `~` 가 있으면 값의 순서가 밀려 다른 키에 들어갑니다.
- 1 번 행의 `type` 은 `string`, `integer`, `real`, `timestamp`, `boolean`, `undefined` 중 하나, `choices` 는 `StringList`, `multiline` 은 `"true"` / `"false"` 입니다.
- id 는 `getId()` 로 읽어서 id 가 없으면 `FrameworkException` 입니다.

### getImageObject

이 객체에 연결된 Image Holder 객체를 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getImageObject(context)` | 없음 | `com.matrixone.apps.domain.Image`. Image Holder 가 없으면 `null` |

- `DomainObject.SELECT_IMAGE_HOLDER_ID` (`to[relationship_ImageHolder 의 실제 이름].from.id`) 를 `getInfo` 로 읽어 `newInstance(context, id)` 로 만듭니다.
- `emxCommonMappingFile` 에 `type_ImageHolder=com.matrixone.apps.domain.Image` 로 등록되어 있어 `Image` 로 옵니다. 다른 클래스가 나오면 `FrameworkException` 입니다.

### getErrorMessage

받은 예외에서 화면에 보여 줄 오류 문구를 꺼냅니다. OOTB JPO 에서는 쓰지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getErrorMessage(context, e)` | `e`: 받은 예외 | `String`. 오류 문구 |

아래 순서로 정합니다.

1. `context` 에 쌓인 client task 를 읽고 비웁니다 (서버가 화면에 보여 주려고 모아 둔 `notice`, `warning`, `error` 메시지).
2. 예외 메시지 (`getLocalizedMessage()`) 에 `1500028` 이나 `1500019` 가 있으면 영어 고정 문구 `User does not have necessary privileges or selected object is not in correct maturity state for this operation.`
3. client task 가 있었으면 마지막 task 의 내용 (`getTaskData()`)
4. 없으면 메시지를 정규식 `" [A-Za-z]+:"` 로 자른 조각: 조각이 다섯 개 이상이면 세 번째, 메시지에 `System Error` 가 있으면 두 번째 (그 안에 `java.lang.Exception:` 이 있으면 그 뒤), 아니면 첫 번째. 자르다 실패하면 메시지 그대로

- 메시지가 `null` 이면 `""` 로 봅니다. `throws MatrixException` 으로 선언되어 있습니다.

## 값 읽기

select 문자열로 이 객체 (또는 여러 객체) 의 값을 읽는 메서드와, select 목록을 만드는 메서드입니다. 쓰는 법과 결과 모양은 [객체 조회](/jpo/api/read#값-읽기-getinfo) 에도 있습니다.

### getInfo

select 로 값을 읽습니다. 인스턴스 형태는 이 객체 하나, static 형태는 id 배열의 객체들을 한 번에 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getInfo(context, select)` | `select`: 읽을 select 하나 (`name`, `attribute[속성이름]` ...) | `String`. 값이 여러 개면 첫 값. 서버가 값을 주지 않으면 `null` |
| `obj.getInfo(context, select, substitute)` | `substitute`: `true` 면 결과의 키에서 대괄호 안을 실제로 찾은 이름으로 바꿈, `false` 면 넣은 select 를 그대로 키로 씀 (표 아래 설명). 위 형태는 `true` | 위와 같음 |
| `obj.getInfo(context, selects)` | `selects`: 읽을 select 목록 (`StringList`). `null` 이면 `id`, `type` 만 읽음 | `Map` (select → 값). `id`, `type` 이 늘 함께 들어 있음. 값은 `String` (여러 개면 첫 값). `NEW_MULTI_VALUE_LIST` 에 있는 select (`state` ...) 만 `StringList` |
| `obj.getInfo(context, selects, substitute)` | `substitute`: 위와 같음 | 위와 같음 |
| `obj.getInfo(context, selects, multiSelects)` | `multiSelects`: 값을 목록으로 받을 select (`Collection`. `StringList` 를 전달해도 됨). `null` 이면 모든 select 가 첫 값 `String` | `Map`. `multiSelects` 와 `NEW_MULTI_VALUE_LIST` 에 있는 select 는 `StringList`, 나머지는 `String`. `id`, `type` 은 더하지 않음 |
| `obj.getInfo(context, selects, multiSelects, substitute)` | `substitute`: 위와 같음 | 위와 같음 |
| `DomainObject.getInfo(context, ids, selects)` | `ids`: 읽을 객체 id 배열 (`String[]`). `selects`: 읽을 select. `null` 이면 빈 목록으로 호출 | `MapList`. 객체마다 Map 하나. 넣은 select 만 들어 있음. 값이 여러 개면 `\u0007` 로 이어 붙인 `String`. `NEW_MULTI_VALUE_LIST` 에 있는 select 는 `StringList` |
| `DomainObject.getInfo(context, ids, selects, substitute)` | `substitute`: 위와 같음 | 위와 같음 |
| `DomainObject.getInfo(context, ids, selects, multiSelects)` | `multiSelects`: 목록으로 받을 select. `null` 이면 `NEW_MULTI_VALUE_LIST` 의 select 까지 모두 `String` | `MapList`. `multiSelects` 와 `NEW_MULTI_VALUE_LIST` 에 있는 select 는 `StringList`, 나머지는 `String` |
| `DomainObject.getInfo(context, ids, selects, multiSelects, substitute)` | `substitute`: 위와 같음 | 위와 같음 |

- 인스턴스 형태는 객체가 열려 있지 않으면 `open` 하고, 읽은 뒤 이번에 연 경우에만 `close` 합니다. 트랜잭션은 열지 않습니다. static 형태는 객체를 열지 않고 `BusinessObject.getSelectBusinessObjectData` 로 한 번에 읽습니다.
- 인스턴스 형태는 서버 값을 모두 목록으로 받은 뒤, 목록으로 받을 select 가 아니면 첫 값 (`get(0)`) 만 남깁니다. 그래서 `from[관계].to.id` 처럼 값이 여러 개여도 `String` 하나만 옵니다. 전부 받으려면 `multiSelects` 에 넣거나 [getInfoList](#getinfolist) 를 씁니다.
- `NEW_MULTI_VALUE_LIST` 에는 `state`, `format.file.name`, `format.file.size`, `format.file.format`, `format.file.modified`, `grantor`, `grantee`, `granteeaccess` 와 몇몇 앱 select 가 들어 있습니다. `getInfo(context, selects)` 결과에서 이 값을 `(String)` 으로 꺼내면 `ClassCastException` 이 납니다. 값 하나 형태 `getInfo(context, "state")` 는 첫 값 `String` 입니다.
- 전달한 `selects` 는 바뀌지 않습니다 (`getInfo(context, selects)` 는 복사본에 `id`, `type` 을 더함). `getInfo(context, selects, multiSelects)` 에 `selects` 를 `null` 로 전달하면 예외입니다.
- 서버가 반환하지 않은 select (연결이 없는 `from[관계].to.id` 등) 는 결과 Map 에 키가 없어 `get` 이 `null` 입니다.
- `substitute` 는 `from[관계|조건].to.id`, `access[*].businessobject` 처럼 대괄호 안에 조건이나 `*`, 상위 관계 이름을 적은 select 에서만 차이가 납니다. `true` (없는 형태도 같음) 면 키의 대괄호 안이 실제로 찾은 이름으로 바뀌어 (`from[관계].to.id`), 넣은 select 로 꺼내면 `null` 이고 `multiSelects` 에 넣어도 목록으로 받지 못합니다. 이런 select 는 `false` 를 전달해 읽습니다. `attribute[속성이름]`, `from[관계].to.id` 처럼 이름만 적은 select 는 어느 쪽이든 같습니다.

```java
String name = part.getInfo(context, DomainConstants.SELECT_NAME);
String docSelect = "from[" + relPartDocument + "].to.id";
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_CURRENT, docSelect),
        StringList.create(docSelect));
String current = (String) info.get(DomainConstants.SELECT_CURRENT);
StringList attachedDocIds = (StringList) info.get(docSelect);
MapList rows = DomainObject.getInfo(context, ids,
        StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_NAME));
```

`info` 의 모양 (값은 예시). `multiSelects` 를 준 형태라 `id`, `type` 이 없습니다.

```text
{current=Release, from[My Part Document].to.id=[11111.22222.33333.77777, 11111.22222.33333.88888]}
```

### getInfoList

값이 여러 개일 수 있는 select 하나를 목록으로 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getInfoList(context, select)` | `select`: 읽을 select (`from[관계].to.id` ...) | `StringList`. 값이 하나여도 목록. 값이 없으면 빈 목록 |
| `obj.getInfoList(context, select, substitute)` | `substitute`: [getInfo](#getinfo) 의 마지막 `boolean` 과 같음. 위 형태는 `true` | 위와 같음 |

- 안에서 `getInfo(context, [select], [select], substitute)` 를 호출하고 그 select 의 값을 꺼냅니다. 객체 `open` / `close` 도 `getInfo` 와 같습니다.
- 결과에 그 select 키가 없으면 빈 목록입니다. 단, 서버가 다른 키로 값을 줬으면 (`substitute` 가 `true` 인데 대괄호 안에 조건이나 `*` 를 적은 경우) 키마다 `"키 = 첫 값"` 문자열을 담은 목록이 옵니다. 이런 select 는 `getInfoList(context, select, false)` 로 읽습니다.

```java
StringList childIds = part.getInfoList(context, "from[" + relStructure + "].to.id");
StringList parentIds = part.getInfoList(context, "to[" + relStructure + "].from.id");
```

### getBusinessObjectData

select 마다 MQL 을 한 번씩 호출해 값을 목록으로 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getBusinessObjectData(context, selects)` | `selects`: 읽을 select 목록 | `Hashtable`. select → `StringList` (값이 하나여도 목록) |

- select 마다 `print bus <id> select <select> dump |MXDELIM|` 을 호출하고 결과를 `|MXDELIM|` 로 잘라 담습니다. select 수만큼 서버를 호출하므로 보통은 `getInfo(context, selects, multiSelects)` 를 씁니다.
- 선언된 예외가 `FrameworkException` 이 아니라 `Exception` 입니다.

### isKindOf

이 객체의 타입이 주어진 타입이거나 그 하위 타입인지 확인합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.isKindOf(context, type)` | `type`: 타입의 실제 이름. `null` 이면 서버를 호출하지 않고 `false` | `boolean`. `type` 이거나 그 하위 타입이면 `true` |

- MQL `print bus <id> select type.kindof[<type>] dump` 결과가 `TRUE` (대소문자 무시) 인지 확인합니다. 객체를 `open` 하지 않고 MQL 을 한 번만 실행합니다.
- 다른 값도 함께 읽을 때는 같은 select `type.kindof[타입]` 을 `getInfo` 의 `selects` 에 넣으면 서버 호출이 한 번 줄어듭니다.

```java
boolean isPart = part.isKindOf(context, typePart);
String kindOfPart = "type.kindof[" + typePart + "]";
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_NAME, kindOfPart));
boolean samePart = "TRUE".equalsIgnoreCase((String) info.get(kindOfPart));
```

### getBusSelectList

<Badge type="warning" text="폐기" /> 대신 `getObjectSelectList(size)` 를 씁니다. (안에서 `getObjectSelectList(size)` 만 호출)

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getBusSelectList(size)` | `size`: 목록의 초기 용량 | `SelectList`. [getObjectSelectList](#getobjectselectlist) 와 같은 목록 |

### getObjectSelectList

이 객체 변수에 딸린 객체 select 목록 (`SelectList`) 을 비워서 반환합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getObjectSelectList(size)` | `size`: 목록의 초기 용량. 내용에는 영향 없음 | `SelectList` (`StringList` 의 하위 클래스). 늘 빈 목록 |

- 객체 변수마다 목록이 하나뿐이고, 호출할 때마다 같은 목록을 비워서 줍니다. 같은 변수로 `getInfo(context, select)`, `getInfoList`, `getAttributeValue`, `getInfo(context, (StringList) null)` 등을 호출하면 안에서 같은 목록을 비우고 다시 쓰므로, 받아 둔 목록의 내용이 바뀝니다. 목록은 채운 뒤 바로 전달하고 다시 쓰지 않습니다.
- `SelectList` 에는 `addName()` (`name`), `addId()` (`id`), `addCurrentState()` (`current`), `addAttribute(속성이름)` (`attribute[속성이름]`) 처럼 select 를 넣는 메서드가 있습니다. OOTB 는 이렇게 채워 `expandSelect`, `getRevisions` 에 전달합니다.
- 새 코드는 `StringList.create(...)` 로 만들어도 됩니다.

```java
SelectList selects = part.getObjectSelectList(3);
selects.addName();
selects.addCurrentState();
selects.addAttribute(attrStatus);
Map info = part.getInfo(context, selects);
```

### getRelationshipSelectList

이 객체 변수에 딸린 관계 select 목록 (`SelectList`) 을 비워서 반환합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRelationshipSelectList(size)` | `size`: 목록의 초기 용량. 내용에는 영향 없음 | `SelectList`. 늘 빈 목록 |

- [getObjectSelectList](#getobjectselectlist) 와 따로 있는 목록이고, 호출할 때마다 같은 목록을 비워서 주는 것은 같습니다.
- OOTB 는 `expandSelect` 의 관계 select 를 만들 때 씁니다.

### getAliasForName

<Badge type="warning" text="폐기" /> 대신 `FrameworkUtil.getAliasForAdmin(context, "attribute", name, useCache)` 를 씁니다. (안에서 이 메서드를 그대로 호출)

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getAliasForName(context, name, useCache)` | `name`: 속성의 실제 이름. `useCache`: `true` 면 캐시에서 찾음, `false` 면 캐시를 다시 채운 뒤 찾음 | `String`. 속성의 심볼릭 이름 (`attribute_...`). 없거나 `name` 이 비었으면 `null` |

## 속성

이 객체의 속성 값과 속성 정보를 읽는 메서드, 속성 select 를 만드는 메서드입니다. 속성 이름은 모두 실제 이름 (`PropertyUtil.getSchemaProperty` 로 바꾼 이름) 을 전달합니다.

### getAttributeValue

속성 하나의 값을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getAttributeValue(context, name)` | `name`: 속성 이름 | `String`. 값이 여러 개인 속성은 첫 값 |

- `getInfo(context, DomainObject.getAttributeSelect(name))` 를 호출하는 것과 같습니다 ([getInfo](#getinfo)). 객체 `open` / `close` 도 같습니다.
- 속성 여러 개를 읽을 때는 [getAttributeSelect](#getattributeselect) 로 select 를 만들어 `getInfo(context, selects)` 로 한 번에 읽습니다.

```java
String status = part.getAttributeValue(context, attrStatus);
```

### getAttribute

<Badge type="warning" text="폐기" /> 대신 `getAttributeDetails(context)` 를 씁니다. (같은 `getAttributes(context)` 결과에서 속성 정보를 꺼냄. 값만 필요하면 [getAttributeValue](#getattributevalue))

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getAttribute(context, name)` | `name`: 속성 이름. 대소문자 무시 | `matrix.db.Attribute`. 없으면 `null` |

### getAttributeMap

이 객체의 속성 전부를 이름 → 값 Map 으로 읽습니다. 두 형태는 숨김 (`hidden`) 속성을 넣는지가 다릅니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getAttributeMap(context)` | | `Map`. 키는 속성 이름 (`My Status`), 값은 `String`. 여러 값 속성은 `StringList`. 숨김 속성은 뺌 |
| `obj.getAttributeMap(context, hidden)` | `hidden`: `true` 면 숨김 속성까지, `false` 면 위 형태와 같음 | 위와 같음 |

- `getAttributeMap(context)` 는 선택값까지 함께 읽는 `BusinessObject.getAttributes(context)` 를 쓰므로, 선택값이 많은 속성이 있으면 `true` 형태보다 느립니다. OOTB 는 `true` 형태를 주로 씁니다.
- `MX_DEPRECATE_HIDDEN` 설정 (context 의 custom data 나 환경 변수) 이 켜져 있으면 `getAttributeMap(context)` 에도 숨김 속성이 들어갑니다.
- 키는 `attribute[My Status]` 가 아니라 속성 이름입니다. 객체가 닫혀 있으면 `open` 하고, 읽은 뒤 이번에 연 경우에만 `close` 합니다.

```java
Map attrs = part.getAttributeMap(context, true);
Object value = attrs.get(attrStatus);
StringList values = value instanceof StringList ? (StringList) value : StringList.create((String) value);
```

`attrs` 의 모양 (값은 예시. `My Tags` 는 여러 값 속성):

```text
{My Status=Approved, My Tags=[A, B]}
```

### getAttributeDetails

이 객체의 속성 전부를 값과 함께 타입, 선택값까지 읽습니다. 숨김 (`hidden`) 속성은 뺍니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getAttributeDetails(context)` | | `Map`. 키는 속성 이름, 값은 그 속성의 정보 `Map` |

- 속성 정보 Map 의 키: `name` (이름), `value` (값 `String`), `type` (`string`, `integer`, `real`, `timestamp`, `boolean`. 그 밖은 `undefined` 나 빈 문자열), `choices` (선택값 `StringList`), `multiline` (`"true"` / `"false"`).
- OOTB 는 결과에 그 속성 키가 있는지 (`containsKey`) 로 객체에 속성이 있는지 확인하는 데 씁니다.

```text
{My Status={name=My Status, value=Approved, type=string, choices=[Approved, Rejected], multiline=false}}
```

### getAttributeNames

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

이 객체의 속성 이름을 모두 읽습니다. 숨김 (`hidden`) 속성은 뺍니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getAttributeNames(context)` | | `StringList`. 속성 이름 |

### getAttributeSelect

속성 값을 읽는 select 문자열을 만듭니다. 서버를 호출하지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getAttributeSelect(name)` | `name`: 속성 이름 | `String`. `attribute[name]`. `name` 이 `null` 이면 `ERROR: NULL ATTRIBUTE` |

```java
String statusSelect = DomainObject.getAttributeSelect(attrStatus);
Map info = part.getInfo(context, StringList.create(DomainConstants.SELECT_NAME, statusSelect));
String status = (String) info.get(statusSelect);
```

### getTypeAttributeNames

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

타입에 정의된 속성 이름을 읽습니다. 객체가 없어도 됩니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getTypeAttributeNames(context, type)` | `type`: 타입의 실제 이름 | `StringList`. 그 타입의 속성 이름 |

### getTypeAttributes

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

타입에 정의된 속성의 정보를 읽습니다. 안에서 public 인 `mxType.getAttributes(context, type)` 을 그대로 호출합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getTypeAttributes(context, type)` | `type`: 타입의 실제 이름 | `MapList`. 속성마다 Map (`name`, `type`, `description`, `default`, `choices`) |

### validateSelectedAttributes

속성 이름 목록에서 타입에 없는 속성을 빼고, 빠진 것이 있으면 걸러진 목록을 이 객체의 속성에 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.validateSelectedAttributes(context, names, attrName, type)` | `names`: 속성 이름 목록 (`StringList`). `attrName`: 걸러진 목록을 저장할 이 객체의 속성. `type`: 기준 타입의 실제 이름 | `StringList`. `names` 중 `type` 에 정의된 속성만 |
| `obj.validateSelectedAttributes(context, rows, attrName, type)` | `rows`: `StringList` 의 `List`. 행마다 첫 값은 속성의 심볼릭 이름 (`attribute_...`). 요소가 2 개 이상인 행만 봄 | `List`. 첫 값의 실제 이름이 `type` 에 있는 행만 |

- 거른 뒤 `ContextUtil.pushContext(context)` 로 슈퍼유저 (User Agent) 로 바꾸고, 목록이 줄어들었으면 `StringList` 형태는 `~` 로, `List` 형태는 행 안을 `~`, 행 사이를 `;` 로 이어 붙여 `attrName` 에 씁니다. 끝에 `popContext` 합니다.

## 검색

타입, 이름, 조건으로 객체를 찾는 static 메서드입니다. 자주 쓰는 세 형태와 결과 모양은 [검색 (findObjects)](/jpo/api/read#검색-findobjects) 에 있고, 여기서는 모든 형태의 인자 순서와 기본값을 정리합니다.

### findObjects

MQL `temp query` 처럼 조건에 맞는 객체를 찾아 select 값을 `MapList` 로 반환합니다. 형태는 11 개이고 모두 맨 아래 15 개 인자 형태로 모입니다. 형태마다 몇 개를 빼고 받을 뿐 인자 순서는 같고, 8 개 인자 형태만 `orderBy` 와 `multiSelects` 의 순서가 바뀝니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.findObjects(context, type, vault, where, selects)` | 빠진 인자: `name`, `revision`, `owner` 는 `"*"`, `expandType` 은 `true`, `limit` 은 `0`, `multiSelects` 는 기본 목록 | `MapList`. 찾은 객체 하나가 행 Map 하나 |
| `DomainObject.findObjects(context, type, vault, where, selects, multiSelects)` | 5 개 형태에 `multiSelects` 를 더함 | 같음 |
| `DomainObject.findObjects(context, type, vault, where, selects, limit, orderBy)` | `name`, `revision`, `owner` 는 `"*"`, `expandType` 은 `true`, `multiSelects` 는 기본 목록 | 같음 |
| `DomainObject.findObjects(context, type, vault, where, selects, limit, orderBy, multiSelects)` | `name`, `revision`, `owner` 는 `"*"`, `expandType` 은 `true`. **`orderBy` 가 `multiSelects` 앞** | 같음 |
| `DomainObject.findObjects(context, type, name, revision, owner, vault, where, expandType, selects)` | `limit` 은 `0`, `multiSelects` 는 기본 목록 | 같음 |
| `DomainObject.findObjects(context, type, name, revision, owner, vault, where, expandType, selects, multiSelects)` | `limit` 은 `0` | 같음 |
| `DomainObject.findObjects(context, type, name, revision, owner, vault, where, queryName, expandType, selects, limit)` | `multiSelects` 는 기본 목록 | 같음 |
| `DomainObject.findObjects(context, type, name, revision, owner, vault, where, queryName, expandType, selects, limit, multiSelects)` | 11 개 형태에 `multiSelects` 를 더함 | 같음 |
| `DomainObject.findObjects(context, type, name, revision, owner, vault, where, queryName, expandType, selects, limit, searchFormat, searchText)` <Badge type="warning" text="폐기" /> | `multiSelects` 는 기본 목록 | 같음 |
| `DomainObject.findObjects(context, type, name, revision, owner, vault, where, queryName, expandType, selects, limit, searchFormat, searchText, multiSelects)` | 13 개 형태에 `multiSelects` 를 더함 | 같음 |
| `DomainObject.findObjects(context, type, name, revision, owner, vault, where, queryName, expandType, selects, limit, searchFormat, searchText, multiSelects, orderBy)` | 모든 인자를 직접 전달 | 같음 |

위 표에 없는 나머지 인자의 기본값은 이렇습니다. `queryName` 은 `null`, `searchFormat` 은 `"*"`, `searchText` 는 `""`, `orderBy` 는 빈 목록 (정렬 없음).

| 인자 | 자료형 | 설명 |
| --- | --- | --- |
| `type` | `String` | 타입 이름 패턴. 여러 개는 쉼표로 이음 (`"A,B"`). `null` 이면 `"*"` |
| `name`, `revision`, `owner` | `String` | 이름, 리비전, 소유자 패턴 (`"P-*"`). `null` 이면 `"*"` |
| `vault` | `String` | vault 패턴. `null` 이면 검색용 vault 설정 (`VaultUtil.getSearchVaultPattern(context)`) |
| `where` | `String` | 조건식 (`"current==Release"`). `null` 이면 `""` (조건 없음) |
| `queryName` | `String` | 저장된 query 이름. 주면 그 query 를 열지만 타입, 이름, where, 개수 같은 조건은 이 메서드의 인자로 다시 넣습니다. 보통 `null` |
| `expandType` | `boolean` | `true` 면 하위 타입까지 찾음 |
| `selects` | `StringList` | 찾은 객체에서 읽을 select. `null` 이면 빈 목록. `type` 이 없으면 더해서 읽음 |
| `limit` | `short` | 찾을 최대 개수. `(short) 0` 이면 제한 없음. `short` 이므로 32767 까지 |
| `searchFormat`, `searchText` | `String` | 단어 검색 (전문 검색) 에 쓸 파일 포맷과 찾을 단어. `null` 이면 `"*"`, `""`. OOTB 는 거의 `null` |
| `multiSelects` | `Collection` | 값을 `StringList` 로 받을 select. 전달한 목록에 기본 목록 (`DomainConstants.NEW_MULTI_VALUE_LIST`) 을 더해 씀. `null` 이면 기본 목록도 쓰지 않아 모든 값이 `String` ([값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select)) |
| `orderBy` | `StringList` | 정렬에 쓸 select. 앞에 `-` 를 붙이면 내림차순, `+` 를 붙이면 오름차순. OOTB 는 최근 것부터 볼 때 `"-modified"`, `"-originated"` 를 전달 |

결과의 행 Map 키는 `selects` 에 넣은 select 문자열과 `type` 입니다. `id` 도 `selects` 에 넣어야 들어옵니다.

- 트랜잭션이 없으면 읽기 트랜잭션 (`startTransaction(context, false)`) 을 열고, 끝나면 commit 합니다. 실패하면 직접 연 경우에만 abort 하고 `FrameworkException` 을 던집니다.
- 개수 제한이 없는 형태 (`limit` 이 `0`) 에서는 where 로 결과를 꼭 좁힙니다 ([검색](/jpo/api/read#검색-findobjects)).
- 폐기된 13 개 인자 형태 대신 14 개 인자 형태에 `multiSelects` 로 `DomainConstants.NEW_MULTI_VALUE_LIST` 를 전달합니다. 13 개 형태는 그 값을 넣어 14 개 형태를 호출하기만 합니다.

::: warning 8 개 인자 형태만 순서가 다릅니다
`findObjects(context, type, vault, where, selects, limit, orderBy, multiSelects)` 는 `orderBy` 가 `multiSelects` 보다 앞이고, 15 개 인자 형태는 `multiSelects` 가 `orderBy` 보다 앞입니다. `StringList` 는 `Collection` 이기도 해서 두 값을 바꿔 넣어도 컴파일됩니다.
:::

```java
StringList selects = StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_NAME, DomainConstants.SELECT_REVISION);
MapList latest = DomainObject.findObjects(context, typePart, "P-*", "*", "*", null, "revision==last", null, true,
        selects, (short) 100);
MapList recent = DomainObject.findObjects(context, typePart, null, "current==Release", selects, (short) 50,
        StringList.create("-modified"));
for (Object o : recent) {
    Map row = (Map) o;
    String id = (String) row.get(DomainConstants.SELECT_ID);
}
```

`recent` 의 모양 (값은 예시):

```text
[
  {id=11111.22222.33333.55555, name=P-0002, revision=A, type=My Part},
  {id=11111.22222.33333.44444, name=P-0001, revision=B, type=My Part}
]
```

값이 여러 개인 select 는 `multiSelects` 에도 넣어 `StringList` 로 받습니다.

```java
String selectDocIds = "from[" + relPartDocument + "].to.id";
MapList parts = DomainObject.findObjects(context, typePart, null, "revision==last",
        StringList.create(DomainConstants.SELECT_ID, selectDocIds), StringList.create(selectDocIds));
for (Object o : parts) {
    Map row = (Map) o;
    StringList partDocIds = (StringList) row.get(selectDocIds);
}
```

### querySelect

<Badge type="warning" text="폐기" /> 대신 [findObjects](#findobjects) 를 씁니다. 두 형태 모두 뒤의 `MapList`, `boolean` 인자는 쓰지 않고 같은 값으로 `findObjects` 를 호출하기만 합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.querySelect(context, type, vault, where, selects, mapList, flag)` | 앞 5 개는 `findObjects(context, type, vault, where, selects)` 와 같음. `mapList`, `flag` 는 쓰지 않음 | `MapList`. 5 개 인자 `findObjects` 의 결과 |
| `DomainObject.querySelect(context, type, name, revision, owner, vault, where, expandType, selects, mapList, flag)` | 앞 9 개는 `findObjects(context, type, name, revision, owner, vault, where, expandType, selects)` 와 같음. `mapList`, `flag` 는 쓰지 않음 | `MapList`. 9 개 인자 `findObjects` 의 결과 |

### multiLevelRecursionCheck

`fromId → toId` 로 관계를 만들면 순환 (자기 자신이나 자기 위에 있는 객체를 다시 자식으로 넣는 것) 이 되는지 확인합니다. 연결은 하지 않고 확인만 합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.multiLevelRecursionCheck(context, fromId, toId, relPattern, checkRevisions)` | `fromId`: 부모 (from 쪽) 로 둘 객체 id. `toId`: 자식 (to 쪽) 으로 둘 객체 id. `relPattern`: 따라갈 관계 이름 (쉼표로 여러 개). 심볼릭 이름 (`relationship_...`) 이면 실제 이름으로 바꿈. `checkRevisions`: `true` 면 id 대신 모든 리비전 id (`revisions.id`) 로 비교 | `boolean`. 순환이 되면 `true` |

- 두 가지를 확인합니다. (1) `fromId` 와 `toId` 의 값 (`id` 또는 `revisions.id`) 이 같으면 `true`. (2) `toId` 에서 `relPattern` 을 자식 쪽으로 끝까지 전개해 (`getRelatedObjects(..., false, true, (short) 0, ...)`), 나온 객체 중 `fromId` 와 값이 같은 것이 있으면 `true`.
- `fromId`, `toId`, `relPattern` 중 하나라도 `null` 이나 `""` 면 `FrameworkException` (`emxFramework.ErrorMessage.InvalidArgument` 문구) 을 던집니다.
- `checkRevisions` 가 `true` 면 (2) 의 비교가 맞지 않을 수 있습니다. `fromId` 쪽 `revisions.id` 는 `\u0007` 로 이어진 문자열인데, `getRelatedObjects` 쪽은 값이 여럿이면 `StringList` 로 바뀌기 때문입니다 <Badge type="danger" text="검증 필요" />.
- OOTB 는 EBOM 을 연결하기 전에 호출하고, `true` 면 오류를 던집니다 (emxENCFullSearchBase_mxJPO.java, emxBOMPartManagementBase_mxJPO.java).

```java
String childId = ids[0];
if (DomainObject.multiLevelRecursionCheck(context, objectId, childId, relStructure, false)) {
    throw new FrameworkException("Recursion: " + childId);
}
DomainRelationship.connect(context, part, relStructure, new DomainObject(childId));
```

## 관계 따라가기

이 객체에 연결된 객체를 목록으로 받거나, 하나만 받거나, 있는지만 확인하는 메서드입니다. 형태가 많지만 모두 안에서 인자 18 개짜리 `getRelatedObjects` 를 호출합니다.

### getRelatedObjects

이 객체에서 관계를 따라 연결된 객체를 `MapList` 로 받습니다. 연결 하나가 행 Map 하나이고, 객체 값과 관계 값이 한 Map 에 같이 담깁니다. 방향 고르기와 기본 예제는 [관계 따라가기 (getRelatedObjects)](/jpo/api/read#관계-따라가기-getrelatedobjects) 에 있습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, limit)` | 기본 형태 (인자 11 개) | `MapList`. 없으면 빈 `MapList` |
| `obj.getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere)` <Badge type="warning" text="폐기" /> | 11 개에서 `limit` 를 뺀 것 (`limit` 는 `0`) | 같음 |
| `obj.getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, limit, includeType, includeRel, includeMap)` | 11 개 + 받은 행을 한 번 더 거르는 `Pattern` 두 개와 `Map` | 같음 |
| `obj.getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, includeType, includeRel, includeMap)` <Badge type="warning" text="폐기" /> | 위에서 `limit` 를 뺀 것 (`limit` 는 `0`) | 같음 |
| `obj.getRelatedObjects(context, relPattern, typePattern, getTo, getFrom, level, objectSelects, relSelects, objectWhere, relWhere, limit, includeRel, includeType, includeMap)` | 순서가 다른 형태. `getTo`, `getFrom`, `level` (`int`) 이 select 앞에 오고, 거르는 패턴이 `String` 이며 관계, 타입 순서 | 같음. `id`, `type`, `id[connection]` 이 늘 들어감 |
| `obj.getRelatedObjects(context, relPattern, typePattern, getTo, getFrom, level, objectSelects, relSelects, objectWhere, relWhere, includeRel, includeType, includeMap)` <Badge type="warning" text="폐기" /> | 위에서 `limit` 를 뺀 것 (`limit` 는 `0`) | 같음. `id`, `type`, `id[connection]` 이 늘 들어감 |
| `obj.getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, limit, checkHidden, preventDuplicates, pageSize, includeType, includeRel, includeMap, relKeyPrefix)` | 모든 형태가 모이는 형태 (인자 18 개). `limit` 가 `short` | 같음 |
| `obj.getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, limit, checkHidden, preventDuplicates, pageSize, includeType, includeRel, includeMap, relKeyPrefix, effectivity)` | 18 개 + effectivity 필터 식 | 같음 |
| `obj.getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, limit, checkHidden, preventDuplicates, pageSize, includeType, includeRel, includeMap, relKeyPrefix, effectivity, effectivityOn)` | 19 개 + 필터를 붙일 where | 같음 |

인자마다 넣는 값입니다.

| 인자 | 자료형 | 설명 |
| --- | --- | --- |
| `relPattern` | `String` | 따라갈 관계 이름. 쉼표로 여러 개, 전부는 `"*"`. `null` / `""` 면 `"*"` 로 바뀜 |
| `typePattern` | `String` | 받을 객체의 타입 이름. 쉼표, `"*"`. 하위 타입 포함 설정 (`setDerivedTypes(true)`) 으로 전달. `null` / `""` 는 `emxFramework.enableTypePattern_NULL_as_ALL` 이 `true` 일 때만 `"*"` 로 바뀌므로 `"*"` 를 직접 넣음 |
| `objectSelects` | `StringList` | 연결된 객체에서 읽을 select. `null` 이면 빈 목록. `type` 은 없으면 더해짐 |
| `relSelects` | `StringList` | 연결에서 읽을 select. `null` 이면 빈 목록 |
| `getTo`, `getFrom` | `boolean` | `getTo` 가 `true` 면 from 쪽 객체 (BOM 의 부모), `getFrom` 이 `true` 면 to 쪽 객체 (BOM 의 자식) 를 받음. 둘 다 `true` 면 양쪽 |
| `level` | `short` (순서 다른 형태는 `int`) | 몇 단계까지. `1` 은 바로 연결된 것만, `0` 은 끝까지 |
| `objectWhere`, `relWhere` | `String` | 조건식. `null` 이면 `""` (조건 없음) |
| `limit` | `int` (18 ~ 20 개는 `short`) | 서버에서 받을 최대 행 수. `0` 이면 제한 없음. 안에서 `short` 로 바꾸므로 32767 까지 |
| `includeType` | `Pattern` (순서 다른 형태는 `String`) | 받은 행 중 `type` 값이 맞는 행만 남김. `null` (`String` 은 `""` 도) 이면 거르지 않음 |
| `includeRel` | `Pattern` (순서 다른 형태는 `String`) | 받은 행 중 관계 이름이 맞는 행만 남김. 비우는 규칙은 `includeType` 과 같음 |
| `includeMap` | `Map` | 키는 행의 select 키, 값은 패턴. 모든 키가 맞는 행만 남김. `null` 이면 거르지 않음 |
| `checkHidden` | `boolean` | `true` 면 서버의 `MX_SHOW_HIDDEN_TYPE_OBJECTS` 설정에 따라 숨김 타입의 객체를 뺌. `false` 면 숨김 타입이어도 모두 받음. 18 개보다 짧은 형태는 `true` |
| `preventDuplicates` | `boolean` | `true` 면 같은 객체가 여러 번 나와도 한 번만 받음. 짧은 형태는 `false` |
| `pageSize` | `short` | 서버에서 한 번에 가져올 행 수. 결과는 같음. 짧은 형태는 `1000` |
| `relKeyPrefix` | `String` | 결과 Map 에서 관계 select 키 앞에 붙일 문자열. `null` / `"null"` 이면 붙이지 않음. 짧은 형태는 `null` |
| `effectivity` | `String` | 유효성 (effectivity, 모델이나 날짜에 따라 어느 연결을 쓸지 정한 조건) 필터 식. OOTB 는 컴파일된 식을 전달. `null` / `"null"` / `""` 이면 필터 없음 |
| `effectivityOn` | `short` | 필터를 붙일 곳. `0` 객체 where 와 관계 where 둘 다, `1` 관계 where, `2` 객체 where. 범위 밖이면 `0`. 19 개 형태는 `0` |

결과 `MapList` 의 행 Map 에는 아래 키가 들어갑니다.

| 행 Map 의 키 | 값 |
| --- | --- |
| `objectSelects`, `relSelects` 에 넣은 select | 그 값. 관계 select 는 `relKeyPrefix` 가 있으면 그 문자열을 앞에 붙인 키 |
| `type` | 연결된 객체의 타입. 늘 들어감 |
| `level` | 시작 객체에서 몇 단계인지 (`"1"`, `"2"` ...). 늘 들어감 |
| `relationship` | 관계 이름. 늘 들어감 |
| `id`, `id[connection]` | select 에 넣었을 때만. 순서 다른 형태 (13, 14 개 `String`) 만 넣지 않아도 들어감 |

- 폐기 형태는 `limit` 자리에 `0` 을 넣어 다른 형태를 호출하기만 합니다. 10 개 형태 대신 11 개 형태에 `limit` `0`, 13 개 `Pattern` 형태 대신 14 개 `Pattern` 형태에 `limit` `0`, 13 개 `String` 형태 대신 14 개 `String` 형태에 `limit` `0` 을 씁니다.
- 트랜잭션이 없으면 읽기 트랜잭션 (`startTransaction(context, false)`) 을 직접 열고 끝나면 commit, 오류면 abort 합니다. 이미 트랜잭션 안이면 열지도 닫지도 않습니다. 오류는 `FrameworkException` (메시지는 원래 예외의 `toString()`) 으로 던집니다.
- 11, 14 개 형태 (와 그 폐기 형태) 는 객체를 open 했다가 닫습니다. 18 ~ 20 개 형태는 open 하지 않습니다.
- 객체 값을 먼저 넣고 관계 값을 넣으므로 키가 같으면 관계 값이 남습니다. 겹치지 않게 하려면 18 개 형태의 `relKeyPrefix` 를 씁니다.
- `includeType`, `includeRel`, `includeMap` 은 서버에서 다 받은 뒤 하나씩 걸러 냅니다. 그래서 `limit` 는 거르기 전 행 수에 적용되고, 걸러진 행 아래 단계의 행은 그대로 남습니다.
- 패턴은 쉼표로 여러 개를 넣고 `*` (글자 수에 관계없이 모두), `?` (글자 하나) 를 씁니다. `includeType`, `includeRel` 은 기본으로 대소문자를 구분하지만, 이 구분은 서버 JVM 전체에 적용되는 `Pattern.setCaseSensitive` 설정을 따릅니다. OOTB 표 화면 (`UITableGrid`) 이 이 설정을 `false` 로 바꾸고 되돌리지 않으므로 구분하지 않을 때도 있습니다. `includeMap` 은 양쪽을 대문자로 바꿔 비교하므로 구분하지 않습니다. `includeType` 은 타입 이름의 문자열만 비교하므로 하위 타입도 남기려면 그 이름을 쉼표로 더 넣습니다.
- `includeMap` 의 키는 select 에 넣은 키여야 합니다. 행에 없는 키나 값이 여러 개 (`StringList`) 인 키를 넣으면 예외 (`NullPointerException`, `ClassCastException`) 가 `FrameworkException` 으로 나옵니다.
- 순서 다른 형태 (14 개 `String`) 는 전달한 `objectSelects` 목록에 `id`, `type` 을 직접 더합니다 (전달한 목록이 바뀜). 거르는 패턴은 `includeRel`, `includeType` 순서라 `Pattern` 형태 (`includeType`, `includeRel`) 와 반대입니다.
- 19, 20 개 형태의 유효성 필터는 서버에 유효성 앱 (`appVersionEffectivityFramework`) 이 [설치되어 있을 때](/jpo/api/util/etc#앱이-설치되어-있는지)만 where 에 추가됩니다. 아니면 18 개 형태와 같습니다.

구조를 끝까지 전개한 뒤 `My Part` 타입이고 상태가 `Release` 인 행만 남깁니다. `typePattern` 이 `"*"` 이므로 다른 타입을 거쳐 내려간 행까지 받은 다음에 거릅니다.

```java
Map<String, String> includeMap = new HashMap<>();
includeMap.put(DomainConstants.SELECT_CURRENT, "Release");
MapList released = part.getRelatedObjects(context, relStructure, "*",
        StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_CURRENT),
        StringList.create(DomainConstants.SELECT_RELATIONSHIP_ID),
        false, true, (short) 0, null, null, 0,
        new Pattern(typePart), null, includeMap);
```

### getRelatedObject

바로 연결된 객체 중 첫 번째 하나를 `Map` 으로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRelatedObject(context, relPattern, isFrom, objectSelects, relSelects)` | `relPattern`: 관계 이름 (쉼표, `"*"`). `isFrom`: `true` 면 이 객체가 from 쪽인 연결, `false` 면 to 쪽인 연결에서 찾음. `objectSelects`, `relSelects`: [getRelatedObjects](#getrelatedobjects) 와 같음 | `Map`. 모양은 `getRelatedObjects` 의 한 행과 같음. 없으면 `null` |

- 안에서 `getRelatedObjects(context, relPattern, "*", objectSelects, relSelects, !isFrom, isFrom, (short) 1, null, null)` 를 호출하고 첫 행을 반환합니다.
- 여러 개가 연결되어 있어도 예외 없이 첫 행만 반환합니다. 순서를 정하는 처리는 없으므로 하나만 연결되는 관계에 씁니다.
- 타입 `"*"`, 1 단계, 조건 없음이 고정입니다. 타입이나 조건으로 거르려면 [getRelatedObjects](#getrelatedobjects) 를 씁니다.

```java
Map docRow = part.getRelatedObject(context, relPartDocument, true,
        StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_NAME), null);
String docId = docRow == null ? null : (String) docRow.get(DomainConstants.SELECT_ID);
```

### getRelationship

<Badge type="warning" text="폐기" /> 대신 `getRelatedObject` 를 씁니다. (같은 인자를 `getRelatedObject` 에 그대로 전달하기만 함)

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

바로 연결된 객체 중 첫 번째 하나를 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRelationship(context, relPattern, isFrom, objectSelects, relSelects)` | [getRelatedObject](#getrelatedobject) 와 같음 | `Map`. 없으면 `null` |

### hasRelatedObjects

이 객체에 그 관계로 연결된 것이 하나라도 있는지 확인합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.hasRelatedObjects(context, rel, isFrom)` | `rel`: 관계 이름 하나. `isFrom`: `true` 면 이 객체가 from 쪽인 연결, `false` 면 to 쪽인 연결 | `boolean`. select 값이 `TRUE` (대소문자 무시) 면 `true` |

- `isFrom` 이 `true` 면 `from[rel]`, `false` 면 `to[rel]` 을 select 해서 값이 `TRUE` 인지만 확인합니다. `rel` 은 select 안에 그대로 들어갑니다.
- 객체를 open 했다가 닫습니다. 연결된 객체의 id 나 개수가 필요하면 [getRelatedObjects](#getrelatedobjects) 나 `getInfoList(context, "from[관계].to.id")` 를 씁니다.

```java
boolean hasChildren = part.hasRelatedObjects(context, relStructure, true);
boolean isUsed = part.hasRelatedObjects(context, relStructure, false);
```

### hasObjects

<Badge type="warning" text="폐기" /> 대신 `hasRelatedObjects` 를 씁니다. (같은 인자를 `hasRelatedObjects` 에 그대로 전달하기만 함)

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

그 관계로 연결된 것이 있는지 확인합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.hasObjects(context, rel, isFrom)` | [hasRelatedObjects](#hasrelatedobjects) 와 같음 | `boolean` |

### expandSelect

<Badge type="warning" text="폐기" /> 대신 `getRelatedObjects` 를 씁니다. (세 형태 모두 조회는 `getRelatedObjects` 에 `limit` `0` 으로 맡김)

연결된 객체를 `MapList` 로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.expandSelect(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, cache, useCache)` | 앞 10 개는 [getRelatedObjects](#getrelatedobjects) 와 같음. `cache` (`MapList`), `useCache` (`boolean`) 는 쓰지 않음 | `MapList` |
| `obj.expandSelect(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, includeType, includeRel, includeMap, cache, useCache)` | 앞 13 개는 `getRelatedObjects` 와 같음. `cache`, `useCache` 는 쓰지 않음 | `MapList` |
| `obj.expandSelect(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, cache, useCache, relKeyPrefix)` | `useCache` 가 `true` 이고 `cache` 가 `null` 이 아니면 조회 없이 `cache` 를 그대로 반환함. 아니면 18 개 형태로 조회 | `MapList` |

- 12 개 형태 대신 `getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, 0)` 를 씁니다.
- 15 개 형태 대신 `getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, 0, includeType, includeRel, includeMap)` 를 씁니다.
- 13 개 형태 대신 `getRelatedObjects(context, relPattern, typePattern, objectSelects, relSelects, getTo, getFrom, level, objectWhere, relWhere, (short) 0, true, false, (short) 1000, null, null, null, relKeyPrefix)` 를 씁니다. `cache` 를 반환하는 동작은 대체가 없으므로 호출하는 쪽에서 처리합니다.

### getObjects

<Badge type="warning" text="폐기" /> 대신 `getRelatedObjects(context, relPattern, typePattern, getTo, getFrom, level, objectSelects, relSelects, objectWhere, relWhere, 0, includeRel, includeType, includeMap)` 를 씁니다. (앞 13 개 인자를 폐기된 13 개 `String` 형태에 전달하기만 하고, 그 형태는 `limit` `0` 으로 이 형태를 호출)

연결된 객체를 `MapList` 로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getObjects(context, relPattern, typePattern, getTo, getFrom, level, objectSelects, relSelects, objectWhere, relWhere, includeRel, includeType, includeMap, cache, useCache)` | 앞 13 개는 순서 다른 형태의 [getRelatedObjects](#getrelatedobjects) 와 같음. `cache`, `useCache` 는 쓰지 않음 | `MapList` |

### getParentInfo

<Badge type="warning" text="폐기" /> 대신 `getRelatedObjects(context, relPattern, "*", selects, null, true, false, (short) level, null, null, 0)` 를 씁니다. (안에서 폐기된 10 개 형태를 같은 값으로 호출하기만 함)

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

이 객체가 to 쪽인 연결을 따라가 from 쪽 객체 (BOM 의 부모) 를 `MapList` 로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getParentInfo(context, level, selects, relPattern)` | `level`: 몇 단계까지 (`int`). `selects`: 객체 select. `relPattern`: 관계 이름 | `MapList`. from 쪽 객체마다 행 하나 |

## 연결

이 객체와 다른 객체를 연결하는 메서드입니다. 방향 표기 `A → B` 는 A 가 from 쪽, B 가 to 쪽이라는 뜻입니다 ([관계의 방향](/jpo/api/#_3-관계에는-방향이-있습니다)). 두 객체를 연결하는 기본 방법인 `DomainRelationship.connect(context, from, rel, to)` 는 [연결](/jpo/api/write#연결) 에 있습니다.

boolean 인자로 방향을 고르는 메서드는 `true` 의 뜻이 서로 다릅니다.

| 형태 | `true` 일 때 | `false` 일 때 | `true` 의 뜻 |
| --- | --- | --- | --- |
| `obj.addRelatedObject(context, relType, isFrom, id)` | `id → obj` | `obj → id` | 전달한 상대가 from |
| `obj.createAndConnect(context, type, rel, other, isFrom)` | `other → 새 객체` | `새 객체 → other` | 전달한 상대가 from |
| `obj.connect(context, rel, other, isFrom)` <Badge type="warning" text="폐기" /> | `other → obj` | `obj → other` | 전달한 상대가 from |
| `obj.addRelatedObjects(context, rel, other, isFrom)` <Badge type="warning" text="폐기" /> | `other → obj` | `obj → other` | 전달한 상대가 from |
| `obj.addRelatedObjects(context, relType, isFrom, ids)` | `obj → 각 id` | `각 id → obj` | 이 객체가 from |
| `obj.setRelatedObject(context, rel, isFrom, id)` | `obj → id` | `id → obj` | 이 객체가 from |
| `DomainRelationship.connect(context, obj, rel, isFrom, ids)` | `obj → 각 id` | `각 id → obj` | 이 객체가 from |

::: warning id 하나와 id 배열은 방향이 반대입니다
`addRelatedObject(..., true, id)` 는 `id → obj` 인데 `addRelatedObjects(..., true, ids)` 는 `obj → 각 id` 입니다. 이름도 같은 함정이 있어서 `addFromObject(context, relType, id)` 는 `id → obj`, `addFromObjects(context, relType, ids)` 는 `obj → 각 id` 입니다. 헷갈리면 방향이 이름과 인자 순서에 그대로 드러나는 [addToObject](#addtoobject) (`obj → id`), [addFromObject](#addfromobject) (`id → obj`), `DomainRelationship.connect(context, from, rel, to)` 를 씁니다.
:::

### addToObject

이 객체를 from 쪽, `id` 의 객체를 to 쪽에 두고 연결합니다 (`obj → id`).

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.addToObject(context, relType, id)` | `relType`: 관계 (`new RelationshipType(관계이름)`). `id`: to 쪽에 둘 객체 id | `DomainRelationship`. 만든 연결. 연결 id 는 `getName()` |

- `DomainRelationship.connect(context, obj, relType, new DomainObject(id))` 와 같습니다. 두 객체를 열어 트랜잭션 안에서 연결하고, 실패하면 abort 한 뒤 `FrameworkException` 을 던집니다.
- 바깥에 트랜잭션이 있으면 그 안에 묶입니다 ([중첩 호출](/jpo/transaction-context#중첩-호출은-참조-카운트로-처리)).

```java
DomainRelationship rel = part.addToObject(context, new RelationshipType(relStructure), ids[0]);
rel.setAttributeValue(context, attrQty, "2");
String newRelId = rel.getName();
```

### addFromObject

`id` 의 객체를 from 쪽, 이 객체를 to 쪽에 두고 연결합니다 (`id → obj`).

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.addFromObject(context, relType, id)` | `relType`: 관계 (`new RelationshipType(관계이름)`). `id`: from 쪽에 둘 객체 id | `DomainRelationship`. 만든 연결 |

- `DomainRelationship.connect(context, new DomainObject(id), relType, obj)` 와 같습니다. 트랜잭션과 예외는 [addToObject](#addtoobject) 와 같습니다.

```java
DomainObject childPart = DomainObject.newInstance(context, ids[0]);
DomainRelationship rel = childPart.addFromObject(context, new RelationshipType(relStructure), objectId);
```

```text
part ── My Part Structure ──▶ childPart
```

### addToObjects

이름은 "to 쪽 객체 더하기" 지만 두 형태의 방향이 반대입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.addToObjects(context, rel, other)` <Badge type="warning" text="폐기" /> | `rel`: 관계 이름. `other`: to 쪽에 둘 객체 (`DomainObject`) | `DomainRelationship`. `obj → other` 로 만든 연결 |
| `obj.addToObjects(context, relType, ids)` <Badge type="tip" text="protected" /> | `relType`: 관계. `ids`: 상대 객체 id 배열 | `Map`. 키는 `ids` 의 id, 값은 연결 id. **`각 id → obj`** |

- 폐기 형태는 `DomainRelationship.connect(context, obj, rel, other)` 만 호출합니다. 대신 그것을 씁니다.
- protected 형태는 하위 클래스에서만 호출할 수 있습니다. `DomainRelationship.connect(context, obj, relType, false, ids)` 와 같고, 밖에서는 같은 일을 하는 [addRelatedObjects](#addrelatedobjects) (`isFrom` = `false`) 를 씁니다.

### addFromObjects

이름은 "from 쪽 객체 더하기" 지만 두 형태의 방향이 반대입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.addFromObjects(context, rel, other)` <Badge type="warning" text="폐기" /> | `rel`: 관계 이름. `other`: from 쪽에 둘 객체 (`DomainObject`) | `DomainRelationship`. `other → obj` 로 만든 연결 |
| `obj.addFromObjects(context, relType, ids)` | `relType`: 관계. `ids`: 상대 객체 id 배열 | `Map`. 키는 `ids` 의 id, 값은 연결 id. **`obj → 각 id`** |

- 폐기 형태는 `DomainRelationship.connect(context, other, rel, obj)` 만 호출합니다. 대신 그것을 씁니다.
- 배열 형태는 이름이나 공식 Javadoc 의 설명과 달리 이 객체가 from 쪽입니다. `DomainRelationship.connect(context, obj, relType, true, ids)` 와 같고, 트랜잭션과 결과 Map 은 [addRelatedObjects](#addrelatedobjects) 와 같습니다.

### addRelatedObject

`isFrom` 으로 방향을 골라 `id` 의 객체와 연결합니다. `true` 면 [addFromObject](#addfromobject) (`id → obj`), `false` 면 [addToObject](#addtoobject) (`obj → id`) 를 그대로 호출합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.addRelatedObject(context, relType, isFrom, id)` | `relType`: 관계 (`new RelationshipType(관계이름)`). `isFrom`: `true` 면 **상대** 를 from 쪽에 둠. `id`: 상대 객체 id | `DomainRelationship`. 만든 연결 |

```java
DomainRelationship toDoc = part.addRelatedObject(context, new RelationshipType(relPartDocument), false, docIds[0]);
DomainObject childPart = DomainObject.newInstance(context, ids[0]);
DomainRelationship fromParent = childPart.addRelatedObject(context, new RelationshipType(relStructure), true, objectId);
```

```text
part ── My Part Document  ──▶ docIds[0] 문서
part ── My Part Structure ──▶ childPart
```

### addRelatedObjects

`isFrom` 으로 방향을 골라 연결합니다. id 배열을 받는 형태는 `true` 의 뜻이 [addRelatedObject](#addrelatedobject) 와 반대입니다. 공식 Javadoc 에는 배열 형태도 `true` 면 상대가 from 쪽이라고 적혀 있지만 실제로는 아래 표와 같고, OOTB 도 그렇게 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.addRelatedObjects(context, rel, other, isFrom)` <Badge type="warning" text="폐기" /> | `rel`: 관계 이름. `other`: 상대 객체 (`DomainObject`). `isFrom`: `true` 면 **상대** 를 from 쪽에 둠 | `DomainRelationship`. `true` 면 `other → obj`, `false` 면 `obj → other` |
| `obj.addRelatedObjects(context, relType, isFrom, ids)` | `relType`: 관계. `isFrom`: `true` 면 **이 객체** 를 from 쪽에 둠. `ids`: 상대 객체 id 배열 | `Map`. 키는 `ids` 의 id, 값은 만든 연결 id. `true` 면 `obj → 각 id`, `false` 면 `각 id → obj` |

- 폐기 형태 대신 `true` 면 `DomainRelationship.connect(context, other, rel, obj)`, `false` 면 `DomainRelationship.connect(context, obj, rel, other)` 를 씁니다. 안에서 `addFromObjects` / `addToObjects` 를 거쳐 이것만 호출합니다.
- 배열 형태는 `DomainRelationship.connect(context, obj, relType, isFrom, ids)` 와 같습니다 (`true` 면 [addFromObjects](#addfromobjects), `false` 면 [addToObjects](#addtoobjects) 를 거침).
- 배열 형태는 id 전체를 **한 트랜잭션** 으로 연결합니다. 하나라도 실패하면 abort 하고 `FrameworkException` 을 던지므로, 바깥 트랜잭션이 없으면 앞서 만든 연결도 함께 되돌아갑니다.
- 상대 객체는 열지 않고 id 만 바꿔 가며 연결합니다. 빈 배열이면 빈 Map 이 옵니다.

```java
Map relIdByDocId = part.addRelatedObjects(context, new RelationshipType(relPartDocument), true, docIds);
String firstRelId = (String) relIdByDocId.get(docIds[0]);
```

```text
part ── My Part Document ──▶ docIds 의 각 문서

{22222.33333.44444.11111=99999.22222.33333.11111, 22222.33333.44444.22222=99999.22222.33333.22222}
```

### connect

<Badge type="warning" text="폐기" /> 대신 `DomainRelationship.connect(context, from, rel, to)` 를 씁니다. (안에서 `addRelatedObjects` → `addFromObjects` / `addToObjects` 를 거쳐 이 메서드만 호출)

`isFrom` 으로 방향을 골라 `other` 와 연결합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.connect(context, rel, other, isFrom)` | `rel`: 관계 이름. `other`: 상대 객체 (`DomainObject`). `isFrom`: `true` 면 **상대** 를 from 쪽에 둠 | `DomainRelationship`. `true` 면 `other → obj`, `false` 면 `obj → other` |

- `true` 면 `DomainRelationship.connect(context, other, rel, obj)`, `false` 면 `DomainRelationship.connect(context, obj, rel, other)` 와 같습니다.

### connectTo

<Badge type="warning" text="폐기" /> 대신 `DomainRelationship.connect(context, obj, rel, other)` 를 씁니다. (안에서 `addToObjects(context, rel, other)` 를 거쳐 이 메서드만 호출)

이 객체를 from 쪽, `other` 를 to 쪽에 두고 연결합니다 (`obj → other`).

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.connectTo(context, rel, other)` | `rel`: 관계 이름. `other`: to 쪽에 둘 객체 (`DomainObject`) | `DomainRelationship`. 만든 연결 |

### connectFrom

<Badge type="warning" text="폐기" /> 대신 `DomainRelationship.connect(context, other, rel, obj)` 를 씁니다. (안에서 `addFromObjects(context, rel, other)` 를 거쳐 이 메서드만 호출)

`other` 를 from 쪽, 이 객체를 to 쪽에 두고 연결합니다 (`other → obj`).

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.connectFrom(context, rel, other)` | `rel`: 관계 이름. `other`: from 쪽에 둘 객체 (`DomainObject`) | `DomainRelationship`. 만든 연결 |

### createAndConnect

새 객체를 만들고 바로 `other` 와 연결합니다. [빈 객체](/jpo/api/read#객체-얻기) (`DomainObject.newInstance(context)`) 에서 호출하고, 만드는 규칙은 [createObject](#createobject) 와 같습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.createAndConnect(context, type, rel, other, isFrom)` | `type`: 만들 타입. `rel`: 관계 이름. `other`: 연결할 상대 (`DomainObject`). `isFrom`: `true` 면 `other → 새 객체`, `false` 면 `새 객체 → other` | `DomainRelationship`. 만든 연결 |
| `obj.createAndConnect(context, type, name, rel, other, isFrom)` | `name`: 만들 이름. 나머지는 위와 같음 | 위와 같음 |
| `obj.createAndConnect(context, type, name, revision, policy, vault, rel, other, isFrom)` | `revision`, `policy`, `vault`: 리비전, 정책, vault. 나머지는 위와 같음 | 위와 같음 |

짧은 두 형태는 빠진 값을 `null` 로 채워 9 인자 형태를 호출합니다. `null` 로 둔 값은 아래 기본값을 씁니다.

| 인자 | `null` 일 때 |
| --- | --- |
| `name` | 고유 이름 (`""` 이나 공백만 있어도 같음) |
| `revision` | 정책의 첫 리비전 |
| `policy` | 타입의 기본 정책 |
| `vault` | **`other` 의 vault**. `other` 도 `null` 이면 context 의 vault |

- `revision`, `policy`, `vault` 는 `null` 일 때만 기본값을 씁니다. `""` 는 그대로 서버에 전달됩니다.
- 만들기와 연결을 한 트랜잭션으로 묶습니다. 연결이 실패하면 abort 하고 `FrameworkException` 을 던지므로, 바깥 트랜잭션이 없으면 만든 객체도 되돌아갑니다.
- `rel` 이나 `other` 가 `null` 이면 객체만 만들고 `null` 을 반환합니다.
- 끝나면 `obj` 가 새 객체를 가리킵니다. 새 id 는 `obj.getId(context)`, 연결 id 는 반환받은 `DomainRelationship` 의 `getName()` 입니다.

```java
DomainObject newDoc = DomainObject.newInstance(context);
DomainRelationship rel = newDoc.createAndConnect(context, typeDocument, relPartDocument, part, true);
String newDocId = newDoc.getId(context);
String newRelId = rel.getName();

DomainObject childPart = DomainObject.newInstance(context);
childPart.createAndConnect(context, typePart, "P-0100", null, null, null, relStructure, part, true);
```

```text
part ── My Part Document  ──▶ newDoc
part ── My Part Structure ──▶ childPart (이름 P-0100, 리비전과 정책은 기본값, vault 는 part 의 vault)
```

### setRelatedObject

이 객체에 그 관계로 바로 연결된 상대를 `id` 의 객체로 바꿉니다. 연결이 없으면 새로 만들고, `id` 가 `null` 이면 연결을 해제합니다. 상대가 하나만 있어야 하는 관계에 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setRelatedObject(context, rel, isFrom, id)` | `rel`: 관계 이름. `isFrom`: `true` 면 **이 객체** 가 from 쪽 (`obj → 상대`), `false` 면 to 쪽 (`상대 → obj`). `id`: 새 상대의 객체 id. `null` 이면 연결 해제 | `DomainRelationship`. 남은 연결이나 만든 연결. 해제했거나, 연결이 없는데 `id` 도 `null` 이면 `null` |

지금 연결된 상대는 [getRelatedObject](#getrelatedobject) 로 찾고, 그 결과에 따라 아래처럼 동작합니다.

| 지금 상대 | `id` | 하는 일 | 반환값 |
| --- | --- | --- | --- |
| 있음 | `null` | 그 연결을 해제 | `null` |
| 있음 | 지금 상대와 같음 | 아무것도 안 함 | 그 연결 |
| 있음 | 다른 id | 연결은 그대로 두고 끝 객체만 `id` 로 바꿈 (MQL `modify connection`). 연결 id 는 바뀌지 않음 | 그 연결 |
| 없음 | 있음 | `isFrom` 방향으로 새로 연결함 | 만든 연결 |
| 없음 | `null` | 아무것도 안 함 | `null` |

- 기존 연결을 해제하고 다시 만들지 않습니다. 끝 객체 바꾸기는 `DomainRelationship.setToObject` / `setFromObject` 와 같은 MQL 입니다 ([관계 수정](/jpo/api/write#관계-수정)).
- 상대가 여러 개 연결되어 있으면 찾은 결과의 첫 번째만 바꾸거나 해제하고, 나머지는 그대로 둡니다.
- 안에서 트랜잭션을 열지 않습니다. 찾기와 바꾸기를 함께 되돌리려면 바깥에서 묶습니다.
- 실패하면 `FrameworkException` 을 던집니다.

```java
DomainRelationship rel = part.setRelatedObject(context, relPartDocument, true, docIds[0]);
part.setRelatedObject(context, relPartDocument, true, null);
```

첫 줄은 `part → 문서` 연결이 없으면 `part → docIds[0]` 을 만들고, 있으면 그 연결의 to 쪽을 `docIds[0]` 로 바꿉니다. 둘째 줄은 그 연결을 해제합니다.

### setRelationship

<Badge type="warning" text="폐기" /> 대신 `setRelatedObject(context, rel, isFrom, id)` 를 씁니다. (같은 인자를 그대로 전달해 그 메서드만 호출)
<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

바로 연결된 상대를 `id` 의 객체로 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setRelationship(context, rel, isFrom, id)` | [setRelatedObject](#setrelatedobject) 와 같음 | `DomainRelationship`. [setRelatedObject](#setrelatedobject) 와 같음 |

## 생성, 복제

빈 객체 변수로 새 객체를 만들거나 지금 객체의 복사본을 만드는 메서드와, 그때 쓰는 이름, 정책, 리비전, vault 기본값을 정하는 메서드입니다. 쓰는 법 요약은 [생성](/jpo/api/write#생성) 에 있습니다.

### createObject

이 객체 변수로 새 객체를 만듭니다. 끝나면 이 변수가 새 객체를 가리킵니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.createObject(context, type, name, revision, policy, vault)` | `type`: 타입의 실제 이름. `name`: 이름. `null`, `""`, 공백뿐이면 [getDefaultName](#getdefaultname) 으로 만듦 (`auto_...`). `revision`: 리비전. `null` 이면 정책의 첫 리비전 ([getDefaultRevision](#getdefaultrevision)). `policy`: 정책의 실제 이름. `null` 이면 [getDefaultPolicy](#getdefaultpolicy). `vault`: `null` 이면 로그인 context 의 vault | `void`. 새 id 는 `obj.getId(context)` |
| `obj.createObject(context, type, name, revision, policy, vault, attrs)` | 앞 형태와 같음. `attrs` (`Map`) 는 **쓰지 않고 버림** | `void` |

- 기본값은 `null` 일 때만 씁니다. `revision`, `policy`, `vault` 에 `""` 를 전달하면 `""` 그대로 서버에 전달됩니다. `name` 만 `""` 와 공백도 빈 값으로 봅니다 (앞뒤 공백은 잘라 냄).
- 기본값은 이름, 정책, 리비전, vault 순서로 정합니다. 리비전은 전달한 정책 (없으면 기본 정책) 의 첫 리비전입니다.
- 안에서 트랜잭션을 열고 `BusinessObject.create` 뒤 확정합니다. 실패하면 되돌리고 `FrameworkException` 을 던집니다. 바깥에 트랜잭션이 있으면 그 안에 묶입니다 ([여러 변경을 한 묶음으로](/jpo/api/write#여러-변경을-한-묶음으로)).
- `create` 가 새 객체의 id, 타입, 이름, 리비전, vault 를 이 변수에 넣습니다. id 가 있는 변수에서 호출하면 그 변수도 새 객체로 바뀌므로 [빈 객체](/jpo/api/read#객체-얻기) (`DomainObject.newInstance(context)`) 에서 호출합니다.
- `Map` 을 받는 형태는 앞 형태를 그대로 호출합니다. 속성은 만든 뒤 [setAttributeValues](#setattributevalues) 로 넣습니다. 이 형태는 예외를 메시지 문자열만 담은 `FrameworkException` 으로 바꿔 던집니다.

```java
Map attrs = new HashMap();
attrs.put(attrStatus, "Draft");
DomainObject newDoc = DomainObject.newInstance(context);
ContextUtil.startTransaction(context, true);
try {
    newDoc.createObject(context, typeDocument, null, null, null, null);
    newDoc.setAttributeValues(context, attrs);
    ContextUtil.commitTransaction(context);
} catch (Exception e) {
    ContextUtil.abortTransaction(context);
    throw e;
}
String newId = newDoc.getId(context);
```

### getDefaultName

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

`createObject`, `cloneObject` 가 이름이 비었을 때 호출하는 이름 생성기입니다. [getUniqueName](#getuniquename)`(context)` 를 그대로 호출합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getDefaultName(context)` | 없음 | `String`. `getUniqueName(context)` 의 결과 |

### getDefaultPolicy

타입에 쓸 수 있는 정책 중 첫 번째 정책의 이름을 읽습니다. `createObject` 는 `policy` 가 `null` 이면 이 값을 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getDefaultPolicy(context, type)` | `type`: 타입의 실제 이름 | `String`. 정책의 실제 이름. 타입에 정책이 없으면 `null` |

- `mxType.getDefaultPolicy(context, type, false)` 가 반환하는 Map 의 `name` 입니다. 그 안에서는 `BusinessType.getPolicies` 목록의 첫 번째를 고릅니다 (사용자별 정책 목록이 아님).
- 이 객체 변수의 값은 쓰지 않습니다. 빈 객체에서 호출해도 됩니다.

```java
DomainObject newDoc = DomainObject.newInstance(context);
String policy = newDoc.getDefaultPolicy(context, typeDocument);
String firstRevision = newDoc.getDefaultRevision(context, policy);
```

### getDefaultRevision

정책의 리비전 순서에서 첫 값을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getDefaultRevision(context, policy)` | `policy`: 정책의 실제 이름. `null` 이면 이 객체의 지금 정책 | `String`. 첫 리비전 (순서가 `A,B,C,...` 인 정책이면 `A`) |

- 정책을 `Policy.open` 으로 열어 `getFirstInSequence` 를 읽고 닫습니다.
- `policy` 가 `null` 이면 이 객체를 열어 정책을 읽으므로 id 가 있는 객체에서만 그렇게 호출합니다. [cloneObject](#cloneobject) 가 `newRev` 가 `null` 일 때 이 방법으로 원본 정책의 첫 리비전을 씁니다.

### getDefaultVault

새 객체를 둘 vault 이름을 정합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getDefaultVault(context, bo)` | `bo`: vault 를 따를 객체 (`BusinessObject`, `DomainObject`). `null` 이면 로그인 context 의 vault | `String`. vault 이름 |

- `bo` 가 있으면 `bo.getVault()` 를 씁니다. 아직 읽지 않아 `null` 이면 `bo` 를 열어 읽고 닫습니다.
- 이 객체 변수의 값은 쓰지 않습니다.
- `createAndConnect` 는 `vault` 가 `null` 이면 연결할 상대 객체를 이 메서드에 전달해, 상대와 같은 vault 에 만듭니다.

### getUniqueName

접두어 + 카운터 + 지금 시각 (밀리초) 을 이어 붙인 문자열을 만듭니다. OOTB 는 이름이나 리비전을 겹치지 않게 붙일 때 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getUniqueName(prefix)` | `prefix`: 앞에 붙일 문자열. `""` 이면 숫자만 | `String`. `prefix` + 카운터 + 시각 전체 (13 자리) |
| `obj.getUniqueName(prefix, length)` | `length`: 시각을 뒤에서 몇 자리만 쓸지. `0` 이면 전부 | `String`. `prefix` + 카운터 + 시각 뒤 `length` 자리 |
| `obj.getUniqueName(context)` | 없음. 접두어는 설정 `emxFramework.<클래스 이름>.autoName` 값 | `String`. 설정을 못 읽으면 접두어 `auto_` |
| `obj.getUniqueName()` <Badge type="warning" text="폐기" /> | 없음 | `String`. `getUniqueName(context)` 와 같은 규칙 |

- 카운터는 모든 객체가 함께 쓰는 `static` 값입니다. 호출할 때마다 1 씩 늘고 127 다음에 0 으로 돌아가므로 1 ~ 3 자리입니다. 시각은 `new Date().getTime()` 입니다.
- DB 에서 겹치는지 확인하지 않습니다. 다른 서버 (JVM) 에서 같은 때 호출하면 같은 값이 나올 수 있습니다.
- `synchronized` 는 `(prefix, length)` 형태에만 있고 나머지 형태도 이 형태를 호출합니다. 객체 변수마다 따로 잠기므로 다른 변수에서 동시에 호출하면 카운터가 겹칠 수 있습니다.
- `getUniqueName(context)` 의 `<클래스 이름>` 은 이 변수의 실제 클래스 이름 (패키지 제외) 입니다. `DomainObject` 면 `emxFramework.DomainObject.autoName` 입니다. 값이 없거나 `"null"` 이거나 읽다가 예외가 나면 `auto_` 를 씁니다. OOTB 설정 파일에는 이 키가 없으므로 직접 넣지 않으면 `auto_` 입니다.
- 폐기된 `getUniqueName()` 은 `getUniqueName((Context) null)` 을 호출합니다. 대신 `getUniqueName(context)` 를 씁니다.

```java
String revision = part.getUniqueName("");
String versionName = part.getUniqueName("VD_");
String folderName = part.getUniqueName("Folder_", 12);
String autoName = part.getUniqueName(context);
```

값은 예시입니다 (카운터 3 ~ 6, 시각 `1764052800123` 무렵).

```text
revision    = 31764052800123
versionName = VD_41764052800124
folderName  = Folder_5764052800125
autoName    = auto_61764052800126
```

### getShortUniqueName

[getUniqueName](#getuniquename) 과 같고 시각은 뒤 10 자리만 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getShortUniqueName(prefix)` | `prefix`: 앞에 붙일 문자열 | `String`. `getUniqueName(prefix, 10)` 과 같음 |
| `obj.getShortUniqueName(context)` | 없음. 접두어는 `getUniqueName(context)` 와 같은 설정 | `String`. 설정을 못 읽으면 `auto_` + 카운터 + 시각 뒤 10 자리 |
| `obj.getShortUniqueName()` <Badge type="warning" text="폐기" /> | 없음 | `String` |

- 폐기된 `getShortUniqueName()` 은 `getShortUniqueName((Context) null)` 을 호출합니다. 대신 `getShortUniqueName(context)` 를 씁니다.

### getAutoGeneratedName

채번기 (eService Object Generator) 로 이름을 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.getAutoGeneratedName(context, generator, series)` | `generator`: 채번기 이름. 보통 심볼릭 타입 이름 (`"type_Company"`). `series`: 채번기의 리비전 (시리즈). 보통 `""`. `null` 이면 `""` | `String`. 만든 이름 |

- MQL `execute program $1 $2 $3 $4 $5 $6 $7 $8 $9` 에 `eServicecommonNumberGenerator.tcl`, `generator`, `series`, 공백 (`" "`) 5 개, `Yes` 를 전달해 실행합니다.
- 결과를 `|` 로 나눠 첫 값이 `1` 이면 `emxFramework.Error.CreatingObjectName` 문구 (뒤에 `generator`) 로, 결과가 비면 `emxFramework.Error.NoResultsFound` 문구로 예외를 던집니다 (`FrameworkException`). 아니면 두 번째 값을 반환합니다.
- 실제 타입 이름만 있으면 `FrameworkUtil.getAliasForAdmin(context, "type", 실제이름, true)` 로 심볼릭 이름을 얻어 전달합니다. 채번기 설정은 [채번기](/trigger/generator) 에 있습니다.
- `FrameworkUtil.autoName` 도 같은 프로그램을 호출하고, 공백 자리에 정책과 vault 를 전달합니다. 이 메서드는 이름만 받을지 정하는 자리에 `Yes` 를 전달하므로 이름만 반환하고 객체는 만들지 않습니다.

```java
String name = DomainObject.getAutoGeneratedName(context, "type_MyDocument", "");
DomainObject newDoc = DomainObject.newInstance(context);
newDoc.createObject(context, typeDocument, name, null, null, null);
```

### cloneObject

이 객체의 복사본을 만듭니다. 이 변수는 원본을 그대로 가리키고, 복사본은 반환값으로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.cloneObject(context, newName)` | `newName`: 복사본 이름. `null`, `""` 이면 [getDefaultName](#getdefaultname) (`auto_...`). 리비전, vault 는 기본값. 파일도 복사 | `BusinessObject` (복사본) |
| `obj.cloneObject(context, newName, newRev, vault)` | `newRev`: 복사본 리비전. `null` 이면 원본 정책의 첫 리비전. `vault`: `null` 이면 로그인 context 의 vault. 파일도 복사 | `BusinessObject` |
| `obj.cloneObject(context, newName, newRev, vault, copyFiles)` | `copyFiles`: `true` 면 파일도 복사, `false` 면 복사 안 함 | `BusinessObject` |
| `obj.cloneObject(context, newName, newRev, vault, copyFiles, autoName)` | `autoName`: `true` 면 타입 설정에 따라 이름을 채번기 이름으로 바꿈 (아래). 앞 세 형태는 모두 `true` | `BusinessObject` |

- `autoName` 이 `true` 이고 타입의 property `AutoGeneratedObjectName` 이 `true` 면, **전달한 `newName` 이 있어도** [getAutoGeneratedName](#getautogeneratedname) 이 만든 이름으로 바꿉니다. 이름을 꼭 지켜야 하면 6 개 인자 형태에 `false` 를 전달합니다.
- 기본값은 `null` 일 때만 씁니다. `newName` 만 `""` 도 빈 값으로 봅니다.
- 원본을 (열려 있지 않으면) 열고, 트랜잭션 안에서 `BusinessObject.clone(context, null, name, rev, vault, copyFiles)` 를 호출합니다. 이력 (history) 은 복사하지 않습니다. 실패하면 되돌리고 `FrameworkException` 을 던집니다.

```java
BusinessObject copy = part.cloneObject(context, null);
DomainObject copyPart = new DomainObject(copy);

BusinessObject named = part.cloneObject(context, "P-0001-COPY", null, null, false, false);
String namedId = named.getObjectId(context);
```

### cloneWithFileMove

새 객체를 만들고 이 객체의 파일을 그 객체로 옮깁니다. 이 객체의 속성은 복사하지 않습니다. OOTB JPO 에서는 호출하지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.cloneWithFileMove(context, type, name, revision, policy, vault, store, attrs)` | `type`: 새 객체 타입. `null`, `""` 이면 `DomainConstants.TYPE_VERSION_DOCUMENT`. `policy`: `null`, `""` 이면 `DomainConstants.POLICY_VERSION_DOCUMENT`. `name`, `revision`, `vault`: [createObject](#createobject) 와 같음. `store`: 파일을 체크인할 store (아래 두 번째 경우만 씀). `attrs`: 새 객체에 넣을 속성 Map. `null` 이나 빈 Map 이면 건너뜀 | `DomainObject` (새 객체) |

- 한 트랜잭션 안에서 `createObject`, `setAttributeValues` 뒤 파일을 옮깁니다. 클래스 `com.matrixone.fcs.http.HttpPreCheckin` 을 찾으면 MQL `modify businessobject $1 move from $2 all` (새 객체 id, 이 객체 id) 로 모두 옮기고, 못 찾으면 이 객체의 첫 파일 하나만 서버 임시 폴더로 checkout 해 새 객체에 checkin 합니다 (이 객체의 파일은 남음).

## 값 수정

이미 있는 객체의 속성, 설명, 이름, 소유자, 정책, vault 를 바꾸는 메서드입니다. 쓰는 법 요약과 예제는 [값 수정](/jpo/api/write#값-수정) 에 있습니다.

이 절의 메서드는 모두 객체가 닫혀 있으면 열고, 이번에 연 경우에만 끝날 때 닫습니다. 트랜잭션은 열지 않습니다. 여러 변경을 함께 되돌리려면 [여러 변경을 한 묶음으로](/jpo/api/write#여러-변경을-한-묶음으로) 처럼 바깥에서 묶습니다. 실패하면 `FrameworkException` 을 던집니다.

### setAttributeValue

속성 하나를 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setAttributeValue(context, attr, value)` | `attr`: 속성의 실제 이름. `value`: 새 값 (문자열) | `void` |

- `Attribute` 하나를 담은 `AttributeList` 로 `BusinessObject.setAttributes` 를 한 번 호출합니다.
- 속성 둘 이상은 [setAttributeValues](#setattributevalues) 로 한 번에 전달합니다. 날짜 값 형식은 [날짜](/jpo/api/util/date) 에 있습니다.

### setAttributeValues

속성 여러 개를 한 번에 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setAttributeValues(context, attrs)` | `attrs`: 속성의 실제 이름 → 값 `Map`. 값은 `String`, 값이 여러 개인 속성은 `StringList` | `void` |

- `FrameworkUtil.toAttributeList(attrs)` 로 바꾼 뒤 `BusinessObject.setAttributes` 를 한 번 호출합니다. MQL `modify bus` 가 아니라 서버 API (`setAttributeValues`) 한 번으로 모든 속성을 전달합니다.
- 값이 `String` 도 `StringList` 도 아닌 항목 (`null` 포함) 은 오류 없이 빠집니다.
- 빈 Map 이어도 건너뛰지 않고 빈 목록으로 서버를 호출합니다. `attrs` 가 `null` 이면 `FrameworkException` 입니다.

### resetAttributes

이 객체의 속성 전부를 속성 정의의 기본값으로 되돌립니다. 숨김 (`hidden`) 속성은 그대로 둡니다. OOTB JPO 에서는 호출하지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.resetAttributes(context)` | 없음 | `void` |

- 객체의 속성마다 속성 정의의 기본값을 읽고, 기본값이 `""` 이고 범위 (choices) 가 있으면 범위의 첫 값을 씁니다. 모아서 `setAttributes` 한 번으로 넣습니다.

### setDescription

설명을 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setDescription(context, text)` | `text`: 새 설명 | `void` |

- `BusinessObject.setDescription` 으로 기본 정보 캐시의 값을 바꾸고 `update(context)` 로 저장합니다.

### setName

이름을 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setName(context, name)` | `name`: 새 이름 | `void` |

- `name` 이 `null` 이면 `emxFramework.Beans.DomainObject.ObjectNameCantBeNull` 문구로 `FrameworkException` 을 던집니다. `""` 는 확인하지 않고 그대로 전달합니다.
- 지금 이름과 같으면 아무것도 하지 않습니다.
- 다르면 `BusinessObject.change(context, type, 새이름, revision, vault, policy)` 로 이름만 바꾸고 (나머지는 지금 값), 이 변수의 이름 필드도 바꿉니다.

### setOwner

소유자를 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setOwner(context, user)` | `user`: 새 소유자의 사용자 이름 | `void` |

- `BusinessObject.setOwner` 로 기본 정보 캐시의 값을 바꾸고 `update(context)` 로 저장합니다.
- 폐기된 [changeOwner](#changeowner) 는 이 메서드를 그대로 호출합니다.

### setPolicy

정책을 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setPolicy(context, policy)` | `policy`: 새 정책의 실제 이름 | `void` |

- `BusinessObject.change(context, type, name, revision, vault, 새정책)` 으로 정책만 바꿉니다.
- 폐기된 [changePolicy](#changepolicy) 는 이 메서드를 그대로 호출합니다.

### setVault

vault 를 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setVault(context, vault)` | `vault`: 새 vault 이름 | `void` |

- `BusinessObject.change(context, type, name, revision, 새vault, policy)` 로 vault 만 바꿉니다.
- 폐기된 [changeVault](#changevault) 는 이 메서드를 그대로 호출합니다.

### changeOwner

<Badge type="warning" text="폐기" /> 대신 `setOwner(context, user)` 를 씁니다. (안에서 `setOwner` 만 호출)

소유자를 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.changeOwner(context, user)` | `user`: 새 소유자의 사용자 이름 | `void` |

### changePolicy

<Badge type="warning" text="폐기" /> 대신 `setPolicy(context, policy)` 를 씁니다. (안에서 `setPolicy` 만 호출)

정책을 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.changePolicy(context, policy)` | `policy`: 새 정책의 실제 이름 | `void` |

### changeVault

<Badge type="warning" text="폐기" /> 대신 `setVault(context, vault)` 를 씁니다. (안에서 `setVault` 만 호출)

vault 를 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.changeVault(context, vault)` | `vault`: 새 vault 이름 | `void` |

### editBasicInfo

<Badge type="warning" text="폐기" /> 대신 `setDescription(context, text)` 와 `setAttributeValues(context, attrs)` 를 씁니다. (안에서 `description` 키는 `setDescription` 을 호출하고, 나머지 키는 `setAttributeValues` 와 같은 `setAttributes` 한 번으로 넣음)

설명과 속성을 한 번에 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.editBasicInfo(context, info)` | `info`: 키 → 값 `Map`. 키가 `description` (대소문자 무시) 이면 설명, 그 밖의 키는 모두 속성의 실제 이름으로 봄 (`name`, `owner` 도 속성 이름). 값은 `String` | `void` |

## 리비전

같은 객체의 리비전 (A, B, C ...) 을 찾거나 새 리비전을 만드는 메서드입니다. 리비전 목록은 상속받은 `BusinessObject.getRevisions(context)` 에서 오고, 아래 메서드는 그 목록의 첫 요소를 첫 리비전, 마지막 요소를 마지막 리비전으로 씁니다.

### isLastRevision

이 객체가 마지막 리비전인지 확인합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.isLastRevision(context)` | 없음 | `boolean`. 마지막 리비전의 id 가 이 객체의 id 와 같으면 `true` |

- 안에서 `pushContext` 로 사용자를 바꿔 [getLastRevision](#getlastrevision) 을 호출하고 되돌립니다. 그래서 로그인 사용자의 권한과 관계없이 마지막 리비전과 비교합니다 ([pushContext](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext)).
- 이 객체의 id 는 서버에서 읽지 않고 변수에 저장된 값 (`getObjectId()`) 을 씁니다. id 로 만든 객체 (`newInstance(context, id)`, `new DomainObject(id)`) 에서 호출합니다.

### getLastRevision

마지막 리비전을 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getLastRevision(context)` | 없음 | `BusinessObject`. 마지막 리비전. id 는 `getObjectId(context)`. 이 객체가 마지막이면 이 객체와 같은 객체 |

- 객체를 열고 (`openObject`) `getRevisions(context)` 목록의 마지막 요소를 꺼낸 뒤 닫습니다. 목록이 비면 `null` 입니다.
- id 만 필요하면 select `last.id` 로 다른 값과 함께 읽을 수 있습니다 ([타입, 존재, 리비전](/jpo/api/read#타입-존재-리비전)).

```java
String lastId = objectId;
if (!part.isLastRevision(context)) {
    BusinessObject last = part.getLastRevision(context);
    lastId = last.getObjectId(context);
}
```

### getPreviousRevision

바로 이전 리비전을 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getPreviousRevision(context)` | 없음 | `BusinessObject`. 이전 리비전. `null` 은 오지 않음 |

- 객체를 열고 상속받은 `BusinessObject.getPreviousRevision(context)` 를 호출한 뒤 닫습니다. 서버가 준 값으로 늘 새 `BusinessObject` 를 만들어 반환하므로 `null` 이 아닙니다.
- 첫 리비전에서 호출하면 타입, 이름, 리비전이 모두 빈 문자열인 객체가 옵니다. OOTB 는 `getObjectId(context)` 가 `""` 인지 (emxCPNProductDataLifecycleBase_mxJPO.java), `toString()` 이 `".."` 인지 (emxChangeBase_mxJPO.java), `exists(context)` 로 (emxPartMarkupBase_mxJPO.java) 확인합니다.
- 다음 리비전은 상속받은 `getNextRevision(context)` 로 받습니다.

```java
BusinessObject previous = part.getPreviousRevision(context);
String previousId = previous.getObjectId(context);
if (UIUtil.isNotNullAndNotEmpty(previousId)) {
    DomainObject previousPart = DomainObject.newInstance(context, previousId);
}
```

### getFirstRevision

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

첫 리비전을 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getFirstRevision(context)` | 없음 | `BusinessObject`. `getRevisions(context)` 목록의 첫 요소. 목록이 비면 `null` |

- 밖에서는 같은 목록을 주는 `BusinessObject.getRevisions(context)` 의 첫 요소를 씁니다.

### getRevisions

<Badge type="warning" text="폐기" /> 대신 [getRevisionsInfo](#getrevisionsinfo) 를 씁니다. 같은 리비전 목록의 select 값을 한 번에 읽습니다.

모든 리비전의 select 값을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRevisions(context, selects, useCache)` | `selects`: 리비전마다 읽을 select. `null` 이면 빈 목록. `useCache`: `true` 면 이 변수에 남아 있는 지난 결과를 그대로 반환함 | `MapList`. 리비전마다 Map 하나. 키는 `selects` 의 select |

- 리비전마다 따로 열어 읽습니다 (`mxBus.print`). `DomainConstants.NEW_MULTI_VALUE_LIST` 에 없는 select 는 첫 값만 옵니다.
- 대체인 `getRevisionsInfo` 는 행에 `type`, `name`, `revision`, `id` 를 늘 넣고, 정책에 메이저 리비전 순서만 있으면 메이저 리비전 목록을 쓰는 점이 다릅니다.
- 인자가 `context` 하나인 `getRevisions(context)` 는 상속받은 `BusinessObject` 메서드이고 폐기가 아닙니다. `BusinessObjectList` 를 반환합니다.

### getMajorRevisions

메이저 리비전마다 그 리비전을 대표하는 마이너 리비전 하나 (select `bestsofar`) 를 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getMajorRevisions(context)` | 없음 | `BusinessObjectList`. 요소는 `DomainObject` |

- MQL `PRINT BUS $1 SELECT $2 DUMP $3` 에 이 객체 id, `majorids[].bestsofar.id`, `~` 를 전달하고, 받은 값을 `~` 로 잘라 id 마다 `DomainObject.newInstance(context, id)` 를 만듭니다.

### getRevisionsInfo

모든 리비전의 select 값을 한 번에 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRevisionsInfo(context, selects, multiSelects)` | `selects`: 리비전마다 읽을 select. 값은 `String`. `multiSelects`: 값을 `StringList` 로 받을 select. 없으면 `new StringList()` | `MapList`. 리비전마다 Map 하나 |
| `obj.getRevisionsInfo(context, selects, multiSelects, substitute)` | 위와 같음. `substitute`: [getInfo](#getinfo) 의 `substitute` 와 같음. 3 개 인자 형태는 `true` | 같음 |

| 행 Map 의 키 | 값 |
| --- | --- |
| `type`, `name`, `revision`, `id` | 그 리비전의 타입, 이름, 리비전, id. 넣지 않아도 들어 있음 |
| `selects` 의 select | `String`. 값이 여러 개면 `\u0007` 로 이어짐 |
| `multiSelects` 의 select | `StringList` |

- `selects`, `multiSelects` 는 `null` 로 두지 않습니다. 처음에 바로 `size()` 를 호출해 `NullPointerException` 이 납니다. 비울 때는 `new StringList()` 를 전달합니다.
- `DomainConstants.NEW_MULTI_VALUE_LIST` 를 쓰지 않습니다. `state` 같은 select 도 `StringList` 로 받으려면 `multiSelects` 에 넣습니다.
- 리비전 목록은 정책에 마이너 리비전 순서가 없고 메이저 리비전 순서만 있으면 [getMajorRevisions](#getmajorrevisions), 아니면 `getRevisions(context)` 입니다.
- 모든 리비전을 `BusinessObject.getSelectBusinessObjectData` 한 번으로 읽습니다.

```java
String selectDocIds = "from[" + relPartDocument + "].to.id";
MapList revisions = part.getRevisionsInfo(context, StringList.create(DomainConstants.SELECT_CURRENT),
        StringList.create(selectDocIds));
for (Object o : revisions) {
    Map row = (Map) o;
    String revision = (String) row.get(DomainConstants.SELECT_REVISION);
    String current = (String) row.get(DomainConstants.SELECT_CURRENT);
    StringList revisionDocIds = (StringList) row.get(selectDocIds);
}
```

`revisions` 의 모양 (값은 예시):

```text
[
  {type=My Part, name=P-0001, revision=A, id=11111.22222.33333.44444, current=Release,
   from[My Part Document].to.id=[11111.22222.33333.77777]},
  {type=My Part, name=P-0001, revision=B, id=11111.22222.33333.55555, current=Preliminary,
   from[My Part Document].to.id=[11111.22222.33333.77777, 11111.22222.33333.88888]}
]
```

### createRevision

<Badge type="warning" text="폐기" /> 대신 `reviseObject(context, true)` 를 씁니다. 둘 다 마지막 리비전의 다음 리비전을 만들고, 파일도 새 리비전으로 이어 받습니다.

다음 리비전을 만들고 그 값을 Map 으로 반환합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.createRevision(context)` | 없음 | `Map`. 키는 `type`, `name`, `revision`, `id` (새 리비전의 값) |

- vault 는 context 의 vault (`context.getVault()`) 를 씁니다. [reviseObject](#reviseobject) 는 이 객체의 vault 를 씁니다.
- 트랜잭션을 열고 닫습니다. 실패하면 abort 하고 `FrameworkException` 을 던집니다.

### reviseObject

마지막 리비전의 다음 리비전을 만듭니다. 이 객체가 마지막 리비전이 아니어도 마지막 리비전에서 만듭니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.reviseObject(context, withFiles)` | `withFiles`: `true` 면 파일을 새 리비전으로 이어 받음 | `BusinessObject`. 새 리비전. id 는 `getObjectId(context)` |
| `obj.reviseObject(context, revision, withFiles)` | `revision`: 새 리비전 이름 (`"B"`). `null` 이면 정책의 다음 순서 | 같음 |

- `revision` 이 `null` 일 때만 마지막 리비전의 `getNextSequence(context)` 를 씁니다. `""` 는 그대로 전달합니다.
- vault 는 이 객체의 vault 입니다. 변수에 vault 가 없으면 객체를 열어 읽습니다.
- 트랜잭션을 열고 닫습니다. 바깥에 트랜잭션이 있으면 그 안에 묶입니다 ([중첩 호출](/jpo/transaction-context#중첩-호출은-참조-카운트로-처리)). 실패하면 abort 하고 `FrameworkException` 을 던집니다.
- 생성 쪽 설명은 [생성](/jpo/api/write#생성) 에 있습니다.

```java
BusinessObject next = part.reviseObject(context, false);
String nextId = next.getObjectId(context);
BusinessObject docNext = doc.reviseObject(context, "B", true);
```

## 상태, 서명

객체의 상태를 옮기고, 상태 사이의 서명과 객체에 연결된 결재선 (`Route`, 화면에는 "결재 라인") 을 읽는 메서드입니다. 상태 이름은 모두 실제 이름입니다 (심볼릭 이름이 아님).

### setState

목표 상태가 될 때까지 승급이나 강등을 되풀이합니다. 목표가 뒤에 있으면 승급하고, 앞에 있으면 강등합니다. 상태 이름을 얻는 법은 [상태 바꾸기](/jpo/api/write#상태-바꾸기) 에 있습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setState(context, state)` | `state`: 목표 상태의 실제 이름. 대소문자는 가리지 않음 | `int`. 목표 위치 - 처음 위치. 승급했으면 양수, 강등했으면 음수, 이미 그 상태면 `0` |
| `obj.setState(context, state, skipRouteCheck)` | `skipRouteCheck`: `false` 면 승급할 때마다 먼저 끝나지 않은 결재선이 있는지 검사함. `true` 면 검사 안 함 (`setState(context, state)` 와 같음) | 위와 같음 |

- 정책의 상태 목록에서 처음 상태와 목표 상태의 위치를 찾고, 그 차이만큼 `promote` 나 `demote` 를 호출합니다. 반환값은 상태를 옮기기 전에 계산한 이 위치 차이입니다.
- 정책에 없는 상태면 `emxFramework.Beans.DomainObject.StateNotFound` 문구로 `FrameworkException` 이 납니다.
- 한 단계마다 `current` 를 다시 읽어 목표에 닿으면 멈춥니다. 목표를 지나쳐 버리면 `emxFramework.LifeCycle.PromotionFailed.ErrorMessage` (강등할 때는 `DemotionFailed`) 예외입니다.
- 서명이나 check 를 건너뛰는 처리는 없습니다. 단계마다 [promote, demote](#promote-demote) 를 그대로 호출하므로, 승급을 막는 서명이나 check 는 `setState` 도 막습니다.
- `skipRouteCheck` 가 `false` 일 때의 검사: 이 객체에 `Object Route` 로 연결된 결재선 중 현재 상태를 기준 상태로 지정했고 아직 `Define` / `In Process` 인 것이 있으면 `emxFramework.Lifecycle.Promote.InCompleteRouteStateBlock` 문구로 `FrameworkException` 입니다. 강등할 때는 검사하지 않습니다.
- 객체를 열고 `ContextUtil.startTransaction(context, true)` 안에서 상태를 옮깁니다. 실패하면 `abortTransaction` 후 `FrameworkException` 으로 감싸 던지므로, 가장 바깥 트랜잭션이면 앞서 옮긴 단계까지 되돌아갑니다.

```java
String policy = part.getInfo(context, DomainConstants.SELECT_POLICY);
String release = PropertyUtil.getSchemaProperty(context, "policy", policy, "state_Release");
int moved = part.setState(context, release, false);
```

### gotoState

<Badge type="warning" text="폐기" /> 대신 `setState(context, state)` 를 씁니다. (안에서 `setState(context, state)` 를 호출하고 반환받은 값만 버림)

목표 상태가 될 때까지 승급이나 강등을 되풀이합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.gotoState(context, state)` | `state`: 목표 상태의 실제 이름 | `void` |

### promoteWithBL

BL 은 Business Logic 입니다. 성숙도 (maturity) 비즈니스 로직 `PLMCheckMaturity`, `PLMActionMaturity`, `PLMPostCheckMaturity` 를 `promote` 앞뒤로 호출하면서 한 단계 승급합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.promoteWithBL(context)` | 없음 | `void`. 실패하면 `MatrixException` |

- 순서는 아래와 같습니다. 비즈니스 로직은 `com.dassault_systemes.lifecycle.services.BusinessLogic` 을 리플렉션으로 호출해 실행합니다.

| 단계 | 하는 일 | 실패하면 |
| --- | --- | --- |
| 1 | `current`, `policy`, `type`, `name`, Title 을 읽고 [getNextStateSignature](#getnextstatesignature) 로 다음 상태와 서명을 구함 | 예외 |
| 2 | `PLMCheckMaturity` 실행 (트랜잭션 밖) | 예외. 승급하지 않음 |
| 3 | `ContextUtil.startTransaction(context, true)` 후 `promote` | `abortTransaction` 후 예외 |
| 4 | `PLMActionMaturity` 실행 | **`commitTransaction` 후** 예외. 승급한 상태는 그대로 남음 |
| 5 | `PLMPostCheckMaturity` 실행 후 `commitTransaction` | `abortTransaction` 후 예외. 승급도 되돌아감 |

- 예외 메시지는 `BL Execution Failed <Title, 없으면 이름>-:<원래 메시지>` 형태입니다 (4 단계는 `BL Execution Failed On Post ...`).
- OOTB `emx*`, `ENO*` JPO 에서는 호출하는 곳이 없습니다.

### demoteWithBL

[promoteWithBL](#promotewithbl) 과 같은 순서로 비즈니스 로직을 호출하고, `promote` 대신 `demote` 로 한 단계 강등합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.demoteWithBL(context)` | 없음 | `void`. 실패하면 `MatrixException` |

- 강등할 때도 비즈니스 로직에 전달하는 서명과 상태는 [getNextStateSignature](#getnextstatesignature) 가 구한 다음 상태 쪽 값입니다.

### getNextStateSignature

객체의 현재 상태에서 나가는 분기 가운데 승인된 서명이 있는 분기를 찾아, 그 서명 이름과 대상 상태를 Map 에 넣습니다. [promoteWithBL](#promotewithbl) 이 안에서 씁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getNextStateSignature(context, target, info, current)` | `target`: 상태를 볼 객체. `info`: 결과를 채울 `Map`. `current`: 쓰지 않음 | `void`. `info` 에 `BLSignature`, `BLToState` 를 넣음 |

- `target.getCurrentState(context)` 의 분기를 차례로 보며, 승인된 (approved) 서명이 처음 나온 분기에서 멈춥니다. `BLSignature` 는 그 서명 이름, `BLToState` 는 그 분기의 대상 상태 이름입니다.
- 승인된 서명이 없으면 `BLSignature` 는 `""`, `BLToState` 는 마지막으로 본 분기의 대상 상태입니다. 분기가 없으면 둘 다 `""` 입니다.
- 호출한 객체 (`obj`) 와 네 번째 인자는 쓰지 않습니다. `target` 의 상태만 읽습니다.

### getSignaturesDetails

`fromState` 에서 `toState` 로 바로 가는 분기에 정한 서명을 하나씩 Map 으로 반환합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getSignaturesDetails(context, fromState, toState)` | `fromState`, `toState`: 상태의 실제 이름 | `MapList`. 서명 하나에 Map 하나. 서명이 없으면 빈 목록 |
| `obj.getSignaturesDetails(context, from, to)` | `from`, `to`: `matrix.db.State`. 이름만 꺼내 위 형태를 호출 | 위와 같음 |

Map 하나의 키:

| 키 | 값 |
| --- | --- |
| `name` | 서명 이름 |
| `signer` | 서명한 사람 |
| `comment` | 서명할 때 남긴 의견 |
| `approved`, `rejected`, `ignored`, `signed` | 승인됨, 거부됨, 무시됨, 서명됨. `"TRUE"` 또는 `"FALSE"` |
| `hasapprove`, `hasreject`, `hasignore` | select `state[fromState].signature[서명이름].hasapprove` 등을 `getInfo` 로 읽은 값. 읽은 결과가 비면 이 세 키는 없음 |

- `hasapprove`, `hasreject`, `hasignore` 는 로그인 사용자가 그 서명을 승인 / 거부 / 무시할 수 있으면 `"TRUE"` 입니다. OOTB 라이프사이클 화면은 이 값으로 서명 링크를 보일지 정합니다 (emxLifecycleBase_mxJPO.java).
- 바로 가는 분기가 없는 두 상태 (중간에 다른 상태를 거쳐야 하는 경우) 를 전달하면 빈 목록입니다. 빈 목록을 서명이 모두 끝난 것으로 보지 않습니다. 어느 상태로 가는 분기에 서명이 있는지 모르면 OOTB 처럼 정책의 상태를 하나씩 `toState` 로 넣어 봅니다 (emxLifecycleBase_mxJPO.java).

현재 상태가 Release 바로 앞 상태일 때, 아직 승인되지 않은 서명을 모읍니다.

```java
String current = part.getInfo(context, DomainConstants.SELECT_CURRENT);
String policy = part.getInfo(context, DomainConstants.SELECT_POLICY);
String release = PropertyUtil.getSchemaProperty(context, "policy", policy, "state_Release");
MapList signatures = part.getSignaturesDetails(context, current, release);
StringList waiting = new StringList();
for (Object o : signatures) {
    Map sig = (Map) o;
    if (!"TRUE".equals(sig.get("approved"))) {
        waiting.add((String) sig.get("name"));
    }
}
```

### getApprovalsInfo

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다. 서명은 [getSignaturesDetails](#getsignaturesdetails), 결재선은 [getRouteInfoForBranches](#getrouteinfoforbranches) 로 나눠 읽습니다.

정책의 모든 상태 쌍 (양쪽 방향) 마다 서명과 그 상태를 기준 상태로 지정한 결재선을 Map 으로 모으고, 끝에 Ad Hoc 결재선을 담은 Map 을 하나 더 붙입니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getApprovalsInfo(context)` | 없음 | `MapList`. 상태 쌍마다 `name`, `signature`, `signers`, `status`, `comments`, `routes`. 마지막 Map 은 `name` 이 `"Ad Hoc Routes"` |

### getRouteInfoForStates

<Badge type="warning" text="폐기" /> 대신 `getRouteInfoForBranches(context, adHocState)` 를 씁니다. (같은 결재선을 같은 규칙으로 읽고, Route Target State 가 빈 결재선은 같은 키가 나옴)

이 객체에 연결된 결재선의 기준 상태 (Route Base State) 를 Map 의 키로 모읍니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRouteInfoForStates(context, adHocState)` | `adHocState`: Route Base State 가 이 값과 같으면 이름을 바꾸지 않고 그대로 씀 | `Map`. 키는 상태 이름, 값은 `"true"` |

### getRouteInfoForBranches

이 객체에 `Object Route` 로 연결된 결재선의 기준 상태 (Route Base State) 와 목표 상태 (Route Target State) 를 Map 의 키로 모읍니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getRouteInfoForBranches(context, adHocState)` | `adHocState`: Route Base State 가 이 값과 같으면 이름을 바꾸지 않고 그대로 씀 | `Map`. 키는 `상태` 또는 `상태#TO#목표상태`, 값은 `"true"`. 결재선이 없으면 빈 Map |

- `Object Route` 관계의 속성 Route Base Policy, Route Base State, Route Target State 를 읽고, 심볼릭 이름으로 보고 `PropertyUtil.getSchemaProperty`, `FrameworkUtil.lookupStateName` 으로 실제 이름으로 바꿉니다.
- Route Base Policy 가 이 객체의 정책과 다르거나, 정책이나 상태가 비면 그 결재선은 건너뜁니다.
- OOTB `emx*`, `ENO*` JPO 에서는 호출하는 곳이 없습니다.

### promote, demote

<Badge type="info" text="BusinessObject" /> 상속받은 메서드입니다.

`matrix.db.BusinessObject` 의 메서드로, 한 단계 승급하거나 강등합니다. DomainObject 는 다시 정의하지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.promote(context)` | 없음 | `void`. 실패하면 `MatrixException` |
| `obj.demote(context)` | 없음 | `void`. 실패하면 `MatrixException` |

- 객체 id 로 서버에 promote / demote 를 요청하고, 돌아온 메시지를 context 의 client task 에 쌓습니다. Java 쪽에서 트랜잭션을 따로 열지 않습니다.
- 정책의 상태 트리거가 실행됩니다 ([라이프사이클과 promote](/trigger/lifecycle)). 여러 단계를 한 번에 옮기려면 [setState](#setstate) 를 씁니다.

## 삭제

객체를 지우는 메서드입니다. 연결 해제와 함께 쓰는 법은 [객체 삭제, 연결 해제](/jpo/api/delete) 에 있습니다.

### delete

<Badge type="warning" text="폐기" /> 대신 `deleteObject` 를 씁니다. (같은 인자로 `deleteObject(context)`, `deleteObject(context, recursive)` 를 그대로 호출)

객체를 지웁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.delete(context)` | 없음 | `void` |
| `obj.delete(context, recursive)` | `recursive`: [deleteObject](#deleteobject) 의 두 번째 인자와 같음 | `void` |

### deleteObject

이 객체를 지웁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.deleteObject(context)` | 없음 | `void`. `deleteObject(context, false)` 와 같음 |
| `obj.deleteObject(context, recursive)` | `recursive`: 지울 목록을 만드는 [confirmDelete](#confirmdelete) 로 그대로 전달 | `void` |

- 객체를 열고 트랜잭션을 시작한 뒤, `confirmDelete` 로 지울 목록을 만듭니다. 목록이 하나면 `remove(context)`, 둘 이상이면 하나씩 MQL `delete bus $1` 로 지우고 commit 합니다.
- `DomainObject` 의 `confirmDelete` 는 자기 자신만 목록에 넣으므로 `recursive` 는 결과에 영향이 없습니다. `confirmDelete` 를 다시 정의한 하위 클래스에서만 뜻이 있습니다 (`com.matrixone.apps.common.Organization` 은 `false` 이고 하위 Business Unit 이 있으면 예외, `true` 면 하위 것까지 지울 목록에 넣음).
- 지우다 실패하면 `abortTransaction` 후 원래 예외의 **메시지만 담은 `java.lang.Exception`** 을 던집니다. `catch (MatrixException e)`, `catch (FrameworkException e)` 로는 잡히지 않습니다. 객체를 열지 못한 경우 (없는 id 등) 만 그 전 단계라 `FrameworkException` 그대로 나옵니다.
- 바깥 트랜잭션이 있으면 그 안에 묶입니다 ([여러 변경을 한 묶음으로](/jpo/api/write#여러-변경을-한-묶음으로)).

```java
doc.deleteObject(context);
```

### deleteObjects

여러 객체를 한 트랜잭션으로 지웁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.deleteObjects(context, ids)` | `ids`: 지울 객체 id 배열 (`String[]`) | `void` |

- `ContextUtil.startTransaction(context, true)` 한 번 안에서 `DomainObject` 하나에 id 를 차례로 `setId` 하며 `deleteObject(context)` 를 호출합니다. MQL 을 직접 쓰지 않습니다.
- 하나라도 실패하면 `abortTransaction` 후 메시지만 담은 `java.lang.Exception` 을 던집니다. 가장 바깥 트랜잭션이면 앞서 지운 것도 되돌아갑니다.
- 빈 배열이면 아무것도 지우지 않고 끝납니다.

```java
DomainObject.deleteObjects(context, ids);

StringList docIdList = part.getInfoList(context, "from[" + relPartDocument + "].to.id");
DomainObject.deleteObjects(context, docIdList.toStringArray());
```

### confirmDelete

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다. 지우기 전에 확인할 것이 있으면 삭제 트리거로 만듭니다. [deleteObject](#deleteobject) 가 지울 목록을 만들 때 안에서 호출하는 메서드입니다.

`list` 에 이 객체를 넣습니다. 아무것도 지우지 않습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.confirmDelete(context, recursive, list)` | `recursive`: 쓰지 않음. `list`: 지울 객체를 모으는 `BusinessObjectList` | `void` |

## 트랜잭션, 권한 전환

DomainObject 에 남아 있는 트랜잭션, 사용자 전환 메서드입니다. 모두 폐기이고 `ContextUtil` 의 같은 이름 메서드를 같은 인자로 호출합니다. 쓰는 법은 [트랜잭션](/jpo/transaction-context#트랜잭션), [슈퍼유저로 바꾸기](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) 에 있습니다.

### startTransaction

<Badge type="warning" text="폐기" /> 대신 `ContextUtil.startTransaction(context, update)` 를 씁니다. (인자를 그대로 전달해 호출)

트랜잭션을 시작합니다. 이미 `ContextUtil` 로 열려 있으면 중첩 횟수만 늘립니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.startTransaction(context, update)` | `update`: `true` 면 쓰기, `false` 면 읽기 전용 | `boolean`. 시작했거나 중첩 횟수를 늘렸으면 `true`, 다른 곳에서 연 트랜잭션이 있어 아무것도 안 했으면 `false` |

### commitTransaction

<Badge type="warning" text="폐기" /> 대신 `ContextUtil.commitTransaction(context)` 를 씁니다. (그대로 호출)

트랜잭션을 확정합니다. 가장 바깥에서 호출한 것만 실제로 확정합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.commitTransaction(context)` | 없음 | `void` |

### abortTransaction

<Badge type="warning" text="폐기" /> 대신 `ContextUtil.abortTransaction(context)` 를 씁니다. (그대로 호출)

트랜잭션을 되돌립니다. 중첩 횟수를 줄여 0 이 될 때만 실제로 되돌립니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.abortTransaction(context)` | 없음 | `void`. 예외를 던지지 않음 (안에서 난 예외는 표준 오류에 출력) |

### setSavePoint

<Badge type="warning" text="폐기" /> 대신 `ContextUtil.setSavePoint(context, name)` 을 씁니다. (그대로 호출)

트랜잭션 안에 저장점을 만듭니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.setSavePoint(context, name)` | `name`: 저장점 이름 | `void` |

- MQL `set transaction savepoint $1` 을 실행합니다. 그 지점까지 되돌리려면 `ContextUtil.abortSavePoint(context, name)` (MQL `abort transaction $1`) 를 씁니다.

### pushContext

<Badge type="warning" text="폐기" /> 대신 `ContextUtil.pushContext` 를 씁니다. (같은 인자로 그대로 호출)

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

지금 사용자를 저장해 두고 다른 사용자로 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.pushContext(context)` | 없음 | `void`. 슈퍼유저 (User Agent) 로 바꿈 |
| `DomainObject.pushContext(context, user, password, vault)` | `user`, `password`, `vault`: 바꿀 사용자. `user` 가 비면 User Agent, `vault` 가 `null` 이면 지금 vault | `void` |

### popContext

<Badge type="warning" text="폐기" /> 대신 `ContextUtil.popContext(context)` 를 씁니다. (그대로 호출)

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

[pushContext](#pushcontext) 전의 사용자로 돌아갑니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.popContext(context)` | 없음 | `void` |

## 파일

객체에 체크인된 파일 목록을 읽거나, 서버에 있는 파일을 객체에 체크인하는 메서드입니다.

### getAllFiles

파일 목록을 포맷별로 묶어 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getAllFiles(context)` | 없음 | `MapList`. 포맷 하나가 Map 하나. 키 `format` 에 포맷 이름, 키 `"1"`, `"2"` ... 에 파일 이름 |

- 상속받은 `getFiles(context)` 의 파일을 차례로 보면서, 앞 파일과 포맷이 다를 때마다 새 Map 을 만듭니다.
- 번호는 Map 마다 `"1"` 부터 붙고, 이름이 빈 파일은 건너뜁니다. 파일이 없으면 빈 `MapList` 입니다.
- 실패하면 `FrameworkException` 이 아니라 `MatrixException` 을 던집니다.

```text
[
  {format=generic, 1=spec.pdf, 2=spec.docx},
  {format=Image, 1=photo.jpg}
]
```

### getAllFormatFiles

파일 하나를 Map 하나로 받습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getAllFormatFiles(context)` | 없음 | `MapList`. 파일 하나가 Map 하나. 키는 `format` (포맷 이름), `filename` (파일 이름) |

- 이름이 빈 파일은 건너뜁니다. 파일이 없으면 빈 `MapList` 입니다. 실패하면 `MatrixException` 을 던집니다.
- select 로는 `format.file.name`, `format.file.format` 을 읽습니다. 둘 다 기본 목록 (`DomainConstants.NEW_MULTI_VALUE_LIST`) 에 있어 `getInfo(context, selects)` 에서 `StringList` 로 옵니다 ([값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select)).

```java
MapList files = doc.getAllFormatFiles(context);
for (Object o : files) {
    Map file = (Map) o;
    String format = (String) file.get("format");
    String fileName = (String) file.get("filename");
}
```

`files` 의 모양 (값은 예시):

```text
[
  {format=generic, filename=spec.pdf},
  {format=generic, filename=spec.docx},
  {format=Image, filename=photo.jpg}
]
```

### checkinFromServer

서버의 workspace 폴더에 있는 파일을 이 객체에 체크인합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.checkinFromServer(context, unlock, append, format, store, fileNames)` | `unlock`: `true` 면 체크인 뒤 잠금을 풂. `append`: `true` 면 이미 있는 파일을 두고 더함, `false` 면 그 포맷의 기존 파일을 바꿈. `format`: 포맷 이름. `null` 이면 `DomainConstants.FORMAT_GENERIC`. `store`: store 이름. `null` 이면 정책에 정한 store. `fileNames`: `context.createWorkspace()` 폴더 안의 파일 이름 목록 (`StringList`) | `void` |
| `obj.checkinFromServer(context, unlock, append, format, fileNames)` | store 를 전달하지 않음. 로그인 사용자 회사의 store (`DomainConstants.SELECT_COMPANY_STORE` 를 사람 객체에서 읽어 실제 이름으로 바꾼 값) 를 쓰고, 없으면 정책에 정한 store 를 씀 | `void` |

- 파일 경로는 `context.createWorkspace() + "/" + 파일이름` 입니다. 먼저 같은 workspace 에 파일을 써 둡니다. OOTB (emxCommonDocumentBase_mxJPO.java) 도 `context.createWorkspace()` 폴더에 이미지를 만든 뒤 호출합니다. 이 방식은 같은 context 에서 `createWorkspace()` 가 같은 폴더를 반환해야 동작합니다 <Badge type="danger" text="검증 필요" />.
- [FCS](/jpo/files#fcs-와-티켓) (파일 서버) 로 체크인합니다. store 가 FCS 체크인을 받지 않으면 `"Non suported on non-fcs stores"` 로 실패합니다. 예외는 `FrameworkException` 으로 감싸 던집니다.
- `DomainObject` 쪽에서는 트랜잭션을 열지 않습니다.
- 버전을 관리하는 문서 (`DOCUMENTS` 와 그 하위 타입) 에는 쓰지 않습니다. 버전 객체가 만들어지지 않아 기존 화면 (JSP) 의 파일 목록에 나오지 않습니다. 문서에는 `emxCommonDocument` 의 `checkinBus` 를 씁니다 ([문서에 체크인하기](/jpo/files#문서에-체크인하기)).
- OOTB 는 6 개 인자 형태만 쓰고, `store` 에는 대개 `null` 을 전달합니다.

```java
String workspace = context.createWorkspace();
String fileName = "report.txt";
Files.write(Paths.get(workspace, fileName), "P-0001".getBytes(StandardCharsets.UTF_8));
part.checkinFromServer(context, true, true, DomainConstants.FORMAT_GENERIC, null, StringList.create(fileName));
Files.deleteIfExists(Paths.get(workspace, fileName));
```

### backupFile

<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

이 객체의 첫 파일 하나를 다른 객체로 복사합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.backupFile(context, target, store)` | `target`: 파일을 체크인할 객체. `store`: store 이름. `null` 이나 `""` 면 정책에 정한 store | `void` |

- `format.file.name` 의 첫 값과 `format.file.format` 의 파일을 서버 임시 폴더 (`java.io.tmpdir` 아래 `backup`) 로 체크아웃한 뒤 `target` 에 체크인하고 임시 파일을 지웁니다. 파일이 없으면 예외가 납니다.
- R2025x 에서는 동작하지 않습니다. 목록으로 오는 `format.file.format` 값을 `String` 으로 꺼내다 `ClassCastException` 이 납니다.

## 소유권, 접근 권한

객체의 협업 공간 (project), 조직 (organization), 소유자를 바꾸거나 부여된 접근 권한을 회수하는 메서드입니다. 모두 MQL `mod bus` 를 호출합니다.

### setPrimaryOwnership

객체의 협업 공간과 조직을 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setPrimaryOwnership(context, project, organization)` | `project`: 협업 공간 이름 (project 인 role). `organization`: 조직 이름 (organization 인 role) | `void` |
| `obj.setPrimaryOwnership(context, project, organization, asSuperUser)` | `asSuperUser`: `true` 면 `mod bus` 를 [pushContext](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) 로 실행. `false` 면 로그인 사용자로. 3 개 인자 형태는 `true` | `void` |

- 인자 순서는 `project` 가 먼저입니다. OOTB 도 `setPrimaryOwnership(context, 협업 공간, 조직)` 순으로 전달합니다 (emxECPartBase_mxJPO.java, emxCommonTaskBase_mxJPO.java).
- 먼저 `print role $1 select $2 dump;` 로 `organization` 의 `isanorg`, `project` 의 `isaproject` 가 `TRUE` 인지 확인합니다. 아니면 `"Invalid ORGANIZATION"`, `"Invalid PROJECT"` 로 실패합니다. 이 확인은 늘 pushContext 로 실행합니다.
- 그다음 `mod bus $1 project $2 organization $3` 을 실행합니다.
- 트랜잭션을 열고 닫습니다. 실패하면 abort 하고 `FrameworkException` 을 던집니다.
- 지금 값은 select `project`, `organization` (`SELECT_PROJECT`, `SELECT_ORGANIZATION`) 으로 읽습니다.

```java
String user = context.getUser();
String project = PersonUtil.getDefaultProject(context, user);
String organization = PersonUtil.getDefaultOrganization(context, user);
part.setPrimaryOwnership(context, project, organization);
doc.removePrimaryOwnership(context);
```

### removePrimaryOwnership

객체의 협업 공간과 조직을 비웁니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.removePrimaryOwnership(context)` | 없음 | `void` |

- `mod bus $1 project $2 organization $3;` 에 `""`, `""` 를 전달해 로그인 사용자로 실행합니다. 트랜잭션과 예외는 [setPrimaryOwnership](#setprimaryownership) 과 같습니다.

### TransferOwnership

소유자, 협업 공간, 조직을 한 번에 바꿉니다. 이름이 대문자 `T` 로 시작합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.TransferOwnership(context, owner, project, organization)` | `owner`: 새 소유자 (로그인 아이디). `project`, `organization`: 새 협업 공간, 조직 | `void` |

- `owner` 의 보안 컨텍스트 중 `organization` 에 속한 협업 공간 (`PersonUtil.getProjects(context, owner, organization)`) 에 `project` 가 없으면 `emxFramework.Invalid.Ownership` 메시지로 실패합니다.
- 그다음 [setPrimaryOwnership](#setprimaryownership) 과 같이 조직과 협업 공간을 확인하고, `mod bus $1 project $2 organization $3 owner $4` 를 로그인 사용자로 실행합니다.
- 트랜잭션을 열고 닫습니다. 실패하면 abort 하고 원래 예외의 메시지로 `FrameworkException` 을 던집니다.

### revokeAccess

`grant` 로 부여된 접근 권한을 회수합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.revokeAccess(context, grantor, grantee)` | `grantor`: 권한을 준 사람. `grantee`: 권한을 받은 사람. 하나만 전달하거나 둘 다 `null` 도 됨 | `void` |

전달한 값에 따라 먼저 select 하나를 읽고, 그 값이 `true` 일 때만 MQL 을 실행합니다.

| 전달한 값 | 먼저 읽는 select | 실행하는 MQL |
| --- | --- | --- |
| `grantor`, `grantee` 둘 다 | `grant[grantor,grantee]` | `mod bus $1 revoke grantor $2 grantee $3` |
| `grantor` 만 | `grantor[grantor]` | `mod bus $1 revoke grantor $2` |
| `grantee` 만 | `grantee[grantee]` | `mod bus $1 revoke grantee $2` |
| 둘 다 `null` | `grant` | `mod bus $1 revoke all` |

- 회수할 권한이 없으면 아무것도 하지 않고 끝납니다 (예외 없음).
- select 는 로그인 사용자로 읽고, MQL 은 [pushContext](/jpo/transaction-context#슈퍼유저로-바꾸기-pushcontext) 로 실행합니다.
- `null` 만 "전달하지 않음" 으로 봅니다. `""` 는 그대로 select 와 MQL 에 들어갑니다.
- 객체를 열고 닫습니다. 트랜잭션은 열지 않습니다.

## 그 밖에

라이선스 확인용 목록, 디버그 출력, 객체별 캐시입니다. OOTB JPO 에서는 쓰지 않습니다.

### getLicenseReservedAPPS

객체 변수에 저장된 라이선스 확인용 애플리케이션 목록을 읽습니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.getLicenseReservedAPPS()` | 없음 | `String[]`. public 필드 `LICENSE_RESERVED_APPS` 의 값. 생성자가 빈 배열을 넣어 둠 |

- `DomainObject` 자신은 이 값을 읽지 않습니다. 생성 폼 (framework.jar `UIFormCommon.createObject`) 이 `newInstance(context, type, app)` 로 만든 객체에서 읽어, 비어 있지 않으면 `FrameworkLicenseUtil.checkLicenseReserved(context, apps)` 로 라이선스를 확인합니다.

### setLicenseReservedAPPS

라이선스 확인용 애플리케이션 목록을 바꿉니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `obj.setLicenseReservedAPPS(apps)` | `apps`: 애플리케이션 이름 배열 | 없음 |

### debug

<Badge type="warning" text="폐기" /> 대신 `DebugUtil.debug(...)` 를 씁니다. (인자 1 ~ 3 개 형태와 출력 방식이 같고, 켜는 값만 `DebugUtil.setDebug` 로 다름)
<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

디버그가 켜져 있으면 `System.out` 에 한 줄 출력합니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `debug(msg)` | `msg`: 출력할 문자열 | 없음 |
| `debug(msg1, msg2)` | 이어 붙여 한 줄로 출력할 문자열 | 없음 |
| `debug(msg1, msg2, msg3)` | 이어 붙여 한 줄로 출력할 문자열 | 없음 |

- [setDebug](#setdebug) 로 켠 때만 출력합니다. `setId` 의 `null` / `""` 경고가 이것으로 나갑니다.

### setDebug

<Badge type="warning" text="폐기" /> 대신 `DebugUtil.setDebug(on)` 을 씁니다. (같은 방식으로 `DebugUtil` 쪽 출력을 켬)

`DomainObject` 의 [debug](#debug) 출력을 켜거나 끕니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `DomainObject.setDebug(on)` | `on`: `true` 면 켬 | 없음 |

- static 값이라 그 서버의 모든 `DomainObject` 에 적용됩니다. OOTB 의 `.setDebug(` 는 `DebugUtil` 이나 다른 클래스의 것입니다.

### getCachedData

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다.
<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

객체 변수에 저장해 둔 값을 꺼냅니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `getCachedData(key)` | `key`: 넣을 때 쓴 키 | `Object`. 없으면 `null` |

### setCachedData

<Badge type="warning" text="폐기" /> 대신 쓸 메서드가 따로 없습니다.
<Badge type="tip" text="protected" /> 하위 클래스에서만 호출할 수 있습니다.

객체 변수에 값을 저장해 둡니다.

| 형태 | 파라미터 | 반환값 |
| --- | --- | --- |
| `setCachedData(key, value)` | `key`, `value`: 저장할 키와 값 | 없음 |

- 객체 변수마다 따로 있는 `HashMap` 입니다. 서버에 저장되지 않고, [clear](#clear) 와 id 가 바뀌는 [setId](#setid) 가 비웁니다.

## 샘플 JPO

[XX_DomainObjectApi_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_DomainObjectApi_mxJPO.java) 에 이 페이지의 메서드 가운데 [XX_ObjectApi_mxJPO.java](/jpo/api/#샘플-jpo) 에 없는 것을 메서드별로 담았습니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getPartSummary` | `objectId` | `Map` (`isPart`, `isLastRevision`, `hasDocument`, `isUsed`, `attributes`) | [isKindOf](#iskindof), [isLastRevision](#islastrevision), [hasRelatedObjects](#hasrelatedobjects), [getAttributeMap](#getattributemap) |
| `getNames` | `objectIds` (쉼표로 이은 id) | `MapList` (id 마다 `name`, `current`, `id`, `type`) | 객체 변수 하나를 [setId](#setid) 로 다시 쓰기. 빈 id 는 거름 |
| `getIdByName` | `name`, `revision` | `String` (객체 id) | 타입, 이름, 리비전으로 만든 객체에서 [getId](#getid) |
| `getLatestRevisionId` | `objectId` | `String` (마지막 리비전의 id) | [isLastRevision](#islastrevision), [getLastRevision](#getlastrevision) |
| `getRevisionHistory` | `objectId` | `MapList` (리비전마다 Map 하나) | [getRevisionsInfo](#getrevisionsinfo). 문서 id 는 `StringList` 로 받음 |
| `getFirstDocument` | `objectId` | `Map`. 문서가 없으면 `null` | [getRelatedObject](#getrelatedobject) |
| `connectDocuments` | `objectId`, `documentIds` (쉼표로 이은 id) | `Map` (문서 id → 연결 id) | [addRelatedObjects](#addrelatedobjects). `true` 라서 `부품 → 각 문서` |
| `replaceDocument` | `objectId`, `documentId` (비우면 연결 해제) | `String` (남은 연결 id. 해제했으면 `""`) | [setRelatedObject](#setrelatedobject) |
| `createNumberedDocument` | 없음 | `String` (새 문서 id) | [getAutoGeneratedName](#getautogeneratedname) 으로 받은 이름으로 [createObject](#createobject) |
| `copyPart` | `objectId`, `name` | `String` (복사본 id) | [cloneObject](#cloneobject) 6 개 인자. 이름을 지키고 파일은 복사하지 않음 |
| `renamePart` | `objectId`, `name` | 없음 | [setName](#setname). 빈 이름은 미리 막음 |
| `getUnsignedSignatures` | `objectId` | `StringList` (아직 승인되지 않은 서명 이름) | 현재 상태에서 Release 상태로 바로 가는 분기의 [getSignaturesDetails](#getsignaturesdetails) |

- 호출하는 법은 [호출해 보기](/jpo/api/#호출해-보기) 와 같습니다. 프로그램 이름은 `XX_DomainObjectApi` 입니다.
- `connectDocuments` 의 `addRelatedObjects(..., true, ids)` 는 id 하나를 받는 `addRelatedObject(..., true, id)` 와 방향이 반대입니다 ([연결](#연결)).
- `createNumberedDocument` 는 `type_MyDocument` 이름의 채번기가 있어야 합니다. 없으면 예외가 납니다.

::: details XX_DomainObjectApi_mxJPO.java

<<< @/../JPOSample/XX_DomainObjectApi_mxJPO.java

:::

::: warning
샘플의 타입, 관계 (`type_MyPart`, `relationship_MyPartDocument` ...) 는 예시 이름입니다. 실제 스키마의 심볼릭 이름으로 바꿔야 합니다. `connectDocuments`, `replaceDocument`, `createNumberedDocument`, `copyPart`, `renamePart` 는 데이터를 바꿉니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::
