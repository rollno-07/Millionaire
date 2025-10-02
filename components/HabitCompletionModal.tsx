import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface HabitCompletionModalProps {
  visible: boolean;
  habitName: string;
  streak: number;
  creditsEarned: number;
  roiPercentage: number;
  totalCredits: number;
  onClose: () => void;
}

const HabitCompletionModal: React.FC<HabitCompletionModalProps> = ({
  visible,
  habitName,
  streak,
  creditsEarned,
  roiPercentage,
  totalCredits,
  onClose,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header with celebration icon */}
          <View style={styles.header}>
            <Text style={styles.celebrationIcon}>🎉</Text>
            <Text style={styles.title}>Habit Completed!</Text>
          </View>

          {/* Completion message */}
          <Text style={styles.completionMessage}>
            "{habitName}" has been completed successfully!
          </Text>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statRow}>
              <Ionicons name="bar-chart" size={16} color="#007AFF" />
              <Text style={styles.statText}>Streak: {streak} days</Text>
            </View>
            
            <View style={styles.statRow}>
              <Ionicons name="wallet" size={16} color="#34C759" />
              <Text style={styles.statText}>
                Credits: +{creditsEarned.toFixed(2)} ({roiPercentage}% ROI)
              </Text>
            </View>
            
            <View style={styles.statRow}>
              <Ionicons name="diamond" size={16} color="#FFD700" />
              <Text style={styles.statText}>Total: {totalCredits.toFixed(2)} credits</Text>
            </View>
          </View>

          {/* OK Button */}
          <TouchableOpacity style={styles.okButton} onPress={onClose}>
            <Text style={styles.okButtonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginHorizontal: 20,
    maxWidth: width - 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  celebrationIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  completionMessage: {
    fontSize: 16,
    color: '#333333',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  statsContainer: {
    marginBottom: 24,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statText: {
    fontSize: 14,
    color: '#333333',
    marginLeft: 8,
  },
  okButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  okButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HabitCompletionModal;