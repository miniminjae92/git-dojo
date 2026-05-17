# 🎯 미션 07. 역사 왜곡 vs 공존 (Reset & Revert)

## 📌 상황
우리는 과거에 작성한 커밋을 통째로 취소하고 과거로 시간을 돌리려 합니다. 

이때 저장소의 역사를 아예 없던 일로 완전히 찢어 지워버리는 **역사 왜곡(Reset)**과, 이미 남들이 가져간 공용 역사(원격 저장소)에 영향을 주지 않으면서 잘못된 변경 사항을 반대로 상쇄하는 새 커밋을 박아 공존하는 **역사적 상쇄(Revert)**의 확실한 차이점과 사용법을 배울 것입니다.

---

## 🎯 목표
1.  최신 커밋을 취소하되, 내가 작성하던 작업 코드는 무대(Staging Area) 위에 남겨둔 채 커밋 포인터만 되돌립니다. (Soft Reset)
2.  내가 수정하던 자바 소스까지 전부 다 태우고 마지막 깨끗한 상태로 타임머신을 탑니다. (Hard Reset)
3.  기존 커밋을 지우지 않고 반대되는 내용을 더하는 '안전망'을 가동시킵니다. (Revert)

---

## 🛠️ 시작 명령어
```bash
# 1. 실습장 초기화
cd .. && npm run reset && cd playground

# 2. 취소해 볼 테스트 커밋 만들기
echo "// Important but wrong feature!" >> Reservation.java
git commit -am "Add wrong feature commit"
```

---

## 🔍 확인할 것 (실습 태스크)
1.  **현재 그래프 확인**: 우측 커밋 그래프에 `"Add wrong feature commit"`이 올라가 있는 것을 봅니다.
2.  **코드는 보존하며 커밋만 취소하기**: `git reset --soft HEAD~1`
    *   *커밋은 취소되었으나, 대시보드의 `Staging Area`에 수정한 자바 코드가 고스란히 살아남아 초록색으로 대기 중인 모습을 목격하세요!*
3.  **다시 그 상태로 커밋 묶기**: `git commit -m "Retry wrong feature"`
4.  **코드까지 싹 밀어버리며 강력하게 취소하기**: `git reset --hard HEAD~1`
    *   *이제 대시보드와 에디터 전체에서 변경 흔적이 실시간으로 먼지 하나 남지 않고 정화된 완벽한 무(無)의 상태를 확인하세요!*

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

### 📄 GIT-RESET(1) 매뉴얼 요약
```text
NAME
       git-reset - Reset current HEAD to the specified state

SYNOPSIS
       git reset [--soft | --mixed | --hard] [<commit>]

DESCRIPTION
       In the first and second form, copy entries from <commit> to the index.
       In the third form, set the current branch head (HEAD) to <commit>, and
       optionally update the index and working tree.
```
*   **가장 정확한 정의:** `git reset`은 **"현재 브랜치의 HEAD 가리키는 포인터를 강제적으로 지정한 과거 커밋 시점으로 되돌려 시간을 조작하는 파괴적인 명령"**입니다.
*   **세 가지 단계(Mode)의 정교한 매뉴얼 공식 구분:**
    *   `--soft`: 오직 브랜치 HEAD의 위치만 과거로 이동시킵니다. **인덱스(Staging Area)와 작업 트리(Working Tree)는 완전히 그대로 보존**되므로 방금 커밋하려던 파일들을 재편집해서 재커밋할 때 제격입니다.
    *   `--mixed` (기본값): HEAD 이동과 동시에 **인덱스(Staging Area)까지 과거 시점으로 덮어써 버립니다**. 작업 디렉토리의 내 소스 코드 내용은 유지됩니다. (Unstage 상태가 됨)
    *   `--hard`: HEAD, 인덱스, 작업 디렉토리까지 **전부 지정한 커밋 상태로 일치시켜 싹 덮어씌워 버립니다**. 커밋되지 않았던 내 소스 코드는 **복구 불가능하게 삭제**되므로 엄청난 주의가 요구됩니다!

### 📄 GIT-REVERT(1) 매뉴얼 요약
```text
NAME
       git-revert - Revert some existing commits

DESCRIPTION
       Given one or more existing commits, revert the changes that the
       related patches introduce, and record some new commits that record
       them.
```
*   **가장 정확한 정의:** `git revert`는 이미 발행된 역사를 파괴하지 않고, **"선택한 특정 과거 커밋의 소스코드 변경 내역을 정반대로 취소하는 새로운 롤백 커밋을 추가로 덧붙여 발행하는 협업 지향적 취소 명령"**입니다.
*   **협업의 핵심 규칙:** 이미 깃허브 등 원격 저장소에 푸시(push)된 커밋들은 다른 동료들이 받아갔기 때문에 `reset`으로 역사를 왜곡하면 동료들의 로컬 저장소가 다 깨집니다. 이럴 때는 **무조건 `revert`를 통해 평화롭게 롤백 커밋을 더하는 것**이 개발자 간의 불문율입니다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   `HEAD~1` 또는 `HEAD^` 기호는 **"현재 최신 커밋(HEAD)보다 정확히 한 단계 직전(부모)의 커밋"**을 의미하는 Git 전용 문법입니다.
*   과거 5단계 전으로 가고 싶다면 `HEAD~5`라고 적으면 됩니다.
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

Reset과 Revert 명령어들의 약어 본래 의미와 실제 사용 방법입니다!

### 💻 옵션 약어 풀이표
*   **`--soft`** ➡️ **`Soft` (부드러운 복구)**: 작성 중이던 내 코드 및 스테이징 상태는 **그대로 안전하게 건드리지 않는** 안전 모드입니다.
*   **`--mixed`** ➡️ **`Mixed` (혼합 모드)**: 코드는 작업 트리에 보존하되, 스테이징 무대(Index)는 비워버리는 중간 상태입니다.
*   **`--hard`** ➡️ **`Hard` (가차 없는 강제 리셋)**: 컴퓨터 하드디스크의 해당 소스 내용까지 무조건 싹 덮어쓰고 과거로 복원하는 강력 모드입니다.
*   **`revert`** ➡️ **`Revert` (반대로 되돌리기)**: 파괴하지 않고 새로운 반대 행위의 역사를 추가해 나가는 평화주의자 방식입니다.

---

### 💻 방법 1: 실수한 커밋 메시지나 파일 몇 개 고쳐서 다시 커밋할 때
커밋에 오타를 냈거나 일부 누락이 있을 때 가장 많이 쓰는 최애 조합입니다.
```bash
# 1단계 직전으로 부드럽게 복구
git reset --soft HEAD~1

# 파일 수정 보완 후 다시 묶기
git add .
git commit -m "Completely corrected perfect commit"
```

### 💻 방법 2: 지금까지 고친 자바 코드 전부 날리고 마지막 커밋으로 원상복구
코딩을 하다가 도저히 갈피를 못 잡아 뇌까지 리셋하고 새로 코드를 다 지우고 시작하고 싶을 때 사용합니다.
```bash
# 최신 커밋 상태(HEAD)로 100% 덮어쓰기
git reset --hard HEAD
```

### 💻 방법 3: 깃허브에 이미 올린 커밋을 안전하게 취소하고 싶을 때
팀원들과 공유하는 브랜치에서는 반드시 이 방식을 써야 합니다.
```bash
# 롤백하고 싶은 커밋 해시 또는 HEAD 지정
git revert HEAD

# (자동으로 Vim이나 텍스트 편집기 창이 뜨며 Revert용 커밋 메시지 작성을 요구합니다. 
# 메시지를 저장하고 닫으면 Revert 커밋 생성 완료!)
```

</details>
