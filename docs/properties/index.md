# properties 개요 <Badge type="info" text="원본 분석" />

3DSpace 화면에 보이는 텍스트(다국어)와 동작 설정은 대부분 `.properties` 파일에 있습니다. 코드는 키 이름으로 값을 읽습니다. DB 에 이름이 `.properties` 로 끝나는 [page 객체](/properties/system-settings#page-객체)가 있으면, 서버는 그 page 에 적힌 키를 파일보다 먼저 씁니다. 파일을 고쳐도 값이 그대로면 MQL `list page *.properties;` 로 그런 page 가 있는지 확인합니다.

샘플: [MyPartTrigger_mxJPO.java](https://github.com/LeeOuHyoun/3d-docs/blob/main/TriggerSample/MyPartTrigger_mxJPO.java) (문자열 리소스 키 읽기)

## 두 종류

| 종류 | 파일 예 | 내용 | 언어별 파일 |
| --- | --- | --- | --- |
| 문자열 리소스 | `emxFrameworkStringResource.properties`, `emxComponentsStringResource_ko.properties` | 라벨, 메시지, type / 속성 표시 이름 | 있음 |
| 설정 | `emxSystem.properties`, `emxComponents.properties`, `emxFrameworkCustom.properties` | 아이콘, 팝업 크기, 앱 등록, 기능 켜기 / 끄기 | 없음 |

## 파일 이름

```text
emxFrameworkStringResource.properties          기본 (영어)
emxFrameworkStringResource_ko.properties       한국어 (\uXXXX 로 적은 ASCII)
emxFrameworkStringResource_koNative.properties 한국어 원문 (CP949)
emxFrameworkStringResource_zh_CN.properties    중국어 간체
```

언어는 `_fr`(프랑스어), `_ja`(일본어), `_de`(독일어), `_en`(영어)처럼 파일 이름의 접미사로 나눕니다. `Native` 가 붙은 파일은 그 언어의 글자를 그대로 적은 원문이고, 서버는 읽지 않습니다. 서버가 읽는 것은 `Native` 가 없는 파일입니다.

자세한 규칙은 [문자열 리소스](/properties/string-resource) 에 있습니다.

## 서버 위치

서버가 읽는 `.properties` 파일은 아래 폴더에 있습니다. 설치 폴더를 모르면 `WEB-INF/web.xml` 의 `properties` 파라미터에 적힌 경로를 봅니다.

```text
<설치 폴더>/3DSpace/managed/properties/
```

공식 가이드는 `<설치 폴더>/3DSpace/STAGING/ematrix/properties` 의 파일을 고친 뒤 웹앱을 다시 배포하고 서버를 다시 시작하라고 안내합니다. 위 폴더의 파일만 고치면 다음에 배포할 때 덮어써질 수 있으므로, `STAGING` 쪽에도 같은 내용을 적어 둡니다.

## 코드에서 읽기 (요약)

| 읽는 것 | 호출 |
| --- | --- |
| 설정 값 | `EnoviaResourceBundle.getProperty(context, "emxFramework.PopupSize.Large")` |
| 문자열 (파일 지정) | `EnoviaResourceBundle.getProperty(context, "emxFrameworkStringResource", context.getLocale(), "emxFramework.Common.Name")` |
| 문자열 (앱 별칭) | `EnoviaResourceBundle.getProperty(context, "Framework", "emxFramework.Type.Part", lang)` |
| JSP 태그 | `<emxUtil:i18n localize="i18nId">emxFramework.Collections.OnlyCollection</emxUtil:i18n>` |

자세한 내용은 [문자열 리소스](/properties/string-resource#코드에서-읽기), [시스템 설정](/properties/system-settings#코드에서-읽기) 을 봅니다.

## 고친 뒤 반영

| 고친 것 | 반영 방법 |
| --- | --- |
| `.properties` 파일 | 서버 재시작. [Reload Cache](/deploy/#reload-cache) 는 파일을 다시 읽지 않음 |
| 이름이 `.properties` 로 끝나는 page 객체 | Reload Cache (`common/emxReloadCache.jsp`) |

재시작하지 않고 파일을 다시 읽게 하는 방법은 [서버 반영 절차](/deploy/#properties-파일까지-다시-읽게-하기) 에 있습니다.

::: warning OOTB 파일을 고치면 업그레이드 때 덮어써집니다
`emxSystem.properties`, `emxFrameworkStringResource*.properties` 는 제품 파일입니다. 설정은 [Custom 파일](/properties/system-settings#emxframeworkcustom-properties) 에, 메시지는 [내 앱의 문자열 파일](/properties/string-resource#내-문자열-파일-만들기) 에 둡니다. OOTB 파일에 꼭 넣어야 하는 키(타입과 속성의 표시 이름)는 시작과 끝을 주석으로 표시해 두고, 업그레이드한 뒤 다시 옮깁니다.
:::

## 이 섹션의 문서

| 문서 | 내용 |
| --- | --- |
| [문자열 리소스](/properties/string-resource) | 다국어 파일 규칙, `_ko` 와 `Native`, 키 이름 규칙, 키 추가 |
| [시스템 설정](/properties/system-settings) | `emxSystem`, `emxFrameworkCustom`, 앱 등록 키, 자주 쓰는 키, page 객체 |
