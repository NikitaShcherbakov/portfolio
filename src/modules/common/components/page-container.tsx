import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type PageContainerProps = {
  children: ReactNode;
  className?: string;
};

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto box-content max-w-page px-6 pt-14 pb-20 phone:px-2.5',
        className
      )}
    >
      {children}
    </div>
  );
}
