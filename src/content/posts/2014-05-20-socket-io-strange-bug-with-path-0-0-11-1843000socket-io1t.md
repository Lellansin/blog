---
title: "Socket.io Strange BUG with path 0.0.11.184:3000/socket.io/1/?t="
description: "Troubleshooting a strange Socket.io ERR_ADDRESS_UNREACHABLE bug caused by passing an invalid port/host argument resulting in path 0.0.11.184:3000."
date: 2014-05-20T10:06:19+08:00
permalink: "/2014/05/20/socket-io-strange-bug-with-path-0-0-11-1843000socket-io1t/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1782
---

Error Message:

```text
Failed to load resource: net::ERR_ADDRESS_UNREACHABLE 
http://0.0.11.184:3000/socket.io/1/?t=1400551251561
```

Error code:

```javascript
socket = io.connect(location.host);
```

Fix:

```javascript
socket = io.connect(location.origin);
```
