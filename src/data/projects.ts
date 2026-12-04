import { siteName } from '@/site-config'

interface Project {
  name: string
  group: '科研' | '开源' | '其他'
  summary: string
  contribution: string
  status: string
  links: { label: string; href: string }[]
}

export const projects: Project[] = [
  {
    name: 'Zotero Theme Switcher',
    group: '开源',
    summary: '给 Zotero Reader 中的 HTML 附件切换阅读配色。',
    contribution: '开发了工具栏主题选择、内置配色和自定义 CSS 变量设置。',
    status: '已发布 v0.2.2，发布说明记录了 Linux 上的 Zotero 9 和 10 验证。',
    links: [
      { label: 'GitHub', href: 'https://github.com/YuChen-06/Zotero-HTML-Style' },
      { label: 'Releases', href: 'https://github.com/YuChen-06/Zotero-HTML-Style/releases/latest' }
    ]
  },
  {
    name: 'Awesome Speech AI',
    group: '开源',
    summary: '按任务整理开源语音 AI 工具、模型、数据集和论文。',
    contribution: '维护中英文目录，编写任务选型指南与离线中文语音专题。',
    status: '目录和指南已在仓库公开，可直接浏览。',
    links: [
      { label: 'GitHub', href: 'https://github.com/YuChen-06/awesome-speech-ai' },
      {
        label: 'Task Guide',
        href: 'https://github.com/YuChen-06/awesome-speech-ai/blob/main/docs/catalog-guide.md'
      }
    ]
  },
  {
    name: 'CNKI Crawler',
    group: '开源',
    summary: '为 CNKI 检索结果页提供文献元数据导出。',
    contribution: '维护 Tampermonkey 脚本的中英文界面和 CSV、JSON 导出。',
    status: '仓库文档标记为 v3.1.1，提供安装说明和本地回归测试。',
    links: [
      { label: 'GitHub', href: 'https://github.com/YuChen-06/CNKI-Crawler' },
      { label: 'English README', href: 'https://github.com/YuChen-06/CNKI-Crawler/blob/main/README.en.md' }
    ]
  },
  {
    name: siteName,
    group: '其他',
    summary: '使用 Astro Theme Pure 的个人博客与项目索引。',
    contribution: '整理站点内容和项目入口，维护静态构建、搜索、订阅和发布流程。',
    status: '站点通过 GitHub Pages 托管。',
    links: [
      { label: 'Website', href: '/' },
      { label: 'GitHub', href: 'https://github.com/YuChen-06/YuChen-06.github.io' }
    ]
  }
]
