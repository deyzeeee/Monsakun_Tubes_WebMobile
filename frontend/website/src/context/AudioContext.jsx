import { createContext, useCallback, useContext, useState } from 'react';
import {
  playCorrectSfx,
  playPlaceSfx,
  playRemoveSfx,
  playWrongSfx,
  setAudioEnabled,
  setPopupBgmDuck,
  startChillBgm,
  stopChillBgm,
} from '../utils/audio';

const AudioContextValue = createContext(null);

export function AudioProvider({ children }) {
  const [soundOn, setSoundOn] = useState(true);

  const toggleSound = useCallback(
    (shouldPlayBgmIfOn = false) => {
      const next = !soundOn;
      setSoundOn(next);
      setAudioEnabled(next);
      if (next) {
        if (shouldPlayBgmIfOn) startChillBgm();
        playPlaceSfx();
      } else {
        stopChillBgm();
      }
    },
    [soundOn]
  );

  return (
    <AudioContextValue.Provider
      value={{
        soundOn,
        toggleSound,
        startChillBgm,
        stopChillBgm,
        setPopupBgmDuck,
        playPlaceSfx,
        playRemoveSfx,
        playCorrectSfx,
        playWrongSfx,
      }}
    >
      {children}
    </AudioContextValue.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContextValue);
  if (!ctx) throw new Error('useAudio must be used within AudioProvider');
  return ctx;
}
