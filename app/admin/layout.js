import AdminNav from '@/components/AdminNav';

export const metadata = { title: 'Admin – Results' };

export default function AdminLayout({ children }) {
  return (
    <div className="admin-body">
      <AdminNav />
      <div className="container-xl py-4">{children}</div>
    </div>
  );
}
