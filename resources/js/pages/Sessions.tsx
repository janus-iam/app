import { Head, router } from "@inertiajs/react";
import { Badge } from "@janus-iam/ui/components/badge";
import { Button } from "@janus-iam/ui/components/button";
import { Card, CardContent } from "@janus-iam/ui/components/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@janus-iam/ui/components/empty";
import { MonitorSmartphone } from "lucide-react";
import { useState } from "react";

import Layout from "@/components/layout";

interface SessionsProps {
  sessions: Record<string, unknown>[];
}

export default function Sessions({ sessions }: SessionsProps) {
  const [revoking, setRevoking] = useState<string | null>(null);

  function revoke(id: string) {
    if (!window.confirm("Révoquer cette session ? Les applications concernées devront se reconnecter.")) {
      return;
    }
    setRevoking(id);
    router.post(`/sessions/${encodeURIComponent(id)}/revoke`, {}, {
      preserveScroll: true,
      onFinish: () => setRevoking(null),
    });
  }

  return (
    <Layout>
      <Head title="Sessions actives" />
      <div className="container mx-auto max-w-4xl space-y-6 px-4 py-6">
        <div>
          <h1 className="text-2xl font-semibold">Sessions actives</h1>
          <p className="text-muted-foreground text-sm">
            Sessions ouvertes sur votre compte Keycloak, y compris dans les applications externes.
          </p>
        </div>

        {sessions.length === 0 ? (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyTitle>Aucune session active</EmptyTitle>
              <EmptyDescription>Vos sessions Keycloak apparaîtront ici.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="space-y-3">
            {sessions.map((session, index) => {
              const id = typeof session.id === "string" ? session.id : "";
              const clients =
                session.clients && typeof session.clients === "object"
                  ? Object.values(session.clients as Record<string, unknown>)
                  : [];
              const usedByDomus = clients.includes("domus-web");
              return (
                <Card key={id || index}>
                  <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-md">
                        <MonitorSmartphone className="size-5" />
                      </div>
                      <div className="min-w-0 space-y-2">
                        {usedByDomus ? <Badge variant="secondary">Utilisée par Domus</Badge> : null}
                        <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap break-all">
                          {JSON.stringify(session, null, 2)}
                        </pre>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={revoking !== null || !id}
                      onClick={() => revoke(id)}
                    >
                      {revoking === id ? "Révocation…" : "Révoquer"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
