# 서버 정보와 관리 <Badge type="info" text="원본 분석" />

서버의 버전, 설정, 저장소, 라이선스, 실행 상태, 검색 색인을 보는 명령입니다. 객체를 다루는 명령과 달리 **서버 전체** 에 영향을 주는 것이 섞여 있습니다. 아래 표에서 영향을 먼저 확인하고 씁니다.

## 한눈에 보기

**보기만 하는 문장.** 업무 중에 써도 됩니다.

| 하고 싶은 일 | 문장 |
| --- | --- |
| 서버 버전 | `version;` |
| 서버 설정 전체 | `print config;` |
| ini 설정 하나 | `print system inivar MX_TRACE_FILE_PATH;` |
| 대소문자를 구별하는 서버인지 | `print system casesensitive;` |
| vault 목록 | `list vault;` |
| 파일 저장소와 경로 | <code>list store * select name type path dump &#124;;</code> |
| 라이선스가 있는지 | <code>check product license 'ENO_BPS_TP' dump &#124;;</code> |
| 이 라이선스를 가진 사람 | <code>print product 'ENO_BPS_TP' select person dump &#124;;</code> |
| 지금 서버에서 실행 중인 작업 | `monitor server;` `monitor context;` |
| 검색 색인 상태 | `status searchindex vault 'eService Production';` |

**서버나 다른 사용자에게 영향을 주는 문장.** 관리자가, 개발 서버에서 먼저 해 보고, 업무 시간을 피해 씁니다.

| 문장 | 영향 |
| --- | --- |
| `set system ...` | 서버 설정이 바뀜 |
| `kill transaction session ...` | 다른 사람의 작업이 취소됨 |
| `start searchindex ...` | 색인하는 동안 서버와 데이터베이스가 바빠짐 |
| `clear searchindex ...` | 검색 결과가 사라짐. 다시 색인할 때까지 검색이 안 됨 |
| `clear vault ...`, `clear all` | **데이터가 지워짐. 쓰지 않습니다** |
| `add`, `modify`, `delete` + `vault`, `store`, `site`, `location` | 저장 위치가 바뀜. 파일을 열지 못하게 될 수 있음 |
| `trace ... all` | 모든 세션을 기록해 느려짐 ([trace](/schema/api/program#trace)) |

## version

서버의 버전을 한 줄로 보여 줍니다. 버전에 따라 쓸 수 있는 문법이 다르므로 문제를 알릴 때 함께 적습니다.

```text
version;
```

설치된 앱의 버전은 프로그램 객체의 property 에 있습니다.

```text
print program eServiceSystemInformation.tcl select property dump |;
print program eServiceSystemInformation.tcl select property[appVersionLibraryCentral].value dump;
```

## print system

서버의 설정 값을 봅니다. 값은 바뀌지 않습니다.

**문법**

```text
print system 항목;
print config [!full] [!index];
```

| 문장 | 보여 주는 것 |
| --- | --- |
| `print system casesensitive;` | `CaseSensitive=On` 또는 `CaseSensitive=Off` |
| `print system inivar 이름 [dump];` | `enovia.ini` 설정 하나. 서버에서 실제로 쓰는 값 |
| `print system database;` | 데이터베이스 정보 |
| `print system executable;` | 서버의 `mql` 실행 파일 위치 |
| `print system searchindex;` | 지금 쓰는 검색 색인 설정 XML ([searchindex](#searchindex)) |
| `print config;` | 버전, 데이터베이스, 설정을 모은 보고서 |
| `print config !full;`, `!index` | 짧은 보고서, 색인 정보를 뺀 보고서 |

**예**

```text
print system casesensitive;
```

```text
CaseSensitive=On
```

자주 보는 ini 설정입니다.

```text
print system inivar MATRIXINSTALL;
print system inivar MX_TRACE_FILE_PATH;
print system inivar MX_SMTP_HOST;
```

- 결과를 그대로 다른 사람에게 보내지 않습니다. 서버 주소와 경로가 들어 있습니다.
- `print config` 는 항목이 많습니다. 먼저 `!full` 로 봅니다. `!full` 과 `!index` 가 정확히 무엇을 빼는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

**바꾸기**

```text
set system inivar set 이름 값;
```

서버를 다시 시작하지 않고 설정을 바꿉니다. OOTB 는 이관 도구에서 잠깐 바꿨다가 되돌릴 때 씁니다. 영향이 이 세션까지인지 서버 전체인지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" /> 오래 쓸 값은 `enovia.ini` 를 고치고 서버를 다시 시작합니다.

## vault, store, site

| 이름 | 설명 |
| --- | --- |
| vault | 업무 객체의 **정보** 를 나눠 저장하는 곳. 업무 객체는 vault 하나에 속함 |
| store | 객체에 체크인한 **파일** 을 저장하는 곳. 정책이 어느 store 를 쓸지 정함 |
| location | store 의 파일을 복사해 두는 다른 위치 |
| site | 가까운 location 들의 묶음. 사람에게 정해 두면 가까운 곳에서 파일을 받음 |

**문법**

```text
list vault|store|site|location [이름패턴] [where "조건"] [select 항목 ...] [dump [구분자]];
print vault|store|site|location 이름 [select 항목 ...] [dump [구분자]];
```

| 종류 | 자주 보는 항목 |
| --- | --- |
| vault | `name`, `description`, `oid`, `suffix` (데이터베이스 테이블 이름 뒤에 붙는 접미사), `interface`, `property[이름].value` |
| store | `name`, `type`, `path`, `host`, `fcsurl`, `location`, `description` |
| location | `name`, `fcsurl`, `path`, `description` |
| site | `name`, `location`, `description` |

**예**

```text
list vault;
```

```text
ADMINISTRATION
eService Administration
eService Production
```

```text
list store * select name type path dump |;
```

```text
STORE|captured|/data/stores/plm
```

파일이 어디로 가는지 따라가 봅니다. 정책의 store 를 찾고, 그 store 의 경로를 봅니다.

```text
print policy 'MyPartPolicy' select store dump;
print store 'STORE' select path fcsurl location dump |;
```

이 사람이 어느 site 에서 파일을 받는지, 그 site 에 어떤 location 이 있는지 봅니다.

```text
print person 'userA' select site dump;
print site 'MySite' select location dump |;
```

- `list vault` 는 시스템용 vault 를 빼고 보여 줍니다. 모두 보려면 `list vault * includesystemvault;` 를 씁니다.
- 다른 서버의 vault 를 연결해 쓰는 환경이면 `list server;` 로 연결된 서버를 봅니다.
- 객체의 vault 바꾸기는 관리자만 할 일입니다. 커스텀 데이터는 `eService Production` 에 만듭니다.

## 라이선스

라이선스는 **제품(product)** 단위로 사람에게 할당합니다. 제품 이름은 `ENO_BPS_TP` 같은 영문 코드입니다.

**문법**

```text
check license;
check product license 제품 [제품 ...] [dump [구분자]];
list product [이름패턴] [where "조건"] [select 항목 ...] [dump [구분자]];
print product 제품 [select 항목 ...] [dump [구분자]];
modify product 제품 add person 사용자 | remove person 사용자;
modify person 사용자 add product 제품 | remove product 제품;
```

| 문장 | 하는 일 |
| --- | --- |
| `check license` | 서버의 라이선스가 곧 만료되는지 확인. OOTB 가 만료 알림 메일을 보낼 때 씀 |
| `check product license P` | **지금 접속한 사람이** 그 제품을 쓸 수 있는지. `dump` 를 붙이면 제품마다 `true` / `false` |
| `modify product P add person U` | 라이선스 할당. `modify person U add product P` 와 같음 |

| 항목 (product 의 select) | 값 |
| --- | --- |
| `name`, `title` | 코드, 화면에 보이는 이름 |
| `person` | 할당된 사람들 |
| `casualhour[40].person` | 시간제(casual) 로 할당된 사람들. `40` 은 시간 수 |
| `derivative` | 이 제품이 있으면 함께 쓸 수 있는 제품 |
| `technical` | 직접 할당하지 않는 내부 제품인지 |

**예**

```text
check product license 'ENO_BPS_TP' 'ENO_AEF_TP' dump |;
```

```text
true|false
```

```text
list product * where "!technical" select name title dump |;
print product 'ENO_BPS_TP' select person dump |;
print person 'userA' select product dump |;
mod product 'ENO_BPS_TP' add person 'userA';
```

- 라이선스가 없는 기능을 쓰면 오류 `#1500039` 가 납니다. `print person ... select product` 로 할당을 먼저 봅니다.
- 화면에 메뉴가 안 보이면 역할과 라이선스를 둘 다 확인합니다. 역할이 맞아도 라이선스가 없으면 보이지 않을 수 있습니다.
- 할당은 사용자 관리 화면에서 하고 MQL 은 확인에 씁니다. OOTB 화면은 할당하기 전에 라이선스가 남았는지 따로 확인합니다. MQL 로 할당할 때도 막아 주는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

## monitor

지금 서버가 무엇을 하고 있는지 봅니다. 서버가 느리거나 멈춘 것 같을 때 씁니다.

**문법**

```text
monitor server [xml];
monitor context [xml | !xml] [summary | !summary];
```

| 문장 | 보여 주는 것 |
| --- | --- |
| `monitor server;` | 서버 버전, 시작 시각, 프로세스 번호, 실행 중인 스레드 |
| `monitor context;` | 접속해 있는 세션, 메모리, 데이터베이스 연결 수 |
| `xml` | 프로그램이 읽는 XML 로 |
| `summary`, `!summary` | 요약을 넣기, 빼기 |

- 다른 사람의 세션까지 보이는 문장이라 OOTB 도 관리자로 바꾼 뒤에 실행합니다. 일반 사용자에게 막혀 있는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />
- 여러 서버로 나눠 운영하는 환경이면 접속한 서버 하나의 상태만 나옵니다.

**멈춘 작업 강제로 끝내기**

```text
kill transaction session 세션id true;
```

그 세션의 트랜잭션을 되돌립니다. `transaction` 은 `trans` 로 줄여 써도 되고, 끝의 `true` 는 OOTB 가 늘 붙이는 값입니다. OOTB 는 사용자가 브라우저를 닫아 버린 긴 작업을 이 문장으로 끝냅니다. 세션 id 는 `monitor server xml;` 결과에 스레드마다 `sessionId` 로 나옵니다. 그 값을 그대로 넣으면 되는지는 확인하지 못했습니다. <Badge type="danger" text="검증 필요" />

- 그 사람이 저장하던 내용은 모두 사라집니다. 먼저 본인에게 확인합니다.
- 객체가 잠겨서 기다리는 작업이라면 그 세션을 끝내도 잠금은 풀리지 않습니다. 객체를 잠근 쪽의 [열어 둔 트랜잭션](/schema/api/session#트랜잭션) 을 먼저 찾습니다.

## searchindex

화면의 전체 검색은 데이터베이스가 아니라 따로 만든 **색인** 을 봅니다. 방금 만든 객체가 `temp query` 에는 나오는데 화면 검색에 안 나오면 색인부터 확인합니다. 색인할 타입과 속성은 [설정 XML](#설정-xml) 이 정합니다.

**문법**

```text
print system searchindex [file 파일];
status searchindex vault 볼트;
start searchindex mode partial vault 볼트;
clear searchindex ...;
```

| 문장 | 하는 일 |
| --- | --- |
| `print system searchindex` | 지금 쓰는 설정 XML. `file` 을 붙이면 파일로 저장 |
| `print system searchindexdefault`, `searchindexcustom` | OOTB 기본 설정, 회사에서 추가한 설정 |
| `status searchindex vault V` | 색인 상태 |
| `start searchindex mode partial vault V` | 마지막 색인 뒤에 **바뀐 것만** 색인 |
| `clear searchindex` | 색인 지우기. 쓰지 않음 |

**예**

```text
print system searchindex file 'C:/work/config.xml';
status searchindex vault 'eService Production';
start searchindex mode partial vault 'eService Production';
```

- 새 타입이나 속성을 설정에 더했으면 이미 있던 객체는 전체를 다시 색인해야 나옵니다. 오래 걸리므로 시간을 정해 관리자가 합니다. <Badge type="danger" text="검증 필요" />
- 설정 XML 을 바꿔 넣는 방법은 서버 관리자와 정합니다. 잘못 넣으면 전체 검색이 멈춥니다.

### 설정 XML

새 타입이나 속성을 화면 검색에서 찾으려면 설정 XML 에 항목을 더합니다.

```xml
<BOTYPE name="MyPart" includes="basic,MyPartFields"/>
<BOTYPEFIELDS name="MyPartFields">
    <FIELD name="MyPart.MyColor" customized="true" fts="true" searchable="true"
           select="attribute[MyColor]" sixw="ds6wg:MyPart.MyColor" type="STRING"/>
</BOTYPEFIELDS>
<BOTYPE.EXTFIELDS name="VPMReference" includes="MyPartFields"/>
```

| 태그 | 쓰는 때 |
| --- | --- |
| `<BOTYPE name includes>` | 그 타입을 색인 대상으로 정하고 필드 묶음을 붙임. `basic` 은 기본 필드 묶음 |
| `<BOTYPEFIELDS name>` | 필드 묶음 정의. 안에 `<FIELD>` 를 여러 개 둠. `usage="path"` (경로 select 묶음), `application="..."` 이 붙은 것도 있음 |
| `<BOTYPE.EXTFIELDS name includes>` | 이미 정의된 타입(OOTB 포함)에 필드 묶음만 더함. 타입 정의를 다시 쓰지 않음 |
| `<FIELD>` 속성 | `select` (값을 읽는 select 식, `CONST:값` 이면 고정 값), `type` (`STRING`, `STRING,PARAMETRIC` 등), `sixw` (검색과 태그에서 이 속성을 가리키는 이름, 곧 6W 술어(predicate). 예: `ds6w:status`), `key`, `hidden`, `onlyForSXI`, `customized`, `fts`, `searchable` |

서버마다 설정 내용이 다를 수 있습니다. 항목을 더할 때는 개발 서버와 운영 서버에 같이 반영합니다.

### validate index

```text
validate index;
```

이름은 비슷하지만 전체 검색과 관계없습니다. **데이터베이스 테이블의 색인** 을 OOTB 표준과 비교해 빠진 색인, 정의가 다른 색인, 표준에 없는 색인을 알려 줍니다. OOTB 의 점검 도구가 약 12시간마다 이 문장을 실행합니다. 빠진 색인을 만들기까지 하는지는 확인하지 못했으므로 관리자에게 부탁합니다. <Badge type="danger" text="검증 필요" />
