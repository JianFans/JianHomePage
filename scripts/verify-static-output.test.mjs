import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, test } from 'node:test'
import {
  DEFAULT_INITIAL_SCRIPT_BUDGET,
  verifyStaticOutput,
} from './verify-static-output.mjs'

const temporaryDirectories = []

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map(directory => (
    rm(directory, { force: true, recursive: true })
  )))
})

async function createOutput({
  html = '<!doctype html><link rel="canonical" href="https://yujian.me"><script type="module" src="/_nuxt/app.js"></script>',
  music = '<!doctype html><link rel="canonical" href="https://yujian.me/music/"><script type="module" src="/_nuxt/app.js"></script>',
  script = 'console.log("static")',
  robots = 'User-agent: *\nAllow: /\n\nSitemap: https://yujian.me/sitemap.xml',
  sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://yujian.me</loc></url><url><loc>https://yujian.me/music/</loc></url><url><loc>https://yujian.me/video/</loc></url><url><loc>https://yujian.me/events/</loc></url><url><loc>https://yujian.me/moments/</loc></url></urlset>',
  llms = '# 遇健我\n\n- [首页](https://yujian.me)\n- [音乐](https://yujian.me/music/)\n- [影像](https://yujian.me/video/)\n- [现场](https://yujian.me/events/)\n- [片段](https://yujian.me/moments/)\n',
} = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'yujian-static-'))
  temporaryDirectories.push(directory)
  await mkdir(join(directory, '_nuxt'), { recursive: true })
  await mkdir(join(directory, 'music'))
  await mkdir(join(directory, 'video'))
  await mkdir(join(directory, 'events'))
  await mkdir(join(directory, 'moments'))
  await writeFile(join(directory, 'index.html'), html)
  await writeFile(join(directory, 'music', 'index.html'), music)
  await writeFile(join(directory, 'video', 'index.html'), music.replace('music/', 'video/'))
  await writeFile(join(directory, 'events', 'index.html'), music.replace('music/', 'events/'))
  await writeFile(join(directory, 'moments', 'index.html'), music.replace('music/', 'moments/'))
  await writeFile(join(directory, '_nuxt', 'app.js'), script)
  await writeFile(join(directory, 'robots.txt'), robots)
  await writeFile(join(directory, 'sitemap.xml'), sitemap)
  await writeFile(join(directory, 'llms.txt'), llms)
  return directory
}

test('拒绝缺少 index.html 的产物', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'yujian-static-'))
  temporaryDirectories.push(directory)

  await assert.rejects(
    verifyStaticOutput(directory),
    /index\.html/,
  )
})

test('拒绝首页引用不存在的本地静态资源', async () => {
  const directory = await createOutput({
    html: '<!doctype html><link rel="canonical" href="https://yujian.me"><script type="module" src="/_nuxt/missing.js"></script>',
  })

  await assert.rejects(
    verifyStaticOutput(directory),
    /_nuxt\/missing\.js/,
  )
})

test('拒绝缺少音乐目录 HTML 的产物', async () => {
  const directory = await createOutput()
  await unlink(join(directory, 'music', 'index.html'))
  await assert.rejects(verifyStaticOutput(directory), /music\/index\.html/)
})

test('拒绝缺少影像目录 HTML 的产物', async () => {
  const directory = await createOutput()
  await unlink(join(directory, 'video', 'index.html'))
  await assert.rejects(verifyStaticOutput(directory), /video\/index\.html/)
})

test('拒绝缺少现场目录 HTML 的产物', async () => {
  const directory = await createOutput()
  await unlink(join(directory, 'events', 'index.html'))
  await assert.rejects(verifyStaticOutput(directory), /events\/index\.html/)
})

test('拒绝缺少片段目录 HTML 的产物', async () => {
  const directory = await createOutput()
  await unlink(join(directory, 'moments', 'index.html'))
  await assert.rejects(verifyStaticOutput(directory), /moments\/index\.html/)
})

test('拒绝缺少 llms.txt 的产物', async () => {
  const directory = await createOutput()
  await unlink(join(directory, 'llms.txt'))
  await assert.rejects(verifyStaticOutput(directory), /llms\.txt/)
})

test('拒绝 HTML 回退伪装成 llms.txt 的产物', async () => {
  const directory = await createOutput({ llms: '<!doctype html><html></html>' })
  await assert.rejects(verifyStaticOutput(directory), /llms\.txt.*Markdown/)
})

test('拒绝 sitemap 引用非 canonical 页面', async () => {
  const directory = await createOutput({
    sitemap: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset><url><loc>https://yujian.me/temporary?preview=1</loc></url></urlset>',
  })
  await assert.rejects(verifyStaticOutput(directory), /sitemap\.xml 包含非 canonical/)
})

test('拒绝 llms.txt 链接到非 canonical 页面', async () => {
  const directory = await createOutput({
    llms: '# 遇健我\n\n- [预览](https://yujian.me/preview)\n',
  })
  await assert.rejects(verifyStaticOutput(directory), /llms\.txt 包含非 canonical/)
})

test('拒绝片段目录引用不存在的静态资源', async () => {
  const directory = await createOutput()
  await writeFile(join(directory, 'moments', 'index.html'), '<!doctype html><link rel="canonical" href="https://yujian.me/moments/"><script type="module" src="../_nuxt/moments.js"></script>')
  await assert.rejects(verifyStaticOutput(directory), /_nuxt\/moments\.js/)
})

test('拒绝现场目录引用不存在的静态资源', async () => {
  const directory = await createOutput()
  await writeFile(join(directory, 'events', 'index.html'), '<!doctype html><link rel="canonical" href="https://yujian.me/events/"><script type="module" src="../_nuxt/events.js"></script>')
  await assert.rejects(verifyStaticOutput(directory), /_nuxt\/events\.js/)
})

test('拒绝影像目录引用不存在的静态资源', async () => {
  const directory = await createOutput()
  await writeFile(join(directory, 'video', 'index.html'), '<!doctype html><link rel="canonical" href="https://yujian.me/video/"><script type="module" src="../_nuxt/video.js"></script>')
  await assert.rejects(verifyStaticOutput(directory), /_nuxt\/video\.js/)
})

test('拒绝音乐目录引用不存在的静态资源', async () => {
  const directory = await createOutput({
    music: '<!doctype html><link rel="canonical" href="https://yujian.me/music/"><script type="module" src="../_nuxt/music.js"></script>',
  })
  await assert.rejects(verifyStaticOutput(directory), /_nuxt\/music\.js/)
})

test('拒绝静态产物中的运行时内容 API 标记', async () => {
  const directory = await createOutput({
    script: 'fetch("/api/content/homepage")',
  })

  await assert.rejects(
    verifyStaticOutput(directory),
    /运行时内容 API.*_nuxt\/app\.js/,
  )
})

test('拒绝超过首屏脚本预算的产物', async () => {
  const directory = await createOutput({
    script: 'x'.repeat(DEFAULT_INITIAL_SCRIPT_BUDGET + 1),
  })

  await assert.rejects(
    verifyStaticOutput(directory),
    /首屏 JavaScript.*320 KiB/,
  )
})

test('接受包含发布必需文件且预算内的纯静态产物', async () => {
  const directory = await createOutput()

  const result = await verifyStaticOutput(directory)

  assert.equal(result.initialScriptBytes, 21)
  assert.equal(result.checkedReferences, 1)
})
