# ProjectB 提交与发布约定

用户已授权在完成本仓库的每次修改后提交、推送并发布，后续以用户当次要求为准。

1. 修改前检查工作区和远端状态。仅提交本次任务涉及的改动，保留用户的其他修改及暂存内容。
2. 完成后运行 `git diff --check`，对改动的脚本运行 `node --check`，并验证受影响的页面或交互。每次发布前必须运行 `npm test` 全站自检（缺少测试依赖时先执行 `npm ci`），修复失败项并复测通过后才能发布。确认本仓库已启用 `.githooks/pre-push`。
3. 用简明中文提交说明记录变更。正常从 `main` 发布时，运行 `git push --atomic origin main:main main:gh-pages`。网站由 `gh-pages` 根目录发布。
4. 保留远端已有提交。若远端出现新提交，先获取并核对差异，避免强制推送。若认证失败，通过本机已有的 Git 凭据助手重试，凭据仅保存在本机。
5. 用 `git ls-remote origin refs/heads/main refs/heads/gh-pages` 核对提交号，检查 GitHub Pages 部署及相关页面。回复中说明提交号、线上地址和任何未完成的步骤。
