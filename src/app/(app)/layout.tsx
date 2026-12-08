import { AppShell } from "@/components/home/app-shell"

/** The chat app's pages (home and submit) share one sidebar and one set of chats, so both survive moving between them. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>
}
