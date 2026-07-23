import { lazy, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { Home } from './components/Home';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Templates, Trending, Stickers, Fonts } from './components/Gallery';
import { History, Projects, Profile, Settings, Help, About } from './components/Pages';

const Editor = lazy(() => import('./components/Editor').then(m => ({ default: m.Editor })));
const SmartMemeStudio = lazy(() => import('./components/AIGenerators').then(m => ({ default: m.SmartMemeStudio })));
const AICaptionGenerator = lazy(() => import('./components/AIGenerators').then(m => ({ default: m.AICaptionGenerator })));
const AIDialogueGenerator = lazy(() => import('./components/AIGenerators').then(m => ({ default: m.AIDialogueGenerator })));
const AIMemeGenerator = lazy(() => import('./components/AIGenerators').then(m => ({ default: m.AIMemeGenerator })));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function AppContent() {
  const { view } = useApp();
  let content;
  switch (view) {
    case 'home': content = <Home />; break;
    case 'editor': content = <Editor />; break;
    case 'smart-studio': content = <SmartMemeStudio />; break;
    case 'ai-meme': content = <AIMemeGenerator />; break;
    case 'ai-caption': content = <AICaptionGenerator />; break;
    case 'ai-dialogue': content = <AIDialogueGenerator />; break;
    case 'templates': content = <Templates />; break;
    case 'trending': content = <Trending />; break;
    case 'stickers': content = <Stickers />; break;
    case 'fonts': content = <Fonts />; break;
    case 'history': content = <History />; break;
    case 'projects': content = <Projects />; break;
    case 'profile': content = <Profile />; break;
    case 'settings': content = <Settings />; break;
    case 'help': content = <Help />; break;
    case 'about': content = <About />; break;
    default: content = <Home />;
  }
  return <Suspense fallback={<LoadingFallback />}>{content}</Suspense>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Layout>
          <AppContent />
        </Layout>
      </AppProvider>
    </ErrorBoundary>
  );
}
