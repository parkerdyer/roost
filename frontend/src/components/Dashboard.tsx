import { useEffect, useState } from 'react';
import { deletePost, fetchMyPosts, publishPost } from '../api';
import type { Post } from '../types';
import { useAuth } from '../AuthContext';
import type { Route } from '../routes';
import base from '../styles/base.module.css';
import styles from '../styles/Dashboard.module.css';

export function Dashboard({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const { token } = useAuth();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    fetchMyPosts(token)
      .then(setPosts)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load posts'));
  }, [token]);

  if (!token) return <p className={base.muted}>Log in to see your posts.</p>;

  const handlePublish = async (id: number) => {
    setBusyId(id);
    try {
      const updated = await publishPost(id, token);
      setPosts((prev) => prev?.map((p) => (p.id === id ? updated : p)) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to publish post');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setBusyId(id);
    try {
      await deletePost(id, token);
      setPosts((prev) => prev?.filter((p) => p.id !== id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete post');
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <p className={base.error}>{error}</p>;
  if (!posts) return <p className={base.muted}>Loading…</p>;

  const drafts = posts.filter((p) => !p.published);
  const published = posts.filter((p) => p.published);

  const renderPost = (post: Post) => (
    <li key={post.id} className={styles['dashboard-row']}>
      <div>
        <h3>{post.title}</h3>
        <p className={base['post-meta']}>
          {post.published ? 'Published' : 'Draft'} · updated{' '}
          {new Date(post.updatedAt).toLocaleDateString()}
        </p>
      </div>
      <div className={styles['dashboard-actions']}>
        {post.published && (
          <button type="button" onClick={() => onNavigate({ name: 'post', id: post.id })}>
            View
          </button>
        )}
        <button type="button" onClick={() => onNavigate({ name: 'editor', id: post.id })}>
          Edit
        </button>
        {!post.published && (
          <button type="button" disabled={busyId === post.id} onClick={() => handlePublish(post.id)}>
            Publish
          </button>
        )}
        <button
          type="button"
          className={styles.danger}
          disabled={busyId === post.id}
          onClick={() => handleDelete(post.id)}
        >
          Delete
        </button>
      </div>
    </li>
  );

  return (
    <div className={styles.dashboard}>
      <div className={styles['dashboard-header']}>
        <h1>My Posts</h1>
        <button type="button" onClick={() => onNavigate({ name: 'editor' })}>
          New Post
        </button>
      </div>

      <h2>Drafts</h2>
      {drafts.length === 0 ? (
        <p className={base.muted}>No drafts. Start writing something new.</p>
      ) : (
        <ul className={styles['dashboard-list']}>{drafts.map(renderPost)}</ul>
      )}

      <h2>Published</h2>
      {published.length === 0 ? (
        <p className={base.muted}>Nothing published yet.</p>
      ) : (
        <ul className={styles['dashboard-list']}>{published.map(renderPost)}</ul>
      )}
    </div>
  );
}
