# Stabilization release checks

Main reports protected=false on the baseline. Review existing rulesets first. For a public repository on GitHub Free, an administrator can use Settings → Rules → Rulesets to target main. Require a PR, resolved conversations, blocked force pushes and blocked deletion. Require one independent approval only if an eligible second reviewer is available. Require the build and browser checks after those named jobs have actually run on a PR. Use Node 24, npm ci, npm run build, git diff --exit-code, npm test, an isolated server on port 4173 and the regression scripts. Never expose deployment secrets to pull requests.

The scheduled YouTube workflow currently pushes the snapshot directly to main. Before enforcing PR rules, move it to a dedicated branch and reviewed PR with checks. Verify permissions for bot-created PRs and check triggers. Avoid a blanket bypass. Verify Pages publishing source remains main. These are admin recommendations only.
