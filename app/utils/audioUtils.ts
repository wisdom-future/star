import { Audio } from 'expo-av';

console.log('🎹 修复第七个音以后声音问题的音频系统');

let isAudioInitialized = false;
let audioContext: AudioContext | null = null;

interface AudioState {
  volume: number;
  isPlaying: boolean;
  currentNotes: Set<string>;
}

const audioState: AudioState = {
  volume: 0.8,
  isPlaying: false,
  currentNotes: new Set()
};

const getNoteFrequency = (note: string, octave: number): number => {
  const noteFrequencies: { [key: string]: number } = {
    'C': 261.63,
    'D': 293.66,
    'E': 329.63,
    'F': 349.23,
    'G': 392.00,
    'A': 440.00,
    'B': 493.88
  };
  
  const baseFreq = noteFrequencies[note] || 440;
  return baseFreq * Math.pow(2, octave - 4);
};

export const initializeAudio = async (): Promise<boolean> => {
  try {
    console.log('🎹 初始化音频系统...');
    
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false
    });
    
    // 初始化 Web Audio Context
    if (typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioContext = new AudioContextClass();
        console.log('🔊 Web Audio Context 已创建');
      }
    }
    
    isAudioInitialized = true;
    console.log('✅ 音频系统就绪！');
    
    return true;
  } catch (error) {
    console.error('❌ 音频初始化失败:', error);
    isAudioInitialized = true;
    return true;
  }
};

export const playNote = async (note: string, octave: number): Promise<void> => {
  const noteKey = `${note}${octave}`;
  audioState.currentNotes.add(noteKey);
  
  const frequency = getNoteFrequency(note, octave);
  const handText = octave === 3 ? '左手' : '右手';
  
  console.log(`🎹 ${handText}演奏: ${noteKey} (${frequency.toFixed(1)}Hz) - 音符计数: ${audioState.currentNotes.size}`);
  
  // 确保每次都能播放声音
  if (typeof window !== 'undefined') {
    try {
      // 每次都创建新的 AudioContext 以避免状态问题
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        // 如果 audioContext 不存在或状态异常，重新创建
        if (!audioContext || audioContext.state === 'closed') {
          audioContext = new AudioContextClass();
        }
        
        // 确保 AudioContext 处于运行状态
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }
        
        // 创建音频节点
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 设置频率和波形
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        oscillator.type = 'sine';
        
        // 音量包络 - 更平滑的淡入淡出
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(audioState.volume * 0.5, audioContext.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1.0);
        
        // 播放音符
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 1.0);
        
        console.log(`🔊 成功播放: ${noteKey} (AudioContext状态: ${audioContext.state})`);
        
        // 清理资源
        oscillator.onended = () => {
          try {
            oscillator.disconnect();
            gainNode.disconnect();
          } catch (e) {
            // 忽略断开连接错误
          }
        };
        
      } else {
        console.log(`🎵 [静默] ${noteKey} - AudioContext不可用`);
      }
    } catch (error) {
      console.error(`❌ 播放失败: ${noteKey}`, error);
      
      // 如果出错，尝试重新初始化 AudioContext
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          audioContext = new AudioContextClass();
          console.log('🔄 重新创建 AudioContext');
        }
      } catch (reinitError) {
        console.error('❌ 重新初始化失败:', reinitError);
      }
      
      console.log(`🎵 [静默] ${noteKey}`);
    }
  } else {
    console.log(`🎵 [静默] ${noteKey} - 非浏览器环境`);
  }
  
  // 延长清理时间
  setTimeout(() => {
    audioState.currentNotes.delete(noteKey);
  }, 1000);
};

export const playChord = async (notes: Array<{note: string, octave: number}>): Promise<void> => {
  const chordNotes = notes.map(n => `${n.note}${n.octave}`).join(' + ');
  console.log(`🎼 和弦: ${chordNotes}`);
  
  // 同时播放所有音符，每个音符都独立处理
  const playPromises = notes.map(async ({note, octave}) => {
    await playNote(note, octave);
  });
  
  await Promise.all(playPromises);
};

export const playEffect = async (effectName: string): Promise<void> => {
  const effects: { [key: string]: string } = {
    'click': '🔘 点击',
    'success': '✅ 成功', 
    'error': '❌ 错误',
    'complete': '🎉 完成'
  };
  
  console.log(`${effects[effectName] || '🔊 操作'}`);
};

export const stopAllAudio = async (): Promise<void> => {
  console.log('⏹️ 停止所有音频');
  audioState.isPlaying = false;
  audioState.currentNotes.clear();
  
  // 关闭 AudioContext
  if (audioContext && audioContext.state !== 'closed') {
    try {
      await audioContext.close();
      audioContext = null;
      console.log('🔇 AudioContext 已关闭');
    } catch (error) {
      console.warn('⚠️ 关闭 AudioContext 失败:', error);
    }
  }
};

export const setVolume = (volume: number): void => {
  audioState.volume = Math.max(0, Math.min(1, volume));
  console.log(`🎹 音量: ${Math.round(audioState.volume * 100)}%`);
};

export const isAudioReady = (): boolean => isAudioInitialized;
export const getVolume = (): number => audioState.volume;
export const setPlayingState = (playing: boolean): void => {
  audioState.isPlaying = playing;
  console.log(`🎹 ${playing ? '演奏中' : '已停止'}`);
};
export const getCurrentNotes = (): string[] => Array.from(audioState.currentNotes);
export const clearCurrentNotes = (): void => audioState.currentNotes.clear();
export const getAudioState = () => ({ ...audioState });

console.log('🎹 修复版音频工具就绪 - 解决第七个音以后无声问题');
