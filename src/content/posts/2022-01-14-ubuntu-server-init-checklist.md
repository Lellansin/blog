---
title: "Ubuntu 服务器初始化与常用命令行工具清单"
description: "记录 Ubuntu 服务器初始化常用步骤：用户与 SSH 免密配置、Oh My Zsh 与插件、效率工具以及 nvm/Node.js 环境安装。"
date: 2022-01-14T10:00:00+08:00
permalink: "/2022/01/14/ubuntu-server-init-checklist/"
lang: "zh"
categories: ["运维与工具"]
tags: ["Ubuntu", "Linux", "SSH", "Zsh"]
---

新购或重装 Ubuntu 服务器后的基础环境初始化与常用命令行工具清单。

## 1. 创建用户与配置 sudo

```bash
useradd -m <username>
passwd <username>
sudo visudo
```

如需手动创建并修正家目录权限：

```bash
sudo mkdir -p /home/<username>
sudo chown <username>:<username> /home/<username>
```

## 2. 配置 SSH 免密登录

将本机（client）的 `~/.ssh/id_rsa.pub` 公钥内容追加到服务器（server）的 `~/.ssh/authorized_keys` 中。

## 3. 安装 Zsh 与 Oh My Zsh

```bash
sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
```

安装常用补全插件 `zsh-autosuggestions`：

```bash
git clone https://github.com/zsh-users/zsh-autosuggestions ~/.oh-my-zsh/plugins/zsh-autosuggestions
```

编辑 `~/.zshrc`，在 `plugins` 中启用插件后重新加载：

```bash
# plugins=(git zsh-autosuggestions)
source ~/.zshrc
```

## 4. 常用效率工具

- [autojump](https://github.com/wting/autojump)：快速目录跳转
- [the_silver_searcher (`ag`)](https://github.com/ggreer/the_silver_searcher)：高速代码搜索
- [fzf](https://github.com/junegunn/fzf)：命令行模糊查找
- [PathPicker (`fpp`)](https://github.com/facebook/PathPicker)：终端路径快速选择
- [Neovim](https://neovim.io/)：现代 Vim 编辑器

## 5. 安装 nvm 与 Node.js

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.1/install.sh | bash
source ~/.zshrc
nvm install 16
```
