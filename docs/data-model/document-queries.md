# 문서: 쿼리와 JPO <Badge type="info" text="원본 분석" />

문서와 파일을 찾고, 화면에 뽑고, 어긋난 데이터를 고치는 문장입니다. 문서 객체와 버전 객체의 뜻은 [문서](/data-model/document), 단추마다 바뀌는 것은 [문서: 단추를 누르면](/data-model/document-actions) 에 있습니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 문서 목록에 이상한 객체가 섞여 나온다 | [문서만 찾기](#문서만-찾기) |
| 파일 이름, 버전, 올린 사람을 화면에 뽑는다 | [파일 이름, 버전, 올린 사람](#파일-이름-버전-올린-사람) |
| 올린 사람이 실제와 다르게 나온다 | [올린 사람이 다르게 나올 때](#올린-사람이-다르게-나올-때) |
| 예전 버전까지 모두 본다 | [파일의 모든 버전](#파일의-모든-버전) |
| 이 파일이 어느 문서에 있나 | [파일로 문서 찾기](#파일로-문서-찾기) |
| 이 문서가 어느 부품, 작업, 제품에 붙어 있나 | [문서가 붙어 있는 곳](#문서가-붙어-있는-곳) |
| 문서를 개정했더니 파일이 안 보인다 | [개정했더니 파일이 안 보일 때](#개정했더니-파일이-안-보일-때) |
| 파일은 들어 있는데 파일 목록이 비었다 | [버전 객체가 빠진 문서](#버전-객체가-빠진-문서) |
| 잠긴 채 남은 파일을 찾는다 | [잠긴 파일 찾기](#잠긴-파일-찾기) |
| 코드로 문서를 만들어 부품에 붙인다 | [JPO 로 문서 만들기](#jpo-로-문서-만들기) |

## 문서만 찾기

목록에 모르는 객체가 섞여 있으면 **무엇이 섞였는지** 부터 봅니다. 종류마다 빼는 조건이 다릅니다.

```text
temp query bus 'MyDoc' * * limit 20 select id policy attribute[Title] last dump |;
```

```text
MyDoc|DOC-0000012|0|1234.5678.9012.3456|Document Release|시험 성적서|1
MyDoc|71798099200123|1|2345.6789.0123.4567|Version|a.pdf|2
```

| 섞인 줄 | 무엇인가 | 빼는 조건 |
| --- | --- | --- |
| 정책이 `Version`. 이름은 긴 숫자나 `3f0c9a52-…` 꼴, 제목은 파일 이름 | 버전 객체 | `policy != 'Version'` |
| 리비전(셋째 칸)이 마지막 칸과 다름 | 옛 리비전 | `revision == last` |
| 첫 칸의 타입이 다름 | 하위 타입의 문서 | `temp query !expand bus …` |

셋을 모두 빼면 이렇게 됩니다.

```text
temp query !expand bus 'MyDoc' * * where "policy != 'Version' && revision == last"
    select id attribute[Title] current dump |;
```

- 정책 대신 `attribute[Is Version Object] != 'True'` 로 걸러도 됩니다.
- JPO 에서는 `findObjects` 의 `where`, `getRelatedObjects` 의 `objectWhere` 에 같은 식을 넣습니다 ([객체 조회](/jpo/api/read#검색-findobjects)).

**부품에 붙은 문서 목록에 섞였을 때.** 검색 조건이 아니라 연결을 봅니다.

```text
expand bus 부품id from rel 'Reference Document' recurse to 1
    select bus id policy attribute[Title] last dump |;
```

- 정책이 `Version` 인 줄은 문서가 아니라 버전 객체를 붙인 것입니다. 조건으로 가리기보다 그 연결을 끊고 문서를 다시 붙입니다. 어느 문서의 파일인지는 [버전 객체의 id 로](#파일로-문서-찾기) 찾습니다.
- 타입이 `Document Proxy`(문서 프록시) 인 줄은 다른 서비스에 있는 것의 제목과 주소만 가진 객체입니다. 파일이 없습니다.
- OOTB 의 목록 프로그램 `emxCommonDocumentUI:getDocuments` 는 `Document Proxy` 만 뺍니다. 버전 객체나 옛 리비전이 붙어 있으면 이 프로그램을 쓰는 표에 그대로 나옵니다.

## 파일 이름, 버전, 올린 사람

셋 다 문서가 아니라 버전 객체에 있습니다. 파일 하나가 한 줄로 나옵니다.

```text
expand bus 1234.5678.9012.3456 from rel 'Active Version' recurse to 1
    select bus id attribute[Title] revision owner originated locker
        attribute[Checkin Reason]
    dump |;
```

```text
1|Active Version|to|MyDoc|71798099200123|2|2345.6789.0123.4567|a.pdf|2|userA|12/2/2026 4:36:51 PM||수치 수정
1|Active Version|to|MyDoc|81798099201456|1|3456.7890.1234.5678|b.pdf|1|userB|12/1/2026 9:12:03 AM|userB|
```

일곱째 칸부터 버전 객체의 id, 파일 이름, 버전, 올린 사람, 올린 때, 잠근 사람, 올린 이유입니다.

**크기** 는 문서에 있습니다. 이름이 모두 나온 다음 크기가 모두 나오고, 위의 줄과는 파일 이름으로 짝짓습니다.

```text
print bus 1234.5678.9012.3456
    select format[generic].file.name format[generic].file.size dump |;
```

결과가 비어 있고 문서의 `Move Files To Version` 이 `True` 면, 버전 객체의 id 로 같은 문장을 씁니다.

**문서 여러 건의 파일을 한 번에.** 부품에 붙은 문서면 두 단계를 펼칩니다. 단계 1 이 문서, 2 가 그 문서의 파일입니다. 조건으로 찾은 문서면 거꾸로 버전 객체를 찾아 문서를 읽습니다.

```text
expand bus 부품id from rel 'Reference Document,Active Version' recurse to 2
    select bus id policy attribute[Title] revision owner dump |;
temp query bus 'MyDoc' * *
    where "policy == 'Version' && to[Active Version].from.current == 'RELEASED'"
    select attribute[Title] revision owner originated
        to[Active Version].from.name to[Active Version].from.id
    dump |;
```

**화면에 보이기.** 표의 `program` 에 그대로 씁니다. 크기까지 한 줄에 담아 돌려줍니다.

```java
@com.matrixone.apps.framework.ui.ProgramCallable
public MapList getFilesWithSize(Context context, String[] args) throws Exception {
    Map programMap = (Map) JPO.unpackArgs(args);
    String documentId = (String) programMap.get("objectId");
    DomainObject document = DomainObject.newInstance(context, documentId);
    StringList fileNames = document.getInfoList(context, "format[generic].file.name");
    StringList fileSizes = document.getInfoList(context, "format[generic].file.size");
    StringList selects = StringList.create(
            "id", "attribute[Title]", "revision", "owner", "originated");
    MapList files = document.getRelatedObjects(context, "Active Version", "*",
            selects, null, false, true, (short) 1, null, null, 0);
    for (Object item : files) {
        Map file = (Map) item;
        int index = fileNames.indexOf(file.get("attribute[Title]"));
        file.put("size", index < 0 ? "" : fileSizes.get(index));
    }
    return files;
}
```

- `Move Files To Version` 이 `True` 인 문서는 파일이 버전 객체에 있어 `size` 가 비어 나옵니다.
- 표의 열은 `businessobject` 절에 `attribute[Title]`, `revision`, `owner`, `originated` 를 적으면 됩니다. 크기만 [JPO 열](/ui-components/table#jpo-열-program-programhtmloutput) 로 만들어 `objectList` 의 `size` 를 돌려줍니다.
- `owner` 는 로그인 이름입니다. 사람 이름으로 보이려면 [`PersonUtil.getFullName`](/jpo/api/util/person#화면에-보이는-이름) 을 거칩니다.
- 위젯이면 [문서 REST](/rest-api/documents#조회) 로 파일 목록을 받을 수 있습니다.

## 올린 사람이 다르게 나올 때

목록의 올린 사람은 버전 객체의 **소유자** 입니다. 올릴 때는 올린 사람이지만 나중에 바뀔 수 있습니다. 누가 파일을 넣었는지는 문서의 이력으로 봅니다.

```text
print bus 1234.5678.9012.3456 select history.checkin;
```

이력의 사람과 목록의 사람이 다르면 차례로 봅니다.

| 볼 것 | 맞으면 |
| --- | --- |
| 문서의 소유자를 바꿨나. `print bus 문서id select history.changeowner;` | 지금 버전의 소유자도 함께 바뀜 ([소유자 바꾸기](/data-model/document-actions#소유자-바꾸기)) |
| 파일로 개정한 문서인가. `print bus 문서id select previous.id dump;` | 버전 객체를 새로 만들어서 개정한 사람, 개정한 때로 나옴. 앞 리비전의 이력을 봄 |
| 예전 버전의 줄인가 | [옛 화면](/data-model/document-actions#한눈에) 의 문서 목록에서 연 버전 표는 예전 버전 줄에도 **지금 버전의** 소유자를 보여 줌. 파일 목록에서 연 버전 표는 버전마다 제 소유자를 보여 줌. [파일의 모든 버전](#파일의-모든-버전) 으로 다시 봄 |
| 코드로 버전 객체를 채웠나 | 그 코드를 실행한 사람으로 나옴 ([버전 객체가 빠진 문서](#버전-객체가-빠진-문서)) |

## 파일의 모든 버전

한 파일의 버전들은 타입과 이름이 같고 리비전만 다릅니다. [앞의 결과](#파일-이름-버전-올린-사람) 에서 넷째 칸(타입)과 다섯째 칸(이름)으로 찾습니다.

```text
temp query bus 'MyDoc' '71798099200123' *
    select id attribute[Title] owner originated attribute[Checkin Reason]
        format[generic].file.name
    dump |;
```

```text
MyDoc|71798099200123|1|4567.8901.2345.6789|a.pdf|userB|12/1/2026 9:10:00 AM|처음 올림|a.pdf
MyDoc|71798099200123|2|2345.6789.0123.4567|a.pdf|userA|12/2/2026 4:36:51 PM|수치 수정|
```

- 마지막 줄의 끝 칸이 빈 것은 정상입니다. 지금 파일은 버전 객체가 아니라 문서에 있습니다.
- 예전 파일은 그 줄의 id 로 꺼냅니다 ([꺼내 읽기](/jpo/files#꺼내-읽기)).
- 버전 객체의 id 만 알면 `print bus 버전id select revisions.id dump;` 로 나머지를 받습니다.
- 개정한 문서면 이 리비전에서 올린 버전만 나옵니다. 그 전의 버전은 앞 리비전 문서에서 같은 방법으로 찾습니다.

## 파일로 문서 찾기

파일 이름은 버전 객체의 `Title` 입니다. 버전 객체를 찾아 문서로 올라갑니다.

```text
temp query bus 'DOCUMENTS' * *
    where "policy == 'Version' && attribute[Title] == 'a.pdf'"
    select last.to[Latest Version].from.id
        last.to[Latest Version].from.name
        last.to[Latest Version].from.revision
    dump |;
```

```text
MyDoc|71798099200123|1|1234.5678.9012.3456|DOC-0000012|0
MyDoc|71798099200123|2|1234.5678.9012.3456|DOC-0000012|0
```

넷째 칸부터 문서의 id, 이름, 리비전입니다. 문서와 이어진 것은 마지막 버전이라 `last` 를 거칩니다.

| 결과 | 까닭 | 이렇게 |
| --- | --- | --- |
| 같은 문서가 여러 줄 | 그 이름으로 올린 버전마다 한 줄 | 지금 파일만 보려면 `&& to[Active Version] == TRUE` 를 더함 |
| 문서의 리비전만 다른 줄 | 파일로 개정하면 리비전마다 버전 객체가 따로 생김 | 필요한 리비전을 고름 |
| 안 나옴 | 이름이 조금 다르거나 대소문자가 다름 | `attribute[Title] ~~ '*도면*'` 처럼 넓힘 |
| 그래도 안 나옴 | 버전 객체 없이 들어간 파일일 수 있음 | 아래 두 문장 |

```text
temp query bus 'DOCUMENTS' * *
    where "policy != 'Version' && format.file.name == 'a.pdf'" select id dump |;
temp query bus 'MyPart' * * where "format.file.name == 'a.pdf'" select id dump |;
```

첫째는 버전 객체가 빠진 문서, 둘째는 문서가 아닌 객체에 바로 넣은 파일입니다. 객체마다 파일 목록을 보므로 느릴 수 있습니다. 타입을 좁혀 씁니다.

**버전 객체의 id 를 알 때** 는 바로 읽습니다. 값이 비면 버전 객체가 아니거나 문서에서 떨어진 것입니다.

```text
print bus 2345.6789.0123.4567
    select last.to[Latest Version].from.id last.to[Latest Version].from.name dump |;
```

## 문서가 붙어 있는 곳

문서를 가리키는 연결을 모두 봅니다.

```text
expand bus 1234.5678.9012.3456 to rel * recurse to 1 select bus id dump |;
```

```text
1|Reference Document|from|MyPart|MP-0000001|1|2345.6789.0123.4567
1|Task Deliverable|from|Task|T-0000031|1|3456.7890.1234.5678
```

둘째 칸의 관계 이름으로 무엇에 붙었는지 압니다 ([관계](/data-model/document#관계)). 있어야 할 것이 안 나오면 다음을 봅니다.

**다른 리비전에 붙어 있나.** 리비전마다 연결이 따로입니다. 문서의 이름으로 찾으면 리비전마다 한 줄이고, 다섯째 칸부터 그 리비전이 붙은 객체입니다.

```text
temp query bus 'MyDoc' 'DOC-0000012' * select id to[Reference Document].from.name dump |;
```

**실제 제품(`VPMReference`)에 붙어 있나.** 가운데 객체를 거쳐 경로로 붙으므로 `expand` 에는 안 나옵니다. 문서의 물리 id 로 가운데 객체를 찾고, 거기서 제품으로 갑니다.

```text
print bus 1234.5678.9012.3456 select physicalid dump;
query path type 'SemanticRelation' containing 문서물리id
    select owner.physicalid owner.type dump |;
print bus 주인물리id
    select to[VPLMrel/PLMConnection/V_Owner].from.id
        to[VPLMrel/PLMConnection/V_Owner].from.name
    dump |;
```

둘째 결과에서 셋째 칸이 `PLMDocConnection` 인 줄의 둘째 칸이 셋째 문장에 넣을 id 입니다. 거꾸로 제품에서 문서로 갈 때는 이렇게 합니다. 나온 물리 id 는 그대로 `print bus` 에 넣습니다.

```text
print bus 제품id
    select from[VPLMrel/PLMConnection/V_Owner].to[PLMDocConnection].paths[SemanticRelation].path.element[0].physicalid
    dump |;
```

**이슈나 변경의 대상인가.** 이것도 경로입니다. `Issue.Affected Item`, `Proposed Activity.Where` 로 찾습니다 ([거꾸로 찾기](/data-model/path#거꾸로-찾기)).

결재는 문서에서 나가는 쪽이라 이 문장에 안 나옵니다 ([이 객체의 결재 모두 보기](/data-model/route-queries#이-객체의-결재-모두-보기)).

## 개정했더니 파일이 안 보일 때

까닭이 여럿이므로 차례로 봅니다.

**1. 새 리비전에 무엇이 있나**

```text
print bus 새문서id select revision previous.id attribute[Move Files To Version]
    format[generic].file.name from[Active Version].to.attribute[Title]
    from[Active Version].to.format.file.name;
```

파일(`format[generic].file.name`)마다 같은 이름의 버전 객체(`from[Active Version]…`)가 하나씩 있어야 합니다.

| 파일 | 버전 객체 | 뜻 | 다음 |
| --- | --- | --- | --- |
| 없음 | 없음 | 새 리비전이 비어 있음 | 2번 |
| 있음 | 없음 | 파일만 있음. 코드나 MQL 로 개정했거나 파일을 바로 넣었을 수 있음 | [버전 객체가 빠진 문서](#버전-객체가-빠진-문서) |
| 없음 | 있음 | `Move Files To Version` 이 `True` 면 파일은 버전 객체에 있어야 함(마지막 값). 그곳도 비었으면 개정할 때 파일이 따라오지 않은 것. `False` 면 파일만 지워졌을 수 있음 | 버전 객체에 있으면 3번, 비었으면 2번, 지워졌으면 `history.removefile` |
| 있음 | 있음 | 데이터는 맞음 | 3번 |

**2. 앞 리비전에는 있나.** 위에서 받은 `previous.id` 로 봅니다.

```text
print bus 앞문서id
    select revision format[generic].file.name from[Active Version].to.attribute[Title]
    from[Active Version].to.format.file.name;
```

- 있으면 파일 없이 개정했거나, 개정한 뒤에 지운 것입니다. 옛 화면에는 "개정" 과 "파일로 개정" 이 따로 있어 잘못 누르기 쉽습니다 ([개정](/data-model/document-actions#개정)). 지운 기록은 새 리비전의 `history.removefile` 에 있습니다. 어느 쪽이든 앞 리비전에서 파일을 내려받아 새 리비전에 더합니다.
- 없으면 더 앞을 봅니다. `print bus 새문서id select revisions.id dump;` 가 모든 리비전의 id 를 줍니다.

**3. 그 사람에게 보이나.** 안 보인다는 사람으로 접속해 1번 문장을 다시 돌립니다. 접속하는 방법과 권한을 따지는 차례는 [객체가 화면에 안 보일 때](/schema/api/cases#객체가-화면에-안-보일-때) 에 있습니다. 문서와 파일은 나오는데 버전 객체의 `Title` 만 비면, 버전 객체가 문서의 읽기 권한을 물려받지 못했을 수 있습니다. 관리자로 봅니다.

```text
print bus 새문서id select from[Active Version].to.id dump;
print bus 버전id select owner organization project access.businessobject;
```

`access.businessobject` 에 문서의 id 가 있으면 물려받은 것입니다.

**4. 옛 리비전을 보고 있나.** 부품 화면에서 본 것이라면 부품이 어느 리비전을 가리키는지 봅니다.

```text
expand bus 부품id from rel 'Reference Document' recurse to 1 select bus id last dump |;
```

여섯째 칸(붙어 있는 리비전)과 마지막 칸(최신 리비전)이 다르면 옛 리비전을 보고 있는 것입니다. 개정할 때 연결이 따라가는지는 관계의 개정 규칙이 정합니다 ([내 서버에서 확인하기](/data-model/document#내-서버에서-확인하기)).

**예전 버전만 안 보이는 것** 은 정상입니다. 새 리비전의 파일은 버전 번호를 처음부터 다시 셉니다. 예전 버전은 앞 리비전 문서에 남아 있습니다.

## 버전 객체가 빠진 문서

파일은 문서에 있는데 버전 객체가 없는 문서입니다. 옛 화면의 파일 목록에는 안 나오고, 새 화면에는 버전 객체가 하나도 없을 때만 나옵니다. 이 상태에서 같은 이름으로 다시 올리면 예전 파일은 버전으로 남지 않습니다.

```text
temp query bus 'MyDoc' * *
    where "policy != 'Version' && format[generic].hasfile == TRUE && from[Active Version] == FALSE"
    select id format[generic].file.name dump |;
```

파일 여러 개 가운데 일부만 빠진 문서는 여기에 안 걸립니다. 아래 메서드는 파일마다 견주므로 그런 문서도 채웁니다. MQL 에서는 `execute program MyPartUtil -method createMissingVersions 문서id;` 로 돌립니다.

```java
public void createMissingVersions(Context context, String[] args) throws Exception {
    CommonDocument document = new CommonDocument(args[0]);
    StringList fileNames = document.getInfoList(context, "format[generic].file.name");
    StringList versionTitles = document.getInfoList(context,
            "from[Active Version].to.attribute[Title]");
    ContextUtil.startTransaction(context, true);
    try {
        for (Object item : fileNames) {
            String fileName = (String) item;
            if (!fileName.isEmpty() && !versionTitles.contains(fileName)) {
                document.createVersion(context, null, fileName, new HashMap());
            }
        }
        ContextUtil.commitTransaction(context);
    } catch (Exception e) {
        ContextUtil.abortTransaction(context);
        throw e;
    }
}
```

- 파일은 건드리지 않고 버전 객체만 만듭니다. 올린 사람과 올린 때는 이 메서드를 실행한 사람, 실행한 때로 남습니다.
- `Move Files To Version` 이 `True` 인 문서에는 쓰지 않습니다. 그 문서는 파일이 버전 객체에 있어야 합니다.
- 앞으로 생기지 않게 하려면 올릴 때 [checkinBus](/jpo/files#문서에-넣기), 개정할 때 [`CommonDocument.revise`](/data-model/document-actions#개정) 를 씁니다.

## 잠긴 파일 찾기

잠금은 버전 객체에 있으므로 버전 객체를 찾습니다. 문서로 찾으면 나오지 않습니다.

```text
temp query bus 'MyDoc' * * where "policy == 'Version' && locked == TRUE"
    select id locker attribute[Title] to[Active Version].from.name dump |;
```

```text
MyDoc|81798099201456|1|3456.7890.1234.5678|userB|b.pdf|DOC-0000012
```

한 사람 것만 보려면 `&& locker == 'userB'` 를 더합니다. 풀 때는 넷째 칸의 id 로 풉니다 ([잠금](/schema/api/access#잠금)).

## JPO 로 문서 만들기

문서를 만들고 부품에 붙입니다. 만들기와 연결이 한 트랜잭션이라 하나가 실패하면 둘 다 취소됩니다.

```java
public String createDocumentForPart(Context context, String[] args) throws Exception {
    DomainObject part = DomainObject.newInstance(context, args[0]);
    String title = args[1];
    String description = args[2];
    Map<String, String> attributes = new HashMap<>();
    attributes.put("MyColor", "RED");
    CommonDocument document = new CommonDocument().createAndConnect(context,
            "MyDoc", null, null, null, description, null, title, null,
            part, "Reference Document", "true", attributes);
    return document.getObjectId(context);
}
```

- `null` 로 둔 자리는 차례로 이름(자동 번호), 리비전(정책의 첫 리비전), 정책(타입마다 정한 [기본 정책](/data-model/document#설정)), vault(로그인한 사람의 vault), 언어입니다.
- `"true"` 는 붙일 객체가 from 쪽이라는 뜻입니다. 부품에서 문서로 이어집니다. 붙일 곳이 없으면 부품 자리에 `null` 을 넘깁니다.
- 자동 번호는 타입의 [채번기](/trigger/generator) 를 씁니다. 우리 타입에 없으면 부모 타입의 것을 쓰므로 이름이 다른 문서와 같은 꼴로 나옵니다.
- 이름을 직접 주면 뒤에 숫자가 붙습니다. 그대로 쓰려면 [설정](/data-model/document#설정) `NameWithAutonumberSuffix` 를 바꿉니다.
- 파일은 돌려받은 id 로 [checkinBus](/jpo/files#문서에-넣기) 를 불러 넣습니다.
- 위젯에서 만들 때는 [문서 REST](/rest-api/documents#만들기-파일-없이) 를 씁니다.
