export default function StatCard({ title, value }) {
  return (
    <div className="bg-white border rounded p-4">
      <p className="text-xs text-slate-500">{title}</p>
      <p className="text-xl font-semibold mt-2">{value}</p>
    </div>
  );
}