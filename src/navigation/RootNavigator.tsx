import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PlayerScreen from '../screens/PlayerScreen';
import QueueScreen from '../screens/QueueScreen';
import SearchScreen from '../screens/SearchScreen';
import TabNavigator from './TabNavigator';
import ArtistScreen from '../screens/ArtistScreen';
import AlbumScreen from '../screens/AlbumScreen';
import DownloadsScreen from '../screens/DownloadsScreen';
import PlaylistDetailsScreen from '../screens/PlaylistDetailsScreen';

const Stack = createNativeStackNavigator();

const RootNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="MainTabs" component={TabNavigator} />
                <Stack.Screen name="Search" component={SearchScreen} />
                <Stack.Screen
                    name="Player"
                    component={PlayerScreen}
                    options={{ presentation: 'modal' }}
                />
                <Stack.Screen
                    name="Queue"
                    component={QueueScreen}
                    options={{ presentation: 'modal' }}
                />
                <Stack.Screen name="ArtistScreen" component={ArtistScreen} />
                <Stack.Screen name="AlbumScreen" component={AlbumScreen} />
                <Stack.Screen name="Downloads" component={DownloadsScreen} />
                <Stack.Screen name="PlaylistDetails" component={PlaylistDetailsScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default RootNavigator;
