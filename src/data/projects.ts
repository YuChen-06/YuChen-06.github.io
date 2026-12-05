interface ProjectCopy {
  summary: string
  contribution: string
  status: string
}

interface Project extends ProjectCopy {
  name: string
  group: 'research' | 'open-source' | 'other'
  en: ProjectCopy
  links: { label: string; href: string }[]
}

export const projects: Project[] = [
  {
    name: 'Zotero Theme Switcher',
    group: 'open-source',
    summary: '给 Zotero Reader 中的 HTML 附件切换阅读配色。',
    contribution: '开发了工具栏主题选择、内置配色和自定义 CSS 变量设置。',
    status: '已发布 v0.2.2，发布说明记录了 Linux 上的 Zotero 9 和 10 验证。',
    en: {
      summary: 'Switch reading themes for HTML attachments in Zotero Reader.',
      contribution: 'I built the toolbar theme picker, bundled palettes, and custom CSS variable settings.',
      status: 'The v0.2.2 release notes document testing with Zotero 9 and 10 on Linux.'
    },
    links: [{ label: 'GitHub', href: 'https://github.com/YuChen-06/Zotero-HTML-Style' }]
  },
  {
    name: 'Awesome Speech AI',
    group: 'open-source',
    summary: '按任务整理开源语音 AI 工具、模型、数据集和论文。',
    contribution: '维护中英文目录，编写任务选型指南与离线中文语音专题。',
    status: '目录和指南已在仓库公开，可直接浏览。',
    en: {
      summary: 'A directory of open source speech AI tools, models, datasets, and papers, organized by task.',
      contribution: 'I maintain the bilingual directory and wrote guides to selecting tools and working with offline Chinese speech.',
      status: 'The directory and guides are available in the repository.'
    },
    links: [{ label: 'GitHub', href: 'https://github.com/YuChen-06/awesome-speech-ai' }]
  },
  {
    name: 'CNKI Crawler',
    group: 'open-source',
    summary: '为 CNKI 检索结果页提供文献元数据导出。',
    contribution: '维护 Tampermonkey 脚本的中英文界面和 CSV、JSON 导出。',
    status: '仓库文档标记为 v3.1.1，提供安装说明和本地回归测试。',
    en: {
      summary: 'Export publication metadata from CNKI search results.',
      contribution: 'I maintain the Tampermonkey script’s bilingual interface and CSV and JSON exports.',
      status: 'The repository documents v3.1.1, with installation instructions and local regression tests.'
    },
    links: [{ label: 'GitHub', href: 'https://github.com/YuChen-06/CNKI-Crawler' }]
  }
]
