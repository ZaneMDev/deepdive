import { GroupSchema } from '@deepdive/shared';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import ErrorBanner from './ErrorBanner';
import { apiFetch } from '../lib/api';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onGroupCreated: () => void;
}

type FieldErrors = Record<string, string[] | undefined>;

export default function CreateGroupModal({
    isOpen,
    onClose,
    onGroupCreated,
}: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [generalError, setGeneralError] = useState('');
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    function closeModal() {
        setName('');
        setDescription('');
        setFieldErrors({});
        setGeneralError('');
        setHasSubmitted(false);
        onClose();
    }

    function validateField(
        field: 'name' | 'description',
        nextValues: { name: string; description: string },
        isBlur = false,
    ) {
        const value = nextValues[field];

        if (!value && !hasSubmitted) {
            setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
            return;
        }

        if (!isBlur && !fieldErrors[field] && !hasSubmitted) return;

        const result = GroupSchema.safeParse(nextValues);
        const allErrors = result.success
            ? {}
            : z.flattenError(result.error).fieldErrors;

        setFieldErrors((prev) => ({
            ...prev,
            [field]: allErrors[field],
        }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setHasSubmitted(true);
        setFieldErrors({});
        setGeneralError('');

        const parsed = GroupSchema.safeParse({ name, description });
        if (!parsed.success) {
            setFieldErrors(z.flattenError(parsed.error).fieldErrors);
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await apiFetch('/api/groups', {
                method: 'POST',
                body: JSON.stringify(parsed.data),
            });

            const data = await res.json();

            if (!res.ok) {
                if (data.errors) {
                    setFieldErrors(data.errors);
                } else if (res.status === 409 && data.error) {
                    setFieldErrors({ name: [data.error] });
                } else {
                    setGeneralError(data.error || 'Failed to create group.');
                }
                return;
            }

            closeModal();
            onGroupCreated();
            navigate(`/groups/${data.group.name}`);
        } catch {
            setGeneralError('Network error. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <dialog
            ref={dialogRef}
            onClose={closeModal}
            className="m-auto w-lg flex-col gap-6 rounded-2xl bg-surface-1 p-8 text-foreground-2 backdrop:bg-gray-900/60 open:flex"
        >
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-foreground-1">
                    Create a group
                </h1>

                <button
                    type="button"
                    onClick={closeModal}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-surface-2 text-foreground-2 shadow-md"
                >
                    <span className="material-symbols-outlined text-[20px]! select-none">
                        close
                    </span>
                </button>
            </div>

            <div className="rounded-2xl bg-surface-2/50 p-2 shadow-inner">
                <button
                    type="button"
                    title="Upload banner image"
                    className="group relative flex h-22 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-surface-2 text-foreground-1 inset-shadow-sm"
                >
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white opacity-0 transition-opacity group-hover:opacity-100">
                        <span className="material-symbols-outlined text-[22px]! select-none">
                            add_a_photo
                        </span>
                    </span>
                </button>

                <div className="flex items-center gap-2 px-4 py-2">
                    <button
                        type="button"
                        title="Upload group icon"
                        className="group relative -mt-8 flex size-18 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-surface-1/50 bg-surface-2 text-foreground-2 inset-shadow-sm"
                    >
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white opacity-0 transition-opacity group-hover:opacity-100">
                            <span className="material-symbols-outlined text-[22px]! select-none">
                                add_a_photo
                            </span>
                        </span>
                    </button>

                    <h2 className="truncate text-lg font-semibold text-foreground-1">
                        {name.trim() || 'group_name'}
                    </h2>
                </div>
            </div>

            <ErrorBanner
                message={generalError}
                onClose={() => setGeneralError('')}
            />

            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-6"
                noValidate
            >
                <div className="flex flex-col gap-1.5">
                    <div className="relative flex items-center">
                        <span className="material-symbols-outlined pointer-events-none absolute left-4 text-foreground-2 select-none">
                            group
                        </span>
                        <input
                            type="text"
                            name="name"
                            placeholder="Group name"
                            maxLength={20}
                            value={name}
                            onChange={(e) => {
                                const nextName = e.target.value;
                                setName(nextName);
                                validateField('name', {
                                    name: nextName,
                                    description,
                                });
                            }}
                            onBlur={() =>
                                validateField(
                                    'name',
                                    { name, description },
                                    true,
                                )
                            }
                            className={`w-full rounded-full bg-surface-2 py-2 pr-4 pl-12 text-foreground-2 inset-shadow-sm outline-none placeholder:text-foreground-2 ${
                                fieldErrors.name ? 'ring-2 ring-error' : ''
                            }`}
                        />
                    </div>

                    <div className="flex justify-between gap-2 text-sm">
                        <p
                            className={
                                fieldErrors.name
                                    ? 'text-error'
                                    : 'text-foreground-2'
                            }
                        >
                            {fieldErrors.name?.[0] ??
                                'Letters, numbers, and underscores only.'}
                        </p>
                        <span className="shrink-0 text-foreground-2">
                            {name.length}/20
                        </span>
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <textarea
                        rows={4}
                        name="description"
                        placeholder="Description (optional)"
                        maxLength={480}
                        value={description}
                        onChange={(e) => {
                            const nextDescription = e.target.value;
                            setDescription(nextDescription);
                            validateField('description', {
                                name,
                                description: nextDescription,
                            });
                        }}
                        onBlur={() =>
                            validateField(
                                'description',
                                { name, description },
                                true,
                            )
                        }
                        className={`w-full resize-none rounded-2xl bg-surface-2 p-4 text-foreground-2 inset-shadow-sm outline-none placeholder:text-foreground-2 ${
                            fieldErrors.description ? 'ring-2 ring-error' : ''
                        }`}
                    />

                    <div className="flex justify-between gap-2 text-sm">
                        {fieldErrors.description && (
                            <p className="text-error">
                                {fieldErrors.description[0]}
                            </p>
                        )}
                        <span className="ml-auto shrink-0 text-foreground-2">
                            {description.length}/480
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-4">
                    <button
                        className="w-1/2 cursor-pointer rounded-full bg-surface-2 p-4 font-medium shadow-lg"
                        type="button"
                        onClick={closeModal}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-1/2 cursor-pointer rounded-full bg-brand-secondary p-4 font-medium text-white shadow-lg disabled:opacity-60"
                    >
                        {isSubmitting ? 'Creating...' : 'Create group'}
                    </button>
                </div>
            </form>
        </dialog>
    );
}
