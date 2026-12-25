import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    ArrowLeft,
    Banknote,
    Check,
    CreditCard,
    Landmark,
    Lock,
    MapPin,
    Package,
    ShieldCheck,
    ShoppingBag,
    Store,
    Truck,
} from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_URL } from '@/constants';
import type { RootState } from '@/store/store';

/* ---------- config ---------- */

const DELIVERY_FEE = 0; // set a number (e.g. 5) when you start charging for delivery
const STORE_ADDRESS = 'ა.კაზბეგის 115';
const CART_ROUTE = '/cart'; // adjust to your cart route
const TERMS_ROUTE = '/terms'; // adjust to your "terms and conditions" page

type CartItem = {
    product_uid: number;
    product_image: string;
    product_name: string;
    new_price: number;
    old_price: number | null;
    has_sale: boolean;
    quantity: number;
    stock: number;
};

type DeliveryMethod = 'courier' | 'pickup';
type PaymentMethod = 'card' | 'bog' | 'tbc' | 'cash';

/*
 * Payment methods shown in step 3.
 * - Add, remove or reorder entries here and the list updates by itself.
 * - `online`: true = the customer pays on the site (card / bank page),
 *   false = pays on delivery. It changes the text of the confirm button.
 * - `enabled`: set to false to hide a method until its integration is ready.
 * - `badges`: small marks shown next to the title. Give a badge a `src` to show an
 *   image (put the official logo in /public/payments/, e.g. '/payments/visa.svg').
 *   Without `src` it is shown as a plain text label.
 * - `description`: the text in the grey box that opens when the method is selected.
 */
const PAYMENT_METHODS: {
    id: PaymentMethod;
    icon: React.ElementType;
    title: string;
    description: string;
    badges: { label: string; src?: string }[];
    online: boolean;
    enabled: boolean;
}[] = [
    {
        id: 'card',
        icon: CreditCard,
        title: 'ბარათით ონლაინ',
        description:
            'გადაიხადეთ უსაფრთხოდ საბანკო ბარათით (საკრედიტო/სადებეტო). გადახდის დასრულების შემდეგ შეკვეთა ავტომატურად დადასტურდება.',
        badges: [{ label: 'VISA' }, { label: 'Mastercard' }],
        online: true,
        enabled: true,
    },
    {
        id: 'bog',
        icon: Landmark,
        title: 'საქართველოს ბანკი, ბარათით გადახდა',
        description:
            'გადახდისას გადაგიყვანთ საქართველოს ბანკის უსაფრთხო გვერდზე, სადაც ბარათით დაასრულებთ გადახდას. გადახდის შემდეგ შეკვეთა ავტომატურად დადასტურდება.',
        badges: [{ label: 'BOG' }, { label: 'VISA' }, { label: 'Mastercard' }],
        online: true,
        enabled: true,
    },
    {
        id: 'tbc',
        icon: Landmark,
        title: 'TBC ბანკი, ბარათით გადახდა',
        description:
            'გადახდისას გადაგიყვანთ TBC ბანკის უსაფრთხო გვერდზე, სადაც ბარათით დაასრულებთ გადახდას. გადახდის შემდეგ შეკვეთა ავტომატურად დადასტურდება.',
        badges: [{ label: 'TBC' }, { label: 'VISA' }, { label: 'Mastercard' }],
        online: true,
        enabled: true,
    },
    {
        id: 'cash',
        icon: Banknote,
        title: 'გადახდა მიღებისას',
        description: 'გადაიხადეთ ნაღდი ფულით ან ბარათით კურიერთან / მაღაზიაში, შეკვეთის მიღებისას.',
        badges: [],

        online: false,
        enabled: true,
    },
];

const AVAILABLE_METHODS = PAYMENT_METHODS.filter((m) => m.enabled);

type ErrorKey = 'firstName' | 'lastName' | 'phone' | 'email' | 'city' | 'address' | 'comment' | 'terms';

/* ---------- small building blocks ---------- */

const Section = ({
    step,
    title,
    children,
}: {
    step: number;
    title: string;
    children: React.ReactNode;
}) => (
    <section className="rounded-2xl border bg-card p-5 md:p-6">
        <div className="mb-5 flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {step}
            </span>
            <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        {children}
    </section>
);

const Field = ({
    label,
    error,
    className,
    children,
}: {
    label: string;
    error?: string;
    className?: string;
    children: React.ReactNode;
}) => (
    <label className={clsx('block space-y-1.5', className)}>
        <span className="text-sm font-medium">{label}</span>
        {children}
        {error && <span className="block text-xs text-destructive">{error}</span>}
    </label>
);

const Option = ({
    selected,
    onSelect,
    icon: Icon,
    title,
    description,
    trailing,
}: {
    selected: boolean;
    onSelect: () => void;
    icon: React.ElementType;
    title: string;
    description?: string;
    trailing?: string;
}) => (
    <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={clsx(
            'flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-colors',
            selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
        )}
    >
        <span
            className={clsx(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            )}
        >
            <Icon className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">{title}</span>
            {description && (
                <span className="block text-xs text-muted-foreground">{description}</span>
            )}
        </span>
        {trailing && <span className="text-sm font-semibold">{trailing}</span>}
        <span
            className={clsx(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
            )}
        >
            {selected && <Check className="h-3 w-3" />}
        </span>
    </button>
);

/* One payment method: a row that expands to show its description when selected */
const PaymentOption = ({
    method,
    selected,
    onSelect,
}: {
    method: (typeof PAYMENT_METHODS)[number];
    selected: boolean;
    onSelect: () => void;
}) => {
    const Icon = method.icon;
    return (
        <div
            className={clsx(
                'rounded-xl border-2 transition-colors',
                selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
            )}
        >
            <button
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={onSelect}
                className="flex w-full items-center gap-3 p-4 text-left"
            >
                <span
                    className={clsx(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                        selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
                    )}
                >
                    {selected && <Check className="h-3 w-3" />}
                </span>
                <Icon className={clsx('h-5 w-5 shrink-0', selected ? 'text-primary' : 'text-muted-foreground')} />
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="text-sm font-semibold">{method.title}</span>
                    {method.badges.length > 0 && (
                        <span className="flex flex-wrap items-center gap-1.5">
                            {method.badges.map((b) =>
                                b.src ? (
                                    <img key={b.label} src={b.src} alt={b.label} className="h-6 w-auto" />
                                ) : (
                                    <span
                                        key={b.label}
                                        className="rounded-md border bg-background px-2 py-0.5 text-[11px] font-semibold text-muted-foreground"
                                    >
                                        {b.label}
                                    </span>
                                )
                            )}
                        </span>
                    )}
                </span>
            </button>

            {/* expanding panel */}
            <div
                aria-hidden={!selected}
                className={clsx(
                    'grid transition-[grid-template-rows] duration-200 ease-out',
                    selected ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                )}
            >
                <div className="overflow-hidden">
                    <div className="px-4 pb-4">
                        <p className="rounded-lg bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
                            {method.description}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ---------- page ---------- */

const CheckoutPage = () => {
    const navigate = useNavigate();

    // Cart items from Redux. If your slice isn't called `cart` / `products`, change this line.
    const items: CartItem[] = useSelector(
        (state: RootState) => (state as any).cart?.products ?? []
    );

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        city: 'თბილისი',
        address: '',
        comment: '',
    });
    const [delivery, setDelivery] = useState<DeliveryMethod>('courier');
    const [payment, setPayment] = useState<PaymentMethod>(AVAILABLE_METHODS[0].id);
    const [terms, setTerms] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    /* totals */
    const totals = useMemo(() => {
        const subtotal = items.reduce((s, i) => s + i.new_price * i.quantity, 0);
        const savings = items.reduce(
            (s, i) => s + (i.old_price ? (i.old_price - i.new_price) * i.quantity : 0),
            0
        );
        const shipping = delivery === 'courier' ? DELIVERY_FEE : 0;
        return { subtotal, savings, shipping, total: subtotal + shipping };
    }, [items, delivery]);

    const itemCount = items.reduce((s, i) => s + i.quantity, 0);

    /* confirm button text: "pay 399.00₾" for online methods, "confirm order" for cash */
    const isOnline = AVAILABLE_METHODS.find((m) => m.id === payment)?.online ?? false;
    const confirmLabel = isSubmitting
        ? 'მუშავდება...'
        : isOnline
          ? `გადახდა ${totals.total.toFixed(2)}₾`
          : 'შეკვეთის დადასტურება';

    /* validation */
    const errors = useMemo(() => {
        const e: Partial<Record<ErrorKey, string>> = {};
        if (!form.firstName.trim()) e.firstName = 'სავალდებულოა';
        if (!form.lastName.trim()) e.lastName = 'სავალდებულოა';
        const phone = form.phone.replace(/[\s-]/g, '');
        if (!phone) e.phone = 'სავალდებულოა';
        else if (!/^(\+?995)?5\d{8}$/.test(phone)) e.phone = 'არასწორი ნომერი (მაგ. 555 12 34 56)';
        if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'არასწორი ელფოსტა';
        if (delivery === 'courier') {
            if (!form.city.trim()) e.city = 'სავალდებულოა';
            if (!form.address.trim()) e.address = 'სავალდებულოა';
        }
        if (!terms) e.terms = 'გასაგრძელებლად დაეთანხმეთ წესებსა და პირობებს';
        return e;
    }, [form, delivery, terms]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        if (Object.keys(errors).length > 0) {
            document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        const payload = {
            customer: form,
            delivery,
            payment,
            items: items.map((i) => ({ product_uid: i.product_uid, quantity: i.quantity, price: i.new_price })),
            total: totals.total,
        };

        setIsSubmitting(true);
        try {
            console.log(payload)
            // TODO: send `payload` to your order API, clear the cart, then navigate to a success page.
            // For online methods ('card', 'bog', 'tbc') your API should create a payment session with
            // that provider and return its payment URL; redirect to it
            // (window.location.href = data.pay_url) instead of going straight to the success page.
            console.log('order payload', payload);
        } finally {
            setIsSubmitting(false);
        }
    };

    const err = (key: ErrorKey) => (submitted ? errors[key] : undefined);
    const invalid = (key: ErrorKey) => (submitted && errors[key] ? 'true' : undefined);
    const inputClass = (key: ErrorKey) =>
        clsx('h-11', err(key) && 'border-destructive focus-visible:ring-destructive/30');

    /* empty cart */
    if (items.length === 0) {
        return (
            <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
                <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                    <ShoppingBag className="h-9 w-9 text-muted-foreground" />
                </span>
                <h1 className="text-xl font-bold">კალათა ცარიელია</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    დაამატე პროდუქტები და დაუბრუნდი შეკვეთის გაფორმებას.
                </p>
                <Button className="mt-6" onClick={() => navigate('/')}>
                    პროდუქტების ნახვა
                </Button>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1200px] px-6 py-8">
            <h1 className="mb-8 text-2xl font-bold tracking-tight md:text-3xl">შეკვეთის გაფორმება</h1>

            <form onSubmit={handleSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-12">
                {/* LEFT: steps */}
                <div className="space-y-6 lg:col-span-7">
                    <Section step={1} title="საკონტაქტო ინფორმაცია">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="სახელი" error={err('firstName')}>
                                <Input data-invalid={invalid('firstName')} value={form.firstName} onChange={set('firstName')} className={inputClass('firstName')} autoComplete="given-name" />
                            </Field>
                            <Field label="გვარი" error={err('lastName')}>
                                <Input data-invalid={invalid('lastName')} value={form.lastName} onChange={set('lastName')} className={inputClass('lastName')} autoComplete="family-name" />
                            </Field>
                            <Field label="ტელეფონი" error={err('phone')}>
                                <Input data-invalid={invalid('phone')} type="tel" placeholder="5XX XX XX XX" value={form.phone} onChange={set('phone')} className={inputClass('phone')} autoComplete="tel" />
                            </Field>
                            <Field label="ელფოსტა (არასავალდებულო)" error={err('email')}>
                                <Input data-invalid={invalid('email')} type="email" value={form.email} onChange={set('email')} className={inputClass('email')} autoComplete="email" />
                            </Field>
                        </div>
                    </Section>

                    <Section step={2} title="მიწოდება">
                        <div role="radiogroup" className="space-y-3">
                            <Option
                                selected={delivery === 'courier'}
                                onSelect={() => setDelivery('courier')}
                                icon={Truck}
                                title="კურიერით მიწოდება"
                                description="მიწოდება თქვენს მისამართზე"
                                trailing={DELIVERY_FEE === 0 ? 'უფასო' : `${DELIVERY_FEE.toFixed(2)}₾`}
                            />
                            <Option
                                selected={delivery === 'pickup'}
                                onSelect={() => setDelivery('pickup')}
                                icon={Store}
                                title="მაღაზიიდან გატანა"
                                description={STORE_ADDRESS}
                                trailing="უფასო"
                            />
                        </div>

                        {delivery === 'courier' ? (
                            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                                <Field label="ქალაქი" error={err('city')}>
                                    <Input data-invalid={invalid('city')} value={form.city} onChange={set('city')} className={inputClass('city')} />
                                </Field>
                                <Field label="მისამართი" error={err('address')} className="sm:col-span-2">
                                    <Input data-invalid={invalid('address')} placeholder="ქუჩა, სახლის ნომერი, ბინა" value={form.address} onChange={set('address')} className={inputClass('address')} autoComplete="street-address" />
                                </Field>
                            </div>
                        ) : (
                            <div className="mt-5 flex items-start gap-3 rounded-xl bg-muted/60 p-4 text-sm">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                <p className="text-muted-foreground">
                                    შეკვეთას გაგიმზადებთ და დაგირეკავთ. გატანა შეგიძლიათ მისამართზე:{' '}
                                    <span className="font-medium text-foreground">{STORE_ADDRESS}</span>
                                </p>
                            </div>
                        )}

                        <Field label="კომენტარი (არასავალდებულო)" className="mt-4">
                            <textarea
                                value={form.comment}
                                onChange={set('comment')}
                                rows={3}
                                className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
                            />
                        </Field>
                    </Section>

                    <Section step={3} title="გადახდის მეთოდი">
                        <div role="radiogroup" aria-label="გადახდის მეთოდი" className="space-y-3">
                            {AVAILABLE_METHODS.map((m) => (
                                <PaymentOption
                                    key={m.id}
                                    method={m}
                                    selected={payment === m.id}
                                    onSelect={() => setPayment(m.id)}
                                />
                            ))}
                        </div>

                        {/* terms and conditions */}
                        <div className="mt-6" data-invalid={invalid('terms')}>
                            <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug">
                                <input
                                    type="checkbox"
                                    checked={terms}
                                    onChange={(e) => setTerms(e.target.checked)}
                                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary"
                                />
                                <span>
                                    მე გავეცანი და ვეთანხმები საიტის წესებს,{' '}
                                    <Link
                                        to={TERMS_ROUTE}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-medium text-primary underline-offset-2 hover:underline"
                                    >
                                        წესები და პირობები
                                    </Link>{' '}
                                    <span className="text-destructive">*</span>
                                </span>
                            </label>
                            {err('terms') && <p className="mt-1.5 text-xs text-destructive">{err('terms')}</p>}
                        </div>

                        {/* confirm button: text follows the selected payment method */}
                        <Button
                            type="submit"
                            size="lg"
                            disabled={isSubmitting}
                            className="mt-5 h-12 w-full gap-2 rounded-xl text-base font-semibold"
                        >
                            <Lock className="h-4 w-4" />
                            {confirmLabel}
                        </Button>
                    </Section>
                </div>

                {/* RIGHT: sticky summary */}
                <aside className="lg:sticky lg:top-24 lg:col-span-5">
                    <div className="rounded-2xl border bg-card p-5 md:p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">თქვენი შეკვეთა</h2>
                            <span className="text-sm text-muted-foreground">{itemCount} ცალი</span>
                        </div>

                        <ul className="max-h-72 space-y-4 overflow-y-auto pr-1">
                            {items.map((item) => (
                                <li key={item.product_uid} className="flex gap-3">
                                    <div className="relative h-16 w-16 shrink-0 rounded-xl bg-slate-50 dark:bg-slate-900">
                                        {item.product_image ? (
                                            <img
                                                src={`${API_URL}${item.product_image}`}
                                                alt={item.product_name}
                                                className="h-full w-full object-contain p-1.5"
                                            />
                                        ) : (
                                            <Package className="m-auto h-full w-6 text-muted-foreground" />
                                        )}
                                        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-bold text-background">
                                            {item.quantity}
                                        </span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="line-clamp-2 text-sm font-medium leading-snug">{item.product_name}</p>
                                        {item.old_price && (
                                            <p className="text-xs text-muted-foreground line-through">
                                                {item.old_price.toFixed(2)}₾
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-sm font-semibold tabular-nums">
                                        {(item.new_price * item.quantity).toFixed(2)}₾
                                    </p>
                                </li>
                            ))}
                        </ul>

                        <dl className="mt-5 space-y-2.5 border-t pt-5 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">პროდუქტები</dt>
                                <dd className="tabular-nums">{totals.subtotal.toFixed(2)}₾</dd>
                            </div>
                            {totals.savings > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <dt>დაზოგილი</dt>
                                    <dd className="tabular-nums">-{totals.savings.toFixed(2)}₾</dd>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">მიწოდება</dt>
                                <dd className="tabular-nums">
                                    {totals.shipping === 0 ? 'უფასო' : `${totals.shipping.toFixed(2)}₾`}
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between border-t pt-4">
                                <dt className="text-base font-semibold">ჯამი</dt>
                                <dd className="text-2xl font-bold tabular-nums">{totals.total.toFixed(2)}₾</dd>
                            </div>
                        </dl>

                        <Button type="submit" size="lg" className="mt-6 h-12 w-full gap-2 rounded-xl text-base font-semibold" disabled={isSubmitting}>
                            <Lock className="h-4 w-4" />
                            {confirmLabel}
                        </Button>

                        <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
                            <li className="flex items-center gap-2">
                                <Truck className="h-4 w-4 shrink-0 text-primary" />
                                სწრაფი გაფორმება და მიწოდება
                            </li>
                        </ul>
                    </div>
                </aside>
            </form>
        </div>
    );
};

export default CheckoutPage;