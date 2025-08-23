import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { audioEngine, initializeAudio, playEffect, playMetronome, playNote, setAudioVolume } from '../utils/audioUtils.ts';

export default function Practice() {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [practiceTime, setPracticeTime] = useState(0);
  const [currentTempo, setCurrentTempo] = useState(120);
  const [practiceMode, setPracticeMode] = useState('both');
  const [audioReady, setAudioReady] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [metronomeActive, setMetronomeActive] = useState(false);

  // 音频初始化
  useEffect(() => {
    const setupAudio = async () => {
      try {
        const success = await initializeAudio();
        setAudioReady(success);
        
        if (success) {
          playEffect('success');
          console.log('🎵 练习页面音频就绪');
        } else {
          console.log('❌ 音频初始化失败');
        }
      } catch (error) {
        console.error('音频初始化错误:', error);
        setAudioReady(false);
      }
    };

    setupAudio();

    // 清理函数
    return () => {
      audioEngine.stopAll();
    };
  }, []);

  // 练习计时器
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying) {
      interval = setInterval(() => {
        setPracticeTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  // 节拍器
  useEffect(() => {
    let metronomeInterval: ReturnType<typeof setInterval>;
    
    if (metronomeActive && audioReady) {
      const intervalMs = 60000 / currentTempo; // BPM转换为毫秒间隔
      let beatCount = 0;
      
      metronomeInterval = setInterval(() => {
        const isStrongBeat = beatCount % 4 === 0; // 每4拍一个强拍
        playMetronome(isStrongBeat);
        beatCount++;
      }, intervalMs);
    }

    return () => {
      if (metronomeInterval) clearInterval(metronomeInterval);
    };
  }, [metronomeActive, currentTempo, audioReady]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (!audioReady) {
      console.log('音频未就绪，无法播放');
      return;
    }

    setIsPlaying(!isPlaying);
    playEffect('click');
  };

  const handleReset = () => {
    setIsPlaying(false);
    setPracticeTime(0);
    setMetronomeActive(false);
    audioEngine.stopAll();
    if (audioReady) playEffect('click');
  };

  const handleTempoChange = (direction: 'up' | 'down') => {
    if (direction === 'up' && currentTempo < 200) {
      setCurrentTempo(prev => prev + 5);
    } else if (direction === 'down' && currentTempo > 60) {
      setCurrentTempo(prev => prev - 5);
    }
    if (audioReady) playEffect('click');
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    setAudioVolume(newVolume);
    if (audioReady) {
      playNote('C', 4); // 播放测试音符
    }
  };

  const toggleMetronome = () => {
    if (!audioReady) {
      console.log('音频未就绪，无法启动节拍器');
      return;
    }
    
    setMetronomeActive(!metronomeActive);
    playEffect('click');
  };

  // 测试钢琴按键
  const testPianoKey = (note: string) => {
    if (!audioReady) {
      console.log('音频未就绪，无法播放音符');
      return;
    }
    
    playNote(note, 4);
  };

  const handleModeChange = (mode: string) => {
    setPracticeMode(mode);
    if (audioReady) playEffect('click');
  };

  return (
    <ScrollView style={styles.container}>
      {/* 头部 */}
      <View style={styles.header}>
        <Text style={styles.title}>🎹 钢琴练习</Text>
        <Text style={styles.subtitle}>专业练习模式</Text>
        
        {/* 音频状态指示器 */}
        <View style={[styles.audioStatus, audioReady ? styles.audioReady : styles.audioError]}>
          <Text style={styles.audioStatusText}>
            {audioReady ? '🔊 音频就绪' : '🔇 音频未就绪'}
          </Text>
        </View>
      </View>

      {/* 练习状态面板 */}
      <View style={styles.statusPanel}>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>练习时间</Text>
          <Text style={styles.statusValue}>{formatTime(practiceTime)}</Text>
        </View>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>当前速度</Text>
          <Text style={styles.statusValue}>{currentTempo} BPM</Text>
        </View>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>节拍器</Text>
          <Text style={styles.statusValue}>
            {metronomeActive ? '🔔 开启' : '🔕 关闭'}
          </Text>
        </View>
      </View>

      {/* 主控制面板 */}
      <View style={styles.controlPanel}>
        <View style={styles.mainControls}>
          <TouchableOpacity
            style={[styles.playButton, isPlaying && styles.playButtonActive]}
            onPress={handlePlayPause}
          >
            <Text style={styles.buttonText}>
              {isPlaying ? '⏸️ 暂停' : '▶️ 开始'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
            <Text style={styles.buttonText}>🔄 重置</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.metronomeButton, metronomeActive && styles.metronomeActive]}
            onPress={toggleMetronome}
          >
            <Text style={styles.buttonText}>
              {metronomeActive ? '🔔 节拍器' : '🔕 节拍器'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 速度和音量控制 */}
      <View style={styles.controlsSection}>
        <Text style={styles.sectionTitle}>🎵 音频控制</Text>
        
        {/* 速度控制 */}
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>速度: {currentTempo} BPM</Text>
          <View style={styles.controlButtons}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => handleTempoChange('down')}
            >
              <Text style={styles.controlButtonText}>🐌 慢</Text>
            </TouchableOpacity>
            
            <View style={styles.tempoDisplay}>
              <Text style={styles.tempoText}>{currentTempo}</Text>
            </View>
            
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => handleTempoChange('up')}
            >
              <Text style={styles.controlButtonText}>🚀 快</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 音量控制 */}
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>音量: {Math.round(volume * 100)}%</Text>
          <View style={styles.volumeControls}>
            {[0.2, 0.4, 0.6, 0.8, 1.0].map(vol => (
              <TouchableOpacity
                key={vol}
                style={[
                  styles.volumeButton,
                  Math.abs(volume - vol) < 0.1 && styles.volumeButtonActive
                ]}
                onPress={() => handleVolumeChange(vol)}
              >
                <Text style={[
                  styles.volumeButtonText,
                  Math.abs(volume - vol) < 0.1 && styles.volumeButtonTextActive
                ]}>
                  {Math.round(vol * 100)}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* 练习模式选择 */}
      <View style={styles.modeSection}>
        <Text style={styles.sectionTitle}>🤲 练习模式</Text>
        <View style={styles.modeButtons}>
          {[
            { key: 'left', label: '👈 左手', emoji: '👈' },
            { key: 'both', label: '🤝 双手', emoji: '🤝' },
            { key: 'right', label: '👉 右手', emoji: '👉' }
          ].map((mode) => (
            <TouchableOpacity
              key={mode.key}
              style={[
                styles.modeButton,
                practiceMode === mode.key && styles.modeButtonActive
              ]}
              onPress={() => handleModeChange(mode.key)}
            >
              <Text style={[
                styles.modeButtonText,
                practiceMode === mode.key && styles.modeButtonTextActive
              ]}>
                {mode.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 测试钢琴键盘 */}
      <View style={styles.pianoSection}>
        <Text style={styles.sectionTitle}>🎹 测试键盘</Text>
        <Text style={styles.pianoHint}>点击按键测试音频 {audioReady ? '🔊' : '🔇'}</Text>
        
        <View style={styles.piano}>
          <View style={styles.whiteKeys}>
            {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map(note => (
              <TouchableOpacity
                key={note}
                style={styles.whiteKey}
                onPress={() => testPianoKey(note)}
              >
                <Text style={styles.keyText}>{note}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.blackKeys}>
            {['C#', 'D#', '', 'F#', 'G#', 'A#', ''].map((note, index) => (
              note ? (
                <TouchableOpacity
                  key={note}
                  style={[styles.blackKey, { left: index * 45 + 32 }]}
                  onPress={() => testPianoKey(note)}
                />
              ) : (
                <View key={`empty-${index}`} />
              )
            ))}
          </View>
        </View>
      </View>

      {/* 练习提示 */}
      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>💡 练习建议</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            🎵 使用节拍器保持稳定节奏{'\n'}
            🎹 从慢速度开始，逐渐提高{'\n'}
            👂 仔细聆听音符的清晰度{'\n'}
            ⏰ 定期休息，避免疲劳{'\n'}
            📊 记录练习时间和进度
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 30,
    backgroundColor: '#dc2626',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#fecaca',
  },
  audioStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 10,
  },
  audioReady: {
    backgroundColor: '#10b981',
  },
  audioError: {
    backgroundColor: '#ef4444',
  },
  audioStatusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  statusPanel: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
  },
  statusItem: {
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  controlPanel: {
    margin: 20,
  },
  mainControls: {
    flexDirection: 'row',
    gap: 10,
  },
  playButton: {
    backgroundColor: '#10b981',
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  playButtonActive: {
    backgroundColor: '#ef4444',
  },
  resetButton: {
    backgroundColor: '#64748b',
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  metronomeButton: {
    backgroundColor: '#f59e0b',
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  metronomeActive: {
    backgroundColor: '#10b981',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  controlsSection: {
    margin: 20,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 15,
  },
  controlGroup: {
    marginBottom: 20,
  },
  controlLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 10,
  },
  controlButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlButton: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  controlButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  tempoDisplay: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  tempoText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  volumeControls: {
    flexDirection: 'row',
    gap: 8,
  },
  volumeButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  volumeButtonActive: {
    backgroundColor: '#3b82f6',
  },
  volumeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  volumeButtonTextActive: {
    color: '#ffffff',
  },
  modeSection: {
    margin: 20,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
  },
  modeButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modeButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#3b82f6',
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  modeButtonTextActive: {
    color: '#ffffff',
  },
  pianoSection: {
    margin: 20,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
  },
  pianoHint: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 15,
  },
  piano: {
    height: 120,
    position: 'relative',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    overflow: 'hidden',
  },
  whiteKeys: {
    flexDirection: 'row',
    height: '100%',
  },
  whiteKey: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 10,
  },
  keyText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  blackKeys: {
    position: 'absolute',
    top: 0,
    flexDirection: 'row',
    height: '60%',
    paddingHorizontal: 15,
  },
  blackKey: {
    position: 'absolute',
    width: 30,
    height: '100%',
    backgroundColor: '#1e293b',
    borderRadius: 4,
  },
  tipsSection: {
    margin: 20,
    marginBottom: 40,
  },
  tipCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  tipText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },
});
