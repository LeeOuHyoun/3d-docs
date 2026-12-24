# 업무 데이터 모델 <Badge type="info" text="원본 분석" />

부품, 변경, 문서, 결재, 이슈가 **어떤 타입과 관계로 저장되는지** 를 업무별로 정리했습니다. 화면에 보이는 값이 어디에 있는지, 단추를 누르면 무엇이 바뀌는지, 그것을 어떤 문장으로 찾는지까지 이어서 볼 수 있습니다.

OOTB 기본 모델을 2025x 기준으로 읽은 것입니다. 회사가 더한 타입과 관계, 버전이 다른 서버는 각 쪽의 "내 서버에서 확인하기" 로 맞춰 봅니다.

## 업무로 찾기

| 업무 | 구조 | 단추를 누르면 바뀌는 것 | 쿼리와 JPO |
| --- | --- | --- | --- |
| 부품, BOM, 실제 제품 | [EBOM](/data-model/ebom) | [만들기, BOM 줄, 개정, 릴리스](/data-model/ebom-actions) | [펼치기, 총 수량, 쓰인 곳](/data-model/ebom-queries) |
| CR, CO, CA | [변경](/data-model/change) | [대상 넣기, 승급, 완료, 취소](/data-model/change-actions) | [대상 뽑기, 부품에 걸린 변경](/data-model/change-queries) |
| 문서와 파일 | [문서](/data-model/document) | [올리기, 체크아웃, 개정](/data-model/document-actions) | [파일 목록, 붙어 있는 곳](/data-model/document-queries) |
| 결재 | [결재](/data-model/route) | [시작, 승인, 반려, 위임](/data-model/route-actions) | [내 결재, 결재 이력](/data-model/route-queries) |
| 이슈 | [이슈](/data-model/issue) | [만들기, 완료, 다시 열기](/data-model/issue#단추를-누르면) | [담당자, 부품에 걸린 이슈](/data-model/issue#바로-쓰는-쿼리) |

이슈와 변경은 대상을 관계가 아니라 [경로(path)](/data-model/path) 로 가리킵니다. 화면에는 보이는데 `expand bus` 로 안 나오면 이 쪽을 봅니다.

## 한눈에

**이슈에서 부품까지.** 이슈를 변경이 해결하고, 변경이 부품을 바꿉니다.

```model
Issue @ 1,1 이슈
Change Action @ 1,3 변경 (CA)
Proposed Activity @ 2,3 변경의 대상 한 줄
대상 객체 @ 3,1 부품, 문서 등
Issue -> Change Action : Resolved To
Change Action -> Proposed Activity : Proposed Activities
Issue ~> 대상 객체 : Issue.Affected Item
Proposed Activity ~> 대상 객체 : Proposed Activity.Where
```

**문서와 결재.** 어느 업무든 같은 방식으로 붙습니다.

```model
부품, 변경, 이슈 @ 1,1
Document @ 2,1 문서
Route @ 2,3 결재
Person @ 3,3 결재자
부품, 변경, 이슈 -> Document : Reference Document
부품, 변경, 이슈 -> Route : Object Route
Document -> Route : Object Route
Route -> Person : Route Node
```

CA 의 참조 문서는 `Reference Document` 가 아니라 `Related Item` 으로 붙습니다([변경](/data-model/change#관계)).

**그림 읽는 법**

| 그림 | 뜻 | 화살표가 나가는 쪽에서 | 화살표가 닿는 쪽에서 |
| --- | --- | --- | --- |
| 실선 | 관계 | `from[Object Route].to.name` | `to[Object Route].from.name` |
| 점선 | 경로 | `paths[Issue.Affected Item].path.id` | [query path](/data-model/path#거꾸로-찾기) 로 찾음 |

상자 안의 윗줄은 타입 이름, 아랫줄은 설명입니다. 선 위의 글자가 관계나 경로의 이름입니다.

## 화면의 상태와 실제 상태

쿼리에는 화면 글자가 아니라 실제 상태 이름을 씁니다. **같은 "작업 중" 이 업무마다 다른 이름** 이고, 같은 `Review` 가 부품에서는 동결, 이슈에서는 승인 중입니다.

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

- 정책은 차례로 `EC Part`, `VPLM_SMB_Definition`(실제 제품)과 `Document Release`(문서), `Change Action` 등, `Issue`, `Route`, `Inbox Task` 입니다. **정책이 다르면 상태 이름도 다릅니다.** 개발 부품(`Development Part`)은 작업 중이 `Create`, 릴리스됨이 `Complete` 입니다.
- 취소한 변경은 정책이, 취소한 이슈는 인터페이스가 바뀝니다. 상태만 보고는 알 수 없습니다.
- 화면 글자는 관리자가 바꿀 수 있습니다. 확실한 것은 `print bus 객체id select policy current dump;` 입니다.

## 처음 보는 객체의 구조 알아내기

이 묶음에 없는 업무나 회사가 만든 타입은 이렇게 알아냅니다. **화면에서 하나 만든 다음 그 객체를 읽는 것** 이 가장 빠릅니다.

**1. 무엇이 붙어 있나.** 관계 이름을 몰라도 됩니다. `from[관계].to.type` 처럼 실제 이름이 붙어 나옵니다.

```text
print bus 1234.5678.9012.3456 select policy current interface
    from.to.type to.from.type paths.path.type;
```

이 객체를 **가리키는** 경로는 여기에 나오지 않습니다. 부품에 걸린 이슈와 변경이 그렇습니다. 물리 id 로 따로 찾습니다.

```text
print bus 1234.5678.9012.3456 select physicalid dump;
query path type * endswithany 물리id select owner.type owner.physicalid dump |;
```

**2. 화면의 값이 어느 속성인가.** 화면에서 눈에 띄는 값을 넣고 저장한 뒤 결과에서 그 값을 찾습니다. 객체에 없으면 연결에 있습니다.

```text
print bus 1234.5678.9012.3456 select attribute.value;
print bus 1234.5678.9012.3456 select from[MyRel].id;
print connection 5678.1234.9012.3456 select attribute.value;
```

**3. 단추가 무엇을 바꾸나.** 누르기 전과 뒤에 1번, 2번을 한 번씩 돌려 다른 곳을 봅니다. [이력](/schema/api/history#이력-읽기) 에 연결과 속성이 바뀐 차례가 남기도 합니다.

**4. 내 타입도 그런가.** 관계가 내 타입을 받는지, 상태가 무엇인지는 정의에서 봅니다.

```text
print relationship 'MyRel' select fromtype totype dump |;
print policy 'MyPartPolicy' select state dump |;
```

## 타입 색인

| 타입 | 무엇인가 | 업무 |
| --- | --- | --- |
| `3DShape`, `Drawing` | 실제 제품에 붙는 3D 모양과 도면 | [EBOM](/data-model/ebom#타입) |
| `Alternate Reference` | 실제 제품의 대체·대용을 나타내는 객체 | [EBOM](/data-model/ebom#타입) |
| `Change Action` | 부품을 고치고 릴리스하는 변경 (CA) | [변경](/data-model/change#타입) |
| `Change Analysis` | 요청의 영향 분석 | [변경](/data-model/change#타입) |
| `Change Order` | CA 를 묶는 변경 (CO) | [변경](/data-model/change#타입) |
| `Change Request` | 변경 요청 (CR) | [변경](/data-model/change#타입) |
| `Document`, `DOCUMENTS` | 문서. 정책이 `Version` 이면 파일의 버전 객체 | [문서](/data-model/document#타입) |
| `Generic Document` | 문서 라이브러리의 문서 | [문서](/data-model/document#타입) |
| `Group Proxy` | 사용자 그룹. 담당자나 결재자 자리에 옴 | [결재](/data-model/route#타입) |
| `Inbox Task` | 결재자 한 명에게 온 결재 요청 | [결재](/data-model/route#타입) |
| `Issue` | 이슈. 정책이 `Issue Template` 이면 템플릿 | [이슈](/data-model/issue#타입) |
| `Part` | 부품 | [EBOM](/data-model/ebom#타입) |
| `Part Family` | 부품군 | [EBOM](/data-model/ebom#타입) |
| `Part Master` | 부품의 리비전을 묶는 객체 | [EBOM](/data-model/ebom#타입) |
| `Part Specification`, `CAD Drawing`, `CAD Model`, `Drawing Print` | 설계 문서 | [문서](/data-model/document#타입) |
| `PLMDocConnection` | 실제 제품과 문서를 잇는 가운데 객체 | [문서](/data-model/document#관계) |
| `Proposed Activity` | 변경의 제안(계획) 한 줄 | [변경](/data-model/change#타입) |
| `Raw Material` | 원자재 | [EBOM](/data-model/ebom#타입) |
| `Realized Activity` | 변경에서 실제로 한 일의 기록 한 줄 | [변경](/data-model/change#타입) |
| `Route` | 결재 한 건 | [결재](/data-model/route#타입) |
| `Route Task User` | 역할이나 그룹을 결재자로 둘 때 서는 객체 | [결재](/data-model/route#타입) |
| `Route Template` | 미리 짜 둔 결재선 | [결재](/data-model/route#타입) |
| `VPMReference` | 실제 제품 (CAD 의 제품) | [EBOM](/data-model/ebom#타입) |
| `Workspace Vault` | 북마크, 프로젝트 폴더 | [문서](/data-model/document#관계) |

## 관계 색인

관계 이름만 알 때 씁니다. 화살표는 `from` 에서 `to` 입니다. 경로의 이름은 [업무에서 만나는 경로](/data-model/path#업무에서-만나는-경로) 에 있습니다. 예전 자료에 나오는 `Change Affected Item`, `Assigned Issue` 같은 이름은 [변경](/data-model/change#옛-구조와-새-구조) 과 [이슈](/data-model/issue#관계) 에서 지금 볼 곳을 찾습니다.

| 관계 | 잇는 것 | 업무 |
| --- | --- | --- |
| `Active Version`, `Latest Version` | 문서 → 버전 객체 | [문서](/data-model/document#관계) |
| `Additional Context` | 이슈 → 프로젝트 등 | [이슈](/data-model/issue#관계) |
| `Alternate` | 부품 → 대체 부품 | [EBOM](/data-model/ebom#관계) |
| `Applies To` | 결재 템플릿 → 자동으로 쓸 정책과 상태 | [결재](/data-model/route#관계) |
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
| `Classified Item` | 부품군, 분류 → 부품, 문서 | [EBOM](/data-model/ebom#관계), [문서](/data-model/document#관계) |
| `Derived` | 원본 부품 → 복제한 부품 | [EBOM](/data-model/ebom#관계) |
| `Design Responsibility` | 조직 → 부품, 이슈 | [EBOM](/data-model/ebom-actions#부품-만들기와-복제), [이슈](/data-model/issue#관계) |
| `EBOM` | 부모 부품 → 자식 부품 | [EBOM](/data-model/ebom#관계) |
| `EBOM History` | 부모 부품 → 자식의 옛 리비전 | [EBOM](/data-model/ebom#관계) |
| `EBOM Pending` | 부모 부품 → 보류 중인 자식 | [EBOM](/data-model/ebom#관계) |
| `EBOM Substitute` | BOM 줄(연결) → 대용 부품 | [EBOM](/data-model/ebom#관계) |
| `Initiating Route Template` | 결재 → 만들 때 쓴 템플릿 | [결재](/data-model/route#관계) |
| `Link Route Template` | 결재 템플릿 → 끝나면 이어질 템플릿 | [결재](/data-model/route#관계) |
| `Make From` | 부품 → 원자재 | [EBOM](/data-model/ebom#관계) |
| `Manufacturer Equivalent` | 부품 → 제조업체 동급 부품 | [EBOM](/data-model/ebom#관계) |
| `Node Content` | `Object Route` 연결 → `Route Node` 연결 | [결재](/data-model/route#관계) |
| `Object Route` | 결재 대상 → 결재, 결재 템플릿 | [결재](/data-model/route#관계) |
| `Part Specification` | 부품 → 사양 문서, 실제 제품 | [EBOM](/data-model/ebom#관계), [문서](/data-model/document#관계) |
| `Project Route` | 결재 → 만든 사람 | [결재](/data-model/route#관계) |
| `Project Task` | 결재 작업 → 담당자 | [결재](/data-model/route#관계) |
| `Proposed Activities` | CA → 제안, 제안 → 활동 | [변경](/data-model/change#관계) |
| `Realized Activities` | CA → 실제로 한 일 | [변경](/data-model/change#관계) |
| `Reference Document` | 부품, 이슈, 변경 → 문서 | [문서](/data-model/document#관계) |
| `Related Item` | CA → 참조한 문서 등 | [변경](/data-model/change#관계) |
| `Reported Against Change` | CR, CO → 까닭이 된 객체 | [변경](/data-model/change#관계) |
| `Reporting Organization` | 조직 → 이슈 | [이슈](/data-model/issue#관계) |
| `Resolved To` | 이슈 → 해결하는 변경, 작업 | [이슈](/data-model/issue#관계) |
| `Route Node` | 결재 → 결재자 | [결재](/data-model/route#관계) |
| `Route Scope` | 작업공간, 폴더, 프로젝트 → 결재 | [결재](/data-model/route#관계) |
| `Route Task` | 결재 작업 → 결재 | [결재](/data-model/route#관계) |
| `Selected Equivalent` | BOM 줄(연결) → 그 줄에서 고른 제조업체 부품 | [EBOM](/data-model/ebom#관계) |
| `Spare Part` | 부품 → 예비 부품 | [EBOM](/data-model/ebom#관계) |
| `SpecificationDocument` | 실제 제품 → 사양 문서 | [문서](/data-model/document#관계) |
| `Task Content` | `Object Route` 연결 → 결재 작업 | [결재](/data-model/route#관계) |
| `Task Deliverable` | 프로젝트 작업 → 산출물 문서 | [문서](/data-model/document#관계) |
| `Task Sub Route` | 결재 작업 → 하위 결재 | [결재](/data-model/route#관계) |
| `Technical Assignee` | 이슈, 변경 → 담당자 | [이슈](/data-model/issue#관계), [변경](/data-model/change#관계) |
| `Vaulted Documents Rev2` | 프로젝트 폴더 → 담은 문서 | [문서](/data-model/document#관계) |
| `Vaulted Objects` | 북마크 → 담은 객체 | [문서](/data-model/document#관계) |
| `VPLMInteg-VPLMProjection` | BOM 줄(연결) → 실제 제품의 인스턴스(연결) | [EBOM](/data-model/ebom#관계) |
| `VPMInstance` | 부모 제품 → 자식 제품 | [EBOM](/data-model/ebom#관계) |
| `VPMRepInstance` | 실제 제품 → 3D 모양, 도면 | [EBOM](/data-model/ebom#관계) |
