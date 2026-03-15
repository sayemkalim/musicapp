import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, TouchableWithoutFeedback, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { Heart, Play, ListPlus, List, Disc, User, Info, Phone, Ban, Share2, Trash2, Download, Check } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { usePlayerStore } from '../store/usePlayerStore';
import { useNavigation } from '@react-navigation/native';

interface SongOptionsMenuProps {
    visible: boolean;
    song: any;
    onClose: () => void;
}

export const SongOptionsMenu: React.FC<SongOptionsMenuProps> = ({ visible, song, onClose }) => {
    const navigation = useNavigation<any>();
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';
    const favorites = usePlayerStore((state) => state.favorites);
    const toggleFavorite = usePlayerStore((state) => state.toggleFavorite);
    const playNext = usePlayerStore((state) => state.playNext);
    const addToQueue = usePlayerStore((state) => state.addToQueue);
    const playlists = usePlayerStore((state) => state.playlists);
    const addToPlaylist = usePlayerStore((state) => state.addToPlaylist);
    const downloadedTracks = usePlayerStore((state) => state.downloadedTracks);
    const downloadProgress = usePlayerStore((state) => state.downloadProgress);
    const downloadTrack = usePlayerStore((state) => state.downloadTrack);
    const removeDownload = usePlayerStore((state) => state.removeDownload);

    const [playlistModalVisible, setPlaylistModalVisible] = useState(false);

    if (!song) return null;

    const isFavorite = favorites.some(f => f.id === song.id);
    const isDownloaded = !!downloadedTracks[song.id];
    const progress = downloadProgress[song.id] || 0;
    const isDownloading = progress > 0 && progress < 1;

    const formatDuration = (seconds: number) => {
        if (!seconds) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleOptionPress = (action: string) => {
        switch (action) {
            case 'Play Next':
                playNext(song);
                onClose();
                break;
            case 'Add to Playing Queue':
                addToQueue(song);
                onClose();
                break;
            case 'Add to Playlist':
                setPlaylistModalVisible(true);
                break;
            case 'Go to Album':
                if (song.album?.id) {
                    navigation.navigate('AlbumScreen', { album: song.album });
                }
                onClose();
                break;
            case 'Go to Artist':
                if (song.artistObj?.id || song.artistObj?.id === undefined) {
                    // Fallback search or use the ID if available
                    navigation.navigate('ArtistScreen', { artist: song.artistObj || { name: song.artist } });
                }
                onClose();
                break;
            case 'Download':
                downloadTrack(song);
                break;
            case 'Remove Download':
                removeDownload(song.id);
                onClose();
                break;
            case 'Delete from Device':
                removeDownload(song.id);
                onClose();
                break;
            default:
                onClose();
                break;
        }
    };

    return (
        <>
            <Modal
                visible={visible}
                transparent
                animationType="slide"
                onRequestClose={onClose}
            >
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={[styles.bottomSheet, { backgroundColor: isDark ? colors.card.dark : 'white' }]}>
                                <View style={styles.handle} />

                                <View style={styles.sheetHeader}>
                                    <Image source={{ uri: song.image }} style={styles.sheetImage} contentFit="cover" />
                                    <View style={styles.sheetHeaderInfo}>
                                        <Text style={[styles.sheetTitle, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{song.title}</Text>
                                        <Text style={styles.sheetArtist} numberOfLines={1}>{song.artist}  |  {formatDuration(song.duration)} mins</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => toggleFavorite(song)}>
                                        <Heart color={isFavorite ? colors.primary : (isDark ? 'white' : 'black')}
                                            size={24}
                                            fill={isFavorite ? colors.primary : 'transparent'} />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.divider} />

                                <ScrollView showsVerticalScrollIndicator={false} style={{ width: '100%' }}>
                                    {[
                                        { icon: Play, text: 'Play Next' },
                                        { icon: ListPlus, text: 'Add to Playing Queue' },
                                        { icon: List, text: 'Add to Playlist' },
                                        {
                                            icon: isDownloaded ? Check : Download,
                                            text: isDownloading ? `Downloading... ${Math.round(progress * 100)}%` : (isDownloaded ? 'Downloaded' : 'Download'),
                                            action: isDownloaded ? 'Remove Download' : 'Download'
                                        },
                                        { icon: Disc, text: 'Go to Album' },
                                        { icon: User, text: 'Go to Artist' },
                                        { icon: Info, text: 'Details' },
                                        { icon: Phone, text: 'Set as Ringtone' },
                                        { icon: Ban, text: 'Add to Blacklist' },
                                        { icon: Share2, text: 'Share' },
                                        { icon: Trash2, text: 'Delete from Device' }
                                    ].map((item, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.optionItemRow}
                                            onPress={() => handleOptionPress(item.action || item.text)}
                                            disabled={item.text.startsWith('Downloading')}
                                        >
                                            {item.text.startsWith('Downloading') ? (
                                                <ActivityIndicator size="small" color={colors.primary} style={styles.optionIcon} />
                                            ) : (
                                                <item.icon color={item.text === 'Downloaded' ? colors.primary : (isDark ? 'white' : 'black')} size={22} style={styles.optionIcon} />
                                            )}
                                            <Text style={[styles.optionText, { color: item.text === 'Downloaded' ? colors.primary : (isDark ? 'white' : 'black') }]}>{item.text}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Playlist Selection Modal */}
            <Modal
                visible={playlistModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setPlaylistModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setPlaylistModalVisible(false)}
                >
                    <View style={[styles.playlistDialog, { backgroundColor: isDark ? colors.card.dark : 'white' }]}>
                        <Text style={[styles.dialogTitle, { color: isDark ? 'white' : 'black' }]}>Add to Playlist</Text>
                        <ScrollView style={{ maxHeight: 300 }}>
                            {playlists.map((playlist) => (
                                <TouchableOpacity
                                    key={playlist.id}
                                    style={styles.playlistOption}
                                    onPress={() => {
                                        addToPlaylist(playlist.id, song);
                                        setPlaylistModalVisible(false);
                                        onClose();
                                    }}
                                >
                                    <List size={20} color={colors.primary} />
                                    <Text style={[styles.playlistOptionText, { color: isDark ? 'white' : 'black' }]}>{playlist.title}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <TouchableOpacity
                            style={styles.closeBtn}
                            onPress={() => setPlaylistModalVisible(false)}
                        >
                            <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    bottomSheet: {
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingBottom: 40,
        maxHeight: '80%',
        alignItems: 'center',
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#E0E0E0',
        alignSelf: 'center',
        marginTop: 15,
        marginBottom: 15,
    },
    sheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 25,
        marginBottom: 20,
    },
    sheetImage: {
        width: 60,
        height: 60,
        borderRadius: 16,
    },
    sheetHeaderInfo: {
        flex: 1,
        marginLeft: 15,
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
        marginBottom: 4,
    },
    sheetArtist: {
        fontSize: 12,
        color: colors.text.secondary,
        fontFamily: 'Outfit_400Regular',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.05)',
        width: '100%',
        marginBottom: 10,
    },
    optionItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 25,
    },
    optionIcon: {
        marginRight: 20,
    },
    optionText: {
        fontSize: 15,
        fontFamily: 'Outfit_500Medium',
    },
    // Playlist Modal styles
    playlistDialog: {
        width: '80%',
        borderRadius: 20,
        padding: 20,
        alignSelf: 'center',
    },
    dialogTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        fontFamily: 'Outfit_700Bold',
    },
    playlistOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#EEE',
    },
    playlistOptionText: {
        marginLeft: 15,
        fontSize: 16,
        fontFamily: 'Outfit_500Medium',
    },
    closeBtn: {
        marginTop: 20,
        alignItems: 'center',
        padding: 10,
    }
});
