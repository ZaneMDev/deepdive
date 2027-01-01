import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import type { SidebarGroup } from '../layouts/MainLayout';

interface Props {
    groups: SidebarGroup[];
    onCreateGroupClick: () => void;
}

export default function Sidebar({ groups, onCreateGroupClick }: Props) {
    const { user } = useAuth();

    return (
        <aside className="fixed top-21 bottom-6 left-6 z-9 w-3xs overflow-y-auto rounded-2xl border-surface-2 bg-surface-1 p-6 text-sm text-foreground-2 shadow-xl">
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

                <hr className="my-2 border-t-2 border-surface-2" />

                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-foreground-1">
                        Groups{user ? ` (${groups.length})` : ''}
                    </h2>

                    {user && (
                        <button
                            type="button"
                            onClick={onCreateGroupClick}
                            title="Create group"
                            className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-surface-2 text-foreground-2"
                        >
                            <span className="material-symbols-outlined text-[22px]! select-none">
                                add
                            </span>
                        </button>
                    )}
                </div>

                {user ? (
                    groups.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            {groups.map((group) => (
                                <Link
                                    key={group.publicId}
                                    to={`/groups/${group.name}`}
                                    className="flex items-center gap-2 py-1 font-medium"
                                >
                                    <div className="size-8 shrink-0 rounded-full bg-surface-2 inset-shadow-sm"></div>
                                    <span className="truncate">
                                        {group.name}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-xs text-foreground-2">
                            You haven't joined any groups yet.
                        </p>
                    )
                ) : (
                    <p className="text-center text-xs text-foreground-2">
                        Log in to view and join groups.
                    </p>
                )}
            </nav>
        </aside>
    );
}
