import { Head } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@janus-iam/ui/components/card";
import { Marker, MarkerContent, MarkerIcon } from "@janus-iam/ui/components/marker";

import Layout from "@/components/layout";

interface HomeProps {
  health: {
    status: string;
    framework: string;
    version: string;
  };
}

export default function Home({ health }: HomeProps) {
  const connected = health.status === "connected";

  return (
    <Layout>
      <Head title="Home" />
      <div className="container mx-auto max-w-3xl space-y-8 px-4 py-8">
        <h1 className="cn-font-heading text-5xl font-semibold tracking-tight text-balance">
          Janus Domus
        </h1>
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Server Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Marker>
                <MarkerIcon>
                  <span
                    className={`block size-2 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`}
                  />
                </MarkerIcon>
                <MarkerContent>
                  {connected ? `Connected (${health.framework} ${health.version})` : "Disconnected"}
                </MarkerContent>
              </Marker>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
