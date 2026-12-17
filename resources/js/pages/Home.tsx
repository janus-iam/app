import { Head } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@janus-iam/ui/components/card";
import { Marker, MarkerContent, MarkerIcon } from "@janus-iam/ui/components/marker";

import Layout from "@/components/layout";

const TITLE_TEXT = `
      ██╗ █████╗ ███╗   ██╗██╗   ██╗███████╗
      ██║██╔══██╗████╗  ██║██║   ██║██╔════╝
      ██║███████║██╔██╗ ██║██║   ██║███████╗
 ██   ██║██╔══██║██║╚██╗██║██║   ██║╚════██║
 ╚█████╔╝██║  ██║██║ ╚████║╚██████╔╝███████║
  ╚════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝ ╚══════╝

 ██████╗  ██████╗ ███╗   ███╗██╗   ██╗███████╗
 ██╔══██╗██╔═══██╗████╗ ████║██║   ██║██╔════╝
 ██║  ██║██║   ██║██╔████╔██║██║   ██║███████╗
 ██║  ██║██║   ██║██║╚██╔╝██║██║   ██║╚════██║
 ██████╔╝╚██████╔╝██║ ╚═╝ ██║╚██████╔╝███████║
 ╚═════╝  ╚═════╝ ╚═╝     ╚═╝ ╚═════╝ ╚══════╝
`;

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
      <div className="container mx-auto max-w-3xl px-4 py-2">
        <pre className="overflow-x-auto font-mono text-sm">{TITLE_TEXT}</pre>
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
