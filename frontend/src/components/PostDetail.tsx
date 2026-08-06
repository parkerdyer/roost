import { useEffect, useState } from 'react';
import { fetchPost } from '../api';
import type { Post } from '../types';
import type { Route } from '../routes';
import base from '../styles/base.module.css';
import styles from '../styles/PostDetail.module.css';

export function PostDetail({ id, onNavigate }: { id: number; onNavigate: (r: Route) => void }) {
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPost(null);
    setError(null);
    fetchPost(id)
      .then(setPost)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load post'));
  }, [id]);

  if (error) return <p className={base.error}>{error}</p>;
  if (!post) return <p className={base.muted}>Loading…</p>;

  return (
    <article>
      <button type="button" className={styles['back-link']} onClick={() => onNavigate({ name: 'home' })}>
        ← Back to posts
      </button>
      <h1>{post.title}</h1>
      <p className={base['post-meta']}>
        by {post.author.name ?? post.author.email} · {new Date(post.createdAt).toLocaleDateString()}
      </p>
      <div className={styles['post-content']}>
        {post.content.split('\n').map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
