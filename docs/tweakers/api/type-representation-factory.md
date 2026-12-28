---
title: TypeRepresentationFactory API
---

# TypeRepresentationFactory API <Badge type="info" text="원본 분석" />

타입 이름으로 편집기를 만들고, 사용자 타입과 enum 을 등록하는 클래스입니다. 사용법은 [사용자 타입 등록](/tweakers/custom-type), [편집기 단독 사용](/tweakers/standalone#타입-이름으로-만들기) 에 있습니다.

```js
const factory = new TypeRepresentationFactory();
factory.registerEnum('partStatus', ['작업중', '승인']);
factory.generateView('승인', { typePath: 'partStatus' }).then(function (tweaker) { tweaker.inject(el); });
```

## 생성자 옵션

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>directory</code> | 전역 저장소 | 타입, enum, 템플릿을 등록해 두는 저장소. 넣지 않으면 모든 인스턴스가 같은 전역 저장소를 씀 |
| <code>preLoadTemplates</code> | <code>true</code> | 편집기 모듈을 미리 불러올지 여부. false 면 그 타입의 편집기를 처음 만들 때 불러옴. 저장소에 값이 하나만 있으므로 나중에 만든 인스턴스의 값으로 바뀜 |
| <code>onReady</code> | - | 미리 불러오기가 끝나면 호출되는 함수. 이미 다 불러왔으면 생성자 안에서 바로 호출되어 <code>const factory</code> 변수에 아직 값이 없으므로, 함수 안에서는 <code>this</code>(이 인스턴스)를 씀. <code>factory.onReady = 함수</code> 로 나중에 넣어도 됨 |

## 이미 있는 인스턴스

| 얻는 곳 | 설명 |
| --- | --- |
| <code>grid.getTypeRepresentationFactory()</code> | 모든 DataGridView 가 함께 쓰는 인스턴스 |
| <code>tree.getTypeRepresentationFactory()</code> | Tree 마다 따로 만든 인스턴스 |
| <code>toolbar.typeRepresentationFactory</code> | GeneratedToolbar 가 쓰는 인스턴스. <code>grid.setToolbar</code> 로 만든 툴바는 그리드의 인스턴스를 쓰고, 직접 만든 툴바는 넣지 않으면 새로 만듦 |

모두 같은 전역 저장소를 쓰므로 어느 인스턴스로 등록해도 결과는 같습니다.

## 메서드

| 메서드 | 반환값 | 설명 |
| --- | --- | --- |
| <code>registerTypeRepresentations(obj)</code> | - | 타입 등록. <code>{ 이름: { stdTemplate, inlinedTemplate?, semantics? } }</code> 객체나 JSON 문자열을 받음. 이미 있는 이름은 무시하고 처음 등록한 것을 그대로 둠 |
| <code>getRegisteredTypeRepresentation(name)</code> | 타입 정의 / undefined | 등록한 타입의 정의. 없는 이름이면 undefined |
| <code>registerEnum(name, values)</code> | - | enum 하나 등록. values 는 배열, 객체, 함수. 이미 있는 이름은 무시함 |
| <code>getRegisteredEnum(name)</code> | values / undefined | 등록한 enum 의 values. 없는 이름이면 undefined |
| <code>registerTypeTemplates(obj)</code> | - | 템플릿(편집기 모듈과 기본 옵션) 등록. <code>{ 템플릿id: { path, options } }</code> 객체나 JSON 문자열을 받음. <code>path</code> 는 편집기의 AMD 모듈 이름. <code>path</code> 없는 항목, 이미 있는 id 는 무시함 |
| <code>getRegisteredTypeTemplate(id)</code> | <code>{ path, options }</code> / undefined | 등록한 템플릿. 없는 id 면 undefined |
| <code>generateView(value, opts)</code> | Promise / undefined | 편집기를 만듦 ([generateView](#generateview)) |
| <code>destroy()</code> | - | 다 쓴 편집기를 모아 둔 재사용 목록(pool)을 정리함. 화면에 붙어 있는 편집기는 정리하지 않으므로 각각 <code>tweaker.destroy()</code> 를 호출함 |

여러 enum 을 한 번에 등록하려면 저장소의 메서드 `factory.options.directory.registerEnumerations({ 이름: 값, ... })` 를 씁니다.

## generateView

`generateView(value, opts)` 는 편집기를 결과로 주는 Promise 를 반환합니다. `onViewCreated` 나 `onFailure` 를 넣으면 `undefined` 를 반환하고 결과는 그 함수로만 전달합니다.

| 키 | 설명 |
| --- | --- |
| <code>typePath</code> | 타입 이름, enum 이름, 또는 [typePath 문법](/tweakers/custom-type#typepath-문법). 생략하면 값의 종류(<code>string</code>, <code>number</code>, <code>boolean</code>, <code>date</code> 등)에 맞춰 정해짐 |
| <code>semantics</code> | 편집기 옵션 ([semantics](/tweakers/api/semantics)). 타입 정의의 semantics 보다 우선함 |
| <code>readOnly</code> | 읽기 전용 여부. semantics 에 true 를 넣으면 적용되지 않으므로 여기에 넣음 |
| <code>escapeHTML</code> | 입력한 HTML 특수 문자를 이스케이프해 저장할지 여부 ([semantics](/tweakers/api/semantics#공통-tweakerbase)). semantics 에 true 를 넣으면 적용되지 않으므로 여기에 넣음 |
| <code>touchMode / icon</code> | 편집기에 전달할 속성. semantics 에 있는 값보다 우선함 |
| <code>valueType</code> | 값의 형식. <code>float</code> 타입에 <code>'integer'</code> 를 넣으면 정수로 반올림함. semantics 에 넣으면 타입 이름으로 바뀌므로 여기에 넣음 |
| <code>context</code> | <code>'stdTemplate'</code>(기본) &#124; <code>'inlinedTemplate'</code>(그리드 셀처럼 한 줄에 맞춘 모양) |
| <code>onViewCreated(tweaker)</code> | 편집기를 만든 뒤 호출되는 함수 |
| <code>onFailure(err)</code> | 만들지 못했을 때 호출되는 함수. <code>err</code> 는 <code>{ message, data, typePath, typeRep }</code>. Promise 로 받으면 같은 객체를 <code>catch</code> 에서 받음 |

::: warning opts 와 semantics 객체는 호출할 때마다 새로 만듭니다
`generateView` 는 전달한 두 객체에 내부 값을 써 넣습니다. 같은 `opts` 로 다시 호출하면 Promise 대신 `undefined` 가 반환되고, `integer` 에 쓴 `semantics` 를 `float` 에 다시 쓰면 `decimals: 0` 이 따라와 소수가 보이지 않습니다.
:::

## 2026 버전 차이

| 항목 | 내용 |
| --- | --- |
| <code>getTemplateIdentifierFromTypeRep</code> | 인스턴스 메서드에서 static 으로 바뀜. <code>factory.getTemplateIdentifierFromTypeRep(...)</code> 은 2026 에서 오류이므로 <code>TypeRepresentationFactory.getTemplateIdentifierFromTypeRep(...)</code> 으로 씀 |
| <code>generateTweaker(value, options)</code> | 2026 은 만든 편집기를 반환함 (편집기 모듈을 아직 불러오지 않았으면 Promise). 2025 는 반환값이 없어 <code>options.onViewCreated</code> 로 받아야 함. 보통은 두 버전에서 똑같이 동작하는 <code>generateView</code> 를 씀 |
| <code>getTweakerStaticHeight(options, width) / getTweakerStaticStringFromValue(value, options, { context: 'export' })</code> <Badge type="warning" text="2026" /> | 편집기를 만들지 않고 높이 / 표시할 문자열을 계산함 (그리드가 행 높이를 정할 때와 내보낼 때 씀). <code>options.typeRep</code>(타입 정의)이 없으면 undefined |
| <code>loadTemplateAndExecute(value, options, fn)</code> <Badge type="warning" text="2026" /> | 위 세 메서드가 함께 쓰는 내부 메서드. OOTB 화면에서 직접 호출하지 않음 |
| <code>directory</code> 의 부모 저장소 | 따로 만든 저장소에 <code>parentDirectory</code> 를 넣으면 2026 부터 부모 저장소에 등록된 타입도 찾음. 2025 는 넣어도 찾지 못함. 전역 저장소만 쓰면 관계없음 |
