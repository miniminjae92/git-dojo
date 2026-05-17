# 🎯 미션 03. 평행 세계의 조율 (Branch & Merge)

## 📌 상황
우리는 `Reservation.java`에 예약 취소 메서드(`cancel`)를 추가하라는 요구사항을 받았습니다. 하지만 `main` 브랜치는 서비스 중인 안정된 브랜치이므로, 안전하게 새로운 가지(Branch)인 `feature/cancel`을 만들어 개발을 진행한 뒤 완성되면 `main`에 병합(`merge`)할 것입니다.

---

## 🎯 목표
새로운 브랜치 `feature/cancel`을 만들어 취소 기능을 개발 및 커밋하고, 최종적으로 `main` 브랜치에 안전하게 병합(`merge`)합니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 실습장 초기화
cd .. && npm run reset && cd playground
```

---

## 🔍 확인할 것 (실습 태스크)
1.  **현재 브랜치 목록 확인**: `git branch`
2.  **새로운 브랜치 생성 및 전환**: `feature/cancel` 브랜치를 만들고 이동합니다.
3.  **코드 추가**: `Reservation.java` 파일에 아래 `cancel` 메서드를 삽입하고 저장합니다.
    ```java
    public void cancel() {
        System.out.println("Reservation canceled: " + name);
    }
    ```
4.  **브랜치에 기록 생성**: 파일을 add하고 `"Add cancel method to Reservation"` 커밋을 작성합니다.
5.  **`main` 브랜치로 복귀**: `git switch main`
    *   *돌아왔을 때 에디터의 `Reservation.java`에서 방금 작성한 `cancel` 메서드가 일시적으로 사라지는 신기한 현상을 관찰하세요!*
6.  **병합 진행**: `main` 브랜치 위에서 `feature/cancel`의 변경사항을 병합합니다.
7.  **사용 완료한 브랜치 삭제**: `feature/cancel` 브랜치를 안전하게 지웁니다.

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

Unix 터미널에서 `man git-switch` 및 `man git-merge`를 쳤을 때 출력되는 **오피셜 공식 문서 명세**를 기반으로 한 가장 정확한 개념 정의입니다.

### 📄 GIT-SWITCH(1) 매뉴얼 요약
```text
NAME
       git-switch - Switch branches

SYNOPSIS
       git switch [<options>] <branch>

DESCRIPTION
       Switch to a specified branch. The working tree and the index are
       updated to match the branch. All new commits will be added to this
       branch.
```
*   **가장 정확한 정의:** `git switch`는 단순히 뷰어 모드를 바꾸는 것이 아니라, **"작업 디렉토리(Working Tree)와 인덱스(Index)의 상태를 특정 브랜치의 최신 커밋 상태와 완벽하게 일치하도록 통째로 변경(Update)하는 명령"**입니다.
*   이로 인해 `main` 브랜치로 switch 했을 때 에디터의 자바 코드에서 `cancel` 메서드가 물리적으로 사라진 것처럼 보였던 것입니다. (다시 해당 브랜치로 switch하면 코드가 복구됩니다.)

### 📄 GIT-MERGE(1) 매뉴얼 요약
```text
NAME
       git-merge - Join two or more development histories together

DESCRIPTION
       Incorporates changes from the named commits (since the time their
       histories diverged from the current branch) into the current branch.
```
*   **가장 정확한 정의:** `git merge`는 두 개의 히스토리를 합쳐서 **"현재 활성화되어 있는 브랜치(Current Branch)로 대상 브랜치의 변경 사항을 통합(Incorporate)하는 명령"**입니다.
*   **핵심 원리:** 두 갈래가 나뉘기 전 공통 조상 커밋(Common Ancestor)을 기준으로 삼아 그 이후의 각각의 변경 내용을 추적해 병합합니다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   `git switch -c [브랜치명]`은 새로운 브랜치를 만들면서 동시에 그곳으로 이동해 주는 아주 편리한 명령어입니다.
*   병합(`git merge`)을 진행할 때는 **꼭 엉덩이를 main 브랜치 위에 깔고 앉은 상태(현재 브랜치가 main인 상태)**에서 깃허브나 병합 대상 브랜치명을 명시하여 병합 명령을 내려야 합니다!
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

브랜치 조작과 병합 옵션들의 명확한 이름과 의미를 살펴보겠습니다!

### 💻 옵션 약어 풀이표
*   **`-c`** ➡️ **`--create`** 의 약어: 브랜치를 단순히 전환하는 것이 아니라, 새로운 브랜치를 **생성(Create)**하면서 이동하겠다는 옵션입니다.
*   **`-b`** ➡️ **`--branch`** 의 약어: 과거 `git checkout`에서 새로운 브랜치를 **생성(Branch)**하면서 이동할 때 쓰는 동일한 기능의 옵션입니다.
*   **`--no-ff`** ➡️ **`--no-fast-forward`** 의 풀 네임: 빨리감기(Fast-Forward) 병합을 **하지 않고(No)**, 충돌이 없더라도 강제적으로 **"병합 커밋 기록"**을 새로 만들어서 그래프의 분기 역사를 증명하겠다는 옵션입니다.

---

### 💻 방법 1: 최신 Git 권장 방식 (switch)
브랜치와 관련된 일을 전담하도록 설계된 최신 명령어입니다.
```bash
# 브랜치 생성 및 이동 (c = --create)
git switch -c feature/cancel

# (코드 작업 후 커밋 완료)

# main 브랜치로 복귀
git switch main

# 병합
git merge feature/cancel
```

### 💻 방법 2: 과거 Git 방식 (checkout)
과거 버전을 쓰는 서버 환경이나 오래된 레퍼런스 문서에서 흔히 볼 수 있는 방식입니다.
```bash
# 브랜치 생성 및 이동 (b = --branch)
git checkout -b feature/cancel

# (코드 작업 후 커밋 완료)

# main 브랜치로 복귀
git checkout main

# 병합
git merge feature/cancel
```

### 🤓 깊이 배우기: Fast-Forward 병합 vs Non-Fast-Forward 병합
*   **Fast-Forward Merge (기본값)**: `main` 브랜치에 `feature/cancel`이 뻗어나간 이후 아무런 추가 커밋이 없었다면, Git은 별도의 병합 커밋 노드를 만들지 않고 그냥 `main` 브랜치의 포인터를 `feature/cancel`의 최신 커밋 위치로 슥 밀어서 이동시킵니다. (마치 빨리감기 하듯!)
*   **Non-Fast-Forward Merge (`--no-ff`)**: 만약 히스토리상 브랜치가 나갔다 들어왔다는 **가지 모양의 흔적**을 무조건 커밋 그래프에 남겨놓고 싶다면, 아래와 같이 병합해 보세요!
    ```bash
    git merge --no-ff feature/cancel
    ```
    이 방식을 쓰면 아무런 충돌이 없더라도 강제적으로 **"Merge branch..."**라는 병합 기념 커밋 노드가 새로 생성되어 그래프가 분기되었다가 합쳐진 흔적을 예쁘게 남깁니다.

</details>
