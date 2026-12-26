export const BADGE_PRESETS = [
  {
    id: 'python',
    label: 'Python',
    md: '![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)',
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    md: '![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)',
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    md: '![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)',
  },
  {
    id: 'react',
    label: 'React',
    md: '![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)',
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    md: '![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)',
  },
  {
    id: 'vite',
    label: 'Vite',
    md: '![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)',
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    md: '![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)',
  },
  {
    id: 'mit',
    label: 'MIT License',
    md: '![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)',
  },
  {
    id: 'wip',
    label: 'Status: WIP',
    md: '![Status](https://img.shields.io/badge/Status-In_Development-orange?style=for-the-badge)',
  },
  {
    id: 'pr',
    label: 'PRs Welcome',
    md: '![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge)',
  },
];

export const STYLES = [
  {
    id: 'classic',
    name: 'Классика с эмодзи',
    desc: 'Привычный аккуратный вид для пет-проектов',
  },
  {
    id: 'minimal',
    name: 'Минимализм',
    desc: 'Строго, чисто, без лишних эмодзи',
  },
  {
    id: 'profile',
    name: 'Профиль GitHub',
    desc: 'Для главной страницы username/username',
  },
];

export const DEFAULT_FORM = {
  repoUrl: '',
  style: 'classic',
  title: 'Мой крутой проект',
  description: 'Краткое и понятное описание того, какую проблему решает проект и зачем он нужен.',
  features: '- Быстрый и удобный интерфейс\n- Минималистичный дизайн\n- Работает прямо из коробки',
  techStack: 'React, Vite, Tailwind CSS',
  installCmd: 'git clone https://github.com/username/repo.git\ncd repo\nnpm install\nnpm run dev',
  usage: 'Запустите проект локально и откройте `http://localhost:5173` в браузере.',
  roadmap: '- [x] Базовый функционал (MVP)\n- [ ] Тёмная и светлая темы\n- [ ] Экспорт в PDF',
  license: 'MIT',
  author: 'username',
  selectedBadges: ['react', 'vite', 'tailwind', 'mit'],
  sections: {
    badges: true,
    features: true,
    techStack: true,
    install: true,
    usage: true,
    roadmap: true,
    license: true,
    author: true,
  },
};
