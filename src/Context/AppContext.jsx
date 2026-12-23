import { createContext, useContext, useEffect, useState } from "react";

const AUTH_STORAGE_KEY = "netflix_clone_user";
const PROFILE_STORAGE_KEY = "netflix_clone_active_profile";
const AppContext = createContext(null);

export const DEMO_CREDENTIALS = {
  email: "demo@netflix.com",
  password: "DemoUser123",
  name: "Demo Trial",
};

export const PROFILES = [
  { id: "main", name: "Main", color: "#e50914", isKids: false },
  { id: "kids", name: "Kids", color: "#2ecc71", isKids: true },
  { id: "guest", name: "Guest", color: "#3b82f6", isKids: false },
];

function loadProfileData(keyPrefix, profileId) {
  if (!profileId) return [];
  try {
    const saved = localStorage.getItem(`${keyPrefix}_${profileId}`);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeProfile, setActiveProfile] = useState(() => {
    try {
      const savedId = localStorage.getItem(PROFILE_STORAGE_KEY);
      return PROFILES.find((p) => p.id === savedId) || null;
    } catch {
      return null;
    }
  });

  const profileId = activeProfile?.id || "main";

  const [myList, setMyList] = useState(() =>
    loadProfileData("netflix_clone_my_list", profileId)
  );
  const [continueWatching, setContinueWatching] = useState(() =>
    loadProfileData("netflix_clone_continue", profileId)
  );

  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setMyList(loadProfileData("netflix_clone_my_list", profileId));
    setContinueWatching(loadProfileData("netflix_clone_continue", profileId));
  }, [profileId]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      if (activeProfile) {
        localStorage.setItem(PROFILE_STORAGE_KEY, activeProfile.id);
      } else {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [activeProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(
        `netflix_clone_my_list_${profileId}`,
        JSON.stringify(myList)
      );
    } catch {
      // Ignore storage errors
    }
  }, [myList, profileId]);

  useEffect(() => {
    try {
      localStorage.setItem(
        `netflix_clone_continue_${profileId}`,
        JSON.stringify(continueWatching)
      );
    } catch {
      // Ignore storage errors
    }
  }, [continueWatching, profileId]);

  const showToast = (message) => {
    setToast({ id: Date.now(), message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const loginDemo = () => {
    setUser({ email: DEMO_CREDENTIALS.email, name: DEMO_CREDENTIALS.name });
  };

  const login = (email) => {
    setUser({
      email: email?.trim() || DEMO_CREDENTIALS.email,
      name: email?.trim() ? email.split("@")[0] : DEMO_CREDENTIALS.name,
    });
  };

  const logout = () => {
    setUser(null);
    setActiveProfile(null);
    setIsSearchOpen(false);
    setSelectedItem(null);
  };

  const selectProfile = (profile) => {
    setActiveProfile(profile);
    showToast(`Switched to ${profile.name} profile`);
  };

  const switchProfileScreen = () => {
    setActiveProfile(null);
    setIsSearchOpen(false);
    setSelectedItem(null);
  };

  const isInMyList = (id) => myList.some((item) => item.id === id);

  const toggleMyList = (item) => {
    if (!item?.id) return;
    const title = item.title || item.name || item.original_name || "Title";
    setMyList((prev) => {
      const exists = prev.some((entry) => entry.id === item.id);
      if (exists) {
        showToast(`Removed "${title}" from My List`);
        return prev.filter((entry) => entry.id !== item.id);
      }
      showToast(`Added "${title}" to My List`);
      return [item, ...prev];
    });
  };

  const openModal = (item) => {
    if (!item?.id) return;
    setSelectedItem(item);
    setContinueWatching((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      const progress = existing?.progress || 25 + ((item.id * 17) % 55);
      const updatedItem = { ...item, progress };
      return [updatedItem, ...prev.filter((entry) => entry.id !== item.id)].slice(0, 12);
    });
  };

  const closeModal = () => setSelectedItem(null);

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        loginDemo,
        logout,
        activeProfile,
        selectProfile,
        switchProfileScreen,
        myList,
        continueWatching,
        isInMyList,
        toggleMyList,
        selectedItem,
        openModal,
        closeModal,
        searchQuery,
        setSearchQuery,
        isSearchOpen,
        setIsSearchOpen,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppProvider");
  }
  return ctx;
}
