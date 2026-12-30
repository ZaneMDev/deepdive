import { SignUpSchema } from '@deepdive/shared';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import PasswordInput from '../components/PasswordInput';
import ErrorBanner from '../components/ErrorBanner';
import { apiFetch } from '../lib/api';

type FieldErrors = Record<string, string[] | undefined>;

function SignUpPage() {
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [generalError, setGeneralError] = useState('');
    const [hasSubmitted, setHasSubmitted] = useState(false);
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
        const result = SignUpSchema.safeParse(data);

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

        const result = SignUpSchema.safeParse(payload);
        const errors: FieldErrors = result.success
            ? {}
            : z.flattenError(result.error).fieldErrors;

        if (!payload.terms) {
            errors.terms = ['You must agree to the terms to continue.'];
        }

        if (Object.keys(errors).length > 0) {
            return setFieldErrors(errors);
        }

        try {
            const res = await apiFetch('/api/users/register', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                if (data.errors) {
                    setFieldErrors(data.errors);
                } else {
                    setGeneralError(data.error || 'Registration failed');
                }
                return;
            }

            navigate('/login');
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

            <div className="absolute flex w-lg flex-col justify-center rounded-3xl bg-surface-1 px-14 py-12 shadow-xl">
                <h1 className="text-center text-4xl font-semibold text-foreground-1">
                    Sign up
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
                                name="username"
                                className={`block w-full rounded-full bg-surface-2 py-2 pr-4 pl-12 text-foreground-2 inset-shadow-sm outline-none placeholder:text-foreground-2 ${
                                    fieldErrors.username
                                        ? 'ring-2 ring-error'
                                        : ''
                                }`}
                                id="username"
                                placeholder="Username"
                            />
                        </div>

                        {fieldErrors.username && (
                            <p className="text-xs text-error">
                                {fieldErrors.username[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <div className="relative flex items-center">
                            <span className="material-symbols-outlined pointer-events-none absolute p-4 text-foreground-2 select-none">
                                mail
                            </span>

                            <input
                                type="email"
                                name="email"
                                className={`block w-full rounded-full bg-surface-2 py-2 pr-4 pl-12 text-foreground-2 inset-shadow-sm outline-none placeholder:text-foreground-2 ${
                                    fieldErrors.email ? 'ring-2 ring-error' : ''
                                }`}
                                id="email"
                                placeholder="Email"
                            />
                        </div>

                        {fieldErrors.email && (
                            <p className="text-xs text-error">
                                {fieldErrors.email[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <PasswordInput
                            hasError={Boolean(fieldErrors.password)}
                        />
                        {fieldErrors.password && (
                            <p className="text-xs text-error">
                                {fieldErrors.password[0]}
                            </p>
                        )}
                    </div>

                    <div className="my-2 flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-sm text-foreground-2">
                            <div className="relative flex items-center justify-center">
                                <input
                                    type="checkbox"
                                    name="terms"
                                    id="terms"
                                    className="peer size-4 appearance-none rounded border-2 border-foreground-2 bg-surface-1 checked:border-transparent checked:bg-accent"
                                    required
                                />
                                <span className="material-symbols-outlined pointer-events-none absolute text-sm text-[16px]! leading-none text-white opacity-0 [font-variation-settings:'wght'_700] peer-checked:opacity-100 dark:text-black">
                                    check
                                </span>
                            </div>
                            <label htmlFor="terms">
                                I agree to the{' '}
                                <a
                                    href="#"
                                    className="font-medium text-accent underline underline-offset-2"
                                >
                                    Terms of Service
                                </a>{' '}
                                and{' '}
                                <a
                                    href="#"
                                    className="font-medium text-accent underline underline-offset-2"
                                >
                                    Privacy Policy
                                </a>
                            </label>
                        </div>
                        {fieldErrors.terms && (
                            <p className="text-xs text-error">
                                {fieldErrors.terms[0]}
                            </p>
                        )}
                    </div>

                    <button className="cursor-pointer rounded-full bg-brand-secondary p-4 font-medium text-white shadow-xl">
                        Sign up
                    </button>
                </form>

                <p className="text-center text-foreground-2">
                    Already have an account?
                    <Link to="/login" className="ml-1 font-medium text-accent">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default SignUpPage;
