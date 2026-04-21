"use client";

import * as React from "react";
import {
  Calculator,
  Calendar,
  CreditCard,
  Settings,
  Smile,
  User,
  Search,
  LayoutDashboard,
  Users,
  Video,
  FileText
} from "lucide-react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "cmdk";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const CommandShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn(
        "ml-auto text-xs tracking-widest text-slate-500",
        className
      )}
      {...props}
    />
  )
}
CommandShortcut.displayName = "CommandShortcut"

export function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-400 bg-slate-800/50 hover:bg-slate-800 hover:text-white border border-slate-700/50 rounded-lg transition-all"
      >
        <span className="text-xs">Search...</span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-slate-700 bg-slate-800 px-1.5 font-mono text-[10px] font-medium text-slate-400 opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#0f172a] border border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center border-b border-slate-800 px-3" cmdk-input-wrapper="">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50 text-slate-400" />
              <CommandInput
                placeholder="Type a command or search..."
                className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-slate-500 text-white disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <CommandList className="max-h-[300px] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              <CommandEmpty className="py-6 text-center text-sm text-slate-500">No results found.</CommandEmpty>

              <CommandGroup heading="Navigation" className="text-xs font-medium text-slate-500 px-2 py-1.5">
                <CommandItem onSelect={() => runCommand(() => router.push("/"))} className="flex items-center gap-2 px-2 py-2 text-sm text-slate-300 rounded-lg hover:bg-primary/90/20 hover:text-primary-foreground cursor-pointer aria-selected:bg-indigo-600/20 aria-selected:text-primary-foreground">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  <span>Dashboard</span>
                </CommandItem>
                <CommandItem onSelect={() => runCommand(() => router.push("/people"))} className="flex items-center gap-2 px-2 py-2 text-sm text-slate-300 rounded-lg hover:bg-primary/90/20 hover:text-primary-foreground cursor-pointer aria-selected:bg-indigo-600/20 aria-selected:text-primary-foreground">
                  <Users className="mr-2 h-4 w-4" />
                  <span>People & Members</span>
                </CommandItem>
                <CommandItem onSelect={() => runCommand(() => router.push("/finance"))} className="flex items-center gap-2 px-2 py-2 text-sm text-slate-300 rounded-lg hover:bg-primary/90/20 hover:text-primary-foreground cursor-pointer aria-selected:bg-indigo-600/20 aria-selected:text-primary-foreground">
                  <CreditCard className="mr-2 h-4 w-4" />
                  <span>Finance & Giving</span>
                </CommandItem>
                <CommandItem onSelect={() => runCommand(() => router.push("/events"))} className="flex items-center gap-2 px-2 py-2 text-sm text-slate-300 rounded-lg hover:bg-primary/90/20 hover:text-primary-foreground cursor-pointer aria-selected:bg-indigo-600/20 aria-selected:text-primary-foreground">
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>Calendar</span>
                </CommandItem>
                <CommandItem onSelect={() => runCommand(() => router.push("/media"))} className="flex items-center gap-2 px-2 py-2 text-sm text-slate-300 rounded-lg hover:bg-primary/90/20 hover:text-primary-foreground cursor-pointer aria-selected:bg-indigo-600/20 aria-selected:text-primary-foreground">
                  <Video className="mr-2 h-4 w-4" />
                  <span>Media Center</span>
                </CommandItem>
              </CommandGroup>

              <CommandSeparator className="my-1.5 h-px bg-slate-800" />

              <CommandGroup heading="Quick Actions" className="text-xs font-medium text-slate-500 px-2 py-1.5">
                <CommandItem className="flex items-center gap-2 px-2 py-2 text-sm text-slate-300 rounded-lg hover:bg-primary/90/20 hover:text-primary-foreground cursor-pointer aria-selected:bg-indigo-600/20 aria-selected:text-primary-foreground">
                  <User className="mr-2 h-4 w-4" />
                  <span>Register New Member</span>
                  <CommandShortcut className="ml-auto text-xs tracking-widest text-slate-500">⌘N</CommandShortcut>
                </CommandItem>
                <CommandItem className="flex items-center gap-2 px-2 py-2 text-sm text-slate-300 rounded-lg hover:bg-primary/90/20 hover:text-primary-foreground cursor-pointer aria-selected:bg-indigo-600/20 aria-selected:text-primary-foreground">
                  <FileText className="mr-2 h-4 w-4" />
                  <span>Create Service Report</span>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </div>
        </div>
      </CommandDialog>
    </>
  );
}
