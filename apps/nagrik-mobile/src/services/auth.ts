// Mock auth service - will be replaced with real Firebase auth
export const mockLogin = async (phone: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { uid: 'mock-uid-' + phone, phone };
};