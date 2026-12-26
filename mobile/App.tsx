import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { Stage } from '@/preview/Stage';
import { AppProvider } from '@/state/AppProvider';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Stage>
          <RootNavigator />
        </Stage>
      </AppProvider>
    </SafeAreaProvider>
  );
}
