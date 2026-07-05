import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Language = 'en' | 'zh';

interface I18nContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (text: string) => string;
}

const STORAGE_KEY = 'agentscope-builder-language';

const dictionary: Record<string, string> = {
  'AgentScope Builder': 'AgentScope Builder',
  'Sign in to continue': '登录后继续',
  'Username': '用户名',
  'Password': '密码',
  'Sign in': '登录',
  'Signing in...': '正在登录...',
  'Signing in…': '正在登录...',
  'Invalid username or password': '用户名或密码错误',
  'Administrator': '管理员',
  'Standard user': '普通用户',
  'Profile': '个人资料',
  'Manage users': '用户管理',
  'Sign out': '退出登录',
  'My Marketplaces': '我的市场',
  'Channels': '渠道',
  'New agent': '新建 Agent',
  'Agents hub': 'Agent 中心',
  'Mine': '我的',
  'Shared': '共享',
  'Shared with me': '共享给我',
  'Global': '全局',
  'Clone-only': '仅可克隆',
  'Clone only': '仅可克隆',
  'Built-in': '内置',
  'Custom': '自定义',
  'No description': '暂无描述',
  'No description.': '暂无描述。',
  'None.': '无。',
  'Agents': '智能体',
  'All': '全部',
  'Clone': '克隆',
  '+ New agent': '+ 新建 Agent',
  'Create': '创建',
  'Creating...': '正在创建...',
  'Creating…': '正在创建...',
  'Create agent': '创建 Agent',
  'Cancel': '取消',
  'Save': '保存',
  'Saving...': '正在保存...',
  'Saving…': '正在保存...',
  'Save changes': '保存更改',
  'Save configuration': '保存配置',
  'Saved.': '已保存。',
  'Saved. Channel hot-reloaded.': '已保存，渠道已热加载。',
  'Loading...': '加载中...',
  'Loading…': '加载中...',
  'Delete': '删除',
  'Delete agent': '删除 Agent',
  'Refresh': '刷新',
  'refresh': '刷新',
  'Add': '添加',
  '+ Add / configure': '+ 添加 / 配置',
  'Share': '共享',
  'Workspace': '工作区',
  'Skills': '技能',
  'Tools': '工具',
  'Subagents': '子智能体',
  'Sessions': '会话',
  'Activity': '活动',
  'Settings': '设置',
  'Chat': '聊天',
  'Session': '会话',
  'new — send to start': '新会话 - 发送消息后开始',
  'All sessions': '全部会话',
  'New chat': '新聊天',
  'Send': '发送',
  'Start a new conversation. Try': '开始一段新对话。可输入',
  'to clear the session.': '来清空会话。',
  'Message builder-agent...': '给 builder-agent 发消息...',
  'Message builder-agent…': '给 builder-agent 发消息...',
  'Missing agent id.': '缺少 Agent ID。',
  'shared · can run': '共享 - 可运行',
  'clone-only': '仅可克隆',
  'Clone agent': '克隆 Agent',
  'The owner has granted you Clone access. Copy this agent into your own namespace to run or edit it.':
    '所有者授予了克隆权限。请先复制到自己的命名空间，再运行或编辑。',
  'My Profile': '我的资料',
  'Current password': '当前密码',
  'New password': '新密码',
  'Change password': '修改密码',
  'Changing...': '正在修改...',
  'Changing…': '正在修改...',
  'Roles': '角色',
  'Created': '创建时间',
  'User Management': '用户管理',
  'Create user': '创建用户',
  'Users': '用户',
  'Roles (comma-separated)': '角色（逗号分隔）',
  'Reset password': '重置密码',
  'Update roles': '更新角色',
  'Remove user': '删除用户',
  'Marketplaces': '市场',
  'Name': '名称',
  'Type': '类型',
  'URL': 'URL',
  'Status': '状态',
  'Actions': '操作',
  'Edit': '编辑',
  'Test': '测试',
  'Install': '安装',
  'Channel': '渠道',
  'Channel ID': '渠道 ID',
  'Channel type': '渠道类型',
  'Create channel': '创建渠道',
  'Enabled': '已启用',
  'Disabled': '已禁用',
  'Enable': '启用',
  'Disable': '禁用',
  'Bindings': '绑定',
  'Add binding': '添加绑定',
  'Default': '默认',
  'Set default': '设为默认',
  'Active tools': '已启用工具',
  'Live view, resolved by introspecting a transient agent against this workspace.':
    '实时视图：通过当前工作区临时检查 Agent 后解析。',
  'Builtin': '内置',
  'Built-in tools': '内置工具',
  'MCP servers': 'MCP 服务',
  'Tool name': '工具名称',
  'Description': '描述',
  'No active tools.': '暂无启用工具。',
  'Subagents this agent can delegate to. Stored under': '该 Agent 可委派的子智能体，存储于',
  'workspace/subagents/': 'workspace/subagents/',
  'Sessions for': '会话：',
  'No sessions yet.': '暂无会话。',
  'Recent activity': '最近活动',
  'No recent activity.': '暂无最近活动。',
  'Workspace path': '工作区路径',
  'System prompt': '系统提示词',
  'Max iterations': '最大迭代次数',
  'Model': '模型',
  'Owner': '所有者',
  'Scope': '范围',
  'Tier': '权限等级',
  'global': '全局',
  'owner': '所有者',
  'No agents in this view yet.': '当前视图暂无 Agent。',
  'Show API request details': '查看 API 请求详情',
  'Clone into my namespace': '克隆到我的命名空间',
  'Close': '关闭',
  'Copy': '复制',
  'Each agent is defined by its workspace folder: files like': '每个 Agent 都由其工作区文件夹定义，例如',
  'Each agent is defined by its workspace folder — files like': '每个 Agent 都由其工作区文件夹定义，例如',
  ', skills and subagents shape its behaviour.': '，skills 和 subagents 会共同塑造它的行为。',
  'skills and subagents shape its behaviour.': 'skills 和 subagents 会共同塑造它的行为。',
  'Tools the agent can call this session. Built-in tools come from the harness;':
    '该 Agent 在本会话可调用的工具。内置工具来自 harness；',
  'MCP servers are wired through': 'MCP 服务通过',
  'Toggling here edits that file — the change applies to the next session boot.':
    '这里的开关会修改该文件，变更将在下一次会话启动时生效。',
  'You have': '你拥有',
  'access. Use the Clone button on the agents hub to copy this agent into your namespace.':
    '权限。请在 Agent 中心使用克隆按钮复制到自己的命名空间。',
};

const regexTranslations: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
  [/^All (\d+)$/, m => `全部 ${m[1]}`],
  [/^Mine (\d+)$/, m => `我的 ${m[1]}`],
  [/^Shared with me (\d+)$/, m => `共享给我 ${m[1]}`],
  [/^Global (\d+)$/, m => `全局 ${m[1]}`],
  [/^Clone-only (\d+)$/, m => `仅可克隆 ${m[1]}`],
  [/^Failed to load agent: (.+)$/, m => `加载 Agent 失败：${m[1]}`],
  [/^Failed to load active tools \((.+)\)$/, m => `加载已启用工具失败（${m[1]}）`],
  [/^Failed to load (.+): (.+)$/, m => `加载 ${m[1]} 失败：${m[2]}`],
  [/^shared by (.+)$/, m => `由 ${m[1]} 共享`],
  [/^Message (.+)\.\.\.$/, m => `给 ${m[1]} 发消息...`],
  [/^Message (.+)…$/, m => `给 ${m[1]} 发消息...`],
  [/^Delete agent "(.+)"\? This removes its workspace and sessions\.$/, m => `确定删除 Agent "${m[1]}"？这会移除它的工作区和会话。`],
  [/^Delete channel '(.+)'\? This removes its entry and all bindings\.$/, m => `确定删除渠道 '${m[1]}'？这会移除它的配置和所有绑定。`],
  [/^Delete binding #(\d+) \((.+)\)\?$/, m => `确定删除绑定 #${m[1]}（${m[2]}）？`],
];

const I18nContext = createContext<I18nContextValue | null>(null);

function normalize(text: string): string {
  return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

export function translate(text: string, language: Language): string {
  if (language === 'en') return text;
  const normalized = normalize(text);
  if (!normalized) return text;
  const direct = dictionary[normalized];
  if (direct) return text.replace(normalized, direct);
  for (const [pattern, render] of regexTranslations) {
    const match = normalized.match(pattern);
    if (match) return text.replace(normalized, render(match));
  }
  return text;
}

function isKnownRenderedText(original: string, current: string): boolean {
  const normalizedCurrent = normalize(current);
  return normalizedCurrent === normalize(original)
    || normalizedCurrent === normalize(translate(original, 'zh'));
}

function shouldSkipNode(node: Node): boolean {
  const parent = node.parentElement;
  if (!parent) return true;
  return Boolean(parent.closest('[data-i18n-ignore], code, pre, textarea, script, style'));
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'zh' || saved === 'en' ? saved : 'en';
  });

  const textOriginals = useMemo(() => new WeakMap<Node, string>(), []);
  const attrOriginals = useMemo(() => new WeakMap<Element, Map<string, string>>(), []);

  function setLanguage(next: Language) {
    setLanguageState(next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  function toggleLanguage() {
    setLanguage(language === 'zh' ? 'en' : 'zh');
  }

  const value = useMemo<I18nContextValue>(() => ({
    language,
    setLanguage,
    toggleLanguage,
    t: (text: string) => translate(text, language),
  }), [language]);

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';

    const translateAttributes = (element: Element) => {
      if (element.closest('[data-i18n-ignore]')) return;
      for (const attr of ['placeholder', 'title', 'aria-label']) {
        const current = element.getAttribute(attr);
        if (!current) continue;
        let originals = attrOriginals.get(element);
        if (!originals) {
          originals = new Map<string, string>();
          attrOriginals.set(element, originals);
        }
        const stored = originals.get(attr);
        if (!stored) {
          originals.set(attr, current);
        } else if (!isKnownRenderedText(stored, current)) {
          originals.set(attr, current);
        }
        const original = originals.get(attr) ?? current;
        const next = translate(original, language);
        if (current !== next) element.setAttribute(attr, next);
      }
    };

    const translateTextNode = (node: Node) => {
      if (shouldSkipNode(node)) return;
      const current = node.nodeValue ?? '';
      const stored = textOriginals.get(node);
      if (stored === undefined) {
        textOriginals.set(node, current);
      } else if (!isKnownRenderedText(stored, current)) {
        textOriginals.set(node, current);
      }
      const original = textOriginals.get(node) ?? '';
      const next = translate(original, language);
      if (node.nodeValue !== next) node.nodeValue = next;
    };

    const translateTree = (root: ParentNode) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        translateTextNode(node);
        node = walker.nextNode();
      }
      if (root instanceof Element) translateAttributes(root);
      root.querySelectorAll?.('input, button, [title], [aria-label], [placeholder]').forEach(translateAttributes);
    };

    translateTree(document.body);

    const observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE && !shouldSkipNode(node)) {
              translateTextNode(node);
            } else if (node instanceof Element) {
              translateTree(node);
            }
          });
        } else if (mutation.type === 'characterData') {
          translateTextNode(mutation.target);
        } else if (mutation.type === 'attributes' && mutation.target instanceof Element) {
          translateAttributes(mutation.target);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label'],
    });

    return () => observer.disconnect();
  }, [language, textOriginals, attrOriginals]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside LanguageProvider');
  return ctx;
}

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, toggleLanguage } = useI18n();
  const zh = language === 'zh';

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      data-i18n-ignore
      aria-label={zh ? 'Switch to English' : '切换到中文'}
      title={zh ? 'Switch to English' : '切换到中文'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        height: compact ? 34 : 38,
        padding: compact ? '0 12px' : '0 14px',
        borderRadius: 999,
        border: '1px solid #c7d2fe',
        background: zh ? '#eef2ff' : '#ffffff',
        color: '#4338ca',
        fontSize: compact ? '0.82rem' : '0.88rem',
        fontWeight: 700,
        cursor: 'pointer',
        boxShadow: compact ? 'none' : '0 1px 3px rgba(15,23,42,0.08)',
      }}
    >
      <span style={{ fontSize: compact ? '0.9rem' : '1rem' }}>🌐</span>
      {zh ? 'English' : '中文'}
    </button>
  );
}
