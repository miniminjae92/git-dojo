# 🎯 미션 01. Git 기본 흐름 마스터

## 📌 상황
현재 실습 놀이터(`playground/`)가 초기화되어 깨끗한 상태입니다. 우리는 이 놀이터의 `README.md` 파일에 본인의 이름을 추가하고, 그 변경사항을 Git이 어떻게 추적하고 처리하는지 기본기 과정을 통해 알아볼 것입니다.

---

## 🎯 목표
`README.md` 파일을 수정하고, 변경 내용을 성공적으로 Staging Area에 올린 후 커밋을 작성하여 완료합니다.

---

## 🛠️ 시작 명령어
터미널을 열고 아래 명령어를 쳐서 시작하세요.
```bash
# 1. 놀이터 초기화 (프로젝트 루트 디렉토리에서 실행)
npm run reset

# 2. 실습 공간(playground)으로 이동
cd playground
```

---

## 🔍 확인할 것 (실습 태스크)
명령어를 실행하며 상태가 어떻게 변하는지 대시보드를 보면서 확인하세요.

1.  **파일 수정 전 상태 확인**: `git status`
2.  **파일 수정**: `README.md` 파일 끝에 `### 실습자: [본인 이름]`을 추가하고 저장합니다.
3.  **수정 후 차이점 확인**: `git diff`
4.  **수정한 파일을 Staging Area에 추가**: `git add README.md`
5.  **추가 후 상태 확인**: `git status`
6.  **커밋 생성**: `git commit -m "Add student name to README"`
7.  **커밋 기록 확인**: `git log --oneline`

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

Unix 터미널에서 `man git-add` 및 `man git-commit`을 쳤을 때 출력되는 **오피셜 공식 문서 명세**를 기반으로 한 가장 정확한 개념 정의입니다.

### 📄 GIT-ADD(1) 매뉴얼 요약
```text
NAME
       git-add - Add file contents to the index

DESCRIPTION
       This command updates the index using the current content found in the
       working tree, to prepare the content staged for the next commit.
```
*   **가장 정확한 정의:** `git add`는 파일을 단순히 스테이징하는 것이 아니라, **"작업 트리(Working Tree)의 현재 파일 내용으로 인덱스(Index, Staging Area)를 업데이트하는 명령"**입니다.
*   **핵심 원리:** 다음 커밋을 위해 스냅샷을 구성하는 **준비대(Index)**를 갱신하는 유일한 방식입니다.

### 📄 GIT-COMMIT(1) 매뉴얼 요약
```text
NAME
       git-commit - Record changes to the repository

DESCRIPTION
       Create a new commit containing the current contents of the index and
       the given log message describing the changes.
```
*   **가장 정확한 정의:** `git commit`은 작업 디렉토리를 통째로 백업하는 것이 아니라, **"현재 인덱스(Index, Staging Area)에 올라와 있는 콘텐츠를 기반으로 새로운 커밋 객체를 생성하여 저장소(Repository)에 영구 기록하는 명령"**입니다.
*   **핵심 원리:** 반드시 인덱스에 먼저 등재(staged)되어 있는 상태의 스냅샷만을 커밋으로 만듭니다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   `git status`는 현재 저장소의 '작업 트리'와 'Staging Area' 상태를 보여주는 지도입니다. 명령어를 치기 전후로 매번 실행해 보세요!
*   `git diff`는 파일의 어떤 부분이 수정되었는지를 코드 레벨로 보여줍니다. (아직 Staging Area에 올리지 않은 부분만 보여줍니다.)
*   만약 `add`를 완료한 후 변경 사항을 비교하고 싶다면 `git diff --staged`를 쳐야 보입니다.
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

옵션들의 영어 본래 단어를 이해하면 억지로 외우지 않아도 명령어의 뜻이 머릿속에 자연스럽게 그려집니다!

### 💻 옵션 약어 풀이표 (기본기 기억 치트키)
*   **`-m`** ➡️ **`--message`** 의 약어: 커밋에 기록할 **메시지(설명)**를 붙이겠다는 옵션입니다.
*   **`-a`** ➡️ **`--all`** 의 약어: 새로 만든 파일(Untracked)을 제외하고, **이미 존재하던 모든 수정된 파일들을 자동으로 add** 하겠다는 옵션입니다.

---

### 💻 방법 1: 가장 정석적인 개별 추가 및 커밋
수정한 파일만 명확하게 골라 담아 커밋을 만드는 정석적인 방법입니다.
```bash
git add README.md
git commit --message "Add student name to README"
# (또는 약어를 사용하여)
git commit -m "Add student name to README"
```

### 💻 방법 2: 모든 수정사항 일괄 추가
프로젝트 내 여러 수정 파일을 한 번에 무대에 올리는 방법입니다. (실무에서 가장 많이 쓰입니다.)
```bash
git add .
git commit -m "Add student name to README"
```
*   `.`은 현재 폴더와 하위 폴더의 모든 변경 사항(새로 만든 파일 포함)을 뜻합니다.

### 💻 방법 3: add와 commit을 한 번에 실행 (치트키)
이미 Git에 의해 추적되고 있는(Tracked) 수정 파일에 한해, add 과정을 건너뛰고 바로 커밋하는 단축 명령어입니다.
```bash
git commit -a -m "Add student name to README"
# (더 축약해서 두 옵션을 합치면)
git commit -am "Add student name to README"
```
*   **약어 풀이:** `git commit --all --message "메시지"` 와 완전히 동일한 명령어입니다.
*   ⚠️ **주의**: 새로 생성해서 한 번도 커밋되지 않은 파일(Untracked)은 `--all` 옵션의 자동 감지 대상에 포함되지 않습니다! 반드시 첫 등록 시에는 `git add`를 한 번 해주어야 합니다.

</details>
