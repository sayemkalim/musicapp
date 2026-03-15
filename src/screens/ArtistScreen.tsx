import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { ArrowLeft, Search, MoreHorizontal, Shuffle, Play, Pause, MoreVertical } from 'lucide-react-native';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { musicApi } from '../services/api';
import { MiniPlayer } from '../components/MiniPlayer';
import { SongOptionsMenu } from '../components/SongOptionsMenu';

const ArtistScreen = ({ route, navigation }: any) => {
    const { artist } = route.params;
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';

    const playTrack = usePlayerStore((state) => state.playTrack);
    const setQueue = usePlayerStore((state) => state.setQueue);
    const currentTrack = usePlayerStore((state) => state.currentTrack);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const togglePlay = usePlayerStore((state) => state.togglePlay);

    const [songs, setSongs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [optionsMenuVisible, setOptionsMenuVisible] = useState(false);
    const [selectedSong, setSelectedSong] = useState<any>(null);

    useEffect(() => {
        const fetchArtistSongs = async () => {
            try {
                // To guarantee we get playable tracks formatted correctly, search by artist name
                const response = await musicApi.searchSongs(artist.name, 1, 15);
                const results = response.data.results.map((song: any) => ({
                    id: song.id,
                    title: song.name,
                    artist: song.artists?.primary?.map((a: any) => a.name).join(', ') || 'Unknown Artist',
                    image: song.image?.[2]?.url || song.image?.[1]?.url || song.image?.[0]?.url,
                    downloadUrl: song.downloadUrl?.[4]?.url || song.downloadUrl?.[2]?.url || song.downloadUrl?.[0]?.url,
                    duration: song.duration ? parseInt(song.duration) : 0,
                    album: { id: song.album?.id, name: song.album?.name || song.album?.title, url: song.album?.url, image: song.image?.[2]?.url || song.image?.[1]?.url || song.image?.[0]?.url },
                    artistObj: song.artists?.primary?.[0] || null,
                }));
                setSongs(results);
            } catch (error) {
                console.error('Error fetching artist songs:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchArtistSongs();
    }, [artist.name]);

    const formatDuration = (seconds: number) => {
        if (!seconds) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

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

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <ArrowLeft color={isDark ? 'white' : 'black'} size={24} />
                </TouchableOpacity>
                <View style={styles.headerRight}>
                    <TouchableOpacity style={styles.iconButton}>
                        <Search color={isDark ? 'white' : 'black'} size={24} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <MoreHorizontal color={isDark ? 'white' : 'black'} size={24} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <View style={styles.artistProfileSection}>
                    <Image source={{ uri: artist.image }} style={styles.largeImage} contentFit="cover" />
                    <Text style={[styles.artistName, { color: isDark ? 'white' : 'black' }]}>{artist.name}</Text>
                    <Text style={styles.artistStats}>1 Album  |  {songs.length || 20} Songs  |  01:25:43 mins</Text>

                    <View style={styles.actionButtonsRow}>
                        <TouchableOpacity style={[styles.actionButton, styles.shuffleButton]} onPress={handlePlayAll}>
                            <Shuffle color="white" size={20} />
                            <Text style={[styles.actionButtonText, styles.shuffleText]}>Shuffle</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton, styles.playButton, { backgroundColor: isDark ? 'rgba(255,140,0,0.15)' : 'rgba(255,140,0,0.1)' }]}
                            onPress={handlePlayAll}
                        >
                            <Play color={colors.primary} size={20} fill={colors.primary} />
                            <Text style={[styles.actionButtonText, styles.playText]}>Play</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.songsSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: isDark ? 'white' : 'black' }]}>Songs</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAllText}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
                    ) : (
                        songs.map((song, index) => (
                            <TouchableOpacity key={`song-${song.id}`} style={styles.songRow} onPress={() => onSongPress(song, index)}>
                                <Image source={{ uri: song.image }} style={styles.songImage} contentFit="cover" />
                                <View style={styles.songInfo}>
                                    <Text style={[styles.songTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{song.title}</Text>
                                    <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
                                </View>
                                <TouchableOpacity style={styles.playIconContainer} onPress={() => onSongPress(song, index)}>
                                    {(currentTrack?.id === song.id && isPlaying) ? (
                                        <Pause color="white" size={14} fill="white" />
                                    ) : (
                                        <Play color="white" size={14} fill="white" style={{ marginLeft: 2 }} />
                                    )}
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.moreIconContainer}
                                    onPress={() => {
                                        setSelectedSong(song);
                                        setOptionsMenuVisible(true);
                                    }}
                                >
                                    <MoreVertical color={colors.text.secondary} size={20} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        ))
                    )}
                </View>
                <View style={{ height: 100 }} />
            </ScrollView>
            <MiniPlayer bottomOffset={20} />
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
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        paddingTop: 0,
        paddingBottom: 5,
    },
    headerRight: {
        flexDirection: 'row',
    },
    iconButton: {
        padding: 5,
    },
    content: {
        paddingHorizontal: 15,
    },
    artistProfileSection: {
        alignItems: 'center',
        paddingTop: 0,
        marginBottom: 20,
    },
    largeImage: {
        width: 250,
        height: 250,
        borderRadius: 40,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 10,
    },
    artistName: {
        fontSize: 28,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
        marginBottom: 8,
    },
    artistStats: {
        fontSize: 13,
        color: colors.text.secondary,
        fontFamily: 'Outfit_400Regular',
        marginBottom: 25,
    },
    actionButtonsRow: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        gap: 15,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 30,
    },
    shuffleButton: {
        backgroundColor: colors.primary,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    playButton: {
        backgroundColor: 'rgba(255,140,0,0.1)',
    },
    actionButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Outfit_600SemiBold',
        marginLeft: 8,
    },
    shuffleText: {
        color: 'white',
    },
    playText: {
        color: colors.primary,
    },
    songsSection: {
        marginTop: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
    },
    seeAllText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Outfit_600SemiBold',
    },
    songRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    songImage: {
        width: 60,
        height: 60,
        borderRadius: 16,
    },
    songInfo: {
        flex: 1,
        marginLeft: 15,
        marginRight: 10,
    },
    songTitle: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Outfit_600SemiBold',
        marginBottom: 4,
    },
    songArtist: {
        fontSize: 12,
        color: colors.text.secondary,
        fontFamily: 'Outfit_400Regular',
    },
    playIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    moreIconContainer: {
        padding: 5,
    }
});

export default ArtistScreen;
