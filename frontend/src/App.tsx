import { useState } from 'react';
import styles from './styles/base.module.css';
import { AuthProvider } from './AuthContext';
import { Nav } from './components/Nav';
import { PostList } from './components/PostList';
import { PostDetail } from './components/PostDetail';
import { AuthForm } from './components/AuthForm';
import { Dashboard } from './components/Dashboard';
import { PostEditor } from './components/PostEditor';
import type { Route } from './routes';

function AppShell() {
  const [route, setRoute] = useState<Route>({ name: 'home' });

  return (
    <div className={styles.app}>
      <Nav route={route} onNavigate={setRoute} />
      <main className={styles['app-main']}>
        {route.name === 'home' && <PostList onNavigate={setRoute} />}
        {route.name === 'post' && <PostDetail id={route.id} onNavigate={setRoute} />}
        {route.name === 'auth' && <AuthForm onNavigate={setRoute} />}
        {route.name === 'dashboard' && <Dashboard onNavigate={setRoute} />}
        {route.name === 'editor' && <PostEditor id={route.id} onNavigate={setRoute} />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
