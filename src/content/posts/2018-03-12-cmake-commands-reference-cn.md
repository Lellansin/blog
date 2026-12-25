---
title: "CMake 常用命令速查（中文译注）"
description: "整理自 Lellansin/cmake-doc-cn：汇总 add_library、file、add_definitions、mark_as_advanced、break 等 CMake 常用命令的中文译注。"
date: 2018-03-12T10:00:00+08:00
permalink: "/2018/03/12/cmake-commands-reference-cn/"
lang: "zh"
categories: ["教程", "C/C++"]
tags: ["CMake", "C++", "构建工具", "译文"]
---

> 本文为 **CMake 官方命令文档中文译注**，整理自个人 GitHub 仓库 [Lellansin/cmake-doc-cn](https://github.com/Lellansin/cmake-doc-cn)。
> 关联系列：[CMake 基础教程：1. 一个简单的开始](/2018/11/06/cmake-quick-start/) ｜ 官方文档：[CMake Documentation](https://cmake.org/documentation/)

## cmake-commands\(7\)

## 内容

* cmake-commands\(7\)
  * 普通命令
  * 废弃命令
  * CTest 命令

## 普通命令

你可以自由的在 CMake 项目中使用下列命令。

* add\_compile\_options
* add\_custom\_command
* add\_custom\_target
* [add\_definitions](/commands/add_definitions.md)
* add\_dependencies
* add\_executable
* [add\_library](/commands/add_library.md)
* add\_subdirectory
* add\_test
* aux\_source\_directory
* [break](/break)
* build\_command
* cmake\_host\_system\_information
* cmake\_minimum\_required
* cmake\_policy
* configure\_file
* create\_test\_sourcelist
* define\_property
* elseif
* else
* enable\_language
* enable\_testing
* endforeach
* endfunction
* endif
* endmacro
* endwhile
* execute\_process
* export
* [file](/commands/file.md)
* find\_file
* find\_library
* find\_package
* find\_path
* find\_program
* fltk\_wrap\_ui
* foreach
* function
* get\_cmake\_property
* get\_directory\_property
* get\_filename\_component
* get\_property
* get\_source\_file\_property
* get\_target\_property
* get\_test\_property
* if
* include\_directories
* include\_external\_msproject
* include\_regular\_expression
* include
* install
* link\_directories
* list
* load\_cache
* load\_command
* macro
* [mark\_as\_advanced](/commands/mark_as_advanced.md)
* math
* message
* option
* project
* qt\_wrap\_cpp
* qt\_wrap\_ui
* remove\_definitions
* return
* separate\_arguments
* set\_directory\_properties
* set\_property
* set
* set\_source\_files\_properties
* set\_target\_properties
* set\_tests\_properties
* site\_name
* source\_group
* string
* target\_compile\_definitions
* target\_compile\_options
* target\_include\_directories
* target\_link\_libraries
* try\_compile
* try\_run
* unset
* variable\_watch
* while

## 废弃命令

以下命令仅在旧版 CMake 上进行兼容使用。请勿在新代码中使用。

* build\_name
* exec\_program
* export\_library\_dependencies
* install\_files
* install\_programs
* install\_targets
* link\_libraries
* make\_directory
* output\_required\_files
* remove
* subdir\_depends
* subdirs
* use\_mangled\_mesa
* utility\_source
* variable\_requires
* write\_file

## CTest 命令

已下命令仅在 ctest 脚本中可用.

* ctest\_build
* ctest\_configure
* ctest\_coverage
* ctest\_empty\_binary\_directory
* ctest\_memcheck
* ctest\_read\_custom\_files
* ctest\_run\_script
* ctest\_sleep
* ctest\_start
* ctest\_submit
* ctest\_test
* ctest\_update
* ctest\_upload

---

## add\_library

使用指定的源文件作为库添加到项目中。

```
add_library(<name> [STATIC | SHARED | MODULE]
            [EXCLUDE_FROM_ALL]
            source1 [source2 ...])
```

Adds a library target called`<name>`to be built from the source files listed in the command invocation. The`<name>`corresponds to the logical target name and must be globally unique within a project. The actual file name of the library built is constructed based on conventions of the native platform \(such as`lib<name>.a`or`<name>.lib`\).

`STATIC`,`SHARED`, or`MODULE`may be given to specify the type of library to be created.`STATIC`libraries are archives of object files for use when linking other targets.`SHARED`libraries are linked dynamically and loaded at runtime.`MODULE`libraries are plugins that are not linked into other targets but may be loaded dynamically at runtime using dlopen-like functionality. If no type is given explicitly the type is`STATIC`or`SHARED`based on whether the current value of the variable[`BUILD_SHARED_LIBS`](https://cmake.org/cmake/help/v3.0/variable/BUILD_SHARED_LIBS.html#variable:BUILD_SHARED_LIBS)is`ON`. For`SHARED`and`MODULE`libraries the[`POSITION_INDEPENDENT_CODE`](https://cmake.org/cmake/help/v3.0/prop_tgt/POSITION_INDEPENDENT_CODE.html#prop_tgt:POSITION_INDEPENDENT_CODE)target property is set to`ON`automatically.

By default the library file will be created in the build tree directory corresponding to the source tree directory in which thecommand was invoked. See documentation of the[`ARCHIVE_OUTPUT_DIRECTORY`](https://cmake.org/cmake/help/v3.0/prop_tgt/ARCHIVE_OUTPUT_DIRECTORY.html#prop_tgt:ARCHIVE_OUTPUT_DIRECTORY),[`LIBRARY_OUTPUT_DIRECTORY`](https://cmake.org/cmake/help/v3.0/prop_tgt/LIBRARY_OUTPUT_DIRECTORY.html#prop_tgt:LIBRARY_OUTPUT_DIRECTORY), and[`RUNTIME_OUTPUT_DIRECTORY`](https://cmake.org/cmake/help/v3.0/prop_tgt/RUNTIME_OUTPUT_DIRECTORY.html#prop_tgt:RUNTIME_OUTPUT_DIRECTORY)target properties to change this location. See documentation of the[`OUTPUT_NAME`](https://cmake.org/cmake/help/v3.0/prop_tgt/OUTPUT_NAME.html#prop_tgt:OUTPUT_NAME)target property to change the`<name>`part of the final file name.

If`EXCLUDE_FROM_ALL`is given the corresponding property will be set on the created target. See documentation of the[`EXCLUDE_FROM_ALL`](https://cmake.org/cmake/help/v3.0/prop_tgt/EXCLUDE_FROM_ALL.html#prop_tgt:EXCLUDE_FROM_ALL)target property for details.

See the[`cmake-buildsystem(7)`](https://cmake.org/cmake/help/v3.0/manual/cmake-buildsystem.7.html#manual:cmake-buildsystem%287%29)manual for more on defining buildsystem properties.

---

```
add_library(<name> <SHARED|STATIC|MODULE|UNKNOWN> IMPORTED
            [GLOBAL])
```

An[IMPORTED library target](https://cmake.org/cmake/help/v3.0/manual/cmake-buildsystem.7.html#imported-targets)references a library file located outside the project. No rules are generated to build it, and the[`IMPORTED`](https://cmake.org/cmake/help/v3.0/prop_tgt/IMPORTED.html#prop_tgt:IMPORTED)target property is`True`. The target name has scope in the directory in which it is created and below, but the`GLOBAL`option extends visibility. It may be referenced like any target built within the project.`IMPORTED`libraries are useful for convenient reference from commands like[`target_link_libraries()`](https://cmake.org/cmake/help/v3.0/command/target_link_libraries.html#command:target_link_libraries). Details about the imported library are specified by setting properties whose names begin in`IMPORTED_`and`INTERFACE_`. The most important such property is[`IMPORTED_LOCATION`](https://cmake.org/cmake/help/v3.0/prop_tgt/IMPORTED_LOCATION.html#prop_tgt:IMPORTED_LOCATION)\(and its per-configuration variant[`IMPORTED_LOCATION_<CONFIG>`](https://cmake.org/cmake/help/v3.0/prop_tgt/IMPORTED_LOCATION_CONFIG.html#prop_tgt:IMPORTED_LOCATION_<CONFIG>)\) which specifies the location of the main library file on disk. See documentation of the`IMPORTED_*`and`INTERFACE_*`properties for more information.

---

```
add_library(<name> OBJECT <src>...)
```

Creates a special “object library” target. An object library compiles source files but does not archive or link their object files into a library. Instead other targets created by[`add_library()`](https://cmake.org/cmake/help/v3.0/command/add_library.html#command:add_library)or[`add_executable()`](https://cmake.org/cmake/help/v3.0/command/add_executable.html#command:add_executable)may reference the objects using an expression of the form`$<TARGET_OBJECTS:objlib>`as a source, where`objlib`is the object library name. For example:

```
add_library(... $<TARGET_OBJECTS:objlib> ...)
add_executable(... $<TARGET_OBJECTS:objlib> ...)
```

will include objlib’s object files in a library and an executable along with those compiled from their own sources. Object libraries may contain only sources \(and headers\) that compile to object files. They may contain custom commands generating such sources, but not`PRE_BUILD`,`PRE_LINK`, or`POST_BUILD`commands. Object libraries cannot be imported, exported, installed, or linked. Some native build systems may not like targets that have only object files, so consider adding at least one real source file to any target that references`$<TARGET_OBJECTS:objlib>`.

---

```
add_library(<name> ALIAS <target>)
```

Creates an[Alias Target](https://cmake.org/cmake/help/v3.0/manual/cmake-buildsystem.7.html#alias-targets), such that`<name>`can be used to refer to`<target>`in subsequent commands. The`<name>`does not appear in the generatedbuildsystem as a make target. The`<target>`may not be an[Imported Target](https://cmake.org/cmake/help/v3.0/manual/cmake-buildsystem.7.html#imported-targets)or an`ALIAS`.`ALIAS`targets can be used as linkable targets and as targets to read properties from. They can also be tested for existance with the regular[`if(TARGET)`](https://cmake.org/cmake/help/v3.0/command/if.html#command:if)subcommand. The`<name>`may not be used to modify properties of`<target>`, that is, it may not be used as the operand of[`set_property()`](https://cmake.org/cmake/help/v3.0/command/set_property.html#command:set_property),[`set_target_properties()`](https://cmake.org/cmake/help/v3.0/command/set_target_properties.html#command:set_target_properties),[`target_link_libraries()`](https://cmake.org/cmake/help/v3.0/command/target_link_libraries.html#command:target_link_libraries)etc. An`ALIAS`target may not be installed or exported.

---

```
add_library(<name> INTERFACE [IMPORTED [GLOBAL]])
```

Creates an[Interface Library](https://cmake.org/cmake/help/v3.0/manual/cmake-buildsystem.7.html#interface-libraries). An`INTERFACE`library target does not directly create build output, though it may have properties set on it and it may be installed, exported and imported. Typically the`INTERFACE_*`properties are populated on the interface target using the[`set_property()`](https://cmake.org/cmake/help/v3.0/command/set_property.html#command:set_property),[`target_link_libraries(INTERFACE)`](https://cmake.org/cmake/help/v3.0/command/target_link_libraries.html#command:target_link_libraries),[`target_include_directories(INTERFACE)`](https://cmake.org/cmake/help/v3.0/command/target_include_directories.html#command:target_include_directories),[`target_compile_options(INTERFACE)`](https://cmake.org/cmake/help/v3.0/command/target_compile_options.html#command:target_compile_options)and[`target_compile_definitions(INTERFACE)`](https://cmake.org/cmake/help/v3.0/command/target_compile_definitions.html#command:target_compile_definitions)commands, and then it is used as an argument to[`target_link_libraries()`](https://cmake.org/cmake/help/v3.0/command/target_link_libraries.html#command:target_link_libraries)like any other target.

An`INTERFACE`[Imported Target](https://cmake.org/cmake/help/v3.0/manual/cmake-buildsystem.7.html#imported-targets)may also be created with this signature. An`IMPORTED`library target references a library defined outside the project. The target name has scope in the directory in which it is created and below, but the`GLOBAL`option extends visibility. It may be referenced like any target built within the project.`IMPORTED`libraries are useful for convenient reference from commands like[`target_link_libraries()`](https://cmake.org/cmake/help/v3.0/command/target_link_libraries.html#command:target_link_libraries).

---

## file

文件操作命令。

```cmake
file(WRITE filename "message to write"... )
file(APPEND filename "message to write"... )
file(READ filename variable [LIMIT numBytes] [OFFSET offset] [HEX])
file(<MD5|SHA1|SHA224|SHA256|SHA384|SHA512> filename variable)
file(STRINGS filename variable [LIMIT_COUNT num]
     [LIMIT_INPUT numBytes] [LIMIT_OUTPUT numBytes]
     [LENGTH_MINIMUM numBytes] [LENGTH_MAXIMUM numBytes]
     [NEWLINE_CONSUME] [REGEX regex]
     [NO_HEX_CONVERSION])
file(GLOB variable [RELATIVE path] [globbing expressions]...)
file(GLOB_RECURSE variable [RELATIVE path]
     [FOLLOW_SYMLINKS] [globbing expressions]...)
file(RENAME <oldname> <newname>)
file(REMOVE [file1 ...])
file(REMOVE_RECURSE [file1 ...])
file(MAKE_DIRECTORY [directory1 directory2 ...])
file(RELATIVE_PATH variable directory file)
file(TO_CMAKE_PATH path result)
file(TO_NATIVE_PATH path result)
file(DOWNLOAD url file [INACTIVITY_TIMEOUT timeout]
     [TIMEOUT timeout] [STATUS status] [LOG log] [SHOW_PROGRESS]
     [EXPECTED_HASH ALGO=value] [EXPECTED_MD5 sum]
     [TLS_VERIFY on|off] [TLS_CAINFO file])
file(UPLOAD filename url [INACTIVITY_TIMEOUT timeout]
     [TIMEOUT timeout] [STATUS status] [LOG log] [SHOW_PROGRESS])
file(TIMESTAMP filename variable [<format string>] [UTC])
file(GENERATE OUTPUT output_file
     <INPUT input_file|CONTENT input_content>
     [CONDITION expression])
```

**WRITE** 会将字符串写入一个名为 'filename' 的文件中。如果该文件已经存在，它将覆盖该文件，并在文件不存在时创建该文件。（如果文件是构建输入，则只有在文件内容发生更改时才使用 `configure_file` 来更新文件。）

**APPEND **与 **WRITE** 类似，会将字符串写入的文件，不过它会将其附加到文件末尾。

**READ** 会读取文件的内容并将其存储到变量中。它将从给定的偏移量开始并读取 numBytes 长度的内容。如果指定了 HEX 参数，则二进制数据将被转换为十六进制表示形式。

**MD5**，**SHA1**，**SHA224**，**SHA256**，**SHA384** 和 **SHA512** 将计算文件内容的加密散列（例如获取文件的 MD5）。

**STRINGS** 将从文件中解析 ASCII字符串并将其存储在一个变量中。文件中的二进制数据将被忽略。回车符（CR）字符被忽略。它也适用于 Intel Hex 和 Motorola S-record 文件，它们在读取时会自动转换为二进制格式。使用`NO_HEX_CONVERSION` 禁用此功能。

**LIMIT\_COUNT **设置要返回的最大字符串长度。**LIMIT\_INPUT **设置从输入文件读取的最大字节数。**LIMIT\_OUTPUT **设置要存储在输出变量中的最大字节数。**LENGTH\_MINIMUM **设置要返回的字符串的最小长度。较短的字符串被忽略。**LENGTH\_MAXIMUM **设置要返回的字符串的最大长度。更长的字符串被分成不超过最大长度的字符串。**NEWLINE\_CONSUME **允许换行符包含在字符串中，而不是终止它们。

**REGEX **指定一个字符串必须匹配才能返回的正则表达式。典型用法

```cmake
file(STRINGS myfile.txt myfile)
```

从 `myfile.txt` 中读取每一行的内容并存储到变量 “myfile” 中。

**GLOB **将生成一个与 globbing 表达式匹配的所有文件的列表，并将其存储到变量中。Globbing 表达式与正则表达式类似，但更简单。如果为表达式指定了 RELATIVE 标志，则结果将作为给定路径的相对路径返回。（我们不建议使用 GLOB 从源代码树中收集源文件列表，如果在添加或删除源代码时没有 CMakeLists.txt 文件更改，则生成的构建系统无法知道何时要求CMake重新生成）。

通配表达式的例子包括：

```cmake
*.cxx      - 匹配所有扩展名为 cxx 的文件
*.vt?      - 使用扩展名 vta、vtb、...、vtz 匹配所有文件
f[3-5].txt - 匹配文件 f3.txt，f4.txt，f5.txt
```

**GLOB\_RECURSE **会生成一个类似于常规 GLOB 的列表，除了它将遍历匹配目录的所有子目录并匹配这些文件。只有在给定FOLLOW\_SYMLINKS 或 cmake 策略 CMP0009 未设置为 NEW 时，才会遍历符号链接的子目录。有关更多信息，请参阅`cmake -help-policy CMP0009`。

递归通配的例子：

```
/dir/*.py  - match all python files in /dir and subdirectories
```

**MAKE\_DIRECTORY **可以创建给定的目录，同时适用于没有父目录的多级创建。

**RENAME** 移动文件系统中的文件或目录，以原子方式替换目标。

**REMOVE** 会删除给定的文件、目录。

**REMOVE\_RECURSE **将删除给定的文件和目录，也是非空目录。

**RELATIVE\_PATH **将确定从目录到给定文件的相对路径。

**TO\_CMAKE\_PATH **将使用 unix 的 `/` 将路径转换为 cmake 样式路径。输入可以是单个路径或系统路径，如 `“$ENV{PATH}”`。请注意，ENV 调用 **TO\_CMAKE\_PATH** 的双引号只有一个参数。该命令还会将本机列表分隔符转换为路径列表，如 PATH 环境变量。

TO\_NATIVE\_PATH works just like TO\_CMAKE\_PATH, but will convert from a cmake style path into the native path style for windows and / for UNIX.

DOWNLOAD will download the given URL to the given file. If LOG var is specified a log of the download will be put in var. If STATUS var is specified the status of the operation will be put in var. The status is returned in a list of length 2. The first element is the numeric return value for the operation, and the second element is a string value for the error. A 0 numeric error means no error in the operation. If TIMEOUT time is specified, the operation will timeout after time seconds, time should be specified as an integer. The INACTIVITY\_TIMEOUT specifies an integer number of seconds of inactivity after which the operation should terminate. If EXPECTED\_HASH ALGO=value is specified, the operation will verify that the downloaded file’s actual hash matches the expected value, where ALGO is one of MD5, SHA1, SHA224, SHA256, SHA384, or SHA512. If it does not match, the operation fails with an error. \(“EXPECTED\_MD5 sum” is short-hand for “EXPECTED\_HASH MD5=sum”.\) If SHOW\_PROGRESS is specified, progress information will be printed as status messages until the operation is complete. For https URLs CMake must be built with OpenSSL. TLS/SSL certificates are not checked by default. Set TLS\_VERIFY to ON to check certificates and/or use EXPECTED\_HASH to verify downloaded content. Set TLS\_CAINFO to specify a custom Certificate Authority file. If either TLS option is not given CMake will check variables CMAKE\_TLS\_VERIFY and CMAKE\_TLS\_CAINFO, respectively.

UPLOAD will upload the given file to the given URL. If LOG var is specified a log of the upload will be put in var. If STATUS var is specified the status of the operation will be put in var. The status is returned in a list of length 2. The first element is the numeric return value for the operation, and the second element is a string value for the error. A 0 numeric error means no error in the operation. If TIMEOUT time is specified, the operation will timeout after time seconds, time should be specified as an integer. The INACTIVITY\_TIMEOUT specifies an integer number of seconds of inactivity after which the operation should terminate. If SHOW\_PROGRESS is specified, progress information will be printed as status messages until the operation is complete.

TIMESTAMP will write a string representation of the modification time of filename to variable.

Should the command be unable to obtain a timestamp variable will be set to the empty string “”.

See documentation of the string TIMESTAMP sub-command for more details.

The file\(\) command also provides COPY and INSTALL signatures:

```
file(<COPY|INSTALL> files... DESTINATION <dir>
     [FILE_PERMISSIONS permissions...]
     [DIRECTORY_PERMISSIONS permissions...]
     [NO_SOURCE_PERMISSIONS] [USE_SOURCE_PERMISSIONS]
     [FILES_MATCHING]
     [[PATTERN <pattern> | REGEX <regex>]
      [EXCLUDE] [PERMISSIONS permissions...]] [...])
```

The COPY signature copies files, directories, and symlinks to a destination folder. Relative input paths are evaluated with respect to the current source directory, and a relative destination is evaluated with respect to the current build directory. Copying preserves input file timestamps, and optimizes out a file if it exists at the destination with the same timestamp. Copying preserves input permissions unless explicit permissions or NO\_SOURCE\_PERMISSIONS are given \(default is USE\_SOURCE\_PERMISSIONS\). See the install\(DIRECTORY\) command for documentation of permissions, PATTERN, REGEX, and EXCLUDE options.

The INSTALL signature differs slightly from COPY: it prints status messages, and NO\_SOURCE\_PERMISSIONS is default. Installation scripts generated by the install\(\) command use this signature \(with some undocumented options for internal use\).

GENERATE will write an &lt;output\_file&gt; with content from an &lt;input\_file&gt;, or from &lt;input\_content&gt;. The output is generated conditionally based on the content of the &lt;condition&gt;. The file is written at CMake generate-time and the input may contain generator expressions. The &lt;condition&gt;, &lt;output\_file&gt; and &lt;input\_file&gt; may also contain generator expressions. The &lt;condition&gt; must evaluate to either ‘0’ or ‘1’. The &lt;output\_file&gt; must evaluate to a unique name among all configurations and among all invocations of file\(GENERATE\).

---

## add\_definitions

添加 `-D 定义名` 标志到源文件.

```
add_definitions(-DFOO -DBAR ...)
```

添加定义到编译器命令行参数，包括当前目录和子目录的源文件在编译时都会用上。该命令可用于添加任何标志，但是它旨在添加预处理器的定义。标记以 `-D` 或 `/D` 开头，看起来像预处理器定义，会自动添加到[`COMPILE_DEFINITIONS`](https://cmake.org/cmake/help/v3.0/prop_dir/COMPILE_DEFINITIONS.html#prop_dir:COMPILE_DEFINITIONS)当前目录的目录属性中。重要的定义可以留在最左边，避免因为向后兼容的原因而被覆盖转换。关于将预处理器定义添加到特定作用域和配置的详细信息参见 [`directory`](https://cmake.org/cmake/help/v3.0/prop_dir/COMPILE_DEFINITIONS.html#prop_dir:COMPILE_DEFINITIONS)、[`target`](https://cmake.org/cmake/help/v3.0/prop_tgt/COMPILE_DEFINITIONS.html#prop_tgt:COMPILE_DEFINITIONS)、[`sourcefile`](https://cmake.org/cmake/help/v3.0/prop_sf/COMPILE_DEFINITIONS.html#prop_sf:COMPILE_DEFINITIONS) `COMPILE_DEFINITIONS` 属性的文档。

有关定义 buildsystem 属性的更多信息，请参阅 [ `cmake-buildsystem(7)`](https://cmake.org/cmake/help/v3.0/manual/cmake-buildsystem.7.html#manual:cmake-buildsystem%287%29) 。

---

## mark\_as\_advanced

将 cmake 缓存的变量标记为高级。

```
mark_as_advanced([CLEAR|FORCE] VAR [VAR2 ...])
```

将指定的缓存变量标记为高级。除非显示高级选项开启，否则高级变量将不会在任何 cmake 的 GUI 中显示。 如果 **CLEAR** 是第一个参数，那么意味着变量会从高级中清除（不再是高级变量）。 如果 **FORCE** 是第一个参数，则变量会被标记为高级。如果没有指定 **FORCE** 或者 **CLEAR**，新的值会被标记为高级，但是如果变量已经有了一个高级/非高级状态，那么命令则不会生效。

该命令在 script mode 中无效。

---

## break

结束包住当前的 foreach 或 while 循环。

```
break()
```
