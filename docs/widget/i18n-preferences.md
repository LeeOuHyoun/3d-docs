# 언어와 사용자 환경설정 (I18n, MePreferences) <Badge type="info" text="원본 분석" />

위젯에서 지금 언어를 얻는 방법, 날짜와 숫자를 사용자 언어로 쓰는 방법, 사용자가 3DDashboard 의 "Me" 메뉴에서 정한 환경설정(Me preferences)을 읽는 방법을 정리합니다. 번역 문자열 파일(`i18n!`)은 [플러그인](/amd/plugins), REST 요청의 언어 / 시간대 값은 [REST API](/rest-api/), 위젯 자신의 설정 값은 [위젯 설정](/widget/preferences) 을 봅니다.

## 한눈에 보기

| 하고 싶은 일 | 쓸 것 | 절 |
| --- | --- | --- |
| 지금 언어 얻기 (앞 2 글자) | `widget.lang` | [지금 언어 얻기](#지금-언어-얻기) |
| NLS 파일과 같은 언어 이름 얻기 (`zh-TW`) | `I18n.getCurrentLanguage()` | [DS/UWPClientCode/I18n](#ds-uwpclientcode-i18n) |
| 날짜, 숫자를 사용자 형식으로 쓰기 | 2025 `Intl` + `widget.lang`, 2026 `DateUtils.formatDateToString` | [날짜와 숫자 쓰기](#날짜와-숫자-쓰기) |
| Me 설정 값 읽기 | `MePreferencesClientAPI.readPreferences` | [Me 환경설정 읽기](#me-환경설정-읽기) |
| Me 설정이 바뀌면 다시 그리기 | `PlatformAPI.subscribe('com.ds.mep:onPrefUpdate', ...)` | [값이 바뀔 때](#값이-바뀔-때) |
| 내 앱의 Me 설정 창 열기 | `MePreferencesClientAPI.getMePreferencesDialog` | [Me 설정 창 열기](#me-설정-창-열기) |

## 지금 언어 얻기

| 방법 | 값 예 | 정하는 곳 |
| --- | --- | --- |
| `widget.lang` | `'ko'`, `'zh'` | 위젯을 만들 때 UWA 가 브라우저 첫 언어의 앞부분을 넣음 (`Client.Locale.lang`) |
| `WidgetServices.getLanguage()` | `'ko'` | `COMPASS_CONFIG.lang` → `widget.lang` → `widget.getValue('lang')` → 최상위 창 `dsLang` → `'en'` ([WidgetServices](/widget/widget-services)) |
| `I18n.getCurrentLanguage()` | `'ko'`, `'zh-TW'`, `'pt-BR'` | `i18n!` 플러그인이 정한 언어. 로더 설정 `i18n.locale` → 브라우저 언어 → `'en'` ([언어 정하기](/amd/plugins#언어-정하기)) |
| `nls._lang` | `I18n` 과 같음 | `i18n!` 로 불러온 객체의 속성. 언어별 묶음으로 불러왔을 때만 값이 있음 ([반환받는 객체](/amd/plugins#반환받는-객체)) |
| `WUX.currentLanguage` | `'ko'` | `DS/Core/Core` 를 불러올 때 `widget.lang` → `navigator.language` |
| `window.dsLang` | `'ko'` | 앱이 직접 값을 넣는 전역 변수 (CAT3DWInfra, BksStandalone, MPFClickAndBuyComponent) |
| `swymlang` 쿠키 | `'ko'` | Me 메뉴에서 언어를 바꿀 때 `I18n.setCurrentLanguage` 가 저장함 |
| `LanguageUtils.language` <Badge type="warning" text="2026" /> | `'ko'` | `widget.lang` → `dsLang` → `navigator.language` 의 앞부분 → `'en'` |

- OOTB 위젯은 대부분 `widget.lang` 을 씁니다. `WUX.currentLanguage` 와 `LanguageUtils.language` 는 컨트롤이 내부에서 쓰는 값이고, `swymlang` 쿠키는 ENORouteMgmt 같은 앱이 날짜 형식을 정할 때 씁니다.
- `widget.lang`, `LanguageUtils.language` 에는 언어 코드의 앞부분만 들어 있습니다 (`zh-TW` → `zh`). NLS 파일 이름(`_zh-TW.js`, `_pt-BR.js`)이나 언어 목록과 맞출 때는 `I18n.getCurrentLanguage()` 를 씁니다.
- UWA 는 `widget.lang` 을 브라우저 언어로 채웁니다. 3DDashboard 가 위젯 프레임에 Me 메뉴의 언어를 넣어 주는지는 대시보드 소스가 webapps 에 없어 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- NLS 언어를 위젯 언어에 맞추려면 `i18n!` 로 처음 불러오기 전에 `require.config({ config: { i18n: { locale: widget.lang } } })` 를 호출합니다 (CAT3DWInfra 가 이렇게 함).

위젯이 아닌 단독 페이지에서도 실행되는 코드라면 아래처럼 `widget.lang` 이 없을 때 `I18n` 의 값을 씁니다. CfgBaseUX 는 이렇게 얻은 언어를 `Accept-Language` 헤더로 보냅니다.

```js
require(['DS/UWPClientCode/I18n'], function (I18n) {
  const lang = window.widget && widget.lang ? widget.lang : I18n.getCurrentLanguage();
});
```

## DS/UWPClientCode/I18n

```js
require(['DS/UWPClientCode/I18n'], function (I18n) {
  const lang = I18n.getCurrentLanguage();
  const korean = I18n.getSupportedLanguages().ko;
  const text = I18n.replace('{count} items', { count: 3 });
});
```

| 함수 | 설명 |
| --- | --- |
| `getCurrentLanguage()` | 지금 언어. 모듈을 불러올 때 `i18n!` 플러그인의 언어로 정함. 지원하지 않는 언어면 `'en'` |
| `replace(문자열, params)` | `{이름}` 을 `params.이름` 으로 바꿈. 없는 이름은 `''`. `nls.replace` 와 같은 규칙. Swym 계열이 씀 |
| `getSupportedLanguages()` | `{ ko: { shortName: 'korean', staticName: '한국어', localizedName: '...' }, ... }` 14 개 언어. `localizedName` 은 지금 언어로 쓴 이름 |
| `getDebugLanguages()` | 번역 키를 찾을 때 쓰는 개발용 언어 `devkey`, `devtrace`, `devsymbol` ([언어 정하기](/amd/plugins#언어-정하기)). `UWA.debug` 일 때만 지원 언어에 합쳐짐 |
| `setCurrentLanguage(lang, 값만바꿈?)` | 쿠키 `swymlang` 에 저장하고 (30 일, 상위 도메인) 페이지를 새로 고침. 둘째 인자가 `true` 면 둘 다 하지 않고 모듈 안의 값만 바꿈. Me 설정 창 전용 |

::: warning setCurrentLanguage 는 위젯에서 호출하지 않습니다
Me 설정 창이 언어를 저장할 때 쓰는 함수입니다. 2025 는 언어가 바뀌면 `window.location.reload()` 로 호출한 창을 새로 고칩니다. 2026 은 쿠키만 쓰고, Me 설정 창이 "새로 고침" 확인 창을 띄웁니다. 2025 에서 위젯 안에서 호출하면 위젯 프레임만 새로 고쳐집니다. 어느 버전이든 사용자 계정의 언어(Passport 프로필)는 바뀌지 않고, 같은 도메인의 다른 앱이 읽는 `swymlang` 쿠키만 바뀝니다.
:::

## 날짜와 숫자 쓰기

### 2025 <Badge type="tip" text="2025" />

OOTB 는 대부분 인자 없이 `toLocaleString()`, `toLocaleDateString()`, `toLocaleTimeString()` 을 호출합니다. 그러면 브라우저 언어와 PC 시간대로 표시됩니다. 언어를 직접 전달하는 앱은 드뭅니다 (`widget.lang` 이나, ENORouteMgmt 처럼 `swymlang` 쿠키 값을 전달).

위젯 언어에 맞추려면 `Intl` 에 `widget.lang` 을 전달합니다.

```js
const dateFormat = new Intl.DateTimeFormat(widget.lang, {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
});
cell.textContent = dateFormat.format(new Date(modified));
const count = new Intl.NumberFormat(widget.lang).format(12345.6);
```

WUX 컨트롤(날짜 입력, 그리드의 날짜 필터 등)은 `WUX.currentFormatsLanguage` 로 형식을 정합니다. 처음 값은 `widget.lang` (없으면 브라우저 언어)이고, 값을 넣으면 `WUX.onFormatsLanguageChange(fn)` 에 등록한 함수가 호출됩니다. Controls 와 Tweakers 의 컨트롤도 여기에 함수를 등록해 두고 다시 그립니다.

`DS/Utilities/DateUtils.convertToString(date, options)` 도 같은 언어를 씁니다. OOTB 앱이 이 함수를 쓰는 곳은 없습니다.

| 옵션 | 값 | 기본 |
| --- | --- | --- |
| `locale` | 언어 | `WUX.currentFormatsLanguage` → `navigator.language` |
| `dateStyle` | `'short'` (숫자), `'medium'` (월 약어), `'long'`, `'full'` (요일 포함), `'fullShortDay'` | `'medium'` |
| `timePrecision` | 값이 있으면 시:분, `'sec'` 면 초까지 | 없음 (날짜만) |
| `timeStyle` | `'23h'` 면 24 시간제 | 지역 기본 |
| `display` | `'simplified'` 면 올해 날짜는 연도를 뺌 | |

숫자에는 `DS/Utilities/Utils` 의 함수 두 개를 쓸 수 있습니다. `getDecimalSeparator(locale?)` 는 그 언어의 소수점 문자(`.` 또는 `,`)를 반환하고, `getStringFromNumber(n, locale?)` 는 숫자를 문자열로 바꾸면서 소수점만 그 문자로 씁니다. 천 단위 구분 기호는 넣지 않습니다.

### 2026 <Badge type="warning" text="2026" />

Me 설정에 "지역 형식 언어"(`RegionalFormatLanguage`)와 "ISO 8601 날짜 / 시간"(`UseISO8601ForDateAndTime`)이 생기고, 이 값을 `DS/Utilities/LanguageUtils` 가 보관합니다. 날짜는 `DateUtils.formatDateToString` 으로 씁니다. 2026 의 OOTB 앱도 이 함수를 많이 씁니다.

```js
require(['DS/Utilities/DateUtils', 'DS/Utilities/NumberUtils'], function (DateUtils, NumberUtils) {
  const modifiedText = DateUtils.formatDateToString(new Date(modified), { timePrecision: 'min' });
  const weightText = NumberUtils.formatNumberToString(12345.678, { decimals: 2, thousandsSeparator: true });
});
```

| `LanguageUtils` | 설명 |
| --- | --- |
| `language` | 화면 언어 앞부분 (위 표) |
| `regionalFormatLanguage` | 날짜, 숫자 형식 언어 (`'ko-KR'` 처럼 전체). 3DDashboard 최상위 창의 `WUX.regionalFormatLanguage` → 브라우저 언어 → `'en'`. 모듈을 불러오면 백그라운드에서 Me 설정 `Languages / RegionalFormatLanguage` 를 읽어 바꿈 |
| `useISO8601ForDateAndTime` | Me 설정 `Languages / UseISO8601ForDateAndTime` 이 `'true'` 면 `true` |
| `subscribe(이벤트, fn)` / `unsubscribe(이벤트, fn)` | `'onLanguageChange'`, `'onRegionalFormatLanguageChange'`, `'onUseISO8601ForDateAndTimeChange'`. `fn({ oldValue, newValue })` |

- 지원 언어(앞부분)는 en, fr, de, es, cs, it, ja, ko, pl, pt, ru, zh, tr 입니다. 그 밖의 값은 무시합니다.
- localStorage `deactiveRegionalFormatLanguage` 가 `'true'` 면 지역 형식을 쓰지 않고 `widget.lang` → `dsLang` → 브라우저 언어를 씁니다.
- 전역 `WUX.regionalFormatLanguage`, `WUX.useISO8601ForDateAndTime` 는 이 값을 그대로 읽고 씁니다.

`DateUtils.formatDateToString(date, options)`:

| 옵션 | 값 | 기본 |
| --- | --- | --- |
| `locale` | 언어 또는 `'ISO8601'` | `useISO8601ForDateAndTime` 이면 `'ISO8601'`, 아니면 `regionalFormatLanguage` |
| `dateStyle` | 2025 `convertToString` 과 같음 | `'medium'` |
| `datePrecision` | `'day'`, `'month'`, `'year'`, `'none'` | `'day'` |
| `timePrecision` | `'hour'`, `'min'`, `'sec'`, `'none'` | 없음 (날짜만) |
| `timeStyle`, `display` | 2025 와 같음 | |

- `'ISO8601'` 이면 `2024-05-01` 형식입니다. 시간까지 쓰면 `2024-05-01T13:05` 입니다.
- 첫 인자가 Date 가 아니면 콘솔에 오류를 남기고 `''` 를 반환합니다.
- 기본값이 Me 설정을 따르므로 `locale` 은 보통 주지 않습니다. OOTB(ENOXPackageCommonUXInfra)는 `useISO8601ForDateAndTime ? 'ISO8601' : regionalFormatLanguage` 를 직접 전달하는데 기본값과 같습니다.

| 그 밖의 함수 | 설명 |
| --- | --- |
| `DateUtils.formatDateToRelativeTime(date, { relativeTo, thresholds, rounding, customFormat, capitalizeFirstLetter })` | "3일 전" 같은 상대 시간. `Intl.RelativeTimeFormat(LanguageUtils.language)` |
| `DateUtils.getDatePlaceholder({ datePrecision, timePrecision, locale, regionLanguageOnly })` | 플레이스홀더(입력란 안내 문구, `'yyyy/mm/dd'`). `regionLanguageOnly: false` 일 때만 ISO 설정을 따름 |
| `NumberUtils.formatNumberToString(n, { locale, decimals, thousandsSeparator, useScientificNotation })` | 숫자를 문자열로 바꿈. 소수점은 지역 형식의 문자로 쓰고, `thousandsSeparator: true` 면 천 단위 구분 기호도 넣음 |
| `NumberUtils.getDecimalSeparator(locale?)` | 소수점 문자 (`regionalFormatLanguage` 기준) |
| `NumberUtils.styleFormattingInfo('percent' 또는 'unit' 또는 'currency', { locale })` | 퍼센트, 단위, 통화 기호를 붙이는 방법. `{ space, before }` 에서 `space` 는 숫자와 기호 사이에 공백이 있는지, `before` 는 기호가 숫자 앞에 오는지 |

::: warning 2026 에서 WUX.currentFormatsLanguage 가 없어집니다
2026 Core.js 에는 `WUX.currentFormatsLanguage`, `WUX.onFormatsLanguageChange` 가 없습니다. 2025 코드가 이것을 읽으면 `undefined` 이고, 값을 넣어도 컨트롤에 반영되지 않습니다. 2026 은 `LanguageUtils.regionalFormatLanguage` (또는 `WUX.regionalFormatLanguage`) 와 `WUX.onRegionalFormatLanguageChange` 를 씁니다. `DateUtils.convertToString` 도 `formatDateToString` 으로 바뀌었습니다.
:::

### 시간대

- `Date`, `Intl.DateTimeFormat` 은 브라우저(PC) 시간대를 따릅니다. OOTB 코드도 Me 설정에서 시간대를 읽지 않습니다 (2025, 2026).
- 서버에 시간대를 알릴 때 DocumentManagement 는 `new Date().getTimezoneOffset()` (분. 한국은 `-540`) 을 `e6w-timezone` 으로 보냅니다 ([REST API](/rest-api/)).

## Me 환경설정 읽기

```js
require(['DS/MePreferencesClientAPI/MePreferencesClientAPI'], function (MePreferences) {
  MePreferences.readPreferences([
    { Repository: 'cke', PreferenceNames: ['Length', 'LengthCalcDisplay', 'TrailingZeros'] }
  ]).then(function (result) {
    result.repositories.forEach(function (repo) {
      repo.preferences.forEach(function (pref) {
        console.log(repo.name, pref.name, pref.value);
      });
    });
  }).catch(function (error) {
    console.warn('MePreferences', error);
  });
});
```

- 입력은 `[{ Repository: '저장소', PreferenceNames: ['키', ...] }, ...]` 입니다. 같은 저장소를 두 번 쓰면 키를 합칩니다. 빈 배열이면 reject 합니다.
- 플랫폼 id (`PlatformAPI.getWidgetTenant()`, 없으면 `getTenant()`) 로 Compass 에서 서비스 `mepreferences` 의 주소를 찾고 `POST <mepreferences>/api/v1/preferences` 를 WAFData 로 호출합니다. 본문은 `{ repositories: [{ name, preferenceNames }] }` 입니다. 한 번 찾은 주소는 캐시에 저장합니다.
- 결과는 `{ repositories: [{ name, preferences: [{ name, value }] }] }` 입니다. [BetaOptions](#betaoptions-getmepreference) 는 `preferences` 항목의 `datatype` 도 확인합니다.
- 결과의 저장소 순서에 의존하지 말고 `name` 으로 찾습니다 (PIMwebPropertiesTabs 가 이렇게 함).
- 2026 은 익명 사용자(`window.ds.anonymous`)면 바로 reject 합니다.

::: warning 값은 문자열입니다
`value` 는 `'true'`, `'3'`, `'Millimeter'` 같은 문자열입니다. `'false'` 도 참으로 판정되므로 `if (pref.value)` 로 쓰지 않습니다. 아래처럼 boolean 으로 바꿔서 씁니다 (OOTB 의 DELWebOERCommonUtils 도 이렇게 함).
:::

```js
function readMePreference(MePreferences, repository, name) {
  return MePreferences.readPreferences([{ Repository: repository, PreferenceNames: [name] }])
    .then(function (result) {
      let value;
      (result.repositories || []).forEach(function (repo) {
        (repo.preferences || []).forEach(function (pref) {
          if (pref.name === name) {
            value = pref.value === 'true' ? true : pref.value === 'false' ? false : pref.value;
          }
        });
      });
      return value;
    });
}
```

### OOTB 가 읽는 저장소와 키

| 저장소 | 키 | 값 | 쓰는 곳 |
| --- | --- | --- | --- |
| `Languages` <Badge type="warning" text="2026" /> | `RegionalFormatLanguage`, `UseISO8601ForDateAndTime` | 지역 형식 언어, `'true'` / `'false'` | LanguageUtils, ENOProjectMgmtCommonComponents |
| `3DDashboard` | `OpenInNewTab` | `'FullScreenExperience'` 면 다른 앱을 새 탭(전체 화면)에서 엶 | TransientWidget (2025) |
| `cke` | `Length`, `LengthDisplay`, `LengthCalcDisplay`, `Angle`, `AngleDisplay`, `AngleCalcDisplay`, `Area`, `Volume`, `Mass` (각각 `Display`, `CalcDisplay`), `TrailingZeros` | 단위 이름 (PIMwebPropertiesTabs 의 `Length` 기본값은 `'Millimeter'`), 소수 자릿수 (`...CalcDisplay`), 끝자리 0 표시 | 3D 계열 앱 (PIMwebPropertiesTabs, ENOWebNavVolumeQuery, CATRelatedData3DGrid ...) |
| `VisualizationRepository`, `FrameGeneral`, `SelectionRepository`, `MeasureRepository`, `DMURepository` ... | `Gravity`, `ProjectionType`, `Select3DGeometry` ... | 3D 보기 설정 | 3DPlay, DMU, CAT3D 계열 |

- 위 표는 OOTB 코드가 읽는 이름만 모은 것입니다. 저장소와 키의 정의는 서버(mepreferences 서비스)에 있어서 전체 목록은 webapps 에 없습니다.
- PIMwebPropertiesTabs 는 `LengthCalcDisplay` 를 `parseInt` 로 바꿔 소수 자릿수로 쓰고, `TrailingZeros` 가 `'true'` 인지 확인합니다. `LengthDisplay` 는 화면 표시용 자릿수로 보이지만, `LengthCalcDisplay` 와 무엇이 다른지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 2025 에는 날짜 형식을 정하는 Me 설정을 읽는 코드가 없습니다. 2026 의 `Languages` 저장소가 그 역할을 합니다.

### BetaOptions.getMePreference

`DS/WebappsUtils/BetaOptions` 는 3DDashboard 최상위 창의 MePreferencesClientAPI 를 호출해 설정 값 하나를 읽습니다. 2025 의 TransientWidget 이 "새 탭에서 열기" 설정을 이것으로 확인합니다.

```js
require(['DS/WebappsUtils/BetaOptions'], function (BetaOptions) {
  BetaOptions.getMePreference({
    preferenceName: 'OpenInNewTab',
    preferenceValueExpected: 'FullScreenExperience'
  }).then(function (pref) {
    const openInNewTab = Boolean(pref && pref.value);
  });
});
```

- `repository` 를 빼면 `'3DDashboard'` 입니다.
- `preferenceValueExpected` 를 주면 `value` 가 "그 값과 같은지" (`true` / `false`) 로 바뀝니다. 응답의 `datatype` 이 `'boolean'` 인 설정은 비교하지 않고, 문자열 `'true'` / `'false'` 를 boolean 으로 바꿔 반환합니다.
- 서버에서 값을 읽지 못해도 reject 하지 않습니다. 2025 는 `undefined`, 2026 은 `{}` 를 반환합니다.
- 2026 은 결과를 localStorage `3DD_mePrefOpts_...` 에 저장해 두고 다음에는 그 값을 먼저 반환합니다. 백그라운드에서 다시 읽어 값이 바뀌었으면 **페이지를 새로 고칩니다**.

::: warning BetaOptions.getMePreference 는 3DDashboard 밖에서 끝나지 않습니다 (2025)
2025 는 `window.dsDashboardWindow` 가 없으면 아무것도 하지 않아서 `then` 도 `catch` 도 호출되지 않습니다. 단독 실행도 지원하는 위젯은 `MePreferencesClientAPI.readPreferences` 를 직접 호출하고 기본값을 정해 둡니다. 2026 은 `window.top` 으로 대신 찾습니다.
:::

### Me 설정 창 열기

`MePreferences` 는 [앞의 예제](#me-환경설정-읽기)처럼 불러온 `DS/MePreferencesClientAPI/MePreferencesClientAPI` 입니다.

```js
MePreferences.getMePreferencesDialog('3DSApp.' + widget.getValue('appId')).then(function (dialog) {
  if (dialog) {
    dialog.inject(widget.body);
  }
});
```

- 앱 id 앞에 `3DSApp.` 을 붙입니다 (CATWebUXPreferences, ENXNav).
- 둘째 인자는 `{ type: 'appview' 또는 'globalview' 또는 'customview', showCategoryView, preference }` 입니다. 빼면 `{ type: 'appview', showCategoryView: true }` 입니다.
- 2025 는 창 객체를 반환하므로 위 예제처럼 `inject` 로 화면에 넣습니다. MePreferencesClientAPI 를 불러오기만 해도 창 모듈(MePreferencesUIElements, MePreferencesUIBuilder)까지 함께 불러옵니다.
- 2026 은 앱 id 를 주면 창을 직접 만들지 않고 `PlatformAPI.publish('com.ds.mep:OnDialogCmd', ...)` 로 3DDashboard 에 열어 달라고 한 뒤 `null` 을 반환합니다. 그래서 `if (dialog)` 확인이 필요합니다. 창 모듈은 이 함수를 호출할 때 불러옵니다.

## 값이 바뀔 때

Me 설정이 저장되면 PlatformAPI 메시지 `com.ds.mep:onPrefUpdate` 가 발행됩니다. 구독하고 해제하는 방법은 [PlatformAPI](/widget/platform-api#publish-subscribe) 와 같습니다.

```js
require(['DS/PlatformAPI/PlatformAPI'], function (PlatformAPI) {
  const subscription = PlatformAPI.subscribe('com.ds.mep:onPrefUpdate', function (data) {
    if (!Array.isArray(data) || !data[1] || !data[1].preferences) {
      return;
    }
    const tenantId = data[2] && data[2].tenantId;
    const myTenant = PlatformAPI.getWidgetTenant() || PlatformAPI.getTenant();
    if (tenantId && tenantId !== myTenant) {
      return;
    }
    JSON.parse(data[1].preferences).repositories.forEach(function (repo) {
      repo.preferences.forEach(function (pref) {
        if (repo.name === 'cke' && pref.name === 'Length') {
          applyLengthUnit(pref.value);
        }
      });
    });
  });
});
```

- 데이터는 항목이 3 개인 배열입니다. `data[1].preferences` 는 바뀐 값의 JSON **문자열** (`{ repositories: [...] }`), `data[2].tenantId` 는 플랫폼 id 입니다 (VisuMePreferences, ENO3DUtils, 3DPlayReviewExperience 가 이렇게 읽음). `data[0]` 의 내용은 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 다른 플랫폼의 변경일 수 있으므로 `tenantId` 를 `getWidgetTenant()` (없으면 `getTenant()`) 와 비교합니다 (MePreferencesModalDialog 가 이렇게 함).
- 이 메시지를 발행하는 코드는 webapps 에 없습니다. 3DDashboard 나 서버 알림이 발행하는 것으로 보이며, 다른 탭에서 바꾼 경우에도 받는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
- 언어 변경은 이 메시지로 처리하지 않습니다. 2025 는 Me 설정 창이 페이지를 새로 고치고, 2026 은 "새로 고침" 확인 창을 띄웁니다.
- 2026 에서 지역 형식 언어가 바뀌는 것은 `LanguageUtils.subscribe('onRegionalFormatLanguageChange', fn)` 로 알 수 있습니다. 날짜 입력 컨트롤은 이때 다시 그리고, `destroy` 할 때 `unsubscribe` 합니다.

## 그 밖의 모듈

| 모듈 | 내용 |
| --- | --- |
| `DS/WebSystem/Nls` | 3DPlay 계열이 번역 파일(CATNls)을 불러오는 모듈 (`nls(파일, 키, 콜백)`, `loadNls`). 안에서 `DS/RuntimeView/NLSManager` 를 씀. 위젯 번역에는 이것 말고 `i18n!` 을 씀 |
| `DS/MePreferencesClientCacheMgr/MePreferencesClientCacheMgr` | 브라우저 Cache Storage `MePreferences` 에 응답 저장 (`retrieveCache`, `addCache`, `deleteCache`, `retrieveEtag`). Me 설정 창 내부용 |
| `DS/MePreferencesClientCacheMgr/MePreferencesClientCacheHelper` | `GET <mepreferences>/api/v1/version` 응답을 sessionStorage 에 저장. 내부용 |
| `DS/MePreferencesClientUtilities/MePreferencesPlatformServicesUtils` | `getTenant()`, `getServiceUrl(tenant, 'mepreferences')`, `callRestAPI(body, url, method, options)`, `setMyProfileLang(lang)` (Passport `my-profile/update/language/언어`). readPreferences 가 씀 |
| `DS/MePreferencesClientUtilities/MePreferencesWriter` | 저장 `PUT <mepreferences>/api/v1/preferences` (본문 `{ repositories: [{ name, preferences: [{ name, value }] }] }`, 값은 문자열). Me 설정 창 내부용 |
| `DS/UWPClientCode/BetaOptions` | Me 설정 창의 Beta 옵션 (`getSupportedBetaOptions`, `setBetaOptionsValues`) |

## 2026 변경

| 항목 | 2025 | 2026 |
| --- | --- | --- |
| 지역 형식 언어 | 없음. `WUX.currentFormatsLanguage` 는 위젯 언어 | Me 설정 `Languages / RegionalFormatLanguage`, `LanguageUtils.regionalFormatLanguage`, `WUX.regionalFormatLanguage` |
| ISO 8601 날짜 | 없음 | `Languages / UseISO8601ForDateAndTime` |
| 날짜를 문자열로 | `DateUtils.convertToString` | `DateUtils.formatDateToString`, `formatDateToRelativeTime`, `getDatePlaceholder` |
| 숫자를 문자열로 | `Utils.getDecimalSeparator`, `getStringFromNumber` | `NumberUtils.formatNumberToString`, `getDecimalSeparator`, `styleFormattingInfo`. `Utils.getStringFromNumber` 없어짐 |
| WUX 전역 | `currentFormatsLanguage`, `onFormatsLanguageChange` | 없어짐 → `regionalFormatLanguage`, `useISO8601ForDateAndTime`, `onRegionalFormatLanguageChange` |
| `WUX.currentLanguage` | `widget.lang` → `navigator.language` | `LanguageUtils.language` (`dsLang` 도 확인함) |
| `I18n.setCurrentLanguage` | 쿠키 저장 + 페이지 새로 고침 (둘째 인자가 `true` 면 둘 다 안 함) | 쿠키만 저장 (둘째 인자 없음). 모듈을 불러올 때도 지금 언어로 쿠키를 한 번 저장함 |
| `readPreferences` | 누구나 호출 | 익명 사용자는 reject |
| `getMePreferencesDialog` | 창을 만들어 반환함 | 3DDashboard 에 요청하고 `null` |
| `BetaOptions` | 최상위 창이 없으면 끝나지 않음 | `window.top` 사용, localStorage 캐시, 값이 바뀌면 페이지 새로 고침 |
| 새 탭에서 열기 | `3DDashboard / OpenInNewTab` | `DS/Dashboard/Utils.getAppUserPreferences({ appId, isThirdPartyApp })` 의 `preferences.openInNewTab` ([TransientWidget](/widget/transient-widget#동작-방식)) |

- `DS/Dashboard/Utils` 는 3DDashboard 최상위 창의 모듈이라 webapps 에 없습니다. `getAppUserPreferences` 가 `openInNewTab` 말고 무엇을 반환하는지는 확인하지 못했습니다 <Badge type="danger" text="검증 필요" />.
