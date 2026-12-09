import {NotificationResponseHost} from '../ui/NotificationResponseHost';
import {AutoSyncHost} from '../ui/AutoSyncHost';
import {SaveToast} from '../ui/SaveToast';
import {AnthropicConnectionHost} from '../modules/documents/AnthropicConnectionHost';
import {AnthropicConsentHost} from '../modules/documents/AnthropicConsentHost';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '../design/ThemeProvider';
import { BillsLifecycle } from '../modules/bills/BillsLifecycle';
import { StorageGate } from '../ui/StorageGate';

function ThemedNavigator() {
  const { name } = useTheme();
  return <><NotificationResponseHost/><Stack screenOptions={{ headerShown: false, animation: 'none', statusBarStyle: name === 'dark' ? 'light' : 'dark' }} /></>;
}
export default function RootLayout() {
  return <SafeAreaProvider><ThemeProvider><StorageGate>
    <BillsLifecycle><AutoSyncHost/><ThemedNavigator /><AnthropicConsentHost/><AnthropicConnectionHost/><SaveToast/></BillsLifecycle>
  </StorageGate></ThemeProvider></SafeAreaProvider>;
}
