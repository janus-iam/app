import { Head, useForm } from "@inertiajs/react";
import { Button } from "@janus-iam/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@janus-iam/ui/components/card";
import { Input } from "@janus-iam/ui/components/input";
import { Label } from "@janus-iam/ui/components/label";
import { Textarea } from "@janus-iam/ui/components/textarea";
import type { FormEvent } from "react";

import Layout from "@/components/layout";

interface ContactProps {
  reason: string;
  identity: {
    name: string;
    email: string;
    signatureHash: string | null;
  };
  contactEnabled: boolean;
}

export default function Contact({ reason, identity, contactEnabled }: ContactProps) {
  const { data, setData, post, processing, errors } = useForm({ reason });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    post("/contact/signature", { preserveScroll: true });
  }

  return (
    <Layout>
      <Head title="Contact us" />
      <div className="container mx-auto max-w-2xl space-y-6 px-4 py-6">
        <div>
          <h1 className="text-2xl font-semibold">Contact us</h1>
          <p className="text-muted-foreground text-sm">
            This report includes your account identity so we can investigate the security signature.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your identity</CardTitle>
            <CardDescription>These details are included with your report.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="contact-name">Name</Label>
              <Input id="contact-name" value={identity.name} readOnly />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact-email">Email</Label>
              <Input id="contact-email" value={identity.email} readOnly />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact-signature">Signature hash</Label>
              <Input id="contact-signature" value={identity.signatureHash ?? ""} readOnly />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>What happened?</CardTitle>
            <CardDescription>The reason is prefilled from the warning you followed.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={submit}>
              <div className="grid gap-2">
                <Label htmlFor="contact-reason">Reason</Label>
                <Textarea
                  id="contact-reason"
                  value={data.reason}
                  onChange={(event) => setData("reason", event.target.value)}
                  aria-invalid={Boolean(errors.reason)}
                  rows={5}
                  required
                />
                {errors.reason ? (
                  <p className="text-destructive text-sm">{errors.reason}</p>
                ) : null}
              </div>
              {!contactEnabled ? (
                <p className="text-muted-foreground text-sm">
                  Message sending will be available once the support webhook is configured.
                </p>
              ) : null}
              <Button type="submit" disabled={!contactEnabled || processing}>
                {processing ? "Sending…" : "Send report"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
