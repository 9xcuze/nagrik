import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl, Image
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getMyComplaints } from '../services/complaints';
import { colors, spacing } from '../constants/theme';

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

export default function MyComplaintsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchComplaints = async () => {
    try {
      const data = await getMyComplaints(user?.uid || '');
      setComplaints(data.complaints || []);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchComplaints();
  };

  const renderComplaint = ({ item }: any) => (
    <TouchableOpacity onPress={() => navigation.navigate('ComplaintDetail', { complaint: item })}>
      <View style={styles.card}>
        {item.imageUrl && (
          <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
        )}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{item.title || 'Complaint'}</Text>
            <View style={[styles.badge, { backgroundColor: statusColors[item.status] + '20' }]}>
              <Text style={[styles.badgeText, { color: statusColors[item.status] }]}>
                {statusLabels[item.status]}
              </Text>
            </View>
          </View>
          {item.description ? (
            <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
          ) : null}
          <Text style={styles.cardAddress}>📍 {item.address || 'Location not available'}</Text>
          {item.department && (
            <Text style={styles.cardDept}>🏛️ {item.department}</Text>
          )}
          <Text style={styles.cardDate}>
            {new Date(item.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric'
            })}
          </Text>
          <View style={styles.mediaRow}>
            {item.imageUrl && <Text style={styles.mediaTag}>📷 Photo</Text>}
            {item.audioUrl && <Text style={styles.mediaTag}>🎤 Audio</Text>}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Complaints / मेरी शिकायतें</Text>
        <Text style={styles.headerCount}>{complaints.length} total</Text>
      </View>

      {complaints.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No complaints yet</Text>
          <Text style={styles.emptySubText}>कोई शिकायत नहीं</Text>
        </View>
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id}
          renderItem={renderComplaint}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: colors.primary, padding: spacing.lg, paddingTop: 55,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  headerCount: { fontSize: 13, color: '#ffffff99' },
  list: { padding: spacing.md },
  card: {
    backgroundColor: colors.surface, borderRadius: 12, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  cardImage: { width: '100%', height: 160 },
  cardContent: { padding: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm },
  cardTitle: { fontSize: 15, fontWeight: '600', color: colors.text, flex: 1, marginRight: spacing.sm },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  cardDesc: { fontSize: 13, color: colors.textSecondary, marginBottom: spacing.sm },
  cardAddress: { fontSize: 12, color: colors.textSecondary, marginBottom: 4 },
  cardDept: { fontSize: 12, color: colors.secondary, marginBottom: 4 },
  cardDate: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
  mediaRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  mediaTag: { fontSize: 11, color: colors.textSecondary, backgroundColor: colors.background, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  emptyIcon: { fontSize: 48, marginBottom: spacing.md },
  emptyText: { fontSize: 18, fontWeight: '600', color: colors.text },
  emptySubText: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
});