const fs = require('fs');

const versions = fs.existsSync('./versions.json')
  ? JSON.parse(fs.readFileSync('./versions.json', 'utf8'))
  : [];
const currentDocsLinkCheck = process.env.CURRENT_DOCS_LINK_CHECK === 'true';

const versionId = (v) => v.replace(/\./g, '_');

const blogDescription =
  'Release highlights, deep dives and practical guides for ZenBPM, the open-source BPMN and DMN engine.';

const redocSpecs = [
  {
    spec: 'openapi/redocusaurus/api.yaml',
    id: 'api',
    route: '/openapi-api',
  },
  ...versions.map((v) => ({
    spec: `openapi/redocusaurus/api-${v}.yaml`,
    id: `api-${versionId(v)}`,
    route: `/openapi-api-${versionId(v)}`,
  })),
];

const baseUrl = process.env.BASE_URL || '/';

module.exports = {
  title: 'ZenBPM',
  staticDirectories: ['openapi', 'proto', 'static'],
  url: process.env.SITE_URL || 'http://localhost:3000',
  baseUrl,
  onBrokenLinks: 'throw',
  onBrokenAnchors: currentDocsLinkCheck ? 'throw' : 'warn',
  onBrokenMarkdownLinks: currentDocsLinkCheck ? 'throw' : 'warn',

  // Describes ZenBPM to search engines and AI tools as schema.org JSON-LD, on every page.
  // The @id values match the JSON-LD on pbinitiative.org, so both sites describe one product
  // published by one organisation. The version comes from versions.json.
  headTags: [
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            '@id': 'https://zenbpm.pbinitiative.org/#software',
            name: 'ZenBPM',
            description: 'Open-source BPMN 2.0 and DMN engine written in Go. Runs as a server with REST and gRPC APIs, with Go and Java client libraries and durable storage on rqlite.',
            url: 'https://zenbpm.pbinitiative.org/',
            applicationCategory: 'DeveloperApplication',
            applicationSubCategory: 'BPMN and DMN process engine',
            ...(versions[0] ? { softwareVersion: versions[0].replace(/^v/, '') } : {}),
            license: 'https://spdx.org/licenses/AGPL-3.0-or-later.html',
            isAccessibleForFree: true,
            releaseNotes: 'https://zenbpm.pbinitiative.org/blog/tags/release',
            publisher: { '@id': 'https://pbinitiative.org/#organization' },
            sameAs: ['https://zenbpm.org/', 'https://github.com/pbinitiative/zenbpm'],
          },
          {
            '@type': 'SoftwareSourceCode',
            '@id': 'https://github.com/pbinitiative/zenbpm#code',
            name: 'ZenBPM source code',
            codeRepository: 'https://github.com/pbinitiative/zenbpm',
            programmingLanguage: 'Go',
            license: 'https://spdx.org/licenses/AGPL-3.0-or-later.html',
            targetProduct: { '@id': 'https://zenbpm.pbinitiative.org/#software' },
            publisher: { '@id': 'https://pbinitiative.org/#organization' },
          },
          {
            '@type': 'NGO',
            '@id': 'https://pbinitiative.org/#organization',
            name: 'Process Builders Initiative',
            alternateName: 'PBI',
            url: 'https://pbinitiative.org/',
          },
        ],
      }),
    },
    // Browser and phone icons: the green dot on a near-black tile. The .ico holds
    // 16, 32 and 48 px for browsers without SVG icons; sizes="32x32" keeps the
    // others on the SVG.
    {
      tagName: 'link',
      attributes: { rel: 'icon', href: `${baseUrl}favicon.ico`, sizes: '32x32' },
    },
    {
      tagName: 'link',
      attributes: { rel: 'icon', href: `${baseUrl}img/favicon.svg`, type: 'image/svg+xml' },
    },
    {
      tagName: 'link',
      attributes: { rel: 'apple-touch-icon', href: `${baseUrl}apple-touch-icon.png` },
    },
  ],

  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          ...(currentDocsLinkCheck
            ? { disableVersioning: true }
            : {
              lastVersion: versions[0] || 'current',
              versions: {
                // Only the latest release is indexed. Older and unreleased versions stay
                // online for readers, but carry noindex and drop out of the sitemap.
                current: {
                  label: 'Next 🚧',
                  noIndex: true,
                },
                ...Object.fromEntries(versions.slice(1).map((v) => [v, { noIndex: true }])),
              },
            }
          ),
          async sidebarItemsGenerator({ defaultSidebarItemsGenerator, ...args }) {
            const sidebarItems = await defaultSidebarItemsGenerator(args);
            const excludedDir = 'static/'
            function filterItems(items) {
              return items
                .filter((item) => !(item.type === 'doc' && item.id.startsWith(excludedDir)))
                .map((item) => {
                  if (item.type === 'category' && item.items) {
                    return { ...item, items: filterItems(item.items) };
                  }
                  return item;
                })
                .filter((item) => !(item.type === 'category' && item.items.length === 0));
            }
            return filterItems(sidebarItems);
          },
        },
        blog: {
          blogTitle: 'Blog',
          blogDescription,
          blogSidebarTitle: 'All posts',
          blogSidebarCount: 'ALL',
          showReadingTime: true,
          // Authors and tags must be listed in blog/authors.yml and blog/tags.yml,
          // so a typo fails the build instead of creating a stray author or tag page.
          onInlineAuthors: 'throw',
          onInlineTags: 'throw',
          onUntruncatedBlogPosts: 'warn',
          feedOptions: {
            type: ['rss', 'atom'],
            title: 'ZenBPM blog',
            description: blogDescription,
            xslt: true,
          },
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          // The released API reference is the docs page /static/openapi.
          // /openapi-api shows the next, unreleased version, and the
          // /openapi-api-v* pages repeat released or older versions.
          ignorePatterns: ['/openapi-api', '/openapi-api-v*'],
        },
      },
    ],
    [
      'redocusaurus',
      {
        specs: redocSpecs,
        theme: {
          primaryColor: '#1890ff',
        },
      },
    ],
  ],
  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],
  themeConfig: {
    // Link-preview image for LinkedIn, Slack, X and search results (1200×630).
    image: 'img/zenbpm-social-card.png',
    // Site search by Algolia DocSearch. Only the latest docs version is crawled (older
    // versions and Next carry noindex), so search covers the whole index on every page.
    // apiKey is Algolia's public search-only key, which is safe to publish.
    algolia: {
      appId: 'N5LWSIZMCV',
      apiKey: 'b566d228450736d2fe0fb81ff1d8e523',
      indexName: 'ZenBPM Documentation',
      contextualSearch: false,
    },
    navbar: {
      // The logo is the ZenBPM UI's: the green dot and the name in Host Grotesk Bold.
      title: 'Documentation',
      logo: {
        alt: 'ZenBPM',
        src: 'img/logo.svg',
        srcDark: 'img/logo-dark.svg',
        width: 83,
        height: 32,
      },
      items: [
        {
          to: '/blog',
          label: 'Blog',
          position: 'left',
        },
        {
          to: '/examples',
          label: 'Examples',
          position: 'left',
        },
        {
          to: '/compare',
          label: 'Compare',
          position: 'left',
        },
        {
          to: '/faq',
          label: 'FAQ',
          position: 'left',
        },
        {
          href: 'https://zenbpm.org/',
          label: 'zenbpm.org',
          position: 'right',
        },
        {
          href: 'https://discord.gg/tYjghKRMyX',
          label: 'Discord',
          position: 'right',
        },
        {
          href: 'https://pbinitiative.org/',
          label: 'Process Builders Initiative',
          position: 'right',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
        },
      ],
    },
    // Links to the ZenBPM website, the organisation behind ZenBPM, the Discord server and the source code.
    footer: {
      style: 'dark',
      links: [
        {
          title: 'ZenBPM',
          items: [
            { label: 'zenbpm.org', href: 'https://zenbpm.org/' },
          ],
        },
        {
          title: 'Docs',
          items: [
            { label: 'Getting started', to: '/category/getting-started' },
            { label: 'Examples', to: '/examples' },
            { label: 'Compare', to: '/compare' },
            { label: 'FAQ', to: '/faq' },
            { label: 'Release notes', to: '/blog/tags/release' },
          ],
        },
        {
          title: 'Community',
          items: [
            { label: 'Discord', href: 'https://discord.gg/tYjghKRMyX' },
            { label: 'GitHub', href: 'https://github.com/pbinitiative/zenbpm' },
            { label: 'LinkedIn', href: 'https://www.linkedin.com/company/process-builders-initiative' },
          ],
        },
        {
          title: 'Process Builders Initiative',
          items: [
            { label: 'About PBI', href: 'https://pbinitiative.org/about-us' },
            { label: 'Get involved', href: 'https://pbinitiative.org/get-involved' },
            { label: 'Contact', href: 'https://pbinitiative.org/contact-us' },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Process Builders Initiative, z.s.`,
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: false,
      }
    },
  },
};
