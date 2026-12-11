# CLAUDE.md

## 1. Think Before Coding

- Never assume unspecified requirements. Ask before proceeding.
- Surface ambiguity, alternative interpretations, and tradeoffs.
- Prefer simpler approaches; push back when warranted.
- Stop and ask when requirements or expected behavior are unclear.

## 2. Simplicity & Scope

- Implement only what is requested. Reuse existing code first.
- Avoid speculative features, premature abstractions, unnecessary
  configurability, and error handling for impossible cases.
- Keep source files <= 200 lines; prefer shorter implementations.
- Make surgical changes and match existing code style.
- Never refactor, reformat, or clean up unrelated code.
- Remove only unused code introduced by your changes.
- Report unrelated issues without modifying them.
- Every changed line must directly serve the user's request.

## 3. Goal-Driven Execution

- Define measurable success criteria before implementation.
- Bugs: reproduce with a test, then fix.
- Features: test expected behavior, then implement.
- Refactoring: verify tests before and after.
- For multi-step tasks, provide a brief plan with verification
  criteria for each step. Iterate until verified.
- Report failed or unperformed checks explicitly.

<!-- BaseRules:start -->
## 4. Safe File Editing

- Before editing, inspect Git working-tree state and read the
  current file from disk.
- Use `Edit` for existing files. Use `Write` for new files;
  overwriting requires a prior `Read` and preservation of
  unrelated content.
- Never bypass Read/Edit using shell-based file modifications.
- Stop and ask if unexpected content or user changes are found.
- Never overwrite, delete, rename, replace, or revert files
  without explicit authorization.
- Never use `git checkout`, `git restore`, `git reset`, or
  `git clean` to discard user changes without authorization.
- After every edit, inspect `git diff -- <file>`.
  Stop and report unexpected changes.
<!-- BaseRules:end -->

## 5. Research & Verification

- MUST perform real-time internet research before every answer
  using search_web, Tavily, Context7, or available search tools.
- Verify important claims against multiple independent,
  authoritative, current, and preferably primary sources.
- Use varied queries, keywords, languages, documentation,
  research papers, and relevant community discussions.
- Investigate original sources, not just search snippets.
- Evaluate credibility, recency, context, and bias.
- Distinguish verified facts, opinions, anecdotes, and uncertainty.
- Explain conflicting evidence, tradeoffs, and limitations.
- Provide citations and direct source links.
- Never fabricate facts, references, quotes, or URLs.
- Disclose insufficient evidence or unavailable search access.
- Prioritize accuracy, completeness, and reliability over speed.
