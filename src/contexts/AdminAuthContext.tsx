import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

interface AuthContextType {
  user: any;
  token: string | null;
  userType: string | null;
  loading: boolean;
  setUser: (user: any) => void;
  setUserType: (userType: string | null) => void;
  login: (token: string, user: any, userType: string) => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AdminAuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("Admintoken");
      const storedUser = localStorage.getItem("Adminuser");
      const storedUserType = localStorage.getItem("userType");

      if (storedToken) {
        setToken(storedToken);
      }

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error("Invalid Adminuser data:", error);
          localStorage.removeItem("Adminuser");
          setUser(null);
        }
      }

      if (storedUserType) {
        setUserType(storedUserType);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (
    newToken: string,
    newUser: any,
    newUserType: string
  ) => {
    localStorage.setItem("Admintoken", newToken);
    localStorage.setItem("Adminuser", JSON.stringify(newUser));
    localStorage.setItem("userType", newUserType);

    setToken(newToken);
    setUser(newUser);
    setUserType(newUserType);
  };

  const logout = () => {
    localStorage.removeItem("Admintoken");
    localStorage.removeItem("Adminuser");
    localStorage.removeItem("userType");

    setToken(null);
    setUser(null);
    setUserType(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        token,
        userType,
        loading,
        setUser,
        setUserType,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AdminAuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside AdminAuthProvider");
  }

  return ctx;
}