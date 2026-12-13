# autoLinkText

- Type: `boolean`
- Default: `true`

Shortens supported HTTPS URLs in page content when the visible link text is the URL itself:

- GitHub repository links become `owner/repo`. Profile links and repository subpages keep their full URL text.
- GitLab project links become `group/project` or `group/subgroup/project`. Links to project subpages such as `/-/issues/123` use the same project label.
- npm package links become the package name, including the scope for scoped packages (for example, `@vueuse/core`).

```md
<https://github.com/vuejs/vitepress>
```

The example displays as `vuejs/vitepress`. A custom label such as `VitePress` stays unchanged:

```md
[VitePress](https://github.com/vuejs/vitepress)
```

Only the visible label changes; the link destination stays the same. Link labels with inline markup, such as `` [`https://github.com/vuejs/vitepress`](https://github.com/vuejs/vitepress) ``, are left unchanged even if the visible text is the URL.

Set `autoLinkText: false` to keep each link's original text.

