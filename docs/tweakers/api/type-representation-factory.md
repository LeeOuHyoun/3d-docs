---
title: TypeRepresentationFactory API
---

# TypeRepresentationFactory API <Badge type="info" text="원본 분석" />

타입 이름으로 편집기를 만들고, 사용자 타입과 enum 을 등록합니다. 사용법은 [사용자 타입 등록](/tweakers/custom-type), [편집기 단독 사용](/tweakers/standalone#타입-이름으로-만들기) 에 있습니다.

```js
const factory = new TypeRepresentationFactory();
factory.registerEnum('partStatus', ['작업중', '승인']);
factory.generateView('승인', { typePath: 'partStatus' }).then(function (tweaker) { tweaker.inject(el); });
```

## 생성자 옵션

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| <code>directory</code> | 전역 저장소 | 타입 저장소. 생략하면 모든 인스턴스가 같은 전역 저장소를 씀 |
| <code>preLoadTemplates</code> | <code>true</code> | 템플릿 모듈 미리 불러오기 |
| <code>onReady</code> | - | 미리 불러오기가 끝나면 호출. 끝난 뒤에 지정해도 바로 호출 |

## 이미 있는 인스턴스

| 얻는 곳 | 설명 |
| --- | --- |
| <code>grid.getTypeRepresentationFactory()</code> | 모든 DataGridView 가 공유하는 인스턴스 |
| <code>tree.getTypeRepresentationFactory()</code> | Tree 인스턴스별 |
| <code>toolbar.typeRepresentationFactory</code> | GeneratedToolbar 가 쓰는 인스턴스 |

저장소가 전역이므로 어느 인스턴스로 등록해도 결과는 같습니다.

## 메서드

| 메서드 | 반환값 | 설명 |
| --- | --- | --- |
| <code>registerTypeRepresentations(obj)</code> | - | <code>{ 이름: { stdTemplate, inlinedTemplate?, semantics? } }</code> 등록. JSON 문자열도 받음. 이미 있는 이름은 무시 |
| <code>getRegisteredTypeRepresentation(name)</code> | 정의 / undefined | 등록된 타입 정의 객체 반환 |
| <code>registerEnum(name, values)</code> | - | enum 하나 등록. values 는 배열, 객체, 함수 지원 |
| <code>getRegisteredEnum(name)</code> | values | 등록된 enum 값 목록 반환 |
| <code>registerTypeTemplates(obj)</code> | - | <code>{ 템플릿id: { path, options } }</code> 등록. <code>path</code> 없는 항목, 이미 있는 id 는 무시 |
| <code>getRegisteredTypeTemplate(id)</code> | <code>{ path, options }</code> | 등록된 템플릿 정보 반환 |
| <code>generateView(value, opts)</code> | Promise / - | 편집기 생성. 아래 참고 |
| <code>destroy()</code> | - | 재사용 풀(pool) 중 사용하지 않는 편집기만 정리 |

여러 enum 을 한 번에 등록하는 메서드는 없습니다. 꼭 필요하면 `factory.options.directory.registerEnumerations({ 이름: 값, ... })` 를 씁니다.

## generateView

`generateView(value, opts)`. `onViewCreated` 와 `onFailure` 를 둘 다 생략하면 편집기를 결과로 주는 Promise 를 반환합니다.

| 키 | 설명 |
| --- | --- |
| <code>typePath</code> | 타입 이름, enum 이름, 또는 [typePath 문법](/tweakers/custom-type#typepath-문법) |
| <code>semantics</code> | 편집기 옵션. 타입 정의의 semantics 보다 우선 |
| <code>readOnly</code> | 읽기 전용 여부. semantics 가 아니라 여기에 넣음 (semantics 에 boolean true 를 넣으면 false 로 처리됨) |
| <code>escapeHTML</code> | HTML 특수 문자 이스케이프 여부. semantics 가 아니라 여기에 넣음 (semantics 에 boolean true 를 넣으면 false 로 처리됨) |
| <code>touchMode / icon / valueType</code> | 생성할 편집기에 직접 전달할 공통 속성 |
| <code>context</code> | <code>'stdTemplate'</code> (기본) 또는 <code>'inlinedTemplate'</code> (한 줄 모양) |
| <code>onViewCreated(tweaker)</code> | 생성 완료 콜백 |
| <code>onFailure(err)</code> | 실패 콜백. <code>{ message, data, typePath, typeRep }</code> |

## 2026 버전 차이

| 항목 | 내용 |
| --- | --- |
| <code>getTemplateIdentifierFromTypeRep</code> | 인스턴스 메서드에서 static 으로 바뀜. <code>factory.getTemplateIdentifierFromTypeRep(...)</code> 은 2026 에서 오류 |
| <code>generateTweaker</code> | 템플릿이 준비되어 있으면 편집기를 바로 반환, 아니면 Promise |
| <code>getTweakerStaticHeight / getTweakerStaticStringFromValue</code> <Badge type="warning" text="2026" /> | 편집기를 만들지 않고 높이 / 표시 문자열 계산 |
| <code>loadTemplateAndExecute(value, options, fn)</code> <Badge type="warning" text="2026" /> | 위 세 함수가 같이 쓰는 함수. <code>options.typeRep</code> 로 템플릿을 찾고 semantics 를 합친 뒤 <code>fn(편집기 class, 템플릿, value, semantics, options)</code> 을 호출. 템플릿 파일이 아직 로드되지 않았으면 불러온 뒤 실행하는 Promise 를 반환함. 템플릿을 찾지 못하면 <code>options.onFailure</code> 호출. 앱에서 직접 호출하는 곳은 없음 |
| <code>directory</code> 의 부모 저장소 | 2025 에서는 부모 저장소 조회가 실제로 동작하지 않음. 2026 에서 수정됨 (기본 전역 저장소만 쓰면 영향 없음) |
