#!/bin/bash

# 스크립트 파일 위치를 기준으로 git-dojo 루트 디렉토리 찾기
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
ROOT_DIR="$( cd "$SCRIPT_DIR/.." && pwd )"

cd "$ROOT_DIR"

# 1. 먼저 playground를 깨끗하게 리셋
bash "$SCRIPT_DIR/reset-playground.sh"

cd playground

echo "🔥 Merge Conflict 시나리오 구축 중..."

# 2. 작업 브랜치 feature/booking 생성 및 스위치
git checkout -b feature/booking

# 3. Reservation.java의 display 메소드 수정 (feature 브랜치 버전)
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
        // feature/booking 브랜치에서 수정한 포맷
        System.out.println("[BOOKING-DETAIL] " + name + " (" + date + ")");
    }
}
EOF

git add Reservation.java
git commit -m "Format display method for booking detail"

# 4. main 브랜치로 복귀
git checkout main

# 5. Reservation.java의 display 메소드 수정 (main 브랜치 버전 - 충돌 유도)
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
        // main 브랜치에서 수정한 포맷 (충돌 지점!)
        System.out.println("Reservation Info -> Name: " + name + " | Date: " + date);
    }
}
EOF

git add Reservation.java
git commit -m "Enhance display method output format"

# 6. feature/booking 브랜치 병합 (충돌 발생 시점)
echo "⚡ main 브랜치에서 feature/booking 브랜치를 병합(merge)합니다..."
git merge feature/booking || true

echo ""
echo "💥 의도적인 MERGE CONFLICT가 발생했습니다!"
echo "👉 playground/Reservation.java 파일을 열고 충돌을 수정한 뒤, git add 및 git commit을 진행하세요."
