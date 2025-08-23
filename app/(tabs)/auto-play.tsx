import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import MusicStaff from '../../components/MusicStaff';
import {
  initializeAudio,
  playChord,
  playNote,
  setPlayingState,
  setVolume,
  stopAllAudio
} from '../utils/audioUtils';

const { width } = Dimensions.get('window');

interface Note {
  id: string;
  note: string;
  octave: number;
  duration: number;
  timing: number;
  hand: 'left' | 'right';
  measure: number;
  beat: number;
  noteType: 'quarter' | 'half' | 'whole';
}

type PlayMode = 'both' | 'right' | 'left';

// 按照图片的完整小星星音符数据
const sampleSongs: { [key: string]: Note[] } = {
  '小星星': [
    // 第1小节
    { id: 'r1', note: 'C', octave: 4, duration: 500, timing: 0, hand: 'right', measure: 1, beat: 1, noteType: 'quarter' },
    { id: 'l1', note: 'C', octave: 3, duration: 1000, timing: 0, hand: 'left', measure: 1, beat: 1, noteType: 'half' },
    { id: 'r2', note: 'C', octave: 4, duration: 500, timing: 500, hand: 'right', measure: 1, beat: 2, noteType: 'quarter' },
    { id: 'r3', note: 'G', octave: 4, duration: 500, timing: 1000, hand: 'right', measure: 1, beat: 3, noteType: 'quarter' },
    { id: 'l2', note: 'G', octave: 3, duration: 1000, timing: 1000, hand: 'left', measure: 1, beat: 3, noteType: 'half' },
    { id: 'r4', note: 'G', octave: 4, duration: 500, timing: 1500, hand: 'right', measure: 1, beat: 4, noteType: 'quarter' },

    // 第2小节
    { id: 'r5', note: 'A', octave: 4, duration: 500, timing: 2000, hand: 'right', measure: 2, beat: 1, noteType: 'quarter' },
    { id: 'l3', note: 'C', octave: 3, duration: 1000, timing: 2000, hand: 'left', measure: 2, beat: 1, noteType: 'half' },
    { id: 'r6', note: 'A', octave: 4, duration: 500, timing: 2500, hand: 'right', measure: 2, beat: 2, noteType: 'quarter' },
    { id: 'r7', note: 'G', octave: 4, duration: 1000, timing: 3000, hand: 'right', measure: 2, beat: 3, noteType: 'half' },
    { id: 'l4', note: 'G', octave: 3, duration: 1000, timing: 3000, hand: 'left', measure: 2, beat: 3, noteType: 'half' },

    // 第3小节
    { id: 'r8', note: 'F', octave: 4, duration: 500, timing: 4000, hand: 'right', measure: 3, beat: 1, noteType: 'quarter' },
    { id: 'l5', note: 'A', octave: 3, duration: 1000, timing: 4000, hand: 'left', measure: 3, beat: 1, noteType: 'half' },
    { id: 'r9', note: 'F', octave: 4, duration: 500, timing: 4500, hand: 'right', measure: 3, beat: 2, noteType: 'quarter' },
    { id: 'r10', note: 'E', octave: 4, duration: 500, timing: 5000, hand: 'right', measure: 3, beat: 3, noteType: 'quarter' },
    { id: 'l6', note: 'C', octave: 3, duration: 1000, timing: 5000, hand: 'left', measure: 3, beat: 3, noteType: 'half' },
    { id: 'r11', note: 'E', octave: 4, duration: 500, timing: 5500, hand: 'right', measure: 3, beat: 4, noteType: 'quarter' },

    // 第4小节
    { id: 'r12', note: 'D', octave: 4, duration: 500, timing: 6000, hand: 'right', measure: 4, beat: 1, noteType: 'quarter' },
    { id: 'l7', note: 'F', octave: 3, duration: 500, timing: 6000, hand: 'left', measure: 4, beat: 1, noteType: 'quarter' },
    { id: 'r13', note: 'D', octave: 4, duration: 500, timing: 6500, hand: 'right', measure: 4, beat: 2, noteType: 'quarter' },
    { id: 'l8', note: 'G', octave: 3, duration: 500, timing: 6500, hand: 'left', measure: 4, beat: 2, noteType: 'quarter' },
    { id: 'r14', note: 'C', octave: 4, duration: 1000, timing: 7000, hand: 'right', measure: 4, beat: 3, noteType: 'half' },
    { id: 'l9', note: 'C', octave: 3, duration: 1000, timing: 7000, hand: 'left', measure: 4, beat: 3, noteType: 'half' },

    // 继续添加剩余小节...
    { id: 'r15', note: 'G', octave: 4, duration: 500, timing: 8000, hand: 'right', measure: 5, beat: 1, noteType: 'quarter' },
    { id: 'l10', note: 'C', octave: 3, duration: 1000, timing: 8000, hand: 'left', measure: 5, beat: 1, noteType: 'half' },
    { id: 'r16', note: 'G', octave: 4, duration: 500, timing: 8500, hand: 'right', measure: 5, beat: 2, noteType: 'quarter' },
    { id: 'r17', note: 'F', octave: 4, duration: 500, timing: 9000, hand: 'right', measure: 5, beat: 3, noteType: 'quarter' },
    { id: 'l11', note: 'A', octave: 3, duration: 1000, timing: 9000, hand: 'left', measure: 5, beat: 3, noteType: 'half' },
    { id: 'r18', note: 'F', octave: 4, duration: 500, timing: 9500, hand: 'right', measure: 5, beat: 4, noteType: 'quarter' },

    { id: 'r19', note: 'E', octave: 4, duration: 500, timing: 10000, hand: 'right', measure: 6, beat: 1, noteType: 'quarter' },
    { id: 'l12', note: 'C', octave: 3, duration: 1000, timing: 10000, hand: 'left', measure: 6, beat: 1, noteType: 'half' },
    { id: 'r20', note: 'E', octave: 4, duration: 500, timing: 10500, hand: 'right', measure: 6, beat: 2, noteType: 'quarter' },
    { id: 'r21', note: 'D', octave: 4, duration: 1000, timing: 11000, hand: 'right', measure: 6, beat: 3, noteType: 'half' },
    { id: 'l13', note: 'G', octave: 3, duration: 1000, timing: 11000, hand: 'left', measure: 6, beat: 3, noteType: 'half' },

    { id: 'r22', note: 'G', octave: 4, duration: 500, timing: 12000, hand: 'right', measure: 7, beat: 1, noteType: 'quarter' },
    { id: 'l14', note: 'C', octave: 3, duration: 1000, timing: 12000, hand: 'left', measure: 7, beat: 1, noteType: 'half' },
    { id: 'r23', note: 'G', octave: 4, duration: 500, timing: 12500, hand: 'right', measure: 7, beat: 2, noteType: 'quarter' },
    { id: 'r24', note: 'F', octave: 4, duration: 500, timing: 13000, hand: 'right', measure: 7, beat: 3, noteType: 'quarter' },
    { id: 'l15', note: 'A', octave: 3, duration: 1000, timing: 13000, hand: 'left', measure: 7, beat: 3, noteType: 'half' },
    { id: 'r25', note: 'F', octave: 4, duration: 500, timing: 13500, hand: 'right', measure: 7, beat: 4, noteType: 'quarter' },

    { id: 'r26', note: 'E', octave: 4, duration: 500, timing: 14000, hand: 'right', measure: 8, beat: 1, noteType: 'quarter' },
    { id: 'l16', note: 'C', octave: 3, duration: 1000, timing: 14000, hand: 'left', measure: 8, beat: 1, noteType: 'half' },
    { id: 'r27', note: 'E', octave: 4, duration: 500, timing: 14500, hand: 'right', measure: 8, beat: 2, noteType: 'quarter' },
    { id: 'r28', note: 'D', octave: 4, duration: 1000, timing: 15000, hand: 'right', measure: 8, beat: 3, noteType: 'half' },
    { id: 'l17', note: 'G', octave: 3, duration: 1000, timing: 15000, hand: 'left', measure: 8, beat: 3, noteType: 'half' },

    { id: 'r29', note: 'C', octave: 4, duration: 500, timing: 16000, hand: 'right', measure: 9, beat: 1, noteType: 'quarter' },
    { id: 'l18', note: 'C', octave: 3, duration: 1000, timing: 16000, hand: 'left', measure: 9, beat: 1, noteType: 'half' },
    { id: 'r30', note: 'C', octave: 4, duration: 500, timing: 16500, hand: 'right', measure: 9, beat: 2, noteType: 'quarter' },
    { id: 'r31', note: 'G', octave: 4, duration: 500, timing: 17000, hand: 'right', measure: 9, beat: 3, noteType: 'quarter' },
    { id: 'l19', note: 'G', octave: 3, duration: 1000, timing: 17000, hand: 'left', measure: 9, beat: 3, noteType: 'half' },
    { id: 'r32', note: 'G', octave: 4, duration: 500, timing: 17500, hand: 'right', measure: 9, beat: 4, noteType: 'quarter' },

    { id: 'r33', note: 'A', octave: 4, duration: 500, timing: 18000, hand: 'right', measure: 10, beat: 1, noteType: 'quarter' },
    { id: 'l20', note: 'C', octave: 3, duration: 1000, timing: 18000, hand: 'left', measure: 10, beat: 1, noteType: 'half' },
    { id: 'r34', note: 'A', octave: 4, duration: 500, timing: 18500, hand: 'right', measure: 10, beat: 2, noteType: 'quarter' },
    { id: 'r35', note: 'G', octave: 4, duration: 1000, timing: 19000, hand: 'right', measure: 10, beat: 3, noteType: 'half' },
    { id: 'l21', note: 'G', octave: 3, duration: 1000, timing: 19000, hand: 'left', measure: 10, beat: 3, noteType: 'half' },

    { id: 'r36', note: 'F', octave: 4, duration: 500, timing: 20000, hand: 'right', measure: 11, beat: 1, noteType: 'quarter' },
    { id: 'l22', note: 'A', octave: 3, duration: 1000, timing: 20000, hand: 'left', measure: 11, beat: 1, noteType: 'half' },
    { id: 'r37', note: 'F', octave: 4, duration: 500, timing: 20500, hand: 'right', measure: 11, beat: 2, noteType: 'quarter' },
    { id: 'r38', note: 'E', octave: 4, duration: 500, timing: 21000, hand: 'right', measure: 11, beat: 3, noteType: 'quarter' },
    { id: 'l23', note: 'C', octave: 3, duration: 1000, timing: 21000, hand: 'left', measure: 11, beat: 3, noteType: 'half' },
    { id: 'r39', note: 'E', octave: 4, duration: 500, timing: 21500, hand: 'right', measure: 11, beat: 4, noteType: 'quarter' },

    // 最后一小节 - 确保这些音符能播放
    { id: 'r40', note: 'D', octave: 4, duration: 500, timing: 22000, hand: 'right', measure: 12, beat: 1, noteType: 'quarter' },
    { id: 'l24', note: 'F', octave: 3, duration: 500, timing: 22000, hand: 'left', measure: 12, beat: 1, noteType: 'quarter' },
    { id: 'r41', note: 'D', octave: 4, duration: 500, timing: 22500, hand: 'right', measure: 12, beat: 2, noteType: 'quarter' },
    { id: 'l25', note: 'G', octave: 3, duration: 500, timing: 22500, hand: 'left', measure: 12, beat: 2, noteType: 'quarter' },
    { id: 'r42', note: 'C', octave: 4, duration: 2000, timing: 23000, hand: 'right', measure: 12, beat: 3, noteType: 'half' },
    { id: 'l26', note: 'C', octave: 3, duration: 2000, timing: 23000, hand: 'left', measure: 12, beat: 3, noteType: 'half' },
  ]
};

export default function AutoPlay() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState<string>('小星星');
  const [playMode, setPlayMode] = useState<PlayMode>('both');
  const [bpm, setBpm] = useState(120);
  const [playingNotes, setPlayingNotes] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState(0);
  const [audioReady, setAudioReady] = useState(false);
  const [currentMeasure, setCurrentMeasure] = useState(1);
  const [currentBeat, setCurrentBeat] = useState(1);
  const [volume, setVolumeState] = useState(80);
  
  const currentNoteIndexRef = useRef(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const playbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const getFilteredNotes = (): Note[] => {
    const allNotes = sampleSongs[currentSong] || [];
    switch (playMode) {
      case 'right':
        return allNotes.filter(note => note.hand === 'right').sort((a, b) => a.timing - b.timing);
      case 'left':
        return allNotes.filter(note => note.hand === 'left').sort((a, b) => a.timing - b.timing);
      case 'both':
      default:
        return allNotes.sort((a, b) => a.timing - b.timing);
    }
  };
  
  const currentNotes: Note[] = getFilteredNotes();

  useEffect(() => {
    const setupAudio = async () => {
      console.log('🎹 初始化钢琴系统...');
      const success = await initializeAudio();
      setAudioReady(success);
      if (success) {
        setVolume(volume / 100);
        console.log('✅ 钢琴系统就绪！');
      }
    };
    setupAudio();
  }, []);

  useEffect(() => {
    if (isPlaying && audioReady && currentNotes.length > 0) {
      setPlayingState(true);
      startPlayback();
    } else {
      setPlayingState(false);
      stopPlayback();
    }
    return () => stopPlayback();
  }, [isPlaying, audioReady, currentNotes]);

  const startPlayback = () => {
    console.log(`🎹 开始演奏《小星星》- ${getPlayModeText()}`);
    console.log(`🎵 音符总数: ${currentNotes.length}`);
    
    if (currentNoteIndexRef.current >= currentNotes.length) {
      currentNoteIndexRef.current = 0;
      setDisplayIndex(0);
      setProgress(0);
      setCurrentMeasure(1);
      setCurrentBeat(1);
    }
    
    playNoteSequence();
  };

  const stopPlayback = () => {
    if (playbackTimer.current) {
      clearTimeout(playbackTimer.current);
      playbackTimer.current = null;
    }
    setPlayingNotes(new Set());
    stopAllAudio();
  };

  const playNoteSequence = () => {
    const noteIndex = currentNoteIndexRef.current;
    
    if (noteIndex >= currentNotes.length) {
      console.log('🎊 《小星星》演奏完成！包括最后几个音！');
      setIsPlaying(false);
      currentNoteIndexRef.current = 0;
      setDisplayIndex(0);
      setProgress(100);
      setCurrentMeasure(1);
      setCurrentBeat(1);
      return;
    }

    const currentTiming = currentNotes[noteIndex].timing;
    const simultaneousNotes = currentNotes.filter(note => note.timing === currentTiming);
    
    const notesToPlay = simultaneousNotes.filter(note => 
      playMode === 'both' || 
      (playMode === 'right' && note.hand === 'right') || 
      (playMode === 'left' && note.hand === 'left')
    );

    if (notesToPlay.length > 1) {
      playChord(notesToPlay.map(note => ({note: note.note, octave: note.octave})));
    } else if (notesToPlay.length === 1) {
      playNote(notesToPlay[0].note, notesToPlay[0].octave);
    }

    notesToPlay.forEach(note => {
      const handText = note.hand === 'right' ? '右手' : '左手';
      console.log(`🎵 ${handText}: ${note.note}${note.octave} - 第${note.measure}小节第${note.beat}拍`);
      
      setPlayingNotes(prev => new Set(prev).add(note.id));
      setTimeout(() => {
        setPlayingNotes(prev => {
          const newSet = new Set(prev);
          newSet.delete(note.id);
          return newSet;
        });
      }, note.noteType === 'half' ? 1000 : 600);
    });

    if (simultaneousNotes.length > 0) {
      const firstNote = simultaneousNotes[0];
      setCurrentMeasure(firstNote.measure);
      setCurrentBeat(firstNote.beat);
      setDisplayIndex(noteIndex);
      setProgress((noteIndex + 1) / currentNotes.length * 100);
    }

    let nextIndex = noteIndex + 1;
    while (nextIndex < currentNotes.length && currentNotes[nextIndex].timing === currentTiming) {
      nextIndex++;
    }
    
    currentNoteIndexRef.current = nextIndex;

    if (nextIndex < currentNotes.length) {
      const nextNote = currentNotes[nextIndex];
      const baseDelay = nextNote.timing - currentTiming;
      const bpmMultiplier = 120 / bpm;
      const actualDelay = Math.max(300, baseDelay * bpmMultiplier);
      
      playbackTimer.current = setTimeout(() => {
        playNoteSequence();
      }, actualDelay);
    } else {
      // 确保最后几个音符播放完成后再结束
      const finalDelay = simultaneousNotes[0]?.duration || 2000;
      setTimeout(() => {
        console.log('🎹 最后几个音符播放完成！');
        setIsPlaying(false);
        currentNoteIndexRef.current = 0;
        setDisplayIndex(0);
        setProgress(100);
        setCurrentMeasure(1);
        setCurrentBeat(1);
      }, finalDelay);
    }
  };

  const getPlayModeText = () => {
    switch (playMode) {
      case 'right': return '右手旋律';
      case 'left': return '左手伴奏';
      case 'both': return '双手合奏';
      default: return '双手合奏';
    }
  };

  const handlePlay = async () => {
    if (!audioReady) {
      const success = await initializeAudio();
      setAudioReady(success);
      if (!success) return;
    }
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    setIsPlaying(false);
    currentNoteIndexRef.current = 0;
    setDisplayIndex(0);
    setProgress(0);
    setCurrentMeasure(1);
    setCurrentBeat(1);
    setPlayingNotes(new Set());
  };

  const handlePlayModeChange = (mode: PlayMode) => {
    setPlayMode(mode);
    handleStop();
  };

  const handleBpmChange = (newBpm: number) => {
    setBpm(newBpm);
    if (isPlaying) {
      setIsPlaying(false);
      setTimeout(() => setIsPlaying(true), 300);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolumeState(newVolume);
    setVolume(newVolume / 100);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🎹 小星星钢琴演奏</Text>
        <Text style={styles.subtitle}>完整版 · 按图片显示 · 修复最后几个音</Text>
        
        <View style={[styles.audioStatus, audioReady ? styles.audioReady : styles.audioError]}>
          <Text style={styles.audioStatusText}>
            {audioReady ? '🎹 音频就绪' : '🔇 音频未就绪'}
          </Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <Text style={styles.sectionTitle}>📊 演奏进度</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          第{currentMeasure}小节 第{currentBeat}拍 | 进度: {progress.toFixed(1)}%
        </Text>
        <Text style={styles.modeInfo}>
          模式: {getPlayModeText()} | 速度: {bpm}BPM | 音量: {volume}%
        </Text>
      </View>

      <View style={styles.staffSection}>
        <Text style={styles.sectionTitle}>🎼 小星星乐谱演奏</Text>
        {currentNotes.length > 0 && (
          <MusicStaff 
            notes={sampleSongs[currentSong] || []}
            currentIndex={displayIndex}
            playingNotes={playingNotes}
            playMode={playMode}
          />
        )}
      </View>

      <View style={styles.controlPanel}>
        <Text style={styles.sectionTitle}>🎛️ 演奏控制</Text>
        
        <View style={styles.mainControls}>
          <TouchableOpacity
            style={[styles.playButton, isPlaying && styles.playButtonActive]}
            onPress={handlePlay}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? '⏸️ 暂停演奏' : '▶️ 开始演奏'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
            <Text style={styles.stopButtonText}>⏹️ 停止</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.playModeButtons}>
          {['both', 'right', 'left'].map((mode) => (
            <TouchableOpacity
              key={mode}
              style={[
                styles.playModeButton,
                playMode === mode && styles.playModeButtonActive
              ]}
              onPress={() => handlePlayModeChange(mode as PlayMode)}
            >
              <Text style={[
                styles.playModeButtonText,
                playMode === mode && styles.playModeButtonTextActive
              ]}>
                {mode === 'both' ? '🙌 双手' : mode === 'right' ? '🤚 右手' : '🤚 左手'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.speedControls}>
          <Text style={styles.controlLabel}>🎚️ 速度: {bpm} BPM</Text>
          <View style={styles.speedButtons}>
            {[80, 100, 120, 140].map(speed => (
              <TouchableOpacity
                key={speed}
                style={[
                  styles.speedButton,
                  bpm === speed && styles.speedButtonActive
                ]}
                onPress={() => handleBpmChange(speed)}
              >
                <Text style={[
                  styles.speedButtonText,
                  bpm === speed && styles.speedButtonTextActive
                ]}>
                  {speed}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.volumeControls}>
          <Text style={styles.controlLabel}>🔊 音量: {volume}%</Text>
          <View style={styles.volumeButtons}>
            {[40, 60, 80, 100].map(vol => (
              <TouchableOpacity
                key={vol}
                style={[
                  styles.volumeButton,
                  volume === vol && styles.volumeButtonActive
                ]}
                onPress={() => handleVolumeChange(vol)}
              >
                <Text style={[
                  styles.volumeButtonText,
                  volume === vol && styles.volumeButtonTextActive
                ]}>
                  {vol}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { alignItems: 'center', paddingTop: 40, paddingBottom: 30, backgroundColor: '#059669' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#d1fae5' },
  audioStatus: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, marginTop: 12 },
  audioReady: { backgroundColor: '#10b981' },
  audioError: { backgroundColor: '#ef4444' },
  audioStatusText: { color: '#ffffff', fontSize: 13, fontWeight: '600' },
  
  progressSection: { margin: 20, backgroundColor: '#ffffff', padding: 20, borderRadius: 12, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 15 },
  progressBar: { height: 10, backgroundColor: '#e2e8f0', borderRadius: 5, overflow: 'hidden', marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: '#10b981' },
  progressText: { fontSize: 15, color: '#64748b', textAlign: 'center', marginBottom: 6 },
  modeInfo: { fontSize: 12, color: '#059669', textAlign: 'center', fontWeight: '600' },
  
  staffSection: { margin: 20 },
  controlPanel: { margin: 20, backgroundColor: '#ffffff', padding: 20, borderRadius: 12, elevation: 2 },
  mainControls: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  playButton: { backgroundColor: '#10b981', flex: 1, padding: 20, borderRadius: 12, alignItems: 'center' },
  playButtonActive: { backgroundColor: '#ef4444' },
  playButtonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
  stopButton: { backgroundColor: '#64748b', flex: 1, padding: 20, borderRadius: 12, alignItems: 'center' },
  stopButtonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },

  playModeButtons: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  playModeButton: { flex: 1, backgroundColor: '#f1f5f9', padding: 12, borderRadius: 8, alignItems: 'center' },
  playModeButtonActive: { backgroundColor: '#059669' },
  playModeButtonText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  playModeButtonTextActive: { color: '#ffffff' },

  speedControls: { marginBottom: 20 },
  controlLabel: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginBottom: 10 },
  speedButtons: { flexDirection: 'row', gap: 8 },
  speedButton: { flex: 1, backgroundColor: '#f1f5f9', padding: 10, borderRadius: 6, alignItems: 'center' },
  speedButtonActive: { backgroundColor: '#059669' },
  speedButtonText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  speedButtonTextActive: { color: '#ffffff' },

  volumeControls: { marginBottom: 20 },
  volumeButtons: { flexDirection: 'row', gap: 8 },
  volumeButton: { flex: 1, backgroundColor: '#f1f5f9', padding: 10, borderRadius: 6, alignItems: 'center' },
  volumeButtonActive: { backgroundColor: '#f59e0b' },
  volumeButtonText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  volumeButtonTextActive: { color: '#ffffff' },
});
