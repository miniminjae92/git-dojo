# 🎯 미션 01. Git 기본 흐름 마스터 (status / diff / add / commit)

## 📌 상황
현재 놀이터(`playground/`)가 초기화되어 깨끗한 상태입니다. 우리는 이 놀이터의 `README.md` 파일에 한 줄을 새로 추가하고, 그 변경사항을 Git이 어떻게 추적하고 처리하는지 알아볼 것입니다.

---

## 🎯 목표
`README.md` 파일을 수정하고, 변경 내용을 성공적으로 Staging Area에 올린 후 커밋을 작성하여 완료합니다.

---

## 🛠️ 시작 명령어
놀이터를 초기화하고 실실에 들어갑니다. (에디터 내 터미널을 열고 아래 명령어를 치세요)
```bash
# 1. 놀이터 초기화 (프로젝트 루트 디렉토리에서 실행)
npm run reset

# 2. 실습 공간(playground)으로 이동
cd playground
```

---

## 🔍 확인할 것
명령어를 실행하며 상태가 어떻게 변하는지 확인하세요.

1.  **파일 수정 전 상태 확인**:
    ```bash
    git status
    ```
2.  **파일 수정**: `README.md` 파일 끝에 `### 실습자: [본인 이름]`을 적고 저장합니다.
3.  **수정 후 차이점 확인 (Working Tree vs Index)**:
    ```bash
    git diff
    ```
4.  **수정한 파일을 Staging Area에 추가**:
    ```bash
    git add README.md
    ```
5.  **추가 후 상태 확인**:
    ```bash
    git status
    ```
6.  **커밋 생성**:
    ```bash
    git commit -m "Add student name to README"
    ```
7.  **커밋 기록 확인**:
    ```bash
    git log --oneline
    ```

---

## 💡 해결 힌트
*   `git status`는 Git 공부의 나침반입니다. 명령어를 실행할 때마다 수시로 확인하는 습관을 들이세요!
*   `git diff`는 아직 `add`하지 않은 변경사항만 보여줍니다. `add`한 뒤의 변경사항을 보려면 `git diff --staged`를 사용하세요.

---

## ✅ 성공 기준
*   `playground/` 내부에서 `git status`를 쳤을 때 `nothing to commit, working tree clean` 상태여야 합니다.
*   `git log`를 확인했을 때 `"Add student name to README"` 커밋이 가장 위에 위치해 있어야 합니다.
