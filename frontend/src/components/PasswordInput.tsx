import { useState } from 'react';

interface PasswordInputProps {
    hasError?: boolean;
}

export default function PasswordInput({ hasError }: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative flex items-center">
            <span className="material-symbols-outlined pointer-events-none absolute left-4 text-foreground-2 select-none">
                lock
            </span>

            <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className={`block w-full rounded-full bg-surface-2 px-12 py-2 text-foreground-2 inset-shadow-sm outline-none placeholder:text-foreground-2 ${
                    hasError ? 'ring-2 ring-error' : ''
                }`}
                id="password"
                placeholder="Password"
            />

            <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 flex cursor-pointer items-center justify-center text-foreground-2 outline-none"
            >
                <span className="material-symbols-outlined select-none">
                    {showPassword ? 'visibility_off' : 'visibility'}
                </span>
            </button>
        </div>
    );
}
