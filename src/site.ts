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

function basePath() {
  return import.meta.env.BASE_URL.replace(/\/$/, '');
}

export function pathFor(path = '') {
  const prefix = basePath();
  const segment = path.replace(/^\/+|\/+$/g, '');
  return segment ? prefix + '/' + segment + '/' : prefix + '/';
}

export function assetPath(path: string) {
  return path.startsWith('https://') ? path : basePath() + '/' + path.replace(/^\/+/, '');
}
