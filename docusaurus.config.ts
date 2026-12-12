import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import remarkBilingual from './plugins/remark-bilingual';

const config: Config = {
  title: 'THE SYSTEMS ENGINEER',
  tagline: 'AI-Augmented Engineering',
  favicon: 'img/se-mark.svg',
  url: 'https://abdallahthyab1.github.io',
  baseUrl: '/the-systems-engineer/',
  organizationName: 'AbdallahThyab1',
  projectName: 'the-systems-engineer',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: {
    format: 'mdx',
    hooks: {onBrokenMarkdownLinks: 'throw'},
  },
  i18n: {defaultLocale: 'en', locales: ['en']},
  presets: [['classic', {
    docs: {
      sidebarPath: './sidebars.ts',
      numberPrefixParser: false,
      remarkPlugins: [remarkBilingual],
      editUrl: 'https://github.com/AbdallahThyab1/the-systems-engineer/tree/main/',
    },
    blog: false,
    theme: {customCss: './src/css/custom.css'},
  } satisfies Preset.Options]],
  themeConfig: {
    image: 'img/se-social-card.png',
    colorMode: {defaultMode: 'dark', disableSwitch: true, respectPrefersColorScheme: false},
    docs: {sidebar: {hideable: true, autoCollapseCategories: false}},
    navbar: {
      title: 'THE SYSTEMS ENGINEER',
      logo: {alt: 'Systems Engineer mark', src: 'img/se-mark.svg'},
      items: [
        {type: 'docSidebar', sidebarId: 'tutorialSidebar', position: 'left', label: 'Documentation'},
        {to: '/docs/master-roadmap/', label: 'Roadmap', position: 'left'},
        {href: 'https://github.com/AbdallahThyab1/the-systems-engineer', label: 'GitHub ↗', position: 'right'},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {title: 'Knowledge base', items: [{label: 'Introduction', to: '/docs/intro/'}, {label: 'Master Roadmap', to: '/docs/master-roadmap/'}]},
        {title: 'Current sprint', items: [{label: 'Application Engineering', to: '/docs/01-application-engineering/overview/'}]},
        {title: 'Source', items: [{label: 'GitHub repository', href: 'https://github.com/AbdallahThyab1/the-systems-engineer'}]},
      ],
      copyright: `© ${new Date().getFullYear()} Abdallah Thyab · THE SYSTEMS ENGINEER`,
    },
    prism: {theme: prismThemes.dracula, darkTheme: prismThemes.dracula, additionalLanguages: ['bash', 'powershell', 'yaml', 'diff']},
  } satisfies Preset.ThemeConfig,
};
export default config;
