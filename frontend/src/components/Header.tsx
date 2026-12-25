import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import logo from '../assets/logo.png';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface SearchGroup {
    publicId: string;
    name: string;
    description: string | null;
    _count: { members: number };
}

function Header() {
    const { user, isLoading, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(() =>
        document.documentElement.classList.contains('dark'),
    );
    const menuRef = useRef<HTMLDivElement>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchGroup[]>([]);
    const [searchOpen, setSearchOpen] = useState(false);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setMenuOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const trimmed = searchQuery.trim();
        if (!trimmed) {
            setSearchResults([]);
            setSearchOpen(false);
            return;
        }

        const timer = setTimeout(async () => {
            const res = await apiFetch(
                `/api/groups?search=${encodeURIComponent(trimmed)}`,
            );
            if (res.ok) {
                const data = await res.json();
                const q = trimmed.toLowerCase();
                setSearchResults(
                    data.groups.sort(
                        (a: SearchGroup, b: SearchGroup) =>
                            +b.name.toLowerCase().startsWith(q) -
                            +a.name.toLowerCase().startsWith(q),
                    ),
                );
                setSearchOpen(true);
            }
        }, 250);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    function toggleTheme() {
        const nextIsDark = !isDark;
        setIsDark(nextIsDark);
        document.documentElement.classList.toggle('dark', nextIsDark);
        localStorage.theme = nextIsDark ? 'dark' : 'light';
    }

    async function handleLogout() {
        setMenuOpen(false);
        await logout();
    }

    return (
        <header className="bg-surface-1 fixed right-0 left-0 z-10 flex h-15 justify-between px-6 shadow-md">
            <div className="flex w-1/4 items-center">
                <Link
                    to="/"
                    className="flex h-full items-center justify-center"
                    title="Home"
                >
                    <img
                        src={logo}
                        alt="Logo"
                        className="pointer-events-none h-10"
                    />
                </Link>
            </div>

            <form
                onSubmit={(e) => e.preventDefault()}
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                        setSearchOpen(false);
                    }
                }}
                className="relative flex w-2xl items-center"
            >
                <label
                    htmlFor="search"
                    className="pointer-events-none absolute flex px-4"
                >
                    <span className="material-symbols-outlined text-foreground-2 select-none">
                        search
                    </span>
                </label>
                <input
                    type="text"
                    id="search"
                    value={searchQuery}
                    onFocus={() => searchQuery.trim() && setSearchOpen(true)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-surface-2 text-foreground-2 placeholder:text-foreground-2 w-full rounded-full px-12 py-2 inset-shadow-sm focus:outline-none"
                    placeholder="Search for a group"
                    autoComplete="off"
                />

                {searchOpen && (
                    <div className="bg-surface-1 border-surface-2 absolute top-full right-0 left-0 rounded-2xl border p-2 shadow-xl">
                        {searchResults.length > 0 ? (
                            searchResults.slice(0, 5).map((group) => (
                                <Link
                                    key={group.publicId}
                                    to={`/groups/${group.name}`}
                                    onClick={() => {
                                        setSearchOpen(false);
                                        setSearchQuery('');
                                    }}
                                    className="flex items-center gap-2.5 px-3.5 py-2.5"
                                >
                                    <div className="bg-surface-2 size-8 shrink-0 rounded-full" />
                                    <div className="min-w-0">
                                        <p className="text-foreground-1 truncate font-medium">
                                            {group.name}
                                        </p>
                                        <p className="text-foreground-2 truncate text-xs">
                                            {group._count.members}{' '}
                                            {group._count.members === 1
                                                ? 'member'
                                                : 'members'}
                                            {group.description &&
                                                ` · ${group.description}`}
                                        </p>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <p className="text-foreground-2 px-4 py-2 text-sm">
                                No groups found matching "{searchQuery}"
                            </p>
                        )}
                    </div>
                )}
            </form>

            <div className="flex w-1/4 items-center justify-end gap-3">
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="text-foreground-2 bg-surface-2 flex size-10 cursor-pointer items-center justify-center rounded-full shadow-md"
                    title={
                        isDark ? 'Switch to light mode' : 'Switch to dark mode'
                    }
                    aria-label={
                        isDark ? 'Switch to light mode' : 'Switch to dark mode'
                    }
                >
                    <span className="material-symbols-outlined select-none">
                        {isDark ? 'light_mode' : 'dark_mode'}
                    </span>
                </button>

                {isLoading ? null : user ? (
                    <div ref={menuRef} className="relative">
                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            className="bg-brand-secondary flex size-10 cursor-pointer items-center justify-center rounded-full text-white shadow-md"
                            title={user.username}
                            aria-expanded={menuOpen}
                        >
                            {user.username.charAt(0).toUpperCase()}
                        </button>

                        {menuOpen && (
                            <div className="bg-surface-1 border-surface-2 absolute right-0 mt-2 w-48 rounded-2xl border py-2">
                                <div className="border-surface-2 border-b px-4 py-2">
                                    <p className="text-foreground-1 truncate text-sm">
                                        {user.username}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="text-foreground-2 flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-left text-sm"
                                >
                                    <span className="material-symbols-outlined text-lg">
                                        logout
                                    </span>
                                    Log out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <Link
                            to="/login"
                            className="text-foreground-2 bg-surface-2 rounded-full px-4 py-2 shadow-md"
                            title="Log in"
                        >
                            Log in
                        </Link>
                        <Link
                            to="/signup"
                            className="bg-brand-secondary rounded-full px-4 py-2 text-white shadow-md"
                            title="Sign up"
                        >
                            Sign up
                        </Link>
                    </>
                )}
            </div>
        </header>
    );
}

export default Header;
