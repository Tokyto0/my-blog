import { site } from './site';

export const profileSections = [
  { title: '个人经历', description: '学习、实习与校园活动', path: 'about', anchor: 'experience' },
  { title: '荣誉与奖项', description: '竞赛、奖学金与其他成果', path: 'about', anchor: 'honors' },
  { title: '项目作品', description: '做过的工具和实践项目', path: 'projects' },
];

// 在这里加入自己的记录。日期可以是单个年份，也可以是一个时间段。
export const experiences = [
  {
    date: '2026.12',
    title: '建立个人博客',
    description: '开始把平时零散的计算机学习记录整理成可以长期更新的文章。',
  },
];

export const honors: { date: string; title: string; description: string }[] = [];

export const projects: {
  name: string;
  date: string;
  description: string;
  tags: string[];
  link?: string;
  linkLabel?: string;
}[] = [
  {
    name: site.name,
    date: '2026.12',
    description: '一个放学习笔记、个人经历与项目作品的网站。文章用 Markdown 编写，发布时自动生成网页和笔记列表。',
    tags: ['Astro', 'Markdown', 'GitHub Pages'],
    link: '',
    linkLabel: '查看网站首页',
  },
];
