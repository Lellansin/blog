---
title: "intelliJ IDEA jar 中没有主清单属性"
description: "用 intelliJ IDEA 打 jar 包的时候碰到了这个问题，在 stack overflow 上碰到了。把路径从 src/main/java/META INF/ 改成 src/main/resources/META INF/ 即可。"
date: 2017-08-02T17:24:48+08:00
permalink: "/2017/08/02/intellij-idea-jar-中没有主清单属性/"
lang: "zh"
categories: ["Java"]
tags: []
wpId: 2478
---

用 intelliJ IDEA 打 jar 包的时候碰到了这个问题，在 <a href="https://stackoverflow.com/questions/20952713/wrong-manifest-mf-in-intellij-idea-created-jar">stack overflow</a> 上碰到了。把路径从

<code>src/main/java/META_INF/</code>

改成

<code>src/main/resources/META_INF/</code>

即可。
