# IntelliJ 에서 Javadoc 보기

ENOVIA jar 에는 소스가 없어서, IntelliJ 에서 `DomainObject` 나 `MqlUtil` 을 봐도 설명이 나오지 않습니다. 이 묶음에 든 Javadoc 폴더를 라이브러리에 붙이면 코드를 쓰는 자리에서 설명을 볼 수 있습니다.

## 붙이기

1. `Ctrl+Alt+Shift+S` 로 **Project Structure** 를 열고, **Libraries** 에서 ENOVIA jar 가 든 라이브러리를 고릅니다.
2. 오른쪽의 `+` 를 누르고 `start.bat` 이 있는 폴더 아래의 `www\javadoc` 폴더를 고릅니다.
3. 목록의 **JavaDocs** 아래에 그 폴더가 들어갔으면 **OK** 를 누릅니다.

jar 마다 라이브러리가 따로 있으면 `xerinfra.jar`, `eMatrixServletRMI.jar`, `framework.jar`, `common.jar`, `pnocommon.jar`, `engineering.jar` 에 각각 붙입니다. Javadoc 에 든 것은 이 여섯 개입니다.

::: tip 새 묶음을 받으면
같은 자리에 덮어 풀면 다시 붙이지 않아도 됩니다. 폴더를 옮기거나 지우면 설명이 나오지 않습니다.
:::

## 보기

클래스나 메서드에 커서를 두고 누릅니다.

| 하고 싶은 일 | 키 |
| --- | --- |
| 설명을 그 자리에서 보기 | `Ctrl+Q` |
| 브라우저로 Javadoc 열기 | `Shift+F1` |

## 인자 이름까지 보기

위 방법만으로는 인자 이름이 `s`, `s1` 처럼 나옵니다. `start.bat` 옆의 `javadoc-sources` 폴더에 있는 `*-sources.jar` 를 같은 방법으로 붙이면 `objectId`, `relPattern` 처럼 뜻이 보이는 이름으로 바뀝니다. 이름이 알려지지 않은 인자는 `string` 처럼 형 이름으로 나옵니다.

::: info Ctrl+클릭이 달라집니다
이 소스에는 선언과 설명만 있고 내용은 비어 있습니다. 붙인 뒤에는 `Ctrl+클릭` 이 디컴파일된 코드 대신 빈 메서드를 엽니다. jar 안의 코드를 자주 읽는다면 붙이지 않습니다.
:::
