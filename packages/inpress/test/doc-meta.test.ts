import assert from 'node:assert/strict'
import test from 'node:test'
import type { DefaultTheme } from 'vitepress'
import {
  countDocWords,
  formatDocMetaDate,
  resolveDocMetaBreadcrumbs,
  resolveReadingTime
} from '../src/doc-meta'

const sidebar: DefaultTheme.Sidebar = [
  {
    text: 'Guide',
    base: '/guide/',
    items: [
      { text: 'Introduction', link: 'introduction' },
      { text: 'Configuration', link: 'configuration' }
    ]
  }
]

test('resolves the active sidebar trail into breadcrumbs', () => {
  assert.deepEqual(
    resolveDocMetaBreadcrumbs(sidebar, '/guide/introduction', 'Introduction'),
    [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Introduction', link: undefined }
    ]
  )
})

test('falls back to the page title when no sidebar item matches', () => {
  assert.deepEqual(
    resolveDocMetaBreadcrumbs(sidebar, '/standalone', 'Standalone'),
    [{ text: 'Standalone' }]
  )
})

test('does not match sidebar prefixes across a path segment boundary', () => {
  const mappedSidebar: DefaultTheme.Sidebar = {
    '/guide': [
      { text: 'Guide', link: '/guide' },
      { text: 'Wrong sidebar', link: '/guides' }
    ],
    '/': [{ text: 'All guides', link: '/guides' }]
  }

  assert.deepEqual(
    resolveDocMetaBreadcrumbs(mappedSidebar, '/guide', 'Page title fallback'),
    [{ text: 'Guide', link: undefined }]
  )
  assert.deepEqual(
    resolveDocMetaBreadcrumbs(mappedSidebar, '/guides', 'Page title fallback'),
    [{ text: 'All guides', link: undefined }]
  )
})

test('prefers the most specific sidebar prefix and applies its base', () => {
  const mappedSidebar: DefaultTheme.Sidebar = {
    '/guide/': [{ text: 'General setup', link: '/guide/advanced/setup' }],
    '/guide/advanced/': {
      base: '/guide/advanced/',
      items: [
        {
          text: 'Advanced',
          items: [{ text: 'Setup', link: 'setup' }]
        }
      ]
    }
  }

  assert.deepEqual(
    resolveDocMetaBreadcrumbs(mappedSidebar, '/guide/advanced/setup', 'Setup'),
    [
      { text: 'Advanced', link: '/guide/advanced/setup' },
      { text: 'Setup', link: undefined }
    ]
  )
})

test('prefers a nested sidebar even when only the broader prefix has a trailing slash', () => {
  const mappedSidebar: DefaultTheme.Sidebar = {
    '/guide/': [{ text: 'General setup', link: '/guide/advanced/setup' }],
    '/guide/advanced': [{ text: 'Advanced setup', link: '/guide/advanced/setup' }]
  }

  assert.deepEqual(
    resolveDocMetaBreadcrumbs(mappedSidebar, '/guide/advanced/setup', 'Setup'),
    [{ text: 'Advanced setup', link: undefined }]
  )
})

test('matches a mapped sidebar at its section root regardless of URL suffix', () => {
  const mappedSidebar: DefaultTheme.Sidebar = {
    '/guide/': [{ text: 'Guide overview', link: '/guide/index.html' }]
  }

  for (const path of ['/guide/', '/guide.html', '/guide?mode=basic#overview']) {
    assert.deepEqual(
      resolveDocMetaBreadcrumbs(mappedSidebar, path, 'Page title fallback'),
      [{ text: 'Guide overview', link: undefined }],
      path
    )
  }
})

test('preserves an explicit nested sidebar for an index route', () => {
  const mappedSidebar: DefaultTheme.Sidebar = {
    '/guide/': [{ text: 'Guide overview', link: '/guide/index.html' }],
    '/guide/index/': [{ text: 'Guide index', link: '/guide/index' }]
  }

  assert.deepEqual(
    resolveDocMetaBreadcrumbs(mappedSidebar, '/guide/index', 'Page title fallback'),
    [{ text: 'Guide index', link: undefined }]
  )
})

test('joins sidebar bases that omit a trailing slash', () => {
  const sidebarWithoutTrailingSlash: DefaultTheme.Sidebar = [
    {
      text: 'Guide',
      base: '/guide',
      items: [{ text: 'Introduction', link: 'introduction' }]
    }
  ]

  assert.deepEqual(
    resolveDocMetaBreadcrumbs(
      sidebarWithoutTrailingSlash,
      '/guide/introduction',
      'Introduction'
    ),
    [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Introduction', link: undefined }
    ]
  )
})

test('preserves non-HTTP URL schemes in parent breadcrumb links', () => {
  const contactSidebar: DefaultTheme.Sidebar = [
    {
      text: 'Contact',
      items: [
        { text: 'Email', link: 'mailto:hello@example.com' },
        { text: 'About', link: '/about' }
      ]
    }
  ]

  assert.deepEqual(
    resolveDocMetaBreadcrumbs(contactSidebar, '/about', 'About'),
    [
      { text: 'Contact', link: 'mailto:hello@example.com' },
      { text: 'About', link: undefined }
    ]
  )
})

test('matches clean paths against VitePress index output URLs', () => {
  const indexSidebar: DefaultTheme.Sidebar = [
    { text: 'Guide', link: '/guide/index.html' }
  ]
  const cleanIndexSidebar: DefaultTheme.Sidebar = [
    { text: 'Guide', link: '/guide/index' }
  ]

  assert.deepEqual(resolveDocMetaBreadcrumbs(indexSidebar, '/guide/', 'Guide'), [
    { text: 'Guide', link: undefined }
  ])
  assert.deepEqual(
    resolveDocMetaBreadcrumbs(cleanIndexSidebar, '/guide/', 'Guide'),
    [{ text: 'Guide', link: undefined }]
  )
})

test('matches HTML sidebar links with queries and fragments to clean page paths', () => {
  const linkedSidebar: DefaultTheme.Sidebar = [
    {
      text: 'Guide',
      base: '/guide/',
      items: [
        { text: 'Configuration', link: 'configuration.html?mode=advanced#options' }
      ]
    }
  ]

  for (const path of [
    '/guide/configuration',
    '/guide/configuration.html',
    '/guide/configuration/?mode=basic#overview'
  ]) {
    assert.deepEqual(
      resolveDocMetaBreadcrumbs(linkedSidebar, path, 'Page title fallback'),
      [
        { text: 'Guide', link: '/guide/configuration.html?mode=advanced#options' },
        { text: 'Configuration', link: undefined }
      ],
      path
    )
  }
})

test('counts Latin words and CJK characters', () => {
  assert.equal(countDocWords('Build clear docs with InPress.'), 5)
  assert.equal(countDocWords("It's a state-of-the-art theme."), 4)
  assert.equal(countDocWords('It’s a non‑breaking hyphen.'), 4)
  assert.equal(countDocWords('清晰文档'), 4)
  assert.equal(countDocWords('한글 문서'), 4)
  assert.equal(countDocWords('InPress 构建 docs'), 4)
  assert.equal(countDocWords('हिन्दी दस्तावेज़'), 2)
})

test('does not count empty content, punctuation, emoji, or standalone combining marks', () => {
  for (const text of ['', ' \t\r\n ', '... — !!!', '😀 🚀 🎉', '\u0301\u0308']) {
    assert.equal(countDocWords(text), 0, JSON.stringify(text))
  }
})

test('counts composed and decomposed accented words consistently', () => {
  const text = 'Café déjà vu résumé'

  assert.equal(countDocWords(text), 4)
  assert.equal(countDocWords(text.normalize('NFD')), 4)
})

test('calculates stable reading times and formats dates', () => {
  assert.equal(resolveReadingTime(891), 4.1)
  assert.equal(resolveReadingTime(1), 0.1)
  assert.equal(resolveReadingTime(Number.NaN), 0)
  assert.equal(resolveReadingTime(Number.POSITIVE_INFINITY), 0)
  assert.equal(formatDocMetaDate('2025-03-05 23:59:25'), '2025-03-05 23:59:25')
  assert.equal(
    formatDocMetaDate(
      Date.parse('2026-07-18T14:35:41Z'),
      'en-US',
      { dateStyle: 'medium', timeStyle: 'medium', timeZone: 'Asia/Shanghai' }
    ),
    'Jul 18, 2026, 10:35:41 PM'
  )
  assert.equal(
    formatDocMetaDate(
      Date.parse('2026-07-18T14:35:41Z'),
      'zh-CN',
      { dateStyle: 'medium', timeStyle: 'medium', timeZone: 'Asia/Shanghai' }
    ),
    '2026年7月18日 22:35:41'
  )
  assert.equal(
    formatDocMetaDate(
      Date.parse('2026-07-18T14:35:41Z'),
      'en-GB',
      {
        dateStyle: 'long',
        timeStyle: 'short',
        hourCycle: 'h23',
        timeZone: 'Asia/Shanghai',
        forceLocale: true
      }
    ),
    '18 July 2026 at 22:35'
  )
})

test('returns zero reading time for empty or negative word counts', () => {
  for (const wordCount of [0, -1, -220, Number.NEGATIVE_INFINITY]) {
    for (const speed of [100, 0, Number.NaN]) {
      assert.equal(
        resolveReadingTime(wordCount, speed),
        0,
        `wordCount: ${wordCount}, readingSpeed: ${speed}`
      )
    }
  }
})

test('keeps positive reading times above zero and rounds to the nearest tenth', () => {
  const cases = [
    [1, 0.1],
    [14, 0.1],
    [15, 0.2],
    [24, 0.2],
    [25, 0.3]
  ]

  for (const [wordCount, expected] of cases) {
    assert.equal(
      resolveReadingTime(wordCount, 100),
      expected,
      `wordCount: ${wordCount}`
    )
  }
})

test('falls back to the default reading speed only for invalid speeds', () => {
  for (const speed of [
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY
  ]) {
    assert.equal(resolveReadingTime(440, speed), 2, `readingSpeed: ${speed}`)
  }

  assert.equal(resolveReadingTime(440, 110), 4)
})

test('formats epoch zero and rejects invalid or out-of-range numeric dates', () => {
  assert.equal(
    formatDocMetaDate(0, 'en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'UTC'
    }),
    '01/01/1970'
  )

  for (const value of [
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER,
    Number.MIN_SAFE_INTEGER
  ]) {
    assert.equal(formatDocMetaDate(value), undefined, `date: ${value}`)
  }
})

test('rejects invalid date formatting options without breaking rendering', () => {
  const timestamp = Date.parse('2026-07-18T14:35:41Z')

  assert.equal(formatDocMetaDate(timestamp, 'not_a_locale'), undefined)
  assert.equal(
    formatDocMetaDate(timestamp, 'en-US', { timeZone: 'Not/A_Time_Zone' }),
    undefined
  )
})
