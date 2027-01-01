import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface GroupDetails {
    publicId: string;
    name: string;
    description: string | null;
    createdAt: string;
    creator: {
        publicId: string;
        username: string;
    };
    _count: {
        members: number;
        posts: number;
    };
}

export default function GroupPage() {
    const { name } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { refreshGroups } = useOutletContext<{ refreshGroups: () => void }>();

    const [group, setGroup] = useState<GroupDetails | null>(null);
    const [isMember, setIsMember] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchGroup() {
            setLoading(true);
            setError('');

            try {
                const res = await apiFetch(`/api/groups/${name}`);
                const data = await res.json();

                if (!res.ok) {
                    setError(data.error || 'Group not found.');
                    setGroup(null);
                } else {
                    setGroup(data.group);
                    setIsMember(data.isMember);
                }
            } catch {
                setError('Failed to load group.');
            } finally {
                setLoading(false);
            }
        }

        fetchGroup();
    }, [name]);

    async function handleMembershipToggle() {
        if (!user) {
            navigate('/login');
            return;
        }

        const action = isMember ? 'leave' : 'join';
        const res = await apiFetch(`/api/groups/${name}/${action}`, {
            method: isMember ? 'DELETE' : 'POST',
        });

        if (res.ok && group) {
            setIsMember(!isMember);
            setGroup({
                ...group,
                _count: {
                    ...group._count,
                    members: group._count.members + (isMember ? -1 : 1),
                },
            });
            refreshGroups();
        }
    }

    if (loading) return <div className="pt-20">Loading...</div>;
    if (error || !group) {
        return <div className="pt-20">{error || 'Group not found.'}</div>;
    }

    const isCreator = user?.publicId === group.creator.publicId;
    const formattedDate = new Date(group.createdAt).toLocaleDateString(
        'en-US',
        {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        },
    );

    return (
        <div className="m-6 rounded-2xl bg-surface-1 p-3 shadow-xl">
            <div className="overflow-hidden rounded-lg bg-surface-1">
                <div className="h-36 bg-surface-2 inset-shadow-sm"></div>

                <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="relative h-12 w-24 shrink-0">
                            <div className="absolute bottom-0 left-0 flex h-24 w-24 items-center justify-center rounded-full border-6 border-surface-1 bg-surface-2 inset-shadow-sm"></div>
                        </div>

                        <h1 className="text-2xl font-semibold text-foreground-1">
                            {group.name}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            className="flex cursor-pointer items-center gap-2 rounded-full bg-surface-2 px-4 py-2 text-foreground-2 shadow-md"
                        >
                            <span className="material-symbols-outlined text-lg">
                                add
                            </span>
                            Create post
                        </button>

                        {!isCreator && (
                            <button
                                type="button"
                                className="cursor-pointer rounded-full bg-brand-secondary px-5 py-2 font-medium text-white shadow-md"
                                title={isMember ? 'Leave group' : 'Join group'}
                                onClick={handleMembershipToggle}
                            >
                                {isMember && user ? 'Leave' : 'Join'}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex rounded-b-2xl border-t-2 border-surface-2 bg-surface-1 text-foreground-2">
                <div className="w-2/3 border-r-2 border-surface-2 px-6 text-center">
                    <div className="flex items-center justify-between py-4 text-sm">
                        <div className="flex rounded-full bg-surface-2 p-1 inset-shadow-sm">
                            <button className="flex cursor-pointer items-center gap-1 rounded-full bg-surface-1 px-4 py-2 shadow-md">
                                <span className="material-symbols-outlined text-[22px]!">
                                    view_agenda
                                </span>
                                Card
                            </button>

                            <button className="bg-surface flex cursor-pointer items-center gap-1 rounded-full px-4 py-2">
                                <span className="material-symbols-outlined text-[22px]!">
                                    view_headline
                                </span>
                                Compact
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className="flex cursor-pointer items-center gap-1 rounded-full bg-surface-2 p-2 shadow-md">
                                <span className="material-symbols-outlined text-[22px]!">
                                    search
                                </span>
                            </button>

                            <button className="flex cursor-pointer items-center gap-1 rounded-full bg-surface-2 px-4 py-2 shadow-md">
                                Sort by
                                <span className="material-symbols-outlined text-[22px]!">
                                    arrow_drop_down
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Posts go here... */}
                </div>

                <div className="flex w-1/3 flex-col gap-8 p-6">
                    <div className="flex flex-col gap-3">
                        <h2 className="font-semibold text-foreground-1">
                            About
                        </h2>

                        <p>{group.description || 'No description provided.'}</p>
                    </div>

                    <div className="flex flex-col gap-2 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined">
                                calendar_month
                            </span>
                            Created {formattedDate}
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined">
                                group
                            </span>
                            {group._count.members}{' '}
                            {group._count.members === 1 ? 'member' : 'members'}
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined">
                                edit_square
                            </span>
                            {group._count.posts}{' '}
                            {group._count.posts === 1 ? 'post' : 'posts'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
