import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { BooksScreen } from '../screens/books/BooksScreen';
import { BookDetailScreen } from '../screens/books/BookDetailScreen';
import { BackButton } from '../components/common/BackButton';

const Stack = createNativeStackNavigator();

export const BookStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BooksHome" component={BooksScreen} />
      <Stack.Screen
        name="BookDetail"
        component={BookDetailScreen}
        options={({ navigation }) => ({
          headerShown: true,
          title: '',
          headerTransparent: true,
          headerTintColor: '#fff',
          headerLeft: () => <BackButton onPress={() => navigation.goBack()} />,
        })}
      />
    </Stack.Navigator>
  );
};
