import { Ionicons } from '@expo/vector-icons';
import { useEvent } from 'expo';
import { Tabs, useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function VideoPlayerScreen() {
  const router = useRouter();
  const { videoUri, title } = useLocalSearchParams<{ videoUri: string; title: string }>();

  // Reference for triggering programmatic fullscreen
  const videoViewRef = useRef<VideoView>(null);

  // Interactive control states
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showControls, setShowControls] = useState(true);

  const validSourceUri = videoUri || '';

  // Initialize and configure the video player
  const player = useVideoPlayer(validSourceUri, (playerInstance) => {
    playerInstance.loop = true;
    playerInstance.staysActiveInBackground = true;
    playerInstance.showNowPlayingNotification = true;
    playerInstance.play();
  });

  // Track playing state reactively from expo-video
  const { isPlaying } = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });

  // Automatically launch into fullscreen on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      videoViewRef.current?.enterFullscreen();
    }, 300); // Small delay ensures view is completely mounted
    return () => clearTimeout(timer);
  }, []);

  // Play / Pause toggle
  const togglePlayPause = () => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  };

  // Mute / Unmute toggle
  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    player.muted = newMutedState;
  };

  // Cycle through speeds: 1x -> 1.25x -> 1.5x -> 2x -> 0.5x
  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2, 0.5];
    const nextIndex = (speeds.indexOf(speed) + 1) % speeds.length;
    const newSpeed = speeds[nextIndex];
    setSpeed(newSpeed);
    player.playbackRate = newSpeed;
  };

  return (
    <View style={styles.container}>
      <Tabs.Screen options={{ headerShown: false }} />

      <TouchableOpacity 
        activeOpacity={1} 
        style={styles.videoContainer}
        onPress={() => setShowControls(!showControls)}
      >
        <VideoView
          ref={videoViewRef}
          style={styles.video}
          fullscreenOptions={{ enable: true }}
          allowsPictureInPicture
          contentFit="contain"
          player={player}
        />

        {/* ─── CINEMATIC OVERLAY CONTROLS ─── */}
        {showControls && (
          <View style={styles.overlay}>
            
            {/* Top Bar: Back Button & Title */}
            <View style={styles.topBar}>
              <TouchableOpacity 
                style={styles.iconButton} 
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.videoTitle} numberOfLines={1}>
                {title || 'Now Playing'}
              </Text>
              <View style={{ width: 40 }} />
            </View>

            {/* Center Play/Pause & Skip Controls */}
            <View style={styles.centerControls}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => player.seekBy(-10)}
                activeOpacity={0.7}
              >
                <Ionicons name="play-back" size={22} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mainPlayButton}
                activeOpacity={0.8}
                onPress={togglePlayPause}
              >
                <Ionicons
                  name={isPlaying ? "pause" : "play"}
                  size={36}
                  color="#FFFFFF"
                  style={!isPlaying && { marginLeft: 4 }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => player.seekBy(10)}
                activeOpacity={0.7}
              >
                <Ionicons name="play-forward" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Bottom Bar: Mute, Speed, and Replay Pills */}
            <View style={styles.bottomBar}>
              <View style={styles.leftControls}>
                <TouchableOpacity 
                  style={styles.controlPill} 
                  onPress={toggleMute}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name={isMuted ? "volume-mute" : "volume-high"} 
                    size={18} 
                    color="#FFFFFF" 
                  />
                  <Text style={styles.pillText}>{isMuted ? "Muted" : "Sound"}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.controlPill} 
                  onPress={cycleSpeed}
                  activeOpacity={0.7}
                >
                  <Ionicons name="speedometer-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.pillText}>{speed}x</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                style={styles.controlPill} 
                onPress={() => player.replay()}
                activeOpacity={0.7}
              >
                <Ionicons name="reload-outline" size={18} color="#FFFFFF" />
                <Text style={styles.pillText}>Replay</Text>
              </TouchableOpacity>
            </View>

          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'space-between',
    paddingVertical: 56,
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 12,
  },
  centerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
  },
  mainPlayButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  secondaryButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  leftControls: {
    flexDirection: 'row',
    gap: 12,
  },
  controlPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    gap: 6,
  },
  pillText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
  },
});