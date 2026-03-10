import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Dimensions
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../constants/theme';

const { width } = Dimensions.get('window');

const mockComplaints = [
  { id: '1', title: 'Pothole', address: 'Connaught Place', status: 'pending', lat: 28.6315, lng: 77.2167 },
  { id: '2', title: 'Broken Streetlight', address: 'Karol Bagh', status: 'in_progress', lat: 28.6519, lng: 77.1909 },
  { id: '3', title: 'Garbage', address: 'Lajpat Nagar', status: 'resolved', lat: 28.5672, lng: 77.2432 },
];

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

export default function HomeScreen({ navigation }: any) {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>नागरिक / Nagrik</Text>
          <Text style={styles.headerSub}>Welcome, {user?.phone || 'Citizen'}</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.warning + '20' }]}>
          <Text style={styles.statNumber}>2</Text>
          <Text style={styles.statLabel}>Pending{'\n'}लंबित</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.secondary + '20' }]}>
          <Text style={styles.statNumber}>1</Text>
          <Text style={styles.statLabel}>In Progress{'\n'}जारी</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.success + '20' }]}>
          <Text style={styles.statNumber}>1</Text>
          <Text style={styles.statLabel}>Resolved{'\n'}हल</Text>
        </View>
      </View>

    {/* Map */}
<Text style={styles.sectionTitle}>Nearby Issues / आस-पास की समस्याएं</Text>
<View style={styles.mapContainer}>
  <MapView
    style={styles.map}
    initialRegion={{
      latitude: 28.6139,
      longitude: 77.2090,
      latitudeDelta: 0.1,
      longitudeDelta: 0.1,
    }}
  >
    {mockComplaints.map(c => (
      <Marker
        key={c.id}
        coordinate={{ latitude: c.lat, longitude: c.lng }}
        title={c.title}
        description={c.address}
        pinColor={statusColors[c.status]}
      />
    ))}
  </MapView>
  <TouchableOpacity
    style={styles.expandBtn}
    onPress={() => navigation.navigate('MapFullScreen')}
  >
    <Text style={styles.expandText}>⛶ Expand / बड़ा करें</Text>
  </TouchableOpacity>
</View>
      {/* Recent Complaints */}
      <Text style={styles.sectionTitle}>Recent Issues / हाल की शिकायतें</Text>
      {mockComplaints.map(c => (
        <View key={c.id} style={styles.complaintCard}>
          <View style={styles.complaintInfo}>
            <Text style={styles.complaintTitle}>{c.title}</Text>
            <Text style={styles.complaintAddress}>{c.address}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColors[c.status] + '20' }]}>
            <Text style={[styles.statusText, { color: statusColors[c.status] }]}>
              {statusLabels[c.status]}
            </Text>
          </View>
        </View>
      ))}

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.primary, padding: spacing.lg, paddingTop: 55,
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  headerSub: { fontSize: 13, color: '#ffffff99', marginTop: 2 },
  logout: { color: '#fff', fontSize: 13 },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    padding: spacing.md, gap: spacing.sm,
  },
  statCard: {
    flex: 1, borderRadius: 12, padding: spacing.md,
    alignItems: 'center', backgroundColor: colors.surface,
  },
  statNumber: { fontSize: 28, fontWeight: 'bold', color: colors.text },
  statLabel: { fontSize: 11, color: colors.textSecondary, textAlign: 'center', marginTop: 4 },
  sectionTitle: {
    fontSize: 16, fontWeight: 'bold', color: colors.text,
    paddingHorizontal: spacing.md, marginBottom: spacing.sm, marginTop: spacing.sm,
  },
  mapContainer: {
    marginHorizontal: spacing.md, borderRadius: 12,
    overflow: 'hidden', position: 'relative',
  },
  map: { width: '100%', height: 200 },
  expandBtn: {
    position: 'absolute', top: spacing.sm, right: spacing.sm,
    backgroundColor: '#ffffffee', borderRadius: 8,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
  },
  expandText: { fontSize: 12, color: colors.text, fontWeight: '600' },
  complaintCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.surface, marginHorizontal: spacing.md,
    marginBottom: spacing.sm, padding: spacing.md, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border,
  },
  complaintInfo: { flex: 1 },
  complaintTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  complaintAddress: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '600' },
});