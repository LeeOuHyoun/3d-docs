# HTML, URL, JSON <Badge type="info" text="원본 분석" />

JPO 가 HTML, URL, XML 문자열을 만들어 반환할 때 값을 넣는 자리에 맞게 바꾸는 방법 (이스케이프) 과, JSON 문자열을 만들고 읽는 방법입니다. 예제의 `part` 같은 변수는 [예제에서 쓰는 변수](/jpo/api/#예제에서-쓰는-변수) 에 있습니다. util 전체를 하고 싶은 일로 찾으려면 [유틸리티](/jpo/api/utilities) 를 봅니다.

샘플: [XX_UtilHtml_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilHtml_mxJPO.java) ([메서드별 설명](#샘플-jpo))

배경 설명은 가이드의 [HTML 이스케이프](/jpo/utils#html-이스케이프) 에 있습니다.

## 한눈에 보기

| 하고 싶은 일 | 쓸 메서드 |
| --- | --- |
| HTML 태그 사이에 값 넣기 | [`XSSUtil.encodeForHTML(context, s)`](#html-에-값-넣기) |
| HTML 속성 값 (`title="..."`) 자리에 값 넣기 | [`XSSUtil.encodeForHTMLAttribute(context, s)`](#html-에-값-넣기) |
| 스크립트 문자열 (`onclick`, `<script>`) 안에 값 넣기 | [`XSSUtil.encodeForJavaScript(context, s)`](#html-에-값-넣기) |
| URL 인자 값 넣기 | [`XSSUtil.encodeForURL(context, s)`](#url-인자-값-넣기) |
| URL 인자 값 되돌리기 | [`XSSUtil.decodeFromURL(s)`](#url-인자-값-되돌리기) |
| XML 에 값 넣기 | [`XSSUtil.encodeForXML(context, s)`](#xml-에-값-넣기) |
| JPO 가 반환할 JSON 문자열 만들기 | [`BPSJsonObjectBuilder.createJsonObjectBuilder(Json.createObjectBuilder())` → `build().toString()`](#json-문자열-만들기) |
| JSON 문자열 읽기 | [`FrameworkUtil.toJsonObject(s)`](#json-문자열-읽기) |

## HTML 에 값 넣기

`programHTMLOutput` 열이나 필드처럼 JPO 가 HTML 을 만들어 반환할 때 씁니다. 사용자가 입력한 값 (이름, 설명) 을 HTML 에 그대로 이어 붙이지 않고, 넣는 자리에 맞는 메서드로 감쌉니다.

| 넣는 자리 | 쓸 메서드 | 변환 대상 문자 |
| --- | --- | --- |
| 태그 사이의 텍스트 | `XSSUtil.encodeForHTML(context, s)` | 영문, 숫자, 공백, `,` `.` `-` `_` 밖의 모든 문자를 `&lt;`, `&#x2f;` 같은 문자 참조로. 한글도 `&#xac00;` 로 바뀜 (브라우저에는 그대로 보임) |
| 속성 값 (`title="..."`, `value="..."`) | `XSSUtil.encodeForHTMLAttribute(context, s)` | 위와 같고 공백도 `&#x20;` |
| 스크립트 문자열 (`onclick`, `<script>` 안의 `'...'`) | `XSSUtil.encodeForJavaScript(context, s)` | 영문, 숫자, `,` `.` `_` 밖의 모든 문자를 `\x3C`, `\uAC00` 같은 이스케이프로 |

| 호출 | 결과 |
| --- | --- |
| `encodeForHTML(context, "Tom & \"Jerry\" <b>")` | `Tom &amp; &quot;Jerry&quot; &lt;b&gt;` |
| `encodeForHTML(context, "O'Reilly")` | `O&#x27;Reilly` |
| `encodeForHTML(context, "가나 1/2")` | `&#xac00;&#xb098; 1&#x2f;2` |
| `encodeForHTML(context, "P-0001_A.1")` | `P-0001_A.1` |
| `encodeForHTML(context, "line1\nline2")` | `line1&#xa;line2` |
| `encodeForHTML(context, "a&amp;b")` (이미 바꾼 값) | `a&amp;amp&#x3b;b` |
| `encodeForHTMLAttribute(context, "Tom & \"Jerry\" <b>")` | `Tom&#x20;&amp;&#x20;&quot;Jerry&quot;&#x20;&lt;b&gt;` |
| `encodeForJavaScript(context, "O'Reilly")` | `O\x27Reilly` |
| `encodeForJavaScript(context, "</script><script>alert(1)")` | `\x3C\x2Fscript\x3E\x3Cscript\x3Ealert\x281\x29` |
| `encodeForJavaScript(context, "P-0001")` | `P\x2D0001` |
| `encodeForJavaScript(context, "가나")` | `\uAC00\uB098` |
| 세 메서드 모두 `null`, `""`, `"null"`, `"  "` | 전달한 값 그대로 (`null` 은 `null`) |

```java
String name = part.getInfo(context, DomainConstants.SELECT_NAME);
String html = "<span title=\"" + XSSUtil.encodeForHTMLAttribute(context, name) + "\">"
        + XSSUtil.encodeForHTML(context, name) + "</span>";
String link = "<a href=\"javascript:void(0)\" onclick=\"alert('" + XSSUtil.encodeForJavaScript(context, name) + "')\">"
        + XSSUtil.encodeForHTML(context, name) + "</a>";
```

- 감싸지 않은 값을 이어 붙이지 않습니다. 이름에 `<` 나 `"` 가 들어 있으면 화면이 깨지거나 스크립트가 실행됩니다.
- 한 값은 한 번만 감쌉니다. 두 번 감싸면 화면에 `&` 대신 `&amp;` 가 보입니다.
- 값이 `null` 이면 `null` 을 그대로 반환하므로, 이어 붙이면 화면에 `null` 이라는 글자가 나옵니다.
- 문자를 바꾸는 일은 OWASP 의 ESAPI 라이브러리가 합니다. 그 설정 (`ESAPI.properties`) 이 잘못되었으면 콘솔에 `Unable to encode the value, ...` 를 출력하고 **바꾸지 않은 값** 을 반환합니다.
- 내보내기, 인쇄 중에는 HTML 이 아니라 일반 텍스트만 반환합니다 ([표 열 function](/jpo/args#표-열-function)). 직접 만든 JSP 에서 예외 메시지를 `alert` 로 보여 줄 때도 `encodeForJavaScript` 를 씁니다 ([예외](/jpo/i18n-exception#예외)).

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `XSSUtil.encodeForHTML(context, s, false)` | 값에 서식 있는 텍스트 (RTE) 의 태그 (`<b>` 등) 가 있으면 그 태그는 HTML 로 남김. 서식을 그대로 보여 줄 값에만 쓰고, 일반 값에는 2 인자 형태를 씀 |
| `UINavigatorUtil.htmlEncode(s)` <Badge type="warning" text="폐기" /> | `&`, `<`, `>`, `"` 네 문자만 바꿈 (`'` 는 그대로) |

## URL 인자 값 넣기

링크 (`href`) 를 만들 때 `?` 뒤의 **인자 값 하나하나** 를 감쌉니다. URL 전체를 전달하면 `?`, `=`, `&`, `/` 까지 바뀌어 주소가 깨집니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `XSSUtil.encodeForURL(context, s)` | `s`: 인자 값 하나 | `String`. `URLEncoder.encode(s, "UTF-8")` 과 같은 결과 (공백은 `+`, 한글은 UTF-8 바이트의 `%XX`). `null`, `""`, `"null"`, 공백뿐이면 그대로 |

| 호출 | 결과 |
| --- | --- |
| `encodeForURL(context, "a=b&c d")` | `a%3Db%26c+d` |
| `encodeForURL(context, "가나 1/2")` | `%EA%B0%80%EB%82%98+1%2F2` |
| `encodeForURL(context, "100% (x+y)")` | `100%25+%28x%2By%29` |
| `encodeForURL(context, "P-0001_A.1")` | `P-0001_A.1` |

```java
String name = part.getInfo(context, DomainConstants.SELECT_NAME);
String url = "../common/emxTree.jsp?objectId=" + XSSUtil.encodeForURL(context, objectId)
        + "&name=" + XSSUtil.encodeForURL(context, name);
String html = "<a href=\"" + url + "\">" + XSSUtil.encodeForHTML(context, name) + "</a>";
```

- `java.net.URLEncoder.encode(s, "UTF-8")` 와 결과가 같습니다. 다른 점은 `XSSUtil` 은 `null`, `""` 를 그대로 반환하고 (`URLEncoder` 는 `null` 이면 `NullPointerException`), 예외를 던지지 않는다는 것입니다.
- 문자 인코딩은 ESAPI 설정 `Encryptor.CharacterEncoding` 을 따릅니다. OOTB 값은 `UTF-8` 입니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `XSSUtil.encodeForURL(s)` | `context` 를 받는 형태가 안에서 이것을 호출함. 결과는 같음 |
| `FrameworkUtil.encodeURL(s)` | 안에서 `XSSUtil.encodeForURL(s)` 를 그대로 호출 |
| `FrameworkUtil.encodeURL(s, "UTF-8")` | `XSSUtil` 과 규칙이 다름. `/ ? & = : ; @ $ , + * . - _` 를 그대로 둬서 값 안의 `&`, `=`, `+` 가 인자를 깨뜨림 (`"a=b&c d"` → `a=b&c%20d`). 빈 문자열이면 `null`. 문자셋 이름이 틀리면 바꿀 문자마다 `null` 이 들어감 (`"a b"` → `anullb`) |
| `FrameworkUtil.encodeNonAlphaNumeric(s, "UTF-8")` | 영문, 숫자 밖은 모두 소문자 `%xx` (`.`, `-`, `_` 도). 빈 문자열이면 `null` |
| `FrameworkUtil.encodeURLParamValues(url)`, `UINavigatorUtil.encodeURL(url)`, `UINavigatorUtil.encodeURL(context, url)` | URL 전체를 받아 `?` 뒤를 `&`, `=` 로 잘라 값 (`FrameworkUtil` 은 이름도) 을 `XSSUtil.encodeForURL` 로 바꿈. 값 안에 이미 `&`, `=` 가 있으면 잘못 자름 |
| `XSSUtil.encodeURLForServer(context, url)`, `XSSUtil.encodeURLwithParsing(context, query)` | 위와 같이 잘라 이름과 값을 바꿈. `?` 도 `&` 도 없으면 전체를 `encodeForURL` 로 바꿈 |

## URL 인자 값 되돌리기

URL 인코딩된 값을 받아 원래 문자열로 되돌릴 때 씁니다. OOTB 는 URL 로 전달된 검색 필터를 되돌린 뒤 JSON 으로 읽습니다 (emxAEFFullSearchBase_mxJPO.java).

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `XSSUtil.decodeFromURL(s)` | `s`: URL 인코딩된 값 | `String`. `URLDecoder.decode(s, "UTF-8")` 의 결과 (`+` 는 공백). `null`, `""`, `"null"`, 공백뿐이면 그대로. 되돌리다 예외가 나면 콘솔에 메시지를 출력하고 전달한 값을 그대로 반환 |

| 호출 | 결과 |
| --- | --- |
| `decodeFromURL("a+b%20c")` | `a b c` |
| `decodeFromURL("%EA%B0%80%EB%82%98")` | `가나` |
| `decodeFromURL("100%")` | `100%`. `URLDecoder` 는 `IllegalArgumentException` 을 던지지만, 이 메서드는 받은 값을 그대로 반환함 |

```java
String filter = XSSUtil.decodeFromURL("%EA%B0%80%EB%82%98+1%2F2");
```

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `FrameworkUtil.decodeURL(s, "UTF-8")` | `%xx`, `+` 밖의 문자는 1 바이트만 남기므로, 변환하지 않은 한글이 섞여 있으면 깨짐 (`"가+나"` → 깨진 문자). 빈 문자열이면 `null` |
| `java.net.URLDecoder.decode(s, "UTF-8")` | 결과는 같음. 잘못된 `%` 가 있으면 `IllegalArgumentException`, `null` 이면 `NullPointerException` 을 던짐 |

## XML 에 값 넣기

JPO 가 XML 문자열을 만들어 반환할 때 요소 내용과 속성 값을 감쌉니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `XSSUtil.encodeForXML(context, s)` | `s`: 넣을 값 | `String`. 영문, 숫자, 공백, `,` `.` `-` `_` 밖의 문자를 `&#x26;` 같은 16 진 문자 참조로. `null`, `""`, `"null"`, 공백뿐이면 그대로 |

| 호출 | 결과 |
| --- | --- |
| `encodeForXML(context, "Tom & \"Jerry\" <b>")` | `Tom &#x26; &#x22;Jerry&#x22; &#x3c;b&#x3e;` |
| `encodeForXML(context, "가나 1/2")` | `&#xac00;&#xb098; 1&#x2f;2` |

```java
String name = part.getInfo(context, DomainConstants.SELECT_NAME);
String xml = "<part id=\"" + XSSUtil.encodeForXML(context, objectId) + "\"><name>"
        + XSSUtil.encodeForXML(context, name) + "</name></part>";
```

## JSON 문자열 만들기

JPO 가 JSON 문자열을 반환해야 할 때 (위젯, AJAX 호출 등) 씁니다. 표준 JSON API (`jakarta.json`) 의 builder 를 `BPSJsonObjectBuilder` 로 감싸 값을 넣고, `build().toString()` 으로 문자열을 만듭니다. 감싸는 이유는 표준 builder 에 `null` 을 넣으면 `NullPointerException` 이 나기 때문입니다. OOTB `emxTypeAheadFullSearchBase_mxJPO.java` 의 `getQueryField` 도 이렇게 반환합니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `BPSJsonObjectBuilder.createJsonObjectBuilder(Json.createObjectBuilder())` | 감쌀 builder. `null` 이면 `IllegalArgumentException` (`builder is NULL`) | `JsonObjectBuilder` |
| `json.add(이름, 값)` | 값: `String`, `int`, `long`, `double`, `boolean`, `BigInteger`, `BigDecimal`, `JsonValue`, `JsonObjectBuilder`, `JsonArrayBuilder` | 같은 builder. 값이 `null` 이면 JSON 의 `null` 로 넣음 |
| `json.build().toString()` | 없음 | `String`. JSON 문자열 |

```java
JsonObjectBuilder json = BPSJsonObjectBuilder.createJsonObjectBuilder(Json.createObjectBuilder());
json.add("id", objectId);
json.add("name", part.getInfo(context, DomainConstants.SELECT_NAME));
json.add("status", part.getAttributeValue(context, attrStatus));
String text = json.build().toString();
```

목록은 `Json.createArrayBuilder()` 에 객체 builder 를 하나씩 `add` 합니다.

```java
MapList children = part.getRelatedObjects(context, relStructure, "*",
        StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_NAME),
        StringList.create(DomainConstants.SELECT_RELATIONSHIP_ID), false, true, (short) 1, null, null, 0);
JsonArrayBuilder rows = Json.createArrayBuilder();
for (Object o : children) {
    Map row = (Map) o;
    JsonObjectBuilder item = BPSJsonObjectBuilder.createJsonObjectBuilder(Json.createObjectBuilder());
    item.add("id", (String) row.get(DomainConstants.SELECT_ID));
    item.add("name", (String) row.get(DomainConstants.SELECT_NAME));
    rows.add(item);
}
JsonObjectBuilder result = BPSJsonObjectBuilder.createJsonObjectBuilder(Json.createObjectBuilder());
result.add("children", rows);
String text = result.build().toString();
```

- JSON 문자열 안의 따옴표, 줄바꿈 같은 이스케이프는 JSON API 가 합니다. 값을 미리 `encodeForJavaScript` 로 감싸지 않습니다.
- `Integer`, `Boolean` 값은 `int`, `boolean` 으로 바뀌어 들어가므로, `null` 이면 감싼 builder 에서도 `NullPointerException` 이 납니다. 넣기 전에 `null` 인지 확인합니다.
- 키는 `add` 한 순서대로 나옵니다. 같은 이름을 다시 `add` 하면 나중 값으로 바뀝니다.
- `import jakarta.json.Json;`, `jakarta.json.JsonObjectBuilder`, `jakarta.json.JsonArrayBuilder` 가 필요합니다. OOTB JPO 도 같은 패키지를 씁니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `Json.createObjectBuilder()` 만 쓰기 | 값이 `null` 이면 `NullPointerException`. 감싸면 JSON 의 `null` 로 들어감 |
| `FrameworkUtil.getJsonObjectFromMap(map)` | 값이 `String`, `Double`, `Boolean`, `null` 일 때만. `Integer`, `Long`, `StringList` 같은 값이면 `RuntimeException` (`Unsupported type ... in Json conversion`). OOTB 에서 쓰지 않음 |
| `UIUtil.getJSONString(jsonObject)` | 값마다 뒤에 `,` 를 붙여서 끝에 쉼표가 남으므로 (`{"a":"x",}`) 올바른 JSON 이 아님. `toolbarCode` 키는 뺌. OOTB 에서 쓰지 않음 |
| `UIUtil.getUnescapedJsonString(jsonObject)` | `toString()` 결과의 `\\x`, `\\u` 를 `\x`, `\u` 로 되돌림 (`encodeForJavaScript` 한 값을 화면 스크립트에 전달할 때). OOTB 에서 쓰지 않음 |
| `UINavigatorUtil.toJSONString(s)` | 문자열 하나를 JSON 문자열 값으로 바꿈 (`"`, `\`, 제어 문자, `</` 의 `/` 를 이스케이프하고 따옴표로 감쌈). JSON 을 직접 이어 붙일 때만 필요함. `null` 과 빈 문자열은 `""` (따옴표 두 개) 가 됨. OOTB 에서 쓰지 않음 |
| `com.matrixone.json.JSONObject`, `JSONArray` (eMatrixServletRMI.jar) | 클래스 전체 폐기 (`@Deprecated(forRemoval=true)`) |

## JSON 문자열 읽기

다른 JPO 나 화면이 전달한 JSON 문자열에서 값을 꺼낼 때 씁니다.

| 쓸 메서드 | 파라미터 | 반환값 |
| --- | --- | --- |
| `FrameworkUtil.toJsonObject(s)` | `s`: `{...}` 모양의 JSON 문자열 | `jakarta.json.JsonObject`. `json.getString("키")`, `json.getInt("키")`, `json.getJsonArray("키")` 로 꺼냄 |

```java
JsonObject json = FrameworkUtil.toJsonObject("{\"name\":\"P-0001\",\"qty\":2}");
String name = json.getString("name");
int qty = json.getInt("qty");
```

- `[...]` 모양 (배열) 은 `FrameworkUtil.toJsonArray(s)` 로 읽습니다.
- 형식이 틀린 문자열이면 `JsonParsingException`, 없는 키를 `getString("키")` 로 꺼내면 `NullPointerException`, 값이 JSON 의 `null` 이면 `ClassCastException` 이 납니다. 키가 없거나 값이 `null` 일 수 있으면 `getString("키", "")` 처럼 기본값을 함께 전달합니다.

**같은 일을 하는 다른 메서드**

| 메서드 | 쓰지 않는 이유 |
| --- | --- |
| `Json.createReader(new StringReader(s)).readObject()` | `toJsonObject` 가 안에서 그대로 호출하고 `close()` 까지 함 |
| `UINavigatorUtil.readJsonObject(json, key)` | `json.getString(key)` 와 같지만, 예외가 나면 스택 추적을 출력하고 `""` 를 반환함. 키가 없을 때의 값은 `getString(key, "")` 로 충분함. OOTB 에서 쓰지 않음 |
| `new com.matrixone.json.JSONObject(s)` (eMatrixServletRMI.jar) | 클래스 전체 폐기 (`forRemoval=true`) |

## 샘플 JPO

[XX_UtilHtml_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/JPOSample/util/XX_UtilHtml_mxJPO.java) 의 메서드입니다. 모든 메서드는 `JPO.unpackArgs(args)` 로 꺼낸 Map (`programMap`) 에서 값을 읽습니다.

| 메서드 | 받는 값 (`programMap` 의 키) | 반환값 | 보여 주는 것 |
| --- | --- | --- | --- |
| `getNameHtml` | `objectId` | `String` (`<span title="...">...</span>`) | 태그 사이와 속성 값 ([HTML 에 값 넣기](#html-에-값-넣기)) |
| `getAlertLink` | `objectId` | `String` (`onclick` 이 든 `<a>`) | 스크립트 문자열 ([HTML 에 값 넣기](#html-에-값-넣기)) |
| `getTreeLink` | `objectId` | `String` (`href` 가 든 `<a>`) | URL 인자 값 ([URL 인자 값 넣기](#url-인자-값-넣기)) |
| `decodeUrlValue` | `value` (URL 인코딩된 값) | `String` | URL 인자 값 되돌리기 ([URL 인자 값 되돌리기](#url-인자-값-되돌리기)) |
| `getPartXml` | `objectId` | `String` (`<part>` XML) | XML 에 값 넣기 ([XML 에 값 넣기](#xml-에-값-넣기)) |
| `getPartJson` | `objectId` | `String` (JSON 객체) | JSON 문자열 만들기 ([JSON 문자열 만들기](#json-문자열-만들기)) |
| `getChildrenJson` | `objectId` | `String` (`children` 배열이 든 JSON) | 목록을 JSON 배열로 ([JSON 문자열 만들기](#json-문자열-만들기)) |
| `readJsonValues` | `json` (`{"name":"...","status":"..."}`) | `Map` (`name`, `status`) | JSON 문자열 읽기 ([JSON 문자열 읽기](#json-문자열-읽기)) |

::: details XX_UtilHtml_mxJPO.java

<<< @/../JPOSample/util/XX_UtilHtml_mxJPO.java

:::

::: warning
샘플의 타입, 관계, 속성 이름은 예시입니다. 컴파일은 확인했고 서버에서 실행해 보지는 않았습니다. `jakarta.json` 은 3DSpace 의 `WEB-INF/lib` 에 없습니다. IDE 에서 컴파일하려면 `jakarta.json` API jar 를 클래스패스에 더합니다.
:::

## 다루지 않은 메서드

::: details 펼쳐 보기
| 클래스 | 메서드 | 이유 |
| --- | --- | --- |
| `XSSUtil` | `encodeForCSS` | OOTB 에서 쓰지 않음 |
| `XSSUtil` | `canonicalize` (2 형태), `strip_tags`, `getInstance` | 화면용 |
| `XSSUtil` | `getDomainName` | OOTB 에서 쓰지 않음 |
| `FrameworkUtil` | `encodeHref` | 화면용 |
| `FrameworkUtil` | `encodeBase64` | OOTB 에서 쓰지 않음 |
| `FrameworkUtil` | `getBuilderObjectClone` (2 형태), `getBuilderArrayClone`, `remove` | 내부용 |
| `UINavigatorUtil` | `htmlDecode` | 앱 전용 |
| `com.matrixone.json` | `JSONTokenizer`, `JSONUtil` | 내부용 |
:::
