import type { PaymentGatewayId } from '../types/store';

interface GatewayIconProps {
  id: PaymentGatewayId;
  className?: string;
}

export function GatewayIcon({ id, className = 'h-9 w-9' }: GatewayIconProps) {
  switch (id) {
    case 'bkash':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#D12053] text-white ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path d="M5 11.5L13.5 4L15 11L5 11.5Z" fill="currentColor" opacity="0.92" />
            <path d="M15 11L19 12.2L12.5 20L15 11Z" fill="currentColor" />
            <path d="M7.5 13L14.2 12L12.5 20L7.5 13Z" fill="currentColor" opacity="0.72" />
          </svg>
        </div>
      );
    case 'nagad':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#E84A27] text-white ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="2.2" />
            <path d="M12 7.5V12.5L15.2 14.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'binance_pay':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#181816] text-[#F0B90B] ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M12 3.5L15.2 6.7L12 9.9L8.8 6.7L12 3.5ZM6.7 8.8L9.9 12L6.7 15.2L3.5 12L6.7 8.8ZM17.3 8.8L20.5 12L17.3 15.2L14.1 12L17.3 8.8ZM12 14.1L15.2 17.3L12 20.5L8.8 17.3L12 14.1ZM12 10.2L13.8 12L12 13.8L10.2 12L12 10.2Z" />
          </svg>
        </div>
      );
    case 'usdt':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#26A17B] text-white ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path d="M6.5 7H17.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M12 7V17.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="12" cy="12" rx="6.5" ry="2.2" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </div>
      );
    case 'ltc':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#345D9D] text-white ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path
              d="M11.6 5.5L8.6 17.5H16.8"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M6.8 13.4L14.2 10.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'sol':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#181816] text-white ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path d="M6 8.2L7.8 6.5H18L16.2 8.2H6Z" fill="#14F195" />
            <path d="M6 12.8L7.8 11.1H18L16.2 12.8H6Z" fill="#5EEAD4" />
            <path d="M6 17.5L7.8 15.8H18L16.2 17.5H6Z" fill="#9945FF" />
          </svg>
        </div>
      );
  }
}
