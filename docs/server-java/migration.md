# 독립 실행 이관 프로그램 <Badge type="info" text="원본 분석" /> <Badge type="warning" text="OOTB 아님" />

이관은 예전 시스템의 데이터를 ENOVIA 에 한꺼번에 옮겨 넣는 일입니다. 이 페이지는 그 일을 하는 Java 프로그램의 한 가지 예입니다. 서버 안에서 실행되지 않고, 웹앱의 class 와 jar 를 클래스패스로 지정해 `main` 으로 따로 실행합니다. 실행 명령은 [서버 반영 절차](/deploy/#독립-실행-프로그램-이관) 에 있고, 여기서는 프로그램의 구조를 정리합니다.

::: warning ENOVIA 의 이관 도구가 아닙니다
직접 만드는 프로그램의 구조입니다. MQL 로 넣는 방법은 [MQL 로 하는 이관](/deploy/#mql-로-하는-이관) 에 있습니다.

| ENOVIA 가 주는 것 | 직접 만드는 것 (예) |
| --- | --- |
| `Context`, `ContextUtil` 트랜잭션, `MqlUtil`, `DomainObject` | 실행·처리·결과 class, 입력 파일 형식, 실행 bat |

이 페이지의 class 이름과 파일 형식은 모두 예입니다.
:::

| 구분 | class | 역할 |
| --- | --- | --- |
| 실행 | `...MigrationApp` | `main`. 인자 확인, Context 만들기, 트랜잭션, 결과 출력, 종료 코드 |
| 처리 | `...Migration` / `...MigrationService` | 입력 파일을 읽고 항목마다 객체를 만들어 결과를 남김 |
| 입력 | `...Input`, `...Data` | 항목 하나 / 항목 묶음. 항목은 `Migratable` 을 구현 |
| 읽기 | `...JsonParser`, `...ExcelParser` | 입력 파일(JSON, 엑셀)을 입력 class 로 바꿈 |
| 결과 | `MigrationResult`, `MigrationItemResult`, `MigrationError`, `MigrationStatistics` | 전체 결과, 항목 결과, 오류, 통계 |
| 종류 | `MigrationType` | 이관 종류 enum (첫 번째 인자) |

## 실행 class

```java
public static void main(String[] args) {
    if (args.length < 3) {
        logger.error("Usage: java MyMigrationApp <type> <jsonFile> <commit|abort>");
        System.exit(1);
    }
    System.exit(migration(args[0], args[1], args[2]));
}

private static int migration(String type, String sourceFile, String commit) {
    Context context = null;
    String migrationId = type + "-" + commit + "-" + DateTimeFormatter.ofPattern("yyyyMMddHHmmss").format(LocalDateTime.now());
    try {
        context = MyDomainUtil.getContext(
                MyConfig.values.get("ENCRYPTED_IF_USERNAME"),
                MyConfig.values.get("ENCRYPTED_IF_PASSWORD"),
                "ctx::VPLMProjectLeader.MyCompany.MySpace");
        ContextUtil.startTransaction(context, true);

        MigrationResult<MyData> result = new MyMigration(sourceFile).migrate(context, migrationId);
        printMigrationResult(result);

        if ("commit".equalsIgnoreCase(commit) && result.isFullySuccessful()) {
            ContextUtil.commitTransaction(context);
            return 0;
        }
        ContextUtil.abortTransaction(context);
        return result.isFullySuccessful() ? 0 : 1;
    } catch (Exception e) {
        logger.error("Error: {}", e.getMessage(), e);
        if (context != null) {
            ContextUtil.abortTransaction(context);
        }
        return 1;
    } finally {
        if (context != null) {
            context.close();
        }
    }
}
```

- 인자는 `<종류> <입력 파일> <commit|abort>` 세 개입니다. 하나라도 빠지면 사용법을 로그로 남기고 종료 코드 1 로 끝납니다.
- `migrationId` 는 `종류-모드-시각` 입니다. 실행할 때마다 달라지는 id 라서, 로그에서 그 실행의 기록만 찾을 때 씁니다.
- Context 는 서버 밖이므로 직접 만듭니다 ([서버에서 Context 만들기](/server-java/#서버에서-context-만들기)). 계정은 설정 로더의 `ENCRYPTED_` 키에서 읽습니다.
- **`commit` 이면서 실패 항목이 하나도 없을 때만** 저장합니다. 하나라도 실패하면 `commit` 을 줘도 되돌립니다.
- 종료 코드는 성공 0, 실패 1 입니다. bat 이 이 값으로 성공 / 실패를 출력합니다.

::: warning 계정을 코드에 적지 않습니다
`getContext("계정", "비밀번호", ...)` 처럼 코드에 그대로 적으면 소스를 볼 수 있는 사람 모두가 비밀번호를 알게 됩니다. 위 예처럼 설정 로더의 암호화 키에서 읽습니다.
:::

## 처리 class

상위와 하위가 있는 데이터(예: 분류 체계)를 넣는 순서입니다.

| 순서 | 내용 |
| --- | --- |
| 1 | 입력 JSON 을 읽음. 먼저 파일 경로로 읽고, 실패하면 클래스패스 리소스(`custom/migration/...`)로 다시 읽음 |
| 2 | 최상위(`level: 1`) 항목을 만듦 |
| 3 | `level` 2, 3, ... 순서로 그 깊이의 항목을 만듦. 부모가 먼저 만들어지므로 하위 항목은 부모를 이름으로 찾아 연결 |
| 4 | 실패 항목이 0 개면 `overallSuccess = true` |

항목 하나는 이렇게 처리합니다.

```java
MigrationItemResult result = new MigrationItemResult(item.getIdentifier(), item.getDisplayName());
result.markInProgress();
try {
    String exists = MqlUtil.mqlCommand(context, "print bus $1 $2 $3 select $4 dump", TYPE, item.getName(), "-", "exists");
    if ("TRUE".equalsIgnoreCase(exists)) {
        String id = MqlUtil.mqlCommand(context, "print bus $1 $2 $3 select $4 dump", TYPE, item.getName(), "-", "id");
        result.markSuccess(id);
    } else {
        DomainObject object = DomainObject.newInstance(context);
        object.createObject(context, TYPE, item.getName(), "-", POLICY, VAULT);
        object.setAttributeValues(context, attributes);
        object.addFromObject(context, new RelationshipType(REL_TO_PARENT), parentId);
        result.markSuccess(object.getInfo(context, "id"));
    }
} catch (Exception e) {
    result.markFailure(new MigrationError.Builder()
            .errorCode("CREATE_FAILED")
            .errorMessage(e.getMessage())
            .itemIdentifier(item.getIdentifier())
            .itemDisplayName(item.getDisplayName())
            .severity(MigrationError.ErrorSeverity.ERROR)
            .build());
}
```

- **이미 있으면 그 id 로 성공 처리합니다.** 이관을 다시 실행하면, 앞서 저장까지 끝난 이관이나 다른 방법으로 이미 만든 객체는 건너뜁니다.
- 항목 하나가 실패해도 예외를 밖으로 던지지 않고 결과에 남긴 뒤 다음 항목으로 갑니다. 전체가 멈추는 것은 입력 파일을 못 읽었을 때뿐입니다 (`MigrationResult.failure`).

입력 JSON 은 항목마다 `name`, `level`, `parentName`, `title`, `children` 을 둡니다.

```json
{
  "data": [
    {
      "name": "ROOT",
      "level": 1,
      "parentName": "",
      "title": "분류 체계",
      "children": [
        { "name": "A", "level": 2, "parentName": "ROOT", "title": "대분류 A", "children": [] }
      ]
    }
  ]
}
```

## 결과 class

| class | 주요 메서드 | 내용 |
| --- | --- | --- |
| `MigrationItemResult` | `markInProgress()`, `markSuccess(id)`, `markFailure(error)`, `markSkipped(reason)` | 항목 하나의 상태. `PENDING` → `IN_PROGRESS` → `SUCCESS` / `FAILED` / `SKIPPED`. 성공이면 만든 객체 id 를 가짐 |
| `MigrationError` | `Builder().errorCode().errorMessage().severity().build()` | 오류 코드, 메시지, 항목, stack trace, 심각도 (`WARNING` 계속 가능 / `ERROR` 그 항목 실패 / `FATAL` 전체 중단) |
| `MigrationResult<T>` | `isOverallSuccess()`, `isFullySuccessful()`, `getFailedResults()`, `getAllErrors()`, `getStatistics()` | 전체 결과. `isFullySuccessful()` 은 전체 성공이면서 실패 항목 0 개. `getAllErrors()` 는 전체 오류(`GLOBAL_ERROR`, `FATAL`)와 항목 오류를 모음 |
| `MigrationStatistics` | `toString()`, `toDetailedString()` | `toString()` 은 `Total: 10, Success: 9 (90.0%), Failed: 1, Skipped: 0, Pending: 0, Duration: 1234ms`. `toDetailedString()` 은 여기에 오류 코드별 건수를 더함 |

`markSkipped` 는 오류 코드 `SKIPPED`, 심각도 `WARNING` 인 오류를 남기므로 `getAllErrors()` 에도 나옵니다. 건너뛴 항목은 실패로 세지 않아 `isFullySuccessful()` 에는 영향이 없습니다.

## 엑셀 입력

표 형태의 데이터는 엑셀로 받아 같은 결과 class 로 처리합니다. 끝난 뒤 **입력 엑셀의 정해 둔 열에 행마다 결과(성공 / 오류 메시지)를 적어 주면**, 데이터를 준비한 사람이 실패한 행을 바로 찾을 수 있습니다. 입력 파일이 바뀌므로 복사본으로 실행합니다.

## 실행 bat

긴 `java` 명령을 매번 치지 않도록 이관 종류마다 bat 파일을 하나씩 만듭니다. bat 이 하는 일은 아래와 같습니다.

| 순서 | 내용 |
| --- | --- |
| 1 | `chcp 65001`, `-Dfile.encoding=UTF-8` 로 한글 로그가 깨지지 않게 함 |
| 2 | 입력 파일과 `commit` / `abort` 를 생략하면 기본 입력 파일과 `abort` 를 씀 |
| 3 | 네 번째 인자(`development` 기본 / `production`)로 TomEE 와 웹앱 경로를 고름 |
| 4 | `TomEE/bin/setenv.bat` 을 호출해 서버와 같은 환경 변수를 씀. 이 프로그램이 3DSpace 커널을 자기 프로세스 안에 불러오므로 서버의 실행 경로가 필요함 |
| 5 | `WEB-INF/classes`, `WEB-INF/lib/*`, `TomEE/lib/*` 를 클래스패스로 지정. 폴더가 없으면 종료 코드 1 |
| 6 | `java -Xmx1024m ... <App class> %1 "%2" %3` 실행 후 종료 코드를 그대로 반환함 |

::: danger 트랜잭션을 열지 않으면 abort 가 동작하지 않습니다
실행 class 에 `startTransaction` 이 없으면 객체를 만들 때마다 바로 저장됩니다. 세 번째 인자로 `abort` 를 줘도 되돌아가지 않습니다. 처음 쓰는 이관 프로그램은 `startTransaction`, `commitTransaction`, `abortTransaction` 이 실제로 호출되는지 코드에서 먼저 확인하고, 테스트 서버에서 `abort` 로 실행한 뒤 객체가 남지 않는지 봅니다.
:::

::: warning 항목마다 트랜잭션을 열어도 따로 저장되지 않습니다
실행 class 가 이미 트랜잭션을 열었으면, 처리 class 에서 항목마다 `startTransaction` / `commitTransaction` / `abortTransaction` 을 호출해도 그 항목만 저장하거나 되돌릴 수 없습니다. `ContextUtil` 은 [중첩 호출을 카운트로 처리](/jpo/transaction-context#중첩-호출은-참조-카운트로-처리)하므로 안쪽의 호출은 카운트만 바꿉니다. 저장할지 되돌릴지는 바깥의 실행 class 가 정하고, 그래서 실패한 항목이 하나라도 있으면 전체를 되돌립니다.
:::
