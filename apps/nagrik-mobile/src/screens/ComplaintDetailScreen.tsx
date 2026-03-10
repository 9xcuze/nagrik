import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, Alert, Modal, Dimensions
} from 'react-native';
import { Audio } from 'expo-av';
import { colors, spacing } from '../constants/theme';

const { width, height } = Dimensions.get('window');

const statusColors: any = {
  pending: colors.warning,
  in_progress: colors.secondary,
  resolved: colors.success,
  assigned: colors.secondary,
  rejected: colors.error,
};

const statusLabels: any = {
  pending: 'Pending / लंबित',
  in_progress: 'In Progress / जारी',
  resolved: 'Resolved / हल',
  assigned: 'Assigned / सौंपा',
  rejected: 'Rejected / अस्वीकृत',
};

export default function ComplaintDetailScreen({ route, navigation }: any) {
  const { complaint } = route.params;
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageModal, setImageModal] = useState(false);
  const [currentAudioIndex, setCurrentAudioIndex] = useState<number | null>(null);


const playAudio = async (url: string, index: number) => {
  try {
    if (isPlaying && sound) {
      await sound.stopAsync();
      setIsPlaying(false);
      if (currentAudioIndex === index) {
        setCurrentAudioIndex(null);
        return;
      }
    }
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
    });
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: url },
      { shouldPlay: true }
    );
    setSound(newSound);
    setIsPlaying(true);
    setCurrentAudioIndex(index);
    newSound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        setIsPlaying(false);
        setCurrentAudioIndex(null);
      }
    });
  } catch (error) {
    Alert.alert('Error', 'Could not play audio');
  }
};

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Complaint Details</Text>
      </View>

      {/* Status Banner */}
      <View style={[styles.statusBanner, { backgroundColor: statusColors[complaint.status] + '20', borderColor: statusColors[complaint.status] }]}>
        <Text style={[styles.statusText, { color: statusColors[complaint.status] }]}>
          {statusLabels[complaint.status]}
        </Text>
      </View>

      <View style={styles.content}>

        {/* Image */}
        {complaint.imageUrl && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📷 Photo / फोटो</Text>
            <TouchableOpacity onPress={() => setImageModal(true)}>
              <Image source={{ uri: complaint.imageUrl }} style={styles.image} />
              <Text style={styles.tapHint}>Tap to expand / बड़ा करने के लिए टैप करें</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Audio Segments */}
{(complaint.audioUrls ? JSON.parse(complaint.audioUrls) : complaint.audioUrl ? [complaint.audioUrl] : []).map((url: string, index: number) => (
  <View key={index} style={styles.section}>
    <Text style={styles.sectionTitle}>🎤 Voice Clip {index + 1} / आवाज़ क्लिप {index + 1}</Text>
    <TouchableOpacity
      style={[styles.audioBtn, isPlaying && currentAudioIndex === index && styles.audioBtnActive]}
      onPress={() => playAudio(url, index)}
    >
      <Text style={styles.audioIcon}>{isPlaying && currentAudioIndex === index ? '⏸️' : '▶️'}</Text>
      <Text style={styles.audioText}>
        {isPlaying && currentAudioIndex === index ? 'Playing... Tap to stop' : `Play Clip ${index + 1} / सुनें`}
      </Text>
    </TouchableOpacity>
  </View>
))}

        {/* Issue Identified */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔍 Issue Identified / समस्या</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>{complaint.title || 'Pending AI Analysis'}</Text>
          </View>
        </View>

        {/* Description */}
        {complaint.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 Description / विवरण</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoText}>{complaint.description}</Text>
            </View>
          </View>
        ) : null}

        {/* Formal Complaint */}
        {complaint.formalComplaint && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📄 Formal Complaint / औपचारिक शिकायत</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoText}>{complaint.formalComplaint}</Text>
            </View>
          </View>
        )}

        {/* Authority */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏛️ Authority / प्राधिकरण</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Department / विभाग</Text>
            <Text style={styles.infoValue}>{complaint.department || 'Pending Assignment / प्रतीक्षारत'}</Text>
            <View style={styles.divider} />
            <Text style={styles.infoLabel}>Assigned Officer / अधिकारी</Text>
            <Text style={styles.infoValue}>{complaint.assignedOfficer || 'Not yet assigned / अभी तक नहीं'}</Text>
            {complaint.portalTicketId && (
              <>
                <View style={styles.divider} />
                <Text style={styles.infoLabel}>Ticket ID</Text>
                <Text style={styles.infoValue}>{complaint.portalTicketId}</Text>
              </>
            )}
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Location / स्थान</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>{complaint.address || 'Location not available'}</Text>
            <Text style={styles.infoCoords}>{complaint.latitude?.toFixed(4)}, {complaint.longitude?.toFixed(4)}</Text>
          </View>
        </View>

        {/* Date */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🗓️ Filed On / दर्ज किया</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              {new Date(complaint.createdAt).toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
              })}
            </Text>
          </View>
        </View>

      </View>

      {/* Full Screen Image Modal */}
      <Modal visible={imageModal} transparent animationType="fade">
        <View style={styles.modal}>
          <TouchableOpacity style={styles.modalClose} onPress={() => setImageModal(false)}>
            <Text style={styles.modalCloseText}>✕ Close</Text>
          </TouchableOpacity>
          <Image
            source={{ uri: complaint.imageUrl }}
            style={styles.modalImage}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.primary, padding: spacing.lg,
    paddingTop: 55, flexDirection: 'row', alignItems: 'center',
  },
  backBtn: { marginRight: spacing.md },
  backText: { color: '#fff', fontSize: 16 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  statusBanner: {
    margin: spacing.md, borderRadius: 12, padding: spacing.md,
    borderWidth: 1, alignItems: 'center',
  },
  statusText: { fontSize: 16, fontWeight: 'bold' },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  section: { marginBottom: spacing.md },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  image: { width: '100%', height: 220, borderRadius: 12 },
  tapHint: { fontSize: 11, color: colors.textSecondary, textAlign: 'center', marginTop: 4 },
  audioBtn: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center',
  },
  audioBtnActive: { backgroundColor: colors.success + '10', borderColor: colors.success },
  audioIcon: { fontSize: 24, marginRight: spacing.sm },
  audioText: { fontSize: 14, color: colors.text },
  infoCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  infoText: { fontSize: 14, color: colors.text, lineHeight: 22 },
  infoCoords: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
  infoLabel: { fontSize: 11, color: colors.textSecondary, marginBottom: 2 },
  infoValue: { fontSize: 14, color: colors.text, fontWeight: '500' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  modal: { flex: 1, backgroundColor: '#000', justifyContent: 'center' },
  modalClose: { position: 'absolute', top: 55, right: spacing.lg, zIndex: 1 },
  modalCloseText: { color: '#fff', fontSize: 16 },
  modalImage: { width, height: height * 0.8 },
});