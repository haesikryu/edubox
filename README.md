# EduBox

영상 대신 읽고, 펼쳐보고, 퀴즈로 확인하는 HTML 기반 인터랙티브 교육 플랫폼 MVP입니다.

## 한국어 음성 해설

개인 학습 화면 위쪽에서 **음성 해설**을 켜면 Supertonic 3 한국어 F1 음성이 재생됩니다. 모바일에서는 스피커 아이콘을 누릅니다. HTML 입문은 레슨마다 한 번, 나머지 세 교안은 원본 슬라이드 안에서 새 내용을 펼칠 때마다 해당 설명을 재생합니다. 브라우저가 자동 재생을 제한하면 재생 버튼을 누르세요.

음성은 `public/narration`에 저장된 MP3입니다. 학습자는 합성 모델이나 API 키가 필요 없습니다. 대본을 수정할 때는 다음 순서로 진행합니다.

1. 원본 슬라이드를 바꿨다면 `node work/extract-narration.mjs`로 단계와 화면 문구를 확인합니다. 이 명령은 Playwright의 Chromium을 사용합니다.
2. `work/narration.json`에서 과정, 슬라이드, 단계 순서로 대본을 편집합니다. 도표와 코드 예시는 소리 내어 읽을 문장으로 정리합니다.
3. Python 환경에 `supertonic==1.3.1`을 설치하고 FFmpeg와 Supertonic 3 모델 폴더(`onnx`, `voice_styles`)를 준비한 뒤 실행합니다.

```bash
python3 work/synthesize.py /path/to/supertonic-3
npm test
npm run build
```

합성기는 대본 해시로 파일명을 정해 기존 음성을 재사용하고 `src/data/narration.json`의 경로를 갱신합니다. 대본 수정 전의 파일은 자동 삭제하지 않습니다. 재생 검증은 `npm run classroom`을 실행한 상태에서 별도 터미널에서 `npm run test:narration`으로 진행합니다.

## 실시간 수업

강의실을 개설하고 교안 진행, 퀴즈·투표, 질문 답변과 결과 보고서를 함께 사용할 수 있습니다. 로컬에서는 Node.js 22.12 이상에서 `npm ci`와 `npm run classroom`을 실행한 뒤 [강사 화면](http://127.0.0.1:5186/edubox/#/live/new)을 여세요. 실제 수업 연결과 권한 설정은 [EduBox Live 가이드](docs/live.md)를 따릅니다.

## 로컬 실행

```bash
npm install
npm run dev
```

Supabase 환경변수가 없으면 브라우저 `localStorage`를 사용하는 데모 모드로 실행됩니다.

## Supabase 연결

`.env.example`을 `.env.local`로 복사하고 프로젝트 값을 입력합니다.

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

`supabase/migrations/001_initial_schema.sql`을 적용하고 `check-answer` Edge Function을 배포합니다. 운영 환경에서는 퀴즈 정답을 프런트엔드 콘텐츠에서 제거하고 Edge Function에서만 관리해야 합니다. 현재 프런트엔드 정답은 데모 체험을 위한 것입니다.

Supabase Authentication → URL Configuration:

- Site URL: `https://haesikryu.github.io/edubox/`
- Redirect URL: `https://haesikryu.github.io/edubox/**`
- 개발 URL: `http://localhost:5173/**`

## GitHub Pages 배포

1. GitHub에서 `haesikryu/edubox` 저장소를 생성합니다.
2. 이 프로젝트를 `main` 브랜치에 push합니다.
3. Settings → Pages → Source를 `GitHub Actions`로 설정합니다.
4. 필요하면 Repository secrets에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`를 등록합니다.

배포 URL은 `https://haesikryu.github.io/edubox/`입니다.
