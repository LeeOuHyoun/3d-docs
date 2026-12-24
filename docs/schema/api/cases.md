---
outline: 2
---

# 상황별 쿼리 <Badge type="info" text="원본 분석" />

한 문장으로 끝나지 않는 일을 **차례로 칠 문장** 과 **결과를 보고 판단하는 법** 으로 정리했습니다. 문장 하나로 끝나는 일은 [하고 싶은 일로 찾기](/schema/api/recipes) 에 있습니다.

| 이런 상황 | 알아내는 것 |
| --- | --- |
| [승급이 안 될 때](#승급이-안-될-때) | 권한, 서명, 트리거 가운데 무엇이 막나 |
| [객체가 화면에 안 보일 때](#객체가-화면에-안-보일-때) | 객체가 없나, 권한이 없나, 화면이 거르나 |
| [값이 이상하게 바뀌었을 때](#값이-이상하게-바뀌었을-때) | 누가, 언제, 사람인가 프로그램인가 |
| [BOM 을 점검할 때](#bom-을-점검할-때) | 릴리스 안 된 자식, 옛 리비전인 자식 |
| [지우기 전에](#지우기-전에) | 쓰인 곳, 다른 리비전, 파일 |
| [이관한 뒤에](#이관한-뒤에) | 빠진 객체, 빈 값, 빠진 연결 |

- `1234.5678.9012.3456` 자리에 객체 id 를 넣습니다. 모르면 [이름으로 찾기](/schema/api/recipes#이름으로-찾기-id-알아내기) 부터 합니다.
- 타입, 관계, 속성, 상태 이름은 자기 환경의 것으로 바꿉니다. 지우기를 해 보는 문장 말고는 모두 조회라서 데이터가 바뀌지 않습니다.
- BOM, 변경, 문서, 결재처럼 업무가 정해진 일은 [업무 데이터 모델](/data-model/#업무로-찾기) 의 쿼리 쪽이 더 자세합니다.

## 승급이 안 될 때

**1. 네 가지를 한 번에 봅니다.** 관리자가 아니라 **실패한 그 사용자** 로 접속해서 봅니다.

```text
print bus 1234.5678.9012.3456 select current policy current.access[promote] current.satisfied dump |;
```

```text
In Approval|MyPartPolicy|TRUE|FALSE
```

| 셋째 칸 (권한) | 넷째 칸 (서명) | 막는 것 | 다음에 할 일 |
| --- | --- | --- | --- |
| `FALSE` | | 권한 | [왜 안 되는지 찾는 차례](/schema/api/access#내-권한-보기) |
| `TRUE` | `FALSE` | 서명 | 2번 |
| `TRUE` | `TRUE` | 트리거, 또는 올라갈 수 없는 상태 | 3번 |

**2. 어느 서명이 남았나**

```text
print bus 1234.5678.9012.3456 select current.signature.name current.signature.signed current.signature.rejected;
```

`signed` 가 `FALSE` 면 아직 안 한 것이고, `rejected` 가 `TRUE` 면 거부된 것입니다. 거부된 서명은 [unsign](/schema/api/lifecycle#unsign-bus) 으로 지우고 다시 받습니다.

**3. 어떤 트리거가 막나.** 1번에서 나온 정책과 상태를 넣습니다.

```text
print policy 'MyPartPolicy' select state[In Approval].trigger dump |;
```

`PromoteCheck` 로 시작하는 것이 막는 트리거입니다. 괄호 안의 이름으로 JPO 를 찾습니다 ([트리거](/schema/api/tools#트리거)). 없으면 `print bus 객체id;` 로 지금 상태가 마지막 상태인지, 지금 상태의 `status` 가 `enabled` 인지 봅니다. `enabled` 가 아니면 누가 [막아 둔 것](/schema/api/lifecycle#enable-bus) 입니다.

**4. 자식 때문인가.** 자식이 모두 릴리스되어야 올라가는 트리거가 많습니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' select bus id current where "current != 'Release'" dump |;
```

작업 중인 자식이 나오면 그 자식부터 올립니다. `Obsolete` 인 자식은 더 올릴 수 없으므로 다른 부품으로 바꿉니다.

**5. 변경이나 결재가 잡고 있나.** 진행 중인 변경(CA)이 맡은 부품은 승인, 릴리스, 폐기 상태로 직접 올릴 수 없습니다. 동결까지는 됩니다. 끝나지 않은 결재가 붙은 객체도 막힐 수 있습니다. [변경이 잡고 있어서 안 될 때](/data-model/change-queries#변경이-잡고-있어서-안-될-때), [이 객체의 결재 모두 보기](/data-model/route-queries#이-객체의-결재-모두-보기) 로 봅니다.

여기까지 봐도 모르면 되돌리면서 올려 보고 오류 글을 읽습니다. 오류 글의 뜻과 되돌리면서 해 보는 방법은 [올라가지 않을 때](/schema/api/lifecycle#올라가지-않을-때) 에 있습니다.

## 객체가 화면에 안 보일 때

**1. 있기는 한가.** 관리자로 접속해 이름만으로 찾습니다.

```text
temp query bus * 'MP-0000001' * select id current owner organization project dump |;
```

아무것도 안 나오면 이름이 틀렸거나 지워진 것입니다.

**2. 그 사람에게도 보이나.** 안 보인다는 사람으로, 화면에서 고른 **역할까지 맞춰** 접속합니다. 역할이 빠지면 멀쩡한 사람도 권한이 없다고 나옵니다.

```text
set context user 'userB' password '********' role 'ctx::VPLMProjectLeader.MyCompany.MyProject';
print bus 1234.5678.9012.3456 select exists dump;
print bus 1234.5678.9012.3456 select current.access[read] current.access[show] dump |;
```

| 결과 | 뜻 | 다음에 할 일 |
| --- | --- | --- |
| 첫째가 `FALSE` 이거나 오류 | 볼 권한이 없음 | 3번 |
| 둘째에 `FALSE` 가 있음 | 권한의 일부만 있음 | 3번 |
| 모두 `TRUE` | 권한은 있음. 화면이 거르는 것 | 4번 |

그 사람의 비밀번호를 모르면 관리자로 접속해 `push context` 로 바꿉니다. 이때는 역할을 정할 수 없으므로 `FALSE` 가 나와도 권한이 없다고 단정하지 않습니다 ([push context](/schema/api/context#push-context)).

**3. 권한이 왜 없나.** 다시 관리자로 접속합니다. 1번의 조직, 협업공간을 그 사람의 역할과 견줍니다.

```text
print person 'userB' select assignment dump |;
print person 'userB' select assignment.roleassignment dump |;
print policy 'MyPartPolicy';
```

첫째는 직접 받은 역할, 둘째는 사용자 그룹을 거쳐 받은 역할입니다. 양쪽 모두에 그 협업공간의 역할이 없으면 [역할](/schema/api/person#modify-person) 을 주거나 객체를 [공유](/schema/api/access#공유) 합니다. 역할이 있는데 안 보이면 정책에서 지금 상태의 `show`, `read` 를 봅니다.

**4. 화면이 어디서 거르나**

| 안 보이는 곳 | 흔한 까닭 | 보는 것 |
| --- | --- | --- |
| 전체 검색에만 없음 | 검색 색인에 아직 안 들어감 | [searchindex](/schema/api/server#searchindex) |
| 목록 화면에만 없음 | 목록의 조건에 안 맞음 | 아래 문장 |
| BOM 화면에만 없음 | 연결이 없거나 방향이 반대 | [무엇이 붙어 있는지 모를 때](/schema/api/recipes#무엇이-붙어-있는지-모를-때) |

목록을 만드는 JPO 나 inquiry 에서 조건을 찾아, 안 보이는 객체 하나에 대고 돌려 봅니다.

```text
eval expr "current == 'Release' && revision == last" on bus 1234.5678.9012.3456;
eval expr "current == 'Release'" on bus 1234.5678.9012.3456;
eval expr "revision == last" on bus 1234.5678.9012.3456;
```

첫째가 `FALSE` 면 조건을 하나씩 나눠 돌립니다. `FALSE` 가 나온 조건이 거른 것입니다. `context.user` 가 든 조건은 접속한 사람에 따라 달라지므로 안 보인다는 그 사람으로 돌립니다.

첫째가 `TRUE` 면 조건 밖에서 빠진 것입니다. 찾는 타입과 vault 가 맞는지, `limit` 에 걸렸는지, JPO 가 찾은 뒤에 따로 빼는지 봅니다.

## 값이 이상하게 바뀌었을 때

**1. 이력에서 그 줄을 찾습니다.**

```text
print bus 1234.5678.9012.3456 select history;
```

```text
history = modify - user: userA  time: 12/2/2026 4:36:51 PM  state: In Work  MyColor: BLUE  was: RED
```

`속성이름: 새값  was: 옛값` 이 든 줄에서 사용자와 시각을 봅니다. 이력이 길면 [그 속성이 든 줄만](/schema/api/history#자주-찾는-것) 봅니다.

| 이력에 보이는 것 | 짐작할 수 있는 것 |
| --- | --- |
| 사용자가 사람이고 앞뒤에 다른 줄이 없음 | 그 사람이 직접 고쳤을 가능성이 큼 |
| 같은 시각에 `promote`, `connect` 같은 줄이 있음 | 그 일에 붙은 트리거가 함께 바꿈. 2번 |
| 사용자가 `User Agent` | 프로그램이 권한을 올려 바꿈. 2번 |
| 바뀐 줄이 없고 전의 값도 모름 | 만들 때부터 그 값일 수 있음. 기본값이거나, 복사와 개정으로 넘어온 값 |
| 바뀐 줄이 없는데 전에 본 값과 다름 | [이력을 끄고](/schema/api/history#이력-끄기) 바꿨거나 나중에 [이력을 지움](/schema/api/history#이력-지우기) |
| 수량처럼 BOM 의 값이 바뀜 | 객체가 아니라 연결의 이력에 있음. 3번 |

**2. 어떤 트리거인가.** 타입, 속성, 정책, 관계 네 곳에 걸 수 있습니다. `connect` 줄과 함께 바뀌었거나 수량 같은 연결의 값이면 관계를 먼저 봅니다.

```text
print type 'MyPart' select trigger dump |;
print attribute 'MyColor' select trigger dump |;
print policy 'MyPartPolicy' select state[In Work].trigger dump |;
print relationship 'EBOM' select trigger dump |;
```

나온 이름으로 JPO 를 찾습니다 ([트리거](/schema/api/tools#트리거)). 트리거가 없으면 화면이나 배치의 JPO 이므로 소스에서 속성 이름으로 찾습니다.

**3. 연결의 값이면** 연결 id 를 얻어 그 이력을 봅니다.

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' select rel id attribute[Quantity] dump |;
print connection 5678.1234.9012.3456 select history;
```

## BOM 을 점검할 때

**1. 끝까지 펼치면서 상태와 최신 리비전을 함께 받습니다.**

```text
expand bus 1234.5678.9012.3456 from rel 'EBOM' recurse to all
    select bus id current last last.current
    dump | output 'C:/work/bom.txt';
```

```text
1|EBOM|to|MyPart|MP-0000002|1|2345.6789.0123.4567|Release|2|In Work
2|EBOM|to|MyPart|MP-0000003|1|3456.7890.1234.5678|In Work|1|In Work
```

| 볼 칸 | 판단 |
| --- | --- |
| 여덟째 (상태) 가 `Release` 가 아님 | 릴리스 안 된 자식. 둘째 줄. `Obsolete` 면 폐기된 부품을 쓰는 중 |
| 여섯째 (리비전) 와 아홉째 (최신 리비전) 가 다름 | 옛 리비전을 쓰는 중. 첫째 줄 |
| 열째 (최신 리비전의 상태) | `Release` 면 최신으로 바꿀 수 있음. 아니면 그 사이에 릴리스된 리비전이 있는지 아래 문장으로 봄 |

```text
print bus 2345.6789.0123.4567 select revisions.revision revisions.current;
```

- 조건은 `where` 로 걸지 않고 **모두 받은 뒤** 고릅니다. 여러 단계를 펼칠 때 `where` 를 쓰면 걸러진 조립품의 아래쪽이 통째로 빠질 수 있습니다 ([거르기](/schema/api/expand#거르기)).
- 리비전이 `A.1` 처럼 두 겹인 타입은 최신을 보는 select 가 다릅니다 ([리비전](/schema/api/select#리비전)).

**2. 어느 조립품에 문제가 있는지 모르면** 전체에서 찾습니다. 릴리스됐는데 아직 릴리스 안 된 자식이 달린 조립품입니다.

```text
temp query bus 'MyPart' 'MP-*' * where "current == 'Release' && (from[EBOM].to.current == 'In Work' || from[EBOM].to.current == 'In Approval')" select id dump |;
```

자식 가운데 하나라도 맞으면 나옵니다. 릴리스 앞의 상태가 더 있으면 `||` 로 더합니다. 부품이 많으면 느리므로 이름을 좁힙니다.

**3. 정확히 두 단계 아래만 볼 때.** 연결을 두 번 건너므로 `from[EBOM].to` 를 두 번 잇습니다.

```text
print bus 1234.5678.9012.3456 select from[EBOM].to.from[EBOM].to.name dump |;
```

`expand` 로 받았다면 첫 칸이 `2` 인 줄입니다. 첫 칸의 `1` 은 시작 객체가 아니라 **바로 아래** 자식입니다.

## 지우기 전에

**1. 무엇이고, 무엇이 딸려 있나**

```text
print bus 1234.5678.9012.3456 select type name revision current revisions format.file.name;
```

**2. 어디에 쓰이나.** 위아래를 **모두** 봅니다.

```text
print bus 1234.5678.9012.3456 select to.from.type from.to.type;
```

```text
business object  MyPart MP-0000001 1
    to[EBOM].from.type = MyPart
    from[XXRelMyPartToMyDoc].to.type = MyDoc
```

`to[…]` 는 이 객체를 쓰는 쪽, `from[…]` 은 이 객체가 쓰는 쪽입니다. **한 방향만 보고 "연결이 없다" 고 판단하는 실수가 많습니다.** 쓰는 쪽이 누구인지는 이렇게 봅니다.

```text
expand bus 1234.5678.9012.3456 to rel * select bus id current dump |;
```

| 보이는 것 | 판단 |
| --- | --- |
| `to[EBOM]` 이 있음 | 쓰는 조립품이 있음. 지우면 그 BOM 에서 조용히 빠지므로 먼저 바꿔 끼움 |
| 상태가 `Release` | 지우지 말고 `Obsolete` 같은 폐기 상태로 올리는 편이 안전 |
| `revisions` 가 여럿 | 이 리비전만 지워짐. 나머지는 남음 |
| `format.file.name` 이 있음 | 파일도 사라짐. 필요하면 먼저 [꺼내 둠](/schema/api/file#checkout-bus) |
| `from[…]` 의 문서와 자식 | 연결만 끊기고 객체는 남음. 함께 지울 것이면 id 를 받아 둠 |

**3. 되돌리면서 해 봅니다.** 권한이 없거나 트리거가 막으면 여기서 오류가 납니다.

```text
start transaction update;
delete bus 1234.5678.9012.3456;
abort transaction;
```

오류가 없으면 `abort` 대신 `commit transaction;` 으로 다시 합니다. **커밋한 뒤에는 되돌릴 수 없습니다.** 트리거가 보낸 메일이나 다른 시스템 호출은 `abort` 로도 돌아가지 않습니다.

## 이관한 뒤에

관리자로 접속해서 봅니다. 권한이 모자라면 멀쩡한 객체도 빠진 것처럼 보일 수 있습니다. <Badge type="danger" text="검증 필요" />

**1. 개수가 맞나.** 원본의 개수와 견줍니다. `!expand` 는 하위 타입을 빼고 셉니다.

```text
eval expr 'count TRUE' on temp query !expand bus 'MyPart' * *;
eval expr 'count TRUE' on temp query !expand bus 'MyPart' * * where "current == 'Release'";
eval expr 'count TRUE' on query connection type 'EBOM';
```

이관 전부터 있던 것이 있으면 이관하기 전에 센 개수를 뺍니다. 만든 날(`originated`)로 좁히는 방법은 이관하면서 옛 날짜를 넣었으면 쓸 수 없습니다 ([이관용 항목](/schema/api/bus#이관용-항목)).

**2. 개수가 다르면 무엇이 빠졌나.** 목록을 파일로 받아 원본의 이름과 맞춰 봅니다.

```text
temp query !expand bus 'MyPart' * * select current owner attribute[MyColor] dump | output 'C:/work/after.txt';
```

**3. 개수는 맞는데 내용이 비었나**

```text
temp query !expand bus 'MyPart' * * where "attribute[MyColor] == ''" select id dump |;
temp query !expand bus 'MyPart' * * where "to[EBOM] == FALSE && from[EBOM] == FALSE" select id dump |;
temp query !expand bus 'MyDoc' * * where "format[generic].hasfile == FALSE" select id dump |;
```

차례로 값이 빈 것, BOM 에 전혀 안 붙은 것, 파일이 없는 것입니다. 하나씩 나올 때마다 원본도 그런지 봅니다.

| 살펴볼 것 | 놓치기 쉬운 까닭 |
| --- | --- |
| 빈 값이 하나도 없음 | 안 넣은 속성에는 **기본값** 이 들어감. 기본값인 것의 개수도 셈 |
| 소유자가 모두 같음 | 이관을 돌린 계정으로 만들어진 것. [소유자](/schema/api/access#소유자) 를 바꿈 |
| 새로 만들 때 이름이 겹침 | 채번기의 다음 번호가 이관한 번호보다 작음 <Badge type="danger" text="검증 필요" /> ([데이터 이관](/schema/conventions#데이터-이관-98-migration)) |
| 화면 검색에 안 나옴 | 색인이 아직 안 됨 ([searchindex](/schema/api/server#searchindex)) |
