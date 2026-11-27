# req-clarify

需求澄清前置层：在 AI 动手之前，用最多 3 个带选项的问题把需求对齐，产出一张可编辑的需求卡，再进入生成。

适用于写作 / 方案类任务（报告、方案、邮件、文档、文案、计划）和编程类任务（改代码、加功能、重构、修 bug、写脚本）。核心不是角色扮演，而是：**先确认理解、用选项降低表达成本、生成前给纠正机会**。

> 本项目是 2026 Qoder 高校创造力大赛 StudyHack 赛道作品「先说清楚」的底层 Skill。  
> 网页版（无需安装，非 Qoder 用户可用）：https://clarify-first-biqhw0cq7hh.qoder.zone

## 它做什么

1. **四项检查**：写作看目标 / 受众 / 验收 / 约束；编程看完成定义 / 改动边界 / 契约 / 现状与环境。能从输入直接填出的项不提问。
2. **最多 3 问**：缺项 ≤ 1 时不提问，直接把缺口写成「当前假设」；用户说「别问了 / 直接写」时走快速通道。
3. **选项优先**：每个问题都带默认假设和取舍说明，用户点一下就能答，不必临场组织语言。
4. **需求卡回读**：生成前重新读一遍 YAML 需求卡，不靠对话记忆；用户有纠正机会。
5. **验收闭环**：交付后按需求卡逐项确认，未达标的项变成具体返工指令。

## 安装

要求：Qoder CN；统计脚本需要 Node.js 18+（缺失时统计静默跳过，不影响主流程）。

在 GitHub 页面点击 **Code → Download ZIP**，解压后进入目录执行：

```bash
bash install.sh
```

如果你习惯用 Git，也可以先克隆本仓库，再进入仓库目录执行同样的命令。

Windows 请在 Git Bash 中执行。安装脚本会把 skill 拷到 `~/.qoder-cn/skills/req-clarify/`，统计目录独立放在 `~/.qoder-cn/skills/data/`，重装不会清空数据。

检查是否同步：

```bash
bash install.sh --check
```

安装后重启会话或执行 `/skills reload`，然后用 `/req-clarify` 调用，或在任务开始时让它自动触发。

## 目录结构

```
req-clarify/
├── SKILL.md                          主流程与 8 条硬规则
├── references/question-bank.md       18 条问题模板（写作 A~D、编程 E~H）
├── assets/
│   ├── requirement-card-writing.yaml 写作需求卡模板
│   └── requirement-card-code.yaml    编程需求卡模板
└── scripts/
    ├── log_stats.mjs                 追加本地统计记录
    └── report.mjs                    聚合采纳率与 edit_ratio
install.sh                            安装 / 一致性检查
```

## 数据与隐私

- 统计只写入本机 `~/.qoder-cn/skills/data/stats.jsonl`，不联网、不上传。
- 记录字段：时间、场景、轮次、工作区目录名、问题模板 id、选项、是否改变需求卡、`edit_ratio`。不记录对话原文、需求卡正文或文件内容。
- 工作区目录名可能包含项目名称；如不希望记录，可用 `REQ_CLARIFY_STATS` 指定其他路径，或直接删除统计文件。
- 删除 `~/.qoder-cn/skills/data/stats.jsonl` 即可清空全部统计。

## 已知边界

- 编程分支的 8 条模板尚未经过大规模真实任务验证，属于实验性支持。
- Qoder 处理编程任务时自带 plan mode 与内置澄清；已进入 plan mode 时本 skill 会避让。
- 自动触发依赖 skill 的 description 匹配；未触发时可手动 `/req-clarify`。
- 「回答是否改变需求卡」由 agent 判断，不是用户显式反馈，指标偏乐观，只用于观察趋势。

## 许可

MIT，见 [LICENSE](LICENSE)。