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

  login: (
    token: string,
    user: any,
    userType: string
  ) => void;

  logout: () => void;
}

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<any>(null);

  const [token, setToken] =
    useState<string | null>(null);

  const [userType, setUserType] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const storedToken =
      localStorage.getItem("token");

    const storedUser =
      localStorage.getItem("user");

    const storedUserType =
      localStorage.getItem("userType");

    if (storedToken) {
      setToken(storedToken);
    }

    let parsedUser: any = null;

    if (storedUser) {
      try {
        parsedUser = JSON.parse(
          storedUser
        );

        setUser(parsedUser);
      } catch (error) {
        console.error(
          "Invalid user data:",
          error
        );

        localStorage.removeItem("user");
      }
    }

    /*
     * Get userType from localStorage.
     * If it doesn't exist, use user.role.
     */
    let finalUserType =
      storedUserType;

    if (
      !finalUserType &&
      parsedUser?.role
    ) {
      finalUserType =
        parsedUser.role;
    }

    if (finalUserType) {
      finalUserType = finalUserType
        .toString()
        .trim()
        .toLowerCase();

      setUserType(finalUserType);

      // Keep localStorage synchronized
      localStorage.setItem(
        "userType",
        finalUserType
      );
    }

    setLoading(false);
  }, []);

  const login = (
    newToken: string,
    newUser: any,
    newUserType: string
  ) => {
    const normalizedUserType =
      newUserType
        ?.toString()
        .trim()
        .toLowerCase() || "";

    localStorage.setItem(
      "token",
      newToken
    );

    localStorage.setItem(
      "user",
      JSON.stringify(newUser)
    );

    localStorage.setItem(
      "userType",
      normalizedUserType
    );

    setToken(newToken);
    setUser(newUser);
    setUserType(
      normalizedUserType
    );
  };

  const logout = () => {
    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "user"
    );

    localStorage.removeItem(
      "userType"
    );

    setToken(null);
    setUser(null);
    setUserType(null);
  };

  return (
    <AuthContext.Provider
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
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx =
    useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return ctx;
}