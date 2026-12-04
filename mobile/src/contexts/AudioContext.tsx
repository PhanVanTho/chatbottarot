import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { AppStorage } from '../services/storage';

const AMBIENT_AUDIO_SOURCE = require('../../assets/audio/meditation_ambient.wav');
const AMBIENT_VOLUME = 0.18;

interface AudioContextValue {
  isAudioEnabled: boolean;
  isAudioReady: boolean;
  toggleAudio: () => Promise<void>;
  playFlipSfx: () => void;
}

const AudioContext = createContext<AudioContextValue>({
  isAudioEnabled: false,
  isAudioReady: false,
  toggleAudio: async () => {},
  playFlipSfx: () => {},
});

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const player = useAudioPlayer(AMBIENT_AUDIO_SOURCE);
  const playerRef = useRef(player);
  const isMutedRef = useRef<boolean>(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(false);
  const [isAudioReady, setIsAudioReady] = useState<boolean>(false);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  const startPlayback = useCallback(() => {
    const activePlayer = playerRef.current;
    if (!activePlayer || isMutedRef.current) return;
    try {
      activePlayer.loop = true;
      activePlayer.volume = AMBIENT_VOLUME;
      activePlayer.play();
    } catch {
      // Bỏ qua lỗi audio trên thiết bị không hỗ trợ codec
    }
  }, []);

  const pausePlayback = useCallback(() => {
    const activePlayer = playerRef.current;
    if (!activePlayer) return;
    try {
      activePlayer.pause();
    } catch {
      // Ignore pause errors if player released
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initAudio = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: false,
          interruptionMode: 'mixWithOthers',
        });
      } catch {
        // Ignore audio mode warnings on unsupported devices
      }

      if (playerRef.current) {
        playerRef.current.loop = true;
        playerRef.current.volume = AMBIENT_VOLUME;
      }

      const savedEnabled = await AppStorage.getAudioEnabled();
      if (!isMounted) return;

      isMutedRef.current = !savedEnabled;
      setIsAudioEnabled(savedEnabled);
      setIsAudioReady(true);

      if (savedEnabled && AppState.currentState === 'active') {
        startPlayback();
      }
    };

    initAudio();

    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        // Dừng ngay lập tức khi người dùng thoát ra màn hình chính / khóa máy
        pausePlayback();
      } else if (nextState === 'active') {
        if (!isMutedRef.current) {
          startPlayback();
        }
      }
    });

    return () => {
      isMounted = false;
      sub.remove();
      pausePlayback();
    };
  }, [pausePlayback, startPlayback]);

  const toggleAudio = useCallback(async () => {
    const nextEnabled = isMutedRef.current;
    isMutedRef.current = !nextEnabled;
    setIsAudioEnabled(nextEnabled);

    if (nextEnabled) {
      startPlayback();
    } else {
      pausePlayback();
    }

    await AppStorage.setAudioEnabled(nextEnabled);
  }, [pausePlayback, startPlayback]);

  const playFlipSfx = useCallback(() => {
    const activePlayer = playerRef.current;
    if (!activePlayer || isMutedRef.current) return;
    try {
      activePlayer.volume = 0.30;
      setTimeout(() => {
        if (playerRef.current && !isMutedRef.current) {
          playerRef.current.volume = AMBIENT_VOLUME;
        }
      }, 320);
    } catch {
      // Ignore volume modulation errors on unsupported devices
    }
  }, []);

  return (
    <AudioContext.Provider value={{ isAudioEnabled, isAudioReady, toggleAudio, playFlipSfx }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => useContext(AudioContext);

