# 파일 다루기 (체크인, 체크아웃) <Badge type="info" text="원본 분석" />

파일을 객체에 넣는 것을 **체크인**, 꺼내는 것을 **체크아웃** 이라고 합니다. 파일을 어디에 보관하는지, 화면에서 OOTB 창을 여는 방법, JPO 에서 직접 넣고 꺼내는 방법을 정리했습니다.

샘플: [XX_MyPartFile_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/XX_MyPartFile_mxJPO.java)

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 화면에 파일 올리기 단추를 달고 싶다 | [올리기 창 열기](#올리기-창-열기) |
| 화면에서 파일을 내려받게 하고 싶다 | [내려받기](#내려받기) |
| 문서의 파일 목록을 표로 보여 주고 싶다 | [파일 목록](#파일-목록) |
| 서버에서 만든 파일을 문서에 넣고 싶다 | [문서에 넣기](#문서에-넣기) |
| 문서가 아닌 객체에 파일을 넣고 싶다 | [문서가 아닌 객체에 넣기](#문서가-아닌-객체에-넣기) |
| 서버에서 파일 내용을 읽고 싶다 | [꺼내 읽기](#꺼내-읽기) |
| 위젯에서 올리고 내려받고 싶다 | [문서 REST](/rest-api/documents#파일-올리기-3-단계) |

## 파일은 어디에 있나

파일 내용은 데이터베이스가 아니라 **store** 에 있고, 객체는 "어느 포맷에 어떤 이름의 파일이 있다" 는 정보만 가집니다.

| 이름 | 뜻 | 정하는 곳 |
| --- | --- | --- |
| store | 파일을 보관하는 저장소 | policy 의 `store`. 체크인할 때 따로 줄 수도 있음 |
| format | 객체 안에서 파일을 나누는 칸. `generic` 이 기본 | policy 의 `format` 목록 |
| 파일 | 포맷 안의 파일. 이름으로 구분 | 체크인 |

파일을 넣을 객체의 policy 에는 `store` 와 `format` 을 적어 둡니다. [policy 정의](/schema/policy)

## 문서 객체와 버전 객체

`DOCUMENTS` 계열 type(`Document` 와 그 하위)은 파일마다 **버전 객체** 를 따로 만들어 이력을 남깁니다. 화면에 보이는 문서가 문서 객체(master)입니다.

```text
문서 객체  Document 'DOC-0001'          지금 파일 a.pdf, b.pdf
 ├ Active Version → 버전 객체 (Title = a.pdf, revision 3)   이전 revision 2, 1 에 예전 파일
 └ Active Version → 버전 객체 (Title = b.pdf, revision 1)
```

| 항목 | 있는 곳 |
| --- | --- |
| 지금 파일 | 문서 객체. 문서의 `Move Files To Version` 속성이 `True` 면 버전 객체 |
| 예전 파일 | 버전 객체의 이전 revision |
| 파일 이름 | 버전 객체의 `Title` 속성 |
| 잠금 | 문서가 아니라 **버전 객체**. 그래서 파일마다 따로 잠김 |
| 올린 이유 | 버전 객체의 `Checkin Reason` 속성 |

위 표의 속성 이름은 심볼릭 이름 `attribute_MoveFilesToVersion`, `attribute_CheckinReason` 으로 찾습니다.

파일을 다시 올리면 OOTB(`CommonDocument.reviseVersion`)가 이렇게 처리합니다.

1. 같은 이름(`Title`)의 버전 객체가 없으면 새로 만들어 `Active Version`, `Latest Version` 으로 연결합니다.
2. 있으면 **내가 잠근 파일인지** 봅니다. 올리기 창은 아니면 오류를 냅니다. JPO 에서 `checkinBus` 를 바로 부르면 오류 없이 버전만 만들지 않습니다.
3. 문서에 있던 예전 파일을 지금 버전 객체로 옮기고 잠금을 풉니다.
4. 버전 객체를 revise 해서 새 버전으로 연결합니다.

`DOCUMENTS` 계열이 아닌 type(예: `MyPart`)에는 버전이 없습니다. 파일을 객체에 바로 넣고, 잠금도 객체 하나에 걸립니다. type 에 `DISALLOW_VERSIONING` property 가 `true` 여도 같습니다.

문서에 달린 관계와 상태는 [문서](/data-model/document), 개정, 복사, 지우기까지 단추마다 바뀌는 것은 [문서: 단추를 누르면](/data-model/document-actions) 에 있습니다.

## 화면에서 열기

### 올리기 창 열기

OOTB JSP `emxCommonDocumentPreCheckin.jsp` 를 command 로 엽니다. 창, 파일 전송, 버전 처리까지 OOTB 가 합니다.

문서 상세 화면에 "파일 추가" 를 다는 command:

```text
add command 'XX_MyDocumentAddFiles'
    label 'emxXXMyApp.Command.AddFiles'
    href  '${COMPONENT_DIR}/emxCommonDocumentPreCheckin.jsp?objectAction=checkin&showComments=true'
    setting 'Registered Suite' 'XXMyApp'
    setting 'Target Location'  'popup'
    setting 'Access Program'   'emxCommonDocument'
    setting 'Access Function'  'hasDocumentAddFilesAccess'
;
```

MyPart 화면에서 문서를 새로 만들어 파일까지 넣고 연결하는 `href`:

```text
${COMPONENT_DIR}/emxCommonDocumentPreCheckin.jsp?objectAction=create&defaultType=type_MyDocument&parentRelName=relationship_MyPartDocument
```

`create` 계열은 화면의 `objectId` 를 `parentId`(연결할 부모)로 씁니다. 다른 부모를 원하면 `parentId` 를 직접 줍니다.

| `objectAction` | 하는 일 |
| --- | --- |
| `create` | 문서 정보 입력 → 파일 선택, 두 단계. 문서 하나에 파일 여러 개 |
| `createMasterPerFile` | 파일 선택 한 단계. 파일마다 문서를 하나씩 만듦 |
| `checkin` | 이 문서에 파일 추가 |
| `update` | 이 문서에서 내가 잠근 파일을 새 버전으로 올림 |
| `updateHolder` | 이 객체에 연결된 문서들에서 내가 잠근 파일을 한꺼번에 올림 |
| 그 밖의 값, `objectId` 있음 | 버전 없이 이 객체에 바로 넣음. 문서가 아닌 객체용 |

| 자주 쓰는 파라미터 | 값 | 안 주면 |
| --- | --- | --- |
| `showComments`, `showDescription`, `showTitle` | `true`, `false`, `required` | `true` |
| `showFormat` | `true`, `false`, `required`, `readonly` | `true` |
| `noOfFiles` | 파일 칸 수 | `emxComponents.MultiFileUpload.NoOfFiles` 설정 |
| `defaultType` | 만들 문서 type 의 심볼릭 이름 | `Document` |
| `parentRelName` | 부모와 잇는 관계의 심볼릭 이름 | `Reference Document` |
| `store` | store 의 심볼릭 이름 (`store_STORE`) | 사용자 회사의 store, 없으면 policy 의 store |
| `appDir`, `appProcessPage` | 끝난 뒤 부를 JSP 의 폴더, 파일 이름 | 연 화면을 새로 고침 |
| `JPOName` | 저장을 맡을 JPO. `emxCommonDocument` 를 상속해야 함 | `emxCommonDocument` |

::: tip 올리기 전후에 내 처리를 넣으려면
`emxCommonDocument` 를 상속한 JPO 를 만들어 `JPOName` 으로 넘기고 `preCheckin`, `postCheckin` 을 덮어씁니다. 둘 다 저장과 같은 트랜잭션 안에서 불리므로 예외를 던지면 올리기도 취소됩니다. 어느 길로 올리든 지켜야 할 규칙이면 JPO 상속 대신 [Checkin 트리거](/trigger/#이벤트) 에 둡니다.
:::

### 내려받기

목록 화면의 링크에서는 OOTB 함수 `callCheckout` 을 부르는 것이 가장 짧습니다 (`emxUICore.js`).

```text
javascript:callCheckout('문서id', 'download', 'a.pdf', 'generic')
```

| 두 번째 인자 | 하는 일 |
| --- | --- |
| `download` | 내려받기만 함 |
| `checkout` | 내려받고 파일을 잠금. 고쳐서 다시 올릴 때 |
| `view` | 첨부가 아니라 브라우저에서 열리도록 보냄 |

이 함수는 `emxCommonDocumentPreCheckout.jsp` 로 값을 보냅니다. command 로 달 때는 이 JSP 를 바로 적습니다. 파일 이름을 빼면 문서의 파일 전부입니다.

```text
href '${COMPONENT_DIR}/emxCommonDocumentPreCheckout.jsp?action=download'
```

command 의 `Target Location` 은 `popup` 으로 둡니다. 끝나면 창이 스스로 닫히는 것으로 보입니다. <Badge type="danger" text="검증 필요" />

### 잠그기, 풀기

`emxCommonDocumentLock.jsp`, `emxCommonDocumentUnlock.jsp` 는 받은 id 를 **그대로** 잠그고 풉니다. 파일을 잠그려면 문서 id 가 아니라 버전 객체 id 를 넘깁니다. 둘 다 CSRF 토큰을 검사하므로 링크가 아니라 `submitWithCSRF(url, frame)` 으로 부릅니다.

### 단추 보이기 조건

command 의 `Access Program` 에 `emxCommonDocument`, `Access Function` 에 아래 이름을 넣습니다. 모두 문서 객체(master)에서만 `true` 입니다(`hasDocumentDownloadAccess` 제외).

| Access Function | 보이는 때 |
| --- | --- |
| `hasDocumentAddFilesAccess` | checkin, checkout 권한과 라이선스가 있음 |
| `hasDocumentCheckinAccess` | 위 권한이 있고, **내가 잠근 파일** 이 있음 |
| `hasDocumentCheckOutAccess` | 위 권한이 있고, 잠기지 않은 파일이 있음 |
| `hasDocumentDownloadAccess` | checkout 권한이 있고 파일이 있음 |

올리기, 체크아웃 세 가지는 문서의 `Suspend Versioning` 속성이 `True` 면 숨습니다.

## JPO 에서 다루기

JPO 는 서버에서 돌기 때문에 파일도 **서버의 작업 폴더**(`context.createWorkspace()`)를 거칩니다. 사용자 PC 의 경로는 쓸 수 없습니다.

### 파일 목록

문서의 `Active Version` 을 따라가면 파일 하나가 한 행으로 나옵니다. 그대로 table 의 `program` 으로 쓸 수 있습니다.

<<< @/../JPOSample/XX_MyPartFile_mxJPO.java#list{java}

버전이 없는 객체는 `obj.getAllFormatFiles(context)` 로 읽습니다. [getAllFormatFiles](/jpo/api/domain-object#getallformatfiles)

### 문서에 넣기

작업 폴더에 파일을 쓴 뒤 OOTB `emxCommonDocument` 의 `checkinBus` 를 부릅니다. 버전 객체를 만들고 연결하는 일을 대신해 줍니다.

<<< @/../JPOSample/XX_MyPartFile_mxJPO.java#checkin{java}

| 인자 | 값 |
| --- | --- |
| `args[0]` | 문서 객체 id |
| `args[1]`, `args[2]` | 서버 폴더, 파일 이름 |
| `args[3]`, `args[4]` | 포맷, store. 비우면 예외 |
| `args[5]` | 넣은 뒤 객체의 잠금을 풀지. `true` / `false` |
| `args[6]` | `server` |
| `args[7]` | 올린 이유 |

같은 이름의 파일이 이미 있으면 **먼저 잠가야** 새 버전으로 들어갑니다. 잠그지 않으면 오류도 없이 문서의 파일만 바뀌고 예전 버전이 남지 않습니다. 넣고 나면 새 버전은 잠기지 않은 상태입니다.

<<< @/../JPOSample/XX_MyPartFile_mxJPO.java#lock{java}

### 문서가 아닌 객체에 넣기

버전이 필요 없으면 `checkinFromServer` 로 객체에 바로 넣습니다. 파일은 작업 폴더에 있어야 하고 이름만 넘깁니다.

<<< @/../JPOSample/XX_MyPartFile_mxJPO.java#plain{java}

`true, true` 는 차례로 "넣은 뒤 잠금 풀기", "기존 파일을 두고 더하기" 입니다. 두 번째를 `false` 로 주면 **그 포맷의 기존 파일을 바꿉니다**. [checkinFromServer](/jpo/api/domain-object#checkinfromserver)

::: warning 문서 객체에 checkinFromServer 를 바로 쓰지 않습니다
파일은 들어가지만 버전 객체가 생기지 않습니다. 옛 화면의 파일 목록은 버전 객체를 보고 그리므로 올린 파일이 나오지 않습니다. 새 화면(위젯)도 버전 객체가 하나라도 있는 문서면 그 파일을 빼고 보여 줍니다. 문서에는 위의 `checkinBus` 를 씁니다.
:::

### 꺼내 읽기

<<< @/../JPOSample/XX_MyPartFile_mxJPO.java#checkout{java}

- `checkoutFiles` 의 두 번째 인자는 잠글지입니다. 읽기만 하면 `false` 로 둡니다.
- 예전 버전의 파일은 그 버전 객체 id 로 꺼냅니다. `Move Files To Version` 이 `True` 인 문서는 지금 파일도 버전 객체에서 꺼냅니다.
- 다 쓴 파일은 작업 폴더에서 지웁니다.

### 지우기

문서의 파일은 `CommonDocument.deleteVersion` 으로 지웁니다. OOTB 파일 목록의 삭제도 이 메서드를 부릅니다. MQL `delete bus ... format ... file ...` 은 파일만 지우고 버전 객체를 남깁니다. 문서를 지울 때 버전 객체를 함께 지우는 일은 OOTB 트리거 메서드 `emxCommonDocument.deleteFileVersions` 가 합니다.

## FCS 와 티켓

브라우저가 파일을 주고받을 때 3DSpace 를 거치지 않고 **FCS**(File Collaboration Server, 파일 서버)와 직접 통신합니다. 3DSpace 는 "이 사람이 이 파일을 다뤄도 된다" 는 **티켓** 만 발급합니다.

| 단계 | 올리기 | 내려받기 |
| --- | --- | --- |
| 1 | 3DSpace 가 티켓과 FCS 주소를 줌 | 3DSpace 가 권한을 보고 티켓과 FCS 주소를 줌 |
| 2 | 브라우저가 티켓과 파일을 FCS 로 보내고 **영수증**(receipt)을 받음 | 브라우저가 티켓을 FCS 로 보내고 파일을 받음 |
| 3 | 3DSpace 에 영수증을 보내면 객체에 파일 정보가 기록됨 | - |

- 올리기는 3 단계까지 끝나야 객체에 파일이 보입니다. 파일은 갔는데 목록에 없으면 3 단계의 오류를 봅니다.
- OOTB 창을 쓰면 신경 쓸 것이 없습니다. 위젯에서 직접 만들 때 이 순서를 코드로 부릅니다. [파일 올리기 (3 단계)](/rest-api/documents#파일-올리기-3-단계)
- 올리기 창은 store 를 업무 규칙 `INFRAStoreSelection` 의 결과, `store` 파라미터, 로그인한 사용자의 회사에 정한 store, policy 의 store 순으로 고릅니다. 규칙이 store 를 돌려주는 환경이면 `store` 파라미터를 줘도 바뀌지 않습니다.

## MQL 로 확인하기

```text
print bus 1234.5678.9012.3456 select policy.store policy.defaultformat policy.format;

print bus 1234.5678.9012.3456 select format.file.name format.file.format format.file.size format.file.store;

expand bus 1234.5678.9012.3456 from relationship 'Active Version' recurse to 1
    select bus revision attribute[Title] locked locker dump |;
```

첫 문장은 쓸 수 있는 store 와 포맷, 둘째는 객체에 있는 파일, 셋째는 버전과 잠금입니다. 파일을 넣고 꺼내는 MQL 은 [파일 명령](/schema/api/file) 에 있습니다.

## 자주 하는 실수

| 증상 | 원인과 해결 |
| --- | --- |
| 넣은 파일이 문서 화면의 파일 목록에 안 보임 | `checkinFromServer` 나 MQL `checkin bus` 로 바로 넣어 버전 객체가 없음. `checkinBus` 사용 |
| "You cannot check in the following file(s) because they are not locked by you ..." | 올리기 창에서 같은 이름의 파일이 있는데 내가 잠그지 않음. 버전 객체를 잠근 뒤 올림 |
| JPO 로 다시 올렸는데 버전이 늘지 않음 | 잠그지 않고 `checkinBus` 를 부름. 오류가 나지 않으므로 먼저 잠금 |
| 문서를 잠갔는데 다른 사람이 파일을 올림 | 문서 객체를 잠금. 파일의 잠금은 버전 객체에 있음 |
| 새 파일을 넣었더니 다른 파일이 사라짐 | `checkinFromServer` 의 `append` 를 `false` 로 줌 |
| 서버에서 파일을 찾지 못함 | 사용자 PC 의 경로를 넘김. `createWorkspace()` 폴더에 먼저 써 둠 |
| 내려받기만 했는데 파일이 잠김 | `action` 이 `checkout`. `download` 로 바꿈 |
