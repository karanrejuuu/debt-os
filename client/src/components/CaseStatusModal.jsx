import { useState } from "react";

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function CaseStatusModal({ open, onClose, onSubmit }) {
  const [status, setStatus] = useState("ptp");
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const requiresDateAmount = ["ptp", "paid"].includes(status);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onSubmit({ status, date, amount, notes });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed bottom-0 left-0 right-0 md:bottom-auto md:left-1/2 md:-translate-x-1/2 md:top-1/2 md:-translate-y-1/2 w-full md:w-full md:max-w-md z-50">
        <div className="bg-[#111111] border border-white/[0.08] rounded-t-2xl md:rounded-xl p-6 space-y-4 md:shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Update Status</h3>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-white p-1 rounded hover:bg-white/[0.06]"
            >
              <Icon d="M6 18L18 6M6 6l12 12" size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-4">
            {/* Status Select */}
            <div>
              <label className="block text-xs text-zinc-600 font-medium mb-2">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2.5 text-sm text-white focus:border-indigo-500/50"
              >
                <option value="ptp">PTP (Promise To Pay)</option>
                <option value="paid">Paid</option>
                <option value="rtp">RTP (Request To Pay)</option>
                <option value="not_reachable">Not Reachable</option>
                <option value="dispute">Dispute</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Conditional Fields */}
            {requiresDateAmount ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-600 font-medium mb-2">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-600 font-medium mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500/50"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs text-zinc-600 font-medium mb-2">Notes (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Add any additional notes…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500/50 resize-none"
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 justify-end pt-2">
            <button
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 text-sm font-medium text-zinc-400 hover:text-white border border-white/[0.08] rounded-lg hover:bg-white/[0.04] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-4 py-2.5 text-sm font-medium bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-lg flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Icon d="M5 13l4 4L19 7" size={16} />
                  Update
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}