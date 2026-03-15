import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Modal, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { Search, Music, Play, Pause, Users, Star, Disc, Folder, History, Flame, ArrowDownUp, MoreVertical, Heart, ListPlus, List, User, Info, Phone, Ban, Share2, Trash2 } from 'lucide-react-native';
import { Image } from 'expo-image';
import { musicApi } from '../services/api';
import { SongOptionsMenu } from '../components/SongOptionsMenu';
import { ArtistOptionsMenu } from '../components/ArtistOptionsMenu';

const CATEGORIES = [
    { name: 'Suggested' },
    { name: 'Songs' },
    { name: 'Artists' },
    { name: 'Albums' },
    { name: 'Playlists' }
];

const HomeScreen = ({ navigation }: any) => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';
    const playTrack = usePlayerStore((state) => state.playTrack);
    const setQueue = usePlayerStore((state) => state.setQueue);
    const currentTrack = usePlayerStore((state) => state.currentTrack);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const togglePlay = usePlayerStore((state) => state.togglePlay);
    const playNext = usePlayerStore((state) => state.playNext);
    const addToQueue = usePlayerStore((state) => state.addToQueue);
    const playlists = usePlayerStore((state) => state.playlists);
    const addToPlaylist = usePlayerStore((state) => state.addToPlaylist);
    const favorites = usePlayerStore((state) => state.favorites);
    const toggleFavorite = usePlayerStore((state) => state.toggleFavorite);

    const [playlistModalVisible, setPlaylistModalVisible] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [songs, setSongs] = useState<any[]>([]);
    const [suggestedSongs, setSuggestedSongs] = useState<any[]>([]);
    const [apiArtists, setApiArtists] = useState<any[]>([]);
    const [apiAlbums, setApiAlbums] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState('Suggested');
    const [sortMenuVisible, setSortMenuVisible] = useState(false);
    const [optionsMenuVisible, setOptionsMenuVisible] = useState(false);
    const [selectedSong, setSelectedSong] = useState<any>(null);
    const [selectedArtist, setSelectedArtist] = useState<any>(null);
    const [artistMenuVisible, setArtistMenuVisible] = useState(false);
    const [sortBy, setSortBy] = useState('Ascending');

    const formatDuration = (seconds: number) => {
        if (!seconds) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            // Fetch trending songs
            const songResponse = await musicApi.searchSongs('trending', 1, 15);
            const results = songResponse.data.results.map((song: any) => ({
                id: song.id,
                title: song.name,
                artist: song.artists?.primary?.map((a: any) => a.name).join(', ') || 'Unknown Artist',
                image: song.image?.[2]?.url || song.image?.[1]?.url || song.image?.[0]?.url,
                downloadUrl: song.downloadUrl?.[4]?.url || song.downloadUrl?.[2]?.url || song.downloadUrl?.[0]?.url,
                duration: song.duration ? parseInt(song.duration) : 0,
                album: { id: song.album?.id, name: song.album?.name || song.album?.title, url: song.album?.url, image: song.image?.[2]?.url || song.image?.[1]?.url || song.image?.[0]?.url },
                artistObj: song.artists?.primary?.[0] || null,
            }));
            setSuggestedSongs(results);
            setSongs(results);

            // Fetch top artists
            const artistResponse = await musicApi.getArtists('top artists', 1, 30);
            const artists = artistResponse.data.results.map((artist: any) => ({
                id: artist.id,
                name: artist.name,
                image: artist.image?.[2]?.url || artist.image?.[1]?.url || artist.image?.[0]?.url,
            }));
            setApiArtists(artists);

            // Fetch top albums
            const albumResponse = await musicApi.searchAlbums('english hit', 1, 30);
            const albums = albumResponse.data.results.map((album: any) => ({
                id: album.id,
                name: album.title || album.name,
                artist: album.artists?.primary?.map((a: any) => a.name).join(', ') || 'Unknown Artist',
                image: album.image?.[2]?.url || album.image?.[1]?.url || album.image?.[0]?.url,
                year: album.year,
                songCount: album.more_info?.song_pids?.split(',').length || album.songCount || 10,
            }));
            setApiAlbums(albums);

        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setLoading(true);
        try {
            const response = await musicApi.searchSongs(searchQuery);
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
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const onSongPress = async (song: any, index: number, list: any[]) => {
        if (currentTrack?.id === song.id) {
            togglePlay();
            if (!isPlaying) {
                navigation.navigate('Player');
            }
        } else {
            await setQueue(list, index);
            await playTrack(song);
            navigation.navigate('Player');
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]} edges={['top']}>
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Music color={colors.primary} size={32} style={{ marginRight: 12 }} />
                    <Text style={[styles.appName, { color: isDark ? 'white' : 'black' }]}>Mume</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('Search')}>
                    <Search color={isDark ? 'white' : 'black'} size={28} strokeWidth={1.5} />
                </TouchableOpacity>
            </View>

            <View style={styles.tabScrollContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabContent}>
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat.name}
                            style={styles.tabItem}
                            onPress={() => setActiveTab(cat.name)}
                            activeOpacity={1}
                        >
                            <Text style={[
                                styles.tabText,
                                activeTab === cat.name && styles.activeTabText,
                                { color: activeTab === cat.name ? colors.primary : (isDark ? colors.text.secondary : '#999') }
                            ]}>
                                {cat.name}
                            </Text>
                            {activeTab === cat.name && <View style={[styles.activeTabIndicator, { backgroundColor: colors.primary }]} />}
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {activeTab === 'Songs' ? (
                        <View style={styles.songsListContainer}>
                            <View style={styles.songsHeader}>
                                <Text style={[styles.songsCount, { color: isDark ? 'white' : 'black' }]}>{songs.length} songs</Text>
                                <TouchableOpacity style={styles.sortButton} onPress={() => setSortMenuVisible(true)}>
                                    <Text style={styles.sortText}>{sortBy}</Text>
                                    <ArrowDownUp color={colors.primary} size={14} />
                                </TouchableOpacity>
                            </View>

                            {songs.map((song, index) => (
                                <TouchableOpacity key={`song-${song.id}`} style={styles.songRow} onPress={() => onSongPress(song, index, songs)}>
                                    <Image source={{ uri: song.image }} style={styles.songRowImage} contentFit="cover" />
                                    <View style={styles.songRowInfo}>
                                        <Text style={[styles.songRowTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{song.title}</Text>
                                        <View style={styles.songRowDetails}>
                                            <Text style={styles.songRowArtist} numberOfLines={1}>{song.artist}  |  {formatDuration(song.duration)} mins</Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity style={styles.playIconContainer} onPress={() => onSongPress(song, index, songs)}>
                                        {(currentTrack?.id === song.id && isPlaying) ? (
                                            <Pause color="white" size={14} fill="white" />
                                        ) : (
                                            <Play color="white" size={14} fill="white" style={{ marginLeft: 2 }} />
                                        )}
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.moreIconContainer} onPress={() => { setSelectedSong(song); setOptionsMenuVisible(true); }}>
                                        <MoreVertical color={colors.text.secondary} size={20} />
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ) : activeTab === 'Artists' ? (
                        <View style={styles.songsListContainer}>
                            <View style={styles.songsHeader}>
                                <Text style={[styles.songsCount, { color: isDark ? 'white' : 'black' }]}>{apiArtists.length} artists</Text>
                                <TouchableOpacity style={styles.sortButton} onPress={() => setSortMenuVisible(true)}>
                                    <Text style={styles.sortText}>Date Added</Text>
                                    <ArrowDownUp color={colors.primary} size={14} />
                                </TouchableOpacity>
                            </View>

                            {apiArtists.map((artist) => (
                                <TouchableOpacity key={`artist-list-${artist.id}`} style={styles.songRow} onPress={() => navigation.navigate('ArtistScreen', { artist })}>
                                    <Image source={{ uri: artist.image }} style={[styles.songRowImage, { borderRadius: 30 }]} contentFit="cover" />
                                    <View style={styles.songRowInfo}>
                                        <Text style={[styles.songRowTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{artist.name}</Text>
                                        <View style={styles.songRowDetails}>
                                            <Text style={styles.songRowArtist} numberOfLines={1}>1 Album  |  20 Songs</Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity style={styles.moreIconContainer} onPress={() => { setSelectedArtist(artist); setArtistMenuVisible(true); }}>
                                        <MoreVertical color={colors.text.secondary} size={20} />
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ) : activeTab === 'Albums' ? (
                        <View style={styles.songsListContainer}>
                            <View style={styles.songsHeader}>
                                <Text style={[styles.songsCount, { color: isDark ? 'white' : 'black' }]}>{apiAlbums.length} albums</Text>
                                <TouchableOpacity style={styles.sortButton} onPress={() => setSortMenuVisible(true)}>
                                    <Text style={styles.sortText}>Date Modified</Text>
                                    <ArrowDownUp color={colors.primary} size={14} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.albumGridContainer}>
                                {apiAlbums.map((album) => (
                                    <TouchableOpacity key={`album-list-${album.id}`} style={styles.albumCardGrid} onPress={() => navigation.navigate('AlbumScreen', { album })}>
                                        <Image source={{ uri: album.image }} style={styles.albumGridImage} contentFit="cover" />
                                        <View style={styles.albumGridFooter}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.albumGridTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{album.name}</Text>
                                                <Text style={styles.albumGridArtist} numberOfLines={1}>{album.artist}  |  {album.year}</Text>
                                                <Text style={styles.albumGridSongs}>{album.songCount || 10} songs</Text>
                                            </View>
                                            <TouchableOpacity style={styles.albumGridMore} onPress={() => { /* options */ }}>
                                                <MoreVertical color={colors.text.secondary} size={18} />
                                            </TouchableOpacity>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    ) : activeTab === 'Playlists' ? (
                        <View style={styles.songsListContainer}>
                            <View style={styles.songsHeader}>
                                <Text style={[styles.songsCount, { color: isDark ? 'white' : 'black' }]}>{playlists.length} playlists</Text>
                            </View>

                            <View style={styles.albumGridContainer}>
                                {playlists.map((playlist) => (
                                    <TouchableOpacity key={`playlist-list-${playlist.id}`} style={styles.albumCardGrid} onPress={() => navigation.navigate('PlaylistDetails', { playlistId: playlist.id })}>
                                        <Image source={{ uri: playlist.image }} style={styles.albumGridImage} contentFit="cover" />
                                        <View style={styles.albumGridFooter}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.albumGridTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{playlist.title}</Text>
                                                <Text style={styles.albumGridSongs}>{playlist.songs.length} songs</Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    ) : (
                        <>
                            <View style={styles.sectionHeader}>
                                <Text style={[styles.sectionTitle, { color: isDark ? 'white' : 'black' }]}>Recently Played</Text>
                                <TouchableOpacity activeOpacity={1}><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
                            </View>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                                {suggestedSongs.slice(0, 6).map((item, index) => (
                                    <TouchableOpacity key={`recent-${item.id}`} style={styles.squareCard} activeOpacity={1} onPress={() => onSongPress(item, index, suggestedSongs)}>
                                        <Image source={{ uri: item.image }} style={styles.squareImage} contentFit="cover" />
                                        <Text style={[styles.cardTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={2}>{item.title} - {item.artist}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            {apiArtists.length > 0 && (
                                <>
                                    <View style={styles.sectionHeader}>
                                        <Text style={[styles.sectionTitle, { color: isDark ? 'white' : 'black' }]}>Artists</Text>
                                        <TouchableOpacity activeOpacity={1}><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
                                    </View>
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                                        {apiArtists.map((item) => (
                                            <TouchableOpacity activeOpacity={1} key={`artist-${item.id}`} style={styles.artistCard} onPress={() => navigation.navigate('ArtistScreen', { artist: item })}>
                                                <Image source={{ uri: item.image }} style={styles.artistImage} contentFit="cover" />
                                                <Text style={[styles.artistName, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{item.name}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </>
                            )}

                            <View style={styles.sectionHeader}>
                                <Text style={[styles.sectionTitle, { color: isDark ? 'white' : 'black' }]}>Most Played</Text>
                                <TouchableOpacity activeOpacity={1}><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
                            </View>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                                {suggestedSongs.slice(5, 12).map((item, index) => (
                                    <TouchableOpacity activeOpacity={1} key={`most-${item.id}`} style={styles.squareCard} onPress={() => onSongPress(item, index + 5, suggestedSongs)}>
                                        <Image source={{ uri: item.image }} style={styles.squareImage} contentFit="cover" />
                                        <Text style={[styles.cardTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={2}>{item.title} - {item.artist}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </>
                    )}
                    <View style={{ height: 120 }} />
                </ScrollView>
            )}

            <Modal visible={sortMenuVisible} transparent animationType="fade">
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setSortMenuVisible(false)}>
                    <TouchableWithoutFeedback>
                        <View style={[styles.sortMenuContainer, { backgroundColor: isDark ? colors.card.dark : 'white' }]}>
                            {['Ascending', 'Descending', 'Artist', 'Album', 'Year', 'Date Added', 'Date Modified', 'Composer'].map((option) => (
                                <TouchableOpacity key={option} style={styles.sortOptionRow} onPress={() => { setSortBy(option); setSortMenuVisible(false); }}>
                                    <Text style={[styles.sortOptionText, { color: option === sortBy ? colors.primary : (isDark ? 'white' : 'black') }]}>{option}</Text>
                                    <View style={[styles.radioCircle, sortBy === option && styles.radioCircleActive]}>
                                        {sortBy === option && <View style={styles.radioInner} />}
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </TouchableWithoutFeedback>
                </TouchableOpacity>
            </Modal>

            <SongOptionsMenu
                visible={optionsMenuVisible}
                song={selectedSong}
                onClose={() => setOptionsMenuVisible(false)}
            />

            <ArtistOptionsMenu
                visible={artistMenuVisible}
                artist={selectedArtist}
                onClose={() => setArtistMenuVisible(false)}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 25 },
    appName: { fontSize: 34, fontFamily: 'Iansui_400Regular', fontWeight: '900', letterSpacing: 0.5 },
    tabScrollContainer: { marginBottom: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.1)' },
    tabContent: { paddingLeft: 20, paddingRight: 10 },
    tabItem: { marginRight: 24, paddingBottom: 12, alignItems: 'center' },
    tabText: { fontSize: 16, fontWeight: '600', fontFamily: 'Outfit_600SemiBold' },
    activeTabText: { color: colors.primary, fontWeight: '700' },
    activeTabIndicator: { position: 'absolute', bottom: -1, width: '100%', height: 4, borderRadius: 2, alignSelf: 'center' },
    loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingBottom: 20 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 25, marginBottom: 15 },
    sectionTitle: { fontSize: 20, fontWeight: 'bold', fontFamily: 'Outfit_700Bold', letterSpacing: -0.5 },
    seeAll: { color: colors.primary, fontSize: 14, fontWeight: '600', fontFamily: 'Outfit_600SemiBold' },
    horizontalScroll: { paddingLeft: 20, paddingRight: 10 },
    squareCard: { width: 150, marginRight: 16 },
    squareImage: { width: 150, height: 150, borderRadius: 36, marginBottom: 8 },
    cardTitle: { fontSize: 15, fontWeight: '600', fontFamily: 'Outfit_600SemiBold', marginTop: 4, lineHeight: 20 },
    artistCard: { width: 110, marginRight: 16, alignItems: 'center' },
    artistImage: { width: 110, height: 110, borderRadius: 55, marginBottom: 8 },
    artistName: { fontSize: 14, fontWeight: '600', textAlign: 'center', fontFamily: 'Outfit_600SemiBold', marginTop: 4 },
    songsListContainer: { paddingHorizontal: 20 },
    songsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 15 },
    songsCount: { fontSize: 18, fontWeight: '700', fontFamily: 'Outfit_700Bold', letterSpacing: -0.5 },
    sortButton: { flexDirection: 'row', alignItems: 'center' },
    sortText: { color: colors.primary, fontSize: 14, fontWeight: '600', fontFamily: 'Outfit_600SemiBold', marginRight: 8 },
    songRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    songRowImage: { width: 60, height: 60, borderRadius: 16 },
    albumGridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 10 },
    albumCardGrid: { width: '47%', marginBottom: 25 },
    albumGridImage: { width: '100%', aspectRatio: 1, borderRadius: 24, marginBottom: 10 },
    albumGridFooter: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    albumGridTitle: { fontSize: 16, fontWeight: '700', fontFamily: 'Outfit_700Bold', marginBottom: 4 },
    albumGridArtist: { fontSize: 12, color: colors.text.secondary, fontFamily: 'Outfit_400Regular', marginBottom: 2 },
    albumGridSongs: { fontSize: 11, color: colors.text.secondary, fontFamily: 'Outfit_400Regular' },
    albumGridMore: { paddingTop: 0, paddingLeft: 5 },
    songRowInfo: { flex: 1, marginLeft: 15, marginRight: 10 },
    songRowTitle: { fontSize: 16, fontWeight: '600', fontFamily: 'Outfit_600SemiBold', marginBottom: 4 },
    songRowDetails: { flexDirection: 'row', alignItems: 'center' },
    songRowArtist: { fontSize: 12, color: colors.text.secondary, fontFamily: 'Outfit_400Regular' },
    playIconContainer: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    moreIconContainer: { padding: 5 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    sortMenuContainer: { width: 180, borderRadius: 16, padding: 10, position: 'absolute', top: 200, right: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 10 },
    sortOptionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10 },
    sortOptionText: { fontSize: 14, fontFamily: 'Outfit_600SemiBold' },
    radioCircle: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: colors.text.secondary, justifyContent: 'center', alignItems: 'center' },
    radioCircleActive: { borderColor: colors.primary },
    radioInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }
});

export default HomeScreen;
