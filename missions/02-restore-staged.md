# 🎯 미션 02. 실수 돌려놓기 (restore / restore --staged)

## 📌 상황
실습 도중 보안 파일인 `Secret.txt`를 실수로 만들어 Staging Area에 올렸습니다! 또한 `Reservation.java` 파일도 잘못 수정해 버렸습니다. 이 변경사항들을 커밋하지 않고 안전하게 이전 상태로 복구해야 합니다.

---

## 🎯 목표
1.  Staging Area에 실수로 올라간 `Secret.txt`를 스테이징 해제하고 삭제합니다.
2.  `Reservation.java`에 잘못 가한 변경사항을 폐기하고 깨끗한 마지막 커밋 상태로 되돌립니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 실습 준비 (playground 안에서 실행 중이라면 루트로 잠시 나와 리셋)
cd .. && npm run reset && cd playground

# 2. 실습 상황 연출을 위해 파일 만들기 및 잘못 수정하기
echo "my-super-secret-key" > Secret.txt
echo "// Broken code here!!" >> Reservation.java

# 3. 실수로 두 파일 모두 Staging Area에 올리기
git add .
```

---

## 🔍 확인할 것

1.  **현재 상태 파악**:
    ```bash
    git status
    ```
    *`Secret.txt`와 `Reservation.java`가 둘 다 green 색상(Staged) 상태인 것을 확인합니다.*
2.  **`Secret.txt` 스테이징 해제 (Staged -> Unstaged)**:
    ```bash
    git restore --staged Secret.txt
    ```
3.  **상태 확인**:
    ```bash
    git status
    ```
    *`Secret.txt`가 다시 yellow 색상(Untracked)으로 내려온 것을 확인합니다.*
4.  **`Reservation.java` 잘못된 수정 복구 (Uncommitted 변경사항 폐기)**:
    ```bash
    git restore Reservation.java
    ```
5.  **보안 파일 실제 삭제**:
    ```bash
    rm Secret.txt
    ```
6.  **최종 상태 확인**:
    ```bash
    git status
    ```

---

## 💡 해결 힌트
*   `git restore --staged [파일명]`은 Staging Area에 올라간 파일을 인덱스에서 제거하지만, 실제 파일 내용은 전혀 건드리지 않고 그대로 유지합니다.
*   `git restore [파일명]`은 파일의 수정사항을 완전히 폐기하고 마지막 커밋 시점으로 되돌립니다. **(이 명령어는 실행 후 복구가 불가능하므로 주의해서 사용해야 합니다!)**

---

## ✅ 성공 기준
*   `playground/Secret.txt` 파일이 완전히 제거되어야 합니다.
*   `playground/Reservation.java` 파일을 열었을 때 `// Broken code here!!` 구문이 흔적 없이 사라져 있어야 합니다.
*   `git status`가 `nothing to commit, working tree clean` 상태여야 합니다.
