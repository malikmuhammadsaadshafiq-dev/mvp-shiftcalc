import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MeshBackground } from '../components/MeshBackground';
import { Storage } from '../utils/storage';
import { Settings } from '../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';

export const SettingsScreen: React.FC = () => {
  const [settings, setSettings] = useState<Settings>({
    baseRate: 25,
    nightDiffPercent: 20,
    weekendDiffPercent: 15,
    dailyOTThreshold: 8,
    weeklyOTThreshold: 40,
    otMultiplier: 1.5,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const s = await Storage.getSettings();
    setSettings(s);
  };

  const handleSave = async () => {
    await Storage.saveSettings(settings);
    Alert.alert('Success', 'Settings saved successfully');
  };

  const updateField = (field: keyof Settings, value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      setSettings(prev => ({ ...prev, [field]: num }));
    }
  };

  return (
    <MeshBackground>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Pay Rates</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Base Hourly Rate ($)</Text>
              <TextInput
                style={styles.input}
                value={settings.baseRate.toString()}
                onChangeText={(v) => updateField('baseRate', v)}
                keyboardType="decimal-pad"
                placeholder="25.00"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Night Differential (%)</Text>
              <TextInput
                style={styles.input}
                value={settings.nightDiffPercent.toString()}
                onChangeText={(v) => updateField('nightDiffPercent', v)}
                keyboardType="decimal-pad"
                placeholder="20"
                placeholderTextColor={COLORS.textSecondary}
              />
              <Text style={styles.helper}>Additional pay for hours worked between 10PM - 6AM</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Weekend Differential (%)</Text>
              <TextInput
                style={styles.input}
                value={settings.weekendDiffPercent.toString()}
                onChangeText={(v) => updateField('weekendDiffPercent', v)}
                keyboardType="decimal-pad"
                placeholder="15"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Overtime Rules</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Daily OT Threshold (hours)</Text>
              <TextInput
                style={styles.input}
                value={settings.dailyOTThreshold.toString()}
                onChangeText={(v) => updateField('dailyOTThreshold', v)}
                keyboardType="numeric"
                placeholder="8"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Weekly OT Threshold (hours)</Text>
              <TextInput
                style={styles.input}
                value={settings.weeklyOTThreshold.toString()}
                onChangeText={(v) => updateField('weeklyOTThreshold', v)}
                keyboardType="numeric"
                placeholder="40"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>OT Multiplier</Text>
              <TextInput
                style={styles.input}
                value={settings.otMultiplier.toString()}
                onChangeText={(v) => updateField('otMultiplier', v)}
                keyboardType="decimal-pad"
                placeholder="1.5"
                placeholderTextColor={COLORS.textSecondary}
              />
              <Text style={styles.helper}>e.g., 1.5 for time-and-a-half, 2.0 for double time</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Settings</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </MeshBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  helper: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: SPACING.xs,
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.md,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
});