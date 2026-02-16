import AsyncStorage from '@react-native-async-storage/async-storage';
import { Shift, Settings } from '../types';

const SHIFTS_KEY = '@shifts';
const SETTINGS_KEY = '@settings';

const defaultSettings: Settings = {
  baseRate: 25,
  nightDiffPercent: 20,
  weekendDiffPercent: 15,
  dailyOTThreshold: 8,
  weeklyOTThreshold: 40,
  otMultiplier: 1.5,
};

export const Storage = {
  async getShifts(): Promise<Shift[]> {
    try {
      const json = await AsyncStorage.getItem(SHIFTS_KEY);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      return [];
    }
  },

  async saveShifts(shifts: Shift[]): Promise<void> {
    await AsyncStorage.setItem(SHIFTS_KEY, JSON.stringify(shifts));
  },

  async getSettings(): Promise<Settings> {
    try {
      const json = await AsyncStorage.getItem(SETTINGS_KEY);
      return json ? JSON.parse(json) : defaultSettings;
    } catch (e) {
      return defaultSettings;
    }
  },

  async saveSettings(settings: Settings): Promise<void> {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
};