import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyReminder(hour: number, minute: number): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'SmartDay',
      body: "Good morning! Your day plan is ready. Let's go! 🚀",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour,
      minute,
      repeats: true,
    },
  });
}

export async function fireStreakReminder(habitTitle: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Don't break your streak! 🔥",
      body: `Complete "${habitTitle}" before midnight to keep your streak going.`,
    },
    trigger: null,
  });
}

export async function syncNotificationSettings(): Promise<void> {
  const dailyOn = (await AsyncStorage.getItem('notif_daily')) !== 'false';
  if (dailyOn) {
    await scheduleDailyReminder(8, 0);
  } else {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
}
