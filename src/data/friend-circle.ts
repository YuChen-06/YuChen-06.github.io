import { z } from 'astro/zod'

const shanghaiTime = z.iso.datetime({ local: true, precision: 0 })
const crawlTime = z.string().refine((value) =>
  /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) &&
  shanghaiTime.safeParse(value.replace(' ', 'T')).success
)
const articleTime = z.string().refine((value) => crawlTime.safeParse(`${value}:00`).success)
const count = z.number().int().nonnegative()

export const friendCircleSnapshot = z.object({
  statistical_data: z.object({
    last_updated_time: crawlTime,
    friends_num: count,
    active_num: count,
    error_num: z.literal(0)
  }).refine(({ friends_num, active_num }) => friends_num === active_num),
  article_data: z.array(z.object({
    title: z.string().trim().min(1),
    author: z.string().trim().min(1),
    link: z.url({ protocol: /^https?$/, normalize: true }).refine((value) => {
      const url = URL.parse(value)
      return Boolean(url?.hostname && !url.username && !url.password)
    }),
    created: articleTime
  }))
}).refine(({ statistical_data, article_data }) => article_data.length === 0 || statistical_data.active_num > 0)

export function friendCircleTime(value: string) {
  return `${value.replace(' ', 'T')}+08:00`
}
