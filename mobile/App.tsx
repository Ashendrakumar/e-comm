import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { Stage } from '@/preview/Stage';
import { AppProvider } from '@/state/AppProvider';

export default function App() {
  return (
    <Stage>
      <SafeAreaProvider>
        <AppProvider>
          <RootNavigator />
        </AppProvider>
      </SafeAreaProvider>
    </Stage>
  );
}
