import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import remarkBilingual from './plugins/remark-bilingual';

const organizationName = 'AbdallahThyab1';
const projectName = 'the-systems-engineer';
const repositoryUrl = `https://github.com/${organizationName}/${projectName}`;

const config: Config = {
  title: 'THE SYSTEMS ENGINEER',
  tagline: 'AI accelerates implementation. Engineering understanding drives decisions.',
  favicon: 'img/se-mark.svg',

  future: {
    v4: true,
  },

  // GitHub Pages project site
  url: `https://${organizationName.toLowerCase()}.github.io`,
  baseUrl: `/${projectName}/`,
  organizationName,
  projectName,
  trailingSlash: false,

  onBrokenLinks: 'throw',

  // English interface; Arabic content styling will be configured separately.
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          remarkPlugins: [remarkBilingual],
          editUrl: `${repositoryUrl}/tree/main/`,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: false,
      disableSwitch: false,
    },
    navbar: {
      title: 'THE SYSTEMS ENGINEER',
      logo: {alt: 'The Systems Engineer', src: 'img/se-mark.svg'},
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          href: repositoryUrl,
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Engineering',
          items: [
            {label: 'Documentation', to: '/docs/intro'},
            {label: 'Master Roadmap', to: '/docs/master-roadmap'},
          ],
        },
        {
          title: 'Resources',
          items: [
            {label: 'GitHub Repository', href: repositoryUrl},
            {label: 'GitHub Profile', href: `https://github.com/${organizationName}`},
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Abdallah Thyab. THE SYSTEMS ENGINEER.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
