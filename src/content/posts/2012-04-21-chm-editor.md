---
title: "CHM Editor 使用心得（更新中）"
description: "chm Editor可以用来编辑已有的.chm文件 或者是制作新的chm文件 下载请看 CHM Editor V1.3.3.7(chm编辑、修改chm文件、chm编辑器） 先大体分析一下chm文件的结构 如图： 1.导航：用来浏览目录结构 2.文件数：展示所有文件 3.Properties：“..."
date: 2012-04-21T08:52:00+08:00
permalink: "/2012/04/21/chm-editor-使用心得（更新中）/"
lang: "zh"
categories: ["Tools"]
tags: []
wpId: 813
---

<p>chm Editor可以用来编辑已有的.chm文件 或者是制作新的chm文件</p>
<p>下载请看<a href="http://www.cnblogs.com/lellansin/archive/2012/04/21/2461641.html">CHM Editor V1.3.3.7(chm编辑、修改chm文件、chm编辑器）</a></p>
<p>&nbsp;</p>
<p>先大体分析一下chm文件的结构 如图：</p>
<div>&nbsp;<img src="http://pic002.cnblogs.com/images/2012/401241/2012042116452287.png" alt="" /></div>
<div>1.导航：用来浏览目录结构</div>
<div>2.文件数：展示所有文件</div>
<div>3.Properties：&ldquo;属性&rdquo;的意思，里面编辑文件的相关属性</div>
<div>&nbsp;</div>
<div>重要的配置文件（&ldquo;文件数&rdquo;中的content.hhc文件）</div>
<div>
<p><img src="http://pic002.cnblogs.com/images/2012/401241/2012042116485762.png" alt="" /></p>
</div>
<div>&nbsp;整个chm的结构都是由这个配置文件统筹。</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
<div>我们用CHM Editor新建一个一个chm，然后来观察其中的content.hhc文件：</div>
<div>
<div class="cnblogs_code">
<pre><span style="color:#0000ff;">&lt;</span><span style="color:#800000;">HTML</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;</span><span style="color:#800000;">HEAD</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;</span><span style="color:#800000;">meta </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="GENERATOR"</span><span style="color:#ff0000;"> content</span><span style="color:#0000ff;">="CHM Editor"</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">HEAD</span><span style="color:#0000ff;">&gt;&lt;</span><span style="color:#800000;">BODY</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/site properties"</span><span style="color:#0000ff;">&gt;</span>

<span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span>
  <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Chapter I"</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
  <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Topic 1"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Local"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="page_1.html"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Topic 2"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Local"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="page_2.html"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Topic 3"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Local"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="page_3.html"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
  <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">BODY</span><span style="color:#0000ff;">&gt;&lt;/</span><span style="color:#800000;">HTML</span><span style="color:#0000ff;">&gt;</span></pre>
</div>
<p>其中，以下部分为文件夹节点：</p>
</div>
<div>
<pre><span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Chapter I"</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span></pre>
</div>
<div>而以下部分则为附属文件夹中的子文件：</div>
<div>
<pre>  <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Topic 1"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Local"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="page_1.html"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Topic 2"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Local"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="page_2.html"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
    <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span style="color:#0000ff;">&gt;</span> <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Topic 3"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Local"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="page_3.html"</span><span style="color:#0000ff;">&gt;</span>
      <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span>
  <span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span></pre>
</div>
<div>其语法上来讲，文件夹与文件的关系是：</div>
<div>
<pre><span style="color:#0000ff;">&lt;</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span>
  <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">LI</span><span><span style="color:#0000ff;">&gt;</span></span><span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span><span style="color:#0000ff;">文件夹对象</span><span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;<br /></span><span style="color:#0000ff;">  &lt;</span><span style="color:#800000;">UL</span><span><span style="color:#0000ff;">&gt;<br /></span><span style="color:#0000ff;">    &lt;</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span><span style="color:#0000ff;">子文件对象</span><span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;<br /></span></span><span style="color:#0000ff;">    &lt;</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span><span style="color:#0000ff;">子文件对象</span><span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;<br /><span>  &lt;/</span><span style="color:#800000;">UL</span><span>&gt;</span><br /></span><span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">UL</span><span style="color:#0000ff;">&gt;</span></pre>
</div>
<div>&nbsp;</div>
<div>
<div>
<p>其中对象的&ldquo;Name&rdquo;属性的值是文件的名称（右侧目录显示的名称）</p>
<p>而&ldquo;Local&rdquo;属性的值则是文件的地址</p>
</div>
<div>
<pre><span style="color:#0000ff;">&lt;</span><span style="color:#800000;">OBJECT </span><span style="color:#ff0000;">type</span><span style="color:#0000ff;">="text/sitemap"</span><span style="color:#0000ff;">&gt;</span>
   <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Name"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="Topic 1"</span><span style="color:#0000ff;">&gt;</span>
   <span style="color:#0000ff;">&lt;</span><span style="color:#800000;">param </span><span style="color:#ff0000;">name</span><span style="color:#0000ff;">="Local"</span><span style="color:#ff0000;"> value</span><span style="color:#0000ff;">="page_1.html"</span><span style="color:#0000ff;">&gt;</span>
<span style="color:#0000ff;">&lt;/</span><span style="color:#800000;">OBJECT</span><span style="color:#0000ff;">&gt;</span></pre>
</div>
</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
