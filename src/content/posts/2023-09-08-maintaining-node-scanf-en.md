---
title: "Maintaining node-scanf Over the Years: Buffer.alloc, Hex Floats, and Backward-Compatibility Trade-Offs"
description: "Engineering notes from years of maintaining Lellansin/node-scanf: implementing C99 %a hex floats cleanly, supporting %05d without breaking legacy callers, guarding null/undefined inputs, and migrating off new Buffer() while keeping Node v4 support."
date: 2023-09-08T10:00:00+08:00
permalink: "/en/2023/09/08/maintaining-node-scanf/"
lang: "en"
translationKey: "maintaining-node-scanf"
categories: ["NodeJS", "Open Source"]
tags: ["Node.js", "npm", "scanf", "Open Source Maintenance"]
---

[`Lellansin/node-scanf`](https://github.com/Lellansin/node-scanf) is a small C-style `scanf` / `sscanf` package for Node.js that I wrote years ago. Its scope is intentionally minimal, yet community issues and PRs keep rolling in—ranging from Node.js deprecation warnings and C99 format specifiers to crashes on invalid inputs.

Around the `v1.2.0` release ([`#45`](https://github.com/Lellansin/node-scanf/pull/45)) in September 2023, I reviewed the most instructive diffs from 2019–2023. **Maintaining a small foundational npm library long-term is rarely about flashy features—it is about fixing historical bugs without silently breaking legacy callers.**

---

## 1. Implementing C99 Hexadecimal Floats `%a` (`#25`)

C99 `scanf` supports `%a` hexadecimal floating-point literals such as `0x1.fp3`, whereas JavaScript's `parseFloat("0x1.fp3")` simply returns `0`.

In [`PR #25`](https://github.com/Lellansin/node-scanf/pull/25) (`+68/-0`), we implemented a compact `getHexFloat` parser that avoids fractional accumulation rounding errors by stripping the hex radix point, parsing the full significand as an integer in base 16, and adjusting the binary exponent by `4 * fractional_digits` (since `16^(-k) = 2^(-4k)`):

```js
var getHexFloat = function(pre, next) {
  var hfParams = getInput(
    pre,
    next,
    '^([+-]?)0x([0-9a-f]*)(.[0-9a-f]*)?(p[+-]?[0-9a-f]+)?',
    'HEXFLOAT'
  );
  var sign = hfParams[2];
  var sint = hfParams[3];
  var spoint = hfParams[4];
  var sexp = hfParams[5] || 'p0';

  var integer = parseInt(
    sign + sint + (spoint !== undefined ? spoint.slice(1) : ''),
    16
  );

  var exponent =
    parseInt(sexp.slice(1), 16) -
    4 * (spoint !== undefined ? spoint.length - 1 : 0);

  return integer * Math.pow(2, exponent);
};
```

---

## 2. Supporting Zero-Padded Integers `%05d` Without Breaking Callers (`#21`)

Early regex splitting (`[^%]*%[A-Za-z][^%]*`) missed width/padding modifiers like `%05d`. [`PR #21`](https://github.com/Lellansin/node-scanf/pull/21) broadened the matcher and stripped the width prefix cleanly:

```diff
-  var res = format.match(/%[A-Za-z]+/);
+  var res = format.match(/%(0[1-9]+)?[A-Za-z]+/);
   var res2 = format.match(/[^%]*/);
   if (!res) {
+    // DID NOT throw error here to stay compatible with old version
+    console.warn('Invalid scanf selector: [%s]', format);
     return null;
   }
-  var type = res[0];
+  var type = res[0].replace(res[1], '');
```

Textbook design says invalid specifiers should throw. In a mature library, however, turning a path that previously returned `null` into an uncaught exception is a **breaking change**. Emitting `console.warn` and preserving `null` kept minor upgrades safe.

---

## 3. Guarding Against `str.constructor != String` Crashes (`#23`, `#26`)

Early code validated input with `if (str.constructor != String || !str.length)`, which threw `TypeError: Cannot read property 'constructor' of undefined` whenever `null` or `undefined` slipped in. [`PR #23`](https://github.com/Lellansin/node-scanf/pull/23) and [`#26`](https://github.com/Lellansin/node-scanf/pull/26) switched to `typeof str !== 'string' || !str.length` and added a dedicated `test/abnormal.js` edge-case suite.

---

## 4. Migrating Off `new Buffer()` Without Dropping Node v4 (`#28`)

Modern Node.js deprecates `new Buffer(size)` because uninitialized memory risks leaking sensitive bytes. Because `package.json` still supported `"node": ">= 4"` while `Buffer.alloc` arrived in Node `v5.10`, [`PR #28`](https://github.com/Lellansin/node-scanf/pull/28) used feature detection:

```diff
-var buf = new Buffer(BUFSIZE);
+var buf = Buffer.alloc ? Buffer.alloc(BUFSIZE) : new Buffer(BUFSIZE);
```

Similarly, after formatting the repo with Prettier ([`#20`](https://github.com/Lellansin/node-scanf/pull/20)), we immediately followed up with [`#22`](https://github.com/Lellansin/node-scanf/pull/22) to keep CI green on Node v4.x.

---

## 5. Release History Highlights

| Release / PR | Date | Key Changes |
| --- | --- | --- |
| [`#20`](https://github.com/Lellansin/node-scanf/pull/20) / [`#22`](https://github.com/Lellansin/node-scanf/pull/22) | `2019-08-16` | Add Prettier formatting while preserving Node v4.x compatibility |
| [`#23`](https://github.com/Lellansin/node-scanf/pull/23) | `2019-08-20` | `typeof str !== 'string'` input guards + abnormal input test suite |
| `v1.1.0` (`#21`, `#25`, `#26`, `#27`) | `2019-12-20` | Add `%05d` zero-padded integers, `%a` hex floats, and input validators |
| `v1.1.1` (`#28`, `#29`) | `2019-12-20` | Migrate `new Buffer` → `Buffer.alloc` feature detection |
| `v1.2.0` (`#45`) | `2023-09-08` | Upgrade Mocha 10 & toolchain dependencies |

Repository: https://github.com/Lellansin/node-scanf
