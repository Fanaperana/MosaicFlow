import { WorkspaceProvider, useWorkspace } from './core/WorkspaceContext';
import { Canvas } from './components/Canvas';
import { WelcomeDialog } from './components/WelcomeDialog';

function AppContent() {
  const { workspacePath, isLoading } = useWorkspace();

  if (isLoading) {
    return (
      <div className="w-screen h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-zinc-400">Loading workspace...</span>
        </div>
      </div>
    );
  }

  if (!workspacePath) {
    return <WelcomeDialog />;
  }

  return <Canvas />;
}

function App() {
  return (
    <WorkspaceProvider>
      <AppContent />
    </WorkspaceProvider>
  );
}

export default App;
