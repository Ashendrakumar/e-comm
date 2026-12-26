import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { MyReviewsScreen } from '../features/account/MyReviewsScreen';
import { ProfileScreen } from '../features/account/ProfileScreen';
import { ChangePasswordScreen } from '../features/auth/ChangePasswordScreen';
import { DeleteAccountScreen } from '../features/auth/DeleteAccountScreen';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import { ResetPasswordScreen } from '../features/auth/ResetPasswordScreen';
import { BrandsScreen } from '../features/catalogue/BrandsScreen';
import { ProductListScreen } from '../features/catalogue/ProductListScreen';
import { SearchScreen } from '../features/catalogue/SearchScreen';
import { BlogScreen } from '../features/content/BlogScreen';
import { FaqsScreen } from '../features/content/FaqsScreen';
import { PageScreen } from '../features/content/PageScreen';
import { PostScreen } from '../features/content/PostScreen';
import { ContactScreen } from '../features/enquiry/ContactScreen';
import { EnquiryScreen } from '../features/enquiry/EnquiryScreen';
import { OfferScreen } from '../features/home/OfferScreen';
import { TestimonialsScreen } from '../features/home/TestimonialsScreen';
import { ProductScreen } from '../features/product/ProductScreen';
import { ReviewsScreen } from '../features/product/ReviewsScreen';
import { WriteReviewScreen } from '../features/product/WriteReviewScreen';
import { CompareScreen } from '../features/saved/CompareScreen';
import { AreaScreen } from '../features/services/AreaScreen';
import { AreasScreen } from '../features/services/AreasScreen';
import { ServiceScreen } from '../features/services/ServiceScreen';
import { TabNavigator } from './TabNavigator';
import { Routes } from './routes';
import { Toast } from '@/components/common';
import { useTheme } from '@/theme';

const Stack = createNativeStackNavigator<Routes>();

export function RootNavigator() {
  const { c, dark } = useTheme();
  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer
      documentTitle={{ enabled: false }}
      theme={{
        ...base,
        colors: {
          ...base.colors,
          primary: c.brand,
          background: c.page,
          card: c.card,
          text: c.text,
          border: c.border,
        },
      }}
    >
      <StatusBar style="auto" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={TabNavigator} />
        <Stack.Screen name="Products" component={ProductListScreen} />
        <Stack.Screen name="Product" component={ProductScreen} />
        <Stack.Screen name="Reviews" component={ReviewsScreen} />
        <Stack.Screen name="WriteReview" component={WriteReviewScreen} />
        <Stack.Screen name="Enquiry" component={EnquiryScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="Compare" component={CompareScreen} />
        <Stack.Screen name="Brands" component={BrandsScreen} />
        <Stack.Screen name="Service" component={ServiceScreen} />
        <Stack.Screen name="Areas" component={AreasScreen} />
        <Stack.Screen name="Area" component={AreaScreen} />
        <Stack.Screen name="Testimonials" component={TestimonialsScreen} />
        <Stack.Screen name="Offer" component={OfferScreen} />
        <Stack.Screen name="Faqs" component={FaqsScreen} />
        <Stack.Screen name="Page" component={PageScreen} />
        <Stack.Screen name="Contact" component={ContactScreen} />
        <Stack.Screen name="Blog" component={BlogScreen} />
        <Stack.Screen name="Post" component={PostScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Reset" component={ResetPasswordScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Password" component={ChangePasswordScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
        <Stack.Screen name="MyReviews" component={MyReviewsScreen} />
      </Stack.Navigator>
      <Toast />
    </NavigationContainer>
  );
}
