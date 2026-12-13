# autoLinkText

- 类型：`boolean`
- 默认值：`true`

当正文中的链接文字就是 URL 本身时，会缩短以下受支持的 HTTPS 链接：

- GitHub 仓库链接显示为 `owner/repo`；个人主页和仓库子页面链接保留完整 URL。
- GitLab 项目链接显示为 `group/project` 或 `group/subgroup/project`。`/-/issues/123` 等项目子页面也使用同一个项目名称。
- npm 包链接显示为包名；带作用域的包会保留作用域，例如 `@vueuse/core`。

```md
<https://github.com/vuejs/vitepress>
```

上例显示为 `vuejs/vitepress`。`VitePress` 这类自定义链接文字会保持不变：

```md
[VitePress](https://github.com/vuejs/vitepress)
```

此功能只改变显示文字，不改变链接指向。链接文字含有行内标记时（例如 `` [`https://github.com/vuejs/vitepress`](https://github.com/vuejs/vitepress) ``），即使显示文字是 URL，也会原样保留。

设置 `autoLinkText: false` 可让所有链接保留原有文字。

