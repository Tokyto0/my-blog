export const site = {
  name: 'Tokyto0的个人空间',
  description: '记录计算机学习笔记、项目实践与个人经历。',
  profile: {
    intro: '你好，欢迎来到我的个人博客。我在这里整理计算机学习笔记、记录做过的项目，也留下一些值得回顾的经历。',
    about: '我喜欢把学到的东西写一遍，再用代码做一遍。这个网站用来存放这些笔记、作品和过程记录。',
  },
  navigation: [
    { label: '首页', path: '' },
    { label: '笔记', path: 'notes' },
    { label: '关于', path: 'about' },
    { label: '项目', path: 'projects' },
  ],
};

const englishSite = {
  name: "Tokyto0’s Space",
  description: 'Computer science notes, projects, and personal milestones.',
  profile: {
    intro: 'Welcome to my personal blog. I keep my computer science notes, projects, and milestones here.',
    about: 'I like to write down what I learn and then try it out in code. This site holds those notes, projects, and work in progress.',
  },
  navigation: [
    { label: 'Home', path: '' },
    { label: 'Notes', path: 'notes' },
    { label: 'About', path: 'about' },
    { label: 'Projects', path: 'projects' },
  ],
};

export type Locale = 'zh' | 'en';

function basePath() {
  return import.meta.env.BASE_URL.replace(/\/$/, '');
}

export function routeWithoutLocale(pathname: string) {
  return pathname.slice(basePath().length).replace(/^\/+|\/+$/g, '').replace(/^en(?:\/|$)/, '');
}

export function localeFor(pathname: string): Locale {
  return /^\/en(?:\/|$)/.test(pathname.slice(basePath().length)) ? 'en' : 'zh';
}

export function siteFor(locale: Locale) {
  return locale === 'en' ? englishSite : site;
}

export function pathFor(path = '', locale: Locale = 'zh') {
  const prefix = basePath() + (locale === 'en' ? '/en' : '');
  const segment = path.replace(/^\/+|\/+$/g, '');
  return segment ? prefix + '/' + segment + '/' : prefix + '/';
}

export function assetPath(path: string) {
  return path.startsWith('https://') ? path : basePath() + '/' + path.replace(/^\/+/, '');
}
