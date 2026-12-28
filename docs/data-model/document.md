# 문서 <Badge type="info" text="원본 분석" />

문서는 도면, 사양서, 보고서 같은 파일을 첨부해 관리하는 객체입니다. 화면에는 문서가 하나로 보이지만 실제로는 두 종류의 객체로 저장됩니다. 제목과 상태를 가진 **문서 객체** 가 하나 있고, 그 아래에 파일을 교체할 때마다 새 리비전이 생기는 **버전 객체** 가 딸려 있습니다. 파일마다 최신 버전 객체가 문서에 연결되며, 파일 이름, 버전 번호, 체크인한 사람은 문서가 아니라 버전 객체에 있습니다.

버튼을 누를 때 바뀌는 데이터는 [문서: 동작별 데이터 변화](/data-model/document-actions), 조회하고 점검하는 문장은 [문서: 쿼리와 JPO](/data-model/document-queries), 코드로 파일을 체크인하고 체크아웃하는 방법은 [파일 다루기](/jpo/files) 에 있습니다.

## 한눈에 보기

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
- **문서의 리비전과 파일의 버전은 다른 번호입니다.** 파일을 교체하면 버전 객체의 `revision` 만 증가하고 문서의 `revision` 은 그대로입니다.
- **현재 파일은 문서 객체에, 예전 파일은 버전 객체의 이전 리비전에 있습니다.**
- `Active Version` 은 지금 쓰는 버전, `Latest Version` 은 마지막 버전입니다. 보통 같은 객체를 가리킵니다. 화면은 `Active Version` 을 따라가 파일 목록을 그립니다.
- **문서를 가리키는 관계는 여러 가지입니다.** `Reference Document` 하나만 보면 빠지는 것이 있습니다. 제품 구조의 `VPMReference`(실제 제품)에는 관계가 아니라 경로로 연결되기도 합니다. [관계](#관계)

**화면에 보이는 값의 저장 위치**

| 화면의 값 | 있는 곳 | 문서 객체에서 읽기 |
| --- | --- | --- |
| 제목 | 문서 | `attribute[Title]` |
| 리비전, 상태 | 문서 | `revision`, `current` |
| 파일 이름 | 버전 객체 | `from[Active Version].to.attribute[Title]` |
| 파일 버전 | 버전 객체 | `from[Active Version].to.revision` |
| 체크인한 사람 | 버전 객체 | `from[Active Version].to.owner` |
| 체크인 일시 | 버전 객체 | `from[Active Version].to.originated` |
| 체크인 사유 | 버전 객체 | `from[Active Version].to.attribute[Checkin Reason]` |
| 잠근 사람 | 버전 객체 | `from[Active Version].to.locker` |
| 파일 크기 | 문서 | `format[generic].file.size` |
| 예전 버전 | 버전 객체의 이전 리비전 | `from[Active Version].to.revisions.id` |

파일이 여럿이면 값도 여럿입니다. 파일마다 한 행으로 조회하는 방법은 [파일 이름, 버전, 체크인한 사람 보기](/data-model/document-queries#파일-이름-버전-체크인한-사람-보기) 에 있습니다.

## 타입

| 타입 | 화면 이름 | 설명 | 정책 |
| --- | --- | --- | --- |
| `DOCUMENTS` | 문서 | 문서 타입들의 최상위 타입. 파일 버전은 이 타입의 하위 타입에서만 관리함 | |
| `Document` | 문서 | 기본 문서. 타입을 고르지 않으면 이것으로 만듦 | `Document Release` |
| `MyDoc` 같은 커스텀 타입 | | 문서 타입 아래에 추가한 타입 | 만들 때 정한 정책 |
| (문서와 같은 타입) | | **버전 객체.** 파일을 교체할 때마다 새 리비전이 생기는 객체(파일 하나의 버전 하나) | `Version` |
| `Part Specification`, `CAD Drawing`, `CAD Model`, `Drawing Print` | 부품 스펙, CAD 도면, CAD 모델, 인쇄 도면 | 부품의 사양을 정하는 설계 문서. [상태](#상태) 이름이 다름 | 타입과 이름이 같은 정책 |
| `Generic Document` | 일반 문서 | 문서 라이브러리의 문서 | `Controlled Design Release Rev2` |

**심볼릭 이름 `policy_Document` 의 실제 이름은 `Document Release` 입니다.** 이름이 `Document` 인 정책이 서버에 남아 있을 수 있는데, 상태가 `Exists` 하나뿐인 옛 정책입니다. 쿼리에 정책 이름을 적기 전에 확인합니다.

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
| `Active Version` | 문서 | 버전 객체 | 지금 쓰는 버전 객체. 파일마다 하나 |
| `Latest Version` | 문서 | 버전 객체 | 마지막 버전 객체. 파일마다 하나 |
| `Object Route` | 문서 | `Route` | 결재선 ([결재](/data-model/route)) |

**문서를 가리키는 것**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Reference Document` | 부품, 이슈 등 | 문서 | 참조 문서. 관계를 따로 정하지 않으면 이것으로 연결됨 |
| `Part Specification` | `Part` | 사양 문서 | 부품의 사양. 같은 관계가 [`VPMReference`](/data-model/ebom#관계) 도 가리킴 |
| `Task Deliverable` | 프로젝트 작업 | 문서 | 작업 산출물 |
| `Vaulted Objects` | 북마크(`Workspace Vault`) | 문서 등 | 북마크에 담은 것 |
| `Vaulted Documents Rev2` | 프로젝트 폴더(`Workspace Vault`, `Controlled Folder`) | 문서 등 | 프로젝트 폴더에 담은 것. 데이터를 이관한 서버에서는 이 연결도 `Vaulted Objects` 로 바뀌어 있으므로 둘 다 찾음 |
| `Classified Item` | 분류 | 문서 등 | 라이브러리의 분류에 담은 것 |
| `SpecificationDocument` | `VPMReference` | 문서 | 제품의 사양 문서 |

사양 문서는 `Part Specification` 관계로 부품에 연결된 문서를 말하며, 보통 위의 설계 문서 네 타입이 연결됩니다. `Part Specification` 은 타입 이름과 관계 이름이 같습니다.

위 관계들의 [심볼릭 이름](/schema/#심볼릭-이름)(실제 이름 대신 코드에서 쓰는 고정된 이름)은 `relationship_ActiveVersion` 처럼 `relationship_` 뒤에 공백을 뺀 관계 이름을 붙인 것입니다. `Vaulted Objects` 만 예외로 `relationship_VaultedDocuments` 입니다.

이슈와 변경이 문서를 **대상으로 삼은 것** 은 관계가 아니라 [경로](/data-model/path) 입니다.

**실제 제품에 연결된 문서.** `VPMReference`(화면 이름 실제 제품, Physical Product)에 연결된 문서는 `Reference Document` 가 아니라 가운데 객체를 하나 거쳐 연결되어 있을 수 있습니다. 화면은 두 방식을 모두 읽어 한 목록으로 보여 줍니다.

```model
VPMReference @ 1,1 실제 제품
PLMDocConnection @ 2,1 이어 주는 객체
Document @ 3,1 문서 객체
VPMReference -> PLMDocConnection : V_Owner
PLMDocConnection ~> Document : SemanticRelation
```

제품에서 가운데 객체로 가는 관계의 실제 이름은 `VPLMrel/PLMConnection/V_Owner` 이고, 가운데 객체에서 문서로는 `SemanticRelation` 경로입니다. 찾는 문장은 [문서가 연결된 곳 보기](/data-model/document-queries#문서가-연결된-곳-보기) 에 있습니다.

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
| `Title` | 문서 | 화면의 제목. 이름(`name`)은 보통 자동 번호 | 문자열 |
| `Title` | 버전 객체 | **파일 이름** | `a.pdf` |
| `Is Version Object` | 둘 다 | 버전 객체인지 | `True`(버전 객체), `False`(문서) |
| `Checkin Reason` | 버전 객체 | 체크인 사유 | 문자열 |
| `Move Files To Version` | 문서 | 현재 파일을 문서 객체 대신 버전 객체에 저장할지 | `True`, `False`. 새 화면(위젯)은 이 값을 보지 않음 |
| `Suspend Versioning` | 문서 | 파일 버전 관리(체크인·체크아웃)를 일시 중지할지(화면 이름 '버전 지정 일시중단'). `True` 면 기존 화면(JSP)에서 체크인·체크아웃 버튼이 숨겨지고 체크아웃도 막힘 | `True`, `False` |

- **`Title` 의 뜻이 둘입니다.** 문서에서는 제목, 버전 객체에서는 파일 이름입니다. `Title` 로 찾을 때 정책을 함께 적지 않으면 둘이 섞입니다.
- 파일 이름은 `Title` 과 파일 자체(`format.file.name`) 두 곳에 있습니다. OOTB 는 이 둘을 **이름으로 짝지어** 크기를 보여 주므로, 이름을 바꿀 때는 둘을 함께 바꿉니다 ([파일 이름 바꾸기](/schema/api/file#파일-이름-바꾸기)).
- `format.file.name` 에는 미리 보기 그림이 섞일 수 있습니다. 포맷 `mxMedium Image` 로 문서에 함께 들어 있습니다. OOTB 도 이 포맷은 빼고 셉니다. `format[generic].file.name` 처럼 포맷을 적어 읽습니다.

## 상태

**`Document Release` 정책** (기본 문서)

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 승급할 때의 조건과 처리 |
| --- | --- | --- | --- |
| `PRIVATE` | Draft / 초안 | 작성 중이며 다른 사람과 공유하기 전 | |
| `IN_WORK` | In Work / 작업 중 | 문서나 파일을 작성·수정하는 중. 새 문서는 보통 여기서 시작 | |
| `FROZEN` | Frozen / 동결 | 수정을 멈추고 검토나 승인을 기다림 | 잠긴 파일이 있는지 검사 |
| `RELEASED` | Released / 릴리스됨 | 검토와 승인이 끝나 업무에 쓰도록 확정됨. 고치려면 보통 개정함 | |
| `OBSOLETE` | Obsolete / 폐기 | 더 쓰지 않음 | |

- 기본 설정에서는 위에서 아래로 한 단계씩 승급합니다. 배포 설정 화면에서는 상태의 화면 이름만 바꿀 수 있고 전이 경로는 바꾸지 못합니다. MQL 로 고쳤을 수는 있으므로 서버의 실제 전이 경로는 [내 서버에서 확인하기](#내-서버에서-확인하기) 로 확인합니다.
- **만들자마자 `IN_WORK` 인 이유.** 문서는 첫 상태인 `PRIVATE` 로 만들어진 뒤 [설정](#설정) `VPLMAutoPromoteFirstMinorRev` 가 켜져 있으면 트리거가 바로 한 단계 승급합니다. 설정을 끄거나 트리거를 끈 채 만들면 `PRIVATE` 에 남습니다.
- `PRIVATE` 상태의 문서는 소유자 외에는 볼 수 없게 설정되어 있을 수 있습니다. <Badge type="danger" text="검증 필요" /> 다른 사람의 문서가 목록에서 보이지 않으면 상태부터 확인하고, 아래 문장으로 정책의 권한을 확인합니다.
- 검사는 OOTB 트리거 메서드가 합니다. 끝나지 않은 결재가 있으면 막는 트리거도 있습니다. 어느 상태에 등록되어 있는지는 서버에서 확인합니다. 새로 만든 정책에는 자동으로 등록되지 않습니다 ([승급](/data-model/document-actions#승급)).

**정책마다 다른 이름.** 화면에는 같은 말로 보여도 실제 상태 이름이 다릅니다. 설계 문서는 `Part Specification`, `CAD Drawing`, `CAD Model`, `Drawing Print` 정책입니다.

| 화면 이름 | `Document Release` | 설계 문서 정책 |
| --- | --- | --- |
| 작업 중 | `IN_WORK` | `Preliminary` |
| 동결 | `FROZEN` | `Review` |
| 승인됨 | | `Approved` |
| 릴리스됨 | `RELEASED` | `Release` |

**`Version` 정책** (버전 객체)에는 상태가 `Exists`(있음) 하나뿐입니다. 문서를 릴리스해도 버전 객체의 상태는 바뀌지 않습니다. 그래서 `current == 'RELEASED'` 처럼 상태로 찾으면 버전 객체는 자동으로 빠집니다.

## 설정

**properties**

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `emxComponents.CommonDocument.NameWithAutonumberSuffix` | `Yes` | 이름을 적어도 뒤에 숫자를 붙임. `Yes` 가 아니면 적은 그대로 |
| `emxComponents.DocumentNameDelimiter` | `-` | 이름과 그 숫자 사이의 구분 문자 |
| `CommonDocument.CreateDocument.PrimaryOwnershipRule` | `Context` | 부모 객체에 연결해 만들 때 `Context` 는 만든 사람의 조직과 협업 공간, 다른 값이면 부모의 것 |
| `emxComponents.Commondocument.RestrictedFormats` | `htm,html` | 기존 화면(JSP)의 체크인 창에서 막는 확장자 |
| `emxComponents.Commondocument.SupportedFormats` | (빈 값) | 지정하면 기존 화면(JSP)의 체크인 창에서 이 확장자만 허용함 |
| `emxComponents.Routes.FloatOnDocumentRevision` | `false` | `true` 면 개정할 때 끝나지 않은 결재를 새 리비전으로 옮김 |
| `emxFramework.Document.BlockPromotionWithoutFiles` | `false` | `true` 면 파일이 없는 문서의 승급을 막음 |

마지막 행은 `emxSystem.properties`, 나머지는 `emxComponents.properties` 에 있습니다.

정책을 정하지 않고 문서를 만들 때 쓸 정책도 `emxComponents.properties` 에 타입마다 한 줄씩 적습니다. 커스텀 타입의 항목이 없으면 타입의 기본 정책을 씁니다. **문서 REST 는 이 설정을 보지 않습니다.** 요청에 `policy` 가 없으면 `Document Release` 로 만들므로, 커스텀 타입이면 `policy` 를 꼭 보냅니다.

```text
emxComponents.DefaultPolicy.type_Document=policy_Document
emxComponents.DefaultPolicy.type_MyDoc=policy_MyDocPolicy
```

**expression 으로 정하는 것.** 배포 설정 화면(Data Setup)에서 고르면 서버의 expression 에 들어갑니다.

| expression | 기본값 | 뜻 |
| --- | --- | --- |
| `VPLMAutoPromoteFirstMinorRev` | 켜짐 | 새 문서를 바로 `IN_WORK` 로 승급함 |
| `DoNotAutoPromotePrivateRevision` | 꺼짐 | 켜면 `PRIVATE` 문서를 개정한 새 리비전은 `PRIVATE` 에 둠 |
| `AllowReviseOfReservedContent` | 꺼짐 | 끄면 다른 사람이 잠근 파일이 있는 문서의 개정을 막음 |
| `EnableReviseChangeControlCheck` | 켜짐 | 변경 제어(CA 를 통해서만 고칠 수 있게 하는 설정)가 켜진 객체의 개정을 검사 ([변경](/data-model/change)) |

**문서 리비전의 첫 이름.** `Document Release` 의 리비전 이름은 `0, 1, 2 …` 가 기본이고, 배포 설정에서 `1, 2, 3 …`, `A, B, C …`, `-, A, B …` 로 바꿀 수 있습니다. 문서의 첫 리비전이 `0` 인 것은 잘못된 데이터가 아닙니다.

## 내 서버에서 확인하기

**문서 타입과 정책**

```text
print type 'DOCUMENTS' select derivative dump |;
print type 'MyDoc' select policy dump |;
```

첫 번째 결과는 문서로 취급되는 타입 전부이고, 두 번째 결과는 내 타입이 쓸 수 있는 정책입니다. 버전 객체를 만들어야 하므로 문서의 정책과 `Version` 이 함께 있어야 합니다.

**상태와 권한**

```text
print policy 'Document Release' select state dump |;
print policy 'Document Release';
```

두 번째 결과에서 `state PRIVATE` 아래의 권한 규칙을 보면 초안을 누가 볼 수 있는지 알 수 있습니다.

**상태를 승급할 때 실행되는 트리거**

```text
print policy 'Document Release' select state[IN_WORK].trigger state[FROZEN].trigger dump |;
temp query bus 'eService Trigger Program Parameters' * *
    where "attribute[eService Program Name] == 'emxCommonDocument'"
    select current attribute[eService Method Name] dump |;
```

문서 페이지들에서 "트리거가 한다" 고 적은 일은 위의 결과에 나와야 실제로 일어납니다. `current` 가 `Active` 가 아니면 꺼진 것입니다 ([트리거 확인하기](/trigger/register#_5-확인하기)).

| 메서드 | 하는 일 |
| --- | --- |
| `autoPromoteCollaborativeMode`, `autoPromoteDocumentOnRevise` | 문서를 만들거나 개정한 뒤 한 단계 승급함 |
| `blockPromotionForLockedDocuments`, `checksToPromoteObject` | 잠긴 파일, 끝나지 않은 결재가 있으면 승급을 막음 |
| `createVersionAccessInheritance` | 버전 객체가 문서의 읽기 권한을 물려받게 함 |
| `actionChangePOV` | 문서의 소유자, 조직, 협업 공간을 버전 객체에도 적용 |
| `checkIfFileIsLockedForRevise`, `floatRouteDocument` | 개정할 때 잠긴 파일 검사, 결재 옮기기 |
| `deleteFileVersions` | 문서를 지울 때 버전 객체도 지움 |

**관계의 양쪽 타입과 개정 규칙**

```text
print relationship 'Reference Document' select fromtype totype dump |;
print relationship 'Reference Document';
```

첫 번째 문장으로 커스텀 타입을 연결할 수 있는지 확인합니다. 없으면 [관계에 타입을 추가합니다](/schema/admin#ootb-relationship-에-type-추가). 두 번째 결과의 `revision` 항목은 문서나 부품을 개정할 때 연결이 어떻게 처리되는지를 보여 줍니다 ([relationship](/schema/api/admin-schema#relationship)).

**설정 값**

```text
list expression 'VPLMAutoPromote*' select name value dump |;
list expression 'DoNotAutoPromotePrivateRevision,AllowReviseOfReservedContent,EnableReviseChangeControlCheck' select name value dump |;
```
