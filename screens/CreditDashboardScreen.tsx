import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-chart-kit';

interface CreditDashboardScreenProps {
  credits: number;
  level: number;
  habits: Array<{
    id: string;
    name: string;
    roi: number;
    completedToday: boolean;
    streak: number;
  }>;
  creditHistory: number[];
  onAddHabit: () => void;
  onViewLevels: () => void;
  onCompleteHabit: (habitId: string) => void;
}

const CreditDashboardScreen: React.FC<CreditDashboardScreenProps> = ({
  credits,
  level,
  habits,
  creditHistory,
  onAddHabit,
  onViewLevels,
  onCompleteHabit,
}) => {
  const screenWidth = Dimensions.get('window').width;
  
        // Prepare chart data with safe values - use last 7 data points
        const safeCreditHistory = creditHistory.length > 0 ? creditHistory : [1];
        const last7Days = safeCreditHistory.slice(-7); // Get last 7 data points
        
        console.log(`📊 Chart Data - Full History: [${safeCreditHistory.map(c => c.toFixed(2)).join(', ')}]`);
        console.log(`📊 Chart Data - Last 7 Days: [${last7Days.map(c => c.toFixed(2)).join(', ')}]`);
        console.log(`💰 Current Credits: ${credits.toFixed(2)}`);
        
        const chartData = {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [
            {
              data: last7Days.map(val => Math.max(0, val || 1)),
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

  const totalROI = habits.reduce((sum, habit) => sum + habit.roi, 0);
  const completedToday = habits.filter(habit => habit.completedToday).length;

  const getMaxHabitsForLevel = (level: number): number => {
    if (level >= 4) return 4;
    if (level === 3) return 3;
    if (level === 2) return 2;
    return 1; // Level 1
  };

  const handleAddHabit = () => {
    const maxHabits = getMaxHabitsForLevel(level);
    if (habits.length >= maxHabits) {
      const nextLevel = level + 1;
      const creditsNeeded = nextLevel === 2 ? 100 : nextLevel === 3 ? 500 : nextLevel === 4 ? 1000 : 0;
      Alert.alert(
        'Habit Limit Reached', 
        `You can only have ${maxHabits} habit(s) at Level ${level}.\n\nTo add more habits, reach Level ${nextLevel}:\n• Need ${creditsNeeded} total credits\n• Will unlock ${getMaxHabitsForLevel(nextLevel)} habit slots\n\nKeep completing habits to earn more credits!`
      );
      return;
    }
    onAddHabit();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Credit Dashboard</Text>
          <TouchableOpacity onPress={onViewLevels} style={styles.levelButton}>
            <Text style={styles.levelButtonText}>Level {level}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Credits</Text>
            <Text style={styles.statValue}>{credits.toFixed(2)}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Daily ROI</Text>
            <Text style={styles.statValue}>{totalROI}%</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Completed Today</Text>
            <Text style={styles.statValue}>{completedToday}/{habits.length}</Text>
          </View>
        </View>


        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Credit Growth</Text>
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
              <Text style={styles.noDataText}>Complete habits to see your progress!</Text>
            </View>
          )}
        </View>

        <View style={styles.habitsSection}>
          <Text style={styles.sectionTitle}>Today's Habits</Text>
          {habits.length === 0 ? (
            <View style={styles.emptyHabits}>
              <Text style={styles.emptyText}>No habits yet</Text>
              <Text style={styles.emptySubtext}>Add your first habit to start earning credits!</Text>
            </View>
          ) : (
            habits.map((habit) => (
              <View key={habit.id} style={styles.habitCard}>
                <View style={styles.habitInfo}>
                  <Text style={styles.habitName}>{habit.name}</Text>
                  <Text style={styles.habitROI}>ROI: {habit.roi}%</Text>
                  <Text style={styles.habitStreak}>Streak: {habit.streak} days</Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.completeButton,
                    habit.completedToday && styles.completeButtonCompleted,
                  ]}
                  onPress={() => onCompleteHabit(habit.id)}
                  disabled={habit.completedToday}
                >
                  <Text
                    style={[
                      styles.completeButtonText,
                      habit.completedToday && styles.completeButtonTextCompleted,
                    ]}
                  >
                    {habit.completedToday ? '✓' : 'Complete'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity style={styles.addHabitButton} onPress={handleAddHabit}>
          <Text style={styles.addHabitButtonText}>+ Add Habit</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
  },
  levelButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  levelButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 4,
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
  habitROI: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 2,
  },
  habitStreak: {
    fontSize: 12,
    color: '#666666',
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
  addHabitButton: {
    backgroundColor: '#007AFF',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  addHabitButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default CreditDashboardScreen;
