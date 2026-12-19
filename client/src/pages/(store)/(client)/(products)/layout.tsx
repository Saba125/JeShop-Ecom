import { useState } from 'react';
import { X, ChevronDown, Search, SlidersHorizontal } from 'lucide-react';
import { Outlet, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';

/* ---------- config ---------- */

const PRICE_MIN = 0;
const PRICE_MAX = 1000;

const mockBrands = [
    { uid: '1', name: 'Logitech' },
    { uid: '2', name: 'Razer' },
    { uid: '3', name: 'Corsair' },
    { uid: '4', name: 'SteelSeries' },
    { uid: '5', name: 'HyperX' },
    { uid: '6', name: 'ASUS' },
    { uid: '7', name: 'Microsoft' },
];

const plugTypes = [
    { uid: '0', name: 'კაბელიანი' },
    { uid: '1', name: 'უკაბელო' },
];

const sortOptions = [
    { value: 'popular', label: 'პოპულარული' },
    { value: 'price-low', label: 'ფასი: დაბლიდან მაღლამდე' },
    { value: 'price-high', label: 'ფასი: მაღლიდან დაბლამდე' },
    { value: 'newest', label: 'ახალი' },
];

const titleMap: Record<string, string> = {
    keyboards: 'კლავიატურები',
    mouses: 'მაუსები',
    headsets: 'ყურსასმენები',
    mousepads: 'მაუსპადები',
};

/* ---------- small building blocks ---------- */

const CheckRow = ({
    checked,
    onChange,
    label,
}: {
    checked: boolean;
    onChange: () => void;
    label: string;
}) => (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-sm hover:bg-accent">
        <Checkbox checked={checked} onCheckedChange={onChange} />
        {label}
    </label>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div className="mb-2 text-sm font-semibold">{children}</div>
);

/* ---------- filter panels (used by BOTH mobile sheet and desktop dropdowns) ---------- */

const PlugPanel = ({
    selected,
    onToggle,
}: {
    selected: string[];
    onToggle: (id: string) => void;
}) => (
    <div className="space-y-0.5">
        {plugTypes.map((p) => (
            <CheckRow
                key={p.uid}
                label={p.name}
                checked={selected.includes(p.uid)}
                onChange={() => onToggle(p.uid)}
            />
        ))}
    </div>
);

const BrandPanel = ({
    selected,
    onToggle,
}: {
    selected: string[];
    onToggle: (id: string) => void;
}) => {
    const [q, setQ] = useState('');
    const list = mockBrands.filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));
    return (
        <div className="space-y-2">
            {mockBrands.length > 5 && (
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="ძიება..."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        className="h-9 pl-8 text-sm"
                    />
                </div>
            )}
            <div className="max-h-64 space-y-0.5 overflow-y-auto [scrollbar-width:thin]">
                {list.map((b) => (
                    <CheckRow
                        key={b.uid}
                        label={b.name}
                        checked={selected.includes(b.uid)}
                        onChange={() => onToggle(b.uid)}
                    />
                ))}
            </div>
        </div>
    );
};

/** Keeps a local draft while dragging; only commits (-> API refetch) on release. */
const PricePanel = ({
    value,
    onCommit,
}: {
    value: number[];
    onCommit: (v: number[]) => void;
}) => {
    const [draft, setDraft] = useState(value);
    const [lo, hi] = draft;
    const commitInputs = (next: number[]) => {
        const clamped = [
            Math.max(PRICE_MIN, Math.min(next[0], next[1])),
            Math.min(PRICE_MAX, Math.max(next[0], next[1])),
        ];
        setDraft(clamped);
        onCommit(clamped);
    };
    return (
        <div className="space-y-4">
            <Slider
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={10}
                value={draft}
                onValueChange={setDraft}
                onValueCommit={onCommit}
            />
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Input
                        type="number"
                        value={lo}
                        onChange={(e) => setDraft([Number(e.target.value), hi])}
                        onBlur={() => commitInputs(draft)}
                        className="h-9 pr-7 text-sm"
                    />
                    <span className="absolute right-2.5 top-2 text-sm text-muted-foreground">₾</span>
                </div>
                <span className="text-muted-foreground">–</span>
                <div className="relative flex-1">
                    <Input
                        type="number"
                        value={hi}
                        onChange={(e) => setDraft([lo, Number(e.target.value)])}
                        onBlur={() => commitInputs(draft)}
                        className="h-9 pr-7 text-sm"
                    />
                    <span className="absolute right-2.5 top-2 text-sm text-muted-foreground">₾</span>
                </div>
            </div>
        </div>
    );
};

const SortPanel = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (v: string) => void;
}) => (
    <div className="space-y-0.5">
        {sortOptions.map((o) => (
            <button
                key={o.value}
                onClick={() => onChange(o.value)}
                className={`w-full rounded-md px-3 py-2 text-left text-sm hover:bg-accent ${
                    value === o.value ? 'bg-accent font-medium' : ''
                }`}
            >
                {o.label}
            </button>
        ))}
    </div>
);

/* ---------- sort dropdown (top right of the product area) ---------- */

const SortDropdown = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (v: string) => void;
}) => (
    <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-9 gap-1.5">
                {sortOptions.find((o) => o.value === value)?.label}
                <ChevronDown className="h-4 w-4 opacity-60" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="mt-2 w-60 p-2">
            <SortPanel value={value} onChange={onChange} />
        </DropdownMenuContent>
    </DropdownMenu>
);

/* ---------- main layout ---------- */

const ProductsHorizontalFilters = () => {
    const params = useParams();

    const [priceRange, setPriceRange] = useState([PRICE_MIN, PRICE_MAX]);
    const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
    const [selectedPlugTypes, setSelectedPlugTypes] = useState<string[]>([]);
    const [inStock, setInStock] = useState(false);
    const [onSale, setOnSale] = useState(false);
    const [sortBy, setSortBy] = useState('popular');

    const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (id: string) =>
        set((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    const toggleBrand = toggle(setSelectedBrands);
    const togglePlug = toggle(setSelectedPlugTypes);

    const priceActive = priceRange[0] !== PRICE_MIN || priceRange[1] !== PRICE_MAX;
    const activeFiltersCount =
        selectedBrands.length +
        selectedPlugTypes.length +
        (inStock ? 1 : 0) +
        (onSale ? 1 : 0) +
        (priceActive ? 1 : 0);

    const clearAllFilters = () => {
        setSelectedBrands([]);
        setSelectedPlugTypes([]);
        setPriceRange([PRICE_MIN, PRICE_MAX]);
        setInStock(false);
        setOnSale(false);
    };

    const chips = [
        ...selectedPlugTypes.map((id) => ({
            key: `plug-${id}`,
            label: plugTypes.find((p) => p.uid === id)?.name ?? id,
            remove: () => togglePlug(id),
        })),
        ...selectedBrands.map((id) => ({
            key: `brand-${id}`,
            label: mockBrands.find((b) => b.uid === id)?.name ?? id,
            remove: () => toggleBrand(id),
        })),
        ...(priceActive
            ? [
                  {
                      key: 'price',
                      label: `${priceRange[0]}–${priceRange[1]}₾`,
                      remove: () => setPriceRange([PRICE_MIN, PRICE_MAX]),
                  },
              ]
            : []),
        ...(inStock ? [{ key: 'stock', label: 'მარაგში', remove: () => setInStock(false) }] : []),
        ...(onSale
            ? [{ key: 'sale', label: 'ფასდაკლებული', remove: () => setOnSale(false) }]
            : []),
    ];

    return (
        <div className="mx-auto w-full max-w-[1600px] px-6 py-8">
            {/* Title + actions */}
            <div className="mb-4 flex items-center justify-between gap-3">
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                    {titleMap[params.name ?? ''] ?? params.name}
                </h1>

                <div className="flex items-center gap-2">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline" className="h-9 gap-2">
                                <SlidersHorizontal className="h-4 w-4" />
                                ფილტრები
                                {activeFiltersCount > 0 && (
                                    <Badge className="h-5 px-1.5">{activeFiltersCount}</Badge>
                                )}
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="flex w-full flex-col sm:max-w-sm">
                            <SheetHeader>
                                <SheetTitle>ფილტრები</SheetTitle>
                            </SheetHeader>
                            <div className="flex-1 divide-y overflow-y-auto px-5 pb-4">
                                <section className="pb-5">
                                    <SectionTitle>შეერთება</SectionTitle>
                                    <PlugPanel selected={selectedPlugTypes} onToggle={togglePlug} />
                                </section>
                                <section className="py-5">
                                    <SectionTitle>ბრენდი</SectionTitle>
                                    <BrandPanel selected={selectedBrands} onToggle={toggleBrand} />
                                </section>
                                <section className="py-5">
                                    <SectionTitle>ფასი</SectionTitle>
                                    <PricePanel
                                        key={priceRange.join('-')}
                                        value={priceRange}
                                        onCommit={setPriceRange}
                                    />
                                </section>
                                <section className="pt-5">
                                    <SectionTitle>სხვა</SectionTitle>
                                    <CheckRow
                                        label="მარაგში"
                                        checked={inStock}
                                        onChange={() => setInStock((v) => !v)}
                                    />
                                    <CheckRow
                                        label="ფასდაკლებული"
                                        checked={onSale}
                                        onChange={() => setOnSale((v) => !v)}
                                    />
                                </section>
                            </div>
                            <SheetFooter className="flex-row gap-2 border-t pt-4">
                                {activeFiltersCount > 0 && (
                                    <Button variant="ghost" className="flex-1" onClick={clearAllFilters}>
                                        გასუფთავება
                                    </Button>
                                )}
                                <SheetClose asChild>
                                    <Button className="flex-1">შედეგების ნახვა</Button>
                                </SheetClose>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>

                    <SortDropdown value={sortBy} onChange={setSortBy} />
                </div>
            </div>

            {chips.length > 0 && (
                <div className="mb-4 flex flex-wrap items-center gap-2">
                    {chips.map((c) => (
                        <button
                            key={c.key}
                            onClick={c.remove}
                            className="inline-flex items-center gap-1 rounded-full border bg-muted px-3 py-1 text-xs hover:bg-accent"
                        >
                            {c.label}
                            <X className="h-3 w-3" />
                        </button>
                    ))}
                    <button
                        onClick={clearAllFilters}
                        className="px-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                        ყველას გასუფთავება
                    </button>
                </div>
            )}

            <Outlet
                context={{
                    priceRange,
                    selectedBrands,
                    selectedPlugTypes,
                    inStock,
                    onSale,
                    sortBy,
                    activeFiltersCount,
                    clearAllFilters,
                }}
            />
        </div>
    );
};

export default ProductsHorizontalFilters;    