import { Outlet } from 'react-router';
import Footer from '../components/Footer';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

function MainLayout() {
    return (
        <>
            <Header />
            <Sidebar />

            <main className="flex min-h-screen flex-col pt-15 pl-70">
                <Outlet />
            </main>

            <Footer />
        </>
    );
}

export default MainLayout;
