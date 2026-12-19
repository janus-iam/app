import { Head, router, useForm, usePage } from "@inertiajs/react";
import { Button } from "@janus-iam/ui/components/button";
import { Card, CardContent, CardHeader } from "@janus-iam/ui/components/card";
import { Checkbox } from "@janus-iam/ui/components/checkbox";
import { Input } from "@janus-iam/ui/components/input";
import { Label } from "@janus-iam/ui/components/label";
import { ArrowUpRight, CircleAlert, Info, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import Layout from "@/components/layout";

const groups = [
  {
    title: "Sign-in methods",
    icon: ShieldCheck,
    actions: [
      ["UPDATE_PASSWORD", "Password", "Choose a new password in Keycloak.", "Change password"],
      ["CONFIGURE_TOTP", "Authenticator app", "Set up one-time codes on your phone.", "Set up app"],
      [
        "CONFIGURE_RECOVERY_AUTHN_CODES",
        "Recovery codes",
        "Generating new codes replaces the old ones.",
        "Generate codes",
      ],
      [
        "webauthn-register",
        "Security key",
        "Add a second factor with WebAuthn.",
        "Add security key",
      ],
      [
        "webauthn-register-passwordless",
        "Passkey",
        "Use WebAuthn to sign in without a password.",
        "Add passkey",
      ],
    ],
  },
  {
    title: "Profile & preferences",
    icon: UserRound,
    actions: [
      ["UPDATE_PROFILE", "Name", "Edit your first and last name.", "Edit name"],
      ["VERIFY_PROFILE", "Profile verification", "", "Verify profile"],
      [
        "UPDATE_EMAIL",
        "Email address",
        "Change the real mailbox stored for your Janus account.",
        "Change email",
      ],
      [
        "VERIFY_EMAIL",
        "Email verification",
        "Verify the email address on your Keycloak account.",
        "Verify email",
      ],
      ["update_user_locale", "Language", "", "Change language"],
      ["TERMS_AND_CONDITIONS", "Terms and conditions", "", "Review terms"],
    ],
  },
  {
    title: "Remove access",
    icon: CircleAlert,
    actions: [
      [
        "delete_credential",
        "Saved credential",
        "Make sure you have another way to sign in.",
        "Delete credential",
      ],
      [
        "delete_account",
        "Janus account",
        "Permanently delete your account and lose access to connected apps.",
        "Delete account",
      ],
    ],
  },
] as const;

type Action = (typeof groups)[number]["actions"][number][0];

interface AccountProps {
  disabledReasons: Record<Action, string>;
  credentials: { id: string; type: string; label: string }[];
  plainEmail: string;
}

export default function Account({ disabledReasons, credentials, plainEmail }: AccountProps) {
  const { accountNotice } = usePage().flash;
  const [pending, setPending] = useState<Action | null>(null);
  const [skip, setSkip] = useState<Partial<Record<Action, boolean>>>({});
  const [credentialId, setCredentialId] = useState("");
  const [askingToDelete, setAskingToDelete] = useState(false);
  const [answer, setAnswer] = useState("");
  const [editingEmail, setEditingEmail] = useState(false);
  const emailForm = useForm({ email: plainEmail });
  const emailInput = useRef<HTMLInputElement>(null);
  const deleteAnswer = useRef<HTMLInputElement>(null);
  const selected = credentials.find((item) => item.id === credentialId);
  const answered = answer.trim() === "12";

  useEffect(() => {
    if (editingEmail) emailInput.current?.focus();
  }, [editingEmail]);

  useEffect(() => {
    if (askingToDelete) deleteAnswer.current?.focus();
  }, [askingToDelete]);

  function start(action: Action, confirmed = false) {
    const deleting = action === "delete_account" || action === "delete_credential";
    if (action === "UPDATE_EMAIL") {
      emailForm.setData("email", plainEmail);
      emailForm.clearErrors();
      setEditingEmail(true);
      return;
    }
    if (action === "delete_credential") {
      if (
        !window.confirm(
          `Continue to delete ${selected?.label || selected?.type} in Keycloak? You will no longer be able to sign in with this credential.`,
        )
      ) {
        return;
      }
    }
    if (action === "delete_account" && !confirmed) {
      setAskingToDelete(true);
      setAnswer("");
      return;
    }
    if (action === "delete_account" && !answered) {
      return;
    }
    setPending(action);
    router.post(
      "/account/actions",
      {
        action,
        confirmed: deleting,
        credentialId: action === "delete_credential" ? credentialId : "",
        skipIfExists: skip[action] ?? false,
        answer: action === "delete_account" ? answer.trim() : "",
      },
      {
        onFinish: () => {
          setPending(null);
          setAskingToDelete(false);
          setAnswer("");
        },
      },
    );
  }

  return (
    <Layout>
      <Head title="Account & security" />
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="space-y-1">
          <h1 className="cn-font-heading text-2xl font-semibold tracking-tight">
            Account & security
          </h1>
          <p className="text-muted-foreground text-sm">
            Changes happen in Keycloak. You may be asked to sign in again.
          </p>
        </div>
        {typeof accountNotice === "string" && (
          <p
            role="status"
            className="bg-muted flex items-start gap-2 rounded-lg border p-3 text-sm"
          >
            <Info className="mt-0.5 size-4 shrink-0" />
            {accountNotice}
          </p>
        )}
        <div className="grid gap-5 xl:grid-cols-2">
          {groups.map(({ title, icon: Icon, actions }) => (
            <Card key={title} className="min-w-0 gap-0 pb-0 last:col-span-full">
              <CardHeader className="border-b">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <Icon className="size-5" />
                  {title}
                </h2>
              </CardHeader>
              <CardContent className="divide-y">
                {actions.map(([action, name, description, label]) => {
                  const reason = disabledReasons[action];
                  const destructive = action === "delete_account" || action === "delete_credential";
                  const enabled = reason === "" && (action !== "delete_credential" || selected);
                  return (
                    <div
                      key={action}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <h3 className="text-sm font-medium">{name}</h3>
                        <p
                          id={`${action}-description`}
                          className="text-muted-foreground text-pretty"
                        >
                          {reason || description}
                          {action === "UPDATE_EMAIL" && !reason && plainEmail
                            ? ` Current address: ${plainEmail}.`
                            : ""}
                        </p>
                        {!reason &&
                          (action === "webauthn-register" ||
                            action === "webauthn-register-passwordless") && (
                            <label className="mt-2 flex min-h-8 cursor-pointer items-center gap-2 sm:min-h-6">
                              <Checkbox
                                className="size-5 sm:size-4"
                                aria-label={`Skip if ${name.toLowerCase()} already exists`}
                                checked={skip[action] ?? false}
                                onCheckedChange={(checked) =>
                                  setSkip({ ...skip, [action]: checked })
                                }
                              />
                              Skip if already registered
                            </label>
                          )}
                        {action === "delete_credential" && !reason && (
                          <select
                            aria-label="Credential to delete"
                            className="bg-background mt-2 h-8 w-full max-w-xs rounded-md border px-2"
                            value={credentialId}
                            onChange={(event) => setCredentialId(event.target.value)}
                          >
                            <option value="">Choose a credential</option>
                            {credentials.map(({ id, label, type }) => (
                              <option key={id} value={id}>
                                {label ? `${label} · ` : ""}
                                {type} · {id.slice(-8)}
                              </option>
                            ))}
                          </select>
                        )}
                        {action === "delete_account" && askingToDelete && !reason && (
                          <form
                            className="mt-2 max-w-xs space-y-2"
                            onSubmit={(event) => {
                              event.preventDefault();
                              start("delete_account", true);
                            }}
                          >
                            <p className="text-pretty">
                              Continue to permanently delete your Janus account? Domus will sign you
                              out of this browser even if you cancel in Keycloak.
                            </p>
                            <Label htmlFor="delete-account-answer">What is three times 4?</Label>
                            <div className="flex flex-wrap gap-2">
                              <Input
                                ref={deleteAnswer}
                                id="delete-account-answer"
                                inputMode="numeric"
                                autoComplete="off"
                                value={answer}
                                onChange={(event) => setAnswer(event.target.value)}
                              />
                              <Button
                                type="submit"
                                variant="destructive"
                                disabled={!answered || pending !== null}
                              >
                                Confirm
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                disabled={pending !== null}
                                onClick={() => {
                                  setAskingToDelete(false);
                                  setAnswer("");
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </form>
                        )}
                      </div>
                      {!(action === "delete_account" && askingToDelete) && (
                        <Button
                          type="button"
                          className="disabled:opacity-75"
                          aria-describedby={`${action}-description`}
                          variant={destructive ? "destructive" : "outline"}
                          disabled={!enabled || pending !== null}
                          onClick={() => start(action)}
                        >
                          {pending === action ? "Opening Keycloak…" : label}
                          {action !== "UPDATE_EMAIL" && !destructive && !reason && <ArrowUpRight />}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      {editingEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="email-dialog-title"
            className="bg-card text-card-foreground w-full max-w-md space-y-4 rounded-xl p-4 shadow-lg ring-1 ring-foreground/10"
            onSubmit={(event) => {
              event.preventDefault();
              emailForm.post("/account/email", {
                preserveScroll: true,
                onSuccess: () => setEditingEmail(false),
              });
            }}
          >
            <div className="space-y-1">
              <h2 id="email-dialog-title" className="text-base font-semibold">
                Change email address
              </h2>
              <p className="text-muted-foreground text-pretty">
                This updates the real mailbox for your Janus account. Keycloak keeps a separate
                proxy address for sign-in.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="plain-email">Email address</Label>
              <Input
                ref={emailInput}
                id="plain-email"
                type="email"
                autoComplete="email"
                value={emailForm.data.email}
                onChange={(event) => emailForm.setData("email", event.target.value)}
              />
              {emailForm.errors.email && (
                <p className="text-destructive">{emailForm.errors.email}</p>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={emailForm.processing}
                onClick={() => setEditingEmail(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={emailForm.processing}>
                {emailForm.processing ? "Saving…" : "Save email"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}
