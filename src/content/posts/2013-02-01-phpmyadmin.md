---
title: "phpMyAdmin 安装"
description: "1.可以先下载至本地然后ftp上传至服务器,或者直接在服务器上下载(使用wget命令),然后解压到服务器上(博主直接解压在网站根目录),随后修改一下文件夹的名称直接改成phpmyadmin 2.切换到改目录下,找到libraries下的config.default.php文件(旧版本是根目录下..."
date: 2013-02-01T15:13:12+08:00
permalink: "/2013/02/01/phpmyadmin-安装/"
lang: "zh"
categories: ["php"]
tags: ["mysql", "phpmyadmin"]
wpId: 277
---

1.可以先下载至本地然后ftp上传至服务器,或者直接在服务器上下载(使用wget命令),然后解压到服务器上(博主直接解压在网站根目录),随后修改一下文件夹的名称直接改成phpmyadmin

2.切换到改目录下,找到libraries下的config.default.php文件(旧版本是根目录下的config.inc.php文件)进行配置.

```php
// phpMyAdmin的访问网址 如'http://www.lellansin.com/phpmyadmin/'
$cfg['PmaAbsoluteUri']=''; 

// 默认localhost不用修改
$cfg['Servers'][$i]['host'] ='localhost'; 

// 本地调试建议config；如果挂在网上建议用cookie.
$cfg['Servers'][$i]['auth_type'] ='config'; 

// MySQL 用户名 
$cfg['Servers'][$i]['user'] = 'root'; 

// MySQL 密码
$cfg['Servers'][$i]['password'] =''; 

// 你只有一个数据就设置一下,设置为你的数据库名；如果你想架设服务器，那么建议留空 
$cfg['Servers'][$i]['only_db'] = ''; 

// 语言，zh代表简体中文 
$cfg['DefaultLang'] = 'zh'; 

// 若认证方法为cookie，需要设置短语密码，否则会在登录 phpMyAdmin 时提示如下图所示的错误。
$cfg['blowfish_secret'] =''; 
```

配置好之后即可通过开始设置的网址访问.

phpMyAdmin官方下载地址:

<h2>phpMyAdmin 3.5.6</h2>
Released Mon, 28 Jan 2013 12:43:11 GMT, see <a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-notes.html/view">release notes</a> for details.

Version compatible with PHP 5.2 and MySQL 5. Currently recommended version.
<table>
<thead>
<tr>
<th>File</th>
<th>Size</th>
<th>MD5 checksum</th>
</tr>
</thead>
<tbody>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-all-languages.7z/download#!md5!3948bde7af87969608216204886ee3b1">phpMyAdmin-3.5.6-all-languages.7z</a></td>
<td>3.6 MiB</td>
<td>3948bde7af87969608216204886ee3b1</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-all-languages.tar.bz2/download#!md5!0aa0125c5b31364aea29dff99a1df684">phpMyAdmin-3.5.6-all-languages.tar.bz2</a></td>
<td>4.7 MiB</td>
<td>0aa0125c5b31364aea29dff99a1df684</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-all-languages.tar.gz/download#!md5!aa6c996d264f4c04c00cbb2e97f3972a">phpMyAdmin-3.5.6-all-languages.tar.gz</a></td>
<td>6.0 MiB</td>
<td>aa6c996d264f4c04c00cbb2e97f3972a</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-all-languages.tar.xz/download#!md5!8191e7c20110ae5ab98b66e22da5b2a7">phpMyAdmin-3.5.6-all-languages.tar.xz</a></td>
<td>3.6 MiB</td>
<td>8191e7c20110ae5ab98b66e22da5b2a7</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-all-languages.zip/download#!md5!e20db36cc950a722ca9129da835b6f3f">phpMyAdmin-3.5.6-all-languages.zip</a></td>
<td>6.2 MiB</td>
<td>e20db36cc950a722ca9129da835b6f3f</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-english.7z/download#!md5!0f2d7272ad8a457bca76ae61578c3a39">phpMyAdmin-3.5.6-english.7z</a></td>
<td>2.3 MiB</td>
<td>0f2d7272ad8a457bca76ae61578c3a39</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-english.tar.bz2/download#!md5!20038f16aa17a4cdbeee67eed5c24bda">phpMyAdmin-3.5.6-english.tar.bz2</a></td>
<td>2.5 MiB</td>
<td>20038f16aa17a4cdbeee67eed5c24bda</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-english.tar.gz/download#!md5!16666b52fe46e855b66620dffb0fdbc5">phpMyAdmin-3.5.6-english.tar.gz</a></td>
<td>2.8 MiB</td>
<td>16666b52fe46e855b66620dffb0fdbc5</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-english.tar.xz/download#!md5!2f46747c100a33d21e37f652d75c75d1">phpMyAdmin-3.5.6-english.tar.xz</a></td>
<td>2.2 MiB</td>
<td>2f46747c100a33d21e37f652d75c75d1</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/3.5.6/phpMyAdmin-3.5.6-english.zip/download#!md5!e8e38b5baaa704a36c28ab8adfb28fdf">phpMyAdmin-3.5.6-english.zip</a></td>
<td>3.1 MiB</td>
<td>e8e38b5baaa704a36c28ab8adfb28fdf</td>
</tr>
</tbody>
</table>
<h2>Testing: phpMyAdmin 4.0.0-alpha2</h2>
Released Mon, 28 Jan 2013 13:07:06 GMT, see <a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-notes.html/view">release notes</a> for details.

Version compatible with PHP 5.2 and MySQL 5. Requires a Javascript-enabled browser.
<table>
<thead>
<tr>
<th>File</th>
<th>Size</th>
<th>MD5 checksum</th>
</tr>
</thead>
<tbody>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-all-languages.7z/download#!md5!93a39b636143b32825c5cf5b99718154">phpMyAdmin-4.0.0-alpha2-all-languages.7z</a></td>
<td>4.2 MiB</td>
<td>93a39b636143b32825c5cf5b99718154</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-all-languages.tar.bz2/download#!md5!6bee1ea9f370e49f2b77fad04182a7cd">phpMyAdmin-4.0.0-alpha2-all-languages.tar.bz2</a></td>
<td>5.5 MiB</td>
<td>6bee1ea9f370e49f2b77fad04182a7cd</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-all-languages.tar.gz/download#!md5!edf32384644cadb03214acbde0479418">phpMyAdmin-4.0.0-alpha2-all-languages.tar.gz</a></td>
<td>6.9 MiB</td>
<td>edf32384644cadb03214acbde0479418</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-all-languages.tar.xz/download#!md5!78e31f6fbfd3b83a7af4bcfb9db10e57">phpMyAdmin-4.0.0-alpha2-all-languages.tar.xz</a></td>
<td>4.1 MiB</td>
<td>78e31f6fbfd3b83a7af4bcfb9db10e57</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-all-languages.zip/download#!md5!18b24e9796c9742312d089f95d8bb3e7">phpMyAdmin-4.0.0-alpha2-all-languages.zip</a></td>
<td>7.1 MiB</td>
<td>18b24e9796c9742312d089f95d8bb3e7</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-english.7z/download#!md5!3ccb367ebb7f82d10e9a610604f82a16">phpMyAdmin-4.0.0-alpha2-english.7z</a></td>
<td>2.8 MiB</td>
<td>3ccb367ebb7f82d10e9a610604f82a16</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-english.tar.bz2/download#!md5!8325c8762dad399ba953c43c3224b84f">phpMyAdmin-4.0.0-alpha2-english.tar.bz2</a></td>
<td>3.4 MiB</td>
<td>8325c8762dad399ba953c43c3224b84f</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-english.tar.gz/download#!md5!e03a45577618d2a198714afe14ea1aa2">phpMyAdmin-4.0.0-alpha2-english.tar.gz</a></td>
<td>3.8 MiB</td>
<td>e03a45577618d2a198714afe14ea1aa2</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-english.tar.xz/download#!md5!0bffef958c833fe67e73803b300c4560">phpMyAdmin-4.0.0-alpha2-english.tar.xz</a></td>
<td>2.8 MiB</td>
<td>0bffef958c833fe67e73803b300c4560</td>
</tr>
<tr>
<td><a href="http://sourceforge.net/projects/phpmyadmin/files/phpMyAdmin/4.0.0-alpha2/phpMyAdmin-4.0.0-alpha2-english.zip/download#!md5!9190621f960185bdf1dedd6a3150d75b">phpMyAdmin-4.0.0-alpha2-english.zip</a></td>
<td>4.2 MiB</td>
<td>9190621f960185bdf1dedd6a3150d75b</td>
</tr>
</tbody>
</table>
