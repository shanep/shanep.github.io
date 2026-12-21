import { defineConfig, type DefaultTheme } from 'vitepress'
import footnote from 'markdown-it-footnote'
import container from 'markdown-it-container'
import { existsSync, globSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bundledThemes, type ThemeRegistration } from 'shiki'
import { cvPdf } from './cv-pdf'
import { inlineCriticalCss } from './critical'
import { checkFrontmatterLinks, collectFrontmatterLinks } from './frontmatter-links'
import { imageDimensions, optimizeImages } from './images'
import { unwrapMath } from './math'

// WCAG AAA (1.4.6) asks for 7:1 text contrast, and even GitHub's
// high-contrast code themes put some tokens under it (light comments are
// 4.7:1). This takes a bundled theme and moves each token color toward black
// (light) or white (dark), in small steps, until it clears 7:1 against the
// code block and a highlighted line in it. Colors already past 7:1 stay as
// they are.
type RGB = [number, number, number]
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB
const luminance = (c: RGB): number => {
  const [r, g, b] = c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: RGB, b: RGB): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
async function aaaTheme(name: 'github-light-high-contrast' | 'github-dark-high-contrast', backgrounds: string[]): Promise<ThemeRegistration> {
  const theme = structuredClone((await bundledThemes[name]()).default) as ThemeRegistration
  const toward: RGB = theme.type === 'dark' ? [255, 255, 255] : [0, 0, 0]
  const bgs = backgrounds.map(hex)
  const fix = (color: string): string => {
    if (!/^#[0-9a-f]{6}$/i.test(color)) return color
    let c = hex(color)
    for (let k = 0.02; bgs.some((b) => contrast(c, b) < 7.05) && k <= 1; k += 0.02) {
      c = hex(color).map((v, i) => Math.round(v + (toward[i] - v) * k)) as RGB
    }
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
  }
  for (const rule of theme.tokenColors ?? []) {
    if (rule.settings?.foreground) rule.settings.foreground = fix(rule.settings.foreground)
  }
  if (theme.colors?.['editor.foreground']) theme.colors['editor.foreground'] = fix(theme.colors['editor.foreground'])
  return theme
}
// The code block background (--vp-c-bg-alt) and a highlighted line on it.
const codeLight = await aaaTheme('github-light-high-contrast', ['#edf1f6', '#dae1ea'])
const codeDark = await aaaTheme('github-dark-high-contrast', ['#0a111a', '#1a2532'])

// Course files carry `draft: true` in their frontmatter while they are being
// written. `edutools` reads the same flag to keep them out of Canvas; here it
// keeps them off the website, so a draft is invisible in both places at once.
//
// Excluded pages are real dead links, and ignoreDeadLinks is false on purpose,
// so a draft that is still linked from an index page fails the build. That is
// the intended behavior: it is the reminder to unlink it.
//
// The match starts at the top of the file and stops at the closing `---`, so a
// `draft: true` line further down (after a horizontal rule, say) is just text.
function draftPages(): string[] {
  const root = join(import.meta.dirname, '..')
  return globSync('**/*.md', { cwd: root })
    .filter((rel) => /^---\r?\n(?:(?!---\r?\n)[^\n]*\n)*?draft[ \t]*:[ \t]*(true|yes|on)[ \t]*\r?\n/i
      .test(readFileSync(join(root, rel), 'utf-8')))
    .sort()
}

// VitePress skips its dead-link check for links ending in an extension it
// recognizes as a downloadable file (pdf, png, csv and about seventy others)
// and treats everything else as a page route. CS331 hands out Python scripts,
// a C file and two log files from docs/public/cs331/data/, so without this
// every link to one of them is reported as a dead page. VITE_EXTRA_EXTENSIONS
// is the documented way to extend that list; it has to be set before the first
// link is resolved, which is why it sits here rather than in the config object.
//
// This exempts those links from the check rather than validating them, exactly
// as VitePress already does for the PDFs under docs/public/cs425/. A typo in a
// `.py` link will not fail the build.
//
// ignoreDeadLinks stays false: drafts must still break the build when linked.
process.env.VITE_EXTRA_EXTENSIONS = 'py,c,log'

const drafts = draftPages()
if (drafts.length > 0) {
  console.log(`vitepress: skipping ${drafts.length} draft page(s): ${drafts.join(', ')}`)
}

// A quiz bank is the question and its answer in one file: `edutools push` reads
// both and builds the Canvas quiz from them. The website gets the questions and
// never the answers, so a student can see what a quiz covers while the key stays
// in Canvas.
//
// An answer is a paragraph opening with `*Answer:*`, `*Accepted answers:*` or
// `*Accepted answer:*` (the last two list the alternatives a short-answer item
// takes). The rationale wraps over as many lines as it needs, so the rule drops
// from that line to the blank line that ends the paragraph. The
// `## Canvas import notes` section, which says which items are multiple-answer,
// is already removed by INSTRUCTOR_MARKER below.
//
// Marking the files `draft: true` instead would also keep them out of Canvas,
// which is the one place they have to reach.
const ANSWER_OPENERS = ['*Answer:*', '*Accepted answers:*', '*Accepted answer:*']

function stripQuizAnswers(src: string): string {
  if (!ANSWER_OPENERS.some((opener) => src.includes(opener))) return src
  const kept: string[] = []
  let inAnswer = false
  for (const line of src.split('\n')) {
    if (inAnswer) {
      if (line.trim() !== '') continue
      inAnswer = false
    } else if (ANSWER_OPENERS.some((opener) => line.startsWith(opener))) {
      inAnswer = true
      continue
    }
    kept.push(line)
  }
  return kept.join('\n')
}

// A course file can carry a section written for whoever is teaching it rather
// than for the class. `edutools` already drops those before pushing to Canvas;
// without the same rule here they stayed on the public website, which is the
// one place they must not be.
//
// Deliberately the same rule as `stripInstructorSections` in edutools (packages/core/src/publish.ts):
// split the file into `## ` sections and drop any whose body carries the marker
// line, so the heading can be called anything and one marker hides a section in
// both places. Keep the two in step if either changes.
const INSTRUCTOR_MARKER = 'Instructor note, not shown to students'

function stripInstructorSections(src: string): string {
  if (!src.includes(INSTRUCTOR_MARKER)) return src
  return src
    .split(/^(?=## )/m)
    .filter((block) => !block.includes(INSTRUCTOR_MARKER))
    .join('')
}

// Course textbooks sit in docs/<course>/docs/ and reach students through Canvas.
// The site only serves files from docs/public/, so on the website a link to one
// is a 404 that the dead-link check never sees (VitePress skips .pdf links), and
// it points at the publisher's free copy instead. Canvas still gets the uploaded
// file: edutools reads the markdown, not this config.
const TEXTBOOK_URLS: Record<string, string> = {
  'CyBOK_v1.2.0.pdf': 'https://www.cybok.org/wp-content/uploads/CyBOK_v1.2.0.pdf',
}

function publicTextbookUrl(href: string): string | undefined {
  const match = /(?:^|\/)docs\/([^/#?]+\.pdf)(#.*)?$/.exec(href)
  if (!match) return undefined
  const url = TEXTBOOK_URLS[match[1]]
  return url === undefined ? undefined : url + (match[2] ?? '')
}

// A course diagram is a .svg that `npm run diagrams:export` draws from a spec,
// light only, because Canvas shows it as an image. On the site an image can't
// see the dark mode toggle, so a paragraph holding only such an image is drawn
// inline instead, from the same spec, by WorkflowDiagram. The renderer marks
// every svg it writes with data-diagram, and the key is the file's path from the
// repo root, the same key as the `files` map in the course's diagrams.ts.
// Canvas still gets the .svg: edutools reads the markdown, not this config.
const repoRoot = join(import.meta.dirname, '../..')

function courseDiagramKey(pagePath: string, src: string): string | undefined {
  if (!src.endsWith('.svg') || /^[a-z]+:|^\//i.test(src)) return undefined
  const file = join(dirname(pagePath), src)
  if (!existsSync(file)) return undefined
  const real = realpathSync(file)
  if (!readFileSync(real, 'utf-8').includes('data-diagram=')) return undefined
  return relative(repoRoot, real)
}

declare module 'vitepress' {
  namespace DefaultTheme {
    interface Config {
      officeHoursUrl?: string
    }
  }
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Shane K. Panter",
  // Open in dark mode, the theme's home look. The switch still offers light.
  appearance: 'dark',
  description: "Shane's Personal Site",
  ignoreDeadLinks: false,
  // Instructor-only pages, shared by every course from shared/instructor-resources/
  // through a symlink in each course directory. They go to Canvas, never to the site.
  srcExclude: [...drafts, '**/instructor-resources/**'],
  markdown: {
    // GitHub's high-contrast themes, adjusted to 7:1 by aaaTheme above.
    theme: { light: codeLight, dark: codeDark },
    // External links open in the same tab. A new tab is a change of context the
    // reader did not ask for (WCAG AAA 3.2.5), and the back button stops
    // working.
    externalLinks: { target: '_self', rel: 'noreferrer' },
    image: { lazyLoading: true },
    // TeX in $...$ and $$...$$, drawn by MathJax as SVG at build time. The CyBOK
    // chapters need it.
    math: true,
    config: (md) => {
        unwrapMath(md)
        // Runs on the raw markdown, before anything is parsed, so the section
        // never reaches the page, the outline, or the search index.
        md.core.ruler.before('normalize', 'strip_instructor_sections', (state: any) => {
          state.src = stripQuizAnswers(stripInstructorSections(state.src))
        })
        md.core.ruler.after('inline', 'public_textbook_links', (state: any) => {
          for (const block of state.tokens) {
            for (const token of block.children ?? []) {
              if (token.type !== 'link_open') continue
              const url = publicTextbookUrl(token.attrGet('href') ?? '')
              if (url) token.attrSet('href', url)
            }
          }
        })
        md.core.ruler.after('inline', 'course_diagrams', (state: any) => {
          const tokens = state.tokens
          for (let i = 1; i < tokens.length - 1; i++) {
            const children = tokens[i].children ?? []
            if (tokens[i - 1].type !== 'paragraph_open' || children.length !== 1 || children[0].type !== 'image') continue
            const key = courseDiagramKey(state.env.path, children[0].attrGet('src') ?? '')
            if (!key) continue
            const block = new state.Token('html_block', '', 0)
            block.content = `<WorkflowDiagram file="${key}" />\n`
            tokens.splice(i - 1, 3, block)
          }
        })
        md.use(footnote)
        md.use(imageDimensions)
        md.use(container, 'cols', {
          render: (tokens: any[], idx: number) =>
            tokens[idx].nesting === 1 ? '<div class="cols">\n' : '</div>\n'
        })
        md.use(container, 'col', {
          render: (tokens: any[], idx: number) =>
            tokens[idx].nesting === 1 ? '<div class="col">\n' : '</div>\n'
        })
    }
  },
  cleanUrls: true,
  transformPageData: (pageData) => {
    collectFrontmatterLinks(pageData.relativePath, pageData.frontmatter)
  },
  buildEnd: async (site) => {
    checkFrontmatterLinks(site.outDir)
    await optimizeImages(site.outDir)
    await inlineCriticalCss(site.outDir)
  },
  // Lets search engines, and site-wide audits like Unlighthouse, find every page.
  sitemap: { hostname: 'https://shanepanter.com' },
  // Without an icon link, browsers ask for /favicon.ico, which does not exist.
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    // The fallback for Inter that style.css names. It is here rather than in
    // style.css because the page paints before that sheet loads (critical.ts).
    // Bold Arial is closer to Inter's semibold than regular Arial is to Inter,
    // so it gets its own face and scale. At 102.1% the home page buttons wrap
    // the same way in both fonts.
    ['style', {}, "@font-face{font-family:'Inter fallback';src:local('Arial'),local('Arimo'),local('Liberation Sans');size-adjust:105.7%}"
      + "@font-face{font-family:'Inter fallback';src:local('Arial Bold'),local('Arial-BoldMT'),local('Arimo Bold'),local('Liberation Sans Bold');font-weight:600 900;size-adjust:102.1%}"],
  ],
  vite: {
    plugins: [cvPdf()],
    resolve: {
      // A course links shared/course-resources/ in with a symlink. Vite follows
      // symlinks to the real file by default, which gives those pages a path
      // outside the course (../shared/...), so they lose the course sidebar
      // and the edit link pattern below never matches them.
      preserveSymlinks: true,
      // Three default theme components replaced with fixed copies for WCAG 2.2.
      // Each file says what it changes and when it can go.
      alias: [
        {
          find: /^.*\/VPSidebarItem\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/VPSidebarItem.vue', import.meta.url)),
        },
        {
          find: /^.*\/VPNavBarSearchButton\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/VPNavBarSearchButton.vue', import.meta.url)),
        },
        {
          find: /^.*\/VPDocFooter\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/VPDocFooter.vue', import.meta.url)),
        },
      ],
    },
    build: {
      // The 1.6 MB chunk is the local search index, which loads only when someone opens search.
      chunkSizeWarningLimit: 2000,
    },
  },

  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' },
    ],
    lastUpdated: {
      text: 'Updated at',
      formatOptions: {
        dateStyle: 'full',
        timeStyle: 'medium'
      }
    },
    search: {
      provider: 'local'
    },

    officeHoursUrl: 'https://calendar.app.google/3NEb1xLYYwZRejY18',

    // GitHub cannot edit a file through a symlinked directory, so the pages a
    // course links in from shared/course-resources/ point at the real file.
    editLink: {
      pattern: ({ filePath }) => {
        const shared = /^[^/]+\/(course-resources\/.+)$/.exec(filePath)
        const path = shared ? `shared/${shared[1]}` : `docs/${filePath}`
        return `https://github.com/shanep/shanep.github.io/edit/master/${path}`
      },
      // The theme always opens this link in a new tab, so it says so up front
      // (WCAG AAA 3.2.5). The GitHub icon below does the same in its name.
      text: 'Edit this page on GitHub (opens in a new tab)'
    },

    sidebar: {
      '/cs331/': { base: '/cs331/', items: cs331() },
      '/cs408/': { base: '/cs408/', items: cs408() },
      '/cs425/': { base: '/cs425/', items: cs425() },
      '/cs452/': { base: '/cs452/', items: cs452() },
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/shanep', ariaLabel: 'GitHub (opens in a new tab)' }
    ],
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2023-present Shane K. Panter'
    },
  }
});

function cs331(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: 'CS331',
      items: [
        { text: 'Course Home',            link: 'index' },
        { text: 'Syllabus',               link: 'syllabus' },
        { text: 'Schedule',               link: 'schedule/index' },
        { text: 'Instructor Information', link: 'instructor' },
        { text: 'Objectives',             link: 'objectives' },
        { text: 'Resources',              link: 'resources' },
        { text: 'Data Files',             link: 'data/index' },
      ]
    },
    {
      text: 'Getting Started',
      collapsed: false,
      items: [
        { text: 'Getting Started Overview',    link: 'getting-started' },
        { text: '0.01 Communicating Online',   link: 'communicating' },
      ]
    },
    {
      text: 'Course Resources',
      collapsed: true,
      items: [
        { text: 'Canvas Resources',           link: 'course-resources/canvas-resources' },
        { text: 'Online Success Resources',   link: 'course-resources/online-success-resources' },
        { text: 'Technology Support',         link: 'course-resources/technology-support' },
        { text: 'Course Questions',           link: 'course-resources/course-questions' },
      ]
    },
    {
      text: 'CyBOK Textbook',
      collapsed: true,
      items: [
        { text: 'About These Chapters', link: 'cybok/index' },
        { text: '1. Introduction', link: 'cybok/01-introduction' },
        { text: '2. Risk Management & Governance', link: 'cybok/02-risk-management-and-governance' },
        { text: '3. Law & Regulation, Part 1', link: 'cybok/03-law-and-regulation' },
        { text: '3. Law & Regulation, Part 2', link: 'cybok/03-law-and-regulation-part-2' },
        { text: '4. Human Factors', link: 'cybok/04-human-factors' },
        { text: '5. Privacy & Online Rights', link: 'cybok/05-privacy-and-online-rights' },
        { text: '6. Malware & Attack Technologies', link: 'cybok/06-malware-and-attack-technologies' },
        { text: '7. Adversarial Behaviours', link: 'cybok/07-adversarial-behaviours' },
        { text: '8. Security Operations & Incident Management', link: 'cybok/08-security-operations-and-incident-management' },
        { text: '10. Cryptography', link: 'cybok/10-cryptography' },
        { text: '14. Authentication, Authorisation & Accountability', link: 'cybok/14-authentication-authorisation-and-accountability' },
        { text: '15. Software Security', link: 'cybok/15-software-security' },
        { text: '16. Web & Mobile Security', link: 'cybok/16-web-and-mobile-security' },
        { text: '17. Secure Software Lifecycle', link: 'cybok/17-secure-software-lifecycle' },
        { text: '18. Applied Cryptography', link: 'cybok/18-applied-cryptography' },
        { text: '19. Network Security', link: 'cybok/19-network-security' },
      ]
    },
    {
      text: 'Weekly Modules',
      collapsed: false,
      items: [
        { text: '1. What is Cyber Security?', link: 'notes/week-01-overview', collapsed: true, items: [{ text: '1.01 Readings and Notes', link: 'notes/week-01-what-is-cyber-security' }] },
        { text: '2. Principles and Human Factors', link: 'notes/week-02-overview', collapsed: true, items: [{ text: '2.01 Readings and Notes', link: 'notes/week-02-security-principles-and-human-factors' }] },
        { text: '3. Law, Ethics, and Privacy', link: 'notes/week-03-overview', collapsed: true, items: [{ text: '3.01 Readings and Notes', link: 'notes/week-03-law-ethics-and-privacy' }] },
        { text: '4. Risk and Threat Modeling', link: 'notes/week-04-overview', collapsed: true, items: [{ text: '4.01 Readings and Notes', link: 'notes/week-04-risk-and-threat-modeling' }] },
        { text: '5. Authentication and Credentials', link: 'notes/week-05-overview', collapsed: true, items: [{ text: '5.01 Readings and Notes', link: 'notes/week-05-authentication-and-credentials' }] },
        { text: '6. Authorization and Access', link: 'notes/week-06-overview', collapsed: true, items: [{ text: '6.01 Readings and Notes', link: 'notes/week-06-authorisation-and-access-control' }] },
        { text: '7. Symmetric Cryptography', link: 'notes/week-07-overview', collapsed: true, items: [{ text: '7.01 Readings and Notes', link: 'notes/week-07-symmetric-cryptography' }] },
        { text: '8. Public-Key Cryptography', link: 'notes/week-08-overview', collapsed: true, items: [{ text: '8.01 Readings and Notes', link: 'notes/week-08-public-key-cryptography' }] },
        { text: '9. Review and Catch-Up', link: 'notes/week-09-overview', collapsed: true, items: [{ text: '9.01 Readings and Notes', link: 'notes/week-09-review-and-catch-up' }] },
        { text: '10. Keys, Certificates, and PKI', link: 'notes/week-10-overview', collapsed: true, items: [{ text: '10.01 Readings and Notes', link: 'notes/week-10-keys-certificates-and-pki' }] },
        { text: '11. Network Security', link: 'notes/week-11-overview', collapsed: true, items: [{ text: '11.01 Readings and Notes', link: 'notes/week-11-network-security' }] },
        { text: '12. Malware and Adversaries', link: 'notes/week-12-overview', collapsed: true, items: [{ text: '12.01 Readings and Notes', link: 'notes/week-12-malware-and-adversarial-behaviours' }] },
        { text: '13. Software Security', link: 'notes/week-13-overview', collapsed: true, items: [{ text: '13.01 Readings and Notes', link: 'notes/week-13-software-security-and-assurance' }] },
        { text: '14. Web Security and Injection', link: 'notes/week-14-overview', collapsed: true, items: [{ text: '14.01 Readings and Notes', link: 'notes/week-14-web-security-and-injection' }] },
        { text: '15. Security Operations', link: 'notes/week-15-overview', collapsed: true, items: [{ text: '15.01 Readings and Notes', link: 'notes/week-15-security-operations-and-incident-response' }] },
      ]
    },
    {
      text: 'Labs',
      collapsed: false,
      items: [
        { text: 'Lab 0 - Course Setup',              link: 'assignments/lab-00-course-setup' },
        { text: 'Lab 1 - Principles Audit',          link: 'assignments/lab-01-security-principles-audit' },
        { text: 'Lab 2 - Threat Model',              link: 'assignments/lab-02-threat-model' },
        { text: 'Lab 3 - Access Control Matrix',     link: 'assignments/lab-03-access-control-matrix' },
        { text: 'Lab 4 - Symmetric Encryption',      link: 'assignments/lab-04-symmetric-encryption' },
        { text: 'Lab 5 - Hashing and Signatures',    link: 'assignments/lab-05-hashing-and-signatures' },
        { text: 'Lab 6 - Certificates and TLS',      link: 'assignments/lab-06-certificates-and-tls' },
        { text: 'Lab 7 - Malware Triage',            link: 'assignments/lab-07-malware-triage' },
        { text: 'Lab 8 - Memory Safety',             link: 'assignments/lab-08-memory-safety-and-assurance' },
        { text: 'Lab 9 - SQL Injection',             link: 'assignments/lab-09-sql-injection' },
        { text: 'Lab 10 - Log Analysis',             link: 'assignments/lab-10-log-analysis-and-incident-memo' },
      ]
    },
    {
      text: 'Discussions',
      collapsed: true,
      items: [
        { text: 'D1 - Introductions',        link: 'discussions/d01-introductions-and-security-mindset' },
        { text: 'D2 - Ethics and Privacy',   link: 'discussions/d02-ethics-and-privacy-case' },
        { text: 'D3 - Authentication Policy', link: 'discussions/d03-authentication-policy-critique' },
        { text: 'D4 - Security in the News', link: 'discussions/d04-network-security-in-the-news' },
        { text: 'D5 - A Current Failure',    link: 'discussions/d05-current-security-failure' },
        { text: 'D6 - Final Reflection',     link: 'discussions/d06-final-reflection' },
      ]
    }
  ]
}

function cs408(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: 'CS408',
      items: [
        { text: 'Course Home',            link: 'index' },
        { text: 'Syllabus',               link: 'syllabus' },
        { text: 'Schedule',               link: 'schedule/index' },
        { text: 'Getting Started',        link: 'getting-started' },
        { text: 'Instructor Information', link: 'instructor' },
      ]
    },
    {
      text: 'Course Resources',
      collapsed: true,
      items: [
        { text: 'Canvas Resources',           link: 'course-resources/canvas-resources' },
        { text: 'Online Success Resources',   link: 'course-resources/online-success-resources' },
        { text: 'Technology Support',         link: 'course-resources/technology-support' },
      ]
    },
    {
      text: 'Readings',
      collapsed: false,
      items: [
        { text: '01.01 README - Introduction',        link: 'notes/01-01-readme-introduction' },
        { text: '01.06 AI Class Policy',              link: 'notes/01-06-ai-class-policy' },
        { text: '01.07 CS208 HTML',                   link: 'notes/01-07-cs208-html' },
        { text: '01.08 CS208 CSS and Accessibility',  link: 'notes/01-08-cs208-css-and-accessibility' },
        { text: '02.01 CS208 JavaScript',             link: 'notes/02-01-cs208-javascript' },
        { text: '03.00 README',                       link: 'notes/03-00-readme' },
        { text: '08.00 README',                       link: 'notes/08-00-readme' },
        { text: 'Checkpoint Example Post',            link: 'notes/final-project-checkpoint-example-post' },
      ]
    },
    {
      text: 'Labs',
      collapsed: false,
      items: [
        { text: '01.09 Lab 1 - Developer Setup',          link: 'assignments/01-09-lab-1-developer-setup' },
        { text: '02.04 Lab 2 - HTML and Accessibility',   link: 'assignments/02-04-lab-2-html-and-accessibility' },
        { text: '03.02 Lab 3 - CSS and Layout',           link: 'assignments/03-02-lab-3-css-and-layout' },
        { text: '04.02 Lab 4 - JavaScript Objects',       link: 'assignments/04-02-lab-4-javascript-objects' },
        { text: '05.02 Lab 5 - Async JavaScript and Fetch', link: 'assignments/05-02-lab-5-async-javascript-and-fetch' },
      ]
    },
    {
      text: 'Assignments',
      collapsed: false,
      items: [
        { text: '01.05 Canvas Profile',               link: 'assignments/01-05-personalize-your-canvas-profile' },
        { text: '02.02 Database Lab',                 link: 'assignments/02-02-database-lab' },
        { text: '04.01 Mini-Lab Warmup',              link: 'assignments/04-01-mini-lab-warmup' },
        { text: '05.01 Project Specification',        link: 'assignments/05-01-project-specification' },
        { text: '06.02 Specification Final Draft',    link: 'assignments/06-02-project-specification' },
        { text: '07.01 Setup',                        link: 'assignments/07-01-setup' },
        { text: '07.02 EC2 and Project Configuration', link: 'assignments/07-02-ec2-and-project-configuration' },
        { text: '16.02 Student Evaluation',           link: 'assignments/16-02-end-of-semester-student-evaluation' },
        { text: '16.03 Typos, Bugs, and Improvements', link: 'assignments/16-03-finding-typos-bugs-and-improvements' },
        { text: "16.04 Krascha's Verdict",           link: 'assignments/16-04-krascha' },
      ]
    },
    {
      text: 'Discussions',
      collapsed: true,
      items: [
        { text: '01.03 Class Introductions',          link: 'discussions/01-03-class-introductions' },
        { text: '01.04 AI and Job Security',          link: 'discussions/01-04-ai-web-development-and-job-security' },
        { text: '03.01 Tech Stack Survey',            link: 'discussions/03-01-tech-stack-survey' },
        { text: '06.01 Specification Peer Review',    link: 'discussions/06-01-project-specification-peer-review' },
        { text: '08.01 Checkpoint 1',                 link: 'discussions/08-01-final-project-checkpoint-1' },
        { text: '09.01 Checkpoint 2',                 link: 'discussions/09-01-final-project-checkpoint-2' },
        { text: '10.01 Checkpoint 3',                 link: 'discussions/10-01-final-project-checkpoint-3' },
        { text: '11.01 Checkpoint 4',                 link: 'discussions/11-01-final-project-checkpoint-4' },
        { text: '12.01 Checkpoint 5',                 link: 'discussions/12-01-final-project-checkpoint-5' },
        { text: '13.01 Checkpoint 6',                 link: 'discussions/13-01-final-project-checkpoint-6' },
        { text: '14.01 Checkpoint 7',                 link: 'discussions/14-01-final-project-checkpoint-7' },
        { text: '16.01 Project Showcase',             link: 'discussions/16-01-project-showcase' },
        { text: 'Course Questions',                   link: 'discussions/course-questions' },
      ]
    },
    {
      text: 'Quizzes',
      collapsed: true,
      items: [
        { text: '01.02 Syllabus Quiz',                link: 'quizzes/01-02-syllabus-quiz' },
        { text: '02.03 CS208 Review Practice Quiz',   link: 'quizzes/02-03-cs208-review-practice-quiz' },
        { text: '08.00 Exam',                         link: 'quizzes/08-00-exam' },
      ]
    }
  ]
}
function cs425(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: 'CS425',
      items: [
        { text: 'Syllabus',     link: 'index' },
        { text: 'Schedule',     link: 'schedule/index' },
        { text: 'Objectives',   link: 'objectives' },
        { text: 'Resources',    link: 'resources' },
        { text: 'Glossary',     link: 'glossary' },
        { text: 'Projects',     link: 'assignments/index' },
        { text: 'Activities',   link: 'activities/index' },
      ]
    },
    {
      text: 'Lecture Notes',
      collapsed: false,
      items: [
        { text: 'Course Introduction',              link: 'notes/course-introduction' },
        { text: '1. Networks and the Internet',     link: 'notes/ch01-internet' },
        { text: '2. The Application Layer',         link: 'notes/ch02-application' },
        { text: '3. The Transport Layer',           link: 'notes/ch03-transport' },
        { text: '4. Network Layer: Data Plane',     link: 'notes/ch04-network-data' },
        { text: '5. Network Layer: Control Plane',  link: 'notes/ch05-network-control' },
        { text: '6. The Link Layer and LANs',       link: 'notes/ch06-link' },
        { text: '7. Wireless and Mobile Networks',  link: 'notes/ch07-wireless' },
        { text: '8. Network Security',              link: 'notes/ch08-security' },
      ]
    },
    {
      text: 'In Class Activities',
      collapsed: false,
      items: [
        { text: 'A1 - Speaking the App Layer',      link: 'activities/a1-application-layer' },
        { text: 'A1 Slides',                        link: 'activities/slides-a1' },
        { text: 'A2 - Stop Typing Your Password',   link: 'activities/a2-stop-typing-your-password' },
        { text: 'A2 Slides',                        link: 'activities/slides-a2' },
        { text: 'A3 - Transport with Claude Code',  link: 'activities/a3-claude-transport' },
        { text: 'A3 Slides',                        link: 'activities/slides-a3' },
        { text: 'A4 - Where Does It Go?',           link: 'activities/a4-where-does-it-go' },
        { text: 'A4 Slides',                        link: 'activities/slides-a4' },
        { text: 'A5 - Errors on Purpose',           link: 'activities/a5-errors-on-purpose' },
        { text: 'A5 Slides',                        link: 'activities/slides-a5' },
        { text: 'A6 - Who Carries Your Packets?',   link: 'activities/a6-who-carries-your-packets' },
        { text: 'A6 Slides',                        link: 'activities/slides-a6' },
        { text: 'A7 - One Hop at a Time',           link: 'activities/a7-one-hop-at-a-time' },
        { text: 'A7 Slides',                        link: 'activities/slides-a7' },
        { text: 'A8 - TCP on a Noisy Link',         link: 'activities/a8-noisy-link' },
        { text: 'A8 Slides',                        link: 'activities/slides-a8' },
        { text: 'A9 - Who Are You Talking To?',     link: 'activities/a9-who-are-you-talking-to' },
        { text: 'A9 Slides',                        link: 'activities/slides-a9' },
        { text: 'A10 Slides',                       link: 'activities/slides-a10' },
      ]
    },
    {
      text: 'Projects',
      collapsed: false,
      items: [
        { text: 'Grading Rubric',                   link: 'assignments/grading-rubric' },
        { text: 'P0 - Compile, Test, Debug',        link: 'assignments/p0' },
        { text: 'P1 - Simple Mail Client',          link: 'assignments/p1' },
        { text: 'P2 - Reliable Data Transfer',      link: 'assignments/p2' },
        { text: 'M1 - Mini-Lab: Copilot CLI',       link: 'assignments/m1-copilot-cli' },
        { text: 'X1 - Midterm Alternative',         link: 'assignments/x1-page-load' },
        { text: 'P3 - Subnetting and Forwarding',   link: 'assignments/p3' },
        { text: 'P4 - Packet Capture and Analysis', link: 'assignments/p4' },
        { text: 'X2 - Final Alternative',           link: 'assignments/x2-secure-connection' },
      ]
    },
    {
      text: 'Extra Credit',
      collapsed: true,
      items: [
        { text: 'Course Evaluation',      link: 'extra-credit/ec-evaluation' },
        { text: 'Typos and Bugs',         link: 'extra-credit/ec-typos' },
        { text: "Krascha's Verdict",      link: 'extra-credit/ec-krascha' },
        { text: 'General Extra Credit',   link: 'extra-credit/ec-general' },
      ]
    }
  ]
}
function cs452(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: 'CS452',
      items: [
        { text: 'Syllabus',     link: 'index' },
        { text: 'Schedule',     link: 'schedule/index' },
        { text: 'Assignments',  link: 'assignments/index' },
      ]
    },
    {
      text: 'Lecture Notes',
      collapsed: false,
      items: [
        { text: 'Course Introduction',    link: 'notes/course-introduction' },
        { text: 'C Review',               link: 'notes/c-review' },
        { text: 'OS Introduction',        link: 'notes/intro' },
        { text: 'The Process',            link: 'notes/cpu-intro' },
        { text: 'Process API',            link: 'notes/cpu-api' },
        { text: 'Limited Direct Execution', link: 'notes/cpu-mechanisms' },
        { text: 'Scheduling',             link: 'notes/cpu-sched' },
        { text: 'Address Spaces',         link: 'notes/vm-intro' },
        { text: 'Free Space Management',  link: 'notes/vm-freespace' },
        { text: 'Paging',                 link: 'notes/vm-paging' },
        { text: 'Concurrency',            link: 'notes/threads-intro' },
        { text: 'Locks',                  link: 'notes/threads-locks' },
        { text: 'Locked Data Structures', link: 'notes/threads-locks-usage' },
        { text: 'Condition Variables',    link: 'notes/threads-cv' },
        { text: 'Semaphores',             link: 'notes/threads-sema' },
        { text: 'Concurrency Bugs',       link: 'notes/threads-bugs' },
        { text: 'Event Based Concurrency', link: 'notes/threads-events' },
        { text: 'I/O Devices',            link: 'notes/file-devices' },
        { text: 'Files and Directories',  link: 'notes/file-intro' },
        { text: 'Security',               link: 'notes/security-intro' },
      ]
    }
  ]
}