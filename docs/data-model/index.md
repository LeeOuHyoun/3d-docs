# 업무 데이터 모델 <Badge type="info" text="원본 분석" />

부품, 변경, 문서, 결재, 이슈가 **어떤 타입과 관계로 저장되는지** 를 업무별로 정리했습니다. 화면에 보이는 값이 어디에 저장되는지, 버튼을 누르면 어떤 데이터가 바뀌는지, 그 데이터를 어떤 쿼리로 찾는지까지 이어서 볼 수 있습니다.

2025x 의 OOTB(제품에 처음부터 들어 있는 구성) 모델을 기준으로 합니다. 회사가 타입이나 관계를 추가했거나 서버 버전이 다르면, 각 페이지의 "내 서버에서 확인하기" 에 있는 문장으로 실제 구성을 확인합니다.

## 업무로 찾기

| 업무 | 구조 | 동작별 데이터 변화 | 쿼리와 JPO |
| --- | --- | --- | --- |
| 부품, BOM, 실제 제품 | [EBOM](/data-model/ebom) | [만들기, BOM 라인, 개정, 릴리스](/data-model/ebom-actions) | [전개, 총 수량, 사용처](/data-model/ebom-queries) |
| 변경 (CR, CO, CA) | [변경](/data-model/change) | [대상 추가, 승급, 완료, 취소](/data-model/change-actions) | [변경의 대상, 이 부품의 변경](/data-model/change-queries) |
| 문서와 파일 | [문서](/data-model/document) | [파일 업로드, 체크아웃, 개정](/data-model/document-actions) | [파일 목록, 문서가 연결된 곳](/data-model/document-queries) |
| 결재 | [결재](/data-model/route) | [시작, 승인, 반려, 위임](/data-model/route-actions) | [내가 할 결재, 결재 이력](/data-model/route-queries) |
| 이슈 | [이슈](/data-model/issue) | [만들기, 완료, 다시 열기](/data-model/issue#동작별-데이터-변화) | [담당자, 이 부품의 이슈](/data-model/issue#바로-쓰는-쿼리) |

이슈와 변경은 대상 객체를 관계가 아니라 [경로(path)](/data-model/path) 로 가리킵니다. 그래서 화면에는 대상이 보여도 `expand bus` 로는 나오지 않습니다.

## 한눈에 보기

**이슈에서 부품까지.** 이슈로 등록한 문제를 해결하려고 CA(변경 실행)를 만들고, 그 CA 로 부품을 고칩니다.

```model
Issue @ 1,1 이슈
Change Action @ 1,3 변경 실행 (CA)
Proposed Activity @ 2,3 제안된 변경
대상 객체 @ 3,1 부품, 문서 등
Issue -> Change Action : Resolved To
Change Action -> Proposed Activity : Proposed Activities
Issue ~> 대상 객체 : Issue.Affected Item
Proposed Activity ~> 대상 객체 : Proposed Activity.Where
```

**문서와 결재선.** 부품에도 이슈에도 같은 관계로 연결합니다.

```model
부품, 변경, 이슈 @ 1,1
Document @ 2,1 문서
Route @ 2,3 결재선
Person @ 3,3 결재자
부품, 변경, 이슈 -> Document : Reference Document
부품, 변경, 이슈 -> Route : Object Route
Document -> Route : Object Route
Route -> Person : Route Node
```

CA 만 다릅니다. CA 의 참조 문서는 `Reference Document` 가 아니라 `Related Item` 으로 연결합니다([변경](/data-model/change#관계)).

**그림 읽는 법**

| 그림 | 뜻 | 화살표가 나가는 쪽에서 | 화살표가 닿는 쪽에서 |
| --- | --- | --- | --- |
| 실선 | 관계 | `from[Object Route].to.name` | `to[Object Route].from.name` |
| 점선 | 경로 | `paths[Issue.Affected Item].path.id` | [query path](/data-model/path#거꾸로-찾기) 로 찾음 |

상자의 윗줄은 타입 이름, 아랫줄은 설명입니다. 선 위에 적힌 것은 관계나 경로의 이름입니다.

## 화면의 상태와 실제 상태

쿼리에는 화면에 보이는 이름이 아니라 실제 상태 이름을 씁니다. 화면에 똑같이 "작업 중" 으로 보여도 **실제 이름은 업무마다 다릅니다.** 반대로 실제 이름이 똑같이 `Review` 여도 부품은 "동결", 이슈는 "승인 중" 으로 보입니다.

| 화면 | 부품 | 제품, 문서 | 변경 | 이슈 | 결재 | 결재 작업 |
| --- | --- | --- | --- | --- | --- | --- |
| 초안 | | `PRIVATE` | `Prepare` | `Create` | `Define` | |
| 할 일 | | | | `Assign` | `In Process` | `Assigned` |
| 작업 중 | `Preliminary` | `IN_WORK` | `In Work` | `Active` | | |
| 동결 | `Review` | `FROZEN` | | | | |
| 승인 중 | | | `In Approval` | `Review` | | `Review` |
| 승인됨 | `Approved` | | `Approved` | | | |
| 릴리스됨 | `Release` | `RELEASED` | | | | |
| 완료됨 | | | `Complete` | `Closed` | `Complete` | `Complete` |
| 폐기 | `Obsolete` | `OBSOLETE` | | | | |

- 이 표의 정책은 왼쪽부터 `EC Part`, `VPLM_SMB_Definition`(실제 제품)과 `Document Release`(문서), `Change Action` 등, `Issue`, `Route`, `Inbox Task` 입니다. **정책이 다르면 상태 이름도 다릅니다.** 개발 부품(`Development Part`)은 작업 중이 `Create`, 릴리스됨이 `Complete` 입니다.
- 취소한 변경은 정책과 상태가 모두 `Cancelled` 로 바뀝니다. 취소한 이슈는 해결한 이슈와 똑같이 `Closed` 라서 상태로는 구별되지 않고, 인터페이스 `Issue Cancelled` 가 있는지로 구별합니다.
- 화면에 보이는 상태 이름은 관리자가 바꿀 수 있습니다. 실제 이름은 `print bus 객체id select policy current dump;` 로 확인합니다.

## 처음 보는 객체의 구조 알아내기

여기서 다루지 않은 업무나 회사가 만든 타입의 구조를 알아내는 방법입니다. **화면에서 객체를 하나 만든 다음 그 객체를 MQL 로 읽어 보는 것** 이 가장 빠릅니다.

**1. 연결된 것을 모두 봅니다.** 관계 이름을 몰라도 됩니다. 결과에 `from[EBOM].to.type` 처럼 실제 관계 이름이 함께 나옵니다.

```text
print bus 1234.5678.9012.3456 select policy current interface
    from.to.type to.from.type paths.path.type;
```

다른 객체가 이 객체를 **경로로 가리키는 것** 은 위 결과에 나오지 않습니다. 부품을 대상으로 하는 이슈와 변경이 그렇습니다. 이 객체의 물리 id(`physicalid`)로 따로 찾습니다.

```text
print bus 1234.5678.9012.3456 select physicalid dump;
query path type * endswithany 물리id select owner.type owner.physicalid dump |;
```

**2. 화면의 값이 어느 속성인지 찾습니다.** 찾기 쉬운 값을 화면에 넣어 저장한 뒤, 결과에서 그 값을 찾습니다. 객체의 속성에 없으면 연결의 속성에서 찾습니다.

```text
print bus 1234.5678.9012.3456 select attribute.value;
print bus 1234.5678.9012.3456 select from[MyRel].id;
print connection 5678.1234.9012.3456 select attribute.value;
```

**3. 버튼이 바꾸는 데이터를 찾습니다.** 버튼을 누르기 전과 누른 뒤에 1번과 2번의 문장을 한 번씩 실행하고, 결과가 달라진 곳을 봅니다. [이력](/schema/api/history#이력-읽기) 에 연결과 속성이 바뀐 순서가 남아 있기도 합니다.

**4. 내 타입에도 쓸 수 있는지 확인합니다.** 이 관계로 내 타입을 연결할 수 있는지, 내 정책에 어떤 상태가 있는지는 정의에서 확인합니다.

```text
print relationship 'MyRel' select fromtype totype dump |;
print policy 'MyPartPolicy' select state dump |;
```

## 타입 색인

| 타입 | 설명 | 업무 |
| --- | --- | --- |
| `3DShape`, `Drawing` | 실제 제품의 3D 형상과 도면 | [EBOM](/data-model/ebom#타입) |
| `Alternate Reference` | 실제 제품을 무엇으로 대체·대용할 수 있는지 담는 객체 | [EBOM](/data-model/ebom#타입) |
| `Change Action` | CA(변경 실행). 부품이나 문서 같은 대상을 실제로 고치고 릴리스하는 작업 | [변경](/data-model/change#타입) |
| `Change Analysis` | 영향 분석. 변경 요청대로 바꾸면 무엇이 영향을 받는지 검토한 결과 | [변경](/data-model/change#타입) |
| `Change Order` | CO(변경 지시). 승인된 변경을 여러 CA 로 나누어 함께 진행하는 지시 | [변경](/data-model/change#타입) |
| `Change Request` | CR(변경 요청). 무엇을 왜 바꿔야 하는지 검토해 달라는 요청 | [변경](/data-model/change#타입) |
| `Document`, `DOCUMENTS` | 문서. 정책이 `Version` 이면 파일의 버전 객체 | [문서](/data-model/document#타입) |
| `Generic Document` | 문서 라이브러리에 분류해 보관하는 일반 문서 | [문서](/data-model/document#타입) |
| `Group Proxy` | 사용자 그룹(지금 화면에서 고르는 그룹). 사람 대신 담당자나 결재자로 지정할 수 있음 | [결재](/data-model/route#타입) |
| `Inbox Task` | 결재 작업. 차례가 된 사람이나 그룹이 처리할 일 하나. 승인, 의견 작성, 내용 확인 등 | [결재](/data-model/route#타입) |
| `Issue` | 이슈. 해결할 문제나 개선할 점을 등록하고 담당자를 정해 끝날 때까지 관리하는 객체. 정책이 `Issue Template` 이면 템플릿 | [이슈](/data-model/issue#타입) |
| `Part` | 부품. 품번으로 관리하는 조립품이나 단품 | [EBOM](/data-model/ebom#타입) |
| `Part Family` | 부품군. 비슷한 부품을 모은 묶음 | [EBOM](/data-model/ebom#타입) |
| `Part Master` | 부품 마스터. 한 부품의 모든 리비전을 묶는 객체 | [EBOM](/data-model/ebom#타입) |
| `Part Specification`, `CAD Drawing`, `CAD Model`, `Drawing Print` | 부품의 사양을 정하는 설계 문서. 사양서, 도면, CAD 모델 | [문서](/data-model/document#타입) |
| `PLMDocConnection` | 실제 제품과 문서 사이에 놓여 둘을 연결하는 객체 | [문서](/data-model/document#관계) |
| `Proposed Activity` | 제안된 변경. CA 로 어떤 대상을 어떻게 바꿀지 적은 계획 하나 | [변경](/data-model/change#타입) |
| `Raw Material` | 원자재. 부품을 만드는 데 쓰는 재료 | [EBOM](/data-model/ebom#타입) |
| `Realized Activity` | 실현된 변경. CA 로 실제로 바꾼 것의 기록 하나 | [변경](/data-model/change#타입) |
| `Route` | 결재선. 누가 어떤 순서로 승인하거나 검토할지 정하고 진행하는 객체 | [결재](/data-model/route#타입) |
| `Route Task User` | 역할이나 예전 방식의 그룹(MQL group)을 결재자로 지정했을 때 그 자리를 나타내는 객체 | [결재](/data-model/route#타입) |
| `Route Template` | 결재선 템플릿. 자주 쓰는 결재선을 미리 만들어 둔 것 | [결재](/data-model/route#타입) |
| `VPMReference` | 실제 제품. 3D 로 설계한 조립품과 단품 | [EBOM](/data-model/ebom#타입) |
| `Workspace Vault` | 북마크와 프로젝트의 폴더 | [문서](/data-model/document#관계) |

## 관계 색인

관계 이름은 아는데 무엇을 연결하는지 모를 때 찾습니다. 화살표는 `from` 에서 `to` 방향입니다. 경로의 이름은 [업무에서 만나는 경로](/data-model/path#업무에서-만나는-경로) 에 있습니다. 예전 자료에 나오는 `Change Affected Item`, `Assigned Issue` 같은 관계가 무엇으로 바뀌었는지는 [변경](/data-model/change#옛-구조와-새-구조) 과 [이슈](/data-model/issue#관계) 에 있습니다.

| 관계 | 연결하는 것 | 업무 |
| --- | --- | --- |
| `Active Version`, `Latest Version` | 문서 → 버전 객체 | [문서](/data-model/document#관계) |
| `Additional Context` | 이슈 → 배경으로 참고할 객체(프로젝트 등) | [이슈](/data-model/issue#관계) |
| `Alternate` | 부품 → 대체 부품 | [EBOM](/data-model/ebom#관계) |
| `Applies To` | 결재선 템플릿 → 적용 대상(이 템플릿을 자동으로 쓸 정책, 타입, 상태를 담은 객체) | [결재](/data-model/route#관계) |
| `Candidate Assignee` | 결재 작업 → 처음 배정된 그룹 | [결재](/data-model/route#관계) |
| `Change Action` | CO → CA | [변경](/data-model/change#관계) |
| `Change Analysis` | CR → 영향 분석 | [변경](/data-model/change#관계) |
| `Change Breakdown` | CO → 하위 CO | [변경](/data-model/change#관계) |
| `Change Contributor` | 이슈 → 참여자 | [이슈](/data-model/issue#관계) |
| `Change Coordinator` | 이슈, CR, CO → 조정자 | [이슈](/data-model/issue#관계), [변경](/data-model/change#관계) |
| `Change Follower` | 이슈, 변경 → 업무 관련자 | [이슈](/data-model/issue#관계), [변경](/data-model/change#관계) |
| `Change Implementation` | CR, 영향 분석 → 실행하는 CO, CA | [변경](/data-model/change#관계) |
| `Change Request Decomposition` | CR → 하위 CR | [변경](/data-model/change#관계) |
| `Change Reviewer` | CA → 승인자 | [변경](/data-model/change#관계) |
| `Classified Item` | 부품군, 분류 → 부품, 문서, 이슈 | [EBOM](/data-model/ebom#관계), [문서](/data-model/document#관계), [이슈](/data-model/issue#관계) |
| `Derived` | 원본 부품 → 그 부품에서 만든 새 부품 | [EBOM](/data-model/ebom#관계) |
| `Design Responsibility` | 조직 → 부품, 이슈 | [EBOM](/data-model/ebom-actions#부품-만들기와-복제), [이슈](/data-model/issue#관계) |
| `EBOM` | 부모 부품 → 자식 부품 | [EBOM](/data-model/ebom#관계) |
| `EBOM History` | 부모 부품 → 자식의 옛 리비전 | [EBOM](/data-model/ebom#관계) |
| `EBOM Pending` | 부모 부품 → 보류 중인 자식 | [EBOM](/data-model/ebom#관계) |
| `EBOM Substitute` | BOM 라인(연결) → 대용 부품 | [EBOM](/data-model/ebom#관계) |
| `Initiating Route Template` | 결재선 → 만들 때 쓴 템플릿 | [결재](/data-model/route#관계) |
| `Link Route Template` | 결재선 템플릿 → 이 결재가 끝나면 이어서 시작할 템플릿 | [결재](/data-model/route#관계) |
| `Make From` | 부품 → 원자재 | [EBOM](/data-model/ebom#관계) |
| `Manufacturer Equivalent` | 부품 → 제조업체 동급 부품 | [EBOM](/data-model/ebom#관계) |
| `Node Content` | `Object Route` 연결 → `Route Node` 연결 | [결재](/data-model/route#관계) |
| `Object Route` | 결재 대상 → 결재선, 결재선 템플릿 | [결재](/data-model/route#관계) |
| `Part Specification` | 부품 → 사양 문서, 실제 제품 | [EBOM](/data-model/ebom#관계), [문서](/data-model/document#관계) |
| `Project Route` | 결재선 → 결재선의 소유자 | [결재](/data-model/route#관계) |
| `Project Task` | 결재 작업 → 담당자 | [결재](/data-model/route#관계) |
| `Proposed Activities` | CA → 제안된 변경, 제안된 변경 → 활동(대상에 할 수정, 릴리스, 폐기) | [변경](/data-model/change#관계) |
| `Realized Activities` | CA → 실현된 변경 | [변경](/data-model/change#관계) |
| `Reference Document` | 부품, 이슈, CR, CO → 문서 | [문서](/data-model/document#관계) |
| `Related Item` | CA → 참조한 문서 등 | [변경](/data-model/change#관계) |
| `Reported Against Change` | CR, CO → 원인이 된 객체 | [변경](/data-model/change#관계) |
| `Reporting Organization` | 조직 → 이슈 | [이슈](/data-model/issue#관계) |
| `Resolved To` | 이슈 → 이 이슈를 해결하는 변경, 프로젝트, 프로젝트 작업 | [이슈](/data-model/issue#관계) |
| `Route Node` | 결재선 → 결재자 | [결재](/data-model/route#관계) |
| `Route Scope` | 작업공간(`Workspace`), 폴더, 프로젝트 → 결재선 | [결재](/data-model/route#관계) |
| `Route Task` | 결재 작업 → 결재선 | [결재](/data-model/route#관계) |
| `Selected Equivalent` | BOM 라인(연결) → 그 라인에 쓰기로 고른 제조업체 부품 | [EBOM](/data-model/ebom#관계) |
| `Spare Part` | 부품 → 예비 부품 | [EBOM](/data-model/ebom#관계) |
| `SpecificationDocument` | 실제 제품 → 사양 문서 | [문서](/data-model/document#관계) |
| `Task Content` | `Object Route` 연결 → 결재 작업 | [결재](/data-model/route#관계) |
| `Task Deliverable` | 프로젝트 작업 → 산출물 문서 | [문서](/data-model/document#관계) |
| `Task Sub Route` | 결재 작업 → 하위 결재선 | [결재](/data-model/route#관계) |
| `Technical Assignee` | 이슈, 변경 → 담당자 | [이슈](/data-model/issue#관계), [변경](/data-model/change#관계) |
| `Vaulted Documents Rev2` | 프로젝트 폴더 → 담은 문서 | [문서](/data-model/document#관계) |
| `Vaulted Objects` | 북마크 → 담은 객체 | [문서](/data-model/document#관계) |
| `VPLMInteg-VPLMProjection` | BOM 라인(연결) → 짝이 되는 실제 제품의 인스턴스(연결) | [EBOM](/data-model/ebom#관계) |
| `VPMInstance` | 부모 제품 → 자식 제품 | [EBOM](/data-model/ebom#관계) |
| `VPMRepInstance` | 실제 제품 → 3D 형상, 도면 | [EBOM](/data-model/ebom#관계) |
