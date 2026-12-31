import { BrowserRouter, Routes, Route } from 'react-router';
import backgroundImage from './assets/background.jpg';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import GroupPage from './pages/GroupPage';

function App() {
    return (
        <AuthProvider>
            <div className="relative min-h-screen bg-brand-primary">
                <img
                    src={backgroundImage}
                    alt="Underwater background"
                    className="pointer-events-none fixed inset-0 size-full object-cover select-none"
                />

                <div className="relative z-1">
                    <BrowserRouter>
                        <Routes>
                            <Route element={<MainLayout />}>
                                <Route path="/" element={<HomePage />} />
                                <Route
                                    path="/groups/:name"
                                    element={<GroupPage />}
                                />
                            </Route>

                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/signup" element={<SignUpPage />} />
                        </Routes>
                    </BrowserRouter>
                </div>
            </div>
        </AuthProvider>
    );
}

export default App;
