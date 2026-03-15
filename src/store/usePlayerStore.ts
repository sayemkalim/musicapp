import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';

interface Track {
    id: string;
    title: string;
    artist: string;
    image: string;
    downloadUrl: string;
    duration: number;
    album?: { id: string, name: string, url?: string };
    artistObj?: any;
}

export interface Playlist {
    id: string;
    title: string;
    image: string;
    songs: Track[];
}

interface PlayerState {
    theme: 'dark' | 'light';
    toggleTheme: () => void;

    isPlaying: boolean;
    setIsPlaying: (isPlaying: boolean) => void;

    currentTrack: Track | null;
    queue: Track[];
    queueIndex: number;

    isShuffle: boolean;
    isRepeat: boolean;

    sound: Audio.Sound | null;
    playbackStatus: any;

    // Actions
    setCurrentTrack: (track: Track) => void;
    setQueue: (tracks: Track[], index?: number) => void;
    addToQueue: (track: Track) => void;
    playTrack: (track: Track) => Promise<void>;
    togglePlay: () => Promise<void>;
    nextTrack: () => Promise<void>;
    prevTrack: () => Promise<void>;
    seekTo: (position: number) => Promise<void>;
    toggleShuffle: () => void;
    toggleRepeat: () => void;
    removeFromQueue: (index: number) => void;
    reorderQueue: (from: number, to: number) => void;

    recentSearches: string[];
    addRecentSearch: (search: string) => void;
    removeRecentSearch: (search: string) => void;
    clearRecentSearches: () => void;

    favorites: Track[];
    toggleFavorite: (track: Track) => void;

    playNext: (track: Track) => void;
    playlists: Playlist[];
    createPlaylist: (title: string, image?: string) => void;
    addToPlaylist: (playlistId: string, track: Track) => void;

    downloadedTracks: { [id: string]: string };
    downloadProgress: { [id: string]: number };
    downloadTrack: (track: Track) => Promise<void>;
    removeDownload: (trackId: string) => Promise<void>;
}

export const usePlayerStore = create<PlayerState>()(
    persist(
        (set, get) => ({
            theme: 'dark',
            toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

            isPlaying: false,
            setIsPlaying: (isPlaying) => set({ isPlaying }),

            currentTrack: null,
            queue: [],
            queueIndex: -1,
            isShuffle: false,
            isRepeat: false,
            recentSearches: [
                'Ariana Grande',
                'Morgan Wallen',
                'Justin Bieber',
                'Drake',
                'Olivia Rodrigo',
                'The Weeknd',
                'Taylor Swift',
                'Juice Wrld',
                'Memories'
            ],
            favorites: [],
            playlists: [
                { id: '1', title: 'My Top Tracks', image: 'https://picsum.photos/seed/p1/300', songs: [] },
                { id: '2', title: 'Workout', image: 'https://picsum.photos/seed/p2/300', songs: [] }
            ],

            sound: null,
            playbackStatus: null,
            downloadedTracks: {},
            downloadProgress: {},

            setCurrentTrack: (track) => set({ currentTrack: track }),

            setQueue: (tracks, index = 0) => set({ queue: tracks, queueIndex: index }),

            addToQueue: (track) => set((state) => ({ queue: [...state.queue, track] })),

            playTrack: async (track) => {
                const state = get();

                // Fast optimistic UI update for instant feedback
                set({
                    currentTrack: track,
                    isPlaying: true
                });

                if (state.sound) {
                    // Do not `await` this, let it cleanly unload in the background so audio playback begins faster!
                    state.sound.unloadAsync().catch(console.error);
                    set({ sound: null, playbackStatus: null });
                }

                try {
                    const downloadedTracks = get().downloadedTracks;
                    const trackUri = downloadedTracks[track.id] || track.downloadUrl;

                    await Audio.setAudioModeAsync({
                        allowsRecordingIOS: false,
                        staysActiveInBackground: true,
                        playsInSilentModeIOS: true,
                        shouldDuckAndroid: true,
                        interruptionModeIOS: 1, // InterruptionModeIOS.DoNotMix
                        interruptionModeAndroid: 1, // InterruptionModeAndroid.DoNotMix
                        playThroughEarpieceAndroid: false,
                    });

                    const { sound } = await Audio.Sound.createAsync(
                        { uri: trackUri },
                        { shouldPlay: true, progressUpdateIntervalMillis: 250 }, // 250ms prevents React State UI lag overload compared to 50ms
                        async (status) => {
                            set({ playbackStatus: status });
                            // Auto play next track when finished
                            if (status.isLoaded && status.didJustFinish) {
                                const latestState = get();
                                if (latestState.isRepeat) {
                                    await latestState.playTrack(track); // Replay current track
                                } else {
                                    await latestState.nextTrack();
                                }
                            }
                        }
                    );

                    set({ sound });
                } catch (error) {
                    console.error('Error playing track:', error);
                    set({ isPlaying: false });
                }
            },

            togglePlay: async () => {
                const { sound, isPlaying } = get();
                if (!sound) return;

                // Instantly update UI (Optimistic update)
                const newIsPlaying = !isPlaying;
                set({ isPlaying: newIsPlaying });

                try {
                    if (newIsPlaying) {
                        await sound.playAsync();
                    } else {
                        await sound.pauseAsync();
                    }
                } catch (error) {
                    console.error('Play/Pause Error:', error);
                    // Revert state if native layer fails
                    set({ isPlaying });
                }
            },

            nextTrack: async () => {
                const { queue, queueIndex, playTrack, isShuffle, isRepeat } = get();

                if (queue.length === 0) return;

                let nextIndex = queueIndex + 1;

                if (isShuffle) {
                    nextIndex = Math.floor(Math.random() * queue.length);
                } else if (nextIndex >= queue.length) {
                    nextIndex = 0; // Loop back to start normally unless repeat 1 is handled differently
                }

                set({ queueIndex: nextIndex });
                await playTrack(queue[nextIndex]);
            },

            prevTrack: async () => {
                const { queue, queueIndex, playTrack } = get();
                if (queueIndex > 0) {
                    const prevIndex = queueIndex - 1;
                    set({ queueIndex: prevIndex });
                    await playTrack(queue[prevIndex]);
                }
            },

            seekTo: async (position) => {
                const { sound } = get();
                if (sound) {
                    await sound.setPositionAsync(position);
                }
            },

            toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),

            toggleRepeat: () => set((state) => ({ isRepeat: !state.isRepeat })),

            removeFromQueue: (index) => set((state) => {
                const newQueue = [...state.queue];
                newQueue.splice(index, 1);

                // Adjust queue index if needed
                let newIndex = state.queueIndex;
                if (index < state.queueIndex) {
                    newIndex -= 1;
                }

                return { queue: newQueue, queueIndex: newIndex };
            }),

            reorderQueue: (from, to) => set((state) => {
                const newQueue = [...state.queue];
                const [movedTrack] = newQueue.splice(from, 1);
                newQueue.splice(to, 0, movedTrack);

                // Adjust queue index if the currently playing track was moved or affected
                let newIndex = state.queueIndex;
                if (from === state.queueIndex) {
                    newIndex = to;
                } else if (from < state.queueIndex && to >= state.queueIndex) {
                    newIndex -= 1;
                } else if (from > state.queueIndex && to <= state.queueIndex) {
                    newIndex += 1;
                }

                return { queue: newQueue, queueIndex: newIndex };
            }),

            addRecentSearch: (search) => set((state) => {
                const filtered = state.recentSearches.filter(s => s.toLowerCase() !== search.toLowerCase());
                return { recentSearches: [search, ...filtered].slice(0, 15) }; // Keep top 15 max
            }),

            removeRecentSearch: (search) => set((state) => ({
                recentSearches: state.recentSearches.filter(s => s !== search)
            })),

            clearRecentSearches: () => set({ recentSearches: [] }),

            toggleFavorite: (track) => set((state) => {
                const isFav = state.favorites.some(f => f.id === track.id);
                if (isFav) {
                    return { favorites: state.favorites.filter(f => f.id !== track.id) };
                } else {
                    return { favorites: [track, ...state.favorites] };
                }
            }),

            playNext: (track) => set((state) => {
                const newQueue = [...state.queue];
                const insertIndex = state.queueIndex + 1;
                newQueue.splice(insertIndex, 0, track);
                return { queue: newQueue };
            }),

            createPlaylist: (title, image) => set((state) => ({
                playlists: [...state.playlists, { id: Date.now().toString(), title, image: image || 'https://picsum.photos/seed/p3/300', songs: [] }]
            })),

            addToPlaylist: (playlistId, track) => set((state) => ({
                playlists: state.playlists.map(p => {
                    if (p.id === playlistId && !p.songs.some(s => s.id === track.id)) {
                        return { ...p, songs: [...p.songs, track] };
                    }
                    return p;
                })
            })),

            downloadTrack: async (track) => {
                const { downloadedTracks } = get();
                if (downloadedTracks[track.id]) return;

                const docDir = FileSystem.documentDirectory;
                const fileUri = `${docDir}${track.id}.mp3`;

                try {
                    const downloadResumable = FileSystem.createDownloadResumable(
                        track.downloadUrl,
                        fileUri,
                        {},
                        (downloadProgress) => {
                            const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
                            set((state) => ({
                                downloadProgress: { ...state.downloadProgress, [track.id]: progress }
                            }));
                        }
                    );

                    const result = await downloadResumable.downloadAsync();
                    if (result) {
                        set((state) => ({
                            downloadedTracks: { ...state.downloadedTracks, [track.id]: result.uri },
                            downloadProgress: { ...state.downloadProgress, [track.id]: 1 }
                        }));
                    }
                } catch (e) {
                    console.error('Download error:', e);
                    set((state) => ({
                        downloadProgress: { ...state.downloadProgress, [track.id]: 0 }
                    }));
                }
            },

            removeDownload: async (trackId) => {
                const { downloadedTracks } = get();
                const uri = downloadedTracks[trackId];
                if (uri) {
                    try {
                        await FileSystem.deleteAsync(uri, { idempotent: true });
                        set((state) => {
                            const newDownloaded = { ...state.downloadedTracks };
                            delete newDownloaded[trackId];
                            const newProgress = { ...state.downloadProgress };
                            delete newProgress[trackId];
                            return { downloadedTracks: newDownloaded, downloadProgress: newProgress };
                        });
                    } catch (e) {
                        console.error('Delete download error:', e);
                    }
                }
            }
        }),
        {
            name: 'player-storage',
            storage: createJSONStorage(() => AsyncStorage),
            // Don't persist the sound object or status
            partialize: (state) => ({
                currentTrack: state.currentTrack,
                queue: state.queue,
                queueIndex: state.queueIndex,
                isShuffle: state.isShuffle,
                isRepeat: state.isRepeat,
                recentSearches: state.recentSearches,
                favorites: state.favorites,
                playlists: state.playlists,
                downloadedTracks: state.downloadedTracks,
            }),
        }
    )
);
