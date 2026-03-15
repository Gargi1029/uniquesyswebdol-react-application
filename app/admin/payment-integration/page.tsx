'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';

const checklist = [
  {
    title: 'Use a PCI-DSS compliant payment processor',
    description: 'Prefer hosted checkout or tokenized card capture. Do not store raw card numbers or CVV in this app.',
  },
  {
    title: 'PIPEDA privacy requirements',
    description: 'Collect only required billing data, provide clear consent language, and define retention/deletion timelines.',
  },
  {
    title: 'Canadian taxes at checkout',
    description: 'Calculate GST/HST/PST based on province and keep tax breakdowns in order records.',
  },
  {
    title: 'Clear refund and chargeback policy',
    description: 'Publish terms on checkout/invoice flows and keep a support contact for dispute handling.',
  },
  {
    title: 'Store audit-friendly payment metadata',
    description: 'Persist transaction ID, gateway status, amount, currency, and timestamps for reconciliation.',
  },
];

export default function PaymentIntegrationPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-md bg-muted/30 p-2">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Payment Integration</h1>
          <p className="text-sm text-muted-foreground">Gateway readiness and Canada-focused compliance checklist</p>
        </div>
      </div>

      <Alert>
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle>Compliance note</AlertTitle>
        <AlertDescription>
          This page is an implementation checklist and not legal advice. Validate final requirements with your legal/tax advisor before go-live.
        </AlertDescription>
      </Alert>

      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Production Checklist</CardTitle>
          <CardDescription>Complete these items before enabling online payments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {checklist.map((item) => (
            <div key={item.title} className="rounded-lg border border-border/60 bg-muted/10 p-4">
              <div className="mb-1 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <h2 className="font-medium text-gray-900">{item.title}</h2>
                <Badge variant="outline" className="ml-auto">Required</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
