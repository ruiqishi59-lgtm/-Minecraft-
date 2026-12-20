/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/PWAInstallButton';
import { toggleFullscreen } from './utils/fullscreen';

export default function App() {
  useEffect(() => {
    const handleF11 = (e: KeyboardEvent) => {
      if (e.key === 'F11' && !e.repeat) {
        e.preventDefault();
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleF11);
    return () => window.removeEventListener('keydown', handleF11);
  }, []);

  return (
    <ErrorBoundary>
      <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#5d98eb] select-none">
        <GameCanvas />
        <OfflineIndicator />
      </main>
    </ErrorBoundary>
  );
}
