import { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Copy,
  Check,
  Download,
  GitBranch,
  Sparkles,
  RotateCcw,
  Loader2,
  Eye,
  Code2,
} from 'lucide-react';
import { BADGE_PRESETS, STYLES, DEFAULT_FORM } from './data/presets';

const STORAGE_KEY = 'readme-gen-draft-v1';

export default function App() {
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_FORM, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_FORM;
  });

  const [copied, setCopied] = useState(false);
  const [loadingRepo, setLoadingRepo] = useState(false);
  const [repoError, setRepoError] = useState('');
  const [previewMode, setPreviewMode] = useState('preview'); // 'preview' | 'raw'

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage errors
    }
  }, [form]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSection = (key) => {
    setForm((prev) => ({
      ...prev,
      sections: { ...prev.sections, [key]: !prev.sections[key] },
    }));
  };

  const toggleBadge = (id) => {
    setForm((prev) => {
      const exists = prev.selectedBadges.includes(id);
      return {
        ...prev,
        selectedBadges: exists
          ? prev.selectedBadges.filter((b) => b !== id)
          : [...prev.selectedBadges, id],
      };
    });
  };

  const fetchFromGitBranch = async () => {
    setRepoError('');
    const raw = form.repoUrl.trim();
    const match = raw.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
    if (!match) {
      setRepoError('Вставь ссылку вида https://github.com/user/repo');
      return;
    }
    const [, owner, rawRepo] = match;
    const repo = rawRepo.replace(/\.git$/, '');

    setLoadingRepo(true);
    try {
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
      if (!res.ok) {
        throw new Error(res.status === 404 ? 'Репозиторий не найден' : 'Ошибка GitBranch API');
      }
      const data = await res.json();

      const langBadgeMap = {
        Python: 'python',
        JavaScript: 'javascript',
        TypeScript: 'typescript',
      };
      const nextBadges = new Set(form.selectedBadges);
      if (data.language && langBadgeMap[data.language]) {
        nextBadges.add(langBadgeMap[data.language]);
      }
      if (data.license?.spdx_id === 'MIT') {
        nextBadges.add('mit');
      }

      setForm((prev) => ({
        ...prev,
        title: data.name || prev.title,
        description: data.description || prev.description,
        techStack: data.language || prev.techStack,
        license: data.license?.spdx_id || prev.license,
        author: owner,
        installCmd: `git clone https://github.com/${owner}/${repo}.git\ncd ${repo}`,
        selectedBadges: Array.from(nextBadges),
      }));
    } catch (err) {
      setRepoError(err.message || 'Не удалось загрузить данные');
    } finally {
      setLoadingRepo(false);
    }
  };

  const generatedMarkdown = useMemo(() => {
    const emoji = form.style === 'classic';
    const isProfile = form.style === 'profile';
    const h = (icon, text) => (emoji ? `## ${icon} ${text}` : `## ${text}`);

    const lines = [];

    if (isProfile) {
      lines.push(`# Привет, я ${form.author || form.title} 👋`);
    } else {
      lines.push(`# ${form.title || 'Project Title'}`);
    }
    lines.push('');

    if (form.sections.badges && form.selectedBadges.length > 0) {
      const badgeMds = form.selectedBadges
        .map((id) => BADGE_PRESETS.find((b) => b.id === id)?.md)
        .filter(Boolean);
      if (badgeMds.length > 0) {
        lines.push(badgeMds.join(' '));
        lines.push('');
      }
    }

    if (form.description.trim()) {
      lines.push(form.description.trim());
      lines.push('');
    }

    if (form.sections.features && form.features.trim()) {
      lines.push(h('✨', isProfile ? 'Чем я занимаюсь' : 'Особенности'));
      lines.push('');
      lines.push(form.features.trim());
      lines.push('');
    }

    if (form.sections.techStack && form.techStack.trim()) {
      lines.push(h('🛠', 'Стек технологий'));
      lines.push('');
      const items = form.techStack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      lines.push(items.map((item) => `- **${item}**`).join('\n'));
      lines.push('');
    }

    if (!isProfile && form.sections.install && form.installCmd.trim()) {
      lines.push(h('🚀', 'Установка и запуск'));
      lines.push('');
      lines.push('```bash');
      lines.push(form.installCmd.trim());
      lines.push('```');
      lines.push('');
    }

    if (!isProfile && form.sections.usage && form.usage.trim()) {
      lines.push(h('💡', 'Использование'));
      lines.push('');
      lines.push(form.usage.trim());
      lines.push('');
    }

    if (!isProfile && form.sections.roadmap && form.roadmap.trim()) {
      lines.push(h('🗺', 'Дорожная карта'));
      lines.push('');
      lines.push(form.roadmap.trim());
      lines.push('');
    }

    if (!isProfile && form.sections.license && form.license.trim()) {
      lines.push(h('📄', 'Лицензия'));
      lines.push('');
      lines.push(`Распространяется под лицензией **${form.license.trim()}**.`);
      lines.push('');
    }

    if (form.sections.author && form.author.trim()) {
      lines.push(h('👤', 'Автор'));
      lines.push('');
      lines.push(`- GitBranch: [@${form.author.trim()}](https://github.com/${form.author.trim()})`);
      lines.push('');
    }

    return lines.join('\n').trim() + '\n';
  }, [form]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // fallback ignored
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'README.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setForm(DEFAULT_FORM);
    setRepoError('');
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#21262d] bg-[#161b22] px-5 py-3 flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#238636]/20 border border-[#2ea043]/40 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#3fb950]" />
          </div>
          <div>
            <h1 className="text-sm font-semibold leading-tight">README Generator</h1>
            <p className="text-xs text-[#8b949e]">Конструктор для GitHub</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-[#30363d] bg-[#21262d] hover:bg-[#30363d] text-[#c9d1d9] transition cursor-pointer"
            title="Сбросить к примеру"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Сброс
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#30363d] bg-[#21262d] hover:bg-[#30363d] text-[#e6edf3] transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#3fb950]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Скопировано' : 'Копировать'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#238636] hover:bg-[#2ea043] text-white transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Скачать README.md
          </button>
        </div>
      </header>

      {/* Main Split View */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-57px)]">
        {/* Left: Form */}
        <section className="border-r border-[#21262d] p-5 overflow-y-auto space-y-5">
          {/* GitBranch Auto-fill */}
          <div className="p-4 rounded-lg bg-[#161b22] border border-[#30363d] space-y-2.5">
            <label className="text-xs font-medium text-[#8b949e] flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" />
              Автозаполнение по ссылке GitHub (публичный репозиторий)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.repoUrl}
                onChange={(e) => updateField('repoUrl', e.target.value)}
                placeholder="https://github.com/user/repo"
                className="flex-1 px-3 py-1.5 text-sm rounded-md bg-[#0d1117] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none text-[#e6edf3] placeholder-[#484f58]"
              />
              <button
                onClick={fetchFromGitBranch}
                disabled={loadingRepo}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#1f6feb] hover:bg-[#388bfd] disabled:opacity-60 text-white flex items-center gap-1.5 transition cursor-pointer"
              >
                {loadingRepo && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Загрузить
              </button>
            </div>
            {repoError && <p className="text-xs text-[#f85149]">{repoError}</p>}
          </div>

          {/* Style Switcher */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[#8b949e]">Стиль оформления</span>
            <div className="grid grid-cols-3 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => updateField('style', s.id)}
                  className={`p-2.5 rounded-md border text-left transition cursor-pointer ${
                    form.style === s.id
                      ? 'border-[#58a6ff] bg-[#1f6feb]/15 text-[#e6edf3]'
                      : 'border-[#30363d] bg-[#161b22] text-[#8b949e] hover:border-[#484f58]'
                  }`}
                >
                  <div className="text-xs font-semibold">{s.name}</div>
                  <div className="text-[11px] opacity-80 mt-0.5 leading-snug">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Basic Fields */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#8b949e] mb-1">Название проекта</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8b949e] mb-1">Описание</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none resize-y"
              />
            </div>
          </div>

          {/* Badges */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#8b949e]">Бейджи (shields.io)</label>
              <label className="flex items-center gap-1.5 text-xs text-[#8b949e] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.sections.badges}
                  onChange={() => toggleSection('badges')}
                  className="accent-[#238636]"
                />
                Показывать
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BADGE_PRESETS.map((badge) => {
                const active = form.selectedBadges.includes(badge.id);
                return (
                  <button
                    key={badge.id}
                    onClick={() => toggleBadge(badge.id)}
                    className={`px-2.5 py-1 text-xs rounded-full border transition cursor-pointer ${
                      active
                        ? 'border-[#3fb950] bg-[#238636]/20 text-[#3fb950]'
                        : 'border-[#30363d] bg-[#161b22] text-[#8b949e] hover:border-[#484f58]'
                    }`}
                  >
                    {badge.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section Fields */}
          <SectionBlock
            label="Особенности (по одной на строку)"
            checked={form.sections.features}
            onToggle={() => toggleSection('features')}
          >
            <textarea
              rows={3}
              value={form.features}
              onChange={(e) => updateField('features', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none font-mono"
            />
          </SectionBlock>

          <SectionBlock
            label="Стек технологий (через запятую)"
            checked={form.sections.techStack}
            onToggle={() => toggleSection('techStack')}
          >
            <input
              type="text"
              value={form.techStack}
              onChange={(e) => updateField('techStack', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none"
            />
          </SectionBlock>

          {form.style !== 'profile' && (
            <>
              <SectionBlock
                label="Команды установки"
                checked={form.sections.install}
                onToggle={() => toggleSection('install')}
              >
                <textarea
                  rows={3}
                  value={form.installCmd}
                  onChange={(e) => updateField('installCmd', e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none font-mono"
                />
              </SectionBlock>

              <SectionBlock
                label="Использование"
                checked={form.sections.usage}
                onToggle={() => toggleSection('usage')}
              >
                <textarea
                  rows={2}
                  value={form.usage}
                  onChange={(e) => updateField('usage', e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none"
                />
              </SectionBlock>

              <SectionBlock
                label="Дорожная карта (Roadmap)"
                checked={form.sections.roadmap}
                onToggle={() => toggleSection('roadmap')}
              >
                <textarea
                  rows={3}
                  value={form.roadmap}
                  onChange={(e) => updateField('roadmap', e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none font-mono"
                />
              </SectionBlock>

              <SectionBlock
                label="Лицензия"
                checked={form.sections.license}
                onToggle={() => toggleSection('license')}
              >
                <input
                  type="text"
                  value={form.license}
                  onChange={(e) => updateField('license', e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none"
                />
              </SectionBlock>
            </>
          )}

          <SectionBlock
            label="Ник автора на GitBranch"
            checked={form.sections.author}
            onToggle={() => toggleSection('author')}
          >
            <input
              type="text"
              value={form.author}
              onChange={(e) => updateField('author', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md bg-[#161b22] border border-[#30363d] focus:border-[#58a6ff] focus:outline-none"
            />
          </SectionBlock>
        </section>

        {/* Right: Preview */}
        <section className="flex flex-col bg-[#0d1117] overflow-y-auto">
          <div className="px-5 py-2.5 border-b border-[#21262d] flex items-center justify-between bg-[#0d1117] sticky top-0 z-10">
            <span className="text-xs font-medium text-[#8b949e]">README.md</span>
            <div className="flex rounded-md border border-[#30363d] overflow-hidden">
              <button
                onClick={() => setPreviewMode('preview')}
                className={`px-2.5 py-1 text-xs flex items-center gap-1 cursor-pointer ${
                  previewMode === 'preview' ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#8b949e] hover:text-[#e6edf3]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Превью
              </button>
              <button
                onClick={() => setPreviewMode('raw')}
                className={`px-2.5 py-1 text-xs flex items-center gap-1 cursor-pointer ${
                  previewMode === 'raw' ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#8b949e] hover:text-[#e6edf3]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                Markdown
              </button>
            </div>
          </div>

          <div className="p-6 flex-1">
            {previewMode === 'preview' ? (
              <div className="p-6 rounded-lg border border-[#30363d] bg-[#0d1117] markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{generatedMarkdown}</ReactMarkdown>
              </div>
            ) : (
              <pre className="p-5 rounded-lg border border-[#30363d] bg-[#161b22] text-xs font-mono text-[#e6edf3] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {generatedMarkdown}
              </pre>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function SectionBlock({ label, checked, onToggle, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-[#8b949e]">{label}</label>
        <label className="flex items-center gap-1.5 text-xs text-[#8b949e] cursor-pointer">
          <input
            type="checkbox"
            checked={checked}
            onChange={onToggle}
            className="accent-[#238636]"
          />
          Показывать
        </label>
      </div>
      <div className={checked ? '' : 'opacity-40 pointer-events-none'}>{children}</div>
    </div>
  );
}
