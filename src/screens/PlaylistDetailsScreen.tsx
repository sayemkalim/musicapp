import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { ArrowLeft, Play, MoreVertical } from 'lucide-react-native';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { SongOptionsMenu } from '../components/SongOptionsMenu';

const PlaylistDetailsScreen = ({ route, navigation }: any) => {
    const { playlistId } = route.params;
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';

    const playlists = usePlayerStore((state) => state.playlists);
    const playlist = playlists.find(p => p.id === playlistId);

    const playTrack = usePlayerStore((state) => state.playTrack);
    const setQueue = usePlayerStore((state) => state.setQueue);
    const currentTrack = usePlayerStore((state) => state.currentTrack);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const togglePlay = usePlayerStore((state) => state.togglePlay);

    const [optionsMenuVisible, setOptionsMenuVisible] = useState(false);
    const [selectedSong, setSelectedSong] = useState<any>(null);

    if (!playlist) return null;

    const songs = playlist.songs || [];

    const handlePlayAll = async () => {
        if (songs.length > 0) {
            await setQueue(songs, 0);
            await playTrack(songs[0]);
            navigation.navigate('Player');
        }
    };

    const onSongPress = async (song: any, index: number) => {
        if (currentTrack?.id === song.id) {
            togglePlay();
            if (!isPlaying) {
                navigation.navigate('Player');
            }
        } else {
            await setQueue(songs, index);
            await playTrack(song);
            navigation.navigate('Player');
        }
    };

    const openOptions = (song: any) => {
        setSelectedSong(song);
        setOptionsMenuVisible(true);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <ArrowLeft color={isDark ? 'white' : 'black'} size={24} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>Playlist</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.albumInfo}>
                    <Image source={{ uri: playlist.image }} style={styles.albumImage} />
                    <Text style={[styles.albumName, { color: isDark ? 'white' : 'black' }]}>{playlist.title}</Text>
                    <Text style={styles.albumArtist}>{songs.length} songs</Text>

                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.playButton} onPress={handlePlayAll}>
                            <Play color="white" size={24} fill="white" />
                            <Text style={styles.playButtonText}>Play All</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.songsList}>
                    {songs.map((song, index) => (
                        <TouchableOpacity
                            key={`${song.id}-${index}`}
                            style={styles.songItem}
                            onPress={() => onSongPress(song, index)}
                        >
                            <Text style={[styles.songIndex, { color: currentTrack?.id === song.id ? colors.primary : colors.text.secondary }]}>
                                {(index + 1).toString().padStart(2, '0')}
                            </Text>
                            <View style={styles.songInfo}>
                                <Text
                                    style={[styles.songTitle, { color: currentTrack?.id === song.id ? colors.primary : (isDark ? 'white' : 'black') }]}
                                    numberOfLines={1}
                                >
                                    {song.title}
                                </Text>
                                <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
                            </View>
                            <TouchableOpacity onPress={() => openOptions(song)} style={styles.moreButton}>
                                <MoreVertical color={isDark ? '#888' : '#666'} size={20} />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    ))}

                    {songs.length === 0 && (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No songs in this playlist yet.</Text>
                        </View>
                    )}
                </View>
            </ScrollView>

            <SongOptionsMenu
                visible={optionsMenuVisible}
                song={selectedSong}
                onClose={() => setOptionsMenuVisible(false)}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
    },
    iconButton: {
        padding: 8,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    albumInfo: {
        alignItems: 'center',
        paddingVertical: 30,
    },
    albumImage: {
        width: 220,
        height: 220,
        borderRadius: 25,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
    },
    albumName: {
        fontSize: 26,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
        textAlign: 'center',
        paddingHorizontal: 30,
    },
    albumArtist: {
        fontSize: 16,
        color: colors.text.secondary,
        marginTop: 10,
        fontFamily: 'Outfit_400Regular',
    },
    actionButtons: {
        flexDirection: 'row',
        marginTop: 25,
    },
    playButton: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingVertical: 15,
        borderRadius: 30,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    playButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
        fontFamily: 'Outfit_700Bold',
    },
    songsList: {
        paddingTop: 20,
    },
    songItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    songIndex: {
        fontSize: 14,
        fontFamily: 'Outfit_400Regular',
        width: 30,
    },
    songInfo: {
        flex: 1,
        marginLeft: 10,
    },
    songTitle: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Outfit_600SemiBold',
    },
    songArtist: {
        fontSize: 13,
        color: colors.text.secondary,
        marginTop: 2,
        fontFamily: 'Outfit_400Regular',
    },
    moreButton: {
        padding: 5,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: colors.text.secondary,
        fontSize: 16,
        fontFamily: 'Outfit_400Regular',
    }
});

export default PlaylistDetailsScreen;
