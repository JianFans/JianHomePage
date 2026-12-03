import { musicCatalogUrl } from './music-catalog'
import { videoCatalogUrl } from './video-catalog'
import { eventCatalogUrl } from './event-catalog'
import { momentCatalogUrl } from './moments-catalog'

function canonicalBase(canonicalUrl: string): string {
  return canonicalUrl.replace(/\/+$/, '')
}

function escapeXML(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

export function renderSitemap(canonicalUrl: string): string {
  const homepageUrl = escapeXML(canonicalBase(canonicalUrl))
  const musicUrl = escapeXML(musicCatalogUrl(canonicalUrl))
  const videoUrl = escapeXML(videoCatalogUrl(canonicalUrl))
  const eventUrl = escapeXML(eventCatalogUrl(canonicalUrl))
  const momentUrl = escapeXML(momentCatalogUrl(canonicalUrl))
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${homepageUrl}</loc>
  </url>
  <url>
    <loc>${musicUrl}</loc>
  </url>
  <url>
    <loc>${videoUrl}</loc>
  </url>
  <url>
    <loc>${eventUrl}</loc>
  </url>
  <url>
    <loc>${momentUrl}</loc>
  </url>
</urlset>`
}

export function renderLlms(canonicalUrl: string, siteName: string, artistName: string): string {
  const base = canonicalBase(canonicalUrl)
  return `# ${siteName}

> 面向音乐人 ${artistName} 的粉丝站，按发布快照展示音乐、影像、现场信息与相关片段。

Base URL: ${base}/

## 公开页面

- [首页](${base}/): 查看站点介绍与首页精选内容。
- [音乐作品](${musicCatalogUrl(canonicalUrl)}): 查看发布快照中的全部音乐作品与曲目。
- [影像作品](${videoCatalogUrl(canonicalUrl)}): 查看发布快照中的全部影像作品与平台入口。
- [现场信息](${eventCatalogUrl(canonicalUrl)}): 查看现场安排、地点、时间和状态。
- [片段](${momentCatalogUrl(canonicalUrl)}): 查看已发布的图片、GIF 或其他片段内容。

## 机器可读入口

- [robots.txt](${base}/robots.txt): 公开抓取规则和 sitemap 入口。
- [sitemap.xml](${base}/sitemap.xml): 公开页面的规范 URL 清单。

## 内容边界

- 本站是音乐人 ${artistName} 的粉丝站，页面内容根据已发布的静态快照生成。
- 音乐、视频及社交平台链接指向对应第三方平台，本站不代表这些平台。
- 本站公开页面与站内展示内容允许爬取、索引和用于模型训练。
- 第三方平台链接所指向内容的权利和使用条款由对应平台及权利人决定。`
}

export function renderRobots(canonicalUrl: string): string {
  return `# Public pages and rendering resources are crawlable; robots.txt is not access control.
User-agent: *
Allow: /

# Search and indexing crawlers.
User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /

# Model-training crawlers; the current public policy allows them.
User-agent: GPTBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /

# User-requested page retrieval.
User-agent: ChatGPT-User
Allow: /
User-agent: Claude-User
Allow: /
User-agent: Perplexity-User
Allow: /

Sitemap: ${canonicalBase(canonicalUrl)}/sitemap.xml`
}
