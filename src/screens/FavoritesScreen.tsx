import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/usePlayerStore';
import { colors } from '../theme/colors';
import { TrackItem } from '../components/TrackItem';
import { Heart } from 'lucide-react-native';
import { SongOptionsMenu } from '../components/SongOptionsMenu';
import { useState } from 'react';



const FavoritesScreen = ({ navigation }: any) => {
  const theme = usePlayerStore((state) => state.theme);
  const isDark = theme === 'dark';
  const { favorites, playTrack, setQueue, currentTrack, togglePlay, isPlaying } = usePlayerStore();

  const [optionsMenuVisible, setOptionsMenuVisible] = useState(false);
  const [selectedSong, setSelectedSong] = useState<any>(null);

  const onSongPress = async (song: any, index: number) => {
    if (currentTrack?.id === song.id) {
      togglePlay();
      if (!isPlaying) {
        navigation.navigate('Player');
      }
    } else {
      await setQueue(favorites, index);
      await playTrack(song);
      navigation.navigate('Player');
    }
  };

  const playAllFavorites = async () => {
    if (favorites.length > 0) {
      // Just start queue and randomizing index might be handled by shuffle toggle instead
      await setQueue(favorites, 0);
      await playTrack(favorites[0]);
      navigation.navigate('Player');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background.dark : colors.background.light }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? colors.text.primary.dark : colors.text.primary.light }]}>Favorites</Text>
        <TouchableOpacity style={styles.playAllButton} onPress={playAllFavorites}>
          <Text style={styles.playAllText}>Play All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {favorites.length > 0 ? (
          <View style={styles.listContainer}>
            {favorites.map((track, index) => (
              <TrackItem
                key={track.id}
                title={track.title}
                artist={track.artist}
                image={track.image}
                duration={track.duration}
                isDark={isDark}
                onPress={() => onSongPress(track, index)}
                onMorePress={() => {
                  setSelectedSong(track);
                  setOptionsMenuVisible(true);
                }}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Heart size={64} color={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} />
            <Text style={[styles.emptyText, { color: isDark ? colors.text.secondary : '#888' }]}>
              No favorites yet
            </Text>
          </View>
        )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    fontFamily: 'Outfit_700Bold',
  },
  playAllButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  playAllText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  listContainer: {
    paddingTop: 10,
  },
  emptyState: {
    flex: 1,
    height: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 20,
    fontSize: 16,
    fontFamily: 'Outfit_400Regular',
  }
});

export default FavoritesScreen;
