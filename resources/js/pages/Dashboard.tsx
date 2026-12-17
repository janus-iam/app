import { Head } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@janus-iam/ui/components/card";

import Layout from "@/components/layout";
import type { DomusUser } from "@/types";

interface DashboardProps {
  message: string;
  user: DomusUser;
}

export default function Dashboard({ message, user }: DashboardProps) {
  return (
    <Layout>
      <Head title="Dashboard" />
      <div className="container mx-auto max-w-3xl space-y-6 px-4 py-6">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Welcome {user.name}</p>
          <p className="text-muted-foreground text-sm">Server: {message}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Authenticated user</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted overflow-x-auto p-4 text-xs leading-relaxed">
              {JSON.stringify(user, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
