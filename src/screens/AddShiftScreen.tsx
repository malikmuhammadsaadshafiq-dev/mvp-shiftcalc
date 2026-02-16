import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format } from 'date-fns';
import { MeshBackground } from '../components/MeshBackground';
import { TimeLine } from '../components/TimeLine';
import { Storage } from '../utils/storage';
import { Shift, Settings } from '../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RoutePropType = RouteProp<RootStackParamList, 'AddShift'>;

export const AddShiftScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const editingShift = route.params?.shift;

  const [date, setDate] = useState(editingShift?.date || format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState(editingShift?.startTime || 480);
  const [endTime, setEndTime] = useState(editingShift?.endTime || 960);
  const [breakDuration, setBreakDuration] = useState(editingShift?.breakDuration.toString() || '30');
  const [isWeekend, setIsWeekend] = useState(editingShift?.isWeekend || false);
  const [notes, setNotes] = useState(editingShift?.notes || '');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const s = await Storage.getSettings();
    setSettings(s);
  };

  const handleSave = async () => {
    if (!date || !breakDuration) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setSaving(true);
    
    const shift: Shift = {
      id: editingShift?.id || Date.now().toString(),
      date,
      startTime,
      endTime,
      breakDuration: parseInt(breakDuration) || 0,
      baseRate: settings?.baseRate || 25,
      nightDiffRate: (settings?.baseRate * (settings?.nightDiffPercent || 0)) / 100,
      weekendDiffRate: (settings?.baseRate * (settings?.weekendDiffPercent || 0)) / 100,
      isWeekend,
      notes,
    };

    const existing = await Storage.getShifts();
    let updated;
    if (editingShift) {
      updated = existing.map(s => s.id === editingShift.id ? shift : s);
    } else {
      updated = [...existing, shift];
    }
    
    await Storage.saveShifts(updated);
    setSaving(false);
    navigation.goBack();
  };

  if (!settings) {
    return (
      <MeshBackground>
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} />
        </View>
      </MeshBackground>
    );
  }

  return (
    <MeshBackground>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Date & Time</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Date</Text>
              <TextInput
                style={styles.input}
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            <TimeLine
              startTime={startTime}
              endTime={endTime}
              onStartChange={setStartTime}
              onEndChange={setEndTime}
            />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Unpaid Break (minutes)</Text>
              <TextInput
                style={styles.input}
                value={breakDuration}
                onChangeText={setBreakDuration}
                keyboardType="numeric"
                placeholder="30"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Shift Details</Text>
            
            <View style={styles.row}>
              <Text style={styles.label}>Weekend Shift</Text>
              <Switch
                value={isWeekend}
                onValueChange={setIsWeekend}
                trackColor={{ false: '#767577', true: COLORS.accent }}
                thumbColor={isWeekend ? '#fff' : '#f4f3f4'}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                placeholder="Add shift notes..."
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Current Rates</Text>
            <View style={styles.rateRow}>
              <Text style={styles.rateLabel}>Base Rate</Text>
              <Text style={styles.rateValue}>${settings.baseRate}/hr</Text>
            </View>
            <View style={styles.rateRow}>
              <Text style={styles.rateLabel}>Night Diff</Text>
              <Text style={styles.rateValue}>+{settings.nightDiffPercent}%</Text>
            </View>
            <View style={styles.rateRow}>
              <Text style={styles.rateLabel}>Weekend Diff</Text>
              <Text style={styles.rateValue}>+{settings.weekendDiffPercent}%</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={COLORS.text} />
            ) : (
              <Text style={styles.saveButtonText}>
                {editingShift ? 'Update Shift' : 'Add Shift'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </MeshBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  rateLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  rateValue: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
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