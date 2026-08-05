import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createPost, fetchPost, publishPost, updatePost } from '../api';
import { useAuth } from '../AuthContext';
import type { Route } from '../routes';
import '../styles/forms.css';
import base from '../styles/base.module.css';
import styles from '../styles/PostEditor.module.css';

export function PostEditor({ id, onNavigate }: { id?: number; onNavigate: (r: Route) => void }) {
  const { token } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(id !== undefined);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id === undefined) return;
    fetchPost(id)
      .then((post) => {
        setTitle(post.title);
        setContent(post.content);
        setPublished(post.published);
        setLoading(false);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : 'Failed to load post');
        setLoading(false);
      });
  }, [id]);

  if (!token) return <p className={base.muted}>Log in to write a post.</p>;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (id === undefined) {
        const post = await createPost(title, content, token);
        onNavigate({ name: 'editor', id: post.id });
      } else {
        await updatePost(id, { title, content }, token);
        onNavigate({ name: 'dashboard' });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (id === undefined) return;
    setSaving(true);
    setError(null);
    try {
      await updatePost(id, { title, content }, token);
      await publishPost(id, token);
      onNavigate({ name: 'dashboard' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to publish post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className={base.muted}>Loading…</p>;

  return (
    <div className={styles['post-editor']}>
      <h1>{id === undefined ? 'New Post' : 'Edit Post'}</h1>
      <form onSubmit={handleSave}>
        <label>
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label>
          Content
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            required
          />
        </label>
        {error && <p className={base.error}>{error}</p>}
        <div className={styles['editor-actions']}>
          <button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save Draft'}
          </button>
          {id !== undefined && !published && (
            <button type="button" disabled={saving} onClick={handlePublish}>
              Save & Publish
            </button>
          )}
          <button type="button" onClick={() => onNavigate({ name: 'dashboard' })}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
