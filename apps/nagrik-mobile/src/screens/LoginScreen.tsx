import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../constants/theme';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const { login, loading } = useAuth();

  const sendOtp = () => {
    if (phone.length < 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit number');
      return;
    }
    setOtpSent(true);
    Alert.alert('OTP Sent', 'Use 123456 as OTP for testing');
  };

  const verifyOtp = async () => {
    if (otp !== '123456') {
      Alert.alert('Error', 'Invalid OTP. Use 123456 for testing');
      return;
    }
    await login(phone);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>नागरिक</Text>
        <Text style={styles.subtitle}>Nagrik</Text>
        <Text style={styles.tagline}>Report. Track. Resolve.</Text>

        {!otpSent ? (
          <View style={styles.form}>
            <Text style={styles.label}>Mobile Number / मोबाइल नंबर</Text>
            <View style={styles.phoneRow}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <TextInput
                style={styles.phoneInput}
                placeholder="Enter your number"
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
              />
            </View>
            <TouchableOpacity style={styles.button} onPress={sendOtp}>
              <Text style={styles.buttonText}>Send OTP / OTP भेजें</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={styles.label}>Enter OTP / OTP दर्ज करें</Text>
            <TextInput
              style={styles.otpInput}
              placeholder="6-digit OTP"
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
            />
            <TouchableOpacity style={styles.button} onPress={verifyOtp} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Verify / सत्यापित करें</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setOtpSent(false)}>
              <Text style={styles.resend}>Resend OTP / OTP दोबारा भेजें</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  title: { fontSize: 48, fontWeight: 'bold', color: colors.primary, textAlign: 'center' },
  subtitle: { fontSize: 24, color: colors.text, textAlign: 'center', marginTop: spacing.xs },
  tagline: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl },
  form: { marginTop: spacing.xl },
  label: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.sm },
  phoneRow: { flexDirection: 'row', marginBottom: spacing.md },
  countryCode: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 8, paddingHorizontal: spacing.md, justifyContent: 'center', marginRight: spacing.sm
  },
  countryCodeText: { fontSize: 16, color: colors.text },
  phoneInput: {
    flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 8, paddingHorizontal: spacing.md, height: 50, fontSize: 16
  },
  otpInput: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 8, paddingHorizontal: spacing.md, height: 50, fontSize: 24,
    textAlign: 'center', letterSpacing: 8, marginBottom: spacing.md
  },
  button: {
    backgroundColor: colors.primary, borderRadius: 8,
    height: 50, justifyContent: 'center', alignItems: 'center'
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  resend: { color: colors.secondary, textAlign: 'center', marginTop: spacing.md, fontSize: 14 },
});