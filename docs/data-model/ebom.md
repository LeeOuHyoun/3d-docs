# EBOM <Badge type="info" text="원본 분석" />

EBOM 은 설계 기준의 BOM (Engineering BOM) 입니다. 생산 기준의 MBOM 과는 다르며, 이 문서에서는 MBOM 을 다루지 않습니다.

BOM 은 "부모 부품에 자식 부품이 몇 개 들어간다" 를 **연결** 로 저장한 것입니다. 수량과 찾기 번호는 부품이 아니라 그 연결에 있습니다. 저장하는 방식이 두 가지라서, 먼저 내가 보는 화면이 어느 쪽인지부터 가려야 합니다.

- **부품 BOM**: `Part` 와 `Part` 를 `EBOM` 관계로 잇습니다. 엔지니어링 BOM 화면이 쓰는 쪽입니다.
- **실제 제품 구조**: `VPMReference` 와 `VPMReference` 를 `VPMInstance` 로 잇습니다. CAD 와 3D 앱이 쓰는 쪽입니다.

둘은 서로 다른 데이터입니다. 짝을 맞추는 연결이 따로 있을 뿐, 한쪽만 있는 부품도 있습니다.

## 한눈에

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
자식 제품 @ 2,3 VPMReference
3DShape @ 3,1 3D 모양
Drawing @ 3,2 도면
Part -> 자식 Part : EBOM
VPMReference -> 자식 제품 : VPMInstance
Part -> VPMReference : Part Specification
자식 Part -> 자식 제품 : Part Specification
VPMReference -> 3DShape : VPMRepInstance
VPMReference -> Drawing : VPMRepInstance
```

- `EBOM` 은 **부모에서 자식으로** 갑니다. 자식은 `from[EBOM].to`, 부모는 `to[EBOM].from` 입니다.
- 수량은 `EBOM` 연결의 `Quantity` 입니다. 부품에는 수량이 없습니다.
- 연결은 **부품의 리비전 하나하나** 에 걸립니다. 자식을 개정해도 부모의 줄은 저절로 새 리비전으로 옮겨 가지 않습니다 ([부모가 새 리비전을 따라가기](/data-model/ebom-actions#부모가-새-리비전을-따라가기)).
- 실제 제품에는 수량 속성이 없습니다. 같은 부품이 3개면 `VPMInstance` 연결이 3개입니다.
- 대용 부품(`EBOM Substitute`)은 부품이 아니라 **BOM 줄(연결)에** 달립니다. 그림에 없는 까닭이고, `expand` 로도 안 나옵니다 ([대체와 대용 보기](/data-model/ebom-queries#대체와-대용-보기)).
- 화면에서 `작업 중` 인 부품의 실제 상태 이름은 `Preliminary` 입니다. 쿼리에는 [실제 상태](#상태) 를 씁니다.

## 타입

**부품 쪽**

| 타입 | 화면 이름 | 무엇인가 | 정책 |
| --- | --- | --- | --- |
| `Part` | 부품 | 설계 부품. BOM 의 부모이자 자식 | `EC Part`, `Development Part`, `Configured Part`, `Standard Part` |
| `Mechanical Part`, `Electrical Part`, `Hardware Part` | 기계 부품, 전자 부품, 하드웨어 부품 | `Part` 의 하위 타입 | `Part` 와 같은 정책 |
| `Raw Material` | 원자재 | 부품을 만드는 재료 | 서버에서 확인 |
| `Part Family` | 부품군 | 부품을 묶는 분류 | 서버에서 확인 |
| `Part Master` | 부품 마스터 | 부품의 리비전을 묶는 객체 | 서버에서 확인 |

**실제 제품 쪽**

| 타입 | 화면 이름 | 무엇인가 | 정책 |
| --- | --- | --- | --- |
| `VPMReference` | 실제 제품 (Physical Product) | CAD 의 제품. 조립품과 단품 모두 | `VPLM_SMB_Definition` |
| `3DShape` | 3D 모양 | 제품에 붙는 형상 | `VPLM_SMB_Definition` |
| `Drawing` | 도면 | 제품에 붙는 도면 | `VPLM_SMB_Definition` |
| `Alternate Reference` | 상호 교환 가능 (Interchangeability) | 실제 제품의 대체·대용을 나타내는 객체 | `Alternate Reference` |

- `VPMInstance` 도 `실제 제품 인스턴스` 라는 이름이 있지만 객체가 아니라 **연결** 입니다. `print bus` 가 아니라 `print connection` 으로 읽습니다.
- 회사가 만든 부품 타입은 보통 `Part` 의 하위 타입입니다. 그런지는 [내 서버에서 확인하기](#내-서버에서-확인하기) 로 봅니다.

## 관계

**부품 BOM**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `EBOM` | 부모 `Part` | 자식 `Part` | BOM 한 줄 |
| `EBOM Substitute` | `EBOM` **연결** | 대용 `Part` | 이 줄에서만 바꿔 쓸 수 있는 부품 |
| `EBOM History` | 부모 `Part` | 옛 리비전 `Part` | 줄이 새 리비전으로 옮겨 가기 전의 모습 |
| `EBOM Pending` | 부모 `Part` | 자식 `Part` | 보류 중인 줄. 쓰인 곳 화면이 `EBOM` 과 함께 봄 |
| `Alternate` | 주 `Part` | 대체 `Part` | 어느 BOM 에서나 바꿔 쓸 수 있는 부품 |
| `Spare Part` | `Part` | 예비 `Part` | 예비 부품 |
| `Manufacturer Equivalent` | `Part` | 동급 `Part` | 제조업체의 같은 부품 |
| `Selected Equivalent` | `EBOM` **연결** | 동급 `Part` | 이 줄에서 고른 제조업체 부품 |
| `Make From` | `Part` | `Raw Material` | 만드는 재료 |
| `Derived` | 원본 `Part` | 새 `Part` | 복제해서 만든 부품. 까닭은 `Derived Context` 속성 |

**부품에 붙는 것**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `Part Specification` | `Part` | 사양 문서, `VPMReference` | 사양 문서. 짝이 되는 실제 제품도 이 관계로 이음 |
| `Reference Document` | `Part` | 문서 | 참고 문서 |
| `Classified Item` | `Part Family`, 분류 | `Part` | 부품이 든 부품군과 분류 |

**실제 제품**

| 관계 | 시작(from) | 끝(to) | 뜻 |
| --- | --- | --- | --- |
| `VPMInstance` | 부모 `VPMReference` | 자식 `VPMReference` | 부모 안의 자리 하나. 개수만큼 있음 |
| `VPMRepInstance` | `VPMReference` | `3DShape`, `Drawing` | 제품에 붙은 형상과 도면 |
| `VPLMInteg-VPLMProjection` | `EBOM` **연결** | `VPMInstance` **연결** | BOM 줄과 인스턴스의 짝 |

- 끝이 연결인 관계는 `from[...]` 이 아니라 `frommid[...]`, `torel` 로 읽습니다 ([연결에 달린 연결](/schema/api/select)).
- 같은 `Part Specification` 이 문서와 제품을 모두 가리키므로, 사양 문서만 뽑을 때는 끝의 타입을 가립니다.
- 실제 제품의 대체·대용은 `Alternate Reference` 객체를 거칩니다. 이 객체에서 주 품목과 대체 품목으로 관계가 하나씩 나갑니다. 특정 자리에서만 쓰는 대용이면 그 자리가 [경로](/data-model/path) 로 저장됩니다.

::: tip 우리 회사의 BOM 관계가 `EBOM` 이 아닐 때
회사가 BOM 관계를 따로 만들었다면 `EBOM` 만 그 이름으로 바꿔 읽습니다. 다만 화면의 BOM 편집, float, 실제 제품 동기화는 `EBOM` 을 보고 움직이므로 회사 관계에는 저절로 적용되지 않을 수 있습니다. 하위 관계로 만들었는지부터 [확인](#내-서버에서-확인하기) 합니다.
:::

## 속성

**`EBOM` 연결의 속성**

| 속성 | 화면 이름 | 뜻 | 값 |
| --- | --- | --- | --- |
| `Quantity` | 수량 | 부모 하나에 들어가는 수 | 실수. `2.0` 처럼 읽힘 |
| `Unit of Measure` | 측정 단위 | 수량의 단위 | `EA (each)`, `M (meter)`, `LITER (liter)` … |
| `Find Number` | 찾기 번호 | BOM 줄 번호 | 부모 안에서 겹치지 않게 검사 |
| `Reference Designator` | 참조 지정자 | 놓이는 자리 | `R1,R2` 또는 `R1-R4` |
| `Component Location` | 구성요소 위치 | 위치 설명 | 글 |
| `Usage` | 사용 | 쓰는 방식 | `Standard`, `Reference`, `As Required`, `Per Sales Order` … |
| `TreeOrder` | 트리 순서 | 화면에 보이는 차례 | 실수. 작은 것부터 |
| `isVPMVisible` | 물리적 협업 | 이 줄을 실제 제품과 맞출지 | `TRUE`, `FALSE` |
| `Start Effectivity Date`, `End Effectivity Date` | 유효 시작일, 종료일 | 줄이 유효한 기간 | 릴리스, float 때 채워짐 |

인스턴스 제목과 설명도 `EBOM` 연결에 있습니다. 실제 이름은 `print relationship 'EBOM' select attribute dump |;` 로 봅니다.

**`Part` 의 속성**

| 속성 | 화면 이름 | 뜻 | 값 |
| --- | --- | --- | --- |
| `V_Name` | 제목 | 부품의 제목. `name` 은 품번 | 글 |
| `Release Phase` | 단계 | 개발용인지 양산용인지. 정책이 `EC Part` 여도 `Development` 일 수 있음 | `Development`, `Production` … |
| `isVPMVisible` | 물리적 협업 | 실제 제품과 맞추는 부품인지 | `TRUE`, `FALSE` |
| `Unit of Measure` | 측정 단위 | 줄을 더할 때 기본 단위 | 위와 같음 |
| `Spare Part` | 예비 부품 | 예비 부품인지. `Yes` 면 BOM 자식으로 못 넣음 | `Yes`, `No` |
| `End Item` | 최종 항목 | 최종 품목인지 | `Yes`, `No` |

**`VPMReference` 와 `VPMInstance` 의 속성**

| 속성 | 있는 곳 | 화면 이름 | 뜻 |
| --- | --- | --- | --- |
| `PLMEntity.V_Name` | 제품 | 제목 | 사람이 읽는 이름. 겹칠 수 있음 |
| `PLMEntity.PLM_ExternalID` | 제품 | 이름 | 시스템이 붙인 이름 |
| `EnterpriseExtension.V_PartNumber` | 제품 | 품번 (Enterprise Item Number) | 품번. 확장이 붙은 제품에만 있음 |
| `PLMReference.V_versionComment` | 제품 | 리비전 코멘트 | 개정 까닭 |
| `PLMInstance.PLM_ExternalID` | 인스턴스 | 인스턴스 제목 | `MyPart.1` 처럼 자리마다 다름 |
| `PLMInstance.V_TreeOrder` | 인스턴스 | | 트리에 보이는 차례 |

- 실제 제품의 화면 `이름` 은 `name` 이 아니라 `PLMEntity.PLM_ExternalID`, `제목` 은 `PLMEntity.V_Name` 에서 읽습니다.
- 실제 제품의 리비전은 `majorrevision` 으로 읽습니다. `A.1` 처럼 붙은 이름이 필요하면 `majorrevision`, `minorrevision` 을 함께 읽습니다 ([리비전](/schema/api/select#리비전)).

## 상태

화면 이름과 실제 이름이 정책마다 다릅니다. 같은 `릴리스됨` 이 `Release`, `Complete`, `RELEASED` 세 가지로 저장됩니다.

**`EC Part`**

| 실제 상태 | 화면 이름 | 뜻 | 다음 상태로 갈 때 도는 것 |
| --- | --- | --- | --- |
| `Preliminary` | In Work / 작업 중 | 고칠 수 있음. BOM 편집은 기본으로 이 상태만 | 서버에서 확인 |
| `Review` | Frozen / 동결 | 검토 중 | 서버에서 확인 |
| `Approved` | Approved / 승인됨 | 릴리스 직전 | [릴리스 검사](/data-model/ebom-actions#부품-릴리스), 켜 두었으면 자동 float |
| `Release` | Released / 릴리스됨 | 쓸 수 있음 | 폐기 검사: 쓰는 부모가 있으면 막을 수 있음 |
| `Obsolete` | Obsolete / 폐기 | 더 쓰지 않음 | |

`Standard Part` 도 상태 이름이 같습니다.

**`Development Part`**

| 실제 상태 | 화면 이름 | 뜻 |
| --- | --- | --- |
| `Create` | In Work / 작업 중 | 고칠 수 있음 |
| `Peer Review` | Frozen / 동결 | 검토 중 |
| `Complete` | Released / 릴리스됨 | 개발용으로 끝남 |
| `Obsolete` | Obsolete / 폐기 | 더 쓰지 않음 |

**`Configured Part`**

| 실제 상태 | 화면 이름 | 뜻 |
| --- | --- | --- |
| `Preliminary` | 작업 중 | 고칠 수 있음 |
| `Release` | 릴리스됨 | 쓸 수 있음 |
| `Superseded` | 대체됨 | 다른 것으로 바뀜 |

**`VPLM_SMB_Definition`** (실제 제품, 3D 모양, 도면)

| 실제 상태 | 화면 이름 | 갈 수 있는 상태 |
| --- | --- | --- |
| `PRIVATE` | Draft / 초안 | `IN_WORK` |
| `IN_WORK` | In Work / 작업 중 | `FROZEN`, `RELEASED`, `PRIVATE` |
| `FROZEN` | Frozen / 동결 | `RELEASED`, `IN_WORK` |
| `RELEASED` | Released / 릴리스됨 | `OBSOLETE` |
| `OBSOLETE` | Obsolete / 폐기 | |

- 실제 제품의 표에는 기본으로 열려 있는 길만 적었습니다. 관리자가 배포 설정에서 길을 더할 수 있으므로, 다르게 움직이면 [서버의 정책](#내-서버에서-확인하기) 을 봅니다.
- 부품이 섞인 BOM 에서 `current == 'Release'` 만 쓰면 `Complete` 인 개발 부품이 빠집니다. `(current == 'Release' || current == 'Complete')` 로 씁니다.
- 관리자가 화면 이름을 바꿀 수 있으므로, 이름이 다르면 [정책의 상태](#내-서버에서-확인하기) 를 직접 봅니다.

## 설정

**properties**. `emxBOMPartManagement.` 으로 시작하는 키입니다. 앞부분은 줄여 적었습니다.

| 키 | 기본값 | 뜻 |
| --- | --- | --- |
| `ECPart.AllowApply` | `state_Preliminary` | BOM 을 고칠 수 있는 부모의 상태 |
| `AllowUnReleasedRevs` | `true` | 릴리스 안 된 자식을 붙일 수 있음 |
| `FindNumberUnique` | `true` | 부모 안에서 찾기 번호가 겹치면 막음 |
| `StructureBrowser.FNIncrement` | `1` | 찾기 번호를 자동으로 매길 때의 간격 |
| `ReferenceDesignatorUnique` | `true` | 참조 지정자가 겹치면 화면에서 막음 |
| `ReferenceDesignatorQtyValidation` | `true` | 참조 지정자 개수와 수량이 같아야 함 |
| `ReplaceBOM.Derived` | `false` | 줄을 바꿀 때 `Derived` 연결도 만듦 <Badge type="danger" text="검증 필요" /> |
| `Check.PartVersion` | `FALSE` | 이전 리비전을 `Part Version` 관계에서 찾음 |
| `type_Part.FindNumberRequired` | `true` | 찾기 번호가 꼭 있어야 함. **이 키만 앞부분 없이** 그대로 씀. 타입마다 다름(`type_ElectricalPart` 는 `false`) |

`emxEngineeringCentral.BillOfMaterials.CustomAttributes` 에 속성의 심볼릭 이름을 넣으면, BOM 화면의 Apply 가 그 속성도 저장합니다.

**배포 설정 화면(Data Setup)에서 바꾸는 값.** 서버 DB 에 저장됩니다. 화면에 나오는 영어 이름 그대로 적었습니다.

| 값 | 기본값 | 뜻 |
| --- | --- | --- |
| Un-Configured EBOM Model | Quantity Mode | Quantity Mode 는 수량 3 을 한 줄로, Instance Mode 는 단위가 `EA (each)` 면 세 줄로 저장 |
| EBOM Quantity Rollup based on Find Number | 꺼짐 | 합쳐 보기에서 찾기 번호가 다르면 줄을 나눔 |
| Automatic Float of EBOM to Latest released | 꺼짐 | 자식을 릴리스하면 부모의 줄을 새 리비전으로 옮김 |
| Enable Collaboration for EBOM-Product Structure | 켜짐 | 부품 BOM 과 제품 구조를 맞추는 기능 전체. 끄면 아래 셋도 쓰이지 않음 |
| Automatic Update from EBOM to Product Structure | 켜짐 | BOM 을 고치면 실제 제품에도 바로 반영 |
| Automatic EBOM update on Design Freeze/Release | 켜짐 | 실제 제품을 동결, 릴리스할 때 부품 쪽과 맞춤 |
| Skip Collaboration for Released EBOM and Design | 켜짐 | 이미 릴리스된 부품과 제품의 아래는 맞추지 않음 |

## 내 서버에서 확인하기

**우리 부품 타입과 BOM 관계.** 첫째는 `Part` 의 하위 타입, 둘째는 `EBOM` 의 하위 관계, 셋째는 양쪽에 올 수 있는 타입과 속성입니다.

```text
print type 'Part' select derivative dump |;
print relationship 'EBOM' select derivative dump |;
print relationship 'EBOM' select fromtype totype attribute;
```

**개정하면 BOM 줄이 어떻게 되나.** `select` 없이 읽으면 `from` 과 `to` 마다 `revision` 줄이 나옵니다. `from` 쪽은 부모를, `to` 쪽은 자식을 개정할 때의 규칙입니다 ([값의 뜻](/schema/api/admin-schema#relationship)).

```text
print relationship 'EBOM';
```

**부품에 쓸 수 있는 정책과 상태, 상태에 걸린 트리거.**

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

**자동 float 가 켜져 있나.** `Active` 면 켜진 것, `Inactive` 면 꺼진 것입니다.

```text
print bus 'eService Trigger Program Parameters' 'PolicyECPartStateApprovedPromoteAction' 'FloatEBOMToEnd' select current dump;
```

**한 부품에 무엇이 붙어 있나.** 이름을 모르는 관계까지 한 단계만 봅니다.

```text
expand bus 1234.5678.9012.3456 limit 100;
```
