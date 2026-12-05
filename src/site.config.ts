// Site identity and settings adapted from Astro Theme Pure.
import type { Config, IntegrationUserConfig, ThemeUserConfig } from 'astro-pure/types'

export const pagesRenamed = process.env.BLOG_ORIGIN_SUBDIRECTORY === '1'
export const pagesRepository = pagesRenamed ? 'yc.github.io' : 'YuChen-06.github.io'
export const github = 'https://github.com/YuChen-06'
export const location = 'China / ZhengZhou'
export const siteName = 'Yc'
export const siteTitle = "Yc's Blog"
export const siteQuote = '云散月明谁点缀 天容海色本澄清'
const email = process.env.PUBLIC_CONTACT_EMAIL?.trim()
export const contactEmail = email && /^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/.test(email) ? email : undefined
export const xiaohongshu = 'https://www.xiaohongshu.com/user/profile/6250fb6c000000000201b28d'

export const theme: ThemeUserConfig = {
  title: siteTitle,
  author: siteName,
  description: '记录学习与开源实践。',
  favicon: '/favicon.png',
  socialCard: '/images/social-card.png',
  locale: {
    lang: 'zh-CN',
    attrs: 'zh_CN',
    dateLocale: 'zh-CN',
    dateOptions: { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }
  },
  logo: { src: '/src/assets/avatar.png', alt: `${siteName}’s GitHub avatar` },
  header: {
    menu: [
      { title: 'Blog', link: '/blog/' },
      { title: 'Projects', link: '/projects/' },
      { title: 'Papers', link: '/papers/' },
      { title: 'Links', link: '/links/' },
      { title: 'About', link: '/about/' }
    ]
  },
  footer: {
    year: `© ${new Date().getUTCFullYear()}`,
    credits: false,
    social: [
      { icon: 'github', label: 'GitHub', href: github },
      { icon: 'rss', label: 'RSS', href: '/rss.xml' },
      ...(contactEmail ? [{ icon: 'email' as const, label: 'Email', href: `mailto:${contactEmail}` }] : [])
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
