import "./App.css";
import { Routes, Route } from "react-router";
import { AppProvider, useAppContext } from "./Context/AppContext";
import Header from "./Components/Header/Header";
import Banner from "./Components/Banner/Banner";
import DisplayRow from "./Components/DisplayRow/DisplayRow";
import Footer from "./Components/Footer/Footer";
import SearchOverlay from "./Components/SearchOverlay/SearchOverlay";
import MovieModal from "./Components/MovieModal/MovieModal";
import Toast from "./Components/Toast/Toast";
import MyListPage from "./Pages/MyListPage";
import BrowseLanguagePage from "./Pages/BrowseLanguagePage";
import LoginPage from "./Pages/LoginPage";
import ProfilePage from "./Pages/ProfilePage";

function BrowseLayout({ category }) {
  return (
    <>
      <Banner />
      <DisplayRow category={category} />
    </>
  );
}

function AppContent() {
  const { user, activeProfile } = useAppContext();

  if (!user) {
    return <LoginPage />;
  }

  if (!activeProfile) {
    return (
      <>
        <ProfilePage />
        <Toast />
      </>
    );
  }

  return (
    <>
      <Header />
      <SearchOverlay />
      <Routes>
        <Route path="/" element={<BrowseLayout category="home" />} />
        <Route path="/tv-shows" element={<BrowseLayout category="tv" />} />
        <Route path="/movies" element={<BrowseLayout category="movies" />} />
        <Route path="/new-popular" element={<BrowseLayout category="new-popular" />} />
        <Route path="/my-list" element={<MyListPage />} />
        <Route path="/browse-language" element={<BrowseLanguagePage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
      <MovieModal />
      <Toast />
      <Footer />
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
