import type { StackDefinition, StackId } from './types';

export const STACKS: StackDefinition[] = [
  {
    id: 'typescript-node',
    name: 'TypeScript / Node.js',
    language: 'TypeScript',
    packageManager: 'pnpm',
    commands: {
      install: 'pnpm install',
      dev: 'pnpm dev',
      test: 'pnpm test',
      lint: 'pnpm lint',
      typecheck: 'pnpm typecheck',
      build: 'pnpm build',
    },
    conventions: [
      'Use strict TypeScript; avoid `any` and unsafe type assertions.',
      'Prefer small, pure modules with explicit return types on public exports.',
      'Use `pnpm` consistently; never mix lockfiles.',
    ],
  },
  {
    id: 'python-fastapi',
    name: 'Python / FastAPI',
    language: 'Python 3.12+',
    packageManager: 'uv',
    commands: {
      install: 'uv sync',
      dev: 'uv run uvicorn app.main:app --reload',
      test: 'uv run pytest',
      lint: 'uv run ruff check .',
      typecheck: 'uv run mypy .',
      build: 'uv build',
    },
    conventions: [
      'Use type annotations on all functions and Pydantic v2 models at API boundaries.',
      'Keep routers thin; place business logic in service modules.',
      'Run `ruff` and `pytest` before marking work complete.',
    ],
  },
  {
    id: 'java-spring',
    name: 'Java / Spring Boot',
    language: 'Java 21',
    packageManager: 'Maven Wrapper',
    commands: {
      install: './mvnw dependency:resolve',
      dev: './mvnw spring-boot:run',
      test: './mvnw test',
      lint: './mvnw checkstyle:check',
      typecheck: './mvnw test-compile',
      build: './mvnw package -DskipTests',
    },
    conventions: [
      'Use constructor injection over field injection.',
      'Keep controllers focused on HTTP mapping and validation; delegate logic to services.',
      'Write focused JUnit 5 tests for service and repository boundaries.',
    ],
  },
  {
    id: 'generic',
    name: 'Generic / Polyglot',
    language: 'Any',
    packageManager: 'Project default',
    commands: {
      install: '# add install command',
      dev: '# add dev command',
      test: '# add test command',
      lint: '# add lint command',
      typecheck: '# add typecheck command',
      build: '# add build command',
    },
    conventions: [
      'Keep changes minimal, readable, and consistent with surrounding code.',
      'Never modify unrelated files or introduce unrequested dependencies.',
    ],
  },
];

export const STACK_MAP: Record<StackId, StackDefinition> = Object.fromEntries(
  STACKS.map((stack) => [stack.id, stack]),
) as Record<StackId, StackDefinition>;
