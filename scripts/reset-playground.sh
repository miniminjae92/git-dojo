#!/bin/bash

# 에러 발생 시 즉시 중단
set -e

# 스크립트 파일 위치를 기준으로 git-dojo 루트 디렉토리 찾기
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
ROOT_DIR="$( cd "$SCRIPT_DIR/.." && pwd )"

cd "$ROOT_DIR"

echo "🧹 Playground 및 Remote-Sim 리셋 중..."

# 1. 기존 playground 및 remote-sim.git 삭제 및 재생성
rm -rf playground remote-sim.git
mkdir -p playground
mkdir -p remote-sim.git

# 2. 독립된 원격 베어(Bare) 저장소 초기화 (GitHub 역할 수행)
cd remote-sim.git
git init --bare
git symbolic-ref HEAD refs/heads/main 2>/dev/null || true

cd ../playground

# 3. 독립된 로컬 Git 저장소 초기화
git init
if [ -z "$(git config --local user.name)" ]; then
    git config user.name "Dojo Student"
    git config user.email "student@git-dojo.com"
fi

# 기본 브랜치를 main으로 설정
git checkout -b main 2>/dev/null || git branch -m main

# 4. 초기 파일 생성
cat << 'EOF' > README.md
# 🕹️ Git-Dojo Playground

이곳은 안전하게 Git 명령어를 실습할 수 있는 놀이터입니다!
마음껏 `git add`, `git commit`, `git checkout` 등을 연습해 보세요.
원격 저장소(GitHub 역할)도 연동되어 있으므로 `git push`, `git pull` 실습도 가능합니다.
EOF

cat << 'EOF' > Reservation.java
public class Reservation {
    private Long id;
    private String name;
    private String date;

    public Reservation(Long id, String name, String date) {
        this.id = id;
        this.name = name;
        this.date = date;
    }

    public void display() {
        System.out.println("Reservation: " + name + " on " + date);
    }
}
EOF

# 5. 첫 커밋 완료
git add .
git commit -m "Initial commit"

# 6. 원격 저장소(origin)로 설정하고 첫 푸시 실행
git remote add origin ../remote-sim.git
git push -u origin main

echo "✅ Playground 및 원격 저장소(origin) 초기화가 완료되었습니다."
echo "👉 iTerm 등 원하는 터미널에서 'playground' 폴더로 이동하여 실습하셔도 웹 화면과 실시간 동기화됩니다!"
