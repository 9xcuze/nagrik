import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Image, Alert, ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import { colors, spacing } from '../constants/theme';
import { submitComplaint as submitComplaintService } from '../services/complaints';
import { useAuth } from '../context/AuthContext';

interface AudioSegment {
  uri: string;
  duration: number;
  id: string;
}

export default function NewComplaintScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioSegments, setAudioSegments] = useState<AudioSegment[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [sounds, setSounds] = useState<{ [key: string]: Audio.Sound }>({});
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [durationInterval, setDurationInterval] = useState<any>(null);

  useEffect(() => {
    getLocation();
    return () => {
      // Cleanup all sounds
      Object.values(sounds).forEach(s => s.unloadAsync());
      if (durationInterval) clearInterval(durationInterval);
    };
  }, []);
  useEffect(() => {
  const pinned = route?.params?.pinnedLocation;
  if (pinned) {
    setLocation(pinned);
  } else {
    getLocation();
  }
}, []);

  const getLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const [address] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      const addressStr = `${address.street || ''}, ${address.district || ''}, ${address.city || ''}`.trim();
      setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude, address: addressStr });
    } catch (error) {
      Alert.alert('Error', 'Could not get location');
    }
    setLocationLoading(false);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Camera permission is required');
      return;
    }
    Alert.alert('Add Photo / फोटो जोड़ें', 'Choose an option', [
      {
        text: 'Take Photo / फोटो लें',
        onPress: async () => {
          const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
          if (!result.canceled) setImage(result.assets[0].uri);
        },
      },
      {
        text: 'Choose from Gallery / गैलरी से',
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
          if (!result.canceled) setImage(result.assets[0].uri);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Microphone permission is required');
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setRecording(recording);
      setIsRecording(true);
      setRecordingDuration(0);
      const interval = setInterval(() => setRecordingDuration(d => d + 1), 1000);
      setDurationInterval(interval);
    } catch (error) {
      Alert.alert('Error', 'Could not start recording');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    try {
      clearInterval(durationInterval);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      if (uri) {
        const newSegment: AudioSegment = {
          uri,
          duration: recordingDuration,
          id: Date.now().toString(),
        };
        setAudioSegments(prev => [...prev, newSegment]);
      }
      setRecording(null);
      setIsRecording(false);
      setRecordingDuration(0);
    } catch (error) {
      Alert.alert('Error', 'Could not stop recording');
    }
  };

  const playSegment = async (segment: AudioSegment) => {
    try {
      if (playingId === segment.id && sounds[segment.id]) {
        await sounds[segment.id].stopAsync();
        setPlayingId(null);
        return;
      }
      // Stop any currently playing
      if (playingId && sounds[playingId]) {
        await sounds[playingId].stopAsync();
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
      const { sound } = await Audio.Sound.createAsync({ uri: segment.uri }, { shouldPlay: true });
      setSounds(prev => ({ ...prev, [segment.id]: sound }));
      setPlayingId(segment.id);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingId(null);
        }
      });
    } catch (error) {
      Alert.alert('Error', 'Could not play recording');
    }
  };

  const deleteSegment = async (id: string) => {
    if (sounds[id]) {
      await sounds[id].unloadAsync();
      setSounds(prev => { const copy = { ...prev }; delete copy[id]; return copy; });
    }
    if (playingId === id) setPlayingId(null);
    setAudioSegments(prev => prev.filter(s => s.id !== id));
  };

  const clearAllRecordings = () => {
    Alert.alert(
      'Start Fresh / नया शुरू करें',
      'Delete all recordings? / सभी रिकॉर्डिंग हटाएं?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All / सभी हटाएं',
          style: 'destructive',
          onPress: async () => {
            Object.values(sounds).forEach(s => s.unloadAsync());
            setSounds({});
            setAudioSegments([]);
            setPlayingId(null);
          },
        },
      ]
    );
  };

  const submitComplaint = async () => {
    if (!description && !image && audioSegments.length === 0) {
      Alert.alert('Error', 'Please add a description, photo, or voice message');
      return;
    }
    if (!location) {
      Alert.alert('Error', 'Location is required');
      return;
    }
    setLoading(true);
    try {
      // Submit with first audio segment (we'll handle multiple in AI pipeline later)
            await submitComplaintService({
        userId: user?.uid || 'anonymous',
        description,
        latitude: location.lat,
        longitude: location.lng,
        address: location.address,
        imageUri: image,
        audioUris: audioSegments.map(s => s.uri),
      });
      Alert.alert(
        'Success! / सफल!',
        'Your complaint has been submitted / आपकी शिकायत दर्ज हो गई',
        [{ text: 'OK', onPress: () => {
          setImage(null);
          setDescription('');
          setAudioSegments([]);
          setSounds({});
          getLocation();
        }}]
      );
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to submit complaint. Check your connection.');
    }
    setLoading(false);
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Report Issue / समस्या रिपोर्ट करें</Text>
      </View>

      <View style={styles.content}>
        {/* Location */}
        <Text style={styles.label}>📍 Location / स्थान</Text>
        <View style={styles.locationCard}>
          {locationLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : location ? (
            <View style={{ flex: 1 }}>
              <Text style={styles.locationText}>{location.address}</Text>
              <Text style={styles.locationCoords}>{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</Text>
            </View>
          ) : (
            <Text style={styles.locationText}>Location not available</Text>
          )}
          <TouchableOpacity onPress={getLocation} style={styles.refreshBtn}>
            <Text style={styles.refreshText}>🔄</Text>
          </TouchableOpacity>
        </View>

        {/* Photo */}
        <Text style={styles.label}>📷 Photo / फोटो</Text>
        <TouchableOpacity style={styles.photoBox} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoIcon}>📷</Text>
              <Text style={styles.photoText}>Tap to add photo / फोटो जोड़ें</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Voice Message */}
        <View style={styles.audioHeader}>
          <Text style={styles.label}>🎤 Voice Messages / आवाज़ संदेश</Text>
          {audioSegments.length > 0 && (
            <TouchableOpacity onPress={clearAllRecordings}>
              <Text style={styles.clearAll}>Start Fresh / नया शुरू करें</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Audio Segments */}
        {audioSegments.map((segment, index) => (
          <View key={segment.id} style={styles.segmentCard}>
            <View style={styles.segmentInfo}>
              <Text style={styles.segmentLabel}>Clip {index + 1}</Text>
              <Text style={styles.segmentDuration}>{formatDuration(segment.duration)}</Text>
            </View>
            <View style={styles.segmentActions}>
              <TouchableOpacity
                style={[styles.segmentBtn, playingId === segment.id && styles.segmentBtnActive]}
                onPress={() => playSegment(segment)}
              >
                <Text>{playingId === segment.id ? '⏸️' : '▶️'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segmentBtn, styles.segmentBtnDelete]}
                onPress={() => deleteSegment(segment.id)}
              >
                <Text>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Record Button */}
        <TouchableOpacity
          style={[styles.recordBtn, isRecording && styles.recordBtnActive]}
          onPress={isRecording ? stopRecording : startRecording}
        >
          <Text style={styles.recordIcon}>{isRecording ? '⏹️' : '🎤'}</Text>
          <Text style={styles.recordText}>
            {isRecording
              ? `Recording ${formatDuration(recordingDuration)}... Tap to stop`
              : audioSegments.length > 0
              ? 'Add Another Clip / और जोड़ें'
              : 'Tap to Record / रिकॉर्ड करें'}
          </Text>
        </TouchableOpacity>

        {/* Description */}
        <Text style={styles.label}>📝 Description / विवरण (Optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Describe the issue / समस्या बताएं"
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
          textAlignVertical="top"
        />

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={submitComplaint}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Submit Complaint / शिकायत दर्ज करें</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, padding: spacing.lg, paddingTop: 55 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  content: { padding: spacing.md },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.sm, marginTop: spacing.md },
  locationCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
  },
  locationText: { fontSize: 14, color: colors.text },
  locationCoords: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  refreshBtn: { padding: spacing.sm },
  refreshText: { fontSize: 20 },
  photoBox: {
    backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1,
    borderColor: colors.border, borderStyle: 'dashed', overflow: 'hidden', height: 180,
  },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  photoIcon: { fontSize: 40 },
  photoText: { fontSize: 14, color: colors.textSecondary, marginTop: spacing.sm },
  audioHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  clearAll: { fontSize: 12, color: colors.error, fontWeight: '600' },
  segmentCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm,
  },
  segmentInfo: { flex: 1 },
  segmentLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  segmentDuration: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  segmentActions: { flexDirection: 'row', gap: spacing.sm },
  segmentBtn: {
    backgroundColor: colors.background, borderRadius: 8, padding: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  segmentBtnActive: { backgroundColor: colors.success + '20', borderColor: colors.success },
  segmentBtnDelete: { borderColor: colors.error + '50' },
  recordBtn: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, flexDirection: 'row',
    alignItems: 'center', marginBottom: spacing.sm,
  },
  recordBtnActive: { backgroundColor: colors.error + '10', borderColor: colors.error },
  recordIcon: { fontSize: 24, marginRight: spacing.sm },
  recordText: { fontSize: 14, color: colors.text, flex: 1 },
  input: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, fontSize: 14,
    minHeight: 100, color: colors.text,
  },
  submitBtn: {
    backgroundColor: colors.primary, borderRadius: 12, padding: spacing.md,
    alignItems: 'center', marginTop: spacing.lg, height: 54, justifyContent: 'center',
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});