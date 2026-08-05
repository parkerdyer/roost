import { useEffect, useState } from 'react';
import { fetchPublishedPosts } from '../api';
import type { Post } from '../types';
import type { Route } from '../routes';
import base from '../styles/base.module.css';
import styles from '../styles/PostList.module.css';

export function PostList({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPublishedPosts()
      .then(setPosts)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load posts'));
  }, []);

  if (error) return <p className={base.error}>{error}</p>;
  if (!posts) return <p className={base.muted}>Loading posts…</p>;
  if (posts.length === 0) return <p className={base.muted}>No posts published yet.</p>;

  return (
    <ul className={styles['post-list']}>
      {posts.map((post) => (
        <li key={post.id}>
          <button
            type="button"
            className={styles['post-card']}
            onClick={() => onNavigate({ name: 'post', id: post.id })}
          >
            <h3>{post.title}</h3>
            <p className={base['post-meta']}>
              by {post.author.name ?? post.author.email} ·{' '}
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
            <p className={styles['post-excerpt']}>{post.content.slice(0, 160)}</p>
          </button>
        </li>
      ))}
    </ul>
  );
}
