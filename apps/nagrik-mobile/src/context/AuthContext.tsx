import React, { createContext, useContext, useState } from 'react';

interface User {
  uid: string;
  phone: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (phone: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: false,
  login: async () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (phone: string) => {
  setLoading(true);
  await new Promise(resolve => setTimeout(resolve, 1000));
  setUser({ 
    uid: 'ebe4fc12-561e-48c2-925b-30d5917a7e25',  // real UUID from our test user
    phone 
  });
  setLoading(false);
};

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);