
export enum PuppyState {
  IDLE = 'IDLE',
  TALKING = 'TALKING',
  SLEEPING = 'SLEEPING',
  EATING = 'EATING',
  EXERCISING = 'EXERCISING', // Represents Playing/Active
  ALERT = 'ALERT',
  HAPPY = 'HAPPY',
  ANGRY = 'ANGRY',
  READING = 'READING' // New state for news/learning
}

export enum ReminderType {
  WAKE_UP = 'WAKE_UP',
  NEWS = 'NEWS',
  BREAK = 'BREAK',
  LUNCH = 'LUNCH',
  EXERCISE = 'EXERCISE',
  OTHER = 'OTHER'
}

export interface Reminder {
  id: string;
  type: ReminderType;
  label: string;
  time: string; // HH:mm format
  enabled: boolean;
  lastTriggered?: string; // Date string to prevent multiple triggers
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isReminder?: boolean;
}

export interface NewsItem {
  title: string;
  url: string;
}

export interface WordCardData {
  word: string;
  pronunciation: string;
  meaning: string;
  example: string;
  translation: string;
}
