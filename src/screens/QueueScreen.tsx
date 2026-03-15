import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { ChevronDown, ListMusic, Play, Pause, Trash2, GripVertical, ChevronUp, ChevronDown as ChevronDownIcon } from 'lucide-react-native';
import { Image } from 'expo-image';

const QueueScreen = ({ navigation }: any) => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';
    const { queue, queueIndex, playTrack, currentTrack, isPlaying, togglePlay, removeFromQueue, reorderQueue } = usePlayerStore();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronDown color={isDark ? 'white' : 'black'} size={28} />
                </TouchableOpacity>
                <Text style={[styles.title, { color: isDark ? 'white' : 'black' }]}>Playing Queue</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Currently Playing</Text>
                    {currentTrack && (
                        <View style={[styles.trackItem, styles.activeTrack, { backgroundColor: isDark ? 'rgba(255,140,0,0.1)' : 'rgba(255,140,0,0.05)' }]}>
                            <Image source={{ uri: currentTrack.image }} style={styles.trackImage} />
                            <View style={styles.trackInfo}>
                                <Text style={[styles.trackTitle, { color: colors.primary }]} numberOfLines={1}>{currentTrack.title}</Text>
                                <Text style={styles.trackArtist} numberOfLines={1}>{currentTrack.artist}</Text>
                            </View>
                            <TouchableOpacity onPress={() => togglePlay()}>
                                {isPlaying ? (
                                    <Pause color={colors.primary} size={28} fill={colors.primary} />
                                ) : (
                                    <Play color={colors.primary} size={28} fill={colors.primary} />
                                )}
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Up Next</Text>
                    {queue.length === 0 || queueIndex >= queue.length - 1 ? (
                        <View style={styles.emptyState}>
                            <ListMusic color={colors.text.secondary} size={48} />
                            <Text style={styles.emptyText}>Queue is empty</Text>
                        </View>
                    ) : (
                        queue.slice(queueIndex + 1).map((track, index) => {
                            if (!track) return null;
                            return (
                                <TouchableOpacity
                                    key={`${track.id}-${index}`}
                                    style={styles.trackItem}
                                    onPress={() => playTrack(track)}
                                >
                                    <GripVertical color={isDark ? '#444' : '#ccc'} size={20} />
                                    <Image source={{ uri: track.image }} style={styles.trackImage} />
                                    <View style={styles.trackInfo}>
                                        <Text style={[styles.trackTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{track.title}</Text>
                                        <Text style={styles.trackArtist} numberOfLines={1}>{track.artist}</Text>
                                    </View>
                                    <View style={styles.reorderButtons}>
                                        <TouchableOpacity onPress={() => reorderQueue(index + queueIndex + 1, index + queueIndex)}>
                                            <ChevronUp color={isDark ? 'white' : 'black'} size={18} />
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={() => reorderQueue(index + queueIndex + 1, index + queueIndex + 2)}>
                                            <ChevronDownIcon color={isDark ? 'white' : 'black'} size={18} />
                                        </TouchableOpacity>
                                    </View>
                                    <TouchableOpacity style={styles.removeButton} onPress={() => removeFromQueue(index + queueIndex + 1)}>
                                        <Trash2 color="#ef4444" size={18} />
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            );
                        })
                    )}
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backButton: {
        padding: 5,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
    },
    content: {
        paddingBottom: 100,
    },
    section: {
        marginTop: 20,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 14,
        color: colors.text.secondary,
        fontWeight: '600',
        marginBottom: 15,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    trackItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 16,
        marginBottom: 10,
    },
    activeTrack: {
        borderWidth: 1,
        borderColor: 'rgba(255,140,0,0.3)',
    },
    trackImage: {
        width: 50,
        height: 50,
        borderRadius: 10,
        marginHorizontal: 12,
    },
    trackInfo: {
        flex: 1,
    },
    trackTitle: {
        fontSize: 15,
        fontWeight: '600',
        fontFamily: 'Outfit_600SemiBold',
    },
    trackArtist: {
        fontSize: 13,
        color: colors.text.secondary,
        marginTop: 2,
    },
    removeButton: {
        padding: 8,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        color: colors.text.secondary,
        marginTop: 15,
        fontSize: 16,
    },
    reorderButtons: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 5,
    }
});

export default QueueScreen;
