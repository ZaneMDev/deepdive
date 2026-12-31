import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import Footer from '../components/Footer';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

export interface SidebarGroup {
    publicId: string;
    name: string;
}

function MainLayout() {
    const { user } = useAuth();
    const [myGroups, setMyGroups] = useState<SidebarGroup[]>([]);

    const refreshGroups = useCallback(async () => {
        if (!user) {
            setMyGroups([]);
            return;
        }
        const res = await apiFetch('/api/groups/me');
        if (res.ok) {
            const data = await res.json();
            setMyGroups(data.groups);
        }
    }, [user]);

    useEffect(() => {
        refreshGroups();
    }, [refreshGroups]);

    return (
        <>
            <Header />

            <Sidebar groups={myGroups} />

            <main className="flex min-h-screen flex-col pt-15 pl-70">
                <Outlet context={{ refreshGroups }} />
            </main>

            <Footer />
        </>
    );
}

export default MainLayout;
