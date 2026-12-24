import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { toThreads, useMessagesStore } from '../store/messagesStore';

const Messages: React.FC = () => {
  const me = useAuthStore((s) => s.user!.id);
  const { messages, load, send, markRead } = useMessagesStore();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const refresh = () => load().catch(() => setError('We couldn’t load your messages. Please refresh the page.'));
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [load]);

  const threads = toThreads(messages, me);
  const thread = threads.find((t) => t.key === openKey) ?? null;

  useEffect(() => {
    if (thread?.unread) markRead(thread.messages.filter((m) => m.recipientId === me && !m.readAt).map((m) => m.id));
  }, [thread, me, markRead]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thread || !reply.trim()) return;
    setSending(true);
    setError('');
    try {
      await send(thread.ideaId, thread.otherId, reply.trim());
      setReply('');
    } catch (err) {
      setError((err as Error).message || 'Your message wasn’t sent. Please try again.');
    }
    setSending(false);
  };

  return (
    <div className="pt-12 pb-12 bg-gray-50 min-h-screen">
      <div className="container-custom">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Messages</h1>
        {error && <p role="alert" className="mb-6 bg-error-50 text-error-700 rounded-lg px-4 py-3">{error}</p>}
        {threads.length === 0 ? (
          <p className="bg-white rounded-lg shadow-sm p-8 text-gray-600">
            No messages yet. Conversations start when an investor writes to a creator from an <Link className="text-primary-600 underline" to="/ideas">idea’s page</Link>.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <ul className="bg-white rounded-lg shadow-sm divide-y divide-gray-200 overflow-hidden">
              {threads.map((t) => (
                <li key={t.key}>
                  <button onClick={() => { setOpenKey(t.key); setError(''); }} aria-current={t.key === openKey} className={`w-full text-left p-4 hover:bg-gray-50 ${t.key === openKey ? 'bg-primary-50' : ''}`}>
                    <span className="flex justify-between gap-2 font-medium text-gray-900">
                      {t.otherName}
                      {t.unread > 0 && <span className="text-sm text-primary-700">{t.unread} new</span>}
                    </span>
                    <span className="block text-sm text-gray-500 truncate">{t.ideaTitle}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="md:col-span-2 bg-white rounded-lg shadow-sm p-6">
              {!thread ? (
                <p className="text-gray-600">Choose a conversation to read it.</p>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-gray-900">{thread.otherName}</h2>
                  <Link to={`/ideas/${thread.ideaId}`} className="text-sm text-primary-600 hover:underline">{thread.ideaTitle}</Link>
                  <ol className="my-6 space-y-3">
                    {thread.messages.map((m) => (
                      <li key={m.id} className={`max-w-[85%] w-fit rounded-lg px-4 py-3 ${m.senderId === me ? 'ml-auto bg-primary-50' : 'bg-gray-100'}`}>
                        <p className="whitespace-pre-wrap break-words text-gray-900">{m.body}</p>
                        <p className="mt-1 text-xs text-gray-600">{m.senderId === me ? 'You' : m.otherName}, {new Date(m.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                      </li>
                    ))}
                  </ol>
                  <form onSubmit={submit} className="space-y-3">
                    <label htmlFor="reply" className="form-label">Reply</label>
                    <textarea id="reply" rows={3} maxLength={2000} required className="input" value={reply} onChange={(e) => setReply(e.target.value)} />
                    <button className="btn btn-primary" disabled={sending}>{sending ? 'Sending...' : 'Send reply'}</button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
