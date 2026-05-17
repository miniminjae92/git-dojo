# 🎯 미션 04. Merge Conflict 해결

## 📌 상황
`main` 브랜치와 `feature/booking` 브랜치에서 서로 다른 작업자가 `Reservation.java` 파일의 **동일한 메서드(display)**를 서로 다르게 수정하고 커밋했습니다. 이 상태에서 두 브랜치를 병합하려 하자, Git이 어디가 정답인지 스스로 고르지 못해 병합 충돌(`Conflict`)을 유발했습니다.

---

## 🎯 목표
발생한 충돌을 직접 해결하고, 정상적으로 병합 커밋(`merge commit`)을 완료하여 저장소를 깨끗한 상태로 만듭니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 충돌 상황 자동 셋업 (프로젝트 루트 디렉토리에서 실행)
cd .. && bash scripts/setup-conflict.sh

# 2. 실습 공간(playground)으로 이동
cd playground
```

---

## 🔍 확인할 것

1.  **현재 상태 진단**:
    ```bash
    git status
    ```
    *`both modified: Reservation.java` 충돌 표시와 함께, 현재 `main|merging` 상태에 진입했음을 알려줍니다.*
2.  **충돌 파일 분석**: `playground/Reservation.java` 파일을 엽니다. 아래와 같은 **충돌 마커**를 확인합니다.
    ```java
    <<<<<<< HEAD
        // main 브랜치에서 수정한 포맷 (충돌 지점!)
        System.out.println("Reservation Info -> Name: " + name + " | Date: " + date);
    =======
        // feature/booking 브랜치에서 수정한 포맷
        System.out.println("[BOOKING-DETAIL] " + name + " (" + date + ")");
    >>>>>>> feature/booking
    ```
    *   `<<<<<<< HEAD` 부터 `=======` 까지: 현재 브랜치(`main`)의 코드 내용.
    *   `=======` 부터 `>>>>>>> feature/booking` 까지: 병합하려는 브랜치(`feature/booking`)의 코드 내용.
3.  **충돌 해결**: 충돌 마커를 전부 지우고, 두 브랜치의 내용을 하나로 통합한 **원하는 최종 코드**로 수정합니다. (예: 아래와 같이 완성해 보세요!)
    ```java
    public void display() {
        // 충돌을 해결한 나만의 최종 포맷
        System.out.println("[BOOKING] Info -> Name: " + name + " | Date: " + date);
    }
    ```
4.  **해결 상태 마킹 (Staging)**:
    ```bash
    git add Reservation.java
    ```
5.  **병합 완료 커밋 생성**:
    ```bash
    git commit -m "Merge branch 'feature/booking' into main and resolve conflict"
    ```
    *(또는 그냥 `git commit`만 입력해 자동 생성되는 병합 커밋 메시지를 사용하셔도 좋습니다.)*
6.  **결과 및 로그 트리 확인**:
    ```bash
    git status
    git log --graph --oneline --all
    ```

---

## 💡 해결 힌트
*   충돌이 발생하면 당황하지 말고 `git status`를 쳐서 '어떤 파일'이 충돌을 겪고 있는지 확인하세요.
*   충돌 해결 과정이 너무 꼬여서 처음부터 다시 시작하고 싶다면, 언제든 `git merge --abort` 명령어를 입력해 병합 시도 전으로 되돌아갈 수 있습니다.

---

## ✅ 성공 기준
*   `git status`를 쳤을 때 `nothing to commit, working tree clean` 상태여야 합니다.
*   `Reservation.java` 파일 내에 `<<<<<<<`, `=======`, `>>>>>>>` 같은 충돌 표식 마커가 완전히 사라져 있어야 합니다.
*   `git log --graph`를 실행했을 때 두 개의 브랜치 갈래가 하나로 합쳐진 머지 노드가 로그 트리에 그려져 있어야 합니다.
