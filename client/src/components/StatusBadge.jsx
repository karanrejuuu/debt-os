const colors = {
  ptp: 'bg-indigo-100 text-indigo-700',
  paid: 'bg-green-100 text-green-700',
  rtp: 'bg-red-100 text-red-700',
  not_reachable: 'bg-gray-100 text-gray-600',
  dispute: 'bg-orange-100 text-orange-700',
  other: 'bg-yellow-100 text-yellow-700',
  uncontacted: 'bg-blue-100 text-blue-700',
};

const labels = {
  ptp: 'PTP',
  paid: 'Paid',
  rtp: 'RTP',
  not_reachable: 'Not Reachable',
  dispute: 'Dispute',
  other: 'Other',
  uncontacted: 'Uncontacted',
};

export default function StatusBadge({ status }) {
  const key = (status || 'uncontacted').toLowerCase().replace(/ /g, '_');
  const cls = colors[key] || colors.uncontacted;
  const label = labels[key] || status || 'Unknown';

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}
