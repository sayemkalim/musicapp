import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { ArrowLeft, MoreHorizontal, Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, RotateCcw, RotateCw, Cast, ChevronUp, MoreVertical, Gauge, Timer, ListMusic, FileStack, ChartBarStackedIcon } from 'lucide-react-native';
import { Image } from 'expo-image';
import Slider from '@react-native-community/slider';

const formatTime = (millis: number) => {
    if (!millis || isNaN(millis)) return '0:00';
    const totalSeconds = millis / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const ProgressBar = () => {
    const isDark = usePlayerStore((state) => state.theme === 'dark');
    const playbackStatus = usePlayerStore((state) => state.playbackStatus);
    const seekTo = usePlayerStore((state) => state.seekTo);

    const [isScrubbing, setIsScrubbing] = useState(false);
    const [scrubPosition, setScrubPosition] = useState(0);

    const position = playbackStatus?.positionMillis || 0;
    const duration = playbackStatus?.durationMillis || 100;

    return (
        <View style={styles.progressContainer}>
            <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={duration}
                value={isScrubbing ? scrubPosition : position}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}
                thumbTintColor={colors.primary}
                onSlidingStart={() => {
                    setIsScrubbing(true);
                    setScrubPosition(position);
                }}
                onValueChange={(val) => setScrubPosition(val)}
                onSlidingComplete={async (val) => {
                    await seekTo(val);
                    setIsScrubbing(false);
                }}
            />
            <View style={styles.timeContainer}>
                <Text style={styles.timeText}>{formatTime(isScrubbing ? scrubPosition : position)}</Text>
                <Text style={styles.timeText}>{formatTime(playbackStatus?.durationMillis || 0)}</Text>
            </View>
        </View>
    );
};

const PlayerScreen = ({ navigation }: any) => {
    const theme = usePlayerStore((state) => state.theme);
    const isDark = theme === 'dark';

    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const togglePlay = usePlayerStore((state) => state.togglePlay);
    const currentTrack = usePlayerStore((state) => state.currentTrack);
    const nextTrack = usePlayerStore((state) => state.nextTrack);
    const prevTrack = usePlayerStore((state) => state.prevTrack);
    const isShuffle = usePlayerStore((state) => state.isShuffle);
    const toggleShuffle = usePlayerStore((state) => state.toggleShuffle);
    const isRepeat = usePlayerStore((state) => state.isRepeat);
    const toggleRepeat = usePlayerStore((state) => state.toggleRepeat);

    const skipBackward10 = () => {
        const state = usePlayerStore.getState();
        const position = state.playbackStatus?.positionMillis;
        if (position) state.seekTo(Math.max(0, position - 10000));
    };

    const skipForward10 = () => {
        const state = usePlayerStore.getState();
        const position = state.playbackStatus?.positionMillis;
        const duration = state.playbackStatus?.durationMillis;
        if (position && duration) state.seekTo(Math.min(duration, position + 10000));
    };

    if (!currentTrack) return null;

    return (
        <View style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]}>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
                        <ArrowLeft color={isDark ? 'white' : 'black'} size={24} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerButtonOutline}>
                        <MoreHorizontal color={isDark ? 'white' : 'black'} size={20} />
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>
                    <View style={styles.albumArtContainer}>
                        <Image
                            source={{ uri: currentTrack.image }}
                            style={styles.albumArt}
                            contentFit="cover"
                        />
                    </View>

                    <View style={styles.songTitleRow}>
                        <View style={styles.songInfoCenter}>
                            <Text style={[styles.songNameCenter, { color: isDark ? colors.text.primary.dark : colors.text.primary.light }]} numberOfLines={1}>
                                {currentTrack.title}
                            </Text>
                            <Text style={styles.artistNameCenter} numberOfLines={1}>
                                {currentTrack.artist}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <ProgressBar />

                    <View style={styles.controlsRow}>
                        <TouchableOpacity onPress={prevTrack}>
                            <SkipBack color={isDark ? 'white' : 'black'} size={28} fill={isDark ? 'white' : 'black'} />
                        </TouchableOpacity>
                        <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center' }} onPress={skipBackward10}>
                            <RotateCcw color={isDark ? 'white' : 'black'} size={26} />
                            <Text style={[styles.rotateText, { color: isDark ? 'white' : 'black' }]}>10</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.playButtonOrange}
                            onPress={togglePlay}
                        >
                            {isPlaying ? (
                                <Pause color="white" size={36} fill="white" />
                            ) : (
                                <Play color="white" size={36} fill="white" style={{ marginLeft: 4 }} />
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity style={{ alignItems: 'center', justifyContent: 'center' }} onPress={skipForward10}>
                            <RotateCw color={isDark ? 'white' : 'black'} size={26} />
                            <Text style={[styles.rotateText, { color: isDark ? 'white' : 'black' }]}>10</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={nextTrack}>
                            <SkipForward color={isDark ? 'white' : 'black'} size={28} fill={isDark ? 'white' : 'black'} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.bottomControls}>
                        <TouchableOpacity onPress={toggleShuffle}>
                            <Shuffle color={isShuffle ? colors.primary : (isDark ? 'white' : 'black')} size={24} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={toggleRepeat}>
                            <Repeat color={isRepeat ? colors.primary : (isDark ? 'white' : 'black')} size={24} />
                        </TouchableOpacity>
                        <TouchableOpacity>
                            <Cast color={isDark ? 'white' : 'black'} size={24} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => navigation.navigate('Queue')}>
                            <ChartBarStackedIcon color={isDark ? 'white' : 'black'} size={24} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.lyricsContainer}>
                        <TouchableOpacity style={styles.lyricsToggle}>
                            <ChevronUp color={isDark ? 'white' : 'black'} size={20} />
                            <Text style={[styles.lyricsText, { color: isDark ? 'white' : 'black' }]}>Lyrics</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 10,
    },
    headerButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerButtonOutline: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.1)',
        borderRadius: 18,
    },
    content: {
        flex: 1,
        paddingHorizontal: 30,
        paddingTop: 10,
    },
    albumArtContainer: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 8,
    },
    albumArt: {
        flex: 1,
        borderRadius: 20,
    },
    songTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingHorizontal: 10,
    },
    songInfoCenter: {
        flex: 1,
        alignItems: 'flex-start',
    },
    songNameCenter: {
        fontSize: 26,
        fontWeight: 'bold',
        fontFamily: 'Outfit_700Bold',
        marginBottom: 4,
    },
    artistNameCenter: {
        fontSize: 15,
        color: colors.text.secondary,
        fontFamily: 'Outfit_400Regular',
    },
    separator: {
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.05)',
        width: '100%',
        marginBottom: 15,
    },
    progressContainer: {
        marginBottom: 20,
    },
    slider: {
        width: '100%',
        height: 40,
        marginBottom: -5,
        marginTop: -10,
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    timeText: {
        fontSize: 13,
        color: colors.text.secondary,
        fontWeight: '600',
        fontFamily: 'Outfit_400Regular',
    },
    controlsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingHorizontal: 0,
    },
    rotateText: {
        position: 'absolute',
        fontSize: 9,
        fontWeight: 'bold',
        marginTop: 2,
    },
    playButtonOrange: {
        width: 75,
        height: 75,
        borderRadius: 37.5,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6,
    },
    bottomControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        marginBottom: 15,
    },
    lyricsContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 20,
    },
    lyricsToggle: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    lyricsText: {
        fontSize: 14,
        fontFamily: 'Outfit_600SemiBold',
        marginTop: 4,
    }
});

export default PlayerScreen;

