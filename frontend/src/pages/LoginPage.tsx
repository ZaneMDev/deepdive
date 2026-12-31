import { LoginSchema } from '@deepdive/shared';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/AuthContext';
import ErrorBanner from '../components/ErrorBanner';
import { apiFetch } from '../lib/api';

type FieldErrors = Record<string, string[] | undefined>;

function LoginPage() {
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [generalError, setGeneralError] = useState('');
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const { setUser } = useAuth();
    const navigate = useNavigate();

    function handleBack() {
        if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate('/');
        }
    }

    function handleFieldValidation(
        event: React.SyntheticEvent<HTMLFormElement>,
    ) {
        const target = event.target as HTMLInputElement;
        const activeField = target.name;
        if (!activeField) return;

        if (!target.value && !hasSubmitted) {
            setFieldErrors((prev) => ({ ...prev, [activeField]: undefined }));
            return;
        }

        if (event.type === 'change' && !fieldErrors[activeField]) return;

        const data = Object.fromEntries(new FormData(event.currentTarget));
        const result = LoginSchema.safeParse(data);

        const allErrors = result.success
            ? {}
            : z.flattenError(result.error).fieldErrors;

        setFieldErrors((prev) => ({
            ...prev,
            [activeField]: allErrors[activeField as keyof typeof allErrors],
        }));
    }

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setHasSubmitted(true);
        setFieldErrors({});
        setGeneralError('');

        const formData = new FormData(event.currentTarget);
        const payload = Object.fromEntries(formData);

        const result = LoginSchema.safeParse(payload);
        if (!result.success) {
            return setFieldErrors(z.flattenError(result.error).fieldErrors);
        }

        try {
            const res = await apiFetch('/api/users/login', {
                method: 'POST',
                body: JSON.stringify(result.data),
            });

            const data = await res.json();

            if (!res.ok) {
                if (data.errors) {
                    setFieldErrors(data.errors);
                } else {
                    setGeneralError(data.error || 'Log in failed.');
                }
                return;
            }

            setUser(data.user);
            navigate('/');
        } catch {
            setGeneralError('Network error. Please try again.');
        }
    }

    return (
        <div className="flex h-screen items-center justify-center">
            <button
                type="button"
                onClick={handleBack}
                title="Go back"
                className="fixed top-6 left-6 flex cursor-pointer items-center gap-1 rounded-full bg-surface-1 px-4 py-2 text-foreground-2 shadow-xl"
            >
                <span className="material-symbols-outlined text-[18px]! select-none">
                    arrow_back_ios
                </span>
                Back
            </button>

            <div className="absolute flex w-lg flex-col justify-center rounded-3xl bg-surface-1 p-12 shadow-xl">
                <h1 className="text-center text-4xl font-semibold text-foreground-1">
                    Log in
                </h1>

                <form
                    onSubmit={handleSubmit}
                    onChange={handleFieldValidation}
                    onBlur={handleFieldValidation}
                    className="flex flex-col justify-around gap-6 py-10"
                    noValidate
                >
                    <ErrorBanner
                        message={generalError}
                        onClose={() => setGeneralError('')}
                    />

                    <div className="flex flex-col gap-1.5">
                        <div className="relative flex items-center">
                            <span className="material-symbols-outlined pointer-events-none absolute p-4 text-foreground-2 select-none">
                                person
                            </span>

                            <input
                                type="text"
                                name="identifier"
                                className={`block w-full rounded-full bg-surface-2 py-2 pr-4 pl-12 text-foreground-2 inset-shadow-sm outline-none placeholder:text-foreground-2 ${
                                    fieldErrors.identifier
                                        ? 'ring-2 ring-error'
                                        : ''
                                }`}
                                id="identifier"
                                placeholder="Email or username"
                            />
                        </div>

                        {fieldErrors.identifier && (
                            <p className="text-sm text-error">
                                {fieldErrors.identifier[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1.5">
                            <PasswordInput
                                hasError={Boolean(fieldErrors.password)}
                            />
                            {fieldErrors.password && (
                                <p className="text-sm text-error">
                                    {fieldErrors.password[0]}
                                </p>
                            )}
                        </div>

                        <a href="#" className="text-sm font-medium text-accent">
                            Forgot password?
                        </a>
                    </div>

                    <button className="cursor-pointer rounded-full bg-brand-secondary p-4 font-medium text-white shadow-lg">
                        Log in
                    </button>
                </form>

                <p className="text-center text-foreground-2">
                    Don't have an account?
                    <Link to="/signup" className="ml-1 font-medium text-accent">
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
