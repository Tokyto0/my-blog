import { site } from './site';

export const profileSections = [
  { title: '个人经历', description: '学习、实习与校园活动', titleEn: 'Experience', descriptionEn: 'Study, internships, and campus life', path: 'about', anchor: 'experience' },
  { title: '荣誉与奖项', description: '竞赛、奖学金与其他成果', titleEn: 'Honors', descriptionEn: 'Competitions, scholarships, and awards', path: 'about', anchor: 'honors' },
  { title: '项目作品', description: '做过的工具和实践项目', titleEn: 'Projects', descriptionEn: 'Tools and things I have built', path: 'projects' },
];

// 在这里加入自己的记录。日期可以是单个年份，也可以是一个时间段。
export const experiences = [
  {
    date: '2026.12',
    title: '建立个人博客',
    description: '开始把平时零散的计算机学习记录整理成可以长期更新的文章。',
    titleEn: 'Started a personal blog',
    descriptionEn: 'Began turning scattered computer science notes into articles I can keep updating.',
  },
];

export const honors: { date: string; title: string; description: string; titleEn?: string; descriptionEn?: string }[] = [];

export const projects: {
  name: string;
  date: string;
  description: string;
  tags: string[];
  link?: string;
  linkLabel?: string;
  nameEn?: string;
  descriptionEn?: string;
  linkLabelEn?: string;
}[] = [
  {
    name: site.name,
    date: '2026.12',
    description: '一个放学习笔记、个人经历与项目作品的网站。文章用 Markdown 编写，发布时自动生成网页和笔记列表。',
    tags: ['Astro', 'Markdown', 'GitHub Pages'],
    link: '',
    linkLabel: '查看网站首页',
    nameEn: 'Tokyto0’s Space',
    descriptionEn: 'My home for notes, milestones, and projects. Markdown files become articles and archive entries at publish time.',
    linkLabelEn: 'Visit the homepage',
  },
];
