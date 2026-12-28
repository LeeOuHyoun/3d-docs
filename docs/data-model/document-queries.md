# 문서: 쿼리와 JPO <Badge type="info" text="원본 분석" />

문서와 파일을 조회하고, 화면에 표시하고, 잘못된 데이터를 바로잡는 문장입니다. 문서 객체와 버전 객체의 뜻은 [문서](/data-model/document), 버튼마다 바뀌는 데이터는 [문서: 동작별 데이터 변화](/data-model/document-actions) 에 있습니다.

## 하고 싶은 일로 찾기

| 하고 싶은 일 | 볼 곳 |
| --- | --- |
| 문서 목록에서 버전 객체와 이전 리비전 빼기 | [문서만 찾기](#문서만-찾기) |
| 파일 이름, 버전, 체크인한 사람을 화면에 보이기 | [파일 이름, 버전, 체크인한 사람 보기](#파일-이름-버전-체크인한-사람-보기) |
| 체크인한 사람이 실제와 다르게 나오는 원인 찾기 | [체크인한 사람이 다르게 나올 때](#체크인한-사람이-다르게-나올-때) |
| 예전 버전까지 모두 보기 | [파일의 모든 버전 보기](#파일의-모든-버전-보기) |
| 파일 이름으로 문서 찾기 | [파일로 문서 찾기](#파일로-문서-찾기) |
| 문서가 연결된 부품, 작업, 제품 보기 | [문서가 연결된 곳 보기](#문서가-연결된-곳-보기) |
| 개정한 뒤 파일이 보이지 않는 원인 찾기 | [개정한 뒤 파일이 보이지 않을 때](#개정한-뒤-파일이-보이지-않을-때) |
| 파일은 있는데 파일 목록이 빈 문서 찾기 | [버전 객체가 없는 문서 찾기](#버전-객체가-없는-문서-찾기) |
| 잠긴 채 남은 파일 찾기 | [잠긴 파일 찾기](#잠긴-파일-찾기) |
| 코드로 문서를 만들어 부품에 연결하기 | [JPO 로 문서 만들기](#jpo-로-문서-만들기) |

## 문서만 찾기

목록에 문서가 아닌 객체가 섞여 있으면 **무엇이 섞였는지** 부터 확인합니다. 종류마다 제외하는 조건이 다릅니다.

```text
temp query bus 'MyDoc' * * limit 20 select id policy attribute[Title] last dump |;
```

```text
MyDoc|DOC-0000012|0|1234.5678.9012.3456|Document Release|시험 성적서|1
MyDoc|71798099200123|1|2345.6789.0123.4567|Version|a.pdf|2
```

| 섞인 행 | 종류 | 제외하는 조건 |
| --- | --- | --- |
| 정책이 `Version`. 이름은 긴 숫자나 `3f0c9a52-…` 형식, 제목은 파일 이름 | 버전 객체 | `policy != 'Version'` |
| 리비전(세 번째 열)이 마지막 열과 다름 | 이전 리비전 | `revision == last` |
| 첫 번째 열의 타입이 다름 | 하위 타입의 문서 | `temp query !expand bus …` |

세 가지를 모두 제외하는 문장입니다.

```text
temp query !expand bus 'MyDoc' * * where "policy != 'Version' && revision == last"
    select id attribute[Title] current dump |;
```

- 정책 대신 `attribute[Is Version Object] != 'True'` 로 걸러도 됩니다.
- JPO 에서는 `findObjects` 의 `where`, `getRelatedObjects` 의 `objectWhere` 에 같은 식을 넣습니다 ([객체 조회](/jpo/api/read#검색-findobjects)).

**부품에 연결된 문서 목록에 섞였을 때.** 검색 조건이 아니라 연결을 확인합니다.

```text
expand bus 부품id from rel 'Reference Document' recurse to 1
    select bus id policy attribute[Title] last dump |;
```

- 정책이 `Version` 인 행은 문서가 아니라 버전 객체를 연결한 것입니다. 조건으로 거르기보다 그 연결을 해제하고 문서를 다시 연결합니다. 어느 문서의 파일인지는 [버전 객체의 id 로](#파일로-문서-찾기) 찾습니다.
- 타입이 `Document Proxy`(문서 프록시) 인 행은 다른 서비스에 있는 자료의 제목과 주소만 가진 객체입니다. 파일은 없습니다.
- OOTB 의 목록 프로그램 `emxCommonDocumentUI:getDocuments` 는 `Document Proxy` 만 뺍니다. 버전 객체나 이전 리비전이 연결되어 있으면 이 프로그램을 쓰는 표에 그대로 나옵니다.

## 파일 이름, 버전, 체크인한 사람 보기

세 값 모두 문서가 아니라 버전 객체에 있습니다. 파일마다 한 행으로 나옵니다.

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

일곱 번째 열부터 버전 객체의 id, 파일 이름, 버전, 체크인한 사람, 체크인 일시, 잠근 사람, 체크인 사유입니다.

**파일 크기** 는 문서에 있습니다. 이름이 모두 나온 다음 크기가 모두 나오므로, 위의 결과와는 파일 이름으로 맞춰 봅니다.

```text
print bus 1234.5678.9012.3456
    select format[generic].file.name format[generic].file.size dump |;
```

결과가 비어 있고 문서의 `Move Files To Version` 이 `True` 면, 버전 객체의 id 로 같은 문장을 실행합니다.

**여러 문서의 파일을 한 번에 조회하기.** 부품에 연결된 문서는 두 단계를 전개합니다. 첫 번째 열이 1 인 행은 문서, 2 인 행은 그 문서의 버전 객체입니다. 조건으로 찾은 문서는 반대로 버전 객체를 찾고 거기서 문서의 값을 읽습니다.

```text
expand bus 부품id from rel 'Reference Document,Active Version' recurse to 2
    select bus id policy attribute[Title] revision owner dump |;
temp query bus 'MyDoc' * *
    where "policy == 'Version' && to[Active Version].from.current == 'RELEASED'"
    select attribute[Title] revision owner originated
        to[Active Version].from.name to[Active Version].from.id
    dump |;
```

**화면에 표시하기.** 표의 `program` 으로 지정하는 메서드입니다. 파일마다 크기까지 담은 행을 하나씩 반환합니다.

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
- 표의 열은 `businessobject` 절에 `attribute[Title]`, `revision`, `owner`, `originated` 를 적으면 됩니다. 크기만 [JPO 열](/ui-components/table#jpo-열-program-programhtmloutput) 로 만들어 `objectList` 의 `size` 를 반환합니다.
- `owner` 는 로그인 아이디입니다. 사람 이름으로 표시하려면 [`PersonUtil.getFullName`](/jpo/api/util/person#화면에-보이는-이름) 으로 바꿉니다.
- 위젯이면 [문서 REST](/rest-api/documents#조회) 로 파일 목록을 받을 수 있습니다.

## 체크인한 사람이 다르게 나올 때

목록에 체크인한 사람으로 나오는 값은 버전 객체의 **소유자** 입니다. 체크인한 사람이 처음 소유자가 되지만 나중에 바뀔 수 있습니다. 실제로 체크인한 사람은 문서의 이력으로 확인합니다.

```text
print bus 1234.5678.9012.3456 select history.checkin;
```

이력과 목록의 사용자가 다르면 다음을 차례로 확인합니다.

| 확인할 것 | 해당하면 |
| --- | --- |
| 문서의 소유자를 바꿨는지. `print bus 문서id select history.changeowner;` | 현재 버전의 소유자도 함께 바뀜 ([소유자 변경](/data-model/document-actions#소유자-변경)) |
| 파일로 개정한 문서인지. `print bus 문서id select previous.id dump;` | 개정할 때 버전 객체를 새로 만들었으므로 개정한 사람과 개정한 일시로 나옴. 이전 리비전의 이력을 확인함 |
| 예전 버전의 행인지 | [기존 화면](/data-model/document-actions#한눈에-보기) 의 문서 목록에서 연 버전 표는 예전 버전의 행에도 **현재 버전의** 소유자를 표시함. 파일 목록에서 연 버전 표는 버전마다 그 버전의 소유자를 표시함. [파일의 모든 버전 보기](#파일의-모든-버전-보기) 로 다시 확인함 |
| 코드로 버전 객체를 만들었는지 | 그 코드를 실행한 사람으로 나옴 ([버전 객체가 없는 문서 찾기](#버전-객체가-없는-문서-찾기)) |

## 파일의 모든 버전 보기

한 파일의 버전들은 타입과 이름이 같고 리비전만 다릅니다. [앞의 결과](#파일-이름-버전-체크인한-사람-보기) 의 네 번째 열(타입)과 다섯 번째 열(이름)로 찾습니다.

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

- 마지막 행의 끝 열이 비어 있는 것은 정상입니다. 현재 파일은 버전 객체가 아니라 문서에 있습니다.
- 예전 파일은 그 행의 id 로 체크아웃합니다 ([체크아웃해서 읽기](/jpo/files#체크아웃해서-읽기)).
- 버전 객체의 id 하나를 알면 `print bus 버전id select revisions.id dump;` 로 나머지 버전의 id 를 조회합니다.
- 개정한 문서면 이 리비전에서 체크인한 버전만 나옵니다. 그 전의 버전은 이전 리비전의 문서에서 같은 방법으로 찾습니다.

## 파일로 문서 찾기

파일 이름은 버전 객체의 `Title` 입니다. 버전 객체를 찾은 뒤 연결을 따라가 문서의 값을 읽습니다.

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

네 번째 열부터 문서의 id, 이름, 리비전입니다. `Latest Version` 은 마지막 버전에만 연결되어 있으므로 `last` 로 마지막 버전을 거쳐 읽습니다.

| 결과 | 원인 | 조치 |
| --- | --- | --- |
| 같은 문서가 여러 행 | 그 이름으로 체크인한 버전마다 한 행 | 현재 파일만 보려면 `&& to[Active Version] == TRUE` 조건을 추가함 |
| 문서의 리비전만 다른 행 | 파일로 개정하면 리비전마다 버전 객체가 따로 생김 | 필요한 리비전을 고름 |
| 결과 없음 | 이름이나 대소문자가 다름 | `attribute[Title] ~~ '*도면*'` 처럼 조건을 넓힘 |
| 조건을 넓혀도 결과 없음 | 버전 객체 없이 체크인된 파일일 수 있음 | 아래 두 문장으로 찾음 |

```text
temp query bus 'DOCUMENTS' * *
    where "policy != 'Version' && format.file.name == 'a.pdf'" select id dump |;
temp query bus 'MyPart' * * where "format.file.name == 'a.pdf'" select id dump |;
```

첫 번째 문장은 버전 객체가 없는 문서를, 두 번째 문장은 문서가 아닌데 파일이 직접 들어 있는 객체를 찾습니다. 객체마다 파일 목록을 확인하므로 느릴 수 있습니다. 타입을 좁혀 씁니다.

**버전 객체의 id 를 알 때** 는 바로 읽습니다. 값이 비어 있으면 버전 객체가 아니거나 문서와의 연결이 해제된 것입니다.

```text
print bus 2345.6789.0123.4567
    select last.to[Latest Version].from.id last.to[Latest Version].from.name dump |;
```

## 문서가 연결된 곳 보기

문서가 to 쪽인 연결을 모두 조회합니다.

```text
expand bus 1234.5678.9012.3456 to rel * recurse to 1 select bus id dump |;
```

```text
1|Reference Document|from|MyPart|MP-0000001|1|2345.6789.0123.4567
1|Task Deliverable|from|Task|T-0000031|1|3456.7890.1234.5678
```

두 번째 열의 관계 이름으로 어떤 연결인지 구분합니다 ([관계](/data-model/document#관계)). 있어야 할 객체가 나오지 않으면 다음을 확인합니다.

**다른 리비전에 연결되어 있는지.** 연결은 리비전마다 따로입니다. 문서의 이름으로 찾으면 리비전마다 한 행이 나오고, 다섯 번째 열부터 그 리비전에 연결된 객체입니다.

```text
temp query bus 'MyDoc' 'DOC-0000012' * select id to[Reference Document].from.name dump |;
```

**실제 제품(`VPMReference`)에 연결되어 있는지.** 가운데 객체를 거쳐 경로로 연결되므로 `expand` 결과에는 나오지 않습니다. 문서의 물리 id 로 가운데 객체를 찾고, 그 객체에 연결된 제품을 읽습니다.

```text
print bus 1234.5678.9012.3456 select physicalid dump;
query path type 'SemanticRelation' containing 문서물리id
    select owner.physicalid owner.type dump |;
print bus 주인물리id
    select to[VPLMrel/PLMConnection/V_Owner].from.id
        to[VPLMrel/PLMConnection/V_Owner].from.name
    dump |;
```

두 번째 문장의 결과에서 세 번째 열이 `PLMDocConnection` 인 행을 찾고, 그 행의 두 번째 열을 세 번째 문장의 `주인물리id` 자리에 넣습니다. 반대로 제품에서 문서를 찾을 때는 다음 문장을 씁니다. 결과로 나온 물리 id 는 그대로 `print bus` 에 쓸 수 있습니다.

```text
print bus 제품id
    select from[VPLMrel/PLMConnection/V_Owner].to[PLMDocConnection].paths[SemanticRelation].path.element[0].physicalid
    dump |;
```

**이슈나 변경의 대상인지.** 이것도 경로로 저장됩니다. `Issue.Affected Item`, `Proposed Activity.Where` 로 찾습니다 ([거꾸로 찾기](/data-model/path#거꾸로-찾기)).

결재선은 문서가 from 쪽인 연결이라 이 결과에 나오지 않습니다 ([객체가 받은 결재 모두 보기](/data-model/route-queries#객체가-받은-결재-모두-보기)).

## 개정한 뒤 파일이 보이지 않을 때

원인이 여러 가지이므로 차례로 확인합니다.

**1. 새 리비전의 파일과 버전 객체 확인하기**

```text
print bus 새문서id select revision previous.id attribute[Move Files To Version]
    format[generic].file.name from[Active Version].to.attribute[Title]
    from[Active Version].to.format.file.name;
```

파일(`format[generic].file.name`)마다 같은 이름의 버전 객체(`from[Active Version]…`)가 하나씩 있어야 합니다.

| 파일 | 버전 객체 | 뜻 | 다음에 볼 것 |
| --- | --- | --- | --- |
| 없음 | 없음 | 새 리비전이 비어 있음 | 2번 |
| 있음 | 없음 | 파일만 있음. 코드나 MQL 로 개정했거나 파일을 바로 넣었을 수 있음 | [버전 객체가 없는 문서 찾기](#버전-객체가-없는-문서-찾기) |
| 없음 | 있음 | `Move Files To Version` 이 `True` 면 파일은 버전 객체에 있어야 함(마지막 값). 그 값도 비어 있으면 개정할 때 파일이 복제되지 않은 것. `False` 면 파일만 지워졌을 수 있음 | 버전 객체에 있으면 3번, 비어 있으면 2번, 지워졌으면 `history.removefile` |
| 있음 | 있음 | 데이터는 맞음 | 3번 |

**2. 이전 리비전의 파일 확인하기.** 위에서 조회한 `previous.id` 를 씁니다.

```text
print bus 이전문서id
    select revision format[generic].file.name from[Active Version].to.attribute[Title]
    from[Active Version].to.format.file.name;
```

- 이전 리비전에 파일이 있으면 파일 없이 개정했거나, 개정한 뒤에 파일을 지운 것입니다. 기존 화면에는 '개정' 과 '파일로 개정' 버튼이 따로 있어 잘못 누르기 쉽습니다 ([개정](/data-model/document-actions#개정)). 지운 기록은 새 리비전의 `history.removefile` 에 있습니다. 어느 쪽이든 이전 리비전에서 파일을 다운로드해 새 리비전에 추가합니다.
- 이전 리비전에도 파일이 없으면 그보다 앞선 리비전을 확인합니다. `print bus 새문서id select revisions.id dump;` 로 모든 리비전의 id 를 조회합니다.

**3. 사용자의 권한 확인하기.** 파일이 보이지 않는 사용자로 접속해 1번 문장을 다시 실행합니다. 접속하는 방법과 권한을 확인하는 순서는 [객체가 화면에 안 보일 때](/schema/api/cases#객체가-화면에-안-보일-때) 에 있습니다. 문서와 파일은 나오는데 버전 객체의 `Title` 만 비어 있으면, 버전 객체가 문서의 읽기 권한을 상속하지 못했을 수 있습니다. 관리자로 접속해 확인합니다.

```text
print bus 새문서id select from[Active Version].to.id dump;
print bus 버전id select owner organization project access.businessobject;
```

`access.businessobject` 에 문서의 id 가 있으면 상속한 것입니다.

**4. 부품에 연결된 리비전 확인하기.** 부품 화면에서 본 문서라면 부품에 어느 리비전이 연결되어 있는지 확인합니다.

```text
expand bus 부품id from rel 'Reference Document' recurse to 1 select bus id last dump |;
```

여섯 번째 열(연결된 리비전)과 마지막 열(최신 리비전)이 다르면 이전 리비전을 보고 있는 것입니다. 개정할 때 연결이 새 리비전으로 옮겨지는지는 관계의 개정 규칙이 정합니다 ([내 서버에서 확인하기](/data-model/document#내-서버에서-확인하기)).

**예전 버전만 보이지 않는 것** 은 정상입니다. 새 리비전에서는 파일의 버전 번호가 처음부터 다시 시작하고, 예전 버전은 이전 리비전의 문서에 남아 있습니다.

## 버전 객체가 없는 문서 찾기

파일은 문서에 있는데 버전 객체가 없는 문서를 찾습니다. 이런 파일은 기존 화면의 파일 목록에 나오지 않고, 새 화면에는 문서에 버전 객체가 하나도 없을 때만 나옵니다. 이 상태에서 같은 이름의 파일을 다시 체크인하면 예전 파일은 버전으로 남지 않습니다.

```text
temp query bus 'MyDoc' * *
    where "policy != 'Version' && format[generic].hasfile == TRUE && from[Active Version] == FALSE"
    select id format[generic].file.name dump |;
```

파일 여러 개 가운데 일부만 버전 객체가 없는 문서는 이 문장으로 찾을 수 없습니다. 아래 메서드는 파일마다 비교하므로 그런 문서에도 빠진 버전 객체를 만듭니다. MQL 에서는 `execute program MyPartUtil -method createMissingVersions 문서id;` 로 실행합니다.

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

- 파일은 바꾸지 않고 버전 객체만 만듭니다. 체크인한 사람과 일시는 이 메서드를 실행한 사람과 일시로 남습니다.
- `Move Files To Version` 이 `True` 인 문서에는 쓰지 않습니다. 그 문서는 파일이 버전 객체에 있어야 합니다.
- 이런 문서가 다시 생기지 않게 하려면 체크인할 때 [checkinBus](/jpo/files#문서에-체크인하기), 개정할 때 [`CommonDocument.revise`](/data-model/document-actions#개정) 를 씁니다.

## 잠긴 파일 찾기

잠금은 버전 객체에 있으므로 버전 객체를 찾습니다. 문서로 찾으면 나오지 않습니다.

```text
temp query bus 'MyDoc' * * where "policy == 'Version' && locked == TRUE"
    select id locker attribute[Title] to[Active Version].from.name dump |;
```

```text
MyDoc|81798099201456|1|3456.7890.1234.5678|userB|b.pdf|DOC-0000012
```

한 사용자가 잠근 파일만 보려면 `&& locker == 'userB'` 조건을 추가합니다. 잠금을 해제할 때는 네 번째 열의 id 를 씁니다 ([잠금](/schema/api/access#잠금)).

## JPO 로 문서 만들기

문서를 만들고 부품에 연결합니다. 두 작업이 한 트랜잭션이라 하나가 실패하면 둘 다 취소됩니다.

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

- `null` 로 둔 자리는 차례로 이름(자동 번호), 리비전(정책의 첫 리비전), 정책(타입마다 정한 [기본 정책](/data-model/document#설정)), vault(객체를 저장하는 구역. 비우면 로그인한 사람의 vault), 언어입니다.
- `"true"` 는 연결할 객체(부품)가 from 쪽이라는 뜻입니다. 연결할 객체가 없으면 부품 자리에 `null` 을 전달합니다.
- 자동 번호는 타입의 [채번기](/trigger/generator) 를 씁니다. 커스텀 타입에 채번기가 없으면 부모 타입의 채번기를 쓰므로 이름이 다른 문서와 같은 형식으로 나옵니다.
- 이름을 직접 전달하면 뒤에 숫자가 붙습니다. 그대로 쓰려면 [설정](/data-model/document#설정) `NameWithAutonumberSuffix` 를 바꿉니다.
- 파일은 반환받은 id 로 [checkinBus](/jpo/files#문서에-체크인하기) 를 호출해 넣습니다.
- 위젯에서 만들 때는 [문서 REST](/rest-api/documents#만들기-파일-없이) 를 씁니다.
