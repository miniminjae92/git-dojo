# 🎯 미션 04. Merge Conflict 해결

## 📌 상황
`main` 브랜치와 `feature/booking` 브랜치에서 서로 다른 작업자가 `Reservation.java` 파일의 **동일한 메서드(display)**를 서로 다르게 수정하고 커밋했습니다. 이 상태에서 두 브랜치를 병합하려 하자, Git이 어디가 정답인지 스스로 판단할 수 없어 병합 충돌(`Conflict`)을 일으켜 멈춰 섰습니다.

---

## 🎯 목표
발생한 충돌을 분석하여 직접 해결하고, 정상적으로 병합 커밋(`merge commit`)을 완료하여 저장소를 깨끗한 상태로 만듭니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 충돌 상황 자동 셋업 (프로젝트 루트 디렉토리에서 실행)
cd .. && bash scripts/setup-conflict.sh

# 2. 실습 공간(playground)으로 이동
cd playground
```

---

## 🔍 확인할 것 (실습 태스크)
1.  **현재 상태 진단**: `git status`로 `both modified: Reservation.java` 충돌 파일이 있는 것을 확인합니다.
2.  **충돌 파일 분석**: `playground/Reservation.java` 파일을 열어 Git이 심어놓은 **충돌 마커**를 확인합니다.
    ```java
    <<<<<<< HEAD
        // main 브랜치에서 수정한 포맷 (현재 브랜치의 모습!)
        System.out.println("Reservation Info -> Name: " + name + " | Date: " + date);
    =======
        // feature/booking 브랜치에서 수정한 포맷 (가져오려는 브랜치의 모습!)
        System.out.println("[BOOKING-DETAIL] " + name + " (" + date + ")");
    >>>>>>> feature/booking
    ```
3.  **충돌 마커 제거 및 코드 합치기**: 마커 기호들을 모두 지우고, 원하는 하나의 최종 병합된 코드로 정돈합니다.
4.  **해결 상태 마킹**: `git add Reservation.java`를 쳐서 해결했음을 알립니다. (대시보드의 네온 레드가 정화되는지 확인하세요!)
5.  **병합 완료**: `git commit -m "Merge branch 'feature/booking' and resolve conflict"`를 실행하여 병합을 완료합니다.

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

Unix 터미널에서 `man git-merge`를 쳤을 때 출력되는 **오피셜 공식 문서 명세 중 충돌(Conflict) 해결에 관한 공식 정의**입니다.

### 📄 GIT-MERGE(1) - HOW TO RESOLVE CONFLICTS 요약
```text
HOW CONFLICTS ARE PRESENTED
       During a merge, the working tree files are updated to reflect the result
       of the merge. If there are changes made on more than one branch that
       overlap, Git will mark the conflict in the file using conflict markers.

       The conflict markers are:
       <<<<<<< - Start of the current branch's changes (HEAD).
       ======= - Divider between your changes and the incoming changes.
       >>>>>>> - End of the incoming branch's changes.

HOW TO RESOLVE
       1. Decide what the final content should be.
       2. Remove the conflict markers from the file.
       3. Run "git add" on the paths to mark them as resolved.
```
*   **가장 정확한 정의:** 병합 도중 겹치는 영역이 생기면 Git은 파일에 특수한 마커 기호를 직접 삽입합니다.
*   **공식 복구/완료 가이드라인:**
    1. 최종 병합할 콘텐츠 형태를 결정한다.
    2. 파일에서 충돌 마커 기호(`<<<`, `===`, `>>>`)를 남김없이 완전히 지운다.
    3. `git add` 명령을 실행하여 **해당 경로의 충돌이 해결되었음을 인덱스(Index)에 마킹**한다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   `<<<<<<< HEAD` 부터 `=======` 까지는 내가 서 있던 원래 브랜치(`main`)의 코드입니다.
*   `=======` 부터 `>>>>>>> feature/booking` 까지는 병합해 들어오려던 대상 브랜치(`feature/booking`)의 코드입니다.
*   충돌을 해결할 때는 **이 마커 기호(`<<<`, `===`, `>>>`)들을 절대 남겨두면 안 됩니다! 전부 지우고 순수한 자바 코드로만 완성해서 저장해야 합니다.
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

충돌이 났을 때 사용하는 옵션들의 명확한 이름과 의미를 살펴보겠습니다!

### 💻 옵션 약어 풀이표
*   **`--abort`** ➡️ **`--abort` (중단/낙태)**: 병합 프로세스를 **완전히 중단**하고, 병합 시작 전의 깨끗한 상태로 시간을 되돌리겠다는 옵션입니다.
*   **`--ours`** ➡️ **`--ours` (우리 것)**: 충돌이 난 파일에서 **현재 내가 서 있는 브랜치(main)의 버전**만을 정답으로 택해 덮어쓰겠다는 옵션입니다.
*   **`--theirs`** ➡️ **`--theirs` (그들의 것)**: 충돌이 난 파일에서 **병합해서 가져오려던 상대 브랜치(feature/booking)의 버전**만을 정답으로 택해 덮어쓰겠다는 옵션입니다.

---

### 💻 방법 1: 가장 정석적인 수동 해결 (가장 중요!)
충돌 부분을 직접 분석하여 합치는 방법입니다.
1.  `Reservation.java`를 열어 아래 형태로 깔끔하게 편집합니다.
    ```java
    public void display() {
        System.out.println("[BOOKING] Info -> Name: " + name + " | Date: " + date);
    }
    ```
2.  수동 해결 완료 마킹 후 커밋을 지어 끝냅니다.
    ```bash
    git add Reservation.java
    git commit -m "Merge and resolve conflict"
    ```

### 💻 방법 2: 충돌 해결 도중 '멘붕'이 왔을 때 병합 취소하기
충돌을 해결하다가 코드가 꼬여서 도저히 복구가 불가능할 때 쓰는 비상 탈출 버튼입니다. 병합을 시도하기 전 깨끗한 상태로 돌아갑니다.
```bash
git merge --abort
```
*   이 명령어를 치면 병합 과정 전체가 취소되고 아무 일도 없었던 것처럼 되돌아갑니다.

### 💻 방법 3: 특정 브랜치 내용으로 100% 덮어쓰기 (둘 중 하나가 완벽한 정답일 때)
코드 분석을 해보니 내 브랜치나 상대 브랜치 중 어느 한쪽의 코드가 100% 완벽한 정답이라서 다른 쪽의 코드를 전부 버려도 되는 경우 사용하는 초고속 해결법입니다.
```bash
# 내 것(main 브랜치 코드)만 남기고 상대 것을 통째로 버릴 때
git checkout --ours Reservation.java

# 상대 것(feature/booking 브랜치 코드)만 남기고 내 것을 버릴 때
git checkout --theirs Reservation.java

# 완료 마크 및 커밋
git add Reservation.java
git commit -m "Merge using ours/theirs"
```

</details>
