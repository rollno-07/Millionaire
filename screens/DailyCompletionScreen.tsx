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
import { LineChart } from 'react-native-chart-kit';

interface DailyCompletionScreenProps {
  habits: Array<{
    id: string;
    name: string;
    roi: number;
    completedToday: boolean;
    streak: number;
    lastCompleted?: Date;
  }>;
  creditHistory: number[];
  onCompleteHabit: (habitId: string) => void;
  onBack: () => void;
  onRefresh?: () => void;
}

const DailyCompletionScreen: React.FC<DailyCompletionScreenProps> = ({
  habits,
  creditHistory,
  onCompleteHabit,
  onBack,
  onRefresh,
}) => {
  const screenWidth = Dimensions.get('window').width;
  
        // Prepare chart data for credit increase/decrease
        const safeCreditHistory = creditHistory.length > 0 ? creditHistory : [1];
        const chartData = {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [
            {
              data: safeCreditHistory.map(val => Math.max(0, val || 1)),
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
              strokeWidth: 2,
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

  const completedToday = habits.filter(habit => habit.completedToday).length;
  const totalHabits = habits.length;
  const completionRate = totalHabits > 0 ? (completedToday / totalHabits) * 100 : 0;

  const getTodayCreditChange = () => {
    if (creditHistory.length < 2) return 0;
    return creditHistory[creditHistory.length - 1] - creditHistory[creditHistory.length - 2];
  };

  const todayCreditChange = getTodayCreditChange();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Daily Habit Completion</Text>
        {onRefresh && (
          <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
            <Text style={styles.refreshButtonText}>🔄</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Today's Progress</Text>
          <Text style={styles.timeIndicator}>
            Current time: {new Date().toLocaleTimeString()}
          </Text>
          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryValue}>{completedToday}/{totalHabits}</Text>
              <Text style={styles.summaryLabel}>Habits Completed</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={[
                styles.summaryValue,
                todayCreditChange >= 0 ? styles.positiveValue : styles.negativeValue
              ]}>
                {todayCreditChange >= 0 ? '+' : ''}{todayCreditChange.toFixed(2)}
              </Text>
              <Text style={styles.summaryLabel}>Credit Change</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryValue}>{completionRate.toFixed(0)}%</Text>
              <Text style={styles.summaryLabel}>Completion Rate</Text>
            </View>
          </View>
        </View>

        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Credit Increase/Decrease</Text>
          {safeCreditHistory.length > 1 ? (
            <LineChart
              data={chartData}
              width={Math.max(300, screenWidth - 80)}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withInnerLines={false}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={false}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>Complete habits to see your credit changes!</Text>
            </View>
          )}
        </View>

        <View style={styles.habitsSection}>
          <Text style={styles.sectionTitle}>Today's Habits</Text>
          {habits.length === 0 ? (
            <View style={styles.emptyHabits}>
              <Text style={styles.emptyText}>No habits to complete</Text>
              <Text style={styles.emptySubtext}>Add habits to start tracking your progress!</Text>
            </View>
          ) : (
            habits.map((habit) => (
              <View key={habit.id} style={styles.habitCard}>
                <View style={styles.habitInfo}>
                  <Text style={styles.habitName}>{habit.name}</Text>
                  <View style={styles.habitDetails}>
                    <Text style={styles.habitROI}>ROI: {habit.roi}%</Text>
                    <Text style={styles.habitStreak}>Streak: {habit.streak} days</Text>
                  </View>
                  {habit.completedToday && (
                    <Text style={styles.completedText}>✓ Completed this minute</Text>
                  )}
                  {habit.lastCompleted && !habit.completedToday && (
                    <Text style={styles.lastCompletedText}>
                      Last completed: {new Date(habit.lastCompleted).toLocaleTimeString()}
                    </Text>
                  )}
                  {!habit.lastCompleted && (
                    <Text style={styles.neverCompletedText}>Never completed</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={[
                    styles.completeButton,
                    habit.completedToday && styles.completeButtonCompleted,
                  ]}
                  onPress={() => {
                    console.log(`🎯 Completing habit: ${habit.name} at ${new Date().toLocaleTimeString()}`);
                    onCompleteHabit(habit.id);
                  }}
                  disabled={habit.completedToday}
                >
                  <Text
                    style={[
                      styles.completeButtonText,
                      habit.completedToday && styles.completeButtonTextCompleted,
                    ]}
                  >
                    {habit.completedToday ? '✓' : 'Complete Now'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Tips for Success</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>Consistency is Key</Text>
            <Text style={styles.tipDescription}>
              Complete your habits daily to maintain your streak and maximize credit growth.
            </Text>
          </View>
          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>Higher ROI = Higher Stakes</Text>
            <Text style={styles.tipDescription}>
              Habits with higher ROI give more credits when completed but also deduct more when missed.
            </Text>
          </View>
          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>Level Up for More Habits</Text>
            <Text style={styles.tipDescription}>
              Reach higher levels to track more habits and create compound growth effects.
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
  refreshButton: {
    padding: 8,
  },
  refreshButtonText: {
    fontSize: 18,
    color: '#007AFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  summaryCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 20,
    marginTop: 24,
    marginBottom: 24,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  timeIndicator: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 16,
    textAlign: 'center',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryStat: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  positiveValue: {
    color: '#34C759',
  },
  negativeValue: {
    color: '#FF3B30',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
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
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  habitsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  emptyHabits: {
    backgroundColor: '#F8F8F8',
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
  },
  habitCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  habitDetails: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  habitROI: {
    fontSize: 14,
    color: '#007AFF',
    marginRight: 16,
  },
  habitStreak: {
    fontSize: 14,
    color: '#666666',
  },
  completedText: {
    fontSize: 12,
    color: '#34C759',
    fontWeight: '500',
  },
  lastCompletedText: {
    fontSize: 11,
    color: '#999999',
    fontStyle: 'italic',
  },
  neverCompletedText: {
    fontSize: 11,
    color: '#FF6B6B',
    fontStyle: 'italic',
  },
  completeButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  completeButtonCompleted: {
    backgroundColor: '#34C759',
  },
  completeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  completeButtonTextCompleted: {
    color: '#ffffff',
  },
  tipsSection: {
    marginBottom: 32,
  },
  tipCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  tipDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});

export default DailyCompletionScreen;
