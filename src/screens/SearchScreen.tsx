import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, ArrowLeft, X, Play, Pause, MoreVertical, Frown } from 'lucide-react-native';
import { Image } from 'expo-image';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { musicApi } from '../services/api';
import { MiniPlayer } from '../components/MiniPlayer';
import { SongOptionsMenu } from '../components/SongOptionsMenu';

const CATEGORIES = ['Songs', 'Artists', 'Albums', 'Folders'];

const SearchScreen = ({ navigation }: any) => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';
    const { playTrack, setQueue, currentTrack, togglePlay, isPlaying, recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } = usePlayerStore();

    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState('Songs');
    const [optionsMenuVisible, setOptionsMenuVisible] = useState(false);
    const [selectedSong, setSelectedSong] = useState<any>(null);

    // Simple debounce to avoid hitting API on every keystroke
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedQuery(query);
        }, 500);
        return () => clearTimeout(handler);
    }, [query]);

    useEffect(() => {
        if (debouncedQuery.trim().length >= 2) {
            handleSearch(debouncedQuery);
        } else {
            setResults([]);
        }
    }, [debouncedQuery]);

    const handleSearch = async (text: string) => {
        setLoading(true);
        try {
            const response = await musicApi.searchSongs(text);
            const formatted = response.data.results.map((song: any) => ({
                id: song.id,
                title: song.name,
                artist: song.artists?.primary?.map((a: any) => a.name).join(', ') || 'Unknown Artist',
                image: song.image?.[2]?.url || song.image?.[1]?.url || song.image?.[0]?.url,
                downloadUrl: song.downloadUrl?.[4]?.url || song.downloadUrl?.[2]?.url || song.downloadUrl?.[0]?.url,
                duration: song.duration ? parseInt(song.duration) : 0,
                album: { id: song.album?.id, name: song.album?.name || song.album?.title, url: song.album?.url, image: song.image?.[2]?.url || song.image?.[1]?.url || song.image?.[0]?.url },
                artistObj: song.artists?.primary?.[0] || null,
            }));
            setResults(formatted);

            // Add to recent if not exists
            if (text.length > 2) {
                addRecentSearch(text);
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
    };

    const onSearchSelect = (text: string) => {
        setQuery(text);
    };

    const onSongPress = async (song: any, index: number) => {
        if (currentTrack?.id === song.id) {
            togglePlay();
            if (!isPlaying) {
                navigation.navigate('Player');
            }
        } else {
            await setQueue(results, index);
            await playTrack(song);
            navigation.navigate('Player');
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]}>
            {/* Header Search Bar */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft color={isDark ? 'white' : 'black'} size={24} />
                </TouchableOpacity>
                <View style={[
                    styles.searchContainer,
                    {
                        backgroundColor: isDark ? colors.card.dark : '#F5F5F5',
                        borderWidth: isFocused ? 1 : 0,
                        borderColor: colors.primary,
                    }
                ]}>
                    <Search color={isFocused ? colors.primary : colors.text.secondary} size={20} />
                    <TextInput
                        style={[styles.input, { color: isDark ? 'white' : 'black' }]}
                        placeholder="Songs, artists, or albums"
                        placeholderTextColor={colors.text.secondary}
                        value={query}
                        onChangeText={setQuery}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        autoFocus
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={clearSearch}>
                            <X color={isDark ? 'white' : 'black'} size={20} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Categories (only show when typing or results) */}
            {query.length > 0 && (
                <View style={styles.tabsWrapper}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
                        {CATEGORIES.map((cat) => {
                            const isActive = activeTab === cat;
                            return (
                                <TouchableOpacity
                                    key={cat}
                                    style={[
                                        styles.tab,
                                        isActive ? { backgroundColor: colors.primary, borderColor: colors.primary } : { backgroundColor: 'transparent', borderColor: colors.primary }
                                    ]}
                                    onPress={() => setActiveTab(cat)}
                                >
                                    <Text style={[
                                        styles.tabText,
                                        { color: isActive ? 'white' : colors.primary }
                                    ]}>{cat}</Text>
                                </TouchableOpacity>
                            )
                        })}
                    </ScrollView>
                </View>
            )}

            {/* Main Content Area */}
            {query.length === 0 ? (
                // Recent Searches
                <View style={styles.recentView}>
                    <View style={styles.recentHeader}>
                        <Text style={[styles.recentTitle, { color: isDark ? 'white' : 'black' }]}>Recent Searches</Text>
                        <TouchableOpacity onPress={clearRecentSearches}>
                            <Text style={styles.clearAllText}>Clear All</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {recentSearches.map((search, idx) => (
                            <TouchableOpacity key={idx} style={styles.recentRow} onPress={() => onSearchSelect(search)}>
                                <Text style={[styles.recentText, { color: colors.text.secondary }]}>{search}</Text>
                                <TouchableOpacity onPress={() => removeRecentSearch(search)}>
                                    <X color={colors.text.secondary} size={20} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        ))}
                        <View style={{ height: 100 }} />
                    </ScrollView>
                </View>
            ) : loading ? (
                // Loading State
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : results.length > 0 ? (
                // Results List
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {results.map((song, index) => (
                        <TouchableOpacity key={`search-song-${song.id}-${index}`} style={styles.songRow} onPress={() => onSongPress(song, index)}>
                            <Image source={{ uri: song.image }} style={styles.songImage} contentFit="cover" />
                            <View style={styles.songInfo}>
                                <Text style={[styles.songTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{song.title}</Text>
                                <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
                            </View>
                            <TouchableOpacity style={styles.playIconContainer} onPress={() => onSongPress(song, index)}>
                                {(currentTrack?.id === song.id && isPlaying) ? (
                                    <Pause color="white" size={12} fill="white" />
                                ) : (
                                    <Play color="white" size={12} fill="white" style={{ marginLeft: 2 }} />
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
                    ))}
                    <View style={{ height: 100 }} />
                </ScrollView>
            ) : (
                // Not Found State
                <View style={styles.notFoundContainer}>
                    <View style={styles.frownCircle}>
                        <Frown color="white" size={80} />
                    </View>
                    <Text style={[styles.notFoundTitle, { color: isDark ? 'white' : 'black' }]}>Not Found</Text>
                    <Text style={styles.notFoundSubtitle}>
                        Sorry, the keyword you entered cannot be found, please check again or search with another keyword.
                    </Text>
                </View>
            )}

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
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingTop: 10,
        paddingBottom: 15,
    },
    backButton: {
        padding: 5,
        marginRight: 10,
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        height: 52,
        borderRadius: 16,
        paddingHorizontal: 15,
    },
    input: {
        flex: 1,
        fontSize: 16,
        marginLeft: 10,
        fontFamily: 'Outfit_500Medium',
    },
    tabsWrapper: {
        marginBottom: 15,
    },
    tabsContainer: {
        paddingHorizontal: 15,
        gap: 10,
    },
    tab: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1.5,
    },
    tabText: {
        fontSize: 14,
        fontFamily: 'Outfit_600SemiBold',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        paddingHorizontal: 15,
    },
    // Recent Searches Styles
    recentView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    recentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 10,
    },
    recentTitle: {
        fontSize: 18,
        fontFamily: 'Outfit_700Bold',
    },
    clearAllText: {
        fontSize: 14,
        color: colors.primary,
        fontFamily: 'Outfit_600SemiBold',
    },
    recentRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: 'rgba(150,150,150,0.1)',
    },
    recentText: {
        fontSize: 16,
        fontFamily: 'Outfit_400Regular',
    },
    // Song Row Styles
    songRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    songImage: {
        width: 65,
        height: 65,
        borderRadius: 16,
    },
    songInfo: {
        flex: 1,
        marginLeft: 15,
        marginRight: 10,
    },
    songTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
        marginBottom: 4,
    },
    songArtist: {
        fontSize: 12,
        color: colors.text.secondary,
        fontFamily: 'Outfit_400Regular',
    },
    playIconContainer: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    moreIconContainer: {
        padding: 5,
    },
    // Not Found Styles
    notFoundContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        marginTop: -50,
    },
    frownCircle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    notFoundTitle: {
        fontSize: 24,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 15,
    },
    notFoundSubtitle: {
        fontSize: 14,
        color: colors.text.secondary,
        textAlign: 'center',
        fontFamily: 'Outfit_400Regular',
        lineHeight: 22,
    }
});

export default SearchScreen;
