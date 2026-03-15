import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Play, Pause, SkipForward } from 'lucide-react-native';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { useNavigation } from '@react-navigation/native';

interface MiniPlayerProps {
    bottomOffset?: number;
}

export const MiniPlayer = ({ bottomOffset = 70 }: MiniPlayerProps) => {
    const navigation = useNavigation<any>();
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const togglePlay = usePlayerStore((state) => state.togglePlay);
    const currentTrack = usePlayerStore((state) => state.currentTrack);
    const playbackStatus = usePlayerStore((state) => state.playbackStatus);
    const nextTrack = usePlayerStore((state) => state.nextTrack);
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';

    if (!currentTrack) return null;

    const positionMillis = playbackStatus?.positionMillis || 0;
    const durationMillis = playbackStatus?.durationMillis || 100;
    const progress = (positionMillis / durationMillis) * 100;

    return (
        <TouchableOpacity
            style={[
                styles.container,
                {
                    backgroundColor: isDark ? colors.card.dark : colors.background.light,
                    borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    bottom: bottomOffset,
                }
            ]}
            onPress={() => navigation.navigate('Player')}
            activeOpacity={0.9}
        >
            <View style={styles.content}>
                <Image
                    source={{ uri: currentTrack.image }}
                    style={styles.image}
                />
                <View style={styles.info}>
                    <Text style={[styles.title, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>
                        {currentTrack.title}
                    </Text>
                    <Text style={styles.artist} numberOfLines={1}>{currentTrack.artist}</Text>
                </View>
                <View style={styles.controls}>
                    <TouchableOpacity onPress={togglePlay} style={styles.controlButton}>
                        {isPlaying ? (
                            <Pause color={colors.primary} size={24} fill={colors.primary} />
                        ) : (
                            <Play color={colors.primary} size={24} fill={colors.primary} style={{ marginLeft: 2 }} />
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity onPress={nextTrack} style={styles.controlButton}>
                        <SkipForward color={colors.primary} size={24} fill={colors.primary} />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 65,
        position: 'absolute',
        // Bottom is handled dynamically via props
        left: 0,
        right: 0,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        overflow: 'hidden',
    },
    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    image: {
        width: 45,
        height: 45,
        borderRadius: 8,
    },
    info: {
        flex: 1,
        marginLeft: 12,
    },
    title: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    artist: {
        fontSize: 12,
        color: colors.text.secondary,
    },
    controls: {
        flexDirection: 'row',
    },
    controlButton: {
        padding: 8,
        marginLeft: 5,
    },
    progressBar: {
        height: 2,
        backgroundColor: 'rgba(212, 212, 212, 0.2)',
        width: '100%',
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.primary,
    }
});
