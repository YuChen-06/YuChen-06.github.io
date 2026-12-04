// Site identity and settings adapted from Astro Theme Pure.
import type { Config, IntegrationUserConfig, ThemeUserConfig } from 'astro-pure/types'

export const github = 'https://github.com/YuChen-06'

export const theme: ThemeUserConfig = {
  title: '雨晨的博客',
  author: 'Yuchen Meng',
  description: '记录农业计算机视觉、三维重建与开源项目中的学习和实践。',
  favicon: '/favicon.png',
  socialCard: '/images/social-card.png',
  locale: {
    lang: 'zh-CN',
    attrs: 'zh_CN',
    dateLocale: 'zh-CN',
    dateOptions: { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }
  },
  logo: { src: '/src/assets/avatar.png', alt: 'Yuchen Meng 的 GitHub 头像' },
  header: {
    menu: [
      { title: '文章', link: '/blog' },
      { title: '归档', link: '/archives' },
      { title: '关于', link: '/about' }
    ]
  },
  footer: {
    year: `© ${new Date().getUTCFullYear()}`,
    credits: true,
    social: [
      { icon: 'github', label: 'GitHub', href: github },
      { icon: 'rss', label: 'RSS', href: '/rss.xml' }
    ]
  },
  content: {
    blogPageSize: 8,
    externalLinks: { content: ' ↗', properties: {} },
    share: []
  }
}

export const integ: IntegrationUserConfig = {
  links: { logbook: [], applyTip: [] },
  pagefind: true,
  quote: { server: '', target: '' },
  typography: { class: 'prose text-base' },
  mediumZoom: { enable: false },
  waline: { enable: false }
}

export default { ...theme, integ } as Config
