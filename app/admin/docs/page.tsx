import AdminHelpPanel from '@/src/components/admin/AdminHelpPanel';

export default function AdminDocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Documentation</h1>
        <p className="text-muted-foreground">
          Complete guides and resources for using the admin panel
        </p>
      </div>

      <AdminHelpPanel />
    </div>
  );
}
