import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';

interface LevelSystemScreenProps {
  currentLevel: number;
  currentCredits: number;
  onBack: () => void;
}

const LevelSystemScreen: React.FC<LevelSystemScreenProps> = ({
  currentLevel,
  currentCredits,
  onBack,
}) => {
  const screenWidth = Dimensions.get('window').width;
  
  const levels = [
    { level: 1, creditsRequired: 0, maxHabits: 1, description: 'Beginner' },
    { level: 2, creditsRequired: 100, maxHabits: 2, description: 'Apprentice' },
    { level: 3, creditsRequired: 500, maxHabits: 3, description: 'Expert' },
    { level: 4, creditsRequired: 1000, maxHabits: 4, description: 'Master' },
  ];

  const currentLevelData = levels.find(l => l.level === currentLevel);
  const nextLevelData = levels.find(l => l.level === currentLevel + 1);

        // Prepare chart data for level progression
        const chartData = {
          labels: ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'],
          datasets: [
            {
              data: [0, 100, 500, 1000, 2000],
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
            },
          ],
        };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#007AFF',
    },
  };

  const getProgressToNextLevel = () => {
    if (!nextLevelData) return 100; // Max level reached
    const progress = ((currentCredits - currentLevelData!.creditsRequired) / 
                     (nextLevelData.creditsRequired - currentLevelData!.creditsRequired)) * 100;
    return Math.max(0, Math.min(100, progress));
  };

  const progress = getProgressToNextLevel();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Leveling System</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.currentLevelCard}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelNumber}>{currentLevel}</Text>
          </View>
          <Text style={styles.levelTitle}>{currentLevelData?.description}</Text>
          <Text style={styles.levelDescription}>
            You can have up to {currentLevelData?.maxHabits} habit(s)
          </Text>
        </View>

        {nextLevelData && (
          <View style={styles.progressCard}>
            <Text style={styles.progressTitle}>Progress to Level {nextLevelData.level}</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {currentCredits.toFixed(1)} / {nextLevelData.creditsRequired} credits
            </Text>
            <Text style={styles.progressSubtext}>
              {nextLevelData.creditsRequired - currentCredits > 0 
                ? `${(nextLevelData.creditsRequired - currentCredits).toFixed(1)} more credits needed`
                : 'Ready to level up!'
              }
            </Text>
          </View>
        )}

        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Level Requirements</Text>
          <BarChart
            data={chartData}
            width={Math.max(300, screenWidth - 80)}
            height={200}
            chartConfig={chartConfig}
            style={styles.chart}
            showValuesOnTopOfBars
            yAxisLabel=""
            yAxisSuffix=""
            withInnerLines={false}
            withOuterLines={false}
            withVerticalLines={false}
            withHorizontalLines={false}
          />
        </View>

        <View style={styles.levelsSection}>
          <Text style={styles.sectionTitle}>All Levels</Text>
          {levels.map((level) => (
            <View
              key={level.level}
              style={[
                styles.levelCard,
                level.level === currentLevel && styles.levelCardCurrent,
                level.level < currentLevel && styles.levelCardCompleted,
              ]}
            >
              <View style={styles.levelCardHeader}>
                <View style={styles.levelCardBadge}>
                  <Text style={styles.levelCardNumber}>{level.level}</Text>
                </View>
                <View style={styles.levelCardInfo}>
                  <Text style={styles.levelCardTitle}>{level.description}</Text>
                  <Text style={styles.levelCardSubtitle}>
                    {level.maxHabits} habit{level.maxHabits > 1 ? 's' : ''} allowed
                  </Text>
                </View>
                <View style={styles.levelCardStatus}>
                  {level.level < currentLevel && (
                    <Text style={styles.statusCompleted}>✓</Text>
                  )}
                  {level.level === currentLevel && (
                    <Text style={styles.statusCurrent}>Current</Text>
                  )}
                  {level.level > currentLevel && (
                    <Text style={styles.statusLocked}>Locked</Text>
                  )}
                </View>
              </View>
              <Text style={styles.levelCardRequirement}>
                Requires: {level.creditsRequired} credits
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.benefitsSection}>
          <Text style={styles.sectionTitle}>Level Benefits</Text>
          <View style={styles.benefitCard}>
            <Text style={styles.benefitTitle}>More Habits</Text>
            <Text style={styles.benefitDescription}>
              Higher levels allow you to track more habits simultaneously, 
              increasing your potential daily credit earnings.
            </Text>
          </View>
          <View style={styles.benefitCard}>
            <Text style={styles.benefitTitle}>Compound Growth</Text>
            <Text style={styles.benefitDescription}>
              Multiple habits with different ROI rates create compound 
              growth effects on your credit balance.
            </Text>
          </View>
          <View style={styles.benefitCard}>
            <Text style={styles.benefitTitle}>Achievement Status</Text>
            <Text style={styles.benefitDescription}>
              Each level represents your commitment and progress in 
              building positive habits.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  currentLevelCard: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 24,
  },
  levelBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  levelTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  levelDescription: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
  },
  progressCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  progressSubtext: {
    fontSize: 14,
    color: '#666666',
  },
  chartContainer: {
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    overflow: 'hidden',
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 16,
  },
  levelsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  levelCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  levelCardCurrent: {
    borderColor: '#007AFF',
    backgroundColor: '#E8F4FD',
  },
  levelCardCompleted: {
    borderColor: '#34C759',
    backgroundColor: '#E8F8E8',
  },
  levelCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelCardBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  levelCardNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  levelCardInfo: {
    flex: 1,
  },
  levelCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  levelCardSubtitle: {
    fontSize: 14,
    color: '#666666',
  },
  levelCardStatus: {
    alignItems: 'flex-end',
  },
  statusCompleted: {
    fontSize: 20,
    color: '#34C759',
    fontWeight: 'bold',
  },
  statusCurrent: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '600',
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusLocked: {
    fontSize: 12,
    color: '#999999',
    fontWeight: '500',
  },
  levelCardRequirement: {
    fontSize: 14,
    color: '#666666',
  },
  benefitsSection: {
    marginBottom: 32,
  },
  benefitCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  benefitDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});

export default LevelSystemScreen;
