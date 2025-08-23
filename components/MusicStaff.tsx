import React from 'react';
import { Dimensions, ImageBackground, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

const { width: screenWidth } = Dimensions.get('window');

const MusicStaff: React.FC<any> = ({
  notes = [],
  currentIndex = 0,
  playingNotes = new Set(),
  playMode = 'both'
}) => {
  const staffWidth = screenWidth - 40;
  const staffHeight = 600;

  // 尝试加载图片的函数
  const getImageSource = () => {
    try {
      // 尝试不同的可能路径和文件名
      return require('../../assets/xiaoxingxing-sheet.png');
    } catch {
      try {
        return require('../../assets/xiaoxingxing-sheet.jpg');
      } catch {
        try {
          return require('../assets/xiaoxingxing-sheet.png');
        } catch {
          try {
            return require('./assets/xiaoxingxing-sheet.png');
          } catch {
            return null; // 所有路径都失败
          }
        }
      }
    }
  };

  const imageSource = getImageSource();
  
  const getCursorPosition = () => {
    const totalBeats = currentIndex;
    const beatsPerLine = 16;
    const currentLine = Math.floor(totalBeats / beatsPerLine);
    const beatInLine = totalBeats % beatsPerLine;
    
    const startX = 100;
    const lineWidth = staffWidth - 200;
    const beatWidth = lineWidth / beatsPerLine;
    const x = startX + beatInLine * beatWidth;
    
    const lineHeight = 180;
    const staffStartY = 150;
    const y1 = staffStartY + currentLine * lineHeight;
    const y2 = y1 + 100;
    
    return { x, y1, y2 };
  };

  const cursorPos = getCursorPosition();

  return (
    <View style={styles.container}>
      <View style={styles.staffInfo}>
        <Text style={styles.titleText}>🎼 小星星 - 真实五线谱版本</Text>
        <Text style={styles.infoText}>
          {imageSource ? '✅ 图片加载成功' : '❌ 图片加载失败，使用备用显示'}
        </Text>
      </View>

      <View style={styles.sheetMusicContainer}>
        {imageSource ? (
          <ImageBackground
            source={imageSource}
            style={styles.sheetImageBackground}
            resizeMode="contain"
          >
            {/* 绿色光标 */}
            <Svg 
              width={staffWidth} 
              height={staffHeight} 
              style={styles.cursorOverlay}
            >
              <Line
                x1={cursorPos.x}
                y1={cursorPos.y1}
                x2={cursorPos.x}
                y2={cursorPos.y2}
                stroke="#22c55e"
                strokeWidth="4"
                opacity="0.8"
              />
            </Svg>
          </ImageBackground>
        ) : (
          <View style={styles.fallbackContent}>
            <Text style={styles.fallbackTitle}>🎼 小星星</Text>
            <Text style={styles.fallbackSubtitle}>《G大调交响曲》主题</Text>
            <Text style={styles.fallbackCredit}>作曲：[奥] 莫扎特 | 编辑：zxbhrb</Text>
            
            <View style={styles.staffSection}>
              <Text style={styles.staffText}>𝄞 4/4 | ♩ ♩ ♩ ♩ | ♪ ♪ ♪ - | ♩ ♩ ♩ ♩ | ♪ ♪ ♪ - |</Text>
              <Text style={styles.numberText}>    1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - |</Text>
              <Text style={styles.staffText}>𝄢 4/4 | ♪ - ♪ - | ♪ - ♪ - | ♪ - ♪ - | ♪ - ♪ - |</Text>
              <Text style={styles.numberText}>    1-5 1-5 | 6-1 4 5 | 1-5 1-5 | 6-1 4 5 |</Text>
            </View>
            
            <Text style={styles.errorMessage}>
              ⚠️ 图片路径问题，请检查文件位置和名称
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 12,
  },
  staffInfo: {
    backgroundColor: '#f0fdf4',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  titleText: {
    fontSize: 16,
    color: '#15803d',
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 12,
    color: '#16a34a',
    textAlign: 'center',
    fontWeight: '600',
  },
  sheetMusicContainer: {
    position: 'relative',
    backgroundColor: '#fefefe',
    borderRadius: 12,
    height: 600,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  sheetImageBackground: {
    width: '100%',
    height: '100%',
  },
  cursorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  fallbackContent: {
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  fallbackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  fallbackSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  fallbackCredit: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 20,
  },
  staffSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  staffText: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#374151',
    marginBottom: 2,
  },
  numberText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#059669',
    fontWeight: '600',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 12,
    color: '#dc2626',
    textAlign: 'center',
    backgroundColor: '#fef2f2',
    padding: 10,
    borderRadius: 8,
  },
});

export default MusicStaff;
