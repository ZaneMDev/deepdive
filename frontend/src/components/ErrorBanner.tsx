interface ErrorBannerProps {
    message: string;
    onClose: () => void;
}

export default function ErrorBanner({ message, onClose }: ErrorBannerProps) {
    if (!message) return null;

    return (
        <div
            role="alert"
            className="bg-error/15 text-error flex items-center justify-between gap-4 border-l-4 text-sm dark:bg-[#800000]/30"
        >
            <span className="flex items-center">
                <span className="material-symbols-outlined px-3 py-2 text-[28px]!">
                    error
                </span>
                <span>{message}</span>
            </span>

            <button
                type="button"
                onClick={onClose}
                className="flex shrink-0 cursor-pointer items-center justify-center rounded-full"
                aria-label="Dismiss error"
            >
                <span className="material-symbols-outlined p-3 text-[20px]!">
                    close
                </span>
            </button>
        </div>
    );
}
