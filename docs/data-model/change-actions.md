# 변경: 단추를 누르면 <Badge type="info" text="원본 분석" />

변경 화면에서 단추를 누를 때 실제로 만들어지고 바뀌는 데이터입니다. 타입과 관계, 속성의 뜻은 [변경](/data-model/change) 에 있습니다.

여기 적은 일의 많은 부분은 정책과 관계에 걸린 **트리거** 가 합니다. 트리거가 빠진 서버에서는 그 일이 일어나지 않습니다. 걸려 있는지는 [내 서버에서 확인하기](/data-model/change#내-서버에서-확인하기) 의 문장으로 봅니다.

메시지에 나오는 부품 이름, 변경 이름은 `…` 로 줄였습니다.

## 한눈에

**CA 하나가 릴리스되기까지**

| 단계 | 누가 | 변경 | 대상 부품 |
| --- | --- | --- | --- |
| [만들기](#변경-만들기), [제안 넣기](#제안-넣기) | 사람 | `Prepare`(초안). 대상마다 `Proposed Activity` | 그대로 |
| [작업 시작](#작업-시작) | 사람 | `In Work`(작업 중) | 이 변경이 잡음. 새 리비전 제안이면 개정됨 |
| [고치기](#변경-아래에서-고치기) | 사람 | `Realized Activity` 가 저절로 쌓임 | 고친 내용. 이 변경이 잡음 |
| [승인에 올리기](#승인에-올리기) | 사람 | `In Approval`(승인 중). 결재선이 생겨 바로 시작됨 | 올리기 **전에** 동결되어 있어야 함 |
| [승인](#승인) | 저절로 | 결재가 끝나면 `Approved`(승인됨) | 승인 상태까지만 |
| [완료](#완료와-릴리스) | 저절로 | CO 가 없으면 바로, 있으면 CO 와 함께 `Complete`(완료됨) | 릴리스, 폐기. 변경이 놓아 줌 |

자주 찾는 답은 이 세 곳에 있습니다.

- 승인했는데 부품이 릴리스되지 않는다: [완료와 릴리스](#완료와-릴리스), 확인하는 차례는 [승인했는데 릴리스되지 않을 때](/data-model/change-queries#승인했는데-부품이-릴리스되지-않을-때)
- 승인에 올릴 수 없다: [승인에 올리기](#승인에-올리기)
- 부품을 직접 올리거나 개정할 수 없다: [변경이 잡은 객체를 건드리면](#변경이-잡은-객체를-건드리면)

## 변경 만들기

**CA**

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 객체 | `Change Action`. 정책 `Change Action`, 상태 `Prepare`. 이름은 자동 번호(앞글자 기본값 `CA`) |
| 2 | 속성 | 제목은 `Synopsis`, 설명은 `description`. 심각도, 완료 기한 등 |
| 3 | 사람 | [사람 넣기](#사람-넣기) |
| 4 | 묶음 | 골랐으면 CO 에서 `Change Action`, CR 이나 영향 분석에서 `Change Implementation` 연결 |
| 5 | 결재선 템플릿 | 골랐으면 `Object Route` 로 붙여 둠. 결재는 승인에 올릴 때 만들어짐 |

만들 때 **작업 중으로 자동 승격** 을 고르면 바로 `In Work` 로 올라갑니다.

**CO, CR.** 정책은 `Fast track Change`, `Request For Change` 이고 제목은 `Title` 에 들어갑니다.

**코드로 할 때**

| 만드는 것 | 메서드 | 주의 |
| --- | --- | --- |
| CA | `createChangeAction(context, 타입, 정책, 제목, 설명)` | 제목과 설명이 꼭 있어야 함("제목과 설명은 필수입니다.") |
| CO | `createPublicChangeOrder(context, 타입, 정책, 제목, 설명, 속성 목록)` | 정책은 `Fast track Change` |

예제는 [JPO 로 변경을 만들고 릴리스할 부품 넣기](/data-model/change-queries#jpo-로-변경을-만들고-릴리스할-부품-넣기) 에 있습니다. 타입 이름만으로 `add bus` 하면 이름 규칙, 사람, 화면이 쓰는 값이 빠지므로 쓰지 않습니다.

## 사람 넣기

한 사람이 변경에서 나가는 연결 하나입니다. 담당자는 `Technical Assignee`, 승인자는 `Change Reviewer` 입니다([사람 관계](/data-model/change#관계)).

연결과 함께 그 사람의 개인 협업공간(`userA_PRJ`)에 변경을 [공유](/schema/api/access#공유) 합니다.

| 변경 | 공유하는 권한 |
| --- | --- |
| CA | `read`, `show`, `fromconnect`, `fromdisconnect` |
| CO, CR | `read`, `show` |

- **관계만 직접 이으면 공유가 빠집니다.** 다른 협업공간의 담당자에게 변경이 안 보일 수 있습니다. 코드에서는 `addUserAsAssignee(context, "userA")`, `addUserAsReviewer`, `addUserAsFollower` 를 씁니다.
- CA 에는 변경 조정자가 없습니다. 든 CO 의 조정자를 따르고, CO 에 조정자가 없으면 CO 의 소유자를 조정자로 봅니다.

## 제안 넣기

제안된 변경 탭에서 부품을 넣을 때입니다.

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 객체 | 대상마다 제안(`Proposed Activity`) 하나. 이름은 `ProposedChange_` 뒤에 난수 |
| 2 | 연결 | CA 에서 `Proposed Activities` |
| 3 | 권한 | CA 를 볼 수 있는 사람이 제안도 보도록 CA 의 접근을 이어받음 |
| 4 | 경로 | 제안에서 대상으로 `Proposed Activity.Where` |
| 5 | 활동 | 제안 아래에 활동(`Proposed Activity`) 하나 더. 릴리스, 폐기면 대상으로 `Proposed Activity.What` |

**무엇을 하는 제안이 되나.** 따로 고르지 않으면 대상의 지금 상태를 보고 **되는 것을 차례로** 고릅니다.

1. 릴리스할 수 있으면 릴리스
2. 새 리비전을 만들 수 있으면 새 리비전
3. 폐기할 수 있으면 폐기
4. 모두 아니면 수정

구성된(configured) 제품은 활동 없이 대상만 들어갑니다. `EnableProposedChangeDefaultAsModify` 를 켠 서버에서는 수정이 기본입니다.

**막히는 말**

| 나오는 말 | 까닭 |
| --- | --- |
| 제안된 변경은 '승인 중' 상태 전에서만 추가/제거할 수 있습니다 | CA 가 이미 `In Approval` 이상 |
| 제안된 변경은 담당자 또는 소유자만 추가하거나 제거할 수 있습니다 | CA 의 소유자나 담당자가 아님 |
| Change Action이 '작업 중'일 때는 리비전 또는 새 브랜치의 제안된 변경을 추가할 수 없습니다 | 개정은 작업을 시작할 때 일어나므로 `Prepare` 에서만 넣음 |
| 유형이 …인 개체가 허용되지 않습니다 | [ECMConfig](/data-model/change#설정) 의 허용 타입에 없음 |
| …에 대해 릴리즈 상태가 정의되지 않았습니다 | `ECMConfig` 에 그 정책의 `RELEASE` 가 없음 |
| 아직 완료되지 않은 Change Action에 이미 연결되어 있으므로 … | 끝나지 않은 다른 변경이 같은 객체를 다룸. [이 부품이 걸린 변경](/data-model/change-queries#이-부품이-걸린-변경) |
| 이미 다른 Change Action에 의해 제어되고 있습니다 | 다른 변경이 잡고 있음. 대상의 `Change Id` 를 봄 |

**코드로 할 때.** `addProposedChangeCurrentVersion` 은 위층의 제안만 만들고 활동은 만들지 않습니다. 릴리스할 부품이면 돌려받은 제안에 `addChangeMaturityActivity` 로 릴리스 활동까지 넣습니다.

**직접 connect 하면.** 경로, 접근 이어받기, 순서가 빠집니다. 옛 예제처럼 `Change Affected Item` 으로 이은 부품은 지금 화면의 제안된 변경에 나오지 않습니다.

## 작업 시작

CA 를 `Prepare` 에서 `In Work` 로 올릴 때입니다.

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 새 리비전 제안 | 이때 실제로 개정함. 제안의 상태는 `Started` |
| 2 | 릴리스, 폐기 활동 | 대상에 인터페이스 `Change Control` 을 붙이고 `Change Id` 에 CA 의 물리 id 를 넣음 |

실제 시작일(`Change.Start Date Actual`)도 이때 들어갑니다. 2번부터 그 부품은 [직접 올릴 수 없습니다](#변경이-잡은-객체를-건드리면).

| 막히는 말 | 까닭 |
| --- | --- |
| …에 수정하려면 필요한 변경으로 설정된 다른 Change Action이 있습니다 | 다른 변경이 이미 잡고 있음. 대상의 `Change Id` 가 그 변경 |
| …에서 …(으)로 진행되는 기존 성숙도 전환 경로가 없습니다 | 지금 상태에서 동결이나 릴리스로 가는 길이 정책에 없음. 이미 지난 상태이거나, `ECMConfig` 에 적은 상태가 정책과 안 맞을 수 있음 |

## 변경 아래에서 고치기

화면에서 **변경 하 작업**(Work Under Change)으로 CA 를 고르고 고칠 때입니다. 그동안 저장한 것이 그 CA 의 일로 남습니다.

CA 가 `In Work` 이고, 보류나 취소가 아니고, 로그인한 사람이 CA 의 소유자나 담당자(담당 그룹의 구성원도)여야 합니다. 아니면 "Change Action 하에서 작업할 수 없습니다. …" 가 나옵니다.

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 대상 | 고친 내용이 저장됨 |
| 2 | 기록 | 저장이 끝난 뒤 `Realized Activity`(상태 `Pending`)가 생기고 CA 에서 `Realized Activities` 로 이어짐 |
| 3 | 경로 | 고친 객체는 `Realized Activity.Where`, 새 리비전이나 새 연결은 `Realized Activity.After` |
| 4 | 대상 | 고친 객체도 `Change Control` 과 `Change Id` 가 채워짐 |

- **제안에 없던 부품을 고쳐도 기록됩니다.** 완료할 때 릴리스 대상에도 들어갑니다. 단, `ECMLimitedTracking` expression 을 켠 서버에서는 `Change Control` 이 붙은 객체만 기록합니다.
- **변경 아래가 아닌 채 고친 것은 기록되지 않습니다.** 그 부품을 이 변경으로 릴리스하려면 제안에 릴리스 활동으로 넣습니다.
- 구성된(configured) 제품은 `Change Control` 만 붙고 `Change Id` 는 비어 있습니다.
- JPO 에서 고칠 때도 작업할 변경을 먼저 정해야 기록됩니다. 부르는 자리는 [JPO 로 BOM 줄 넣기](/data-model/ebom-queries#jpo-로-bom-줄-넣기) 의 설명에 있습니다.

## 승인에 올리기

CA 를 `In Work` 에서 `In Approval` 로 올릴 때입니다. 먼저 검사하고, 통과하면 결재선을 만들어 시작합니다.

**검사에서 막히는 말**

| 나오는 말 | 까닭과 할 일 |
| --- | --- |
| 하나 이상의 제안되거나 실현된 변경이 있어야 합니다 | 빈 변경 |
| 제안된 변경 사항은 '거부됨'일 수 없습니다 | 제안 가운데 `Rejected` 가 있음 |
| 개체 …은(는) 동결 상태가 아닙니다 | 대상을 먼저 정책의 동결 상태로 올림. `EC Part` 면 `Review`. 어느 상태인지는 [ECMConfig](/data-model/change#설정) 의 `FROZEN` |
| Change Action이 '작업 중'이 아닌 …에 연결되었습니다 | 든 CO 가 `In Work` 가 아님. CO 를 먼저 작업 중으로 |
| …Change Order가 관리해야 합니다 | CO 없는 CA 를 막은 서버(`DisableStandaloneCA`) |
| …Change Request에 연결해야 합니다 | CR 을 꼭 요구하는 서버(`ECM_MandateChangeRequestOnChangeAction`) |
| '결재 라인 템플릿' 또는 승인자가 필요합니다 | 결재선 템플릿도 승인자도 없음 |
| 연결된 결재 라인 템플릿이 적절한 상태가 아닙니다 | 붙인 템플릿이 활성 상태가 아님 |
| 최소한 한 명의 승인자가 … 리더여야 합니다 | 승인자의 자격 규칙(`ChangeReviewerBaseline`) |
| 변경이 보류 중이므로 작업을 처리할 수 없습니다 | 보류 중. 재개하고 올림 |
| …에 종속되어 변경 개체를 진행할 수 없습니다 | 먼저 승인되어야 하는 변경이 남음. 그 변경을 **취소해도 풀리지 않으므로** 종속을 지움. 승인될 때 나올 수도 있음. [묶음과 종속](/data-model/change#묶음과-종속) |

동결 검사는 대상이 이미 승인이나 릴리스 상태면 통과합니다. `ECM_AUTO_FREEZE_FOR_APPROVAL` 을 켜고 담당자가 한 명 이하면 저절로 동결까지 올려 줍니다.

**만들어지는 결재**

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 객체 | `Route` 하나. CA 에서 `Object Route` 로 잇고 바로 시작함 |
| 2 | 속성 | `Route Completion Action` 은 `Promote Connected Object`, `Route Base Purpose` 는 `Approval`. 결재가 끝나면 CA 가 저절로 올라가는 까닭 |
| 3 | 속성 | `EnableChangeActionDemoteOnRejection` 을 켰으면 `Demote On Rejection` 이 `Yes` |

- **누가 결재하나.** 회사가 넣은 업무 규칙이 있으면 그것을 따릅니다. 없으면 CA 에 붙인 템플릿 하나와 승인자(`Change Reviewer`)로 만듭니다.
- 결재의 소유자는 든 CO 의 변경 조정자입니다. 없으면 CA 의 소유자입니다. `EnableChangeActionRouteOwnerToCAOwner` expression 을 켠 서버에서는 늘 CA 의 소유자입니다.

## 승인

결재가 끝나면 CA 가 `Approved` 로 올라갑니다([마지막 승인 뒤](/data-model/route-actions#마지막-승인-뒤)).

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 대상 | 정책에 승인 상태가 있으면 거기까지. `EC Part` 면 `Approved`. **아직 릴리스가 아님** |
| 2 | CO | 같은 CO 의 변경이 모두 `Approved` 이상이면 CO 를 `In Approval` 로. 취소한 것과 `Postprocess` 로 표시한 것은 세지 않음 |

- 2번에서 업무 규칙이 따로 없으면 CO 에 활성 상태인 결재선 템플릿이 **꼭 하나** 붙어 있어야 합니다. CO 에는 승인자가 없습니다. 템플릿이 없으면 "'승인 중'으로 승격하려면 Change Order에 결재 라인 템플릿을 연결해야 합니다.", 여럿이면 "하나의 승인 결재 라인 템플릿만 …" 이 나옵니다.
- 1번에서 대상 하나가 승급 검사에 걸리면 어느 부품인지 화면에 안 나올 수 있습니다. 서버 로그를 봅니다.
- 반려하면 결재가 멈추고 CA 는 `In Approval` 에 남습니다. 설정을 켠 서버에서만 CA 가 한 칸 내려갑니다([반려](/data-model/route-actions#반려)).

## 완료와 릴리스

**언제 완료되나**

| CA | 완료되는 때 |
| --- | --- |
| CO 가 없음 | 승인되면 이어서 저절로. [상호 종속](/data-model/change#묶음과-종속)인 변경이 있으면 그것도 모두 승인된 뒤 |
| CO 에 듦 | CO 가 완료될 때 함께 |
| CO 에 들었고 `CA Completion Exception` 이 `Preprocess` | 승인되면 CO 를 기다리지 않고 먼저. 상호 종속이 있으면 위와 같음 |
| CO 에 들었고 `Postprocess` | CO 를 막지 않음. CO 가 완료될 때 아직 승인 전이면 나중에 따로, **이미 `Approved` 면 CO 와 함께** |

CO 는 결재가 끝나 `Approved` 가 되면, 상위 CO 가 없을 때 이어서 저절로 `Complete` 로 갑니다. 이때 든 CA 와 하위 CO 를 모두 완료합니다.

**CA 가 완료될 때**

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 대상 | 릴리스할 것은 `ECMConfig` 의 `RELEASE` 상태로, 폐기할 것은 `OBSOLETE` 상태로 |
| 2 | 활동 | `Proposed Activity Status` 가 `Complete` 로 |
| 3 | 대상 | `Change Id` 를 비움. `Change Control` 은 남음 |

실제 완료일(`Change.Completion Date Actual`)도 이때 들어갑니다.

**무엇이 릴리스되나.** 두 가지를 합친 것입니다.

1. 제안 아래의 **릴리스 활동** 이 가리키는 객체
2. **변경 아래에서 고친 객체** 와 그때 생긴 새 리비전(`Realized Activity` 의 `Where` 와 `After`). 상태가 `Rejected`, `Transferred` 인 기록은 빠짐

그래서 이런 부품은 CA 가 완료되어도 그대로 남습니다.

- 제안에 넣었지만 활동이 수정뿐이고, 변경 아래에서 고친 적도 없는 부품
- `ECMConfig` 에 `RELEASE` 가 없는 정책의 객체. **아무 말 없이** 건너뜁니다.
- 구성된(configured) 제품. 정책에 따라 다를 수 있습니다.

**완료가 막히는 말.** 상태는 정책의 길을 따라 한 칸씩 올리고, 칸마다 그 객체의 승급 검사(트리거, 필수 조건)를 거칩니다.

| 나오는 말 | 까닭과 할 일 |
| --- | --- |
| 개체 …에 대해 상태 Change Action을 자동화할 수 없습니다 | 그 객체의 승급 검사에 걸림. `ErrorCode` 뒤에 붙은 말을 봄. [승급이 안 될 때](/schema/api/cases#승급이-안-될-때) |
| 하나 이상의 제안된 변경이 오류를 생성했으므로 … | 위와 같음. 어느 객체인지는 함께 나온 말이나 서버 로그에서 |
| 개체가 삭제되었거나 액세스할 수 없어서 … | 대상이 지워졌거나 접근할 수 없음 |
| Change Action이 '완료됨'이 아닌 …에 연결되었습니다 | CO 에 든 CA 를 혼자 올리려 함 |
| 상위보다 먼저 하위 Change Order을 진행할 수 없습니다 | 상위 CO 가 있는 CO 를 먼저 올림 |
| 승격을 완료할 수 없습니다. …이(가) 종속성이고 … | 함께 완료할 변경 가운데 승인되지 않은 것이 있음 |
| 관리 개체가 완료되지 않았습니다 | CO 보다 먼저 완료하려 함 |

실패한 뒤 변경과 대상이 각각 어느 상태에 남는지는 서버에서 확인합니다 <Badge type="danger" text="검증 필요" />. 같은 CO 의 다른 부품까지 함께 봅니다.

## CO 에 묶기

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 검사 | CA 가 `Approved` 전이고 보류, 취소가 아님. 다른 CO 에 들지 않음. CO 가 초안이면 CA 도 초안이나 작업 중 |
| 2 | 연결 | CO 에서 CA 로 `Change Action`. 하위 CO 는 `Change Breakdown` |
| 3 | 묶음 표 | `ChangeDependencies` 표에 한 줄. CO 가 완료될 때 함께 완료할 변경을 이 표로 찾음 |

- CO 의 소유자나 변경 조정자만 할 수 있습니다. 코드에서는 `addChangeAction(context, id)` 를 트랜잭션 안에서 부릅니다.
- 하위 CO 는 상위 CO 가 `In Work` 이상이어야 올라갑니다.
- **트리거를 끄고 `connect bus` 하면 3번이 빠집니다.** 화면에는 묶여 보이는데 CO 가 완료되어도 CA 가 따라오지 않을 수 있습니다.

## CR 올리기

| 올리는 상태 | 검사와 하는 일 |
| --- | --- |
| `In Approval` 로 | 분석 유형(`Change Request.Analysis Type`)이 `Detailed`(세부사항)면 영향 받은 아이템이 모두 영향 분석에 들어 있고, 분석이 모두 동결, 완료, 취소 가운데 하나여야 함. `Simple`(단순)이면 이 검사 없이 분석을 저절로 동결함. 결재선 템플릿이 하나 있어야 함. 통과하면 결재를 만들어 시작함 |
| `Approved` 로 | `ECM_DefaultImplementingChangeOrderRequested` 를 켰으면 CO 를 만들어 `Change Implementation` 으로 이음 |
| `Complete` 로 | 실행하는 CO, CA 가 모두 완료나 취소여야 함("… 완료됨 또는 취소됨 상태여야 합니다") |

"하나 이상의 영향 분석을 수행했어야 합니다" 는 동결까지 간 분석이 하나도 없다는 뜻입니다.

## 보류와 취소

| | 보류 | 취소 |
| --- | --- | --- |
| 할 수 있는 사람 | 소유자, 변경 조정자. CA 와 CR 은 관리자(`VPLMAdmin` 역할)도 | 왼쪽과 같음. CA 는 `In Approval` 부터 **소유자만** |
| 할 수 있는 때 | `Complete` 전 | `Complete` 전 |
| 저장되는 것 | 인터페이스 `Change On Hold`. **상태는 그대로** | 정책과 상태가 `Cancelled` 로. 까닭은 `Reason For Cancel` |
| 함께 바뀌는 것 | 승급과 변경 아래 작업이 막힘. CO 를 보류하면 하위 CO 와 든 CA 도 보류. CR 은 영향 분석과 하위 CR 만 보류되고, 실행하는 CO, CA 는 그대로 진행됨 | 결재를 끝냄. 대상을 놓아 줌. 남은 변경이 모두 승인이면 CO 가 올라감. **CO 를 취소하면 하위 CO 와 든 CA 도 모두 취소**(완료된 것은 빼고). CR 은 영향 분석과 하위 CR 만 취소 |
| 되돌리기 | 재개. CO 를 재개하면 아래도 함께 재개. 든 CO 나 상위 CO, 상위 CR 이 보류 중이면 못 함 | 되돌리는 단추 없음 |

- 취소하면 대상의 `Change Id` 가 빕니다. `Change Control` 은 `EnableFullChangeControlRemoval` 이 켜져 있고, 취소하는 사람에게 변경 필수를 끌 자격(`ChangeControlRemovalLevel`, 기본 `Admin`)도 있을 때만 함께 지워집니다. 남아 있으면 다음에 고칠 때 새 변경이 필요합니다.
- 취소할 때 이미 고친 내용이나 새로 만든 리비전을 되돌리는 처리는 찾지 못했습니다 <Badge type="danger" text="검증 필요" />. 남은 리비전은 따로 정리해야 할 수 있습니다.

## 변경이 잡은 객체를 건드리면

부품의 `Change Id` 가 차 있으면 변경이 잡고 있는 것입니다. 어느 변경인지 찾는 문장은 [변경이 잡고 있어서 안 될 때](/data-model/change-queries#변경이-잡고-있어서-안-될-때) 에 있습니다.

| 하려는 일 | 결과 |
| --- | --- |
| 승인, 릴리스, 폐기 상태로 직접 올리기 | 막힘. "연결된 Change Action이 적절한 성숙도 상태에 있지 않아서, 개체의 성숙도 상태를 변경할 수 없습니다. …" |
| 동결 상태로 올리기 | 됨. 승인에 올리기 전에 꼭 해야 하는 일 |
| 동결한 것을 다시 내리기 | CA 가 `In Work` 까지면 됨. `In Approval` 부터는 막힘 |
| 변경 아래에서 작업하는 동안 승인, 릴리스, 폐기로 올리기 | `Change Id` 가 비어 있어도 막힘. "… 이 실행은 제안된 변경으로 개체를 연결하여 수행해야 합니다." |
| 개정 | `Change Control` 이 붙은 객체는 변경 아래에서만. 문서는 `EnableReviseChangeControlCheck`(기본 켬)를 끄면 풀림. 부품은 끄더라도 막힐 수 있음 <Badge type="danger" text="검증 필요" /> |
| 부품의 BOM 고치기 | `Change Control` 이 붙은 부모는 그 부모를 맡은 변경 아래에서만([막히는 경우](/data-model/ebom-actions#막히는-경우)) |
| 문서 개정 | `Change Id` 가 비어 있어도, 문서가 든 변경이 끝나지 않았으면 막힘([문서 개정](/data-model/document-actions#개정)) |
| 삭제 | 취소하지 않은 변경이 이 객체를 고친 기록이 있거나, 릴리스나 폐기하기로 했으면 막힘. "… 열린 Change Action의 영향을 받아서 삭제할 수 없습니다." **완료된 변경도 막음.** 수정이나 새 리비전으로 제안만 한 것은 막지 않음. 자기를 잡은 변경 아래에서 지우는 것은 됨 |
| 복사 | 복사본에는 `Change Control` 도 `Change Id` 도 없음 |
| 속성 고치기 | 모든 타입에 똑같이 막는 곳은 찾지 못함 <Badge type="danger" text="검증 필요" />. 화면마다 다를 수 있음 |

**놓아 주게 하려면**

- 릴리스하려는 것이면 그 변경을 끝까지 진행합니다. 부품은 CA 가 완료될 때 릴리스됩니다.
- 이 변경에서 빼려면 CA 가 `In Approval` 이 되기 전에 제안의 릴리스 활동을 지웁니다. 변경 아래에서 이미 고친 기록이 있으면 빼도 계속 잡혀 있습니다.
- 필요 없는 변경이면 취소합니다.
- **`Change Id` 를 손으로 비우지 않습니다.** 변경의 기록과 부품이 어긋나고, 완료할 때 그 변경이 다시 릴리스하려고 합니다.
