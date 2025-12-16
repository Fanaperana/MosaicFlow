import { useState, useEffect } from 'react';
import { useWorkspace } from '../core/WorkspaceContext';

export function WelcomeDialog() {
  const { createWorkspace, openWorkspace, tryRestoreLastSession, isLoading, error, isLoaded } = useWorkspace();
  const [workspaceName, setWorkspaceName] = useState('My Investigation');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [attemptedRestore, setAttemptedRestore] = useState(false);

  // Try to restore the last session on mount
  useEffect(() => {
    if (!attemptedRestore && !isLoaded) {
      setAttemptedRestore(true);
      tryRestoreLastSession().catch(() => {
        // Failed to restore, that's fine - show welcome dialog
      });
    }
  }, [attemptedRestore, isLoaded, tryRestoreLastSession]);

  const handleCreate = async () => {
    if (workspaceName.trim()) {
      await createWorkspace(workspaceName.trim());
    }
  };

  const handleOpen = async () => {
    await openWorkspace();
  };

  return (
    <div className="fixed inset-0 bg-zinc-950 flex items-center justify-center z-50">
      <div className="max-w-lg w-full mx-4">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-3xl font-bold text-white mb-2">MosaicFlow</h1>
          <p className="text-zinc-400">
            Create visual investigations with an infinite canvas
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Main Actions Card */}
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          {showCreateForm ? (
            /* Create New Workspace Form */
            <div className="p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Create New Workspace</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Workspace Name
                  </label>
                  <input
                    type="text"
                    className="w-full bg-zinc-800 text-white px-4 py-3 rounded-lg border border-zinc-700 focus:border-blue-500 focus:outline-none"
                    placeholder="My Investigation"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                    autoFocus
                  />
                </div>

                <p className="text-xs text-zinc-500">
                  A new folder will be created with this name containing your workspace files.
                </p>

                <div className="flex gap-3">
                  <button
                    className="flex-1 bg-zinc-800 text-zinc-300 py-3 rounded-lg hover:bg-zinc-700 transition-colors"
                    onClick={() => setShowCreateForm(false)}
                    disabled={isLoading}
                  >
                    Back
                  </button>
                  <button
                    className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-500 transition-colors font-medium disabled:opacity-50"
                    onClick={handleCreate}
                    disabled={isLoading || !workspaceName.trim()}
                  >
                    {isLoading ? 'Creating...' : 'Create Workspace'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Main Menu */
            <div className="divide-y divide-zinc-800">
              <button
                className="w-full p-6 text-left hover:bg-zinc-800/50 transition-colors group"
                onClick={() => setShowCreateForm(true)}
                disabled={isLoading}
              >
                <div className="flex items-center gap-4">
                  <div className="text-3xl">✨</div>
                  <div>
                    <h3 className="text-lg font-medium text-white group-hover:text-blue-400 transition-colors">
                      New Workspace
                    </h3>
                    <p className="text-sm text-zinc-500">
                      Start a new canvas workspace
                    </p>
                  </div>
                </div>
              </button>

              <button
                className="w-full p-6 text-left hover:bg-zinc-800/50 transition-colors group"
                onClick={handleOpen}
                disabled={isLoading}
              >
                <div className="flex items-center gap-4">
                  <div className="text-3xl">📂</div>
                  <div>
                    <h3 className="text-lg font-medium text-white group-hover:text-blue-400 transition-colors">
                      Open Workspace
                    </h3>
                    <p className="text-sm text-zinc-500">
                      Continue working on an existing investigation
                    </p>
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Features List */}
        <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-zinc-500">
            <span>📝</span> Rich markdown notes
          </div>
          <div className="flex items-center gap-2 text-zinc-500">
            <span>🖼</span> Images & media
          </div>
          <div className="flex items-center gap-2 text-zinc-500">
            <span>🔗</span> Link tracking
          </div>
          <div className="flex items-center gap-2 text-zinc-500">
            <span>📁</span> Local file storage
          </div>
        </div>

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-zinc-950/80 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-zinc-400">Loading...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
