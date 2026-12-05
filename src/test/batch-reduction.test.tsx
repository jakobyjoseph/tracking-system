import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({
  update: vi.fn(), eq: vi.fn(), neq: vi.fn(), in: vi.fn(), from: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: calls.from } }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
import { useReduceBatchMothers } from "@/lib/data";

describe("reducing batch mother counts", () => {
  it("ends only selected active mothers in the chosen batch without deleting history", async () => {
    const chain = { update: calls.update, eq: calls.eq, neq: calls.neq, in: calls.in };
    calls.from.mockReturnValue(chain);
    calls.update.mockReturnValue(chain);
    calls.eq.mockReturnValue(chain);
    calls.neq.mockReturnValue(chain);
    calls.in.mockResolvedValue({ error: null });
    const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useReduceBatchMothers(), { wrapper });
    await act(async () => { await result.current.mutateAsync({ batch: 246, ids: ["chosen-mother"], date: "2026-12-05" }); });
    expect(calls.from).toHaveBeenCalledWith("mothers");
    expect(calls.update).toHaveBeenCalledWith({ stage: "ended", ended_date: "2026-12-05", end_reason: "Reduced batch mother count" });
    expect(calls.eq).toHaveBeenCalledWith("source_batch", 246);
    expect(calls.neq).toHaveBeenCalledWith("stage", "ended");
    expect(calls.in).toHaveBeenCalledWith("id", ["chosen-mother"]);
  });
});