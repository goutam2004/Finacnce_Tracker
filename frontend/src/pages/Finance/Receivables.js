import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../../App";

const Receivables = () => {
  const [receivables, setReceivables] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [wallets, setWallets] = useState([]);
  const [personName, setPersonName] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [walletId, setWalletId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [selectedReceivable, setSelectedReceivable] = useState(null);
  const [receiveAmount, setReceiveAmount] = useState("");
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewReceivable, setViewReceivable] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingReceivable, setEditingReceivable] = useState(null);

  const fetchReceivables = async () => {
    try {
      const response = await axios.get(`${API}/receivables`);
      setReceivables(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchWallets = async () => {
    try {
      const response = await axios.get(`${API}/wallets`);
      setWallets(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddReceivable = async () => {
    try {
      await axios.post(`${API}/receivables`, {
        person_name: personName,
        phone,
        description,
        total_amount: Number(amount),
        wallet_id: walletId,
        due_date: dueDate,
        notes,
      });

      // Close modal
      setShowModal(false);

      // Clear form
      setPersonName("");
      setPhone("");
      setDescription("");
      setAmount("");
      setWalletId("");
      setDueDate("");
      setNotes("");

      // Refresh table
      fetchReceivables();
    } catch (error) {
      console.error(error);

      alert(error.response?.data?.detail || "Failed to add receivable");
    }
  };

  const handleReceivePayment = async () => {
    try {
      await axios.post(`${API}/receivables/${selectedReceivable.id}/receive`, {
        amount: Number(receiveAmount),
      });

      setShowReceiveModal(false);

      setSelectedReceivable(null);

      setReceiveAmount("");

      fetchReceivables();
    } catch (error) {
      console.error(error);

      alert(error.response?.data?.detail || "Payment failed");
    }
  };

  const handleUpdateReceivable = async () => {
    try {
      await axios.put(`${API}/receivables/${editingReceivable.id}`, {
        person_name: personName,
        phone,
        description,
        total_amount: Number(amount),
        wallet_id: walletId,
        due_date: dueDate,
        notes,
      });

      // Close modal
      setShowEditModal(false);

      // Reset editing state
      setEditingReceivable(null);

      // Clear form
      setPersonName("");
      setPhone("");
      setDescription("");
      setAmount("");
      setWalletId("");
      setDueDate("");
      setNotes("");

      // Refresh list
      fetchReceivables();
    } catch (error) {
      console.error(error);

      alert(error.response?.data?.detail || "Update failed");
    }
  };

  const handleDeleteReceivable = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this receivable?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API}/receivables/${id}`);

      fetchReceivables();
    } catch (error) {
      console.error(error);

      alert(error.response?.data?.detail || "Delete failed");
    }
  };

  useEffect(() => {
    fetchReceivables();
    fetchWallets();
  }, []);

  const totalReceivable = receivables.reduce(
    (sum, item) => sum + item.remaining_amount,
    0,
  );

  const pendingCount = receivables.filter((r) => r.status === "Pending").length;

  const partialCount = receivables.filter((r) => r.status === "Partial").length;

  const paidCount = receivables.filter((r) => r.status === "Paid").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow">
        <div className="border-b px-6 py-5">
          <h2 className="text-2xl font-semibold">Receivables</h2>

          <p className="text-[#5C665D] mt-1">
            Track money that others owe you.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid md:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-[#5C665D]">Total Outstanding</p>

          <h2 className="text-3xl font-bold mt-2 text-blue-600">
            ₹{totalReceivable.toLocaleString()}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-[#5C665D]">Pending</p>

          <h2 className="text-3xl font-bold mt-2 text-orange-500">
            {pendingCount}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-[#5C665D]">Partial</p>

          <h2 className="text-3xl font-bold mt-2 text-yellow-500">
            {partialCount}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-[#5C665D]">Paid</p>

          <h2 className="text-3xl font-bold mt-2 text-green-600">
            {paidCount}
          </h2>
        </div>
      </div>

      {/* Table Container */}

      <div className="bg-white rounded-2xl shadow">
        <div className="border-b px-6 py-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Receivable List</h2>

          <button
            onClick={() => setShowModal(true)}
            className="bg-[#2B5A41] hover:bg-[#224A35] text-white px-5 py-3 rounded-xl"
          >
            + Add Receivable
          </button>
        </div>

        {receivables.length === 0 ? (
          <div className="p-10 text-center text-[#5C665D]">
            No receivables added yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-[#5C665D]">
                  <th className="px-6 py-4">Person</th>
                  <th>Description</th>
                  <th>Total</th>
                  <th>Received</th>
                  <th>Remaining</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {receivables.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-[#F7F8F6]">
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-semibold">{item.person_name}</p>

                        <p className="text-sm text-gray-500">
                          {item.phone || "-"}
                        </p>
                      </div>
                    </td>

                    <td>{item.description || "-"}</td>

                    <td className="font-semibold">
                      ₹{item.total_amount.toLocaleString()}
                    </td>

                    <td className="text-green-600 font-semibold">
                      ₹{item.received_amount.toLocaleString()}
                    </td>

                    <td className="text-orange-600 font-semibold">
                      ₹{item.remaining_amount.toLocaleString()}
                    </td>

                    <td>
                      {item.due_date
                        ? new Date(item.due_date).toLocaleDateString()
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium
                  ${
                    item.status === "Paid"
                      ? "bg-green-100 text-green-700"
                      : item.status === "Partial"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                  }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="flex justify-center gap-3">
                        {/* View */}
                        <button
                          onClick={() => {
                            setViewReceivable(item);
                            setShowViewModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          👁
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => {
                            setEditingReceivable(item);

                            setPersonName(item.person_name);
                            setPhone(item.phone);
                            setDescription(item.description);
                            setAmount(item.total_amount);
                            setWalletId(item.wallet_id);
                            setDueDate(
                              item.due_date
                                ? item.due_date.substring(0, 10)
                                : "",
                            );
                            setNotes(item.notes);

                            setShowEditModal(true);
                          }}
                          className="text-[#2B5A41] hover:text-[#224A35]"
                        >
                          ✏
                        </button>

                        {/* Receive Payment */}
                        <button
                          onClick={() => {
                            setSelectedReceivable(item);
                            setReceiveAmount(item.remaining_amount);
                            setShowReceiveModal(true);
                          }}
                          className="text-green-600 hover:text-green-700"
                        >
                          💰
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDeleteReceivable(item.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          🗑
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-6 shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#1A1D1A]">
                Edit Receivable
              </h2>

              <button
                onClick={() => {
                  setShowEditModal(false);

                  setEditingReceivable(null);

                  setPersonName("");
                  setPhone("");
                  setDescription("");
                  setAmount("");
                  setWalletId("");
                  setDueDate("");
                  setNotes("");
                }}
                className="text-gray-500 hover:text-black text-xl"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <div className="grid grid-cols-2 gap-5">
              {/* Person Name */}
              <div>
                <label className="block text-sm font-medium">
                  Person Name *
                </label>

                <input
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="Rahul Sharma"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium">Phone</label>

                <input
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="98******10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium">Amount *</label>

                <input
                  type="number"
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium">Due Date</label>

                <input
                  type="date"
                  className="w-full mt-2 border rounded-xl p-3"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              {/* Wallet */}
              <div className="col-span-2">
                <label className="block text-sm font-medium">
                  Receive Into Wallet *
                </label>

                <select
                  className="w-full mt-2 border rounded-xl p-3"
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                >
                  <option value="">Select Wallet</option>

                  {wallets.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {wallet.name} • ₹{wallet.balance.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div className="col-span-2">
                <label className="block text-sm font-medium">Description</label>

                <input
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="Loan for laptop"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Notes */}
              <div className="col-span-2">
                <label className="block text-sm font-medium">Notes</label>

                <textarea
                  rows={2}
                  className="w-full mt-2 border rounded-xl p-3 resize-none"
                  placeholder="Additional details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* Buttons */}
              <div className="col-span-2 flex justify-end gap-3 mt-2">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-5 py-3 rounded-xl border border-gray-300 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>

                <button
                  onClick={handleUpdateReceivable}
                  className="px-6 py-3 rounded-xl bg-[#2B5A41] hover:bg-[#224A35] text-white font-semibold transition"
                >
                  Update Receivable
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-6 shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#1A1D1A]">
                Add Receivable
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-black text-xl"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <div className="grid grid-cols-2 gap-5">
              {/* Person Name */}
              <div>
                <label className="block text-sm font-medium">
                  Person Name *
                </label>

                <input
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="Rahul Sharma"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium">Phone</label>

                <input
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="98******10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium">Amount *</label>

                <input
                  type="number"
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium">Due Date</label>

                <input
                  type="date"
                  className="w-full mt-2 border rounded-xl p-3"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              {/* Wallet */}
              <div className="col-span-2">
                <label className="block text-sm font-medium">
                  Receive Into Wallet *
                </label>

                <select
                  className="w-full mt-2 border rounded-xl p-3"
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                >
                  <option value="">Select Wallet</option>

                  {wallets.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {wallet.name} • ₹{wallet.balance.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div className="col-span-2">
                <label className="block text-sm font-medium">Description</label>

                <input
                  className="w-full mt-2 border rounded-xl p-3"
                  placeholder="Loan for laptop"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Notes */}
              <div className="col-span-2">
                <label className="block text-sm font-medium">Notes</label>

                <textarea
                  rows={2}
                  className="w-full mt-2 border rounded-xl p-3 resize-none"
                  placeholder="Additional details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* Buttons */}
              <div className="col-span-2 flex justify-end gap-3 mt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 rounded-xl border border-gray-300 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>

                <button
                  onClick={handleAddReceivable}
                  className="px-6 py-3 rounded-xl bg-[#2B5A41] hover:bg-[#224A35] text-white font-semibold transition"
                >
                  Save Receivable
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReceiveModal && selectedReceivable && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-md p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Receive Payment</h2>

              <button onClick={() => setShowReceiveModal(false)}>✕</button>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-sm text-[#5C665D]">Person</p>

                <h3 className="font-semibold">
                  {selectedReceivable.person_name}
                </h3>
              </div>

              <div>
                <p className="text-sm text-[#5C665D]">Remaining Amount</p>

                <h2 className="text-3xl font-bold text-[#2B5A41]">
                  ₹{selectedReceivable.remaining_amount.toLocaleString()}
                </h2>
              </div>

              <div>
                <label className="font-medium">Receive Amount</label>

                <input
                  type="number"
                  className="w-full mt-2 border rounded-xl p-3"
                  value={receiveAmount}
                  onChange={(e) => setReceiveAmount(e.target.value)}
                />
              </div>

              <button
                onClick={handleReceivePayment}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl"
              >
                Receive Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {showViewModal && viewReceivable && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-lg p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Receivable Details</h2>

              <button onClick={() => setShowViewModal(false)}>✕</button>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-sm text-[#5C665D]">Person</p>
                <h3 className="font-semibold">{viewReceivable.person_name}</h3>
              </div>

              <div>
                <p className="text-sm text-[#5C665D]">Phone</p>
                <h3>{viewReceivable.phone || "-"}</h3>
              </div>

              <div>
                <p className="text-sm text-[#5C665D]">Description</p>
                <h3>{viewReceivable.description || "-"}</h3>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-[#5C665D]">Total</p>

                  <h3 className="font-bold">
                    ₹{viewReceivable.total_amount.toLocaleString()}
                  </h3>
                </div>

                <div>
                  <p className="text-sm text-[#5C665D]">Received</p>

                  <h3 className="text-green-600 font-bold">
                    ₹{viewReceivable.received_amount.toLocaleString()}
                  </h3>
                </div>

                <div>
                  <p className="text-sm text-[#5C665D]">Remaining</p>

                  <h3 className="text-orange-600 font-bold">
                    ₹{viewReceivable.remaining_amount.toLocaleString()}
                  </h3>
                </div>
              </div>

              <div>
                <p className="text-sm text-[#5C665D]">Status</p>

                <span className="px-3 py-1 rounded-full bg-[#E8ECE9]">
                  {viewReceivable.status}
                </span>
              </div>

              <div>
                <p className="text-sm text-[#5C665D]">Due Date</p>

                <h3>
                  {viewReceivable.due_date
                    ? new Date(viewReceivable.due_date).toLocaleDateString()
                    : "-"}
                </h3>
              </div>

              <div>
                <p className="text-sm text-[#5C665D]">Notes</p>

                <div className="bg-[#F7F8F6] rounded-xl p-4">
                  {viewReceivable.notes || "-"}
                </div>
              </div>

              <button
                onClick={() => setShowViewModal(false)}
                className="w-full bg-[#2B5A41] text-white py-3 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Receivables;
