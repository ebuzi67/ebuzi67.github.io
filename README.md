# ebuzi67.github.io

주소: https://ebuzi67.github.io/

처음 오는 선생님께 보여 주는 **교실 학습 앱 모음 소개** 페이지예요.
3장을 넘기며 보는 소개(어떤 서비스인지 · 좋은 점 · 앱 고르기)와 아래 앱 다이얼이 있어요.
앱들은 모두 [class-quiz](https://github.com/ebuzi67/class-quiz) 저장소(`/class-quiz/앱폴더/`)에 있어요.

## 고치는 곳

| 바꿀 것 | 파일 |
|---|---|
| 다이얼에 놓을 앱, 교과, 한 줄 설명 | `apps.js`의 `APPS` |
| 문의하기 창의 자주 묻는 질문 | `apps.js`의 `FAQ` |
| 문의 웹 앱 주소 (넣으면 문의 칸이 나타나요, 코드는 `apps-script/문의접수.gs`) | `apps.js`의 `CONTACT_URL` |
| 3번 화면 예시 말풍선 | `app.js`의 `TALKS` |
| 첫 화면 그림 | `img/hero.webp` (가로 800px 정도 webp로 바꿔 넣어요) |
| 색 4가지 | `style.css` 맨 위 |
| 아이콘 | `python3 tools/make_icons.py icons` |

고친 뒤에는 `sw.js`의 `CACHE` 숫자(`site-intro-v9`)를 하나 올리고, `index.html`에서 파일을 부르는 `?v=6` 숫자도 똑같이 올려요. 그래야 브라우저가 예전 파일을 쓰지 않아요.
다이얼에 앱을 넣거나 빼면 `sw.js`의 `FILES`에 그 앱 아이콘 주소도 넣거나 빼요.

## 지킬 것

- 이 사이트는 `ebuzi67.github.io/` 맨 앞이라서, 그 아래 `class-quiz/` 앱들과 주소를 함께 써요.
  - `manifest.json`의 `start_url`·`scope`는 `./index.html`로 둬요. `./`로 두면 class-quiz 앱 전체를 자기 구역으로 잡아서 앱 설치가 막혀요.
  - 서비스 워커도 `index.html`만 맡게 등록해요(`app.js` 맨 아래).
  - 저장소 이름(`CACHE`)은 `site-intro-`로 시작해요. 옛 버전을 지울 때도 이 접두어만 지워요.
- `class-quiz/` 같은 이름의 폴더를 이 저장소에 만들지 않아요. class-quiz 사이트 주소를 가려요.

## 파일 하나짜리 버전 (넷리파이·구글 사이트 도구·앱스 스크립트용)

`one-file/index.html`은 글자·꾸밈·그림을 모두 한 파일에 넣은 버전이에요.
원본을 고친 뒤 `python3 tools/make_one_file.py`를 돌리면 새로 만들어져요.
- 넷리파이: 이 파일 하나를 폴더에 넣어 끌어다 놓기
- 구글 사이트 도구: 삽입 › 코드(삽입 코드)에 파일 내용을 통째로 붙여 넣기
- 앱스 스크립트: `index.html` 파일에 내용을 붙여 넣고 `doGet`에서 보여 주기
다른 페이지 안에 들어가 있을 때는 앱이 새 탭으로 열려요.
