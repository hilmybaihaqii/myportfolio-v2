'use client';

import { useEffect, useState } from 'react';
import { SITE } from '@/lib/data/site';
import { cn } from '@/lib/utils';

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: SITE.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export default function LiveClock({ className }: { className?: string }) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => setTimeStr(timeFormatter.format(new Date()));
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return <span className={cn('tabular-nums', className)}>{timeStr || '00:00:00'}</span>;
}
