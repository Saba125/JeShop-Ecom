import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/providers/theme-provider';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';

// `className` is optional. Without it the logo is 150x150 as before.
// With it (e.g. "h-8 w-auto") the CSS overrides the fixed size, so you can use the logo in the header.
const Logo = ({ className = '' }: { className?: string }) => {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const user = useSelector((state: RootState) => state.user);
    return (
        <div
            className="shrink-0"
            onClick={() => {
                navigate(user.user_type === 1 ? '/admin' : '/');
            }}
        >
            <img
                className={`cursor-pointer ${className}`}
                src={theme === 'dark' ? '/images/logo-dark-bg.png' : '/images/jeshop.png'}
                alt="logo"
                width={150}
                height={150}
            />
        </div>
    );
};

export default Logo;