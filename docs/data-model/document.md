# 문서 <Badge type="info" text="원본 분석" />

화면에는 문서가 하나로 보이지만 데이터는 두 겹입니다. 제목과 상태를 가진 **문서 객체** 가 하나 있고, 그 아래에 파일마다 **버전 객체** 가 하나씩 딸려 있습니다. 파일 이름, 버전 번호, 올린 사람은 문서가 아니라 버전 객체에 있습니다.

단추를 누를 때 바뀌는 것은 [문서: 단추를 누르면](/data-model/document-actions), 찾고 뽑는 문장은 [문서: 쿼리와 JPO](/data-model/document-queries), 코드로 파일을 올리고 내리는 방법은 [파일 다루기](/jpo/files) 에 있습니다.

## 한눈에

```model
부품 등 @ 1,1 부품, 이슈
Workspace Vault @ 1,2 북마크, 폴더
Task @ 1,3 프로젝트 작업
Document @ 2,2 문서 객체
버전 객체 @ 3,1 파일 a.pdf
버전 객체 2 @ 3,2 파일 b.pdf
Route @ 3,3 결재
부품 등 -> Document : Reference Document
Workspace Vault -> Document : Vaulted Objects
Task -> Document : Task Deliverable
Document -> 버전 객체 : Active Version, Latest Version
Document -> 버전 객체 2 : Active Version, Latest Version
Document -> Route : Object Route
```

- **버전 객체도 타입이 문서와 같습니다.** `MyDoc` 문서의 버전 객체는 타입이 `MyDoc` 이고 정책만 `Version` 입니다. 그래서 `MyDoc` 을 찾으면 둘이 섞여 나옵니다. [문서만 찾기](/data-model/document-queries#문서만-찾기)
- **문서의 리비전과 파일의 버전은 다른 번호입니다.** 파일을 교체하면 버전 객체의 `revision` 만 올라가고 문서의 `revision` 은 그대로입니다.
- **지금 파일은 문서 객체에, 예전 파일은 버전 객체의 앞 리비전에 있습니다.**
- `Active Version` 은 지금 쓰는 버전, `Latest Version` 은 마지막 버전입니다. 보통 같은 객체를 가리킵니다. 화면은 `Active Version` 을 따라가 파일 목록을 그립니다.
- **문서를 가리키는 관계는 여러 가지입니다.** `Reference Document` 하나만 보면 빠지는 것이 있습니다. CAD 쪽의 `VPMReference`(실제 제품)에는 관계가 아니라 경로로 붙기도 합니다. [관계](#관계)

**화면의 값이 있는 곳**

| 화면의 값 | 있는 곳 | 문서 객체에서 읽기 |
| --- | --- | --- |
| 제목 | 문서 | `attribute[Title]` |
| 리비전, 상태 | 문서 | `revision`, `current` |
| 파일 이름 | 버전 객체 | `from[Active Version].to.attribute[Title]` |
| 파일 버전 | 버전 객체 | `from[Active Version].to.revision` |
| 올린 사람 | 버전 객체 | `from[Active Version].to.owner` |
| 올린 때 | 버전 객체 | `from[Active Version].to.originated` |
| 올린 이유 | 버전 객체 | `from[Active Version].to.attribute[Checkin Reason]` |
| 잠근 사람 | 버전 객체 | `from[Active Version].to.locker` |
| 파일 크기 | 문서 | `format[generic].file.size` |
| 예전 버전 | 버전 객체의 앞 리비전 | `from[Active Version].to.revisions.id` |

파일이 여럿이면 값도 여럿입니다. 파일마다 한 줄로 받는 방법은 [파일 이름, 버전, 올린 사람](/data-model/document-queries#파일-이름-버전-올린-사람) 에 있습니다.

## 타입

| 타입 | 화면 이름 | 무엇인가 | 정책 |
| --- | --- | --- | --- |
| `DOCUMENTS` | 문서 | 문서 타입들의 맨 위. 파일 버전은 이 아래 타입만 관리함 | |
| `Document` | 문서 | 기본 문서. 타입을 고르지 않으면 이것으로 만듦 | `Document Release` |
| `MyDoc` 같은 우리 타입 | | 문서 아래에 만든 타입 | 만들 때 정한 것 |
| (문서와 같은 타입) | | **버전 객체.** 파일 하나의 버전 하나 | `Version` |
| `Part Specification`, `CAD Drawing`, `CAD Model`, `Drawing Print` | 부품 스펙, CAD 도면, CAD 모델, 인쇄 도면 | 설계 쪽 문서. [상태](#상태) 이름이 다름 | 타입과 이름이 같은 정책 |
| `Generic Document` | 일반 문서 | 문서 라이브러리의 문서 | `Controlled Design Release Rev2` |

**심볼릭 이름 `policy_Document` 의 실제 이름은 `Document Release` 입니다.** 이름이 그냥 `Document` 인 정책이 서버에 남아 있을 수 있는데, 상태가 `Exists` 하나뿐인 옛 정책입니다. 쿼리에 정책 이름을 적기 전에 확인합니다.

```text
print program eServiceSchemaVariableMapping.tcl select property[policy_Document].to dump;
```

**파일 버전을 관리하는 타입인지** 는 두 가지로 정해집니다. 맨 위 타입이 `DOCUMENTS` 이고, 타입에 값이 `true` 인 `DISALLOW_VERSIONING` property 가 없어야 합니다. 아니면 버전 객체 없이 파일이 객체에 바로 들어갑니다.

```text
print type 'MyDoc' select kindof property[DISALLOW_VERSIONING].value dump |;
```

## 관계

**문서에서 나가는 것**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Active Version` | 문서 | 버전 객체 | 지금 쓰는 버전. 파일마다 하나 |
| `Latest Version` | 문서 | 버전 객체 | 마지막 버전. 파일마다 하나 |
| `Object Route` | 문서 | `Route` | 결재 ([결재](/data-model/route)) |

**문서를 가리키는 것**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Reference Document` | 부품, 이슈 등 | 문서 | 참조 문서. 관계를 따로 정하지 않으면 이것으로 붙음 |
| `Part Specification` | `Part` | 사양 문서 | 부품의 사양. 같은 관계가 [`VPMReference`](/data-model/ebom#관계) 도 가리킴 |
| `Task Deliverable` | 프로젝트 작업 | 문서 | 작업 산출물 |
| `Vaulted Objects` | 북마크(`Workspace Vault`) | 문서 등 | 북마크에 담은 것 |
| `Vaulted Documents Rev2` | 프로젝트 폴더(`Workspace Vault`, `Controlled Folder`) | 문서 등 | 프로젝트 폴더에 담은 것 |
| `Classified Item` | 분류 | 문서 등 | 라이브러리의 분류 |
| `SpecificationDocument` | `VPMReference` | 문서 | 제품의 사양 문서 |

심볼릭 이름은 `relationship_ActiveVersion` 처럼 공백을 뺀 것입니다. 이슈와 변경이 문서를 **대상으로 삼은 것** 은 관계가 아니라 [경로](/data-model/path) 입니다.

**실제 제품에 붙은 문서.** `VPMReference`(화면 이름 실제 제품, Physical Product)에 붙은 문서는 `Reference Document` 가 아니라 가운데 객체를 하나 거쳐 붙어 있을 수 있습니다. 화면은 두 방식을 모두 읽어 한 목록으로 보여 줍니다.

```model
VPMReference @ 1,1 실제 제품
PLMDocConnection @ 2,1 이어 주는 객체
Document @ 3,1 문서 객체
VPMReference -> PLMDocConnection : V_Owner
PLMDocConnection ~> Document : SemanticRelation
```

제품에서 가운데 객체로 가는 관계의 실제 이름은 `VPLMrel/PLMConnection/V_Owner` 이고, 가운데 객체에서 문서로는 `SemanticRelation` 경로입니다. 찾는 문장은 [문서가 붙어 있는 곳](/data-model/document-queries#문서가-붙어-있는-곳) 에 있습니다.

::: details 예전 구조 (옮기지 않은 옛 데이터에서 볼 수 있음)
| 예전 | 지금 |
| --- | --- |
| 타입 `Version Document` 객체에 버전을 담음 | 문서와 같은 타입의 버전 객체 |
| 관계 `Version` (문서 → 버전) | `Active Version`, `Latest Version` |
| 버전 번호는 속성 `File Version` | 버전 객체의 `revision` |
:::

## 속성

| 속성 | 있는 곳 | 뜻 | 값 |
| --- | --- | --- | --- |
| `Title` | 문서 | 화면의 제목. 이름(`name`)은 보통 자동 번호 | 글자 |
| `Title` | 버전 객체 | **파일 이름** | `a.pdf` |
| `Is Version Object` | 둘 다 | 버전 객체인지 | `True` 면 버전 객체, `False` |
| `Checkin Reason` | 버전 객체 | 올린 이유 | 글자 |
| `Move Files To Version` | 문서 | 지금 파일을 문서 대신 버전 객체에 둘지 | `True`, `False`. 새 화면은 이 값을 보지 않음 |
| `Suspend Versioning` | 문서 | `True` 면 옛 화면의 올리기, 체크아웃 단추를 숨김 | `True`, `False` |

- **`Title` 의 뜻이 둘입니다.** 문서에서는 제목, 버전 객체에서는 파일 이름입니다. `Title` 로 찾을 때 정책을 함께 적지 않으면 둘이 섞입니다.
- 파일 이름은 `Title` 과 파일 자체(`format.file.name`) 두 곳에 있습니다. OOTB 는 이 둘을 **이름으로 짝지어** 크기를 보여 주므로, 이름을 바꿀 때는 둘을 함께 바꿉니다 ([파일 이름 바꾸기](/schema/api/file#파일-이름-바꾸기)).
- `format.file.name` 에는 미리 보기 그림이 섞일 수 있습니다. 포맷 `mxMedium Image` 로 문서에 함께 들어 있습니다. OOTB 도 이 포맷은 빼고 셉니다. `format[generic].file.name` 처럼 포맷을 적어 읽습니다.

## 상태

**`Document Release` 정책** (기본 문서)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 갈 때 도는 것 |
| --- | --- | --- | --- |
| `PRIVATE` | Draft / 초안 | 아직 내놓지 않은 초안 | |
| `IN_WORK` | In Work / 작업 중 | 고치는 중. 새 문서는 보통 여기서 시작 | |
| `FROZEN` | Frozen / 동결 | 내용을 굳히고 확정을 기다림 | 잠긴 파일이 있는지 검사 |
| `RELEASED` | Released / 릴리스됨 | 확정 | |
| `OBSOLETE` | Obsolete / 폐기 | 더 쓰지 않음 | |

- 기본으로는 위에서 아래로 한 칸씩 올라갑니다. 배포 설정 화면에서는 이 정책의 화면 이름만 바꿀 수 있고 길은 바꾸지 못합니다. MQL 로 고쳤을 수는 있으므로 우리 서버의 길은 [내 서버에서 확인하기](#내-서버에서-확인하기) 로 봅니다.
- **만들자마자 `IN_WORK` 인 까닭.** 문서는 첫 상태인 `PRIVATE` 로 만들어진 뒤 [설정](#설정) `VPLMAutoPromoteFirstMinorRev` 가 켜져 있으면 트리거가 바로 한 칸 올립니다. 설정을 끄거나 트리거를 끈 채 만들면 `PRIVATE` 에 남습니다.
- `PRIVATE` 문서는 소유자 말고는 못 보게 되어 있을 수 있습니다. <Badge type="danger" text="검증 필요" /> 남의 문서가 목록에서 안 보이면 상태부터 보고, 아래 문장으로 정책의 권한을 확인합니다.
- 검사는 OOTB 트리거 메서드가 합니다. 끝나지 않은 결재가 있으면 막는 것도 있습니다. 어느 상태에 걸려 있는지는 서버에서 확인합니다. 우리가 만든 정책에는 저절로 걸리지 않습니다 ([승급](/data-model/document-actions#승급)).

**정책마다 다른 이름.** 화면에는 같은 말로 보여도 실제 상태 이름이 다릅니다. 설계 문서는 `Part Specification`, `CAD Drawing`, `CAD Model`, `Drawing Print` 정책입니다.

| 화면 이름 | `Document Release` | 설계 문서 정책 |
| --- | --- | --- |
| 작업 중 | `IN_WORK` | `Preliminary` |
| 동결 | `FROZEN` | `Review` |
| 승인됨 | | `Approved` |
| 릴리스됨 | `RELEASED` | `Release` |

**`Version` 정책** (버전 객체)에는 상태가 `Exists`(있음) 하나뿐입니다. 문서를 릴리스해도 버전 객체의 상태는 바뀌지 않습니다. 거꾸로 `current == 'RELEASED'` 처럼 상태로 찾으면 버전 객체는 저절로 빠집니다.

## 설정

**properties**

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `emxComponents.CommonDocument.NameWithAutonumberSuffix` | `Yes` | 이름을 적어도 뒤에 숫자를 붙임. `Yes` 가 아니면 적은 그대로 |
| `emxComponents.DocumentNameDelimiter` | `-` | 이름과 그 숫자 사이의 글자 |
| `CommonDocument.CreateDocument.PrimaryOwnershipRule` | `Context` | 부모 객체에 붙여 만들 때 `Context` 는 만든 사람의 조직과 협업공간, 다른 값이면 부모의 것 |
| `emxComponents.Commondocument.RestrictedFormats` | `htm,html` | 옛 올리기 창에서 막는 확장자 |
| `emxComponents.Commondocument.SupportedFormats` | (빈 값) | 적으면 옛 올리기 창에서 이 확장자만 받음 |
| `emxComponents.Routes.FloatOnDocumentRevision` | `false` | `true` 면 개정할 때 끝나지 않은 결재를 새 리비전으로 옮김 |
| `emxFramework.Document.BlockPromotionWithoutFiles` | `false` | `true` 면 파일이 없는 문서의 승급을 막음 |

마지막 줄은 `emxSystem.properties`, 나머지는 `emxComponents.properties` 에 있습니다.

정책을 정하지 않고 문서를 만들 때 쓸 정책도 같은 파일에 타입마다 한 줄씩 적습니다. 우리 타입의 줄이 없으면 타입의 기본 정책을 씁니다. **문서 REST 는 이 설정을 보지 않습니다.** 요청에 `policy` 가 없으면 `Document Release` 로 만들므로, 우리 타입이면 `policy` 를 꼭 보냅니다.

```text
emxComponents.DefaultPolicy.type_Document=policy_Document
emxComponents.DefaultPolicy.type_MyDoc=policy_MyDocPolicy
```

**expression 으로 정하는 것.** 배포 설정 화면(Data Setup)에서 고르면 서버의 expression 에 들어갑니다.

| expression | 기본값 | 뜻 |
| --- | --- | --- |
| `VPLMAutoPromoteFirstMinorRev` | 켬 | 새 문서를 바로 `IN_WORK` 로 올림 |
| `DoNotAutoPromotePrivateRevision` | 끔 | 켜면 `PRIVATE` 문서를 개정한 새 리비전은 `PRIVATE` 에 둠 |
| `AllowReviseOfReservedContent` | 끔 | 끄면 남이 잠근 파일이 있는 문서의 개정을 막음 |
| `EnableReviseChangeControlCheck` | 켬 | 변경 제어가 걸린 객체의 개정을 검사 ([변경](/data-model/change)) |

**문서 리비전의 첫 이름.** `Document Release` 의 리비전 이름은 `0, 1, 2 …` 가 기본이고, 배포 설정에서 `1, 2, 3 …`, `A, B, C …`, `-, A, B …` 로 바꿀 수 있습니다. 문서의 첫 리비전이 `0` 인 것은 잘못된 데이터가 아닙니다.

## 내 서버에서 확인하기

**문서 타입과 정책**

```text
print type 'DOCUMENTS' select derivative dump |;
print type 'MyDoc' select policy dump |;
```

첫째가 문서로 취급되는 타입 전부입니다. 둘째는 내 타입이 쓸 수 있는 정책입니다. 버전 객체를 만들어야 하므로 문서의 정책과 `Version` 이 함께 있어야 합니다.

**상태와 권한**

```text
print policy 'Document Release' select state dump |;
print policy 'Document Release';
```

둘째 결과에서 `state PRIVATE` 아래의 권한 줄을 보면 초안을 누가 볼 수 있는지 알 수 있습니다.

**상태를 올릴 때 도는 트리거**

```text
print policy 'Document Release' select state[IN_WORK].trigger state[FROZEN].trigger dump |;
temp query bus 'eService Trigger Program Parameters' * *
    where "attribute[eService Program Name] == 'emxCommonDocument'"
    select current attribute[eService Method Name] dump |;
```

이 묶음에서 "트리거가 한다" 고 적은 일은 여기에 나와야 실제로 일어납니다. `current` 가 `Active` 가 아니면 꺼진 것입니다 ([트리거 확인하기](/trigger/register#_5-확인하기)).

| 메서드 | 하는 일 |
| --- | --- |
| `autoPromoteCollaborativeMode`, `autoPromoteDocumentOnRevise` | 만들기, 개정한 뒤 한 칸 올림 |
| `blockPromotionForLockedDocuments`, `checksToPromoteObject` | 잠긴 파일, 끝나지 않은 결재가 있으면 승급을 막음 |
| `createVersionAccessInheritance` | 버전 객체가 문서의 읽기 권한을 물려받게 함 |
| `actionChangePOV` | 문서의 소유자, 조직, 협업공간을 버전 객체에도 적용 |
| `checkIfFileIsLockedForRevise`, `floatRouteDocument` | 개정할 때 잠긴 파일 검사, 결재 옮기기 |
| `deleteFileVersions` | 문서를 지울 때 버전 객체도 지움 |

**관계의 양쪽 타입과 개정 규칙**

```text
print relationship 'Reference Document' select fromtype totype dump |;
print relationship 'Reference Document';
```

첫째로 내 타입을 붙일 수 있는지 봅니다. 없으면 [관계에 타입을 더합니다](/schema/admin#ootb-relationship-에-type-추가). 둘째의 `revision` 줄은 문서나 부품을 개정할 때 연결이 어떻게 되는지입니다 ([relationship](/schema/api/admin-schema#relationship)).

**설정 값**

```text
list expression 'VPLMAutoPromote*' select name value dump |;
list expression 'DoNotAutoPromotePrivateRevision,AllowReviseOfReservedContent' select name value dump |;
```
