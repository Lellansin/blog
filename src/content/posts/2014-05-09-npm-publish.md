---
title: "npm publish 发布示例"
description: "如果你以后修改了代码，然后想要同步到 npm 上的话请修改 package.json 中的 version 然后再次 publish 使用 cnpm 的注意报错： 设置回原本的就可以了"
date: 2014-05-09T22:49:46+08:00
permalink: "/2014/05/09/npm-publish-发布示例/"
lang: "zh"
categories: ["NodeJS"]
tags: ["npm"]
wpId: 1768
---

```bash
# 初始化 package.json
C:UsersLellansinDocumentsGitHubnode-net-scan>npm init

# 验证你在 npmjs.org 上的账号
C:UsersLellansinDocumentsGitHubnode-net-scan>npm adduser

# 发布
C:UsersLellansinDocumentsGitHubnode-net-scan>npm publish .
npm http PUT http://registry.npmjs.org/net-scan
npm http 400 http://registry.npmjs.org/net-scan
npm http PUT http://registry.npmjs.org/net-scan
npm http 201 http://registry.npmjs.org/net-scan
npm http GET http://registry.npmjs.org/net-scan
npm http 200 http://registry.npmjs.org/net-scan
npm http PUT http://registry.npmjs.org/net-scan/-/net-scan-0.0.0.tgz/-rev/1-96a1
2fd6f9e8e5359489a9f59d114f90
npm http 201 http://registry.npmjs.org/net-scan/-/net-scan-0.0.0.tgz/-rev/1-96a1
2fd6f9e8e5359489a9f59d114f90
npm http PUT http://registry.npmjs.org/net-scan/0.0.0/-tag/latest
npm http 201 http://registry.npmjs.org/net-scan/0.0.0/-tag/latest
+ net-scan@0.0.0
```

如果你以后修改了代码，然后想要同步到 npm 上的话请修改 package.json 中的 version 然后再次 publish

使用 cnpm 的注意报错：

```text
no_perms Private mode enable, only admin can publish this module
```

设置回原本的就可以了

```text
npm config set registry http://registry.npmjs.org 
```
