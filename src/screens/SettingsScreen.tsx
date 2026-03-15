import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { Bell, Shield, Moon, CircleHelp as HelpCircle, Info } from 'lucide-react-native';

const SettingsScreen = () => {
    const { theme, toggleTheme } = usePlayerStore();
    const isDark = theme === 'dark';

    const SettingItem = ({ icon: Icon, label, value, type = 'chevron', onPress }: any) => (
        <TouchableOpacity
            style={[styles.settingItem, { borderBottomColor: isDark ? colors.gray[800] : colors.gray[100] }]}
            onPress={onPress}
        >
            <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: isDark ? colors.gray[800] : colors.gray[100] }]}>
                    <Icon size={20} color={colors.primary} />
                </View>
                <Text style={[styles.settingLabel, { color: isDark ? colors.text.primary.dark : colors.text.primary.light }]}>{label}</Text>
            </View>
            {type === 'switch' ? (
                <Switch
                    value={value}
                    onValueChange={onPress}
                    trackColor={{ false: colors.gray[300], true: colors.primary }}
                />
            ) : (
                <Text style={styles.chevron}>›</Text>
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]} edges={['top']}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: isDark ? colors.text.primary.dark : colors.text.primary.light }]}>Settings</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Appearance</Text>
                    <SettingItem
                        icon={Moon}
                        label="Dark Mode"
                        value={isDark}
                        type="switch"
                        onPress={toggleTheme}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Notifications</Text>
                    <SettingItem icon={Bell} label="Push Notifications" />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Support</Text>
                    <SettingItem icon={HelpCircle} label="Help Center" />
                    <SettingItem icon={Shield} label="Privacy Policy" />
                    <SettingItem icon={Info} label="About Lokal Music" />
                </View>

                <View style={styles.footer}>
                    <Text style={styles.version}>Version 1.0.0</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        paddingTop: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    section: {
        marginTop: 25,
    },
    sectionHeader: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 15,
        borderBottomWidth: 1,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    settingLabel: {
        fontSize: 16,
        fontFamily: 'Outfit_500Medium',
    },
    chevron: {
        fontSize: 24,
        color: colors.text.secondary,
    },
    footer: {
        marginTop: 40,
        alignItems: 'center',
    },
    version: {
        fontSize: 12,
        color: colors.text.secondary,
    }
});

export default SettingsScreen;
