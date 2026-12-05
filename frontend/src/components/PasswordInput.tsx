import { useState } from 'react';

interface PasswordInputProps {
    hasError?: boolean;
}

export default function PasswordInput({ hasError }: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative flex items-center">
            <span className="material-symbols-outlined text-foreground-3 pointer-events-none absolute left-4 text-[20px]! select-none">
                lock
            </span>

            <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className={`text-foreground-2 placeholder:text-foreground-3 bg-surface-2 block w-full rounded-full border py-2 pr-12 pl-12 outline-none ${
                    hasError ? 'border-error' : 'border-transparent'
                }`}
                id="password"
                placeholder="Password..."
            />

            <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-foreground-3 absolute right-4 flex cursor-pointer items-center justify-center outline-none"
            >
                <span className="material-symbols-outlined select-none">
                    {showPassword ? 'visibility_off' : 'visibility'}
                </span>
            </button>
        </div>
    );
}
