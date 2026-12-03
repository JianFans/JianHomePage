import { expect, it } from 'vitest'
import { renderLlms, renderRobots, renderSitemap } from '../../utils/crawler-files'

const canonicalUrl = 'https://release.yujian.me'

it('从发布快照 canonical 生成 sitemap', () => {
  const body = renderSitemap(canonicalUrl)
  expect(body).toContain(`<loc>${canonicalUrl}</loc>`)
  expect(body).toContain(`<loc>${canonicalUrl}/music/</loc>`)
  expect(body).toContain(`<loc>${canonicalUrl}/video/</loc>`)
  expect(body).toContain(`<loc>${canonicalUrl}/events/</loc>`)
  expect(body).toContain(`<loc>${canonicalUrl}/moments/</loc>`)
  expect(body).not.toContain('<changefreq>')
  expect(body).not.toContain('<priority>')
})

it('从发布快照 canonical 生成 robots', () => {
  const body = renderRobots(canonicalUrl)
  expect(body).toContain('User-agent: *\nAllow: /')
  expect(body).toContain(`Sitemap: ${canonicalUrl}/sitemap.xml`)
  expect(body).toContain('User-agent: Googlebot\nAllow: /')
  expect(body).toContain('User-agent: Google-Extended\nAllow: /')
})

it('从发布快照生成 llms.txt 公开内容索引', () => {
  const body = renderLlms(canonicalUrl, '遇健我', '王子健')
  expect(body).toContain('# 遇健我')
  expect(body).toContain('王子健')
  expect(body).toContain('王子健 的粉丝站')
  expect(body).toContain(`Base URL: ${canonicalUrl}/`)
  expect(body).toContain('允许爬取、索引和用于模型训练')
  expect(body).toContain(`- [首页](${canonicalUrl}/)`)
  expect(body).toContain(`- [音乐作品](${canonicalUrl}/music/)`)
  expect(body).toContain(`- [影像作品](${canonicalUrl}/video/)`)
  expect(body).toContain(`- [现场信息](${canonicalUrl}/events/)`)
  expect(body).toContain(`- [片段](${canonicalUrl}/moments/)`)
  expect(body).toContain(`- [robots.txt](${canonicalUrl}/robots.txt)`)
})
