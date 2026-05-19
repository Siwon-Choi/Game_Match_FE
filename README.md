# GameMatch Frontend

![GameMatch Preview](assets/readme/game_match.gif)

> 게임 커뮤니티, 게임별 게시판, 친선 경기 매칭 기능을 사용하는 정적 웹 프론트엔드입니다.

## Project Info

- 프로젝트 목적: 게임별 커뮤니티와 친선 경기 매칭 서비스를 웹 화면으로 제공
- 구현 방식: 정적 HTML/CSS/JavaScript 기반 프론트엔드
- API 연동: GameMatch Backend REST API 사용
- 인증 처리: access token, refresh token을 브라우저 저장소에 보관하고 API 요청 시 사용

## Tech Stack

### Frontend

![HTML5](https://img.shields.io/badge/HTML5-Markup-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Style-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![jQuery](https://img.shields.io/badge/jQuery-Ajax-0769AD?style=flat-square&logo=jquery&logoColor=white)

### Tools

![Node.js](https://img.shields.io/badge/Node.js-Scripts-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-Static%20Server-3776AB?style=flat-square&logo=python&logoColor=white)

## Overview

GameMatch Frontend는 사용자가 게임 목록을 탐색하고, 게임별 게시판과 친선 경기 기능을 사용할 수 있도록 만든 웹 화면입니다.

주요 흐름은 다음과 같습니다.

- 메인 화면에서 게임 목록 조회 및 검색
- 회원가입, 로그인, 로그아웃
- 게임별 커뮤니티 화면 이동
- 게시글 목록, 상세, 작성 화면
- 친선 경기 목록 조회, 생성, 신청, 신청 상태 확인
- 유저 검색 및 유저 상세 팝업
- 게임 프로필 및 클럽 정보 확인

## Key Features

- 게임 목록 카테고리 조회
- 로그인 상태에 따른 사용자 영역 표시
- JWT 기반 API 요청 호환 처리
- 게시판 글 목록, 상세, 작성 UI
- 친선 경기 생성 및 참여 신청 UI
- 친선 경기 관리, 완료, 신청 상태 팝업
- 유저 검색 팝업
- 반응형 레이아웃 일부 적용

## Project Structure

```text
.
├── index.html                 # 메인 페이지
├── game_match.html            # 게임 상세, 게시판, 친선 경기 통합 페이지
├── login.html                 # 로그인 페이지
├── join_intro.html            # 회원가입 약관 페이지
├── join.html                  # 회원가입 정보 입력 페이지
├── join_welcome.html          # 회원가입 완료 페이지
├── user_select.html           # 유저 검색/상세 팝업
├── Friendly_match.html        # 친선 경기 상세 팝업
├── friendly_apply.html        # 친선 경기 신청 페이지
├── friendly_complete.html     # 친선 경기 신청 결과 페이지
├── friendly_manage.html       # 친선 경기 관리 페이지
├── config.js                  # API 서버 주소 설정
├── api-compat.js              # API 응답/토큰 호환 처리
├── game_match/                # 게임 상세 화면 관련 JS/CSS
├── assets/                    # 이미지 리소스
└── scripts/check-static.mjs   # 정적 파일 검사 스크립트
```

## Main Pages

| Page | Description |
| --- | --- |
| `index.html` | 메인 화면, 게임 목록, 유저 검색 |
| `game_match.html` | 게임 상세, 게시판, 친선 경기 기능 |
| `login.html` | 로그인 |
| `join_intro.html` | 회원가입 약관 동의 |
| `join.html` | 회원가입 정보 입력 |
| `user_select.html` | 유저 검색 및 상세 정보 |
| `Friendly_match.html` | 친선 경기 상세 |
| `friendly_apply.html` | 친선 경기 신청 |
| `friendly_manage.html` | 친선 경기 관리 |
