# saeyan-web

React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + shadcn/ui, Feature-Sliced Design(FSD) 구조.

```bash
npm install
npm run dev      # 개발 서버
npm run build    # 타입체크 + 프로덕션 빌드
npm run lint
```

## 폴더 구조 (FSD)

```
src/
├── app/        # 앱 초기화: 엔트리(main.tsx), 전역 Provider, 라우터, 전역 스타일
├── pages/      # 라우트 단위 화면 (widgets/features/entities 조합)
├── widgets/    # 독립적인 큰 UI 블록 (Header, Sidebar 등)
├── features/   # 사용자 행동 단위 기능 (로그인, 좋아요, 검색 등)
├── entities/   # 비즈니스 엔티티 (user, product 등의 타입/API/UI)
└── shared/     # 비즈니스와 무관한 공용 코드
    ├── ui/     # shadcn/ui 컴포넌트 (npx shadcn@latest add <name>)
    ├── lib/    # cn 등 유틸, hooks/
    ├── api/    # API 클라이언트
    └── config/ # 환경변수, 라우트 경로
```

각 슬라이스는 `ui/`, `model/`, `api/`, `lib/` 세그먼트로 나누고 `index.ts`(public API)로만 외부에 노출합니다.

### 규칙

- **import 방향**: `app → pages → widgets → features → entities → shared` (위 레이어는 아래 레이어만 import)
- 같은 레이어의 다른 슬라이스끼리는 import 금지
- 슬라이스 내부 파일을 직접 import하지 말고 `@/features/counter`처럼 public API를 사용
- 경로 alias: `@/` → `src/`

### shadcn 컴포넌트 추가

```bash
npx shadcn@latest add dialog
```

`components.json`의 alias가 `@/shared/ui`로 설정되어 있어 `src/shared/ui/`에 생성됩니다. 추가 후 `src/shared/ui/index.ts`에 export를 추가하세요.
