# EBOM: 단추를 누르면 <Badge type="info" text="원본 분석" />

BOM 화면에서 단추를 누를 때 무엇이 생기고 바뀌는지를 정리합니다. 타입과 관계의 뜻은 [EBOM](/data-model/ebom), 찾는 문장은 [EBOM: 쿼리와 JPO](/data-model/ebom-queries) 에 있습니다. 엔지니어링 BOM 화면은 한글 문구가 들어 있지 않아 단추와 오류가 영어로 나옵니다.

## 한눈에

| 하는 일 | 바뀌는 것 |
| --- | --- |
| [부품 만들기, 복제](#부품-만들기와-복제) | `Part` 객체, 담당 조직 연결. 복제하면 `Derived` 연결도 |
| [BOM 줄 추가](#bom-줄-추가) | `EBOM` 연결. 설정에 따라 수량만큼 여러 개 |
| [줄 고치기, 바꾸기, 빼기](#bom-줄-고치기-바꾸기-빼기) | 같은 연결의 속성이나 끝. 빼면 연결 삭제 |
| [대체와 대용](#대체와-대용) | `Alternate`, `EBOM Substitute` 연결 |
| [부품 개정](#부품-개정) | 새 리비전과 그 아래로 복사된 BOM 줄 |
| [새 리비전으로 옮기기](#부모가-새-리비전을-따라가기) | 부모 쪽 줄의 끝, `EBOM History` 연결 |
| [릴리스](#부품-릴리스), [폐기](#부품-폐기) | 상태, 유효 시작일과 종료일 |
| [개발에서 양산으로](#개발에서-양산으로) | 단계와 변경 제어. 경우에 따라 새 리비전과 변경의 대상 |
| [실제 제품과 맞추기](#실제-제품과-맞추기) | `VPMInstance` 와 짝을 잇는 연결 |

자주 오해하는 네 가지입니다.

- 부모를 릴리스해도 자식은 **저절로 릴리스되지 않습니다.** 자식의 상태를 검사할 뿐입니다.
- 자식을 개정해도 부모의 줄은 **옛 리비전 그대로** 입니다.
- 줄을 다른 부품으로 바꿔도(Replace) **연결 id 는 같습니다.** 연결의 끝만 새 부품으로 바뀝니다.
- 코드에서 `connect` 로 줄을 만들면 검사, 찾기 번호, 실제 제품 반영이 **빠집니다** ([코드로 할 때](#코드로-할-때)).

## 부품 만들기와 복제

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 정책 | 화면에서 고른 단계(`Release Phase`)와 타입에 맞춰 서버에 정해 둔 정책 |
| 2 | 객체 | `Part` 나 고른 하위 타입. 이름은 자동 번호이거나 직접 입력. 부품군을 고르고 그 부품군이 이름을 매기면 부품군의 규칙 |
| 3 | 조직 | 조직에서 부품으로 `Design Responsibility`. 고르지 않으면 내 기본 조직 |
| 4 | 소유 | 소유 조직은 위 조직, 협업공간은 내 기본 협업공간 |
| 5 | 속성 | 물리적 협업을 켜지 않으면 `isVPMVisible` 이 `FALSE` |

- 단계가 `Development` 이면 리비전은 `Development Part` 정책의 첫 번호에서 시작합니다. 그래서 개발 부품과 양산 부품의 리비전 모양이 다를 수 있습니다. 기본 설정은 개발이 영문자, 양산이 숫자입니다.
- 정책이 `EC Part` 여도 단계가 `Development` 인 부품이 있습니다. 이런 부품은 아래에 나오는 유효 날짜와 자동 옮기기를 **건너뜁니다.** 개발 부품인지는 정책이 아니라 `Release Phase` 로 봅니다.

**복제(Clone).** 객체를 속성째 복사하면 BOM 줄과 참고 문서도 함께 복사됩니다. 화면에서 고르지 않은 것은 복사한 뒤에 다시 끊는데, 이때 이력은 남기지 않습니다. 끝으로 원본에서 새 부품으로 `Derived` 를 잇고 연결의 `Derived Context` 를 `Clone` 으로 둡니다.

## BOM 줄 추가

BOM 화면에서 기존 부품이나 새 부품을 넣고 Apply 를 누르면 `enoUnifiedBOM:updateBOM` 이 화면에서 바꾼 줄을 하나씩 저장합니다.

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 검사 | 아래 [막히는 경우](#막히는-경우). 수량이 비면 `1.0`, 단위가 비면 자식 부품의 단위로 채우고 검사 |
| 2 | 빈 값 채우기 | `Find Number` 는 가장 큰 번호 다음 번호, `isVPMVisible`, 인스턴스 제목 |
| 3 | 순서 | `TreeOrder` 가 비었으면 채움 |
| 4 | 연결 | 부모에서 자식으로 `EBOM` |
| 5 | 실제 제품 | 짝이 있으면 `VPMInstance` 도 만듦 ([실제 제품과 맞추기](#실제-제품과-맞추기)) |

**수량 3 이 한 줄인가 세 줄인가.** [설정](/data-model/ebom#설정)의 Un-Configured EBOM Model 에 따라 다릅니다.

| 모드 | 단위가 `EA (each)` | 다른 단위 |
| --- | --- | --- |
| Quantity Mode (기본) | 연결 1개, `Quantity` 3 | 연결 1개 |
| Instance Mode | 연결 3개, `Quantity` 는 1 씩. 참조 지정자를 하나씩 나눠 갖고 제목 끝에 `.1`, `.2`, `.3` | 연결 1개 |

그래서 줄 수를 세어 부품 종류를 세거나, 연결 하나의 `Quantity` 만 보고 수량을 정하면 모드에 따라 틀립니다. [총 수량 구하기](/data-model/ebom-queries#총-수량-구하기)처럼 자식별로 더합니다.

### 막히는 경우

| 나오는 말 | 까닭 |
| --- | --- |
| The object cannot be modified as … is in … state. | 부모의 상태가 `ECPart.AllowApply` 에 없음. 기본은 `Preliminary` 만 |
| Please select Work Under Change to complete this operation. | 변경 제어가 켜진 부모인데 작업할 변경을 고르지 않음 |
| Select Work under change which is controlling the parent Part. | 고른 변경이 이 부모를 맡은 변경이 아님 |
| Cannot add obsolete parts under any Parent | 부모나 자식이 폐기됨 |
| Cannot add Configured-Part under Un-Configured Part. | `Configured Part` 를 보통 부품 아래에 넣음 |
| Cannot add … under …. | 자식이 예비 부품(`Spare Part` 가 `Yes`)이거나 버전 부품 |
| Find Number must be unique. | 같은 찾기 번호의 다른 줄이 있음. 같은 부품을 `EA (each)` 로 또 넣는 것은 허용 |
| Decimal values are not allowed in Quantity field when Unit of Measure is 'EA' | 단위가 `EA (each)` 인데 수량이 소수 |
| The Quantity must match the number of Reference Designator components. … | 참조 지정자의 개수와 수량이 다름 |
| EBOM Design Collaboration must be false as Parent Part Design Collaboration is false. | 부모의 `isVPMVisible` 이 `FALSE` 인데 줄은 `TRUE` |
| Selected part is causing recursion | 자식 아래에 이미 부모가 있음 |
| … the Quantity value cannot be > 100 … | 실제 제품과 맞추는 줄인데 단위가 `EA (each)` 이고 수량이 100 을 넘음 |

- 화면에서 넣을 때는 찾기 번호, 참조 지정자, 수량 검사의 대부분을 **브라우저가** 먼저 합니다. 서버가 다시 보는 것은 일부입니다.
- 코드에서 [화면과 같은 서비스](/data-model/ebom-queries#jpo-로-bom-줄-넣기)로 넣으면 서버가 상태, 찾기 번호, 수량을 검사합니다. 참조 지정자가 **겹치는지는 보지 않으므로** 직접 확인합니다.
- 회사가 트리거로 더한 검사는 이 표에 없는 말로 나옵니다. → [관계 트리거 보기](/schema/api/admin-schema#relationship)

## BOM 줄 고치기, 바꾸기, 빼기

| 하는 일 | 바뀌는 것 | 연결 id |
| --- | --- | --- |
| 고치기 | 연결의 속성만 | 그대로 |
| 바꾸기(Replace) | 연결의 끝을 새 부품으로 바꾸고 속성을 씀 | **그대로** |
| 빼기(Remove) | 연결 삭제 | 없어짐 |

- **바꾸기는 지우고 새로 잇는 것이 아닙니다.** 연결 id 를 따로 저장해 둔 우리 데이터는 부품이 바뀐 것을 모를 수 있습니다. 옛 부품은 연결의 이력에서 봅니다.
- 대용 부품이 달린 줄은 `Find Number`, `Reference Designator`, `Quantity` 를 고칠 때 대용 연결에도 같은 값을 씁니다. 줄을 빼면 대용 연결도 지웁니다. 둘 다 `EBOM` 에 걸린 트리거가 하는 일입니다.
- 합쳐 보기(Rollup)에서는 이미 저장된 줄을 고칠 수 없습니다. 한 줄로 보여도 실제로는 연결 여러 개이기 때문입니다.
- `ReplaceBOM.Derived` 를 `true` 로 두었으면 바꿀 때 `Derived` 연결도 만듭니다. 기본은 만들지 않습니다. 옛 부품과 새 부품을 잇는지는 서버에서 확인합니다. <Badge type="danger" text="검증 필요" />

## 대체와 대용

| 화면 이름 | 어디에 달리나 | 저장 |
| --- | --- | --- |
| 대체 (Alternate) | 부품. 이 부품이 쓰이는 모든 BOM | 부품에서 대체 부품으로 `Alternate` |
| 대용 (Substitute) | BOM 줄 하나 | `EBOM` 연결에서 대용 부품으로 `EBOM Substitute` |

대용을 만들면 그 줄의 `Find Number`, `Reference Designator`, `Quantity`, `Component Location` 이 대용 연결로 복사됩니다. 같은 대용을 두 번 넣으면 막힙니다. `Quantity` 를 다르게 두려면 만든 뒤에 대용 연결을 고칩니다. 다만 줄의 수량을 다시 고치면 대용의 수량도 같은 값으로 덮입니다.

읽는 문장은 [대체와 대용 보기](/data-model/ebom-queries#대체와-대용-보기)에 있습니다.

## 부품 개정

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 객체 | 마지막 리비전에서 새 리비전. 번호를 안 주면 정책의 다음 번호 |
| 2 | 아래 줄 | 새 리비전에 **같은 BOM 줄이 복사** 됨. 새 연결이므로 연결 id 는 다름 |
| 3 | 유효 날짜 | 복사된 줄의 유효 시작일, 종료일을 지움 |
| 4 | 대용 | 복사된 줄에도 같은 대용을 다시 이음 |
| 5 | 실제 제품 | 짝이 있고 협업이 켜져 있으면 제품도 개정 |

- **위쪽은 그대로입니다.** 이 부품을 쓰던 부모의 줄은 옛 리비전을 계속 가리킵니다. 새 리비전은 아무 데서도 쓰이지 않는 상태로 시작합니다.
- 아래 줄이 복사되는 것은 `EBOM` 관계에 정해 둔 규칙입니다. 회사가 만든 BOM 관계는 규칙이 다를 수 있습니다 ([내 서버에서 확인하기](/data-model/ebom#내-서버에서-확인하기)).
- 3번을 하는 `emxPart:clearEBOMEffectivity` 는 줄이 여럿이어도 **첫 줄만** 비우도록 짜여 있습니다. 개정한 부품의 줄에 옛 유효 시작일이 남아 있으면 이 때문일 수 있습니다. <Badge type="danger" text="검증 필요" />

## 부모가 새 리비전을 따라가기

부모의 줄을 새 리비전으로 옮기는 것을 float 라고 부릅니다. 방법은 둘이고, **동시에 쓸 수 없습니다.**

| 방법 | 언제 | 켜는 곳 |
| --- | --- | --- |
| 자동 | 새 리비전을 릴리스할 때 | 배포 설정의 Automatic Float of EBOM to Latest released. **기본은 꺼짐** |
| 손으로 | BOM 화면의 Replace With → Latest Revision, Latest Released, Revision Management | 자동이 꺼져 있을 때만 단추가 보임 |

**자동일 때 옮겨지는 순서**

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 이력 연결 | 부모에서 **옛 리비전으로** `EBOM History`. 줄의 속성을 복사하고 유효 종료일을 지금으로 |
| 2 | 줄 | 같은 `EBOM` 연결의 끝을 새 리비전으로. 연결 id 는 그대로 |
| 3 | 유효 날짜 | 유효 시작일을 지금으로. 옛 리비전이 폐기된 상태였으면 유효 종료일은 비움 |

- 옮겨지는 것은 **바로 위 부모** 의 줄입니다. 부모는 릴리스된 리비전 가운데 가장 높은 것과 아직 릴리스 전인 리비전만 고릅니다. 더 옛날 리비전의 부모는 그대로 둡니다.
- 새 리비전이 `EC Part` 이고 단계가 `Development` 이면 옮기지 않습니다.
- 옮긴 뒤에는 릴리스된 부모의 BOM 도 바뀌어 있습니다. "릴리스할 때 어떤 자식이었나" 는 `EBOM` 이 아니라 [이력 연결](/data-model/ebom-queries#옛-bom-보기)에서 봅니다.
- `eServiceEngineeringCentral.ManagePartFloatwhenRevisedoneSameChange` 가 `true` 면 부모와 자식을 같은 변경으로 개정했을 때는 옛 부모의 줄을 옮기지 않습니다. 기본은 `false` 입니다.

**손으로 옮길 때 막히는 경우**

| 나오는 말 | 까닭 |
| --- | --- |
| … is a Released parent which cannot be updated with an unreleased child … | 릴리스된 부모에 릴리스 안 된 자식을 붙이려 함 |
| … Latest released part does not exists in this part … | 릴리스된 리비전이 하나도 없음 |
| … exists in more than one place under parent … with same Find Number … Please select ALL of them to update. | 찾기 번호가 같은 줄이 여럿인데 일부만 고름 |
| … is in Obsolete state which is invalid for replace operations | 부모나 자식이 폐기됨 |
| Cannot peform EBOM Float operations on Configured part | `Configured Part` |

## 부품 릴리스

`EC Part` 는 `Preliminary` → `Review` → `Approved` → `Release` 로 올라갑니다. 변경(CA)에 담긴 부품은 보통 [변경이 끝나면서](/data-model/change-actions) 함께 올라갑니다.

**올라가기 전의 검사.** 준비된 검사는 이렇습니다. 이 가운데 무엇이 어느 상태에 걸려 있는지는 서버마다 다르므로 [트리거를 봅니다](/data-model/ebom#내-서버에서-확인하기).

| 검사 | 통과하는 조건 | JPO 메서드 |
| --- | --- | --- |
| 자식의 상태 | 바로 아래 자식이 정해 둔 상태에 이름. 부모가 개발 단계면 보지 않음. 양산 부모 아래에 단계가 `Development` 인 자식이 있으면 **그 자식이 릴리스됐어도** `Approved` 전의 승급에서 막음 | `emxPart:checkRelatedObjectState` |
| 이전 리비전 | 앞 리비전이 정해 둔 상태에 이름 | `emxPart:checkPreviousRevisionObjectState` |
| 변경 | 진행 중인 변경이 있음. 단계가 `Production` 이면 변경 제어가 꺼져 있어도 봄. `Development` 면 변경 제어를 켰을 때만 봄. 그 밖의 단계는 단계 설정에 변경이 필수이거나 변경 제어를 켰을 때 봄 | `emxPart:ensureECOConnected` |
| 사양 문서 | 사양 문서나 참고 문서가 있고 파일이 들어 있음 | `emxPart:ensureSpecsConnected` |
| 담당 조직 | `Design Responsibility` 가 있음 | `emxPart:ensureDesignResponsibilityExists` |
| 실제 제품 | `isVPMVisible` 이 `TRUE` 면 짝 제품이 있음 | `emxPart:checkIfPartSynchronized` |
| 제품이 최신인가 | 이전 리비전의 제품을 그대로 가리키고 있지 않음 | `emxPart:ensureVPMProductIsUptoDate` |

**올라간 뒤**

| 바뀌는 것 | 내용 |
| --- | --- |
| 바로 아래 줄 | 유효 시작일(`Start Effectivity Date`)을 지금으로 |
| 바로 위 줄 | 자동 옮기기를 켰으면 새 리비전으로 ([순서](#부모가-새-리비전을-따라가기)) |

- 자식을 함께 올려 주지 않습니다. 자식부터 올리거나, 변경 하나에 함께 담아 올립니다.
- MQL 로 `mod bus … current 'Release'` 처럼 상태를 바로 쓰면 검사도, 유효 날짜도, 자동 옮기기도 빠집니다 ([promote 와 다른 점](/schema/api/lifecycle#promote-bus)). JPO 의 `setState` 는 한 단계씩 올리므로 모두 돕니다.

## 부품 폐기

`Release` 에서 `Obsolete` 로 올리는 것이 폐기입니다.

- 단계가 `Production` 이나 `Pilot` 이면 이 부품을 쓰는 부모 가운데 폐기되지 않은 것이 하나라도 있을 때 막는 검사가 있습니다(`emxBOMPartManagement:checkForPartObsolecense`). 부모의 **옛 리비전** 도 셉니다.
- 폐기되면 이 부품을 가리키는 **위쪽 줄** 의 유효 종료일(`End Effectivity Date`)이 지금으로 채워집니다. 줄은 지우지 않습니다.
- 먼저 부모의 줄을 새 부품으로 바꾼 뒤에 폐기합니다. 어디에 쓰였는지는 [이 부품이 쓰인 곳](/data-model/ebom-queries#이-부품이-쓰인-곳)으로 봅니다.

## 개발에서 양산으로

Set To Production 은 개발 단계의 부품을 양산 단계로 바꿉니다. 되돌리는 단추는 없습니다. 부품이 어디까지 올라갔는지에 따라 하는 일이 다릅니다.

| 경우 | 바뀌는 것 |
| --- | --- |
| 변경이 필요한 상태에 이르기 전. BOM 화면에서는 아래 `Development` 부품도 모두 `Preliminary` | 새 리비전 없이 **지금 객체** 의 단계를 바꾸고 변경 제어를 켬. 변경을 고르는 창이 뜨지 않음 |
| 그 뒤이고 `For Revise` 를 켜지 않음 | 고른 부품과 아래의 `Development` 부품을 **지금 리비전 그대로** CR 이나 CO 의 대상으로 넣고, 부품마다 단계를 바꾸자는 `Item Markup` 을 만들어 승인해 둠. 단계는 그 변경이 릴리스될 때 바뀜 |
| 이미 `Release` 이고 `For Revise` 를 켬 | 아래 순서로 **새 리비전** 을 만듦 |

- BOM 화면에서 누르면 아래 부품까지, 부품 속성 화면에서 누르면 그 부품만 바꿉니다. 부품만 바꿀 때 아래에 `Development` 부품이 남아 있으면 막힙니다.
- 부품이나 아래의 `Development` 부품이 `Approved` 면 할 수 없습니다. 한 단계 올리거나 내린 뒤에 합니다.
- 부품이 이미 진행 중인 CA 에 걸려 있으면 변경을 새로 고르지 않고 그 CA 를 쓸지 묻습니다.
- 배포 설정의 Reset revision sequence 를 켰으면 리비전도 `EC Part` 의 첫 번호로 다시 매깁니다.

**`For Revise` 를 켰을 때의 순서**

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 고른 부품 | 새 리비전을 만들고 단계를 `Production` 으로 |
| 2 | 아래 부품 전부 | 단계가 `Development` 인 `EC Part` 마다 새 리비전. 최신 리비전이 이미 양산이면 그 리비전을 씀 |
| 3 | 줄 | 옛 리비전을 가리키던 줄을 새 리비전으로 |
| 4 | 변경 제어 | 새로 만든 리비전의 변경 제어를 켬 |
| 5 | 변경 | 고른 CR 이나 CO 에 새 리비전들을 대상으로 넣음 |

## 실제 제품과 맞추기

부품 BOM 을 고치면 짝이 되는 실제 제품의 구조도 바뀝니다. 아래가 모두 맞아야 합니다.

| 확인할 것 | 맞아야 하는 값 |
| --- | --- |
| 배포 설정 Enable Collaboration for EBOM-Product Structure, Automatic Update from EBOM to Product Structure | 둘 다 켜짐 (기본) |
| 저장하는 사람이 로그인한 역할 | 작성자(`VPLMCreator`)나 리더(`VPLMProjectLeader`) |
| 부모와 자식 부품의 `isVPMVisible` | 둘 다 `TRUE` |
| 부모와 자식 부품의 짝 제품 | 둘 다 `Part Specification` 으로 이어진 `VPMReference` 가 있음 |

- 하나라도 어긋나면 **오류 없이** 부품 쪽만 바뀝니다. 두 구조가 어긋났을 때는 위 순서대로 봅니다. 확인하는 문장은 [부품과 실제 제품의 짝 보기](/data-model/ebom-queries#부품과-실제-제품의-짝-보기)에 있습니다.
- 단위가 `EA (each)` 인 줄의 수량이 100 을 넘으면 이때는 [오류로 막힙니다](#막히는-경우).
- 줄 하나의 수량이 3 이면 `VPMInstance` 는 3개가 생기고, 줄과 인스턴스가 `VPLMInteg-VPLMProjection` 으로 이어집니다.
- 반대 방향도 있습니다. 제품 구조를 고치거나 개정하면 부품 쪽에 반영됩니다. 부품이 `Preliminary`, `Review` 일 때만 줄을 넣습니다.

## 코드로 할 때

| 하고 싶은 일 | 부르는 것 |
| --- | --- |
| 줄 추가 | [BOM 줄을 화면처럼 넣기](/data-model/ebom-queries#jpo-로-bom-줄-넣기) |
| 부품 개정 | `new Part(partId).revisePart(context, null, vault, true)` |
| 줄을 새 리비전으로 | `new EBOMFloat().replaceWithLatestReleased(context, 연결id)`, `replaceWithLatestRevision(context, 연결id)`. 여럿이면 `StringList` 로 넘김 |
| 대용 만들기 | `new Part().createSubstitutePart(context, 자식id, 연결id, 대용id)` |

`Part`, `EBOMFloat` 은 `com.matrixone.apps.engineering` 에 있습니다. 엔지니어링 라이선스를 확인하므로, 배치로 돌리는 사용자에게도 라이선스가 있어야 합니다.

`DomainRelationship.connect(context, 부모, "EBOM", 자식)` 만 하면 이런 것이 빠집니다.

| 빠지는 것 | 결과 |
| --- | --- |
| 찾기 번호, 수량 검사와 상태 검사의 대부분 | 화면에서는 못 만들 BOM 이 만들어짐 |
| `Find Number`, `Unit of Measure`, `TreeOrder` | 화면에서 순서가 뒤섞이고 번호가 빔 |
| 실제 제품 반영 | 부품과 제품의 구조가 달라짐 |

`EBOM` 에 걸린 트리거는 이때도 돕니다. 순환이나 릴리스된 부모를 막는 검사는 트리거 쪽에 있어서, 걸려 있으면 `connect` 만 해도 막힙니다.

다른 시스템에서 받은 BOM 을 대량으로 넣는 것처럼 일부러 건너뛸 때는, 빠진 값을 직접 채웁니다.
