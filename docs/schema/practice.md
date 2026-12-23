# MQL 연습 문제 <Badge type="info" text="원본 분석" />

[MQL 따라 하기](/schema/tutorial) 에서 만든 스키마와 객체로 푸는 문제 10 개입니다. 먼저 직접 써 보고 풀이를 펼칩니다. 답은 하나가 아니며, 결과가 같으면 다른 명령도 맞습니다.

## 준비

튜토리얼의 1 ~ 9 단계까지 실행한 상태에서 시작합니다. 이미 정리했다면 1 ~ 9 단계를 다시 실행합니다. 학습용 시험 서버에서만 실행합니다.

```text
XX_TutPart  TP-0001  RED   In Work
   └─ XX_TutPart  TP-0002  BLUE  Release
        └─ XX_TutDoc  TD-0001        In Work
```

연결은 모두 `XX_RelTutPartToItem` 이고 위쪽이 from 입니다. 문제는 앞에서부터 이어지므로 차례로 풉니다.

## 스키마와 객체

### 1. type 에 attribute 추가

type `XX_TutDoc` 에 attribute `XX_TutColor` 를 추가하세요.

::: details 풀이
```text
mod type 'XX_TutDoc' add attribute 'XX_TutColor';
```

attribute 는 type 과 따로 존재하므로 이미 있는 것을 다른 type 에도 붙입니다. 새로 만들 필요가 없습니다. 확인은 `print type 'XX_TutDoc' select attribute dump |;` 로 합니다. [type 나중에 고치기](/schema/admin#나중에-고치기)
:::

### 2. attribute 값 넣고 조회

문서 `TD-0001` 의 `XX_TutColor` 를 `GREEN` 으로 바꾸고, 그 값만 조회하세요.

::: details 풀이
```text
mod bus 'XX_TutDoc' 'TD-0001' '1' XX_TutColor 'GREEN';
print bus 'XX_TutDoc' 'TD-0001' '1' select attribute[XX_TutColor] dump;
```

`mod bus` 에는 속성 이름과 값을 바로 적고, `select` 에서는 `attribute[이름]` 으로 감쌉니다. `dump` 를 붙이면 이름표 없이 값만 나옵니다.
:::

### 3. 객체 만들기

type `XX_TutPart`, 이름 `TP-0004`, 리비전 `1`, 색 `RED` 인 객체를 만드세요.

::: details 풀이
```text
add bus 'XX_TutPart' 'TP-0004' '1'
    policy 'XX_TutPolicy'
    vault 'eService Production'
    XX_TutColor 'RED'
;
```

type, name, revision 뒤에 policy 와 vault 를 적습니다. policy 는 `type` 절에 `XX_TutPart` 가 들어 있는 것이어야 합니다. [add bus](/schema/api/bus#add-bus)
:::

## 조회

### 4. id 로 type, name, revision 조회

`TP-0001` 의 객체 id 를 알아낸 뒤, 그 id 로 type, name, revision 을 한 번에 조회하세요.

::: details 풀이
```text
print bus 'XX_TutPart' 'TP-0001' '1' select id dump;
print bus <객체id> select type name revision dump |;
```

`<객체id>` 에는 첫 명령의 결과를 따옴표 없이 넣습니다. 결과는 `XX_TutPart|TP-0001|1` 입니다. `select` 에는 항목을 공백으로 이어 여러 개 적습니다.
:::

### 5. attribute 값으로 찾기

`XX_TutPart` 객체 중 `XX_TutColor` 가 `RED` 인 것의 id 를 찾으세요.

::: details 풀이
```text
temp query bus 'XX_TutPart' '*' '*'
    where "attribute[XX_TutColor] == 'RED'"
    select id
    dump |;
```

`TP-0001`, `TP-0004` 두 줄이 나옵니다. id 만 골라도 앞 세 칸에 type, name, revision 이 붙으므로 id 는 넷째 칸입니다. [temp query bus 의 결과](/schema/api/query#결과)
:::

### 6. 상태로 찾기

`XX_TutPart` 객체 중 지금 상태가 `In Work` 인 것의 생성 일시를 찾으세요.

::: details 풀이
```text
temp query bus 'XX_TutPart' '*' '*'
    where "current == 'In Work'"
    select originated
    dump |;
```

지금 상태는 `current`, 생성 일시는 `originated` 입니다. `state` 는 지금 상태가 아니라 policy 의 상태 목록이라 여기에 쓰지 않습니다. `TP-0002` 는 `Release` 라서 나오지 않습니다.
:::

## 연결

### 7. 두 객체 연결

`TP-0001` 아래에 `TP-0004` 를 연결하세요. 연결의 `XX_TutSeq` 는 `2` 로 합니다.

::: details 풀이
```text
connect bus 'XX_TutPart' 'TP-0001' '1'
    relationship 'XX_RelTutPartToItem'
    to 'XX_TutPart' 'TP-0004' '1'
    XX_TutSeq '2'
;
```

위쪽 객체가 from, 아래쪽 객체가 to 입니다. `TP-0004` 에서 시작해 `from 'XX_TutPart' 'TP-0001' '1'` 로 적어도 같은 연결이 됩니다. [connect, disconnect](/schema/api/bus#connect-disconnect)
:::

### 8. 연결 끊기

7 번에서 만든 연결을 끊으세요. 두 객체는 그대로 둡니다.

::: details 풀이
```text
disconnect bus 'XX_TutPart' 'TP-0001' '1'
    relationship 'XX_RelTutPartToItem'
    to 'XX_TutPart' 'TP-0004' '1'
;
```

방향도 연결할 때와 같게 적습니다. `del bus` 는 객체를 지우는 명령이므로 연결만 끊을 때는 쓰지 않습니다. 연결 id 를 알면 `delete connection 연결id;` 로도 끊습니다.
:::

### 9. 두 단계 아래 객체 찾기

`TP-0001` 을 1 층이라고 할 때 3 층에 있는 객체의 id 를 찾으세요. 층은 모두 `XX_RelTutPartToItem` 으로 이어져 있습니다.

::: details 풀이
```text
print bus 'XX_TutPart' 'TP-0001' '1'
    select from[XX_RelTutPartToItem].to.from[XX_RelTutPartToItem].to.id
    dump |;
```

1 층에서 3 층까지는 연결을 두 번 건너므로 `from[관계].to` 를 두 번 잇습니다. 결과는 `TD-0001` 의 id 하나입니다.

`expand` 로도 찾습니다.

```text
expand bus 'XX_TutPart' 'TP-0001' '1'
    from relationship 'XX_RelTutPartToItem'
    recurse to 2
    select bus id
    dump |;
```

`expand` 의 첫 칸은 시작 객체 바로 아래가 `1` 입니다. 그래서 문제의 3 층은 첫 칸이 `2` 인 줄이고, id 는 일곱째 칸입니다.
:::

### 10. 연결된 모든 객체의 이름

`TP-0002` 와 `XX_RelTutPartToItem` 으로 바로 연결된 객체의 이름을 위아래 모두 찾으세요.

::: details 풀이
```text
expand bus 'XX_TutPart' 'TP-0002' '1'
    relationship 'XX_RelTutPartToItem'
    recurse to 1
    dump |;
```

`from`, `to` 를 모두 빼면 양쪽을 다 펼칩니다. 이름은 다섯째 칸이며 `TP-0001` 과 `TD-0001` 이 나옵니다.

select 로 쓰면 방향마다 하나씩 필요합니다. 앞의 것이 아래쪽, 뒤의 것이 위쪽입니다.

```text
print bus 'XX_TutPart' 'TP-0002' '1' select from[XX_RelTutPartToItem].to.name dump |;
print bus 'XX_TutPart' 'TP-0002' '1' select to[XX_RelTutPartToItem].from.name dump |;
```

한 방향만 조회하고 "연결이 없다" 고 판단하는 실수가 많습니다. [연결을 따라가기](/schema/api/select#연결을-따라가기)
:::

## 연습 뒤 정리

3 번에서 만든 객체를 지웁니다. 8 번을 풀지 않았다면 연결부터 끊습니다.

```text
del bus 'XX_TutPart' 'TP-0004' '1';
```

이어서 튜토리얼의 [정리](/schema/tutorial#_11-정리) 를 실행합니다. 1 번에서 type 에 붙인 attribute 는 type 을 지울 때 함께 정리되므로 따로 뗄 필요가 없습니다.
