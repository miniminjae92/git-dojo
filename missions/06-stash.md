# 🎯 미션 06. 서랍장에 임시 저장하기 (Stash)

## 📌 상황
당신은 `Reservation.java` 파일을 열심히 수정하며 새로운 코드를 작성하고 있었습니다. 아직 완성이 덜 되어 커밋하기는 이른 시점인데, 갑자기 실운영 중인 버그를 고치기 위해 다른 브랜치로 긴급 전환해서 수정하라는 업무가 지시되었습니다! 

작업 중인 파일이 꼬이거나 유실되지 않도록, 임시 작업본을 안전한 **서랍장(Stash)**에 보관해 두고 청정 상태로 만든 뒤 급한 불을 끄고 복귀하여 꺼내와야 합니다.

---

## 🎯 목표
아직 완성되지 않은 변경사항을 임시 저장소(Stash)에 고이 접어 보관하고, 작업 폴더를 깨끗하게 비운 뒤 다시 꺼내와 작업을 이어갑니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 실습장 초기화
cd .. && npm run reset && cd playground

# 2. 임시 미완성 작업본 작성하기
echo "// Unfinished feature draft!" >> Reservation.java
```

---

## 🔍 확인할 것 (실습 태스크)
대시보드에서 `Working Directory`에 파일이 생겨난 것을 감시하면서 명령어를 실행해 보세요.

1.  **미완성 상태 확인**: `git status`로 `Reservation.java`가 수정되어 있는 것을 봅니다.
2.  **임시 저장실로 치우기**: `git stash`
    *   *대시보드에서 작업 중이던 `Reservation.java`가 깨끗하게 사라져 Working Directory가 Clean 상태로 정화되는 극적인 순간을 포착하세요!*
3.  **보관 목록 조회**: `git stash list`로 서랍장에 안전하게 물건이 들어가 있는 것을 봅니다.
4.  **다시 꺼내서 합치기**: `git stash pop`
    *   *서랍장에서 물건을 다시 가져오는 순간, 대시보드의 Working Directory에 `Reservation.java`가 마법처럼 다시 튀어나오는 모습을 확인하세요!*

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

### 📄 GIT-STASH(1) 매뉴얼 요약
```text
NAME
       git-stash - Stash the changes in a dirty working directory away

SYNOPSIS
       git stash list [<options>]
       git stash show [<options>] [<stash>]
       git stash drop [-q|--quiet] [<stash>]
       git stash (pop | apply) [--index] [-q|--quiet] [<stash>]
       git stash [push [-m <message>] [-u|--include-untracked]]

DESCRIPTION
       Use git stash when you want to record the current state of the working
       directory and the index, but want to go back to a clean working
       directory. The command saves your local modifications away and reverts
       the working directory to match the HEAD commit.
```
*   **가장 정확한 정의:** `git stash`는 커밋하기 어려운 불안정한 현재 작업 디렉토리의 인덱스 상태를 **"별도의 로컬 작업 임시 보관소(Stash Stack)에 고이 보관하고, 현재 작업 디렉토리를 깨끗한 최신 HEAD 커밋 상태로 돌려놓는(Revert) 비상 안전창고 명령어"**입니다.
*   **보관 대상:** 아직 커밋하지 않은 Staged 및 Unstaged 수정사항 전체를 한 덩어리로 안전하게 봉인합니다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   `git stash`는 기본적으로 **Git이 이미 파일의 존재를 알고 추적 중인(Tracked) 파일들만** 보관해 줍니다. 
*   만약 한 번도 add를 해본 적이 없는 아예 새로 만든 파일(Untracked)을 stash에 넣으려면 반드시 `-u` (`--include-untracked`) 옵션을 같이 붙여줘야 합니다!
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

Stash와 관련된 주요 동작 명령어들과 세부 옵션 이름들을 알아봅시다!

### 💻 옵션 약어 풀이표
*   **`pop`** ➡️ **`Pop` (꺼내고 서랍 비우기)**: 서랍장의 최상단 보관 묶음을 가져와 내 작업창에 적용하는 동시에, **서랍장에서 해당 보관 내역을 영구히 지웁니다(Drop)**.
*   **`apply`** ➡️ **`Apply` (꺼내기만 하고 서랍은 보존)**: 임시 저장본을 내 작업 디렉토리에 적용하지만, 서랍장에 백업으로 **기록을 여전히 살려둡니다**.
*   **`-u`** ➡️ **`--include-untracked` (추적 안 된 파일 포함)**: 새로 생성해서 Git이 추적하지 않는 파일까지 싹 모아서 보관해 주겠다는 옵션입니다.
*   **`-m`** ➡️ **`--message` (보관 메모)**: 보관할 때 "어떤 작업이었는지" 이름표/메모를 적어 둠으로써 나중에 여러 보관 묶음 중 찾기 쉽게 돕습니다.

---

### 💻 방법 1: 가장 빠르게 보관하고 완전 복구하기 (pop)
보관물을 한 번 꺼내 쓰고 다신 서랍을 안 볼 때 쓰는 정석 프로세스입니다.
```bash
# 보관하기
git stash

# 목록 확인
git stash list

# 적용 및 서랍에서 삭제
git stash pop
```

### 💻 방법 2: 혹시 모르니 꺼내 쓰고 서랍에도 남겨두기 (apply)
안전 지향 개발자들이 선호하는 방식입니다. 보관 기록이 여전히 남아 안심할 수 있습니다.
```bash
# 적용만 하고 서랍엔 보관 기록 남기기
git stash apply

# 작업이 완전히 완수된 걸 확인하고 서랍장 수동 청소하기
git stash drop
```

### 💻 방법 3: 새로 만든 파일(Untracked)까지 싹 다 쓸어 보관하기
새로 만든 텍스트 파일이나 신규 클래스 파일을 기획 단계에서 한꺼번에 대피시킬 때 쓰는 필수 옵션입니다.
```bash
git stash -u -m "My brand new java file draft"
# (또는 풀네임 옵션을 사용하여)
git stash --include-untracked --message "My brand new java file draft"
```

</details>
