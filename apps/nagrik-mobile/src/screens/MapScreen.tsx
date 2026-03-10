import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, ActivityIndicator, Dimensions
} from 'react-native';
import MapView, { Marker, MapPressEvent } from 'react-native-maps';
import * as Location from 'expo-location';
import { colors, spacing } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function MapScreen({ navigation }: any) {
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [pinnedLocation, setPinnedLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setCurrentLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch (error) {
      Alert.alert('Error', 'Could not get location');
    }
    setLoading(false);
  };

  const handleMapPress = async (e: MapPressEvent) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setPinnedLocation({ latitude, longitude });
    setResolving(true);
    try {
      const [result] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const addressStr = `${result.street || ''}, ${result.district || ''}, ${result.city || ''}`.trim();
      setAddress(addressStr);
    } catch {
      setAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    }
    setResolving(false);
  };

  const useCurrentLocation = async () => {
    if (!currentLocation) return;
    setPinnedLocation(currentLocation);
    setResolving(true);
    try {
      const [result] = await Location.reverseGeocodeAsync(currentLocation);
      const addressStr = `${result.street || ''}, ${result.district || ''}, ${result.city || ''}`.trim();
      setAddress(addressStr);
    } catch {
      setAddress(`${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`);
    }
    setResolving(false);
  };

  const fileComplaint = () => {
  if (!pinnedLocation) {
    Alert.alert('Select Location', 'Tap on the map to pin a location first');
    return;
  }
  navigation.navigate('Main', {
    screen: 'NewComplaint',
    params: {
      pinnedLocation: {
        lat: pinnedLocation.latitude,
        lng: pinnedLocation.longitude,
        address,
      },
    },
  });
};

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pin Location / स्थान चुनें</Text>
      </View>

      {/* Map */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: currentLocation?.latitude || 28.6139,
          longitude: currentLocation?.longitude || 77.2090,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        onPress={handleMapPress}
        showsUserLocation
        showsMyLocationButton
      >
        {pinnedLocation && (
          <Marker
            coordinate={pinnedLocation}
            title="Issue Location"
            description={address}
            pinColor={colors.primary}
          />
        )}
      </MapView>

      {/* Bottom Panel */}
      <View style={styles.bottomPanel}>
        {pinnedLocation ? (
          <>
            <View style={styles.locationInfo}>
              {resolving ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  <Text style={styles.pinIcon}>📍</Text>
                  <View style={styles.locationTexts}>
                    <Text style={styles.locationAddress} numberOfLines={2}>{address || 'Location selected'}</Text>
                    <Text style={styles.locationCoords}>
                      {pinnedLocation.latitude.toFixed(4)}, {pinnedLocation.longitude.toFixed(4)}
                    </Text>
                  </View>
                </>
              )}
            </View>
            <TouchableOpacity style={styles.fileBtn} onPress={fileComplaint}>
              <Text style={styles.fileBtnText}>📢 File Complaint Here / यहाँ शिकायत करें</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.hint}>
            <Text style={styles.hintIcon}>👆</Text>
            <Text style={styles.hintText}>Tap anywhere on the map to pin the issue location</Text>
            <Text style={styles.hintTextHindi}>शिकायत की जगह चुनने के लिए नक्शे पर टैप करें</Text>
            <TouchableOpacity style={styles.currentLocBtn} onPress={useCurrentLocation}>
              <Text style={styles.currentLocText}>📍 Use My Current Location / मेरी जगह</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: spacing.md, color: colors.textSecondary },
  header: {
    backgroundColor: colors.primary, padding: spacing.lg,
    paddingTop: 55, flexDirection: 'row', alignItems: 'center',
  },
  backBtn: { marginRight: spacing.md },
  backText: { color: '#fff', fontSize: 16 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  map: { flex: 1 },
  bottomPanel: {
    backgroundColor: colors.surface, padding: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.border,
    paddingBottom: 30,
  },
  locationInfo: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: spacing.md,
  },
  pinIcon: { fontSize: 24, marginRight: spacing.sm },
  locationTexts: { flex: 1 },
  locationAddress: { fontSize: 14, color: colors.text, fontWeight: '500' },
  locationCoords: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  fileBtn: {
    backgroundColor: colors.primary, borderRadius: 12,
    padding: spacing.md, alignItems: 'center',
  },
  fileBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  hint: { alignItems: 'center', paddingVertical: spacing.sm },
  hintIcon: { fontSize: 32, marginBottom: spacing.sm },
  hintText: { fontSize: 14, color: colors.text, textAlign: 'center' },
  hintTextHindi: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', marginTop: 4 },
  currentLocBtn: {
    marginTop: spacing.md, backgroundColor: colors.secondary + '15',
    borderRadius: 12, padding: spacing.md, borderWidth: 1, borderColor: colors.secondary,
  },
  currentLocText: { color: colors.secondary, fontWeight: '600', fontSize: 14 },
});