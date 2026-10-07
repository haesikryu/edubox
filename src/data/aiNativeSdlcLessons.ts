import type { LessonPage } from '../types'

// Generated from the 54-slide AI Native SDLC HTML teaching material.
export const aiNativeSdlcLessons: LessonPage[] = [
  {
    "id": "ai-native-sdlc-slide-01",
    "number": "01",
    "title": "AI 네이티브 SDLC",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "AI NATIVE SDLC PLAYBOOK",
        "title": "AI 네이티브 SDLC",
        "body": "코드 작성이 빨라진 뒤, 소프트웨어 전달 시스템 전체를 다시 설계하는 방법"
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-02",
    "number": "02",
    "title": "코드가 아니라 흐름 전체를 바꿉니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "학습 지도",
        "title": "코드가 아니라 흐름 전체를 바꿉니다",
        "body": "이 강의는 병목의 이동을 이해하고, 각 단계의 산출물·가드레일·측정 방법을 연결합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "01 병목 이동과 AI 네이티브 원리",
          "02 계획과 설계: intent.md → spec.md",
          "03 구축과 테스트: plan.md → 검증 증거",
          "04 배포와 유지보수: 게이트 → 폐루프 운영"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-03",
    "number": "03",
    "title": "코드는 더 이상 병목이 아닙니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "PART 1 · 전환의 이유",
        "title": "코드는 더 이상 병목이 아닙니다",
        "body": "에이전트가 구현 시간을 줄여도, 주변 단계가 사람의 속도로 남으면 전체 리드타임은 줄지 않습니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "계획·설계·테스트·배포의 대기 시간은 그대로",
          "기존 통제는 사람 산출량을 전제로 설계됨",
          "예외는 여전히 주간·월간 위원회로 이동"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-04",
    "number": "04",
    "title": "구축이 빨라지면 병목은 양옆으로 이동합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "PART 1 · 병목 이동",
        "title": "구축이 빨라지면 병목은 양옆으로 이동합니다",
        "body": "로컬 최적화가 시스템 최적화가 되려면, 병목을 계획·검증·배포까지 추적해야 합니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-05",
    "number": "05",
    "title": "AI 네이티브 SDLC는 직선이 아니라 루프입니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "PART 1 · 핵심 모델",
        "title": "AI 네이티브 SDLC는 직선이 아니라 루프입니다",
        "body": "기존 통제 목표는 유지하되, 산출물 커밋과 자동 트리거로 단계 사이의 수작업 인계를 없앱니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "계획",
          "설계",
          "구축",
          "테스트",
          "배포",
          "유지보수"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-06",
    "number": "06",
    "title": "각 단계의 소유권이 ‘작성’에서 ‘검토’로 이동합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "PART 1 · 여섯 단계",
        "title": "각 단계의 소유권이 ‘작성’에서 ‘검토’로 이동합니다",
        "body": "에이전트가 초안을 만들고 사람은 의도·위험·승인에 집중합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "계획  —  위원회 문서화 → intent.md 포착",
          "설계  —  분리된 요구·설계 → 통합 spec.md",
          "구축  —  머릿속 계획 → 승인된 plan.md",
          "테스트  —  늦은 확인 → 세션 내부 피드백",
          "배포  —  전수 수작업 리뷰 → 일관된 리뷰 패스",
          "운영  —  사람 호출 → 트리거 기반 루프"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-07",
    "number": "07",
    "title": "커밋된 산출물이 다음 단계를 시작합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "PART 1 · 공통 원리",
        "title": "커밋된 산출물이 다음 단계를 시작합니다",
        "body": "각 단계의 결과는 사람이 읽고 에이전트가 실행할 수 있는 버전 관리 산출물입니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "intent.md",
          "spec.md",
          "plan.md",
          "diff + tests",
          "PR + findings",
          "incident record"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-08",
    "number": "08",
    "title": "플레이는 독립적으로 도입하되 연결해 운영합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "PART 1 · 플레이",
        "title": "플레이는 독립적으로 도입하되 연결해 운영합니다",
        "body": "각 플레이는 변화, 시작 조건, 실행 절차, 거버넌스, 측정 지표를 함께 정의합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "무엇이 바뀌는가 — 기존 방식과 목표 상태의 차이",
          "어떻게 시작하는가 — 선행 조건과 필요한 인프라",
          "어떻게 실행하는가 — 역할과 순서를 구체화",
          "어떻게 통제하는가 — 증거·승인자·기록 위치",
          "어떻게 측정하는가 — 선행·후행 지표"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-09",
    "number": "09",
    "title": "단계 순서와 도입 순서는 같지 않습니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "PART 1 · 도입 순서",
        "title": "단계 순서와 도입 순서는 같지 않습니다",
        "body": "선행 조건이 없는 플레이부터 시작하고, 들어오는 화살표가 있는 플레이는 의존성을 먼저 갖춥니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "진입점: intent.md · CLAUDE.md · 스킬 · 피드백 루프 · 승인 훅",
          "확장: plan mode · 서브에이전트 · PR 리뷰",
          "연결: evals · CI/CD · 폐루프 운영"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-10",
    "number": "10",
    "title": "계획",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 1 · PLAN",
        "title": "계획",
        "body": "아이디어가 문서 담당자를 기다리지 않도록, 발의자의 언어를 즉시 버전 관리 가능한 의도로 바꿉니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "Capture intent",
          "Human review",
          "Version control"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-11",
    "number": "11",
    "title": "아이디어를 intent.md로 포착합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 1 · PLAN",
        "title": "아이디어를 intent.md로 포착합니다",
        "body": "아이디어·티켓·알림의 출발점이 달라도 같은 구조로 의도를 남기고 프로덕트 오너가 승인합니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-12",
    "number": "12",
    "title": "의도 저장소와 템플릿을 한 번만 준비합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 1 · 시작하기",
        "title": "의도 저장소와 템플릿을 한 번만 준비합니다",
        "body": "기여자가 Git을 몰라도 커넥터를 통해 같은 저장소에 의도를 커밋할 수 있어야 합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "합의된 intent.md 템플릿",
          "제품 저장소의 intent/ 폴더 또는 공용 저장소",
          "누가 작성·승인할지 쓰기 권한 정의",
          "GitHub 등 버전 관리 커넥터",
          "프로덕트 오너의 검토 대기열"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-13",
    "number": "13",
    "title": "좋은 intent.md는 문제와 경계를 함께 남깁니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 1 · 예시",
        "title": "좋은 intent.md는 문제와 경계를 함께 남깁니다",
        "body": "해법보다 먼저 문제, 원하는 결과, 영향 대상, 제약, 미결 질문을 기록합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "증거: 작성자·시간·수정 이력",
          "승인: 프로덕트 오너",
          "측정: 아이디어 → 커밋 시간"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-14",
    "number": "14",
    "title": "설계",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 2 · DESIGN",
        "title": "설계",
        "body": "요구사항과 설계를 한 세션으로 압축하고, 정책을 사후 리뷰가 아니라 작성 시점에 적용합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "Requirements",
          "Design",
          "Policy skills"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-15",
    "number": "15",
    "title": "승인된 의도에서 spec.md를 만듭니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 2 · DESIGN",
        "title": "승인된 의도에서 spec.md를 만듭니다",
        "body": "조직의 브랜드·보안·컴플라이언스·UX 스킬이 제약으로 작동하고, 프로덕트 오너는 작성보다 검토에 집중합니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-16",
    "number": "16",
    "title": "spec.md는 의도에 대한 결정 기록입니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 2 · 실행",
        "title": "spec.md는 의도에 대한 결정 기록입니다",
        "body": "프로덕트 오너가 우려 사항을 정책 소유자와 해소한 뒤, 구축 단계로 넘길지를 판단합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "intent.md와 조직 스킬을 세션에 로드",
          "제약과 ‘표시해야 할 우려’를 명시",
          "원래 문제와 미결 질문에 비추어 검토",
          "정책 소유자와 우려 사항 해결",
          "intent.md와 spec.md를 함께 커밋",
          "사람이 구축 단계 진입을 승인"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-17",
    "number": "17",
    "title": "정책은 문서가 아니라 생성 과정의 제약이 됩니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 2 · 거버넌스",
        "title": "정책은 문서가 아니라 생성 과정의 제약이 됩니다",
        "body": "명세, 프롬프트, 적용된 스킬 버전, 승인자가 모두 버전 관리에 남습니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "선행 지표 — intent.md → spec.md 경과 시간",
          "후행 지표 — 구축 시작 후 요구사항 재작업 횟수",
          "감사 증거 — intent.md + spec.md + 스킬 버전",
          "책임자 — 프로덕트 오너 + 정책 소유자"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-18",
    "number": "18",
    "title": "구축",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · BUILD",
        "title": "구축",
        "body": "승인된 계획 없이 구현하지 않고, 조직 지식과 가드레일을 에이전트가 읽고 실행할 수 있는 파일로 만듭니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "Plan mode",
          "CLAUDE.md",
          "Skills",
          "Hooks",
          "Parallel work"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-19",
    "number": "19",
    "title": "플랜 모드를 기본 출발점으로 삼습니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · PLAN MODE",
        "title": "플랜 모드를 기본 출발점으로 삼습니다",
        "body": "엔지니어는 승인된 spec.md를 주고, 변경 파일·작업 순서·검증 방법이 명확해질 때까지 에이전트와 계획을 다듬습니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-20",
    "number": "20",
    "title": "대화를 보지 않은 사람도 구현할 수 있어야 합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · PLAN.MD",
        "title": "대화를 보지 않은 사람도 구현할 수 있어야 합니다",
        "body": "계획이 구현과 어긋나면 같은 커밋에서 함께 갱신해 감사 추적을 유지합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "위험 질문: 무엇을 망가뜨릴 수 있는가?",
          "대안 질문: 선택하지 않은 접근은 무엇인가?",
          "증거: plan.md와 최종 diff 일치"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-21",
    "number": "21",
    "title": "자동 모드는 가드레일이 성숙한 일상 작업부터",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · AUTO MODE",
        "title": "자동 모드는 가드레일이 성숙한 일상 작업부터",
        "body": "좁은 범위, 명확한 spec.md, 기존 테스트가 커버하는 변경에서 긴 자율 세션을 허용합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "사람이 편집 하나씩 승인",
          "계획 승인 후 자동 편집",
          "여러 워크트리에서 병렬 실행",
          "완료 후 산출물 중심 리뷰"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-22",
    "number": "22",
    "title": "레거시 시스템마다 진실 공급원을 하나만 정합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · 전환",
        "title": "레거시 시스템마다 진실 공급원을 하나만 정합니다",
        "body": "Jira·Figma·변경관리 도구를 억지로 대체하지 말고, 원본과 복사본·링크의 관계를 명확히 합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "작업 항목 — Jira가 원본이면 intent.md는 링크와 실행용 사본",
          "디자인 — Figma가 원본이면 spec.md에 버전과 링크 기록",
          "승인 — 변경관리 시스템의 승인 ID를 커밋과 PR에 연결",
          "코드 — Git 커밋과 PR이 실행·감사 기록의 중심"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-23",
    "number": "23",
    "title": "CLAUDE.md는 신규 입사자용 맥락을 에이전트에게 줍니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · CLAUDE.MD",
        "title": "CLAUDE.md는 신규 입사자용 맥락을 에이전트에게 줍니다",
        "body": "명령어, 아키텍처, 중요한 규칙, 반복 실수를 짧게 유지하고 코드처럼 리뷰합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "/init으로 초안 생성",
          "첫날 필요한 정보만 남기기",
          "빌드·테스트·린트 명령어",
          "핵심 아키텍처와 컨벤션",
          "에이전트가 반복하는 실수",
          "같은 실수를 두 번 하면 파일 갱신"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-24",
    "number": "24",
    "title": "좋은 CLAUDE.md는 실행 가능한 짧은 운영 매뉴얼입니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · 예시",
        "title": "좋은 CLAUDE.md는 실행 가능한 짧은 운영 매뉴얼입니다",
        "body": "장문의 위키가 아니라 세션마다 필요한 결정 규칙과 검증 명령을 제공합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "선행: 반복 실수 빈도",
          "후행: 신규 팀원의 첫 PR까지 시간"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-25",
    "number": "25",
    "title": "스킬은 조직 지식을 실행 가능한 정책으로 바꿉니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · SKILLS",
        "title": "스킬은 조직 지식을 실행 가능한 정책으로 바꿉니다",
        "body": "일관되게 적용해야 하는 지식은 스킬로, 저장소 작업 지식은 CLAUDE.md로 구분합니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-26",
    "number": "26",
    "title": "스킬은 ‘언제’와 ‘무엇을’ 함께 정의합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · 예시",
        "title": "스킬은 ‘언제’와 ‘무엇을’ 함께 정의합니다",
        "body": "정책 소유자의 원문을 근거로 만들고, 플러그인이나 관리형 배포로 중앙에서 갱신합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "정책 소유자 지정",
          "버전 관리와 리뷰",
          "트리거 정확성 측정"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-27",
    "number": "27",
    "title": "스킬이 조언이라면 훅은 결정론적 강제입니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · HOOKS",
        "title": "스킬이 조언이라면 훅은 결정론적 강제입니다",
        "body": "보호 경로 편집, 포맷·린트, 비밀 정보 유입처럼 예외가 없어야 하는 규칙은 훅으로 보강합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "PreToolUse — 위험한 명령·경로를 실행 전에 차단",
          "PostToolUse — 편집 뒤 포맷·린트 자동 실행",
          "Stop — 완료 보고 전 테스트·증거 확인",
          "원칙 — 빠르고 좁게, 무거운 검사는 PR 단계로"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-28",
    "number": "28",
    "title": "엔지니어의 일은 구현에서 오케스트레이션으로 이동합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · 병렬화",
        "title": "엔지니어의 일은 구현에서 오케스트레이션으로 이동합니다",
        "body": "각 작업을 독립 워크트리에 격리하고, 반복 역할은 제한된 도구를 가진 서브에이전트로 만듭니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-29",
    "number": "29",
    "title": "서브에이전트는 역할·맥락·도구를 제한합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 3 · SUBAGENTS",
        "title": "서브에이전트는 역할·맥락·도구를 제한합니다",
        "body": "검증자, 조사자, 단순화 담당처럼 반복 작업을 독립 컨텍스트로 격리합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "공유 정의는 .claude/agents/에 체크인",
          "쓰기 권한은 필요한 역할에만",
          "선행: CLAUDE.md와 피드백 루프"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-30",
    "number": "30",
    "title": "테스트",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 4 · TEST",
        "title": "테스트",
        "body": "사람이 보기 전에 각 세션이 자신의 작업을 확인하고, 에이전트 설정도 코드처럼 회귀 테스트합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "Feedback loop",
          "Evidence",
          "Continuous evals"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-31",
    "number": "31",
    "title": "에이전트가 스스로 닫을 수 있는 피드백 루프를 줍니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 4 · 피드백 루프",
        "title": "에이전트가 스스로 닫을 수 있는 피드백 루프를 줍니다",
        "body": "테스트·빌드·스크린샷 비교가 늦게 오면 사람이 다시 병목이 됩니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-32",
    "number": "32",
    "title": "목표를 정량화하고 실패를 에이전트에게 돌려줍니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 4 · 실행",
        "title": "목표를 정량화하고 실패를 에이전트에게 돌려줍니다",
        "body": "검증 명령은 하나로 실행되고 실패 시 0이 아닌 종료 코드를 반환해야 합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "검증 절차를 make test 같은 단일 명령으로 감싸기",
          "CLAUDE.md에 정상 출력 예시 기록",
          "‘무엇이 통과인가’를 정량적으로 정의",
          "버그는 실패 테스트를 먼저 커밋",
          "UI는 브라우저·스크린샷 비교로 루프 닫기",
          "완료 전 전체 검증과 결과 첨부"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-33",
    "number": "33",
    "title": "검증 결과는 주장보다 도구 출력이어야 합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 4 · 증거",
        "title": "검증 결과는 주장보다 도구 출력이어야 합니다",
        "body": "빌드 로그, 테스트 출력, 스크린샷 차이가 리뷰어와 감사자가 함께 볼 수 있는 증거가 됩니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "강제: 완료 전 검증 훅",
          "기록: 세션 트랜스크립트 + PR 체크",
          "승인: 코드 소유자"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-34",
    "number": "34",
    "title": "에이전트 설정도 지속적으로 평가합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 4 · EVALS",
        "title": "에이전트 설정도 지속적으로 평가합니다",
        "body": "모델·프롬프트·CLAUDE.md·스킬이 바뀌어도 같은 품질을 내는지 CI에서 확인합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "대표 작업과 성공 기준을 evals/에 저장",
          "에이전트 설정 변경 시 실행",
          "스케줄로 오프라인 회귀 평가",
          "프로덕션 인시던트를 영구 평가로 추가",
          "시간에 따른 통과율과 비용을 추적"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-35",
    "number": "35",
    "title": "평가 스위트는 살아 있는 운영 자산입니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 4 · 평가 루프",
        "title": "평가 스위트는 살아 있는 운영 자산입니다",
        "body": "모델이 좋아지면 쉬운 케이스는 구별력을 잃고, 실제 실패에서 새 케이스를 계속 추가해야 합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "설정 변경",
          "평가 실행",
          "점수·증거",
          "회귀 차단",
          "인시던트 반영"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-36",
    "number": "36",
    "title": "배포",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · DEPLOY",
        "title": "배포",
        "body": "리뷰는 양방향으로 흐르고, 에이전트는 프로덕션 게이트 앞까지 행동하되 그 선을 넘지 않습니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "PR review",
          "Approval hooks",
          "CI/CD",
          "Rollback"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-37",
    "number": "37",
    "title": "AI를 PR 리뷰 루프 양쪽에 둡니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · PR REVIEW",
        "title": "AI를 PR 리뷰 루프 양쪽에 둡니다",
        "body": "모든 PR에 같은 리뷰 패스를 적용하고, 사람은 의도·위험·최종 승인에 집중합니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-38",
    "number": "38",
    "title": "리뷰 정책을 REVIEW.md로 명시합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 실행",
        "title": "리뷰 정책을 REVIEW.md로 명시합니다",
        "body": "에이전트의 지적이 승인·차단을 대신하지 않으며, 브랜치 보호와 코드 소유자 승인은 유지합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "관리형 리뷰 또는 CI 액션 선택",
          "버그·보안·컴플라이언스 패스 정의",
          "Important와 Nit 기준 명시",
          "생성 파일·CI 중복 검사 제외",
          "@claude로 수정·설명 요청",
          "코드 소유자가 최종 승인"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-39",
    "number": "39",
    "title": "좋은 리뷰 정책은 심각도와 제외 범위를 선명하게 합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 예시",
        "title": "좋은 리뷰 정책은 심각도와 제외 범위를 선명하게 합니다",
        "body": "스타일 지적이 핵심 위험을 가리지 않도록 중요도와 개수 상한을 둡니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "선행: 첫 리뷰까지 시간",
          "후행: 머지 전 결함 대비 운영 유출 결함"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-40",
    "number": "40",
    "title": "사람의 승인이 필요한 지점만 훅으로 멈춥니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 승인 게이트",
        "title": "사람의 승인이 필요한 지점만 훅으로 멈춥니다",
        "body": "빌드 단계의 훅은 자동 허용·차단이고, 배포 단계의 훅은 지정된 승인자를 기다리는 게이트입니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "보존할 승인 목록 작성",
          "프로덕션 배포·마이그레이션·인프라 변경 식별",
          "PreToolUse 훅으로 승인 토큰 확인",
          "에이전트 자체 신원과 로그 유지",
          "게이트 대기 시간 측정"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-41",
    "number": "41",
    "title": "프로덕션 게이트는 코드로 보입니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 설정",
        "title": "프로덕션 게이트는 코드로 보입니다",
        "body": "승인 정보가 없으면 명령을 실행하지 않고, 차단 이유를 에이전트와 로그에 남깁니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "증거: 시간·허용·차단 판정",
          "승인자: 릴리스 매니저"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-42",
    "number": "42",
    "title": "관리형 설정은 로컬 우회를 허용하지 않습니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 규제 환경",
        "title": "관리형 설정은 로컬 우회를 허용하지 않습니다",
        "body": "권한, 샌드박스, 자격 증명, 훅, 플러그인, MCP, 최소 버전을 중앙에서 통제합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "Permissions — 비밀·위험 도구 거부, 안전 명령 허용",
          "Sandbox — OS 수준 파일·네트워크 격리",
          "Credentials — 셸 환경에서도 비밀 읽기 차단",
          "Managed hooks — 승인된 훅만 실행",
          "Plugin marketplace — 승인된 확장만 설치",
          "Managed MCP — 도구 표면 중앙 허용 목록",
          "Minimum version — 검증된 버전 미만 실행 거부"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-43",
    "number": "43",
    "title": "각 설정은 서로 다른 통제 공백을 닫습니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 통제 의미",
        "title": "각 설정은 서로 다른 통제 공백을 닫습니다",
        "body": "도구 권한만으로는 셸 네트워크·자격 증명·확장 공급망까지 통제할 수 없습니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "도구 거부 규칙",
          "OS 샌드박스",
          "자격 증명 격리",
          "관리형 훅",
          "승인된 플러그인",
          "관리형 MCP",
          "버전 하한"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-44",
    "number": "44",
    "title": "판단이 필요한 파이프라인 단계에 에이전트를 넣습니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · CI/CD",
        "title": "판단이 필요한 파이프라인 단계에 에이전트를 넣습니다",
        "body": "읽기 전용 분류부터 시작해, 쓰기 작업은 PR과 기존 게이트 뒤에 두고 배포·롤백은 MCP 도구로 제한합니다."
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-45",
    "number": "45",
    "title": "자율성은 환경별로 단계적으로 높입니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 실행",
        "title": "자율성은 환경별로 단계적으로 높입니다",
        "body": "프로덕션 자격 증명을 상시 보유하지 않고, 롤백을 가장 자주 연습하는 경로로 만듭니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "실패 분류·변경 로그 등 읽기 작업부터",
          "쓰기 결과는 항상 PR로 제출",
          "짧은 수명의 범위 제한 토큰 사용",
          "배포·상태·롤백을 MCP로 노출",
          "개발·스테이징·운영 권한 계층화",
          "스테이징에서 롤백 반복 연습"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-46",
    "number": "46",
    "title": "에이전트는 게이트 앞까지, 게이트 너머는 사람이",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 5 · 측정",
        "title": "에이전트는 게이트 앞까지, 게이트 너머는 사람이",
        "body": "자동화의 속도와 통제의 책임을 동시에 측정합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "선행 지표 — 사람 호출 없이 분류된 파이프라인 실패 비율",
          "후행 지표 — DORA 배포 빈도·리드타임·실패율·복구시간",
          "통제 지표 — 게이트별 승인 대기 시간",
          "감사 증거 — 에이전트 신원·파이프라인 로그·승인 기록"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-47",
    "number": "47",
    "title": "유지보수",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 6 · MAINTAIN",
        "title": "유지보수",
        "body": "트리거가 사람 없이 에이전트를 호출하고, 발견한 문제는 다시 intent.md로 들어가 수명주기 루프를 닫습니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "Detect",
          "Diagnose",
          "Gate",
          "Act",
          "Learn"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-48",
    "number": "48",
    "title": "운영 신호가 다음 의도를 자동으로 만듭니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 6 · 폐루프",
        "title": "운영 신호가 다음 의도를 자동으로 만듭니다",
        "body": "각 단계 사이에는 독립된 신뢰 게이트가 있고, 확신이 부족하면 사람에게 에스컬레이션합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "관측",
          "이탈 탐지",
          "진단",
          "intent.md",
          "수정 PR",
          "배포·학습"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-49",
    "number": "49",
    "title": "탐지는 결정론적으로, 판단은 이탈 뒤에",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 6 · 시작하기",
        "title": "탐지는 결정론적으로, 판단은 이탈 뒤에",
        "body": "안정적인 기준선이 있는 지표 하나를 선택하고, 모델이 아닌 스크립트가 먼저 통제 범위 이탈을 판단합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "30일 등 안정된 롤링 기준선 선택",
          "Western Electric 규칙 등 탐지 로직 코드화",
          "1σ·2σ·3σ 대응 계층 정의",
          "스케줄·웹훅으로 상태 없는 실행",
          "진단을 intent.md 형식으로 기록",
          "사람이 수정·예약·기각으로 분류",
          "해결된 인시던트를 eval로 추가"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-50",
    "number": "50",
    "title": "자율성은 통제 범위 이탈의 크기에 비례합니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 6 · 예시",
        "title": "자율성은 통제 범위 이탈의 크기에 비례합니다",
        "body": "같은 지표라도 로그·진단·행동 권한을 명확히 분리합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "탐지에는 모델을 사용하지 않음",
          "행동은 PR·승인 런북으로만"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-51",
    "number": "51",
    "title": "루프의 품질은 속도와 재발률로 봅니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 6 · 측정",
        "title": "루프의 품질은 속도와 재발률로 봅니다",
        "body": "탐지에서 의도 생성까지 빨라져도, 실제 수정과 재발 감소로 이어지지 않으면 폐루프가 아닙니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "선행 지표 — 범위 이탈 → intent.md 대기열 시간",
          "후행 지표 — 발견 사항 중 머지된 수정 비율",
          "학습 지표 — 동일 유형 인시던트 재발률",
          "예시 — 3σ 테스트 실패 → 격리 또는 revert PR",
          "예시 — 배포 뒤 5xx 3σ → 승인된 롤백"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-52",
    "number": "52",
    "title": "대화 채널도 감사 가능한 운영 루프가 됩니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "STAGE 6 · INCIDENT",
        "title": "대화 채널도 감사 가능한 운영 루프가 됩니다",
        "body": "채널의 요청·진단·사람 승인·조치·복구 확인을 한 흐름으로 남깁니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "22:04 운영자: 5xx가 상승합니다. 원인을 확인해 주세요.",
          "22:07 에이전트: 새 캐시 키에서 tenant id가 빠졌습니다. 롤백할까요?",
          "22:08 운영자: 실행하세요.",
          "22:12 에이전트: 롤백 완료. 지표가 기준선으로 복귀했고 회고를 기록했습니다."
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-53",
    "number": "53",
    "title": "루프는 계속 돌고, 사람의 판단은 그 위에 남습니다",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "정리",
        "title": "루프는 계속 돌고, 사람의 판단은 그 위에 남습니다",
        "body": "AI 네이티브 SDLC의 목표는 사람을 빼는 것이 아니라, 사람의 주의를 의도·위험·승인에 집중시키는 것입니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "산출물을 커밋해 다음 단계를 시작하세요",
          "검증 증거를 사람이 보기 전에 만드세요",
          "정책을 스킬·훅·관리형 설정으로 실행하세요",
          "프로덕션 게이트의 최종 판단은 사람이 맡으세요"
        ]
      }
    ]
  },
  {
    "id": "ai-native-sdlc-slide-54",
    "number": "54",
    "title": "한 번에 전환하지 말고, 안전한 진입점부터 연결하세요",
    "duration": "3분",
    "blocks": [
      {
        "type": "text",
        "eyebrow": "도입 로드맵",
        "title": "한 번에 전환하지 말고, 안전한 진입점부터 연결하세요",
        "body": "조직의 병목 하나를 고르고 90일 동안 산출물·가드레일·측정 지표를 순서대로 구축합니다."
      },
      {
        "type": "list",
        "title": "교안 핵심 내용",
        "items": [
          "0–30일 — intent.md · CLAUDE.md · 단일 검증 명령",
          "31–60일 — plan.md · 조직 스킬 · PR 리뷰 패스",
          "61–90일 — 승인 훅 · 지속 평가 · 환경별 CI/CD 권한",
          "이후 — 안정 지표 하나로 폐루프 운영 시작"
        ]
      }
    ]
  },
]
