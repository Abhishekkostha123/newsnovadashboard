import Sidebar from "@/components/Sidebar";

export const metadata = {
  title: "Dashboard — NewsNova",
};

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <Sidebar />
      <main className="ml-64 p-6 lg:p-8">{children}</main>
    </div>
  );
}
