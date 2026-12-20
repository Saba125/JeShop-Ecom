import { Truck } from 'lucide-react';

/** Slim promo strip fixed at the very top of the screen (36px tall = h-9). */
const AnnouncementBar = () => (
    <div className="fixed left-0 right-0 top-0 z-[70] flex h-9 items-center justify-center gap-2 bg-gradient-to-r from-primary via-primary/90 to-primary px-4 text-xs font-medium text-primary-foreground sm:text-sm">
        <Truck className="h-4 w-4 shrink-0" />
        <span>
            <span className="font-bold">უფასო მიწოდება</span>
            <span className="hidden sm:inline"> ყველა შეკვეთაზე · სწრაფი გაფორმება</span>
        </span>
    </div>
);

export default AnnouncementBar;