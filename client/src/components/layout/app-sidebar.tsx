import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarFooter,
    SidebarSeparator,
    SidebarTrigger,
    useSidebar,
} from '@/components/ui/sidebar';
import Logo from '../common/logo';
import { type SidebarItems } from '@/lib/sidebar-items';
import { cn } from '@/lib/utils';
import { Link, useLocation } from 'react-router-dom';

interface AppSidebarProps {
    sidebarItems: SidebarItems;
}

export function AppSidebar({ sidebarItems }: AppSidebarProps) {
    const { pathname: currentPath } = useLocation();
    const { state } = useSidebar();
    const isCollapsed = state === 'collapsed';

    const mainItems = sidebarItems.slice(0, 1);
    const productCategories = sidebarItems.slice(1, 5);
    const brandAndDeals = sidebarItems.slice(5, 7);
    const userItems = sidebarItems.slice(7, 8);
    const bottomItems = sidebarItems.slice(8);

    const renderMenuItems = (items: typeof sidebarItems, colorClass?: string) => (
        <SidebarMenu className={cn(isCollapsed && 'items-center gap-2')}>
            {items.map((item) => {
                const isActive = currentPath === item.url;
                return (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            tooltip={{ children: item.title, className: 'z-[70] text-sm' }}
                            className={cn('group', isCollapsed && '!size-12 !p-0 justify-center')}
                        >
                            <Link
                                to={item.url}
                                className={cn(
                                    'flex items-center rounded-lg transition-all duration-200',
                                    !isCollapsed && 'gap-3 px-3 py-2.5 hover:translate-x-1'
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        'transition-colors',
                                        isCollapsed ? '!size-6' : '!size-5',
                                        colorClass ||
                                            'text-muted-foreground group-hover:text-primary',
                                        isActive && 'text-primary'
                                    )}
                                />
                                {!isCollapsed && (
                                    <span
                                        className={cn(
                                            'text-base font-medium text-foreground',
                                            isActive && 'text-primary font-semibold'
                                        )}
                                    >
                                        {item.title}
                                    </span>
                                )}
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                );
            })}
        </SidebarMenu>
    );

    const renderLabel = (label: string) =>
        isCollapsed ? (
            <SidebarSeparator className="my-1" />
        ) : (
            <SidebarGroupLabel className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-4">
                {label}
            </SidebarGroupLabel>
        );

    return (
        <Sidebar
            collapsible="icon"
            className="border-r z-60 !top-[var(--announce-offset,36px)] !h-[calc(100svh-var(--announce-offset,36px))]"
        >
            <SidebarHeader
                className={cn(
                    'border-b py-4 flex-row items-center',
                    isCollapsed ? 'justify-center px-0' : 'justify-between px-6'
                )}
            >
                {!isCollapsed && <Logo />}
                <SidebarTrigger className="size-10" />
            </SidebarHeader>

            <SidebarContent
                className={cn(
                    'py-4 !overflow-x-hidden !overflow-y-auto',
                    isCollapsed
                        ? 'px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                        : 'px-3'
                )}
            >
                <SidebarGroup>
                    <SidebarGroupContent>{renderMenuItems(mainItems)}</SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    {renderLabel('პროდუქტები')}
                    <SidebarGroupContent>
                        {renderMenuItems(
                            productCategories,
                            'text-blue-600 group-hover:text-blue-700'
                        )}
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    {renderLabel('შეთავაზებები')}
                    <SidebarGroupContent>
                        {renderMenuItems(
                            brandAndDeals,
                            'text-purple-600 group-hover:text-purple-700'
                        )}
                    </SidebarGroupContent>
                    <SidebarGroupContent className={cn(isCollapsed && 'mt-2')}>
                        {renderMenuItems(userItems, 'text-rose-600 group-hover:text-rose-700')}
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className={cn('border-t py-4 mt-auto', isCollapsed ? 'px-0' : 'px-3')}>
                <SidebarGroup>
                    <SidebarGroupContent>
                        {renderMenuItems(bottomItems, 'text-muted-foreground')}
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarFooter>
        </Sidebar>
    );
}