import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const getMaxHabitsForLevel = (level: number): number => {
  if (level >= 4) return 4;
  if (level === 3) return 3;
  if (level === 2) return 2;
  return 1; // Level 1
};

interface HabitEntryScreenProps {
  onAddHabit: (habit: {
    name: string;
    description: string;
    roi: number;
    frequency: string;
  }) => void;
  onBack: () => void;
  currentLevel: number;
  maxHabits: number;
  currentHabits: number;
}

const HabitEntryScreen: React.FC<HabitEntryScreenProps> = ({
  onAddHabit,
  onBack,
  currentLevel,
  maxHabits,
  currentHabits,
}) => {
  const [habitName, setHabitName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState('daily');

  const frequencyOptions = ['daily', 'weekly', 'monthly'];

  const handleAddHabit = () => {
    if (!habitName.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }

    if (currentHabits >= maxHabits) {
      const nextLevel = currentLevel + 1;
      const creditsNeeded = nextLevel === 2 ? 100 : nextLevel === 3 ? 500 : nextLevel === 4 ? 1000 : 0;
      Alert.alert(
        'Habit Limit Reached', 
        `You can only have ${maxHabits} habit(s) at Level ${currentLevel}.\n\nTo add more habits, reach Level ${nextLevel}:\n• Need ${creditsNeeded} total credits\n• Will unlock ${getMaxHabitsForLevel(nextLevel)} habit slots\n\nKeep completing habits to earn more credits!`
      );
      return;
    }

    // Generate random ROI between 1-10
    const randomROI = Math.floor(Math.random() * 10) + 1;

    onAddHabit({
      name: habitName.trim(),
      description: description.trim(),
      roi: randomROI,
      frequency,
    });

    // Reset form
    setHabitName('');
    setDescription('');
    setFrequency('daily');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Habit Entry</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.levelInfo}>
          <Text style={styles.levelText}>Level {currentLevel}</Text>
          <Text style={styles.habitsText}>
            Habits: {currentHabits}/{maxHabits}
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Habit Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter habit name"
            placeholderTextColor="#999"
            value={habitName}
            onChangeText={setHabitName}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your habit"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Reward Interest Rate (ROI)</Text>
          <Text style={styles.subLabel}>
            ROI will be randomly assigned between 1-10% when you create the habit
          </Text>
          <View style={styles.roiInfoContainer}>
            <Text style={styles.roiInfoText}>
              🎲 Random ROI: 1-10%
            </Text>
            <Text style={styles.roiInfoSubtext}>
              Higher ROI = Higher percentage rewards but higher percentage penalties for missing
            </Text>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Frequency</Text>
          <View style={styles.frequencyContainer}>
            {frequencyOptions.map((freq) => (
              <TouchableOpacity
                key={freq}
                style={[
                  styles.frequencyButton,
                  frequency === freq && styles.frequencyButtonSelected,
                ]}
                onPress={() => setFrequency(freq)}
              >
                <Text
                  style={[
                    styles.frequencyButtonText,
                    frequency === freq && styles.frequencyButtonTextSelected,
                  ]}
                >
                  {freq.charAt(0).toUpperCase() + freq.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.rewardInfo}>
          <Text style={styles.rewardTitle}>Reward Display</Text>
          <Text style={styles.rewardText}>
            Daily completion: +1-10% of total credits (randomly assigned)
          </Text>
          <Text style={styles.rewardText}>
            Missing a day: -1-10% of total credits (same as assigned ROI)
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.addButton,
            currentHabits >= maxHabits && styles.addButtonDisabled,
          ]}
          onPress={handleAddHabit}
          disabled={currentHabits >= maxHabits}
        >
          <Text style={styles.addButtonText}>
            {currentHabits >= maxHabits ? 'Habit Limit Reached' : 'Add Habit'}
          </Text>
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
  levelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
    padding: 16,
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
  },
  levelText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  habitsText: {
    fontSize: 16,
    color: '#666666',
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  subLabel: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
  },
  input: {
    height: 56,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#000000',
    backgroundColor: '#F8F8F8',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 16,
  },
  roiInfoContainer: {
    backgroundColor: '#E8F4FD',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  roiInfoText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  roiInfoSubtext: {
    fontSize: 14,
    color: '#666666',
  },
  frequencyContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  frequencyButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F8F8F8',
    alignItems: 'center',
  },
  frequencyButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  frequencyButtonText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  frequencyButtonTextSelected: {
    color: '#ffffff',
  },
  rewardInfo: {
    padding: 16,
    backgroundColor: '#E8F4FD',
    borderRadius: 12,
    marginBottom: 32,
  },
  rewardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  rewardText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  addButton: {
    height: 56,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  addButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default HabitEntryScreen;
