import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AgentDefinition, listAgents } from '../api/agents';
import { cloneAgent } from '../api/clone';
import { getUserId } from '../api/auth';

type Filter = 'all' | 'mine' | 'shared' | 'global' | 'clone';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'mine', label: 'Mine' },
  { key: 'shared', label: 'Shared with me' },
  { key: 'global', label: 'Global' },
  { key: 'clone', label: 'Clone-only' },
];

function badgeFor(a: AgentDefinition, me: string) {
  if (a.scope === 'global') {
    return { label: 'global', bg: '#eef2ff', fg: '#4338ca', bd: '#c7d2fe' };
  }
  if (a.ownerId === me) {
    return { label: 'owner', bg: '#ecfdf5', fg: '#047857', bd: '#a7f3d0' };
  }
  if (a.tierForCurrentUser === 'CLONE') {
    return { label: 'clone-only', bg: '#fef3c7', fg: '#92400e', bd: '#fde68a' };
  }
  return { label: `shared by ${a.ownerId}`, bg: '#e0e7ff', fg: '#3730a3', bd: '#c7d2fe' };
}

function bucket(a: AgentDefinition, me: string): Filter[] {
  const tags: Filter[] = ['all'];
  if (a.scope === 'global') tags.push('global');
  else if (a.ownerId === me) tags.push('mine');
  else if (a.tierForCurrentUser === 'CLONE') tags.push('clone');
  else tags.push('shared');
  return tags;
}

export default function AgentsHubPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [agents, setAgents] = useState<AgentDefinition[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [apiAgent, setApiAgent] = useState<AgentDefinition | null>(null);
  const me = getUserId();

  async function refresh() {
    setLoading(true);
    try {
      const list = await listAgents();
      setAgents(list);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  const queuedClone = searchParams.get('clone');
  useEffect(() => {
    if (!queuedClone || loading) return;
    const src = agents.find(a => a.id === queuedClone);
    if (!src) return;
    setSearchParams({}, { replace: true });
    void handleClone(src);
  }, [queuedClone, loading, agents]);

  async function handleClone(src: AgentDefinition) {
    setBusyId(src.id);
    setErr(null);
    try {
      const clone = await cloneAgent(src.id, {});
      await refresh();
      navigate(`/agents/${encodeURIComponent(clone.id)}/chat`);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : 'Clone failed');
    } finally {
      setBusyId(null);
    }
  }

  const visible = useMemo(() => {
    return agents.filter(a => bucket(a, me).includes(filter));
  }, [agents, filter, me]);

  return (
    <div style={{ padding: '40px 44px', maxWidth: 1200 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
          Agents
        </h1>
        <button
          onClick={() => navigate('/agents/new')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%)',
            color: '#ffffff', border: 'none',
            borderRadius: 10, padding: '11px 20px', fontSize: '0.95rem', fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(99,102,241,0.35), inset 0 1px 0 rgba(255,255,255,0.18)',
          }}
        >+ New agent</button>
      </div>

      <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '1rem', lineHeight: 1.6, maxWidth: 720 }}>
        Each agent is defined by its workspace folder: files like <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: 4, fontSize: '0.92em' }}>AGENTS.md</code>,
        {' '}<code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: 4, fontSize: '0.92em' }}>tools.json</code>, skills and subagents shape its behaviour.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {FILTERS.map(f => {
          const active = filter === f.key;
          const count = agents.filter(a => bucket(a, me).includes(f.key)).length;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '7px 14px', borderRadius: 999, cursor: 'pointer',
                fontSize: '0.85rem', fontWeight: 600,
                background: active ? '#0f172a' : '#ffffff',
                color: active ? '#ffffff' : '#475569',
                border: `1px solid ${active ? '#0f172a' : '#e2e8f0'}`,
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              {f.label}
              <span style={{
                fontSize: '0.72rem', fontWeight: 600,
                padding: '1px 7px', borderRadius: 999,
                background: active ? 'rgba(255,255,255,0.18)' : '#f1f5f9',
                color: active ? '#ffffff' : '#64748b',
              }}>{count}</span>
            </button>
          );
        })}
      </div>

      {loading && <div style={{ color: '#64748b', fontSize: '0.95rem' }}>Loading...</div>}
      {err && <div style={{ color: '#dc2626', fontSize: '0.95rem', marginBottom: 16 }}>{err}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 18 }}>
        {visible.map(a => {
          const b = badgeFor(a, me);
          const tier = a.tierForCurrentUser;
          const canOpen = a.scope === 'global' || tier === 'RUN' || tier === 'EDIT';
          const canClone = tier === 'CLONE' || tier === 'RUN' || tier === 'EDIT';
          return (
            <div
              key={a.id}
              style={{
                position: 'relative',
                background: '#ffffff', border: '1px solid #e2e8f0',
                borderRadius: 14, padding: '20px 22px',
                display: 'flex', flexDirection: 'column', gap: 10,
                boxShadow: '0 1px 3px rgba(15,23,42,0.04)',
                transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                cursor: canOpen ? 'pointer' : 'default',
              }}
              onClick={() => {
                if (canOpen) navigate(`/agents/${encodeURIComponent(a.id)}/chat`);
                else if (canClone) navigate(`/agents/${encodeURIComponent(a.id)}/chat`);
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(15,23,42,0.08), 0 2px 6px rgba(15,23,42,0.04)';
                e.currentTarget.style.borderColor = '#c7d2fe';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(15,23,42,0.04)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 40, height: 40, borderRadius: 10,
                  background: 'linear-gradient(135deg,#eef2ff 0%,#e0e7ff 100%)',
                  border: '1px solid #c7d2fe', fontSize: '1.25rem', flexShrink: 0,
                }}>AI</span>
                <span style={{ fontWeight: 600, fontSize: '1.05rem', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {a.name}
                </span>
                <span style={{
                  padding: '3px 10px', borderRadius: 999,
                  fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.02em',
                  background: b.bg, color: b.fg, border: `1px solid ${b.bd}`,
                  whiteSpace: 'nowrap',
                }}>{b.label}</span>
              </div>
              <div style={{ fontSize: '0.88rem', color: '#64748b', minHeight: 40, lineHeight: 1.5 }}>
                {a.description || <em style={{ color: '#94a3b8' }}>No description</em>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 4 }}>
                <span style={{ fontSize: '0.76rem', color: '#94a3b8', fontFamily: 'monospace', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {a.id}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <button
                    onClick={e => { e.stopPropagation(); setApiAgent(a); }}
                    style={{
                      background: '#ffffff', color: '#2563eb',
                      border: '1px solid #bfdbfe', borderRadius: 8,
                      padding: '4px 10px', cursor: 'pointer',
                      fontSize: '0.78rem', fontWeight: 600,
                    }}
                    title="Show API request details"
                  >
                    API
                  </button>
                  {canClone && (
                    <button
                      onClick={e => { e.stopPropagation(); void handleClone(a); }}
                      disabled={busyId === a.id}
                      style={{
                        background: 'transparent', color: '#64748b',
                        border: '1px solid #e2e8f0', borderRadius: 8,
                        padding: '4px 10px', cursor: 'pointer',
                        fontSize: '0.78rem', fontWeight: 500,
                      }}
                      title="Clone into my namespace"
                    >
                      {busyId === a.id ? '...' : 'Clone'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {!loading && visible.length === 0 && (
          <div style={{ color: '#94a3b8', fontSize: '0.92rem', fontStyle: 'italic' }}>
            No agents in this view yet.
          </div>
        )}
      </div>

      {apiAgent && <AgentApiDialog agent={apiAgent} onClose={() => setApiAgent(null)} />}
    </div>
  );
}

function AgentApiDialog({ agent, onClose }: { agent: AgentDefinition; onClose: () => void }) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const sendUrl = `${origin}/api/agents/${encodeURIComponent(agent.id)}/chat/send`;
  const streamUrl = `${origin}/api/agents/${encodeURIComponent(agent.id)}/chat/stream`;
  const sessionUrl = `${origin}/api/agents/${encodeURIComponent(agent.id)}/chat/session`;
  const body = `{
  "message": "你好，请介绍一下你自己",
  "sessionKey": "<SESSION_KEY>"
}`;
  const cmdBody = '{\\"message\\":\\"你好，请介绍一下你自己\\",\\"sessionKey\\":\\"<SESSION_KEY>\\"}';
  const curl = `curl.exe -N -X POST "${streamUrl}" \\
  -H "Authorization: Bearer <JWT_TOKEN>" \\
  -H "Content-Type: application/json" \\
  -d "${cmdBody}"`;

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Best effort only; the visible text remains selectable.
    }
  }

  return (
    <div style={API_STYLES.backdrop} onClick={onClose} role="presentation">
      <div
        style={API_STYLES.dialog}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${agent.name} API`}
      >
        <div style={API_STYLES.header}>
          <div style={{ minWidth: 0 }}>
            <div style={API_STYLES.kicker}>Agent API</div>
            <div style={API_STYLES.title}>{agent.name}</div>
            <div style={API_STYLES.agentId}>{agent.id}</div>
          </div>
          <button style={API_STYLES.closeBtn} onClick={onClose} title="Close">Close</button>
        </div>

        <ApiField label="同步请求地址" value={sendUrl} onCopy={() => void copy(sendUrl)} />
        <ApiField label="流式请求地址" value={streamUrl} onCopy={() => void copy(streamUrl)} />
        <ApiField label="当前会话查询地址" value={sessionUrl} onCopy={() => void copy(sessionUrl)} />

        <section style={API_STYLES.section}>
          <h3 style={API_STYLES.sectionTitle}>请求头必填项</h3>
          <div style={API_STYLES.table}>
            <div style={API_STYLES.row}><code>Authorization</code><span>Bearer &lt;JWT_TOKEN&gt;</span></div>
            <div style={API_STYLES.row}><code>Content-Type</code><span>application/json</span></div>
          </div>
        </section>

        <section style={API_STYLES.section}>
          <h3 style={API_STYLES.sectionTitle}>请求体必填项</h3>
          <div style={API_STYLES.table}>
            <div style={API_STYLES.row}><code>message</code><span>string，发送给当前 agent 的问题或指令</span></div>
            <div style={API_STYLES.row}><code>sessionKey</code><span>string，会话标识；可先调用当前会话查询地址获取，或使用上一次响应里的 sessionKey</span></div>
          </div>
          <pre style={API_STYLES.code}>{body}</pre>
        </section>

        <section style={API_STYLES.section}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <h3 style={API_STYLES.sectionTitle}>Windows CMD 流式 curl 示例</h3>
            <button style={API_STYLES.copyBtn} onClick={() => void copy(curl)}>Copy</button>
          </div>
          <pre style={API_STYLES.code}>{curl}</pre>
        </section>
      </div>
    </div>
  );
}

function ApiField({ label, value, onCopy }: { label: string; value: string; onCopy: () => void }) {
  return (
    <section style={API_STYLES.section}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <h3 style={API_STYLES.sectionTitle}>{label}</h3>
        <button style={API_STYLES.copyBtn} onClick={onCopy}>Copy</button>
      </div>
      <div style={API_STYLES.urlBox}>{value}</div>
    </section>
  );
}

const API_STYLES: Record<string, React.CSSProperties> = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15,23,42,0.42)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 1000,
  },
  dialog: {
    width: 'min(720px, 96vw)',
    maxHeight: '88vh',
    overflowY: 'auto',
    background: '#ffffff',
    borderRadius: 12,
    boxShadow: '0 24px 80px rgba(15,23,42,0.28)',
    border: '1px solid #e2e8f0',
    padding: 22,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    paddingBottom: 16,
    borderBottom: '1px solid #e2e8f0',
    marginBottom: 16,
  },
  kicker: {
    color: '#2563eb',
    fontSize: '0.74rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  title: {
    color: '#0f172a',
    fontSize: '1.2rem',
    fontWeight: 700,
    marginTop: 4,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  agentId: {
    color: '#64748b',
    fontSize: '0.8rem',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    marginTop: 4,
    overflowWrap: 'anywhere',
  },
  closeBtn: {
    background: '#ffffff',
    color: '#475569',
    border: '1px solid #cbd5e1',
    borderRadius: 8,
    padding: '7px 12px',
    cursor: 'pointer',
    fontSize: '0.84rem',
    fontWeight: 600,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    margin: 0,
    color: '#334155',
    fontSize: '0.86rem',
    fontWeight: 700,
  },
  copyBtn: {
    background: '#f8fafc',
    color: '#475569',
    border: '1px solid #cbd5e1',
    borderRadius: 7,
    padding: '5px 10px',
    cursor: 'pointer',
    fontSize: '0.78rem',
    fontWeight: 600,
  },
  urlBox: {
    marginTop: 8,
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    padding: '10px 12px',
    color: '#0f172a',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: '0.84rem',
    overflowWrap: 'anywhere',
  },
  table: {
    marginTop: 8,
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: 'minmax(132px, 0.42fr) minmax(0, 1fr)',
    gap: 12,
    padding: '10px 12px',
    borderBottom: '1px solid #e2e8f0',
    color: '#475569',
    fontSize: '0.86rem',
    alignItems: 'start',
  },
  code: {
    margin: '10px 0 0',
    background: '#0f172a',
    color: '#e2e8f0',
    borderRadius: 8,
    padding: 14,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: '0.82rem',
    lineHeight: 1.55,
    overflowX: 'auto',
    whiteSpace: 'pre',
  },
};
