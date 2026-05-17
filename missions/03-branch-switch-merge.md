# 🎯 미션 03. 평행 세계의 조율 (branch / switch / merge)

## 📌 상황
우리는 `Reservation.java`에 예약 취소 메서드(`cancel`)를 추가하라는 요구사항을 받았습니다. 하지만 `main` 브랜치는 항상 안정적으로 동작해야 하므로, 안전하게 새로운 가지(Branch)인 `feature/cancel`을 뻗어서 개발을 진행한 뒤 완성되면 `main`에 합칠 것입니다.

---

## 🎯 목표
새로운 브랜치 `feature/cancel`을 만들어 취소 기능을 개발 및 커밋하고, 최종적으로 `main` 브랜치에 안전하게 병합(`merge`)합니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 실습 준비 (playground 안에서 실행 중이라면 루트로 잠시 나와 리셋)
cd .. && npm run reset && cd playground
```

---

## 🔍 확인할 것

1.  **현재 브랜치 확인**:
    ```bash
    git branch
    ```
2.  **새로운 브랜치 생성 및 전환**:
    ```bash
    git switch -c feature/cancel
    ```
    *(`-c` 옵션은 브랜치 생성과 전환을 한 번에 해줍니다. 이전 버전의 git에서는 `git checkout -b`와 같습니다.)*
3.  **코드 구현**: `Reservation.java` 파일에 아래 `cancel` 메서드를 추가합니다.
    ```java
    public void cancel() {
        System.out.println("Reservation canceled: " + name);
    }
    ```
4.  **브랜치에 커밋 기록**:
    ```bash
    git add Reservation.java
    git commit -m "Add cancel method to Reservation"
    ```
5.  **`main` 브랜치로 전환**:
    ```bash
    git switch main
    ```
    *(`main`으로 돌아왔을 때, 방금 추가한 `cancel` 메서드가 `Reservation.java`에 나타나지 않는 신기한 현상을 직접 눈으로 확인해 보세요!)*
6.  **`feature/cancel` 브랜치 내용 병합**:
    ```bash
    git merge feature/cancel
    ```
7.  **최종 확인**:
    *`main` 브랜치의 `Reservation.java` 파일에 `cancel` 메서드가 무사히 합쳐졌는지 확인합니다.*
8.  **사용 완료한 브랜치 정리**:
    ```bash
    git branch -d feature/cancel
    ```

---

## 💡 해결 힌트
*   `git switch [브랜치명]`을 통해 서로 다른 평행 세계(브랜치)를 자유롭게 넘나들 수 있습니다.
*   병합을 할 때는 **합침을 받을 브랜치(주로 `main`)에 서서** `git merge [합칠대상브랜치]`를 쳐야 합니다.

---

## ✅ 성공 기준
*   `playground/Reservation.java` 파일 내에 `cancel` 메서드가 성공적으로 들어있어야 합니다.
*   `git branch`를 쳤을 때 오직 `main` 브랜치만 남아 있어야 합니다 (성공적으로 병합 및 삭제 완료).
*   `git status`가 `working tree clean` 상태여야 합니다.
