import { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
    const { user } = useAuth();
    const [myGroups, setMyGroups] = useState<
        { publicId: string; name: string }[]
    >([]);

    useEffect(() => {
        if (!user) {
            setMyGroups([]);
            return;
        }

        apiFetch('/api/groups/me')
            .then((res) => (res.ok ? res.json() : { groups: [] }))
            .then((data) => setMyGroups(data.groups));
    }, [user]);

    return (
        <aside className="bg-surface-1 text-foreground-2 border-surface-2 fixed top-21 bottom-6 left-6 z-9 w-3xs overflow-y-auto rounded-2xl p-6 text-sm shadow-xl">
            <nav className="flex flex-col gap-4">
                <Link to="/" className="flex items-center gap-3">
                    <span className="material-symbols-outlined select-none">
                        home
                    </span>
                    Home
                </Link>

                {user && (
                    <>
                        <Link to="/" className="flex items-center gap-3">
                            <span className="material-symbols-outlined select-none">
                                person
                            </span>
                            View Profile
                        </Link>

                        <Link to="/" className="flex items-center gap-3">
                            <span className="material-symbols-outlined select-none">
                                notifications
                            </span>
                            Notifications
                        </Link>
                    </>
                )}

                <Link to="/" className="flex items-center gap-3">
                    <span className="material-symbols-outlined select-none">
                        settings
                    </span>
                    Settings
                </Link>

                <hr className="border-surface-2 my-2 border-t-2" />

                <div className="text-foreground-1 flex items-center justify-between font-semibold">
                    Groups
                </div>

                {user ? (
                    myGroups.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            {myGroups.map((group) => (
                                <Link
                                    key={group.publicId}
                                    to={`/groups/${group.name}`}
                                    className="flex items-center gap-2 py-1 font-medium"
                                >
                                    <div className="bg-surface-2 size-8 shrink-0 rounded-full inset-shadow-sm"></div>
                                    <span className="truncate">
                                    {group.name}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="text-foreground-2 text-center text-xs">
                            You haven't joined any groups yet.
                        </p>
                    )
                ) : (
                    <p className="text-foreground-2 text-center text-xs">
                        Log in to view and join groups.
                    </p>
                )}
            </nav>
        </aside>
    );
}
