'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/button';

export function PrintButton() {
  return (
    <Button look="plain" size="small" onClick={() => print()} className="no-print">
      <Printer aria-hidden />
      Print or save as PDF
    </Button>
  );
}
