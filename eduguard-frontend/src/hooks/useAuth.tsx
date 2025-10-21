import { createContext, useContext, useMemo, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useSessionStorage } from "./useSessionStorage";  // Import the new hook

import { PATH_LECTURER, PATH_STUDENT, PATH_ADMIN } from '../constants/routes';
import { AuthResponse, UserRole, User } from '../api/types';
import { getLoggedInUser } from "../utils/authUtils";

// Define the AuthContext type
interface AuthContextType {
  user: User | null;
  login: (data: AuthResponse) => Promise<void>;
  logout: () => void;
}

// Create the AuthContext
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Define the AuthProvider props
interface AuthProviderProps {
  children: ReactNode;
}

// AuthProvider component
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useSessionStorage<User | null>('user', null);
  const navigate = useNavigate();

  const login = async (data: AuthResponse) => {
    // Save user data and token in session storage
    const { accessToken, ...userData } = data;
    sessionStorage.setItem('accessToken', accessToken);
    setUser({ user: userData, ...userData });
    //print user data in console User date:{userdata}
    const loggedUser = getLoggedInUser();
    console.log('User data:', loggedUser);

    // Redirect based on user role
    if (userData.role === UserRole.STUDENT) {
      navigate(PATH_STUDENT.dashboard);
    } else if (userData.role === UserRole.LECTURER) {
      navigate(PATH_LECTURER.dashboard);
    } else if(userData.role === UserRole.ADMIN){
      navigate(PATH_ADMIN.dashboard);
    }
  };

  const logout = () => {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('user');
    sessionStorage.clear();
    setUser(null);
    navigate('/', { replace: true });
  };

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use the AuthContext
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
