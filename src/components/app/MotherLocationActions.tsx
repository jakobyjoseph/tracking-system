import { ArrowRightLeft, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { locationLabel, useWrite, type Mother } from "@/lib/data";
import { nextLocations, POTTED_LOCATIONS } from "@/lib/location-rules";
import { today } from "@/lib/schedule";

export function MotherLocationActions({ mother }: { mother: Mother }) {
  const move = useWrite("mothers", "update", "Mother moved");
  const pot = useWrite("mothers", "update", "Mother marked potted");
  const destinations = nextLocations(mother.location);
  const busy = move.isPending || pot.isPending;
  if (mother.stage === "ended") return null;
  return (
    <>
      {destinations.length > 0 && <DropdownMenu>
        <DropdownMenuTrigger asChild><Button size="sm" variant="outline" disabled={busy}><ArrowRightLeft />Move<ChevronDown /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="start">{destinations.map((location) => <DropdownMenuItem key={location} onSelect={() => {
          if (nextLocations(mother.location).includes(location)) move.mutate({ id: mother.id, values: { location } });
        }}>{locationLabel(location)}</DropdownMenuItem>)}</DropdownMenuContent>
      </DropdownMenu>}
      {mother.stage === "cube" && <DropdownMenu>
        <DropdownMenuTrigger asChild><Button size="sm" disabled={busy}>Mark potted today<ChevronDown /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="start">{POTTED_LOCATIONS.map((location) => <DropdownMenuItem key={location} onSelect={() => pot.mutate({ id: mother.id, values: { stage: "potted", potted_date: today(), location } })}>{locationLabel(location)}</DropdownMenuItem>)}</DropdownMenuContent>
      </DropdownMenu>}
    </>
  );
}