import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import PlaylistsScreen from '../screens/PlaylistsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { Home, Heart, ListMusic, Settings as SettingsIcon } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { usePlayerStore } from '../store/usePlayerStore';
import { MiniPlayer } from '../components/MiniPlayer';
import { View, StyleSheet } from 'react-native';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';

    return (
        <View style={styles.container}>
            <Tab.Navigator
                screenOptions={{
                    headerShown: false,
                    tabBarStyle: {
                        backgroundColor: isDark ? colors.background.dark : colors.background.light,
                        borderTopWidth: 0,
                        elevation: 0,
                        height: 70,
                        paddingBottom: 10,
                    },
                    tabBarActiveTintColor: colors.primary,
                    tabBarInactiveTintColor: isDark ? colors.text.secondary : '#888',
                }}
            >
                <Tab.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{
                        tabBarIcon: ({ color, size, focused }) => (
                            <Home color={color} size={size} fill={focused ? color : 'none'} strokeWidth={2} />
                        ),
                    }}
                />
                <Tab.Screen
                    name="Favorites"
                    component={FavoritesScreen}
                    options={{
                        tabBarIcon: ({ color, size }) => <Heart color={color} size={size} strokeWidth={2} />,
                    }}
                />
                <Tab.Screen
                    name="Playlists"
                    component={PlaylistsScreen}
                    options={{
                        tabBarIcon: ({ color, size }) => <ListMusic color={color} size={size} strokeWidth={2} />,
                    }}
                />
                <Tab.Screen
                    name="Settings"
                    component={SettingsScreen}
                    options={{
                        tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} strokeWidth={2} />,
                    }}
                />
            </Tab.Navigator>
            <MiniPlayer />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default TabNavigator;
