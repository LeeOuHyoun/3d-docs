# 문자열, 목록 <Badge type="info" text="원본 분석" />

빈 값을 확인하고, 문자열을 자르고 이어 붙이고 바꾸고, 문자열 목록 `StringList` 를 만들어 정리하고, 조회 결과 `MapList` 를 정렬하는 메서드입니다. 여기서 권하는 메서드는 모두 서버를 호출하지 않고 전달한 값만 처리합니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다.

샘플: [XX_UtilString_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilString_mxJPO.java) ([메서드별 설명](#샘플-jpo))

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| 값이 비었는지 확인 (`null`, 공백, `"null"`) | [`UIUtil.isNullOrEmpty(s)`](#빈-값-확인) |
| 문자열을 구분자로 자르기 | [`FrameworkUtil.split(s, ",")`](#문자열-자르기) |
| 목록을 구분자로 이어 문자열 하나로 만들기 | [`FrameworkUtil.join(list, ", ")`](#문자열-잇기) |
| 찾은 문자열을 모두 바꾸기 | [`FrameworkUtil.findAndReplace(s, find, rep)`](#문자열-바꾸기) |
| 긴 문자열을 n 글자로 줄이고 `...` 붙이기 | [`FrameworkUtil.stripString(s, n, type)`](#글자-수로-줄이기) |
| UTF-8 바이트 수에 맞게 자르기 | [`FrameworkUtil.getUtf8TruncatedString(s, maxBytes)`](#utf-8-바이트-수로-자르기) |
| select 목록처럼 값 여러 개로 목록 만들기 | [`StringList.create(a, b, ...)`](#목록-만들기) |
| 목록을 `String[]` 로 바꾸기 | [`list.toStringArray()`](#목록을-배열로-바꾸기) |
| 목록에서 `null`, `""` 제거하기 | [`list.filterEmpty()`](#빈-값-제거하기) |
| 순서를 지키며 중복 제거하기 | [`unique.addAllExclusive(list)`](#중복-제거하기) |
| 목록 정렬하기 | [`list.sort()`](#정렬하기) |
| 조회 결과를 한 키로 정렬 | [`mapList.sort(key, dir, type)`](#한-키로-정렬) |
| 조회 결과를 여러 키로 정렬 | [`mapList.addSortKey(...)` + `mapList.sort()`](#여러-키로-정렬) |
| 여러 단계로 전개한 결과를 부모, 자식 순서를 지키며 정렬 | [`mapList.sortStructure(key, dir, type)`](#구조-목록-정렬) |

## 빈 값 확인

전달된 인자나 읽은 값이 비었는지 확인할 때 씁니다. `null`, 공백뿐인 문자열, `"null"` 문자열을 한 번에 확인합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `UIUtil.isNullOrEmpty(s)` | `s`: 확인할 문자열 | `boolean`. `null`, 공백뿐인 문자열, `"null"` (대소문자 무시) 이면 `true` |
| `UIUtil.isNotNullAndNotEmpty(s)` | 위와 같음 | `boolean`. 위의 반대 (`!isNullOrEmpty(s)` 와 같음) |

| 호출 | 결과 |
| --- | --- |
| `UIUtil.isNullOrEmpty(null)`, `UIUtil.isNullOrEmpty("")`, `UIUtil.isNullOrEmpty("   ")` | `true` |
| `UIUtil.isNullOrEmpty("null")`, `UIUtil.isNullOrEmpty("NULL")` | `true` |
| `UIUtil.isNullOrEmpty(" null ")` | `false`. `"null"` 과 비교할 때는 앞뒤 공백을 지우지 않음 |
| `UIUtil.isNullOrEmpty("0")`, `UIUtil.isNullOrEmpty("false")` | `false` |

```java
String description = part.getInfo(context, DomainConstants.SELECT_DESCRIPTION);
if (UIUtil.isNullOrEmpty(description)) {
    description = "-";
}
```

- 화면에서 전달된 요청 값에는 `"null"` 이라는 문자열이 들어 있는 경우가 있습니다 ([공통](/jpo/args#공통)). 이 메서드가 그것까지 빈 값으로 보므로 `"null".equals` 로 따로 확인하지 않아도 됩니다.
- 서버를 호출하지 않고 전달한 문자열만 확인합니다.
- 가장 많이 쓰는 것만 보려면 [빈 값과 문자열](/jpo/utils#빈-값과-문자열) 을 봅니다.
- `UIUtil` 은 화면용 클래스지만 이 두 메서드는 JPO 에서도 씁니다. 나머지 화면용 메서드는 [다루지 않은 메서드](#다루지-않은-메서드) 에 있습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `ChangeUXUtil.isNullOrEmpty(s)` (enterprisechangemgtapp.jar), `ChangeUtil.isNullOrEmpty(s)` (enterprisechangemgt.jar) | 변경 관리 앱이 자기 코드에서 쓰려고 따로 만든 메서드 (앱 전용). `"null"` 은 빈 값으로 보지만 `"NULL"` 은 빈 값으로 보지 않음 |
| `BOMMgtUtil`, `PartMgtUtil`, `FormulationUtil`, `BusinessUtil` 같은 앱 클래스의 `isNullOrEmpty`, `isNotNullAndNotEmpty` | 각 앱이 자기 코드에서 쓰려고 따로 만든 메서드 (앱 전용) |

## 문자열 자르기

MQL `dump` 결과나 쉼표로 이어 전달된 id 처럼, 구분자로 이어진 문자열을 목록으로 자를 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.split(s, delim)` | `s`: 자를 문자열. `delim`: 구분자 한 글자 (`","`, `"\|"`). 정규식이 아님 | `StringList`. `s` 가 `null` 이거나 `""` 이면 빈 목록. `delim` 이 `null` 이면 `"~"` 로 자름 |

| 호출 | 결과 |
| --- | --- |
| `FrameworkUtil.split("a,b,c", ",")` | `["a", "b", "c"]` |
| `FrameworkUtil.split("a,,c", ",")` | `["a", "", "c"]` |
| `FrameworkUtil.split("a,b,", ",")` | `["a", "b", ""]` |
| `FrameworkUtil.split(",a", ",")` | `["a"]`. 맨 앞 구분자 하나는 빈 값을 만들지 않음 |
| `FrameworkUtil.split(",,a", ",")` | `["", "a"]` |
| `FrameworkUtil.split("", ",")`, `FrameworkUtil.split(null, ",")` | `[]` |
| `FrameworkUtil.split(" a , b ", ",")` | `[" a ", " b "]`. 앞뒤 공백은 그대로 |
| `FrameworkUtil.split("a.b.c", ".")` | `["a", "b", "c"]` |
| `FrameworkUtil.split("a~b", null)` | `["a", "b"]` |
| `FrameworkUtil.split("a\|\|b", "\|\|")` | `["a", "\|", "\|", "b"]` |
| `FrameworkUtil.split("a,b;c", ",;")` | `["a", ",", "b", ";", "c"]` |

```java
StringList idList = FrameworkUtil.split("11111.1.1.1,11111.1.1.2", ",");
String out = MqlUtil.mqlCommand(context, "print bus $1 select $2 $3 dump $4", objectId, "name", "current", "|");
StringList nameAndCurrent = FrameworkUtil.split(out, "|");
```

::: warning split 의 구분자는 한 글자만 씁니다
`FrameworkUtil.split` 은 구분자 문자열의 글자 하나하나를 구분자로 봅니다. `"||"` 처럼 두 글자 이상을 전달하면 구분자 글자가 결과에 섞여 나옵니다. OOTB 도 주로 `"|"`, `","` 같은 한 글자를 씁니다. 구분자가 두 글자 이상이면 아래 표의 `FrameworkUtil.splitString` 으로 자릅니다.
:::

- 첫 값이 빈 문자열이면 그 요소가 사라져 뒤 요소의 인덱스가 하나씩 당겨집니다. `FrameworkUtil.split("|A|Release", "|")` 는 `["A", "Release"]` 입니다. MQL `dump` 결과를 인덱스로 읽을 때는 비지 않는 select (`name`, `id`) 를 맨 앞에 둡니다. 맨 앞이 비어 있을 수 있는 표의 행 값 (`emxTableRowId`) 을 읽는 방법은 [인자, JPO 호출, id](/jpo/api/util/args-id) 에 있습니다.
- 빈 요소를 제거하려면 `.filterEmpty()` 를 붙입니다 ([빈 값 제거하기](#빈-값-제거하기)). `String[]` 가 필요하면 `.toStringArray()` 를 붙입니다.
- 객체 여러 개를 한 번에 조회하는 `DomainObject.getInfo(context, ids, selects)` 와 `findObjects` 는 select 하나의 값이 여러 개면 `\u0007` 문자로 이어 반환합니다. 이 문자열은 `FrameworkUtil.split(값, "\u0007")` 로 자릅니다 ([값이 여러 개인 select](/jpo/api/read#값이-여러-개인-select)).
- `FrameworkUtil.split(s, fieldSep, recordSep)` 는 `recordSep` 로 먼저 자르고 조각마다 `fieldSep` 로 다시 잘라 `List<StringList>` 를 반환합니다. `split("a~b|c~d", "~", "|")` 는 `[["a", "b"], ["c", "d"]]` 입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `StringUtil.split(s, delim)` | `FrameworkUtil` 이 `StringUtil` 을 상속하므로 같은 메서드임 |
| `FrameworkUtil.splitString(s, delim)` (`StringUtil.splitString`) | 구분자 문자열 전체로 자르고 조각마다 앞뒤 공백을 지움. 맨 앞 구분자도 빈 값을 만듦 (`",a"` → `["", "a"]`). `delim` 이 `null` 이면 `NullPointerException`, `""` 이면 끝나지 않음 |
| `StringUtils.split(s, regex)` <Badge type="warning" text="폐기" /> (m1jsystem.jar `com.matrixone.jsystem.util`, eMatrixServletRMI.jar `matrix.util` 에 같은 이름으로 있음) | 클래스 전체가 폐기됨. `String.split(regex)` 를 그대로 호출하므로 구분자를 정규식으로 해석함. `StringUtils.split("a.b.c", ".")` 는 빈 배열, `"\|"` 로 자르면 글자마다 잘림. 끝의 빈 값은 버림 |

## 문자열 잇기

목록의 값을 구분자로 이어 문자열 하나로 만들 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.join(list, delim)` | `list`: `StringList` 또는 `String[]`. `delim`: 값 사이에 넣을 문자열 (두 글자 이상도 됨) | `String`. 빈 목록이면 `""`, 값이 하나면 그 값. `delim` 이 `null` 이면 `"~"` 로 이음 |

| 호출 | 결과 |
| --- | --- |
| `FrameworkUtil.join(StringList.create("a", "b", "c"), "/")` | `"a/b/c"` |
| `FrameworkUtil.join(StringList.create("a", "b"), ", ")` | `"a, b"` |
| `FrameworkUtil.join(StringList.create("a", "", "c"), ",")` | `"a,,c"` |
| `FrameworkUtil.join(StringList.create("a"), "/")` | `"a"` |
| `FrameworkUtil.join(new StringList(), "/")` | `""` |
| `FrameworkUtil.join(StringList.create("a", "b"), null)` | `"a~b"` |
| `FrameworkUtil.join(new String[] {"a", "b", "c"}, "\|")` | `"a\|b\|c"` |
| `FrameworkUtil.join(list, ",")` (`list` 는 `["a", "b", null, "d"]`) | `"a,b"`. `null` 앞까지만 이음 |
| `FrameworkUtil.join(new String[] {"a", null}, ",")` | `NullPointerException` |
| `FrameworkUtil.join((StringList) null, ",")` | `NullPointerException` |

```java
StringList docNames = part.getInfoList(context, "from[" + relPartDocument + "].to.name");
String names = FrameworkUtil.join(docNames, ", ");
String joined = FrameworkUtil.join(FrameworkUtil.split("11111.1.1.1,11111.1.1.2", ","), "|");
```

- `StringList` 에 `null` 이 들어 있으면 예외 없이 `null` 앞의 값까지만 이어 반환합니다. 값이 빠져도 알아채기 어려우므로, `null` 이 들어갈 수 있는 목록은 먼저 `filterEmpty()` 로 빈 값을 제거합니다 ([빈 값 제거하기](#빈-값-제거하기)).
- Java 의 `String.join(", ", list)` 도 같은 결과를 냅니다. 다만 `null` 은 `"null"` 이라는 문자열로 들어갑니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `StringUtil.join(list, delim)` | `FrameworkUtil` 이 `StringUtil` 을 상속하므로 같은 메서드임 |
| `list.join(delim)` (`matrix.util.List`) | 값에 `null` 이 있거나 `delim` 이 `null` 이면 `NullPointerException`. OOTB 는 `FrameworkUtil.join` 을 씀 |

## 문자열 바꾸기

문자열 안에서 특정 문자열을 찾아 모두 다른 문자열로 바꿀 때 씁니다. 찾을 문자열은 정규식으로 해석하지 않고 적은 그대로 찾습니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.findAndReplace(s, find, rep)` | `s`: 원래 문자열. `find`: 찾을 문자열 (비우지 않음). `rep`: 바꿀 문자열 | `String`. 앞에서부터 겹치지 않게 찾은 곳을 모두 바꾼 문자열. 대소문자를 가림 |

| 호출 | 결과 |
| --- | --- |
| `FrameworkUtil.findAndReplace("a-b-c", "-", "/")` | `"a/b/c"` |
| `FrameworkUtil.findAndReplace("a.b", ".", "-")` | `"a-b"` |
| `FrameworkUtil.findAndReplace("xaby", "ab", "Z")` | `"xZy"` |
| `FrameworkUtil.findAndReplace("aaa", "aa", "b")` | `"ba"` |
| `FrameworkUtil.findAndReplace("line1\r\nline2", "\r\n", " ")` | `"line1 line2"` |
| `FrameworkUtil.findAndReplace("Part PART", "part", "X")` | `"Part PART"` |
| `FrameworkUtil.findAndReplace("a,b", ",", "")` | `"ab"` |
| `FrameworkUtil.findAndReplace("a,b", ",", null)` | `"anullb"` |
| `FrameworkUtil.findAndReplace(null, ",", "-")`, `FrameworkUtil.findAndReplace("a,b", null, "-")` | `NullPointerException` |
| `FrameworkUtil.findAndReplace("ab", "", "-")` | 끝나지 않고 반복하다가 `OutOfMemoryError` 가 남 |

```java
String description = part.getInfo(context, DomainConstants.SELECT_DESCRIPTION);
String oneLine = FrameworkUtil.findAndReplace(description, "\n", " ");
```

::: warning 찾을 문자열을 비우지 않습니다
`find` 가 `""` 이면 같은 자리를 끝없이 찾아 결과를 늘리다가 `OutOfMemoryError` 가 납니다. 찾을 문자열을 변수로 받는다면 `""` 가 아닌지 먼저 확인합니다.
:::

- Java 의 `s.replace(find, rep)` 도 같은 결과를 냅니다. 다만 `find` 가 `""` 여도 끝나고 (`"ab"` → `"-a-b-"`), `rep` 가 `null` 이면 `NullPointerException` 이 납니다.
- 대소문자를 가리지 않고 바꾸려면 `FrameworkUtil.findAndReplaceWithIgnoreCase(s, find, rep)` 를 씁니다. `("Part PART part", "part", "X")` 는 `"X X X"` 입니다. 이 메서드도 `find` 가 `""` 이면 끝나지 않습니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `StringUtil.Replace(s, find, rep)` (`FrameworkUtil.Replace`) | 찾은 자리의 첫 글자만 바꾸고 나머지 글자를 남김. `Replace("xaby", "ab", "Z")` → `"xZby"`, `Replace("aaa", "aa", "b")` → `"bba"`. 찾을 문자열이 한 글자일 때만 결과가 맞음. `find` 가 `""` 이면 끝나지 않음 |
| `StringUtils.replace(s, find, rep)` <Badge type="warning" text="폐기" /> | 폐기됨. `String.replace` 를 그대로 호출함 |
| `StringUtils.replaceAll(s, regex, rep)`, `StringUtils.replaceFirst(s, regex, rep)` <Badge type="warning" text="폐기" /> | 폐기됨. 찾을 문자열을 정규식으로 해석함. `replaceAll("a.b", ".", "-")` → `"---"` |

## 길이에 맞게 줄이기

메일이나 알림에 넣을 긴 설명을 줄이거나, 길이가 바이트 수로 제한된 값을 자를 때 씁니다.

### 글자 수로 줄이기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.stripString(s, n, type)` | `s`: 줄일 문자열. `n`: 남길 글자 수 (뒤에 붙는 `...` 는 세지 않음). `type`: `FrameworkUtil.StripStringType.WORD_STRIP` (`n` 글자 뒤에 나오는 첫 공백에서 자름) 또는 `CHAR_STRIP` (`n` 글자에서 자름) | `String`. `n` 글자보다 길면 자르고 `...` 를 붙임. `n` 글자 이하면 그대로. 빈 값이면 `""` |

| 호출 | 결과 |
| --- | --- |
| `FrameworkUtil.stripString("Hello World Foo", 7, WORD_STRIP)` | `"Hello World..."` |
| `FrameworkUtil.stripString("Hello World Foo", 7, CHAR_STRIP)` | `"Hello W..."` |
| `FrameworkUtil.stripString("Hello World", 7, WORD_STRIP)` | `"Hello ..."`. 7 글자 뒤에 공백이 없으면 한 글자 덜 남겨 6 글자에서 자름 |
| `FrameworkUtil.stripString("Hello World", 9, WORD_STRIP)` | `"Hello Wo..."`. 같은 이유로 단어 중간에서 잘림 |
| `FrameworkUtil.stripString("Hello", 7, CHAR_STRIP)` | `"Hello"` |
| `FrameworkUtil.stripString(null, 7, CHAR_STRIP)`, `stripString("null", 2, CHAR_STRIP)`, `stripString("  ", 1, CHAR_STRIP)` | `""` |
| `FrameworkUtil.stripString("Hello World", 7, null)` | `""` |

```java
String description = part.getInfo(context, DomainConstants.SELECT_DESCRIPTION);
String shortText = FrameworkUtil.stripString(description, 100, FrameworkUtil.StripStringType.WORD_STRIP);
```

- `WORD_STRIP` 은 `n` 글자 뒤에 나오는 첫 공백 앞까지 남기므로 결과가 `n` 글자보다 길 수 있습니다. `n` 글자 뒤에 공백이 없으면 `n - 1` 글자에서 자르므로 마지막 단어의 중간이 잘릴 수 있습니다. 길이를 꼭 지켜야 하면 `CHAR_STRIP` 을 씁니다. 이때도 `...` 가 붙어 결과는 `n + 3` 글자입니다.
- `n` 글자보다 긴 값에 `type` 을 `null` 로 전달하면 `""` 를 반환합니다.
- OOTB 는 결재선 (`Route`) 알림에 넣는 지시 사항과 결재 대상의 설명을 `WORD_STRIP` 으로 줄입니다 (`emxCommonInitiateRouteBase_mxJPO.java`, `emxCommonCompleteTaskBase_mxJPO.java`).

### UTF-8 바이트 수로 자르기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.getUtf8TruncatedString(s, maxBytes)` | `s`: 자를 문자열. `maxBytes`: 넘지 않을 바이트 수 | `String`. UTF-8 로 `maxBytes` 바이트를 넘기 전까지 앞에서부터 남긴 문자열. 글자 중간에서 자르지 않고 `...` 은 붙이지 않음 |

| 호출 | 결과 |
| --- | --- |
| `FrameworkUtil.getUtf8TruncatedString("abcdef", 4)` | `"abcd"` |
| `FrameworkUtil.getUtf8TruncatedString("가나다", 7)` | `"가나"`. 한글은 한 글자가 3 바이트 |
| `FrameworkUtil.getUtf8TruncatedString("a가b", 3)` | `"a"` |
| `FrameworkUtil.getUtf8TruncatedString("", 3)` | `""` |
| `FrameworkUtil.getUtf8TruncatedString(null, 3)` | `NullPointerException` |

```java
String name = part.getInfo(context, DomainConstants.SELECT_NAME);
String subject = FrameworkUtil.getUtf8TruncatedString("[" + name + "] 검토 요청", 250);
```

- OOTB 는 메일 제목을 250 바이트로 자를 때 씁니다 (`emxMailUtilBase_mxJPO.java`).

## 목록 만들기

`getInfo`, `getRelatedObjects` 에 전달할 select 목록처럼 값 여러 개를 담은 `StringList` 를 만들 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `StringList.create(a, b, ...)` | 값 여러 개 또는 `String[]` | `StringList`. 전달한 순서대로. 배열이 `null` 이면 빈 목록 |
| `StringList.create(collection)` | `List`, `Set` 같은 컬렉션 (Collection) | `StringList`. 컬렉션을 순회하는 순서대로. 컬렉션이 `null` 이면 `NullPointerException` |
| `new StringList()` | 없음 | 빈 `StringList`. `add(값)` 으로 채움 |

| 호출 | 결과 |
| --- | --- |
| `StringList.create("a", "b")` | `["a", "b"]` |
| `StringList.create()`, `StringList.create((String[]) null)` | `[]` |
| `StringList.create("a", null)` | `["a", null]`. `null` 도 넣음 |
| `StringList.create(new TreeSet(Arrays.asList("b", "a")))` | `["a", "b"]` |
| `new StringList("a")` | `["a"]` |
| `new StringList((String[]) null)` | `NullPointerException` |

```java
StringList selects = StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_NAME,
        DomainObject.getAttributeSelect(attrStatus));
Map info = part.getInfo(context, selects);

StringList doneStates = new StringList();
doneStates.add("Release");
doneStates.add("Obsolete");
boolean done = doneStates.contains(part.getInfo(context, DomainConstants.SELECT_CURRENT));
```

- `StringList` 는 `matrix.util.List` 를 상속한 클래스이고 `java.util.List<String>` 으로도 쓸 수 있습니다. `for (String s : list)`, `get(i)`, `size()`, `contains(s)`, `remove(s)` 를 그대로 씁니다. `contains` 는 대소문자를 가립니다.
- `StringList.EMPTY` 는 바꿀 수 없는 빈 목록입니다. `add` 를 호출하면 `UnsupportedOperationException` 이 납니다.
- `stringList.equals(arrayList)` 는 내용이 같아도 `false` 입니다. `equals` 는 `StringList` 끼리 비교할 때만 씁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `new StringList(s)`, `new StringList(String[])` | `create` 와 같은 목록을 만듦. 다만 배열이 `null` 이면 `NullPointerException` 이 나고, `s` 가 `null` 이면 `[null]` 이 됨 |
| `StringList.asList(...)` | `create` 를 그대로 호출함 |
| `list.addElement(s)` <Badge type="warning" text="폐기" />, `list.elementAt(i)` <Badge type="warning" text="폐기" />, `list.removeElement(s)` <Badge type="warning" text="폐기" /> | `matrix.util.List` 의 폐기된 메서드. 순서대로 `add`, `get`, `remove` 를 씀 |

## 목록을 배열로 바꾸기

`DomainObject.getInfo(context, ids, selects)`, `DomainObject.deleteObjects`, `DomainRelationship.disconnect` 처럼 `String[]` 를 받는 메서드에 목록을 전달할 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `list.toStringArray()` | 없음 | `String[]`. 목록과 같은 순서. 빈 목록이면 길이 0 배열 |

```java
StringList docIdList = part.getInfoList(context, "from[" + relPartDocument + "].to.id");
MapList docs = DomainObject.getInfo(context, docIdList.toStringArray(), StringList.create(DomainConstants.SELECT_NAME));
```

- `list.toArray(new String[0])` 과 결과가 같습니다. OOTB 는 `toArray(new String[...])` 형태를 더 많이 씁니다.
- 거꾸로 배열을 목록으로 바꿀 때는 `StringList.create(array)` 를 씁니다 ([목록 만들기](#목록-만들기)).

## 목록 정리하기

### 빈 값 제거하기

문자열을 자른 결과나 조회한 값에서 `null` 과 `""` 을 제거할 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `list.filterEmpty()` | 없음 | 새 `StringList`. `null`, `""` 을 제외한 나머지. 원래 목록은 바뀌지 않음 |

| 호출 | 결과 |
| --- | --- |
| `StringList.create("a", null, "", " ", "b").filterEmpty()` | `["a", " ", "b"]`. 공백은 남음 |
| `FrameworkUtil.split("a,,b,", ",").filterEmpty()` | `["a", "b"]` |

```java
StringList values = FrameworkUtil.split("P-001,,P-002,", ",").filterEmpty();
```

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `StringList.createNotNull(a, b, ...)`, `StringList.createNotNull(list)` | `null` 만 제거하고 `""` 은 남김. `createNotNull("a", null, "", "b")` → `["a", "", "b"]` |

### 중복 제거하기

목록에서 같은 값을 하나만 남길 때 씁니다. 결과를 저장할 빈 목록 `unique` 를 만들고, 거기에 원래 목록을 추가합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `unique.addAllExclusive(list)` | `list`: 추가할 목록 | `boolean`. 추가한 값이 없어도 `true`. `unique` 에 아직 없는 값만 `list` 의 순서대로 추가함. `list` 가 `null` 이면 아무것도 추가하지 않음 |

| 호출 | 결과 (`unique`) |
| --- | --- |
| 빈 `unique` 에 `["c", "a", "b", "a", "c"]` 추가 | `["c", "a", "b"]` |
| `["a", "b"]` 에 `["b", "c"]` 추가 | `["a", "b", "c"]` |
| `["a"]` 에 `["A", "b"]` 추가 | `["a", "A", "b"]`. 대소문자를 가림 |

```java
StringList unique = new StringList();
unique.addAllExclusive(FrameworkUtil.split("P-003,P-001,P-003", ","));
```

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `list.uniq()` | 중복은 제거되지만 `HashSet` 을 거치므로 순서가 바뀜. `["c", "a", "b", "a", "c"]` → `["a", "b", "c"]` |

### 정렬하기

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `list.sort()` | 없음 | 없음 (`void`). 목록 자체를 정렬함. 대소문자를 가리지 않는 문자열 순이고, 대소문자만 다르면 대문자가 앞 |

| 호출 | 결과 |
| --- | --- |
| `["b", "B", "a", "A", "c"]` 의 `sort()` | `["A", "a", "B", "b", "c"]` |
| `["10", "9", "2"]` 의 `sort()` | `["10", "2", "9"]`. 숫자도 문자열로 비교 |
| `null` 이 포함된 목록의 `sort()` | `NullPointerException` |

```java
StringList docNames = part.getInfoList(context, "from[" + relPartDocument + "].to.name");
docNames.sort();
```

- Java 의 `Collections.sort(list)` 는 대소문자를 가려 `["A", "B", "a", "b", "c"]` 가 됩니다.

## 조회 결과 정렬

`getRelatedObjects`, `DomainObject.getInfo(context, ids, selects)`, `findObjects` 가 반환하는 `MapList` 를 행 Map 의 값으로 정렬할 때 씁니다.

- `MapList` 는 `java.util.ArrayList` 를 상속한 클래스이고, 요소 하나는 객체나 연결 하나의 값이 들어 있는 `Map` 입니다. `for (Object o : mapList)` 로 순회하면서 `(Map) o` 로 형 변환합니다 ([MapList, StringList](/jpo/domain-object#maplist-stringlist)).
- `matrix.db` 의 조회 결과를 `MapList` 로 바꾸는 `FrameworkUtil.toMapList` 를 직접 호출할 일은 거의 없습니다. `DomainObject.getInfo(context, ids, selects)` 같은 조회 메서드가 안에서 호출해 `MapList` 로 반환합니다 ([여러 객체를 한 번에](/jpo/api/read#여러-객체를-한-번에)).

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `mapList.sort(key, dir, type)` | 아래 표 | 없음 (`void`). 목록 자체를 정렬함 |
| `mapList.addSortKey(key, dir, type)` 여러 번 + `mapList.sort()` | 아래 표. 먼저 추가한 키가 우선 | 없음 |
| `mapList.sortStructure(key, dir, type)` | 아래 표. 쉼표로 이어 여러 키를 전달할 수 있음 | 없음 |

| 인자 | 설명 |
| --- | --- |
| `key` | 행 Map 의 키 (`name`, `attribute[My Quantity]` ...) |
| `dir` | `"ascending"` 이면 오름차순, 그 밖의 값은 모두 내림차순 (`"asc"` 도 내림차순). `null` 이면 `"ascending"` (`sortStructure` 는 `NullPointerException`). 대소문자 무시 |
| `type` | `"string"` (대소문자 무시 문자열 순), `"stringpad"` (짧은 값이 앞, 길이가 같으면 문자열 순. `A9` 가 `A10` 앞), `"integer"` (정수. `10.0` 은 정수로 읽지 못함), `"real"` (실수), `"date"` (DB 날짜 형식으로 읽어 비교), `"multilevel"` (`1.2.10` 처럼 점으로 나눈 번호를 자리마다 숫자로 비교. `sort` 에서만 쓰고 소문자로 적음). `null` 이면 `"string"` (`sortStructure` 는 `NullPointerException`). 대소문자 무시 |

| 값 | 정렬 결과 |
| --- | --- |
| 비었거나 (`""`) 키가 없는 행 | 오름차순이면 맨 앞, 내림차순이면 맨 뒤 (`multilevel` 제외) |
| `integer`, `real` 인데 숫자가 아닌 값 | 비교하는 두 값 가운데 하나라도 숫자로 읽지 못하면 그 둘은 문자열 순으로 비교 |
| `date` 인데 날짜로 읽지 못하는 값 | `IllegalArgumentException` (`sortStructure` 는 `NullPointerException`) |
| 값이 `StringList` (값이 여러 개인 select) | `ClassCastException` |
| `multilevel` 인데 키가 없는 행, 숫자가 아닌 값 | 차례로 `NullPointerException`, `NumberFormatException` |
| 위에 없는 `type` (`"number"` 같은 오타) | 값을 비교하지 않음. 빈 값만 앞이나 뒤로 모이고 나머지는 원래 순서 |
| 키 값이 같은 행 | 원래 순서를 유지함 |

### 한 키로 정렬

```java
MapList children = part.getRelatedObjects(context, relStructure, "*",
        StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_TYPE, DomainConstants.SELECT_NAME,
                DomainConstants.SELECT_MODIFIED),
        StringList.create(DomainConstants.SELECT_RELATIONSHIP_ID), false, true, (short) 1, null, null, 0);
children.sort(DomainConstants.SELECT_MODIFIED, "descending", "date");
```

### 여러 키로 정렬

```java
MapList children = part.getRelatedObjects(context, relStructure, "*",
        StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_TYPE, DomainConstants.SELECT_NAME),
        StringList.create(DomainConstants.SELECT_RELATIONSHIP_ID), false, true, (short) 1, null, null, 0);
children.addSortKey(DomainConstants.SELECT_TYPE, "ascending", "string");
children.addSortKey(DomainConstants.SELECT_NAME, "ascending", "string");
children.sort();
```

- `addSortKey` 로 추가한 키는 `sort()` 를 호출한 뒤에도 남습니다. 같은 `MapList` 를 다른 키로 다시 정렬하려면 `clearSortKeys()` 를 먼저 호출합니다.
- `sort(key, dir, type)` 은 `addSortKey` 로 추가한 키를 쓰지도 바꾸지도 않습니다.

### 구조 목록 정렬

`getRelatedObjects` 로 여러 단계를 전개한 결과처럼 행마다 `level` 이 있는 목록을 정렬합니다. 부모 행 뒤에 그 자식들이 오는 순서는 그대로 두고, 같은 부모의 자식끼리만 정렬합니다.

```java
MapList structure = part.getRelatedObjects(context, relStructure, "*",
        StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_NAME),
        StringList.create(DomainConstants.SELECT_RELATIONSHIP_ID), false, true, (short) 0, null, null, 0);
structure.sortStructure(DomainConstants.SELECT_NAME, "ascending", "string");
```

- `getRelatedObjects` 가 반환한 순서 (부모 다음에 그 자식) 를 바꾸지 않은 목록에 씁니다. 바로 위쪽에서 `level` 이 하나 작은 행을 부모로 보기 때문에, 먼저 다른 순서로 정렬하면 부모를 잘못 찾습니다.
- 첫 행에 `level` 키가 없으면 `sort` 처럼 목록 전체를 정렬합니다.
- 정렬하고 나면 행 Map 마다 비교에 쓴 값이 `sortBy` 키로 추가되어 있습니다.
- 여러 키는 `sortStructure("type,name", "ascending,descending", "string,string")` 처럼 쉼표로 잇습니다. `type` 을 키보다 적게 적으면 `NoSuchElementException` 이 납니다. `addSortKey` 로 추가한 키로 정렬하려면 인자 없는 `sortStructure()` 를 호출합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `mapList.sortStructure(context, key, dir, comparatorName)` | `emxUITable:sortMapList` JPO 를 호출해, 두 값을 비교하는 JPO (`comparatorName`) 로 정렬함 (표 화면용) |

## 샘플 JPO

[XX_UtilString_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilString_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `isEmptyValue` | `value` | `Boolean` | [빈 값 확인](#빈-값-확인) |
| `splitValues` | `values` (쉼표로 이은 값) | `StringList`. `"a,,b,"` 면 `["a", "", "b", ""]` | [문자열 자르기](#문자열-자르기) |
| `getDocumentNames` | `objectId` | `String`. 연결된 문서 이름을 `", "` 로 이은 값 | [문자열 잇기](#문자열-잇기) |
| `toSingleLine` | `text` | `String`. 줄바꿈 (`\r\n`, `\n`) 을 공백으로 바꾼 값 | [문자열 바꾸기](#문자열-바꾸기) |
| `getShortDescription` | `objectId` | `Map` (`byWord`, `byChar`). 설명을 50 글자로 줄인 두 가지 값 | [글자 수로 줄이기](#글자-수로-줄이기) |
| `cutMailSubject` | `subject` | `String`. 250 바이트 안으로 자른 제목 | [UTF-8 바이트 수로 자르기](#utf-8-바이트-수로-자르기) |
| `getPartBasics` | `objectId` | `Map` (`name`, `revision`, `current`, `id`, `type`) | [목록 만들기](#목록-만들기) 로 만든 select 목록 |
| `getNamesOfIds` | `objectIds` (쉼표로 이은 id) | `MapList` (id 마다 `id`, `name`) | [목록을 배열로 바꾸기](#목록을-배열로-바꾸기). 빈 id 는 제외 |
| `removeEmptyValues` | `values` | `StringList`. `"a,,b,"` 면 `["a", "b"]` | [빈 값 제거하기](#빈-값-제거하기) |
| `removeDuplicates` | `values` | `StringList`. `"c,a,b,a,c"` 면 `["c", "a", "b"]` | [중복 제거하기](#중복-제거하기) |
| `sortValues` | `values` | `StringList`. `"b,B,a,A,10,9"` 면 `["10", "9", "A", "a", "B", "b"]` | [정렬하기](#정렬하기) |
| `getChildrenByName` | `objectId` | `MapList` (자식 부품. 이름 오름차순) | [한 키로 정렬](#한-키로-정렬) |
| `getChildrenByTypeAndName` | `objectId` | `MapList` (타입 오름차순, 같은 타입은 이름 내림차순) | [여러 키로 정렬](#여러-키로-정렬) |
| `getSortedStructure` | `objectId` | `MapList` (끝까지 전개한 구조. 같은 부모의 자식끼리 이름 순) | [구조 목록 정렬](#구조-목록-정렬) |

- 호출하는 법은 [호출해 보기](/jpo/api/#호출해-보기) 와 같습니다. 프로그램 이름은 `XX_UtilString` 입니다.

::: details XX_UtilString_mxJPO.java

<<< @/../JPOSample/util/XX_UtilString_mxJPO.java

:::

::: warning
샘플의 관계 이름 (`relationship_MyPartStructure`, `relationship_MyPartDocument`) 은 예시입니다. 실제 스키마의 심볼릭 이름으로 바꿔야 합니다. 데이터를 바꾸는 메서드는 없습니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `UIUtil` | `displayField` (3 형태 중 2 개 <Badge type="warning" text="폐기" />), `displayUOMTextField`, `displayUOMField`, `displayUOMComboField` (4 형태), `getHTMLForComboFiled` | 화면용 |
| `UIUtil` | `getWindowTitleName` (2 형태), `getLanguageForSpellChecker`, `getObjectCategoryJson`, `getTypeChooserValues`, `addSecureTokeninURL`, `getQuickFileRelPath`, `formatRelPath` | 화면용 |
| `UIUtil` | `logConfigurations` <Badge type="warning" text="폐기" /> | 화면용 |
| `UIUtil` | `setValue` | 화면용 |
| `UIUtil` | `toString`, `getSortedListFromMap` | OOTB JPO 에서 쓰지 않음 |
| `StringUtil` | `join(List, String, String)`, `join(StringList, StringList, String, String)` | OOTB JPO 에서 쓰지 않음 |
| `StringUtil` | `convertStringList2Vector` | OOTB 에서 쓰지 않음 |
| `StringUtil` | `findReplace` | 화면용 |
| `StringUtil` | `encrypt`, `decrypt` | 내부용 |
| `FrameworkUtil` | `trimAll`, `comparePattern`, `getIntersection` | OOTB 에서 쓰지 않음 |
| `FrameworkUtil` | `getSum`, `getAverage` (2 형태), `getMedian` (2 형태), `getMinimum`, `getMaximum`, `getStandardDeviation` (2 형태), `getSortedList`, `getFormatedNumber` | 화면용 |
| `FrameworkUtil` | `toMap` (5 형태), `toMapList` (13 형태), `toAttributeList` | `DomainObject` 의 조회, 수정 메서드가 안에서 호출함 |
| `StringUtils` (m1jsystem.jar, eMatrixServletRMI.jar) | `matches` <Badge type="warning" text="폐기" /> | `String.matches` 를 그대로 호출함 |
| `StringList` | `new StringList(int, int)` <Badge type="warning" text="폐기" /> | `new StringList()` 를 씀 |
| `StringList` | `toList`, `unmodifiableCopy` | `java.util.List` 로 복사하거나 바꿀 수 없는 복사본을 만듦. OOTB 에서 드물게 씀 |
| `StringList` | `checkForNull`, `copyOf`, `unmodifiable`, `create(Stream)`, `compareTo` (2 형태) | OOTB JPO 에서 쓰지 않음 |
| `matrix.util.List` | `setElementAt`, `insertElementAt`, `removeElementAt`, `removeAllElements`, `firstElement`, `lastElement`, `copyInto`, `ensureCapacity`, `capacity`, `trimToSize`, `clone` (모두 <Badge type="warning" text="폐기" />) | `java.util.List` 의 `add`, `set`, `get`, `remove`, `clear` 를 씀 |
| `MapList` | `sortStructure(Context, String, String, String, String)` | 화면용 |
:::
