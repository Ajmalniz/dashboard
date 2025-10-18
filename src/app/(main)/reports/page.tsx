import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports"
        description="Generate and view detailed reports."
      />
      <Card>
        <CardHeader>
          <CardTitle>Report Generation</CardTitle>
          <CardDescription>
            This section is under construction. Comprehensive reporting tools will be available here soon.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Reporting interface will be displayed here.</p>
        </CardContent>
      </Card>
    </>
  );
}
