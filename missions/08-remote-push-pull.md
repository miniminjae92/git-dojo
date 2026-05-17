# 🎯 미션 08. 평행 세계의 연결 (Remote & Fetch & Pull & Push)

## 📌 상황
우리는 로컬 컴퓨터의 외딴섬(`playground/`)에서만 작업하던 소스 코드를 팀원들이 볼 수 있도록 원격 서버 저장소(원격 시뮬레이터 `remote-sim.git`)와 싱크하고 교류하려 합니다.

이때 원격지의 상태를 안전하게 염탐하는 **정보 수집(Fetch)**과, 그 변경 사항을 한 번에 내 컴퓨터로 당겨와 병합하는 **전체 동기화(Pull)**, 그리고 내가 완성한 커밋을 세상에 쏘아 올리는 **공유(Push)**의 가장 깊고 정밀한 동작 원리를 습득할 것입니다.

---

## 🎯 목표
1.  원격 저장소의 새 변경 소식을 로컬 코드 훼손 없이 조용히 정찰해 옵니다. (Fetch)
2.  원격의 코드와 로컬의 코드를 안전하게 다운로드하여 한 줄기로 동기화합니다. (Pull)
3.  내가 작성한 최신 코드를 안전하게 원격지로 올려 보냅니다. (Push)

---

## 🛠️ 시작 명령어
원격 저장소 동기화 시뮬레이션을 강제로 실행하기 위해 아래 명령어를 터미널에서 쳐주세요.
```bash
# 1. 원격 상황 강제 동기화 셋업 (playground 외부 루트에서 실행)
cd .. && npm run reset && cd playground

# 2. 강제로 원격지에 가상의 팀원이 1개의 커밋을 더한 상태 시뮬레이션 연출하기
# (대시보드 상단 로컬 클라우드 맵의 Pull 화살표가 미친 듯이 깜빡거리기 시작할 것입니다!)
git -C ../remote-sim.git checkout -q main
echo "// Colleague update!" >> ../remote-sim.git/Reservation.java
git -C ../remote-sim.git commit -am "Colleague added new remote update"
```

---

## 🔍 확인할 것 (실습 태습)
대시보드 상단의 **💻 Local ⬅️ [git pull/push] ➡️ ☁️ Remote** 네온 싱크 카드를 감시하세요!

1.  **원격 정찰하기**: `git fetch origin`
    *   *원격 서버의 최신 변경사항을 다운로드해오지만, 내 로컬 코드(Reservation.java)는 아직 아무런 변화가 없는 완벽한 보존 상태를 유지함을 관찰하세요!*
2.  **내 브랜치에 가져와 병합하기**: `git pull origin main`
    *   *드디어 동료의 변경 내역이 들어와 내 에디터 코드에 합쳐지고, 대시보드의 깜빡이는 빨간 화살표가 녹색(Synced)으로 정화되는 평화로운 상태를 봅니다!*
3.  **로컬에서 새 작업 만들기**: `Reservation.java` 끝에 `// My contribution!` 코드를 보완하고 저장합니다.
4.  **커밋 만들기**: `git commit -am "Add my local contribution"`
    *   *커밋 완료 즉시, 내 로컬이 1걸음 앞섰으므로 대시보드의 git push 화살표가 주황색으로 동적 깜빡임을 시작하는 모습을 감상하세요!*
5.  **원격으로 쏘아 올리기**: `git push origin main`
    *   *원격 저장소와 완전히 하나가 되며 모든 화살표가 평화로운 녹색 안정기로 멈춰 서는 완벽한 동기화를 달성합니다!*

---

<details>
<summary>📖 <b>공식 매뉴얼 (man) 기반 정확한 개념 학습 (클릭하여 열기)</b></summary>

### 📄 GIT-FETCH(1) 매뉴얼 요약
```text
NAME
       git-fetch - Download objects and refs from another repository

DESCRIPTION
       Fetch branches and/or tags (collectively, "refs") from one or more other
       repositories, along with the objects necessary to complete their
       histories.
```
*   **가장 정확한 정의:** `git fetch`는 로컬 코드를 임의로 병합하지 않고, **"원격 저장소로부터 최신 커밋 객체들과 브랜치 포인터 정보들(Refs)만을 내 컴퓨터의 보이지 않는 안전한 그늘막(origin/main 등)에 순수하게 다운로드해오는 정찰 명령"**입니다.
*   **안전성:** 내 활성 코드(Working Tree)를 전혀 건드리지 않아 실무에서 코드가 폭발하지 않으므로 언제든지 편하게 칠 수 있는 안전한 정보 조회 행위입니다.

### 📄 GIT-PULL(1) 매뉴얼 요약
```text
NAME
       git-pull - Fetch from and integrate with another repository or a local branch

SYNOPSIS
       git pull [<options>] [<repository> [<refspec>...]]

DESCRIPTION
       Incorporates changes from a remote repository into the current branch.
       In its default mode, "git pull" is shorthand for "git fetch" followed
       by "git merge FETCH_HEAD".
```
*   **가장 정확한 정의:** `git pull`은 단일 명령어가 아니라, **"먼저 git fetch를 조용히 내려받은 뒤, 즉시 git merge FETCH_HEAD를 수행하여 원격의 다운로드본을 내 현재 로컬 브랜치에 강제로 병합(Integrate)해 버리는 2-in-1 단축 결합 명령"**입니다.
*   **위험성:** 내 코드가 바뀌기 때문에 내가 편집 중이던 파일과 원격 파일이 겹치면 병합 충돌(`Conflict`)이 발생하여 병합 과정이 멈출 수 있습니다.

### 📄 GIT-PUSH(1) 매뉴얼 요약
```text
NAME
       git-push - Update remote refs along with associated objects

DESCRIPTION
       Updates remote refs using local refs, while sending objects necessary
       to complete the given refs.
```
*   **가장 정확한 정의:** `git push`는 단순히 파일을 업로드하는 FTP 전송이 아니라, **"내 컴퓨터의 새로운 로컬 커밋 이력(Objects)을 원격 서버로 송신한 뒤, 원격지의 브랜치 포인터(Remote Refs)가 내 로컬 HEAD와 동일한 최신 노드를 바라보도록 갱신(Update)하는 업스트림 동기화 명령"**입니다.

</details>

---

<details>
<summary>💡 <b>실습 힌트 (선택)</b></summary>

*   원격 저장소의 주소록 별칭(기본값은 `origin`)을 매번 적는 게 번거롭다면, 첫 푸시를 할 때 **`-u`** (`--set-upstream`) 옵션을 달아서 올려두면 됩니다.
*   그 뒤부터는 그냥 `git push` 또는 `git pull`만 쳐도 Git이 알아서 해당 지정 경로로 오가게 됩니다.
</details>

---

<details>
<summary>🏆 <b>다양한 해결 방법 및 약어 풀이 해설 (성공 후 확인!)</b></summary>

팀 협업의 필수적인 원격 동기화 옵션들과 풀 네임 단어들의 심오한 뜻입니다!

### 💻 옵션 약어 풀이표
*   **`-u`** ➡️ **`--set-upstream` (업스트림 추적 기지 설치)**: 로컬 브랜치와 원격 브랜치 간의 **"영구 추적 관계(Upstream Tracking)"**를 맺어 줌으로써, 이후부터는 origin/main 등 주소를 적지 않고 엔터만 쳐도 씽크되도록 기지를 구축하는 옵션입니다.
*   **`--rebase`** ➡️ **`Rebase` (병합 대신 밑장 갈아 끼우기)**: `pull`을 받을 때 로컬 히스토리와 원격 히스토리가 엇갈렸을 때, 지저분한 머지 커밋을 덧붙이지 않고 **로컬 커밋들을 뽑아 원격 최신 커밋의 머리통 위로 일렬횡대 조용히 올려서** 역사를 한 줄로 예쁘게 정돈하는 고급 옵션입니다.

---

### 💻 방법 1: 가장 기본적인 수동 원격 교류
원격 주소와 대상 브랜치를 정직하게 적어주는 기본 방식입니다.
```bash
git fetch origin
git pull origin main
# (새 작업 커밋 완료 후)
git push origin main
```

### 💻 방법 2: 업스트림 추적 설정 후 초고속 엔터 싱크 (실무 대세)
첫 결연(Upstream)을 맺어 둔 뒤 간결하게 협업을 이어가는 방식입니다.
```bash
# 최초 1회 결합 설정
git push --set-upstream origin main
# (또는 약어를 사용해서)
git push -u origin main

# 이후부터는 초간단 타이핑
git pull
git push
```

### 💻 방법 3: 머지 기념 노드를 남기지 않고 일직선으로 히스토리 당기기 (Pull with Rebase)
실무 팀 프로젝트에서 대다수의 대기업/오픈소스 진영이 코드 그래프를 물 흐르듯 한 줄로 정돈하기 위해 강제하는 룰입니다.
```bash
git pull --rebase origin main
```
*   이 방법을 쓰면 지저분한 `Merge branch 'main' of ...` 로그가 흔적도 남지 않고, 내가 로컬에 작업하던 커밋들이 원격 커밋들의 가장 앞으로 조용히 기차 선로 정렬하듯 예쁘게 이어집니다.

</details>
