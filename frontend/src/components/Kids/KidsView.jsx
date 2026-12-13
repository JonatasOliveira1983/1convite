import React from 'react';
import ArcadeHub from '../Arcade/ArcadeHub';

// Mantido para compatibilidade: delega ao hub unificado dos 6 jogos já no modo Kids
export default function KidsView({ onBack, darkMode = false, userCoins = 0, setUserCoins, userEmail = '' }) {
  return (
    <ArcadeHub
      darkMode={darkMode}
      userCoins={userCoins}
      setUserCoins={setUserCoins}
      userEmail={userEmail}
      initialGame="kids"
      onExit={onBack}
    />
  );
}
