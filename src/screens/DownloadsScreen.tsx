import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { Download, Play, Trash2, ChevronLeft, Music } from 'lucide-react-native';
import { Image } from 'expo-image';

const DownloadsScreen = ({ navigation }: any) => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';
    const { downloadedTracks, queue, playTrack, setQueue, removeDownload } = usePlayerStore();

    // For now, let's get downloaded tracks from favorites/queue as a proxy for simplicity
    const allTracks = [...usePlayerStore.getState().favorites, ...usePlayerStore.getState().queue];
    const uniqueDownloadedTracks = Array.from(new Set(Object.keys(downloadedTracks)))
        .map(id => allTracks.find(t => t.id === id))
        .filter(t => !!t) as any[];

    const playDownloaded = async (track: any, index: number) => {
        await setQueue(uniqueDownloadedTracks, index);
        await playTrack(track);
        navigation.navigate('Player');
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft color={isDark ? 'white' : 'black'} size={28} />
                </TouchableOpacity>
                <Text style={[styles.title, { color: isDark ? 'white' : 'black' }]}>Downloads</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {uniqueDownloadedTracks.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Download color={colors.text.secondary} size={64} style={{ marginBottom: 20 }} />
                        <Text style={styles.emptyText}>No downloaded songs</Text>
                    </View>
                ) : (
                    uniqueDownloadedTracks.map((track, index) => (
                        <TouchableOpacity
                            key={track.id}
                            style={styles.trackItem}
                            onPress={() => playDownloaded(track, index)}
                        >
                            <Image source={{ uri: track.image }} style={styles.trackImage} />
                            <View style={styles.trackInfo}>
                                <Text style={[styles.trackTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{track.title}</Text>
                                <Text style={styles.trackArtist} numberOfLines={1}>{track.artist}</Text>
                            </View>
                            <TouchableOpacity style={styles.removeButton} onPress={() => removeDownload(track.id)}>
                                <Trash2 color="#ef4444" size={20} />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    ))
                )}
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
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    trackItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    trackImage: {
        width: 50,
        height: 50,
        borderRadius: 8,
    },
    trackInfo: {
        flex: 1,
        marginLeft: 15,
    },
    trackTitle: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Outfit_600SemiBold',
    },
    trackArtist: {
        fontSize: 13,
        color: colors.text.secondary,
        marginTop: 2,
    },
    removeButton: {
        padding: 10,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        color: colors.text.secondary,
        fontSize: 16,
        fontFamily: 'Outfit_400Regular',
    }
});

export default DownloadsScreen;
