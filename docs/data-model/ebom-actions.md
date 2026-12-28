# EBOM: 동작별 데이터 변화 <Badge type="info" text="원본 분석" />

BOM 화면에서 버튼을 누르면 어떤 데이터가 생기고 바뀌는지 동작별로 정리했습니다. 타입과 관계의 뜻은 [EBOM](/data-model/ebom), 찾는 문장은 [EBOM: 쿼리와 JPO](/data-model/ebom-queries) 에 있습니다. 엔지니어링 BOM 화면에는 한글 문구가 없어서 버튼과 오류 메시지가 영어로 나옵니다. 아래에서 BOM 라인은 `EBOM` 연결 하나를 뜻합니다.

## 한눈에 보기

| 하는 일 | 바뀌는 것 |
| --- | --- |
| [부품 만들기, 복제](#부품-만들기와-복제) | `Part` 객체, 담당 조직 연결. 복제하면 `Derived` 연결도 |
| [BOM 라인 추가](#bom-라인-추가) | `EBOM` 연결. 설정에 따라 수량만큼 여러 개 |
| [BOM 라인 수정, 바꾸기, 제거](#bom-라인-수정-바꾸기-제거) | 같은 연결의 속성, 연결이 가리키는 자식. 제거하면 연결 삭제 |
| [대체 부품과 대용 부품](#대체-부품과-대용-부품) | `Alternate`, `EBOM Substitute` 연결 |
| [부품 개정](#부품-개정) | 새 리비전, 그 아래로 복사된 BOM 라인 |
| [새 리비전 따라가기](#부모가-새-리비전을-따라가기) | 부모의 BOM 라인이 가리키는 자식, `EBOM History` 연결 |
| [릴리스](#부품-릴리스), [폐기](#부품-폐기) | 상태, 유효 시작일과 종료일 |
| [개발에서 양산으로](#개발에서-양산으로) | 단계와 변경 제어. 경우에 따라 새 리비전, 변경의 대상 |
| [실제 제품과 맞추기](#실제-제품과-맞추기) | `VPMInstance` 연결, BOM 라인과 인스턴스의 짝을 나타내는 연결 |

자주 오해하는 네 가지입니다.

- 부모를 릴리스해도 자식은 **자동으로 릴리스되지 않습니다.** 자식의 상태를 검사할 뿐입니다.
- 자식을 개정해도 부모의 BOM 라인은 **옛 리비전을 그대로** 가리킵니다.
- BOM 라인의 부품을 바꿔도(Replace) **연결 id 는 같습니다.** 연결의 `to` 쪽만 새 부품으로 바뀝니다.
- 코드에서 `connect` 로 BOM 라인을 만들면 검사, 찾기 번호, 실제 제품 반영이 **빠집니다** ([코드로 할 때](#코드로-할-때)).

## 부품 만들기와 복제

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 정책 | 화면에서 고른 단계(`Release Phase`)와 타입에 맞춰 서버에 정해 둔 정책 |
| 2 | 객체 | `Part` 나 고른 하위 타입. 이름은 자동 번호이거나 직접 입력. 고른 부품군에 이름 규칙이 있으면 그 규칙을 따름 |
| 3 | 조직 | 담당 조직에서 부품으로 `Design Responsibility` 연결. 고르지 않으면 내 기본 조직 |
| 4 | 소유 | 소유 조직은 위의 담당 조직, 협업 공간은 내 기본 협업 공간 |
| 5 | 속성 | 물리적 협업을 켜지 않으면 `isVPMVisible` 이 `FALSE` |

- 단계가 `Development` 이면 리비전은 `Development Part` 정책의 첫 리비전에서 시작합니다. 그래서 개발 부품과 양산 부품의 리비전 형식이 다를 수 있습니다. 기본 설정에서 개발 부품은 영문자, 양산 부품은 숫자입니다.
- 정책이 `EC Part` 여도 단계가 `Development` 인 부품이 있습니다. 이런 부품에는 아래에 나오는 유효 날짜 채우기와 자동 [float](#부모가-새-리비전을-따라가기)(부모의 BOM 라인을 자식의 새 리비전으로 바꾸는 기능)가 **적용되지 않습니다.** 개발 부품인지는 정책이 아니라 `Release Phase` 로 판단합니다.

**복제(Clone).** 객체를 속성까지 복사하면 BOM 라인과 참고 문서 연결도 함께 복사됩니다. 화면에서 고르지 않은 것은 복사한 뒤에 연결을 해제하며, 이때 이력은 남기지 않습니다. 마지막으로 원본에서 새 부품으로 `Derived` 를 연결하고, 그 연결의 `Derived Context` 를 `Clone` 으로 둡니다.

## BOM 라인 추가

BOM 화면에서 기존 부품이나 새 부품을 넣고 Apply 를 누르면 `enoUnifiedBOM:updateBOM` 이 화면에서 바꾼 행을 하나씩 저장합니다.

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 검사 | 아래 [막히는 경우](#막히는-경우). 수량이 비어 있으면 `1.0`, 단위가 비어 있으면 자식 부품의 단위를 채우고 검사 |
| 2 | 빈 값 채우기 | `Find Number`(가장 큰 번호의 다음 번호), `isVPMVisible`, 인스턴스 제목 |
| 3 | 순서 | `TreeOrder` 가 비어 있으면 채움 |
| 4 | 연결 | 부모에서 자식으로 `EBOM` 연결을 만듦 |
| 5 | 실제 제품 | 부모와 자식에 짝이 되는 실제 제품이 있으면 `VPMInstance` 도 만듦 ([실제 제품과 맞추기](#실제-제품과-맞추기)) |

**수량이 3 일 때 BOM 라인의 개수.** 수량이 3 인 라인 하나로 저장할지, 수량이 1 인 라인 세 개로 저장할지는 [설정](/data-model/ebom#설정)의 Un-Configured EBOM Model 에 따라 다릅니다.

| 모드 | 단위가 `EA (each)` | 다른 단위 |
| --- | --- | --- |
| Quantity Mode (기본) | 연결 1개, `Quantity` 3 | 연결 1개 |
| Instance Mode | 연결 3개, `Quantity` 는 1 씩. 참조 지정자를 하나씩 나눠 갖고 제목 끝에 `.1`, `.2`, `.3` | 연결 1개 |

그래서 BOM 라인의 개수로 부품 종류를 세거나 연결 하나의 `Quantity` 만 보고 수량을 정하면, 모드에 따라 틀립니다. [총 수량 구하기](/data-model/ebom-queries#총-수량-구하기)처럼 자식별로 더해야 합니다.

### 막히는 경우

변경 제어(Change Control, 화면 이름 '변경 필수')는 CA(변경 실행)를 통해서만 이 객체를 고칠 수 있게 하는 설정입니다.

| 메시지 | 원인 |
| --- | --- |
| The object cannot be modified as … is in … state. | 부모의 상태가 `ECPart.AllowApply` 에 없음. 기본값은 `Preliminary` 하나 |
| Please select Work Under Change to complete this operation. | 변경 제어가 켜진 부모인데, 작업할 CA 를 먼저 고르지 않음 |
| Select Work under change which is controlling the parent Part. | 고른 CA 가 이 부모를 제어 중인 CA 가 아님 |
| Cannot add obsolete parts under any Parent | 부모나 자식이 폐기됨 |
| Cannot add Configured-Part under Un-Configured Part. | 정책이 `Configured Part` 인 부품을 정책이 다른 부품 아래에 넣음 |
| Cannot add … under …. | 자식이 예비 부품(`Spare Part` 가 `Yes`)이거나 버전으로 표시된 부품(`Is Version` 이 `TRUE`) |
| Find Number must be unique. | 찾기 번호가 같은 다른 BOM 라인이 있음. 같은 부품을 `EA (each)` 로 또 넣는 것은 허용 |
| Decimal values are not allowed in Quantity field when Unit of Measure is 'EA' | 단위가 `EA (each)` 인데 수량이 소수 |
| The Quantity must match the number of Reference Designator components. … | 참조 지정자의 개수와 수량이 다름 |
| EBOM Design Collaboration must be false as Parent Part Design Collaboration is false. | 부모는 `isVPMVisible` 이 `FALSE` 인데 BOM 라인은 `TRUE` |
| Selected part is causing recursion | 자식의 하위 구조에 이미 부모가 들어 있음 |
| … the Quantity value cannot be > 100 … | 제품 구조에도 반영하는 BOM 라인인데 단위가 `EA (each)` 이고 수량이 100 을 넘음 |

- 화면에서 넣을 때는 찾기 번호, 참조 지정자, 수량 검사의 대부분을 **브라우저가** 먼저 합니다. 서버가 다시 검사하는 것은 그 일부입니다.
- 코드에서 [화면과 같은 서비스](/data-model/ebom-queries#jpo-로-bom-라인-추가하기)로 넣으면 서버가 상태, 찾기 번호, 수량을 검사합니다. 참조 지정자가 **겹치는지는 검사하지 않으므로** 직접 확인해야 합니다.
- 회사가 트리거로 추가한 검사는 이 표에 없는 메시지를 냅니다. → [관계 트리거 보기](/schema/api/admin-schema#relationship)

## BOM 라인 수정, 바꾸기, 제거

| 하는 일 | 바뀌는 것 | 연결 id |
| --- | --- | --- |
| 속성 수정 | 연결의 속성만 | 그대로 |
| 바꾸기(Replace) | 연결의 끝을 새 부품으로 바꾸고 속성을 저장 | **그대로** |
| 제거(Remove) | 연결 삭제 | 없어짐 |

- **바꾸기는 연결을 지우고 새로 만드는 것이 아닙니다.** 연결 id 를 따로 저장해 둔 프로그램은 부품이 바뀐 것을 모를 수 있습니다. 바꾸기 전의 부품은 연결의 이력에서 확인합니다.
- 대용 부품이 있는 BOM 라인은 `Find Number`, `Reference Designator`, `Quantity` 를 고치면 대용 연결에도 같은 값이 들어갑니다. BOM 라인을 제거하면 대용 연결도 지워집니다. 둘 다 `EBOM` 에 등록된 트리거가 처리합니다.
- 합쳐 보기(Rollup)에서는 이미 저장된 BOM 라인을 고칠 수 없습니다. 화면에는 한 행으로 보여도 실제로는 연결 여러 개이기 때문입니다.
- `ReplaceBOM.Derived` 를 `true` 로 두었으면 바꿀 때 `Derived` 연결도 만듭니다. 기본값에서는 만들지 않습니다. 이전 부품과 새 부품을 연결하는지는 서버에서 확인해야 합니다. <Badge type="danger" text="검증 필요" />

## 대체 부품과 대용 부품

| 구분 | 연결하는 곳 | 저장 |
| --- | --- | --- |
| 대체 부품 (Alternate, 화면 이름 '대체') | 부품. 이 부품을 쓰는 모든 BOM 에서 바꿔 쓸 수 있음 | 부품에서 대체 부품으로 `Alternate` |
| 대용 부품 (Substitute, 화면 이름 '교체') | BOM 라인 하나. 그 BOM 라인에서만 바꿔 쓸 수 있음 | `EBOM` 연결에서 대용 부품으로 `EBOM Substitute` |

대용 부품을 추가하면 그 BOM 라인의 `Find Number`, `Reference Designator`, `Quantity`, `Component Location` 이 대용 연결로 복사됩니다. 같은 대용 부품을 두 번 추가하면 막힙니다. 대용 부품의 `Quantity` 를 다르게 두려면 추가한 뒤에 대용 연결을 고칩니다. 다만 BOM 라인의 수량을 다시 고치면 대용 연결의 수량도 같은 값으로 덮어써집니다.

읽는 문장은 [대체 부품과 대용 부품 보기](/data-model/ebom-queries#대체-부품과-대용-부품-보기)에 있습니다.

## 부품 개정

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 객체 | 마지막 리비전에서 새 리비전을 만듦. 리비전을 지정하지 않으면 정책의 다음 리비전 |
| 2 | 하위 BOM 라인 | 새 리비전에 **같은 BOM 라인이 복사** 됨. 새 연결이므로 연결 id 는 다름 |
| 3 | 유효 날짜 | 복사된 BOM 라인 가운데 첫 번째 것의 유효 시작일, 종료일을 지움 |
| 4 | 대용 부품 | 복사된 BOM 라인에도 같은 대용 부품을 연결 |
| 5 | 실제 제품 | 짝이 되는 실제 제품이 있고 협업이 켜져 있으면 그 제품도 개정 |

- **부모 쪽은 그대로입니다.** 이 부품을 쓰던 부모의 BOM 라인은 옛 리비전을 계속 가리킵니다. 새 리비전은 어느 BOM 에도 들어 있지 않은 상태로 시작합니다.
- 하위 BOM 라인이 복사되는 것은 `EBOM` 관계에 정해 둔 개정 규칙 때문입니다. 회사가 만든 BOM 관계는 규칙이 다를 수 있습니다 ([내 서버에서 확인하기](/data-model/ebom#내-서버에서-확인하기)).
- 3번을 처리하는 `emxPart:clearEBOMEffectivity` 는 BOM 라인이 여러 개여도 **첫 번째 것만** 지웁니다. 개정한 부품의 BOM 라인에 옛 유효 시작일이 남아 있으면 이것이 원인일 수 있습니다.

## 부모가 새 리비전을 따라가기

부모의 BOM 라인이 자식의 새 리비전을 가리키게 바꾸는 것을 float 라고 합니다. 방법은 두 가지이고, **동시에 쓸 수 없습니다.**

| 방법 | 언제 바뀌는지 | 조건 |
| --- | --- | --- |
| 자동 | 자식의 새 리비전을 릴리스할 때 | 배포 설정의 Automatic Float of EBOM to Latest released 를 켰을 때. **기본은 꺼짐** |
| 수동 | BOM 화면에서 Replace With → Latest Revision, Latest Released, Revision Management 를 누를 때 | 자동이 꺼져 있을 때만 이 메뉴가 보임 |

**자동 float 의 처리 순서**

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 이력 연결 | 부모에서 **옛 리비전으로** `EBOM History` 연결을 만듦. BOM 라인의 속성을 복사하고 유효 종료일은 지금으로 |
| 2 | BOM 라인 | 같은 `EBOM` 연결의 끝을 새 리비전으로 바꿈. 연결 id 는 그대로 |
| 3 | 유효 날짜 | 유효 시작일을 지금으로. 옛 리비전이 폐기된 상태였으면 유효 종료일은 비움 |

- 바뀌는 것은 **바로 위 부모** 의 BOM 라인입니다. 부모 리비전 가운데 릴리스된 것 중 가장 높은 것과 아직 릴리스하지 않은 것만 대상입니다. 그보다 옛 리비전의 부모는 그대로 둡니다.
- 새 리비전이 `EC Part` 이고 단계가 `Development` 이면 바꾸지 않습니다.
- 자동 float 는 이미 릴리스된 부모의 BOM 도 바꿉니다. 부모를 릴리스할 때의 자식이 무엇이었는지는 `EBOM` 이 아니라 [이력 연결](/data-model/ebom-queries#자식의-리비전이-바뀌기-전-bom-보기)에서 봅니다.
- `eServiceEngineeringCentral.ManagePartFloatwhenRevisedoneSameChange` 가 `true` 면, 부모와 자식을 같은 변경으로 개정했을 때 부모의 옛 리비전에 있는 BOM 라인은 바꾸지 않습니다. 기본값은 `false` 입니다.

**수동으로 할 때 막히는 경우**

| 메시지 | 원인 |
| --- | --- |
| … is a Released parent which cannot be updated with an unreleased child … | 릴리스된 부모에 릴리스되지 않은 자식을 넣으려고 함 |
| … Latest released part does not exists in this part … | 릴리스된 리비전이 하나도 없음 |
| … exists in more than one place under parent … with same Find Number … Please select ALL of them to update. | 찾기 번호가 같은 BOM 라인이 여러 개인데 일부만 고름 |
| … is in Obsolete state which is invalid for replace operations | 부모나 자식이 폐기됨 |
| Cannot peform EBOM Float operations on Configured part | `Configured Part` 에는 float 를 쓸 수 없음 |

## 부품 릴리스

`EC Part` 는 `Preliminary` → `Review` → `Approved` → `Release` 순서로 승급(promote, 화면 이름 '승격')합니다. CA 의 대상인 부품은 보통 [CA 를 완료할 때](/data-model/change-actions) 함께 승급합니다.

**승급하기 전의 검사.** 제품에 들어 있는 검사는 아래와 같습니다. 어느 검사가 어느 상태에 등록되어 있는지는 서버마다 다르므로 [트리거를 확인합니다](/data-model/ebom#내-서버에서-확인하기).

| 검사 | 통과하는 조건 | JPO 메서드 |
| --- | --- | --- |
| 자식의 상태 | 바로 아래 자식이 정해 둔 상태까지 승급되어 있음. 부모가 개발 단계면 검사하지 않음. 부모가 `Approved` 가 되기 전의 승급에서는, 단계가 `Development` 인 자식이 있으면 **그 자식이 릴리스되었어도** 막음 | `emxPart:checkRelatedObjectState` |
| 이전 리비전 | 이전 리비전이 정해 둔 상태까지 승급되어 있음 | `emxPart:checkPreviousRevisionObjectState` |
| 변경 | 이 부품이 대상인 진행 중 변경이 있음. 단계가 `Production` 이면 변경 제어를 끈 부품도 검사함. `Development` 면 변경 제어를 켰을 때만 검사함. 그 밖의 단계는 단계 설정에서 변경이 필수이거나 변경 제어를 켰을 때 검사함 | `emxPart:ensureECOConnected` |
| 사양 문서 | 사양 문서나 참고 문서가 있고 파일이 들어 있음 | `emxPart:ensureSpecsConnected` |
| 담당 조직 | `Design Responsibility` 가 있음 | `emxPart:ensureDesignResponsibilityExists` |
| 실제 제품 | `isVPMVisible` 이 `TRUE` 면 짝이 되는 실제 제품이 있음 | `emxPart:checkIfPartSynchronized` |
| 제품의 리비전 | 짝이 되는 실제 제품이 이전 리비전의 것 그대로가 아님 | `emxPart:ensureVPMProductIsUptoDate` |

**릴리스한 뒤**

| 바뀌는 것 | 내용 |
| --- | --- |
| 바로 아래 BOM 라인 | 유효 시작일(`Start Effectivity Date`)을 지금으로 |
| 바로 위 부모의 BOM 라인 | 자동 float 를 켰으면 새 리비전을 가리키게 바꿈 ([순서](#부모가-새-리비전을-따라가기)) |

- 자식은 함께 승급하지 않습니다. 자식부터 승급하거나, CA 하나에 부모와 자식을 함께 넣어 릴리스합니다.
- MQL 로 `mod bus … current 'Release'` 처럼 상태를 직접 바꾸면 검사, 유효 날짜, 자동 float 가 모두 빠집니다 ([promote 와 다른 점](/schema/api/lifecycle#promote-bus)). JPO 의 `setState` 는 한 단계씩 승급하므로 모두 실행됩니다.

## 부품 폐기

폐기는 `Release` 인 부품을 `Obsolete` 로 승급하는 것입니다.

- 단계가 `Production` 이나 `Pilot` 인 부품은, 이 부품을 쓰는 부모 가운데 폐기되지 않은 것이 하나라도 있으면 막는 검사가 있습니다(`emxBOMPartManagement:checkForPartObsolecense`). 부모의 **옛 리비전** 도 함께 봅니다.
- 폐기하면 이 부품을 가리키는 **부모의 BOM 라인** 에 유효 종료일(`End Effectivity Date`)이 지금으로 채워집니다. BOM 라인을 지우지는 않습니다.
- 부모의 BOM 라인을 새 부품으로 바꾼 뒤에 폐기해야 합니다. 어디에 쓰이는지는 [이 부품의 사용처](/data-model/ebom-queries#이-부품의-사용처)로 확인합니다.

## 개발에서 양산으로

Set To Production 버튼은 개발 단계의 부품을 양산 단계로 바꿉니다. 되돌리는 버튼은 없습니다. 부품이 지금 어느 상태인지에 따라 처리가 다릅니다. `For Revise` 는 부품이 이미 `Release` 일 때 창에 나오는 선택 항목으로, 새 리비전을 만들어 양산으로 옮길지 정합니다. `Item Markup` 은 부품에서 바꿀 속성을 적어 두었다가 변경을 진행할 때 적용하는 객체입니다.

| 경우 | 바뀌는 것 |
| --- | --- |
| 아직 변경(CA) 없이 고칠 수 있는 상태임. BOM 화면에서 누르면 하위의 `Development` 부품도 모두 `Preliminary` 여야 함 | 새 리비전 없이 **지금 객체** 의 단계를 바꾸고 변경 제어를 켬. 변경을 고르는 창은 뜨지 않음 |
| 그 뒤의 상태이고 `For Revise` 를 켜지 않음 | 고른 부품과 하위의 `Development` 부품을 **지금 리비전 그대로** CR(변경 요청)이나 CO(변경 지시)의 대상으로 등록함. 단계를 바꾸는 `Item Markup` 도 부품마다 만들어 승인해 둠. 단계는 변경을 진행하면서 이 마크업이 적용될 때 바뀜 |
| 이미 `Release` 이고 `For Revise` 를 켬 | 아래 순서로 **새 리비전** 을 만듦 |

- BOM 화면에서 누르면 하위 부품까지, 부품 속성 화면에서 누르면 그 부품만 바꿉니다. 부품만 바꿀 때 하위에 `Development` 부품이 남아 있으면 막힙니다.
- 부품이나 하위의 `Development` 부품이 `Approved` 상태면 쓸 수 없습니다. 먼저 한 단계 승급하거나 강등해야 합니다.
- 부품이 이미 진행 중인 CA 의 대상이면, 변경을 새로 고르는 대신 그 CA 를 쓸지 묻습니다.
- 배포 설정의 Reset revision sequence 를 켰으면 리비전도 `EC Part` 정책의 첫 리비전부터 다시 시작합니다.

**`For Revise` 를 켰을 때의 순서**

| 순서 | 바뀌는 것 | 내용 |
| --- | --- | --- |
| 1 | 고른 부품 | 새 리비전을 만들고 단계를 `Production` 으로 바꿈 |
| 2 | 하위 부품 전부 | 단계가 `Development` 인 `EC Part` 마다 새 리비전을 만듦. 최신 리비전이 이미 양산이면 그 리비전을 씀 |
| 3 | BOM 라인 | 옛 리비전을 가리키던 BOM 라인을 새 리비전으로 바꿈 |
| 4 | 변경 제어 | 새로 만든 리비전의 변경 제어를 켬 |
| 5 | 변경 | 고른 CR 이나 CO 에 새 리비전을 모두 대상으로 등록함 |

## 실제 제품과 맞추기

부품 BOM 을 고치면 짝이 되는 제품 구조도 바뀝니다. 다만 아래 조건이 모두 맞아야 합니다.

| 확인할 것 | 맞아야 하는 값 |
| --- | --- |
| 배포 설정 Enable Collaboration for EBOM-Product Structure, Automatic Update from EBOM to Product Structure | 둘 다 켜짐 (기본값) |
| 저장하는 사람의 보안 컨텍스트에 있는 역할 | 작성자(`VPLMCreator`)나 리더(`VPLMProjectLeader`) |
| 부모와 자식 부품의 `isVPMVisible` | 둘 다 `TRUE` |
| 부모와 자식 부품의 짝이 되는 실제 제품 | 둘 다 `Part Specification` 으로 연결된 `VPMReference` 가 있음 |

- 하나라도 맞지 않으면 **오류 없이** 부품 BOM 만 바뀝니다. 두 구조가 서로 다르면 위 순서대로 확인합니다. 확인하는 문장은 [부품과 실제 제품의 짝 보기](/data-model/ebom-queries#부품과-실제-제품의-짝-보기)에 있습니다.
- 조건이 모두 맞는데 단위가 `EA (each)` 인 BOM 라인의 수량이 100 을 넘으면 [오류로 막힙니다](#막히는-경우).
- BOM 라인 하나의 수량이 3 이면 `VPMInstance` 가 3개 생기고, BOM 라인과 인스턴스가 `VPLMInteg-VPLMProjection` 으로 연결됩니다.
- 반대 방향으로도 맞춥니다. 제품 구조를 고치거나 개정하면 부품 BOM 에 반영됩니다. BOM 라인은 부품이 `Preliminary`, `Review` 일 때만 추가됩니다.

## 코드로 할 때

| 하고 싶은 일 | 호출하는 것 |
| --- | --- |
| BOM 라인 추가 | [화면과 같은 서비스로 BOM 라인 추가하기](/data-model/ebom-queries#jpo-로-bom-라인-추가하기) |
| 부품 개정 | `new Part(partId).revisePart(context, null, vault, true)`. 뒤의 세 인자는 차례로 새 리비전 이름(`null` 이면 정책의 다음 순서), 새 리비전을 저장할 vault(객체를 저장하는 구역), 파일을 새 리비전으로 이어 받을지 |
| BOM 라인을 새 리비전으로 바꾸기 | `new EBOMFloat().replaceWithLatestReleased(context, 연결id)`, `replaceWithLatestRevision(context, 연결id)`. 여러 개면 `StringList` 로 전달 |
| 대용 부품 추가 | `new Part().createSubstitutePart(context, 자식id, 연결id, 대용id)` |

`Part`, `EBOMFloat` 은 `com.matrixone.apps.engineering` 에 있습니다. 엔지니어링 라이선스를 확인하므로, 배치를 실행하는 사용자에게도 라이선스가 있어야 합니다.

`DomainRelationship.connect(context, 부모, "EBOM", 자식)` 만 호출하면 아래 처리가 빠집니다.

| 빠지는 것 | 결과 |
| --- | --- |
| 찾기 번호와 수량 검사, 상태 검사의 대부분 | 화면에서는 만들 수 없는 BOM 이 생김 |
| `Find Number`, `Unit of Measure`, `TreeOrder` 채우기 | 화면에서 순서가 뒤섞이고 찾기 번호가 비어 있음 |
| 제품 구조 반영 | 부품 BOM 과 제품 구조가 서로 달라짐 |

`EBOM` 에 등록된 트리거는 이때도 실행됩니다. 순환이나 릴리스된 부모를 막는 검사는 트리거에 있어서, 서버에 등록되어 있으면 `connect` 만 호출해도 막힙니다.

다른 시스템에서 받은 BOM 을 대량으로 넣을 때처럼 이 처리를 일부러 건너뛰었다면, 빠진 값을 직접 채워야 합니다.
