import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import logo from '../assets/logo.svg';
import { useAuth } from '../context/AuthContext';

function Header() {
    const { user, isLoading, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(() =>
        document.documentElement.classList.contains('dark'),
    );
    const menuRef = useRef<HTMLDivElement>(null);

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
        <header className="bg-surface-1 fixed right-0 left-0 z-10 flex justify-between px-16 py-2 shadow-lg">
            <div className="flex w-1/4 items-center">
                <Link to="/" className="block size-fit" title="Home">
                    <img
                        src={logo}
                        alt="Logo"
                        className="pointer-events-none h-10"
                    />
                </Link>
            </div>

            <form action="" className="relative flex w-1/2 items-center">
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
                    className="bg-surface-2 text-foreground-2 placeholder:text-foreground-3 w-full rounded-full px-12 py-2 focus:outline-none"
                    placeholder="Search for a group..."
                />
            </form>

            <div className="flex w-1/4 items-center justify-end gap-2">
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="text-foreground-2 bg-surface-2 flex size-10 cursor-pointer items-center justify-center rounded-full"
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
                            className="bg-brand-secondary flex size-10 cursor-pointer items-center justify-center rounded-full font-semibold text-white shadow-sm"
                            title={user.username}
                            aria-expanded={menuOpen}
                        >
                            {user.username.charAt(0).toUpperCase()}
                        </button>

                        {menuOpen && (
                            <div className="bg-surface-1 border-surface-3 absolute right-0 mt-2 w-48 rounded-2xl border py-2 shadow-xl">
                                <div className="border-surface-2 border-b px-4 py-2">
                                    <p className="text-foreground-1 truncate text-sm font-semibold">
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
                            className="text-foreground-2 bg-surface-2 rounded-full px-4 py-2"
                            title="Log in"
                        >
                            Log in
                        </Link>
                        <Link
                            to="/signup"
                            className="bg-brand-primary rounded-full px-4 py-2 text-white"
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
