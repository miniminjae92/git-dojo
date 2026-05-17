# 🎯 미션 02. 실수 돌려놓기 (Unstage & Restore)

## 📌 상황
실습 도중 보안키가 들어있는 파일 `Secret.txt`를 실수로 만들어 Staging Area에 올려버렸습니다! 또한 `Reservation.java` 파일도 잘못 수정해서 이상한 에러가 나고 있습니다. 이 변경사항들을 커밋하지 않고 안전하게 이전 커밋 상태로 돌려놓아야 합니다.

---

## 🎯 목표
1.  Staging Area에 실수로 올라간 `Secret.txt`를 무대 밑으로 내리고(Unstage), 컴퓨터에서 완전히 삭제합니다.
2.  `Reservation.java`에 잘못 수정한 내용을 폐기하고 마지막 깨끗한 커밋 시점으로 되돌립니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 실습 상황 강제 생성 (playground 안에서 실행 중이라면 루트로 잠시 나와 리셋)
cd .. && npm run reset && cd playground

# 2. 실습 연출용 파일 만들기 및 잘못 수정하기
echo "my-super-secret-key" > Secret.txt
echo "// Broken code here!!" >> Reservation.java

# 3. 실수로 두 파일 모두 Staging Area에 올리기
git add .
```

---

## 🔍 확인할 것 (실습 태스크)
1.  **현재 상태 파악**: `git status`로 두 파일이 초록색(Staged) 상태인 것을 확인합니다.
2.  **`Secret.txt` 스테이징 해제**: 무대 밑으로(Staging ➡️ Unstaged) 내립니다.
3.  **상태 확인**: `Secret.txt`가 다시 노란색(Untracked)으로 내려온 것을 대시보드에서 봅니다.
4.  **`Reservation.java` 잘못된 수정 복구**: 수정한 코드를 지우고 마지막 정상 커밋 버전으로 원상복구합니다.
5.  **보안 파일 실제 삭제**: `rm Secret.txt`로 삭제하여 저장소를 청소합니다.

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

Unix 터미널에서 `man git-restore`를 쳤을 때 출력되는 **오피셜 공식 문서 명세**를 기반으로 한 가장 정확한 개념 정의입니다.

### 📄 GIT-RESTORE(1) 매뉴얼 요약
```text
NAME
       git-restore - Restore working tree files

SYNOPSIS
       git restore [<options>] [--source=<tree-ish>] [--staged] [--worktree] <pathspec>...

DESCRIPTION
       Restore specified paths in the working tree with some contents from a
       restore source. If a path is tracked but does not exist in the restore
       source, it will be removed.

       The command can also be used to restore the content in the index with
       --staged, or restore both the working tree and the index with
       --staged --worktree.
```
*   **가장 정확한 정의:** `git restore`는 작업 디렉토리의 파일들을 **"지정한 원본 소스(기본값은 HEAD 커밋)로부터의 안전한 콘텐츠로 다시 복원하고 덮어씌우는 명령"**입니다.
*   **세부 옵션의 정밀한 차이:**
    *   `--staged` 옵션이 들어가면: 작업 디렉토리는 건드리지 않고, 오직 **인덱스(Staging Area)에 올라와 있는 콘텐츠만 복원(Unstage)**합니다.
    *   `--staged` 옵션이 빠지면 (기본값): 오직 **작업 트리(Working Tree)의 수정분을 폐기**하고 깨끗한 마지막 커밋본으로 덮어씁니다.
    *   `--source=<tree-ish>`: 기본 복원 대상인 `HEAD`가 아니라, 특정한 과거의 커밋 해시나 다른 브랜치 시점의 상태로부터 파일을 꺼내와 덮어씌울 수도 있습니다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   `git restore --staged [파일명]`은 무대(Staging Area)에 있는 대상을 다시 연습실(Working Directory)로 끌어내리는 명령어입니다. (파일 내부 내용은 수정되지 않습니다.)
*   `git restore [파일명]`은 파일에 가해진 아직 커밋되지 않은 모든 수정본을 **완전히 삭제하고 마지막 커밋 상태로 덮어써 버리는** 명령어입니다. (주의: 되돌릴 수 없습니다!)
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

복구 관련 옵션들의 명확한 이름과 의미를 살펴보겠습니다!

### 💻 옵션 약어 풀이표
*   **`--staged`**: **무대(Staging Area / Index)**를 타겟으로 하겠다는 옵션입니다. 이 옵션을 주면 실제 작성한 코드는 보존되고, 오직 스테이징 영역에 올려둔 기록만 내려갑니다.
*   **`--worktree`**: **작업 트리(Working Tree / 내 디렉토리)**를 타겟으로 하겠다는 옵션입니다. (기본값)
*   **`HEAD`** ➡️ **`HEAD` (가장 앞선 머리)**: 저장소의 현재 브랜치가 가리키는 **최신 커밋 상태**를 의미합니다.

---

### 💻 방법 1: 최신 Git 권장 명령어 (가장 직관적)
Git 2.23 버전 이후 도입된 가장 명확한 단독 기능 명령어들입니다.
```bash
# Staging Area에서만 내리기 (실제 파일 내용은 그대로 둠)
git restore --staged Secret.txt

# Working Directory의 변경사항 완전히 폐기하고 HEAD 버전으로 되돌리기
git restore Reservation.java
```

### 💻 방법 2: 과거 Git 명령어 (구버전/레거시 프로젝트에서 다수 사용)
과거에는 하나의 명령어가 여러 기능을 수행해 혼란이 많았습니다. 여전히 널리 사용되므로 꼭 알아두어야 합니다.
```bash
# Staging Area에서 내리기 (reset 이용)
# 'HEAD' 최신 커밋 상태로 인덱스를 돌려버려 스테이징을 해제함
git reset HEAD Secret.txt

# Working Directory의 변경사항 폐기하기 (checkout 이용)
# '--' 는 이 뒤에 오는 단어가 브랜치 이름이 아니라 '파일 경로'임을 Git에 알려줍니다.
git checkout -- Reservation.java
```

</details>
