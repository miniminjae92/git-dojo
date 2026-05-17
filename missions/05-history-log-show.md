# 🎯 미션 05. 과거의 발자취 찾기 (Log & Show & Reflog)

## 📌 상황
우리는 과거에 작성한 커밋들을 탐색하고, 특정 커밋의 상세 코드 변경 내역을 살펴보고자 합니다. 또한 실수로 지우거나 유실한 커밋을 영혼까지 털어 찾아내주는 비밀 무기인 `reflog`의 사용법도 배울 것입니다.

---

## 🎯 목표
1.  프로젝트의 전체 커밋 히스토리를 한눈에 들어오는 한 줄 그래프 형식으로 조회합니다.
2.  가장 최근 작성한 커밋의 변경 상세 내역을 코드 레벨로 들여다봅니다.
3.  브랜치를 옮겨 다니거나 커밋을 만든 나의 로컬 행동 이력(Reflog) 전체를 확인해 봅니다.

---

## 🛠️ 시작 명령어
```bash
# 1. 실습 공간 진입
cd playground
```

---

## 🔍 확인할 것 (실습 태스크)
명령어를 실행하며 터미널과 대시보드 그래프를 비교해 보세요.

1.  **커밋 히스토리 한 줄 조회**: `git log --oneline` 으로 요약된 역사 목록을 봅니다.
2.  **그래프와 함께 조회**: `git log --graph --oneline` 으로 줄기가 나뉘고 합쳐진 역사의 분기도를 봅니다.
3.  **최신 커밋의 상세 내역 조회**: `git show`
4.  **행동 이력서(Reflog) 조회**: `git reflog`
    *   *내가 이 놀이터에서 행한 브랜치 전환(switch), 커밋(commit) 등의 모든 행위가 번호표를 달고 상세히 나열되어 있는 경이로운 장면을 관찰하세요!*

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

### 📄 GIT-LOG(1) 매뉴얼 요약
```text
NAME
       git-log - Show commit logs

DESCRIPTION
       Shows the commit logs. The command takes options to control what is shown
       and how.
```
*   **가장 정확한 정의:** `git log`는 저장소에 박제된 **"커밋 객체들의 생성 히스토리를 정렬하여 보여주는 조회 명령"**입니다.

### 📄 GIT-SHOW(1) 매뉴얼 요약
```text
NAME
       git-show - Show various types of objects

DESCRIPTION
       Shows one or more objects (commits, tags, etc.). For commits, it shows
       the log message and textual diff.
```
*   **가장 정확한 정의:** `git show`는 특정 커밋 객체의 메타데이터(저자, 날짜)와 더불어 **"구체적인 소스코드 추가/삭제 변경분(Diff)을 한 번에 보여주는 정밀 돋보기 명령"**입니다.

### 📄 GIT-REFLOG(1) 매뉴얼 요약
```text
NAME
       git-reflog - Manage reflog information

DESCRIPTION
       Reference logs, or "reflogs", record when the tips of branches and
       other references were updated in the local repository.
```
*   **가장 정확한 정의:** `git reflog`는 서버의 역사가 아닌, **"내 컴퓨터 로컬 저장소에서 HEAD 포인터가 변경된 모든 기록(브랜치 전환, 커밋, 리셋 등)을 가감 없이 기록해 두는 일지"**입니다.
*   **비장의 카드:** 커밋을 강제로 지우거나 브랜치를 잃어버렸을 때도 `reflog` 이력을 뒤지면 해당 커밋의 해시값을 찾아 복구할 수 있어 "최후의 안전장치"로 불립니다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   `git log`는 내용이 너무 길어지면 터미널 화면이 멈추며 하단에 `:` 표시가 뜹니다. 이때 키보드의 **`q`** 키를 누르면 안전하게 탈출(Quit)할 수 있습니다!
*   `git show` 명령어 뒤에 아무것도 적지 않으면 자동으로 `HEAD`(최신 커밋)를 타겟으로 삼지만, `git show ec70ecc` 처럼 특정 커밋 해시를 명시하면 과거 어떤 순간의 변경분도 투시할 수 있습니다.
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

히스토리를 보는 유용한 옵션들의 명확한 풀 네임과 다양한 조회 명령어들입니다!

### 💻 옵션 약어 풀이표
*   **`--oneline`** ➡️ **`One Line` (한 줄)**: 여러 줄로 길게 출력되는 커밋 저자/날짜/이메일 등의 메타데이터를 싹 날리고, 오직 **[짧은 해시 + 커밋 메시지]**만 깔끔하게 한 줄로 축약하라는 지시입니다.
*   **`--graph`** ➡️ **`Graph` (텍스트 그래프)**: 텍스트 문자로 분기 및 병합 구조를 시각적인 선으로 그려 달라는 지시입니다.
*   **`-n`** ➡️ **`--max-count` (최대 개수)**: 너무 많은 기록이 출력되지 않도록 최근 N개의 기록만 제한해서 보여 달라는 옵션입니다. (예: `git log -n 3`)

---

### 💻 방법 1: 실무 최애 종합 선물세트 로그 명령어
텍스트 환경에서 가장 가시성이 높은 실무 터미널 치트키입니다.
```bash
git log --graph --oneline
```

### 💻 방법 2: 최근 3개의 기록만 제한해서 보기 (로그 과부하 방지)
수천 개의 커밋이 쌓인 프로젝트에서는 제한을 주는 것이 터미널 과부하를 막는 좋은 습관입니다.
```bash
git log --oneline -n 3
# (또는 풀네임 옵션을 사용하여)
git log --oneline --max-count=3
```

### 💻 방법 3: 특정 파일의 역사만 추적하기
전체 프로젝트가 아닌, 내가 작업 중인 `Reservation.java` 파일의 역사만 콕 집어서 추적하는 정교한 명령어입니다.
```bash
git log --oneline Reservation.java
```

</details>
