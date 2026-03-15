import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { Plus, ListMusic, Download } from 'lucide-react-native';
import { Image } from 'expo-image';

const MOCK_PLAYLISTS = [
    { id: '1', title: 'My Top Tracks', count: '12 songs', image: 'https://picsum.photos/seed/p1/300' },
    { id: '2', title: 'Workout Mix', count: '24 songs', image: 'https://picsum.photos/seed/p2/300' },
    { id: '3', title: 'Chill Vibes', count: '45 songs', image: 'https://picsum.photos/seed/p3/300' },
    { id: '4', title: 'Bollywood Hits', count: '85 songs', image: 'https://picsum.photos/seed/p4/300' },
];

const PlaylistsScreen = ({ navigation }: any) => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';
    const playlists = usePlayerStore((state) => state.playlists);
    const createPlaylist = usePlayerStore((state) => state.createPlaylist);
    const downloadProgress = usePlayerStore((state) => state.downloadProgress);

    const isAnyDownloading = Object.values(downloadProgress).some(p => p > 0 && p < 1);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]} edges={['top']}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: isDark ? 'white' : 'black' }]}>Your Library</Text>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}
                    onPress={() => {
                        createPlaylist('New Playlist');
                    }}
                >
                    <Plus color={isDark ? 'white' : 'black'} size={24} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.grid}>
                    <TouchableOpacity
                        style={styles.playlistCard}
                        onPress={() => navigation.navigate('Downloads')}
                    >
                        <View style={[styles.specialCard, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
                            {isAnyDownloading ? (
                                <ActivityIndicator size="large" color={colors.primary} />
                            ) : (
                                <Download color={colors.primary} size={40} />
                            )}
                        </View>
                        <Text style={[styles.playlistTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>Downloads</Text>
                        <Text style={styles.playlistCount}>Offline songs</Text>
                    </TouchableOpacity>

                    {playlists.map((playlist) => (
                        <TouchableOpacity
                            key={playlist.id}
                            style={styles.playlistCard}
                            onPress={() => navigation.navigate('PlaylistDetails', { playlistId: playlist.id })}
                        >
                            <Image source={{ uri: playlist.image }} style={styles.playlistImage} contentFit="cover" />
                            <Text style={[styles.playlistTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{playlist.title}</Text>
                            <Text style={styles.playlistCount}>{playlist.songs.length} songs</Text>
                        </TouchableOpacity>
                    ))}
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
        paddingVertical: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
    },
    addButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        paddingHorizontal: 15,
        paddingBottom: 100,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    playlistCard: {
        width: '48%',
        marginBottom: 20,
    },
    playlistImage: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 15,
        marginBottom: 10,
    },
    playlistTitle: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Outfit_600SemiBold',
        marginBottom: 2,
    },
    playlistCount: {
        color: colors.text.secondary,
        fontSize: 13,
        fontFamily: 'Outfit_400Regular',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        color: colors.text.secondary,
        marginTop: 10,
        fontSize: 16,
        fontFamily: 'Outfit_400Regular',
    },
    specialCard: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 15,
        marginBottom: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    }
});

export default PlaylistsScreen;
