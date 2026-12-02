import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import backgroundImage from '../assets/background.png';
import PasswordInput from '../components/PasswordInput';
import { SignUpSchema } from '../schemas/user.schema';

type FieldErrors = Record<string, string[] | undefined>;

function SignUpPage() {
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [generalError, setGeneralError] = useState('');
    const [hasSubmitted, setHasSubmitted] = useState(false);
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
            const res = await fetch(
                'http://localhost:5000/api/users/register',
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                },
            );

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
        <div className="bg-surface-2 flex h-screen items-center justify-center">
            <img
                src={backgroundImage}
                alt="Underwater landing page background"
                className="pointer-events-none absolute inset-0 size-full object-cover select-none"
            />

            <div className="bg-surface-1 absolute flex w-lg flex-col justify-center rounded-3xl px-14 py-12 shadow-2xl">
                <h1 className="text-foreground-1 text-center text-4xl font-semibold">
                    Sign Up
                </h1>

                <form
                    onSubmit={handleSubmit}
                    onChange={handleFieldValidation}
                    onBlur={handleFieldValidation}
                    className="flex flex-col justify-around gap-6 py-10"
                    noValidate
                >
                    {generalError && (
                        <p className="text-error text-center text-sm">
                            {generalError}
                        </p>
                    )}

                    <div className="flex flex-col gap-1.5">
                        <input
                            type="text"
                            name="username"
                            className={`placeholder:text-foreground-3 text-foreground-2 ${
                                fieldErrors.username
                                    ? ''
                                    : 'focus:border-foreground-1'
                            } block w-full rounded-full border px-4 py-2 outline-none ${
                                fieldErrors.username ? 'border-error' : ''
                            }`}
                            id="username"
                            placeholder="Username"
                        />

                        {fieldErrors.username && (
                            <p className="text-error text-xs">
                                {fieldErrors.username[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <input
                            type="email"
                            name="email"
                            className={`placeholder:text-foreground-3 text-foreground-2 ${
                                fieldErrors.email
                                    ? ''
                                    : 'focus:border-foreground-1'
                            } block w-full rounded-full border px-4 py-2 outline-none ${
                                fieldErrors.email ? 'border-error' : ''
                            }`}
                            id="email"
                            placeholder="Email"
                        />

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
                            <input
                                type="checkbox"
                                name="terms"
                                id="terms"
                                className="dark:accent-[#00c0ff]"
                                required
                            />
                            <label htmlFor="terms">
                                I agree to the{' '}
                                <a href="#" className="font-semibold underline">
                                    Terms of Service
                                </a>{' '}
                                and{' '}
                                <a href="#" className="font-semibold underline">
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

                    <button className="bg-brand-primary cursor-pointer rounded-full p-4 font-semibold text-white shadow-xl">
                        Sign Up
                    </button>
                </form>

                <p className="text-foreground-2 text-center">
                    Already have an account?
                    <Link
                        to="/login"
                        className="ml-1 text-[#0080ff] dark:text-[#00c0ff]"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default SignUpPage;
