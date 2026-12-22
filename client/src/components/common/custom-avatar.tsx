import { useLogOut } from '@/api/users/logout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import getAvatarUrl from '@/lib/get_avatar_url';
import type { RootState } from '@/store/store';
import { ChevronRight, Heart, Loader2, LogOut, Settings, ShoppingBag, User } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

interface CAvatarProps {
    onLogout?: () => void;
}

// The two places shoppers visit most get large tiles.
// `id` is used to look up the badge count for each tile.
const shortcuts = [
    { id: 'orders', label: 'შეკვეთები', icon: ShoppingBag, to: '/profile?activeTab=orders' },
    { id: 'wishlist', label: 'სურვილები', icon: Heart, to: '/profile?activeTab=wishlist' },
];

const accountLinks = [
    { label: 'პროფილი', icon: User, to: '/profile' },
    { label: 'პარამეტრები', icon: Settings, to: '/profile?activeTab=settings' },
];

const getInitials = (name: string) => {
    const words = name.split('@')[0].replace(/[0-9_\-.]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '?';
    const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
    // Georgian has no capitals in normal text; toUpperCase() would turn it into Mtavruli
    return /[\u10A0-\u10FF]/.test(letters) ? letters : letters.toUpperCase();
};

// Small round number badge. Hidden when the count is 0.
const CountBadge = ({ count, className }: { count: number; className?: string }) => {
    if (count <= 0) return null;
    return (
        <span
            className={`pointer-events-none absolute flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground ${
                className ?? ''
            }`}
        >
            {count > 99 ? '99+' : count}
        </span>
    );
};

export const CAvatar = ({ onLogout }: CAvatarProps) => {
    const { mutate: logout, isPending } = useLogOut();
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.user);

    // TODO: point this at wherever your wishlist lives.
    // Redux example (change `wishlist` / `items` to your slice and field names):
    const wishlistCount = useSelector((state: RootState) => (state as any).wishlist?.products?.length ?? 0);
    // API hook example instead:
    // const { data: wishlist } = useGetWishlist();
    // const wishlistCount = wishlist?.length ?? 0;
    console.log(wishlistCount)
    const counts: Record<string, number> = { wishlist: wishlistCount };

    const name = user?.username || 'მომხმარებელი';
    const initials = getInitials(user?.username || user?.email || '');

    const handleLogOut = () => {
        logout();
        onLogout?.();
    };

    const renderAvatar = (className: string) => (
        <Avatar className={className}>
            <AvatarImage src={getAvatarUrl(user)} alt="" className="object-cover" />
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                {initials}
            </AvatarFallback>
        </Avatar>
    );

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={
                        wishlistCount > 0 ? `ანგარიშის მენიუ, სურვილები: ${wishlistCount}` : 'ანგარიშის მენიუ'
                    }
                    className="relative cursor-pointer rounded-full outline-none ring-offset-2 ring-offset-background transition-shadow hover:ring-2 hover:ring-primary/30 focus-visible:ring-2 focus-visible:ring-primary data-[state=open]:ring-2 data-[state=open]:ring-primary"
                >
                    {renderAvatar('h-10 w-10')}
                    <CountBadge
                        count={wishlistCount}
                        className="-right-1 -top-1 h-5 text-[11px] ring-2 ring-background"
                    />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" sideOffset={10} className="w-72 rounded-2xl p-2 shadow-xl">
                <DropdownMenuLabel className="flex items-center gap-3 px-2 py-3 font-normal">
                    {renderAvatar('h-12 w-12 shrink-0')}
                    <div className="min-w-0">
                        <p className="truncate text-base font-semibold">{name}</p>
                        {user?.email && (
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        )}
                    </div>
                </DropdownMenuLabel>

                <DropdownMenuGroup className="grid grid-cols-2 gap-2 pb-1">
                    {shortcuts.map(({ id, label, icon: Icon, to }) => (
                        <DropdownMenuItem
                            key={to}
                            onSelect={() => navigate(to)}
                            className="cursor-pointer flex-col items-start gap-3 rounded-xl bg-muted p-3 focus:bg-primary/10"
                        >
                            <div className="relative">
                                <Icon className="h-5 w-5 text-primary" />
                                <CountBadge count={counts[id] ?? 0} className="-right-3 -top-2 h-4" />
                            </div>
                            <span className="text-sm font-medium">{label}</span>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>

                <DropdownMenuGroup>
                    {accountLinks.map(({ label, icon: Icon, to }) => (
                        <DropdownMenuItem
                            key={to}
                            onSelect={() => navigate(to)}
                            className="cursor-pointer gap-3 rounded-lg px-3 py-2.5"
                        >
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            <span className="flex-1">{label}</span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    disabled={isPending}
                    onSelect={(e) => {
                        e.preventDefault(); // keep the menu open so the spinner is visible
                        handleLogOut();
                    }}
                    className="cursor-pointer gap-3 rounded-lg px-3 py-2.5 text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                    {isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <LogOut className="h-4 w-4" />
                    )}
                    <span>გასვლა</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};