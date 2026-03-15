import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { PlayCircle, ArrowRightCircle, FileText, PlusCircle, Send } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { usePlayerStore } from '../store/usePlayerStore';

interface ArtistOptionsMenuProps {
    visible: boolean;
    artist: any;
    onClose: () => void;
}

const OptionItem = ({ icon, label, onPress, isDark }: any) => (
    <TouchableOpacity style={styles.optionRow} onPress={onPress}>
        <View style={styles.iconContainer}>{icon}</View>
        <Text style={[styles.optionLabel, { color: isDark ? 'white' : 'black' }]}>{label}</Text>
    </TouchableOpacity>
);

export const ArtistOptionsMenu = ({ visible, artist, onClose }: ArtistOptionsMenuProps) => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';

    if (!artist) return null;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableWithoutFeedback>
                    <View style={[styles.container, { backgroundColor: isDark ? colors.card.dark : 'white' }]}>
                        <View style={styles.handle} />
                        <View style={styles.header}>
                            <Image source={{ uri: artist.image }} style={styles.artistImage} contentFit="cover" />
                            <View style={styles.headerInfo}>
                                <Text style={[styles.artistName, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{artist.name}</Text>
                                <Text style={styles.artistStats}>1 Album  |  20 Songs</Text>
                            </View>
                        </View>
                        <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]} />
                        <View style={styles.optionsContainer}>
                            <OptionItem
                                icon={<PlayCircle color={isDark ? 'white' : 'black'} size={24} strokeWidth={1.5} />}
                                label="Play"
                                onPress={() => { /* Implement play */ onClose(); }}
                                isDark={isDark}
                            />
                            <OptionItem
                                icon={<ArrowRightCircle color={isDark ? 'white' : 'black'} size={24} strokeWidth={1.5} />}
                                label="Play Next"
                                onPress={() => { /* Implement */ onClose(); }}
                                isDark={isDark}
                            />
                            <OptionItem
                                icon={<FileText color={isDark ? 'white' : 'black'} size={24} strokeWidth={1.5} />}
                                label="Add to Playing Queue"
                                onPress={() => { /* Implement */ onClose(); }}
                                isDark={isDark}
                            />
                            <OptionItem
                                icon={<PlusCircle color={isDark ? 'white' : 'black'} size={24} strokeWidth={1.5} />}
                                label="Add to Playlist"
                                onPress={() => { /* Implement */ onClose(); }}
                                isDark={isDark}
                            />
                            <OptionItem
                                icon={<Send color={isDark ? 'white' : 'black'} size={24} strokeWidth={1.5} />}
                                label="Share"
                                onPress={() => { /* Implement */ onClose(); }}
                                isDark={isDark}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    container: { borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingBottom: 50, width: '100%' },
    handle: { width: 40, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, alignSelf: 'center', marginTop: 15, marginBottom: 20 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, marginBottom: 20 },
    artistImage: { width: 70, height: 70, borderRadius: 35 },
    headerInfo: { marginLeft: 15, flex: 1 },
    artistName: { fontSize: 20, fontWeight: '700', fontFamily: 'Outfit_700Bold', marginBottom: 4 },
    artistStats: { fontSize: 13, color: colors.text.secondary, fontFamily: 'Outfit_400Regular' },
    divider: { height: 1, width: '90%', alignSelf: 'center', marginBottom: 10 },
    optionsContainer: { paddingTop: 10 },
    optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 25 },
    iconContainer: { width: 32, alignItems: 'center', marginRight: 20 },
    optionLabel: { fontSize: 18, fontWeight: '600', fontFamily: 'Outfit_600SemiBold' },
});
