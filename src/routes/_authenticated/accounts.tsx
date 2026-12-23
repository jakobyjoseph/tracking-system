import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Empty, Loading, PageHeader } from "@/components/app/ui-bits";
import {
  createManagedAccount,
  deleteManagedAccount,
  getManagedAccounts,
  isAccountMaster,
} from "@/lib/account-admin.functions";

export const Route = createFileRoute("/_authenticated/accounts")({
  head: () => ({
    meta: [
      { title: "Accounts · Mother Rotation" },
      { name: "description", content: "Manage team accounts." },
    ],
  }),
  component: AccountsPage,
});

type CreatedCredentials = { email: string; password: string };

function AccountsPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState<CreatedCredentials | null>(null);
  const master = useQuery({ queryKey: ["is-account-master"], queryFn: () => isAccountMaster() });
  const accounts = useQuery({
    queryKey: ["managed-accounts"],
    queryFn: () => getManagedAccounts(),
    enabled: master.data === true,
  });
  const create = useMutation({
    mutationFn: () => createManagedAccount({ data: { email, displayName, password } }),
    onSuccess: async () => {
      setCreatedCredentials({ email: email.trim(), password });
      setEmail("");
      setDisplayName("");
      setPassword("");
      await queryClient.invalidateQueries({ queryKey: ["managed-accounts"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
      toast.success("Account created.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: (userId: string) => deleteManagedAccount({ data: { userId } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["managed-accounts"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
      toast.success("Account deleted.");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (master.isLoading) return <Loading />;
  if (master.isError) return <p className="text-sm text-destructive">{master.error.message}</p>;
  if (!master.data) return <Empty>Only the configured master account can manage accounts.</Empty>;
  if (accounts.isLoading) return <Loading />;
  if (accounts.isError) return <p className="text-sm text-destructive">{accounts.error.message}</p>;

  return (
    <div className="grid gap-6">
      <PageHeader title="Accounts" sub="Create teammate accounts and remove access when needed." />
      <form
        className="grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault();
          setCreatedCredentials(null);
          await create.mutateAsync();
        }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="account-name">Name</Label>
          <Input
            id="account-name"
            autoComplete="name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
            maxLength={100}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="account-email">Email</Label>
          <Input
            id="account-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={254}
          />
        </div>
        <div className="grid gap-1.5 md:col-span-2">
          <Label htmlFor="account-password">Temporary password</Label>
          <Input
            id="account-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={12}
            maxLength={128}
          />
          <p className="text-xs text-muted-foreground">
            Share this password directly with the teammate. The app will not email it.
          </p>
        </div>
        <Button type="submit" className="md:col-span-2" disabled={create.isPending}>
          {create.isPending ? "Creating..." : "Create account"}
        </Button>
      </form>

      {createdCredentials && (
        <div className="grid gap-2 rounded-lg border border-primary/40 bg-card p-4">
          <p className="text-sm font-semibold">Account created for {createdCredentials.email}</p>
          <p className="text-sm text-muted-foreground">
            Share this temporary password with the teammate through a private channel.
          </p>
          <Input
            aria-label="Temporary password to share"
            readOnly
            value={createdCredentials.password}
            onFocus={(event) => event.target.select()}
          />
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() => setCreatedCredentials(null)}
          >
            Hide password
          </Button>
        </div>
      )}

      {!accounts.data?.length ? (
        <Empty>No accounts found.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Created</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {accounts.data.map((account) => (
                <tr key={account.id} className="border-t">
                  <td className="p-3">{account.displayName || "—"}</td>
                  <td className="p-3">{account.email || "—"}</td>
                  <td className="p-3">{new Date(account.createdAt).toLocaleDateString()}</td>
                  <td className="p-3">
                    {account.id === user.id ? (
                      <span className="text-xs text-muted-foreground">Master</span>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={remove.isPending}
                        onClick={() => {
                          if (
                            window.confirm(`Permanently delete ${account.email || "this account"}?`)
                          ) {
                            remove.mutate(account.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" /> Delete
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
