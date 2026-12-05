import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { LoginSchema } from '../schemas/user.schema';
import ErrorBanner from '../components/ErrorBanner';
import { apiFetch } from '../lib/api';

type FieldErrors = Record<string, string[] | undefined>;

function LoginPage() {
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [generalError, setGeneralError] = useState('');
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const { setUser } = useAuth();
    const navigate = useNavigate();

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
            <div className="bg-surface-1 absolute flex w-lg flex-col justify-center rounded-3xl px-14 py-12 shadow-2xl">
                <h1 className="text-foreground-1 text-center text-4xl font-semibold">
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
                            <span className="material-symbols-outlined text-foreground-3 pointer-events-none absolute left-4 text-[20px]! select-none">
                                person
                            </span>

                            <input
                                type="text"
                                name="identifier"
                                className={`placeholder:text-foreground-3 text-foreground-2 bg-surface-2 block w-full rounded-full border py-2 pr-4 pl-12 outline-none ${
                                    fieldErrors.identifier
                                        ? 'border-error'
                                        : 'border-transparent'
                                }`}
                                id="identifier"
                                placeholder="Email or username..."
                            />
                        </div>

                        {fieldErrors.identifier && (
                            <p className="text-error text-xs">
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
                                <p className="text-error text-xs">
                                    {fieldErrors.password[0]}
                                </p>
                            )}
                        </div>

                        <a
                            href="#"
                            className="text-sm text-[#0080ff] dark:text-[#00c0ff]"
                        >
                            Forgot password?
                        </a>
                    </div>

                    <button className="bg-brand-primary cursor-pointer rounded-full p-4 font-semibold text-white shadow-xl">
                        Log in
                    </button>
                </form>

                <p className="text-foreground-2 text-center">
                    Don't have an account?
                    <Link
                        to="/signup"
                        className="ml-1 text-[#0080ff] dark:text-[#00c0ff]"
                    >
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
