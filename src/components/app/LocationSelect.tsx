import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAddLocation, useLocations } from "@/lib/data";
import { customLocationValue } from "@/lib/location-rules";

export function LocationSelect({ id, value, onChange, className, filter = false }: { id: string; value: string; onChange: (value: string) => void; className?: string; filter?: boolean }) {
  const { options, isLoading, isError } = useLocations();
  const add = useAddLocation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const known = options.some((l) => l.value === value) || (filter && value === "all");

  async function save() {
    if (add.isPending || !name.trim()) return;
    try {
      const row = await add.mutateAsync(name);
      onChange(customLocationValue(row.id));
      setOpen(false);
      setName("");
    } catch { /* Keep the name for retry; the mutation displays the error. */ }
  }

  return (
    <>
      <select id={id} aria-label="Location" className={className} value={value} onChange={(e) => {
        if (e.target.value === "__add_location") { setName(""); setOpen(true); }
        else onChange(e.target.value);
      }}>
        {filter && <option value="all">All locations</option>}
        {!known && <option value={value}>{value}</option>}
        {options.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        <option value="__add_location" disabled={isLoading || isError}>+ Add location</option>
      </select>
      <Dialog open={open} onOpenChange={(v) => { if (!add.isPending) setOpen(v); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add location</DialogTitle><DialogDescription>Shared with the whole team.</DialogDescription></DialogHeader>
          <div className="grid gap-2"><Label htmlFor={`${id}-name`}>Location name</Label><Input id={`${id}-name`} value={name} maxLength={80} autoFocus disabled={add.isPending} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void save(); } }} /></div>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={add.isPending} onClick={() => setOpen(false)}>Cancel</Button><Button type="button" disabled={add.isPending || !name.trim()} onClick={save}>{add.isPending ? "Saving…" : "Add location"}</Button></div>
        </DialogContent>
      </Dialog>
    </>
  );
}