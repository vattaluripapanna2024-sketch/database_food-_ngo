import { SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export default function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  const { className, ...rest } = props;
  return (
    <select
      {...rest}
      className={cn(
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500',
        className,
      )}
    />
  );
}

