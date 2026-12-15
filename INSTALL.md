# 安装与撤销

先看 [README](README.md) 选择版本。下载源码后也可以直接运行 `node bin/speak.cjs install`，或用 `powershell -File scripts/install.ps1`、`sh scripts/install.sh`。两个脚本都调用同一个 Node.js 程序。

## 让 Codex 帮忙

> 请查看 https://github.com/sunnyboyChou/codex-speak 首页的 V1.2 安装说明和安装器，预览后安装通用版。保留我的已有指令，遇到冲突先停下，告诉我备份位置。

## 手动安装

无需 Node.js。备份全局 `~/.codex/AGENTS.md`，设置了 `CODEX_HOME` 时用该目录。把 [通用版](profiles/standard.md) 或 [后端版](profiles/backend.md) 的 Markdown 原文另起一段贴到末尾。手动安装也请手动更新、删除。不要覆盖原文件。只想在一个项目试用时，可以先在该项目的 AGENTS.md 里试。

## 命令行管理

查看状态

```sh
npx --yes --package=https://codeload.github.com/sunnyboyChou/codex-speak/tar.gz/b993878174b733fc0e3e6b22f76f951628530953 codex-speak status
```

从 v1.1.0 升级到 v1.2.0 时，安装器保留通用版或后端版的选择。后端版已包含工程解释偏好，若之前在标记区块外手动补充过，升级后请自行核对并合并重复内容。命令固定到 V1.2 的源码提交，后续升级请使用新版首页的安装地址。要切换版本类型，重新运行 install 并指定 `--profile backend` 或 `--profile standard`。

```sh
npx --yes --package=https://codeload.github.com/sunnyboyChou/codex-speak/tar.gz/b993878174b733fc0e3e6b22f76f951628530953 codex-speak update
```

卸载规则，保留其他内容。如果原先没有文件，会留下空文件。

```sh
npx --yes --package=https://codeload.github.com/sunnyboyChou/codex-speak/tar.gz/b993878174b733fc0e3e6b22f76f951628530953 codex-speak uninstall
```

每次改写已有文件前，脚本会保存同目录的 `AGENTS.md.<随机编号>.bak`。备份可能包含私人指令，请勿提交。若手动修改过区块，先备份，再手动合并或删除从 codex-speak:start 到 codex-speak:end 的完整区块。不要同时运行多个安装器。

## 没看到效果？

新开对话。检查 CODEX_HOME 是否指向预期目录、是否存在非空的全局 AGENTS.override.md，以及当前项目是否有不同的表达要求。指令文件过长也可能被截断。详见 [Codex 指令加载说明](https://developers.openai.com/codex/guides/agents-md/)。
