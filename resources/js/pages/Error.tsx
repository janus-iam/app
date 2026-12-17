import { Head } from "@inertiajs/react";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@janus-iam/ui/components/empty";

import Layout from "@/components/layout";

interface ErrorProps {
  error: {
    status: number;
    message: string;
  };
}

export default function Error({ error }: ErrorProps) {
  return (
    <Layout>
      <Head title={`Error ${error.status}`} />
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{error.status}</EmptyTitle>
            <EmptyDescription>{error.message}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </Layout>
  );
}
