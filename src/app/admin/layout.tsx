import { SOSNotificationCenter } from "@/components/admin/sos-notification-center";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SOSNotificationCenter />
      {children}
    </>
  );
}
