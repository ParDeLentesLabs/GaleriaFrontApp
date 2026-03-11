import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ArtworksListPage from './pages/ArtworksListPage';
import ArtworkDetailPage from './pages/ArtworkDetailPage';
import ArtworkFormPage from './pages/ArtworkFormPage';
import ArtistsListPage from './pages/ArtistsListPage';
import ArtistFormPage from './pages/ArtistFormPage';
import CategoriesListPage from './pages/CategoriesListPage';
import CategoryFormPage from './pages/CategoryFormPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/artworks" element={<ArtworksListPage />} />
          <Route path="/artworks/new" element={<ArtworkFormPage />} />
          <Route path="/artworks/:id" element={<ArtworkDetailPage />} />
          <Route path="/artworks/:id/edit" element={<ArtworkFormPage />} />
          <Route path="/artists" element={<ArtistsListPage />} />
          <Route path="/artists/new" element={<ArtistFormPage />} />
          <Route path="/artists/:id/edit" element={<ArtistFormPage />} />
          <Route path="/categories" element={<CategoriesListPage />} />
          <Route path="/categories/new" element={<CategoryFormPage />} />
          <Route path="/categories/:id/edit" element={<CategoryFormPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
