import { getRelativeLocaleUrl } from 'astro:i18n'

export const description = (english: boolean) =>
  english ? 'Notes on learning and open source.' : '记录学习与开源实践。'

export const localizedPath = (english: boolean, path = '/') =>
  getRelativeLocaleUrl(english ? 'en' : 'zh-CN', path)

export const sitePath = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path

export const rootPath = (path: string) => path.startsWith(sitePath('/')) ? path.slice(sitePath('').length) : path

export function languageLinks(path: string, isArticle: boolean) {
  const route = rootPath(path).replace(/^\/en(?=\/|$)/, '').replace(/^\/|\/$/g, '')
  if (isArticle || !/^(?:about|links|papers|projects|search|archives|tags(?:\/[^/]+(?:\/\d+)?)?|blog(?:\/\d+)?)?$/.test(route)) {
    return undefined
  }
  return { 'zh-CN': localizedPath(false, route), en: localizedPath(true, route) }
}
