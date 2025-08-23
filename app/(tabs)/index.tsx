import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TabOneScreen() {
  const router = useRouter();
  const [testMessage, setTestMessage] = useState('');

  const testAlert = () => {
    setTestMessage('🎉 页面更新和按钮都正常工作！');
    // 3秒后清除消息
    setTimeout(() => setTestMessage(''), 3000);
  };

  const goToPractice = () => {
    router.push('/(tabs)/practice');
  };

  const goToAutoPlay = () => {
    router.push('/(tabs)/auto-play');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🎹 钢琴陪练助手</Text>
        <Text style={styles.subtitle}>专业的钢琴学习伙伴</Text>
      </View>

      <View style={styles.content}>
        {/* 测试消息显示 */}
        {testMessage ? (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{testMessage}</Text>
          </View>
        ) : null}

        <TouchableOpacity style={styles.testButton} onPress={testAlert}>
          <Text style={styles.buttonText}>🔧 测试功能</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.practiceButton} onPress={goToPractice}>
          <Text style={styles.buttonText}>🎹 开始练习</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.aiButton} onPress={goToAutoPlay}>
          <Text style={styles.buttonText}>🤖 AI自动演奏</Text>
        </TouchableOpacity>

        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>✨ 核心功能</Text>
          <Text style={styles.featureText}>
            • 智能识谱和实时跟随{'\n'}
            • 分手练习和速度调节{'\n'}
            • AI评分和学习建议{'\n'}
            • 自动演奏和曲目选择
          </Text>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.featureTitle}>📊 学习统计</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>练习天数</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>3</Text>
              <Text style={styles.statLabel}>掌握曲目</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>85</Text>
              <Text style={styles.statLabel}>平均得分</Text>
            </View>
          </View>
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
    backgroundColor: '#1e293b',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#cbd5e1',
  },
  content: {
    padding: 20,
  },
  messageBox: {
    backgroundColor: '#10b981',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
  },
  messageText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  testButton: {
    backgroundColor: '#f59e0b',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  practiceButton: {
    backgroundColor: '#dc2626',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  aiButton: {
    backgroundColor: '#8b5cf6',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  featureCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
    marginBottom: 20,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 22,
  },
  statsCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
});
