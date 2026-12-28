# EBOM <Badge type="info" text="원본 분석" />

BOM(Bill of Materials, 부품 구성표)은 제품이나 조립품 하나에 **어떤 부품이 몇 개씩 들어가는지** 를 상위와 하위 단계로 나타낸 목록입니다. EBOM(Engineering BOM)은 설계한 구조대로 짠 BOM 이고, MBOM(Manufacturing BOM)은 공장에서 조립하는 순서와 공정에 맞춰 다시 짠 BOM 입니다. 이 문서에서는 MBOM 을 다루지 않습니다.

ENOVIA 는 부모와 자식의 구성 관계를 **연결** 로 저장합니다. 저장하는 구조가 두 가지이고, EBOM 이라고 부르는 것도 앱마다 다릅니다. 그래서 먼저 내가 보는 화면이 어느 쪽인지부터 가려야 합니다.

- **부품 BOM**: `Part` 와 `Part` 를 `EBOM` 관계로 연결합니다. 수량과 찾기 번호는 부품이 아니라 이 연결에 있습니다. 3DSpace 의 엔지니어링 BOM 화면, BOM 보고서, 배포 설정이 EBOM 이라고 부르는 것이 이쪽입니다. 이 문서의 EBOM 도 이쪽입니다.
- **제품 구조(Product Structure)**: `VPMReference`(화면 이름 실제 제품)와 `VPMReference` 를 `VPMInstance` 로 연결합니다. CAD 와 3D 앱에서 만드는 구조입니다. 3DSpace 화면은 제품 구조라고 부르지만, DELMIA 제조 앱은 이쪽을 EBOM 이라고 부릅니다.

두 구조는 서로 다른 데이터입니다. 짝을 맞추는 연결이 따로 있고, 한쪽 구조에만 있는 부품도 있습니다.

실제 제품(Physical Product)은 공장에서 만든 실물이 아닙니다. 3D 로 설계한 조립품과 단품을 나타내는 객체입니다.

## 한눈에 보기

**부품 BOM**

```model
Part Family @ 1,1 부품군
부모 Part @ 1,2 조립품
Part @ 2,2 부품
자식 Part @ 3,1 하위 부품
대체 Part @ 3,2 대체 부품
사양 문서 @ 3,3 문서
VPMReference @ 3,4 실제 제품
Part Family -> Part : Classified Item
부모 Part -> Part : EBOM
Part -> 자식 Part : EBOM
Part -> 대체 Part : Alternate
Part -> 사양 문서 : Part Specification
Part -> VPMReference : Part Specification
```

**부품과 실제 제품이 짝을 이룬 모습**

```model
Part @ 1,1 부모 부품
자식 Part @ 1,3 자식 부품
VPMReference @ 2,1 부모 제품
자식 VPMReference @ 2,3 자식 제품
3DShape @ 3,1 3D 형상
Drawing @ 3,2 도면
Part -> 자식 Part : EBOM
VPMReference -> 자식 VPMReference : VPMInstance
Part -> VPMReference : Part Specification
자식 Part -> 자식 VPMReference : Part Specification
VPMReference -> 3DShape : VPMRepInstance
VPMReference -> Drawing : VPMRepInstance
```

- `EBOM` 의 방향은 **부모에서 자식** 입니다. 자식은 `from[EBOM].to`, 부모는 `to[EBOM].from` 으로 읽습니다.
- `EBOM` 연결 하나를 BOM 라인이라고 부릅니다. 수량은 부품이 아니라 BOM 라인의 `Quantity` 에 있습니다.
- BOM 라인은 부품의 **특정 리비전** 을 가리킵니다. 자식을 개정해도 부모의 BOM 라인은 옛 리비전을 계속 가리킵니다 ([부모가 새 리비전을 따라가기](/data-model/ebom-actions#부모가-새-리비전을-따라가기)).
- 제품 구조에는 수량 속성이 없습니다. 같은 제품이 3개 들어가면 `VPMInstance` 연결도 3개입니다.
- 대용 부품은 `EBOM Substitute` 로 **BOM 라인에** 연결합니다. 부품에 연결하는 것이 아니어서 위 그림에 없고, `expand` 로도 나오지 않습니다 ([대체 부품과 대용 부품 보기](/data-model/ebom-queries#대체-부품과-대용-부품-보기)).
- 화면에서 `작업 중` 인 부품의 실제 상태 이름은 `Preliminary` 입니다. 쿼리에는 [실제 상태](#상태) 이름을 씁니다.

## 타입

**부품 쪽**

| 타입 | 화면 이름 | 설명 | 정책 |
| --- | --- | --- | --- |
| `Part` | 부품 | 품번으로 관리하는 조립품이나 단품. BOM 의 부모도 되고 자식도 됨 | `EC Part`, `Development Part`, `Configured Part`, `Standard Part` |
| `Mechanical Part`, `Electrical Part`, `Hardware Part` | 기계 부품, 전자 부품, 하드웨어 부품 | 부품을 분야별로 나눈 `Part` 의 하위 타입 | `Part` 와 같은 정책 |
| `Raw Material` | 원자재 | 부품을 만드는 데 쓰는 재료 | 서버에서 확인 |
| `Part Family` | 부품군 | 비슷한 부품을 모은 묶음. 품번을 자동으로 매기는 규칙도 가질 수 있음 | 서버에서 확인 |
| `Part Master` | 부품 마스터 | 한 부품의 모든 리비전을 묶는 객체 | 서버에서 확인 |

**실제 제품 쪽**

| 타입 | 화면 이름 | 설명 | 정책 |
| --- | --- | --- | --- |
| `VPMReference` | 실제 제품 (Physical Product) | 제품 구조를 이루는 조립품과 단품 | `VPLM_SMB_Definition` |
| `3DShape` | 3D 모양 | 실제 제품의 3D 형상 데이터 | `VPLM_SMB_Definition` |
| `Drawing` | 도면 | 실제 제품의 도면 데이터 | `VPLM_SMB_Definition` |
| `Alternate Reference` | 상호 교환 가능 (Interchangeability) | 실제 제품을 무엇으로 대체·대용할 수 있는지 담는 객체 | `Alternate Reference` |

- `EC Part` 는 대부분의 부품에 쓰는 일반 정책이고, `Development Part` 는 개발 단계 부품에만 쓰는 정책, `Standard Part` 는 규격품 같은 표준 부품에 쓰는 정책입니다. `Configured Part` 는 옵션이나 적용 시점에 따라 하위 구성이 달라지는 부품에 씁니다.
- `VPMInstance` 는 화면 이름이 `실제 제품 인스턴스` 라서 객체처럼 보이지만 **연결** 입니다. `print bus` 가 아니라 `print connection` 으로 읽습니다.
- 회사가 추가한 부품 타입은 보통 `Part` 의 하위 타입입니다. 맞는지는 [내 서버에서 확인하기](#내-서버에서-확인하기) 의 문장으로 봅니다.

## 관계

**부품 BOM**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `EBOM` | 부모 `Part` | 자식 `Part` | 부모에 자식이 들어간다는 구성 관계. 연결 하나가 BOM 라인 |
| `EBOM Substitute` | `EBOM` **연결** | 대용 `Part` | 대용 부품(화면 이름 '교체'). 이 BOM 라인에서만 바꿔 쓸 수 있음 |
| `EBOM History` | 부모 `Part` | 옛 리비전 `Part` | BOM 라인이 새 리비전을 가리키게 바뀌기 전의 기록 |
| `EBOM Pending` | 부모 `Part` | 자식 `Part` | 아직 확정되지 않아 보류 중인 BOM 라인. 사용처 화면이 `EBOM` 과 함께 봄 |
| `Alternate` | 주 `Part` | 대체 `Part` | 대체 부품(화면 이름 '대체'). 어느 BOM 에서나 바꿔 쓸 수 있음 |
| `Spare Part` | `Part` | 예비 `Part` | 수리나 교체에 쓰려고 따로 갖춰 두는 부품 |
| `Manufacturer Equivalent` | `Part` | 동급 `Part` | 우리 부품과 사양이 같아 그 자리에 쓸 수 있는 제조업체의 부품 |
| `Selected Equivalent` | `EBOM` **연결** | 동급 `Part` | 이 BOM 라인에 쓰기로 고른 제조업체 부품 |
| `Make From` | `Part` | `Raw Material` | 이 부품을 만드는 데 쓰는 원자재 |
| `Derived` | 원본 `Part` | 새 `Part` | 새 부품을 어느 부품에서 만들었는지 남긴 기록. 복제해서 만든 것이면 연결의 `Derived Context` 속성이 `Clone` |

**부품에 연결하는 것**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Part Specification` | `Part` | 사양 문서, `VPMReference` | 부품의 사양을 정하는 문서(도면, CAD 모델 등). 짝이 되는 실제 제품도 이 관계로 연결함 |
| `Reference Document` | `Part` | 문서 | 참고용으로 연결한 문서. 사양 문서와 별개 |
| `Classified Item` | `Part Family`, 분류 | `Part` | 부품이 속한 부품군이나 분류 항목 |

**실제 제품**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `VPMInstance` | 부모 `VPMReference` | 자식 `VPMReference` | 부모 안에 자식이 놓이는 자리 하나. 들어가는 개수만큼 있음 |
| `VPMRepInstance` | `VPMReference` | `3DShape`, `Drawing` | 제품에 연결된 3D 형상과 도면 |
| `VPLMInteg-VPLMProjection` | `EBOM` **연결** | `VPMInstance` **연결** | BOM 라인과, 그 짝이 되는 인스턴스를 연결 |

- 한쪽 끝이 객체가 아니라 연결인 관계는 `from[...]` 이 아니라 `frommid[...]`, `torel` 로 읽습니다 ([연결에 달린 연결](/schema/api/select)).
- 같은 `Part Specification` 이 문서와 제품을 모두 가리킵니다. 사양 문서만 필요하면 끝 객체의 타입으로 거릅니다.
- 실제 제품의 대체·대용은 `Alternate Reference` 객체를 거칩니다. 이 객체에서 주 품목으로 `Alternate Of`, 대체·대용 품목으로 `Alternate Item` 연결이 하나씩 나갑니다. 특정 자리에서만 쓰는 대용이면 그 자리가 [경로](/data-model/path) 로 저장됩니다.

::: tip 우리 회사의 BOM 관계가 `EBOM` 이 아닐 때
회사가 BOM 관계를 따로 만들었다면 `EBOM` 만 그 이름으로 바꿔 읽습니다. 다만 화면의 BOM 편집, float(BOM 라인을 자식의 새 리비전으로 바꾸는 기능), 실제 제품 동기화는 `EBOM` 관계를 기준으로 동작합니다. 회사가 만든 관계에는 적용되지 않을 수 있으므로, 하위 관계로 만들었는지부터 [확인](#내-서버에서-확인하기) 합니다.
:::

## 속성

**`EBOM` 연결의 속성**

| 속성 | 화면 이름 | 뜻 | 값 |
| --- | --- | --- | --- |
| `Quantity` | 수량 | 부모 하나에 들어가는 자식의 수량 | 실수. `2.0` 처럼 읽힘 |
| `Unit of Measure` | 측정 단위 | 수량의 단위 | `EA (each)`, `M (meter)`, `LITER (liter)` … |
| `Find Number` | 찾기 번호 | 부모 안에서 BOM 라인을 구별하는 품목 번호. 도면의 품목 번호와 대조할 때 씀 | 부모 안에서 겹치지 않게 검사 |
| `Reference Designator` | 참조 지정자 | 자식이 놓이는 자리마다 붙인 기호. 주로 회로 부품에 씀 | `R1,R2` 또는 `R1-R4` |
| `Component Location` | 구성요소 위치 | 자식이 들어가는 위치를 풀어 쓴 설명 | 문자열 |
| `Usage` | 사용 | 자식이 들어가는 조건. 늘 들어감, 참고용, 필요할 때, 판매 주문에 따라 | `Standard`, `Reference`, `As Required`, `Per Sales Order` … |
| `TreeOrder` | 트리 순서 | 화면 트리에 표시되는 순서. 찾기 번호와 별개 | 실수. 작은 것부터 |
| `isVPMVisible` | 물리적 협업 | 이 BOM 라인을 제품 구조에도 반영할지 | `TRUE`, `FALSE` |
| `Start Effectivity Date`, `End Effectivity Date` | 유효 시작일, 종료일 | BOM 라인이 유효한 기간 | 릴리스, float, 폐기 때 채워짐 |

인스턴스 제목과 설명도 `EBOM` 연결의 속성입니다. 속성의 실제 이름은 `print relationship 'EBOM' select attribute dump |;` 로 확인합니다.

**`Part` 의 속성**

| 속성 | 화면 이름 | 뜻 | 값 |
| --- | --- | --- | --- |
| `V_Name` | 제목 | 사람이 읽는 제목. 품번은 `name` 에 있음 | 문자열 |
| `Release Phase` | 단계 | 개발용인지 양산용인지. 정책이 `EC Part` 여도 `Development` 일 수 있음 | `Development`, `Production` … |
| `isVPMVisible` | 물리적 협업 | 짝이 되는 실제 제품과 내용을 맞추는 부품인지 | `TRUE`, `FALSE` |
| `Unit of Measure` | 측정 단위 | BOM 라인을 추가할 때 채워지는 기본 단위 | 위와 같음 |
| `Spare Part` | 예비 부품 | 수리·교체용으로만 쓰는 부품인지. `Yes` 면 BOM 의 자식으로 넣을 수 없음 | `Yes`, `No` |
| `End Item` | 최종 항목 | 판매하거나 출하하는 단위의 완제품인지 | `Yes`, `No` |

**`VPMReference` 와 `VPMInstance` 의 속성**

| 속성 | 있는 곳 | 화면 이름 | 뜻 |
| --- | --- | --- | --- |
| `PLMEntity.V_Name` | 제품 | 제목 | 사람이 읽는 이름. 겹칠 수 있음 |
| `PLMEntity.PLM_ExternalID` | 제품 | 이름 | 시스템이 붙인 이름 |
| `EnterpriseExtension.V_PartNumber` | 제품 | 품번 (Enterprise Item Number) | 회사에서 쓰는 품번. 이 확장(interface)을 적용한 제품에만 있음 |
| `PLMReference.V_versionComment` | 제품 | 리비전 코멘트 | 개정 사유 |
| `PLMInstance.PLM_ExternalID` | 인스턴스 | 인스턴스 제목 | 자리를 구별하는 이름. `MyPart.1` 처럼 자리마다 다름 |
| `PLMInstance.V_TreeOrder` | 인스턴스 | | 트리에 표시되는 순서 |

- 실제 제품의 화면 `이름` 은 `name` 이 아니라 `PLMEntity.PLM_ExternalID`, `제목` 은 `PLMEntity.V_Name` 에서 읽습니다.
- 실제 제품의 리비전은 `majorrevision` 으로 읽습니다. `A.1` 처럼 붙은 이름이 필요하면 `majorrevision`, `minorrevision` 을 함께 읽습니다 ([리비전](/schema/api/select#리비전)).

## 상태

상태의 화면 이름과 실제 이름이 다르고, 실제 이름은 정책마다 다릅니다. 화면에서 똑같이 `릴리스됨` 이어도 `Release`, `Complete`, `RELEASED` 세 가지로 저장됩니다.

**`EC Part`**

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 승급할 때의 조건과 처리 |
| --- | --- | --- | --- |
| `Preliminary` | In Work / 작업 중 | 설계 중이라 수정할 수 있음. BOM 편집은 기본 설정에서 이 상태만 됨 | 서버에서 확인 |
| `Review` | Frozen / 동결 | 수정을 멈추고 검토 중 | 서버에서 확인 |
| `Approved` | Approved / 승인됨 | 승인을 받았지만 아직 릴리스하지 않음 | [릴리스 검사](/data-model/ebom-actions#부품-릴리스), 켜 두었으면 자동 float |
| `Release` | Released / 릴리스됨 | 생산과 구매에 쓰도록 확정됨. 고치려면 보통 개정함 | 폐기 검사: 이 부품을 쓰는 부모가 있으면 막을 수 있음 |
| `Obsolete` | Obsolete / 폐기 | 더 쓰지 않음 | |

`Standard Part` 도 상태 이름이 같습니다.

**`Development Part`**

| 실제 상태 | 화면 이름 | 뜻 |
| --- | --- | --- |
| `Create` | In Work / 작업 중 | 설계 중이라 수정할 수 있음 |
| `Peer Review` | Frozen / 동결 | 수정을 멈추고 검토 중 |
| `Complete` | Released / 릴리스됨 | 개발용 부품으로 확정됨. 양산용 릴리스는 아님 |
| `Obsolete` | Obsolete / 폐기 | 더 쓰지 않음 |

**`Configured Part`**

| 실제 상태 | 화면 이름 | 뜻 |
| --- | --- | --- |
| `Preliminary` | 작업 중 | 설계 중이라 수정할 수 있음 |
| `Release` | 릴리스됨 | 생산과 구매에 쓰도록 확정됨 |
| `Superseded` | 대체됨 | 새 리비전이나 다른 부품으로 대체되어 더는 유효하지 않음 |

**`VPLM_SMB_Definition`** (실제 제품, 3D 형상, 도면)

| 실제 상태 | 화면 이름 | 바꿀 수 있는 상태 |
| --- | --- | --- |
| `PRIVATE` | Draft / 초안 | `IN_WORK` |
| `IN_WORK` | In Work / 작업 중 | `FROZEN`, `RELEASED`, `PRIVATE` |
| `FROZEN` | Frozen / 동결 | `RELEASED`, `IN_WORK` |
| `RELEASED` | Released / 릴리스됨 | `OBSOLETE` |
| `OBSOLETE` | Obsolete / 폐기 | |

- 실제 제품의 표에는 기본으로 허용된 전이만 적었습니다. 관리자가 배포 설정에서 전이를 추가할 수 있습니다. 표와 다르게 동작하면 [서버의 정책](#내-서버에서-확인하기) 을 봅니다.
- 양산 부품과 개발 부품이 섞인 BOM 에서 `current == 'Release'` 만 쓰면 `Complete` 인 개발 부품이 빠집니다. `(current == 'Release' || current == 'Complete')` 로 씁니다.
- 관리자가 화면 이름을 바꿀 수 있습니다. 화면 이름이 이 표와 다르면 [정책의 상태](#내-서버에서-확인하기) 를 직접 봅니다.

## 설정

**properties**. 서버의 `emxBOMPartManagement.properties` 파일에 있는 키입니다. 키는 `emxBOMPartManagement.` 으로 시작하며, 표에는 이 앞부분을 빼고 적었습니다. 파일을 고치는 방법은 [시스템 설정](/properties/system-settings) 에 있습니다.

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `ECPart.AllowApply` | `state_Preliminary` | BOM 을 고칠 수 있는 부모의 상태 |
| `AllowUnReleasedRevs` | `true` | 릴리스되지 않은 리비전도 자식으로 넣을 수 있음 |
| `FindNumberUnique` | `true` | 부모 안에서 찾기 번호가 겹치면 막음 |
| `StructureBrowser.FNIncrement` | `1` | 찾기 번호를 자동으로 매길 때의 간격 |
| `ReferenceDesignatorUnique` | `true` | 참조 지정자가 겹치면 화면에서 막음 |
| `ReferenceDesignatorQtyValidation` | `true` | 참조 지정자 개수와 수량이 같아야 함 |
| `ReplaceBOM.Derived` | `false` | BOM 라인의 부품을 바꿀 때 `Derived` 연결도 만듦 <Badge type="danger" text="검증 필요" /> |
| `Check.PartVersion` | `FALSE` | 이전 리비전을 리비전 순서(`previous`) 대신 `Part Version` 관계에서 찾음 |
| `type_Part.FindNumberRequired` | `true` | 찾기 번호를 반드시 넣어야 함. **이 키만 앞부분 없이** 그대로 씀. 타입마다 다름(`type_ElectricalPart` 는 `false`) |

`emxEngineeringCentral.properties` 의 `emxEngineeringCentral.BillOfMaterials.CustomAttributes` 에 속성의 [심볼릭 이름](/schema/#심볼릭-이름)(예: `attribute_MyColor`)을 넣으면, BOM 화면의 Apply 가 그 속성도 저장합니다.

**배포 설정 화면(Data Setup)에서 바꾸는 값.** 서버 DB 에 저장됩니다. 화면에 나오는 영어 이름 그대로 적었습니다.

| 값 | 기본값 | 뜻 |
| --- | --- | --- |
| Un-Configured EBOM Model | Quantity Mode | 수량이 3 일 때 Quantity Mode 는 BOM 라인 하나로, Instance Mode 는 단위가 `EA (each)` 면 BOM 라인 세 개로 저장 |
| EBOM Quantity Rollup based on Find Number | 꺼짐 | 합쳐 보기에서 찾기 번호가 다르면 행을 나눔 |
| Automatic Float of EBOM to Latest released | 꺼짐 | 자식의 새 리비전을 릴리스하면 부모의 BOM 라인을 그 리비전으로 바꿈 |
| Enable Collaboration for EBOM-Product Structure | 켜짐 | 부품 BOM 과 제품 구조를 맞추는 기능 전체. 끄면 아래 셋도 쓰이지 않음 |
| Automatic Update from EBOM to Product Structure | 켜짐 | 부품 BOM 을 고치면 제품 구조에도 바로 반영 |
| Automatic EBOM update on Design Freeze/Release | 켜짐 | 실제 제품을 동결하거나 릴리스할 때 부품 BOM 도 맞춤 |
| Skip Collaboration for Released EBOM and Design | 켜짐 | 이미 릴리스된 부품과 제품의 하위 구조는 맞추지 않음 |

## 내 서버에서 확인하기

**우리 부품 타입과 BOM 관계.** 첫째 문장은 `Part` 의 하위 타입, 둘째는 `EBOM` 의 하위 관계, 셋째는 양쪽에 올 수 있는 타입과 속성을 보여 줍니다.

```text
print type 'Part' select derivative dump |;
print relationship 'EBOM' select derivative dump |;
print relationship 'EBOM' select fromtype totype attribute;
```

**개정할 때 BOM 라인을 어떻게 처리하는지.** `select` 없이 출력하면 `from` 과 `to` 마다 `revision` 행이 나옵니다. `from` 쪽은 부모를, `to` 쪽은 자식을 개정할 때의 규칙입니다 ([값의 뜻](/schema/api/admin-schema#relationship)).

```text
print relationship 'EBOM';
```

**부품에 쓸 수 있는 정책과 상태, 상태에 등록된 트리거.**

```text
print type 'Part' select policy dump |;
print policy 'EC Part' select state dump |;
print policy 'EC Part' select state[Approved].trigger dump |;
print relationship 'EBOM' select trigger dump |;
```

**BOM 모드.** `QuantityMode` 나 `InstanceMode` 가 나옵니다. 비어 있으면 바꾼 적이 없는 것입니다.

```text
print command 'ENCParameterization' select setting[UnconfiguredBOMModeSelectedValue].value dump;
```

**자동 float 가 켜져 있는지.** `Active` 면 켜진 것, `Inactive` 면 꺼진 것입니다.

```text
print bus 'eService Trigger Program Parameters' 'PolicyECPartStateApprovedPromoteAction' 'FloatEBOMToEnd' select current dump;
```

**한 부품에 연결된 것 모두 보기.** 이름을 모르는 관계까지 한 단계만 봅니다.

```text
expand bus 1234.5678.9012.3456 limit 100;
```
