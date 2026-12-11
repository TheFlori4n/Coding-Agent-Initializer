import type { SkillDefinition } from './types';

export const SKILLS: SkillDefinition[] = [
  {
    id: 'code-review',
    name: 'Code Review',
    category: 'quality',
    description:
      'Review diffs for correctness, security vulnerabilities, edge cases, and maintainability before merging.',
    body: `# Code Review Checklist

When reviewing code or a pull request:

1. **Correctness & Edge Cases**: Check null/empty inputs, boundary conditions, async error paths, and state mutations.
2. **Security**: Look for hardcoded secrets, unsanitized input, injection risks, and overly broad permissions.
3. **Simplicity**: Flag dead code, speculative abstractions, and changes outside the requested scope.
4. **Tests**: Verify new behavior and bug fixes have targeted regression tests.

Report findings grouped by severity (**Blocker**, **Major**, **Nit**) with exact file and line references.`,
  },
  {
    id: 'tdd-workflow',
    name: 'TDD Workflow',
    category: 'testing',
    description:
      'Enforce Red-Green-Refactor test-first development for new features and bug fixes.',
    body: `# Test-Driven Development Workflow

Follow strict Red-Green-Refactor for every non-trivial change:

1. **Red**: Write the smallest failing test that specifies the expected behavior or reproduces the bug. Run the test suite to confirm it fails for the expected reason.
2. **Green**: Implement the minimal code required to make the test pass.
3. **Refactor**: Clean up duplication or naming while keeping all tests green.
4. **Verify**: Run the full verification command before finishing.`,
  },
  {
    id: 'git-pr',
    name: 'Git & PR Convention',
    category: 'workflow',
    description:
      'Write clean conventional commits and concise, reviewer-friendly pull request descriptions.',
    body: `# Git & Pull Request Guidelines

- Use Conventional Commits: \`feat:\`, \`fix:\`, \`refactor:\`, \`docs:\`, \`test:\`, \`chore:\`.
- Inspect \`git diff --stat\` before committing to ensure no unrelated or secret files are staged.
- Never force-push shared branches or discard uncommitted user changes without explicit confirmation.
- PR description format:
  - **What**: 1-3 bullet summary of the change.
  - **Why**: Problem solved or context.
  - **Verification**: Exact commands run and their results.`,
  },
  {
    id: 'systematic-debugging',
    name: 'Systematic Debugging',
    category: 'debugging',
    description:
      'Diagnose bugs methodically by reproducing first, isolating root cause, and verifying with a regression test.',
    body: `# Systematic Debugging Protocol

1. **Reproduce**: Capture the exact command, inputs, and error output.
2. **Hypothesize**: Form 1-2 testable hypotheses about the root cause; inspect logs or state rather than guessing.
3. **Isolate**: Narrow down to the smallest failing module or test case.
4. **Fix & Guard**: Apply the minimal root-cause fix and add a regression test so the bug cannot recur.`,
  },
];

export const SKILL_MAP: Record<string, SkillDefinition> = Object.fromEntries(
  SKILLS.map((skill) => [skill.id, skill]),
);
