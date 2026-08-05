import { useAuth } from '../AuthContext';
import type { Route } from '../routes';
import styles from '../styles/Nav.module.css';

export function Nav({ route, onNavigate }: { route: Route; onNavigate: (r: Route) => void }) {
  const { user, logout } = useAuth();

  return (
    <header className={styles.nav}>
      <button type="button" className={styles.brand} onClick={() => onNavigate({ name: 'home' })}>
        Roost
      </button>
      <nav className={styles['nav-links']}>
        <button
          type="button"
          className={route.name === 'home' ? styles.active : ''}
          onClick={() => onNavigate({ name: 'home' })}
        >
          Posts
        </button>
        {user && (
          <>
            <button
              type="button"
              className={route.name === 'dashboard' ? styles.active : ''}
              onClick={() => onNavigate({ name: 'dashboard' })}
            >
              My Drafts
            </button>
            <button
              type="button"
              className={route.name === 'editor' && route.id === undefined ? styles.active : ''}
              onClick={() => onNavigate({ name: 'editor' })}
            >
              New Post
            </button>
          </>
        )}
      </nav>
      <div className={styles['nav-user']}>
        {user ? (
          <>
            <span className={styles['nav-user-name']}>{user.name ?? user.email}</span>
            <button
              type="button"
              onClick={() => {
                logout();
                onNavigate({ name: 'home' });
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <button type="button" onClick={() => onNavigate({ name: 'auth' })}>
            Log in
          </button>
        )}
      </div>
    </header>
  );
}
