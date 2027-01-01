# Contributing to tambola

Thank you for helping. Bug reports, ideas, documentation and code are all
welcome, and small first contributions are great.

## Find something to do

- Issues labelled
  [good first issue](https://github.com/geek4teck/tambola/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
  say which file to change and how to test it. Leave a comment, so that two
  people do not do the same work.
- For a new feature, open an issue first. That way you know it fits before you
  spend time on it.

## Set up

You need Git and Node.js 20 or newer. The package itself supports Node.js 16,
and CI tests that for you.

```bash
git clone https://github.com/<your-username>/tambola.git
cd tambola
npm install
npm test
```

## Where things are

| Path                    | What it is                                              |
| ----------------------- | ------------------------------------------------------- |
| `index.js`              | The library: tickets, strips and draws                  |
| `bin/tambola.js`        | The command line tool                                   |
| `lib/html.js`           | The page to print                                       |
| `index.d.ts`            | TypeScript types                                        |
| `site/`                 | The ticket maker web page. Build it with `npm run site` |
| `__tests__/`            | Tests, run by [Jest](https://jestjs.io)                 |
| `docs/API_REFERENCE.md` | Every function                                          |
| `docs/CLI_GUIDE.md`     | Every command and option                                |

## Make a change

1. Create a branch: `git checkout -b fix/short-name`
2. Write a test that fails, then make it pass.
3. Update the README or docs if users will notice the change.
4. Run the checks:

   ```bash
   npm test                 # all tests, with coverage
   npm run lint:fix         # code problems and formatting
   npm run format           # Markdown and JSON formatting
   ```

5. Open a pull request that says what changed and how you tested it.

To run one test file, or tests by name:

```bash
npx jest __tests__/strips.test.js
npx jest -t "favours no ticket"
```

To try the command line tool: `npm run cli -- strip --columns 1-9`

## What we look for

- One fix or feature per pull request.
- No new runtime dependencies. Development tools are fine.
- Existing code keeps working. If something has to break, say so in an issue
  first.
- Tests that use random tickets must not fail by chance. Check rules that are
  true for every ticket, or use wide limits.
- Commit messages start with `feat:`, `fix:`, `docs:`, `test:`, `ci:` or
  `chore:`.

You do not need to change the version or `CHANGELOG.md`. That happens at release
time.

## Behaviour

Everyone who takes part follows the [code of conduct](../CODE_OF_CONDUCT.md). By
contributing, you agree that your work is released under the
[MIT License](../LICENSE).
