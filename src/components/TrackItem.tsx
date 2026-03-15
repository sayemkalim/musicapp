    import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { MoreVertical, Mic2 } from 'lucide-react-native';
import { colors } from '../theme/colors';

interface TrackItemProps {
    title: string;
    artist: string;
    image: string;
    duration: string | number;
    isDark: boolean;
    onPress: () => void;
    onMorePress?: () => void;
}

export const TrackItem = ({ title, artist, image, duration, isDark, onPress, onMorePress }: TrackItemProps) => {

    const formatDuration = (val: string | number) => {
        if (typeof val === 'string') return val;
        if (!val) return '0:00';
        const mins = Math.floor(val / 60);
        const secs = val % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <Image
                source={{ uri: image }}
                style={styles.image}
                contentFit="cover"
                transition={500}
            />
            <View style={styles.info}>
                <Text style={[styles.title, { color: isDark ? 'white' : 'black' }]} numberOfLines={1}>{title}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                    <Mic2 color={colors.text.secondary} size={12} style={{ marginRight: 4 }} />
                    <Text style={styles.artist} numberOfLines={1}>{artist}</Text>
                </View>
            </View>
            <View style={styles.rightSide}>
                <Text style={styles.duration}>{formatDuration(duration)}</Text>
                <TouchableOpacity style={styles.moreButton} onPress={onMorePress}>
                    <MoreVertical color={colors.text.secondary} size={20} />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        marginBottom: 5,
    },
    image: {
        width: 50,
        height: 50,
        borderRadius: 8,
    },
    info: {
        flex: 1,
        marginLeft: 15,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Outfit_600SemiBold',
    },
    artist: {
        fontSize: 14,
        color: colors.text.secondary,
        fontFamily: 'Outfit_400Regular',
    },
    rightSide: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    duration: {
        fontSize: 12,
        color: colors.text.secondary,
        marginRight: 10,
    },
    moreButton: {
        padding: 5,
    }
});
