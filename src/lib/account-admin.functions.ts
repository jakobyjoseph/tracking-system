import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const createAccountInput = z.object({
  email: z.string().trim().email().max(254),
  displayName: z.string().trim().min(1).max(100),
  password: z.string().min(12).max(128),
});

const deleteAccountInput = z.object({
  userId: z.string().uuid(),
});

function configuredMasterUserId(): string | null {
  const value = process.env["MASTER_ACCOUNT_USER_ID"]?.trim();
  if (!value) return null;

  const parsed = z.string().uuid().safeParse(value);
  if (!parsed.success) {
    throw new Error("MASTER_ACCOUNT_USER_ID must be the master account's Supabase user ID.");
  }
  return parsed.data.toLowerCase();
}

function isMasterUser(userId: string): boolean {
  const masterUserId = configuredMasterUserId();
  return Boolean(masterUserId && userId.toLowerCase() === masterUserId);
}

function requireMasterUser(userId: string): void {
  const masterUserId = configuredMasterUserId();
  if (!masterUserId) {
    throw new Error(
      "Account management is not configured. Set MASTER_ACCOUNT_USER_ID in Lovable Cloud.",
    );
  }
  if (userId.toLowerCase() !== masterUserId) {
    throw new Error("Only the master account can manage accounts.");
  }
}

export const isAccountMaster = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(({ context }) => isMasterUser(context.userId));

export const getManagedAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    requireMasterUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const users = [];
    for (let page = 1; ; page += 1) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 100 });
      if (error) throw new Error(`Couldn't load accounts: ${error.message}`);
      users.push(...data.users);
      if (data.users.length < 100) break;
    }

    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from("profiles")
      .select("id, display_name");
    if (profilesError) throw new Error(`Couldn't load account profiles: ${profilesError.message}`);

    const names = new Map(profiles.map((profile) => [profile.id, profile.display_name]));
    return users.map((user) => ({
      id: user.id,
      email: user.email ?? "",
      displayName:
        names.get(user.id) ??
        (typeof user.user_metadata["full_name"] === "string"
          ? user.user_metadata["full_name"]
          : ""),
      createdAt: user.created_at,
    }));
  });

export const createManagedAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(createAccountInput)
  .handler(async ({ context, data }) => {
    requireMasterUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.toLowerCase();

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.displayName, require_password_change: true },
    });
    if (error) throw new Error(`Couldn't create account: ${error.message}`);

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert({ id: created.user.id, display_name: data.displayName });
    if (profileError) {
      const { error: cleanupError } = await supabaseAdmin.auth.admin.deleteUser(created.user.id);
      if (cleanupError) {
        throw new Error(
          `The account was created, but its profile could not be saved or rolled back: ${profileError.message}; ${cleanupError.message}`,
        );
      }
      throw new Error(`Couldn't save the account profile: ${profileError.message}`);
    }

    return { id: created.user.id };
  });

export const deleteManagedAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(deleteAccountInput)
  .handler(async ({ context, data }) => {
    requireMasterUser(context.userId);
    if (data.userId === context.userId) {
      throw new Error("The master account cannot delete itself.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error(`Couldn't delete account: ${error.message}`);
  });
