import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import PasswordInput from '../components/PasswordInput';
import { SignUpSchema } from '../schemas/user.schema';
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
                className="bg-surface-1 text-foreground-2 fixed top-6 left-6 flex cursor-pointer items-center gap-1 rounded-full px-4 py-2 shadow-xl"
            >
                <span className="material-symbols-outlined text-[18px]! select-none">
                    arrow_back_ios
                </span>
                Back
            </button>

            <div className="bg-surface-1 absolute flex w-lg flex-col justify-center rounded-3xl px-14 py-12 shadow-xl">
                <h1 className="text-foreground-1 text-center text-4xl font-semibold">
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
                            <span className="material-symbols-outlined text-foreground-2 pointer-events-none absolute p-4 select-none">
                                person
                            </span>

                            <input
                                type="text"
                                name="username"
                                className="placeholder:text-foreground-2 text-foreground-2 bg-surface-2 block w-full rounded-full py-2 pr-4 pl-12 inset-shadow-sm outline-none"
                                id="username"
                                placeholder="Username"
                            />
                        </div>

                        {fieldErrors.username && (
                            <p className="text-error text-xs">
                                {fieldErrors.username[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <div className="relative flex items-center">
                            <span className="material-symbols-outlined text-foreground-2 pointer-events-none absolute p-4 select-none">
                                mail
                            </span>

                            <input
                                type="email"
                                name="email"
                                className="placeholder:text-foreground-2 text-foreground-2 bg-surface-2 block w-full rounded-full py-2 pr-4 pl-12 inset-shadow-sm outline-none"
                                id="email"
                                placeholder="Email"
                            />
                        </div>

                        {fieldErrors.email && (
                            <p className="text-error text-xs">
                                {fieldErrors.email[0]}
                            </p>
                        )}
                    </div>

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

                    <div className="my-2 flex flex-col gap-1">
                        <div className="text-foreground-2 flex items-center gap-2 text-sm">
                            <div className="relative flex items-center justify-center">
                                <input
                                    type="checkbox"
                                    name="terms"
                                    id="terms"
                                    className="peer border-foreground-2 checked:bg-brand-primary bg-surface-1 size-4 appearance-none rounded border-2 checked:border-transparent"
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
                                    className="text-link font-semibold underline"
                                >
                                    Terms of Service
                                </a>{' '}
                                and{' '}
                                <a
                                    href="#"
                                    className="text-link font-semibold underline"
                                >
                                    Privacy Policy
                                </a>
                            </label>
                        </div>
                        {fieldErrors.terms && (
                            <p className="text-error text-xs">
                                {fieldErrors.terms[0]}
                            </p>
                        )}
                    </div>

                    <button className="bg-brand-secondary cursor-pointer rounded-full p-4 font-semibold text-white shadow-xl">
                        Sign up
                    </button>
                </form>

                <p className="text-foreground-2 text-center">
                    Already have an account?
                    <Link to="/login" className="text-link ml-1 font-semibold">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default SignUpPage;
