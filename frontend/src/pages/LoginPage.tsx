import { Link } from 'react-router';
import backgroundImage from '../assets/background.png';
import PasswordInput from '../components/PasswordInput';

function LoginPage() {
    return (
        <div className="flex h-screen items-center justify-center">
            <img
                src={backgroundImage}
                alt="Underwater landing page background"
                className="pointer-events-none absolute inset-0 size-full object-cover select-none"
            />

            <div className="bg-surface-1 absolute flex w-lg flex-col justify-center rounded-3xl px-14 py-12 shadow-2xl">
                <h1 className="text-foreground-1 text-center text-4xl font-semibold">
                    Login
                </h1>

                <form
                    action=""
                    className="flex flex-col justify-around gap-6 py-10"
                    noValidate
                >
                    <input
                        type="text"
                        name="identifier"
                        className="placeholder:text-foreground-3 text-foreground-2 focus:border-foreground-1 block w-full rounded-full border px-4 py-2 outline-none"
                        id="identifier"
                        placeholder="Email or username"
                    />

                    <div className="flex flex-col gap-3">
                        <PasswordInput />

                        <a
                            href="#"
                            className="text-sm text-[#0080ff] dark:text-[#00c0ff]"
                        >
                            Forgot password?
                        </a>
                    </div>

                    <button className="bg-brand-primary cursor-pointer rounded-full p-4 font-semibold text-white shadow-xl">
                        Login
                    </button>
                </form>

                <p className="text-foreground-2 text-center">
                    Don't have an account?
                    <Link
                        to="/signup"
                        className="ml-1 text-[#0080ff] dark:text-[#00c0ff]"
                    >
                        Sign Up
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
