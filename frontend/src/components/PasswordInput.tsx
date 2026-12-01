import { useState } from 'react';

interface PasswordInputProps {
    hasError?: boolean;
}

export default function PasswordInput({ hasError }: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative flex items-center">
            <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className={`text-foreground-2 placeholder:text-foreground-3 ${
                    hasError ? '' : 'focus:border-foreground-1'
                } block w-full rounded-full border px-4 py-2 pr-12 outline-none ${
                    hasError ? 'border-error' : 'border-foreground-2'
                }`}
                id="password"
                placeholder="Password"
            />

            <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-foreground-2 absolute right-4 flex cursor-pointer items-center justify-center outline-none"
            >
                <span className="material-symbols-outlined">
                    {showPassword ? 'visibility_off' : 'visibility'}
                </span>
            </button>
        </div>
    );
}
