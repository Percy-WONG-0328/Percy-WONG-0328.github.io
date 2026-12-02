# percywang

Percy WONG 的个人图文游记。Hugo Extended 0.160.0 + Stacknote + GitHub Pages。

## 本地运行

安装 Hugo Extended 0.160.0，确认 `hugo version` 包含 `extended`。

```sh
git submodule update --init --recursive
hugo server --bind 127.0.0.1
```

打开终端显示的本地地址。预览草稿用 `hugo server -D`。

## 新建游记

```sh
hugo new content posts/your-trip/index.md
```

把照片放在新文章目录，填写 front matter 中的 title、slug、summary、description、cover 和 cover_alt。`summary` 为首页展示的一句话，移动端超长时省略，不会抓取正文。

```markdown
![画面描述](street.jpg "显示在照片下的图注")

{{< gallery >}}
![左图](left.jpg "左图图注")
![右图](right.jpg "右图图注")
{{< /gallery >}}
```

正式文章准备好后设置 `draft: false`，提交并推送 main。

`draft` 只控制网页生成。公开仓库中的 Markdown 草稿仍公开可见，未准备公开的材料请保存在仓库外。

## 检查与构建

```sh
python3 scripts/check-content.py
hugo --gc --minify --panicOnWarning
python3 scripts/check-build.py
```

GitHub 仓库需启用 Pages，Source 选择 GitHub Actions。默认地址配置为 `https://percy-wong-0328.github.io/`。站点名称和作者在 `hugo.toml` 中修改。

首篇正式文章为 `content/posts/ulaanbaatar-2026/index.md`，发布时间为 2026 年 7 月 18 日。原示例文章已替换，旧示例地址跳转到首篇正式文章。关于页使用作者提供的 “Percy WONG”。

## 素材与主题

- Stacknote：[myimilo/hugo-theme-stacknote](https://github.com/myimilo/hugo-theme-stacknote)，MIT 授权，以 Git 子模块固定提交。项目内覆盖布局、样式与图片适配。
- 原始照片为同目录 Page Resources，构建模板输出 WebP 尺寸，灯箱大图按需加载。勿将 RAW 或敏感 EXIF 写入公开仓库。

侧栏背景与头像使用作者提供的照片，分别为 `static/images/snow-forest.jpg` 和 `static/images/avatar.jpg`。
