import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AccountScreen } from '../features/account/AccountScreen';
import { CategoriesScreen } from '../features/catalogue/CategoriesScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { SavedScreen } from '../features/saved/SavedScreen';
import { ServicesScreen } from '../features/services/ServicesScreen';
import { TabBar } from './TabBar';

const Tab = createBottomTabNavigator();

export const TabNavigator = () => (
  <Tab.Navigator tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Shop" component={CategoriesScreen} />
    <Tab.Screen name="Services" component={ServicesScreen} />
    <Tab.Screen name="Saved" component={SavedScreen} />
    <Tab.Screen name="Account" component={AccountScreen} />
  </Tab.Navigator>
);
