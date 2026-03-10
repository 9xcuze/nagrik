import admin from 'firebase-admin';
import serviceAccount from '../../firebase-service-account.json';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  });
}

export const verifyFirebaseToken = async (token: string) => {
  const decoded = await admin.auth().verifyIdToken(token);
  return decoded;
};

export default admin;