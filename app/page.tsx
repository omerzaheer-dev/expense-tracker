"use client";

import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

type Transaction = {
  id: string;
  text: string;
  amount: number;
  createdAt: string;
};

const STORAGE_KEY = "expense_tracker_transactions_v1";

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const raw =
        typeof window !== "undefined"
          ? localStorage.getItem(STORAGE_KEY)
          : null;
      return raw ? (JSON.parse(raw) as Transaction[]) : [];
    } catch (e) {
      return [];
    }
  });
  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");

  // persist to localStorage whenever transactions change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (e) {
      // ignore write errors
    }
  }, [transactions]);

  const createId = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !amount) return;

    const parsed = Number(amount);
    if (Number.isNaN(parsed)) return;

    const newTx: Transaction = {
      id: createId(),
      text: text.trim(),
      amount: parsed,
      createdAt: new Date().toISOString(),
    };

    // add to top
    setTransactions((prev) => [newTx, ...prev]);
    setText("");
    setAmount("");
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const balance = transactions.reduce((acc, t) => acc + Number(t.amount), 0);
  const income = transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto p-6">
        <h1 className="text-3xl font-bold text-center mb-8">Expense Tracker</h1>

        <div className="mb-6">
          <h4 className="text-lg font-medium mb-2 uppercase tracking-wide">
            Your Balance
          </h4>
          <h1 className="text-3xl font-bold">${balance.toFixed(2)}</h1>
        </div>

        <div className="bg-white shadow rounded p-6 mb-6 flex justify-around">
          <div>
            <h4 className="text-sm font-medium mb-2 uppercase tracking-wide">
              Income
            </h4>
            <p className="text-xl font-semibold text-green-600">
              +${income.toFixed(2)}
            </p>
          </div>
          <div className="border-l border-gray-300"></div>
          <div>
            <h4 className="text-sm font-medium mb-2 uppercase tracking-wide">
              Expense
            </h4>
            <p className="text-xl font-semibold text-red-600">
              -${Math.abs(expense).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-bold mb-4 pb-2 border-b-2 border-gray-300">
            History
          </h3>
          <ul className="space-y-2">
            {transactions.length === 0 && (
              <li className="text-center text-gray-500">
                No transactions yet — add one below.
              </li>
            )}

            {transactions.map((transaction) => (
              <li
                key={transaction.id}
                className={`bg-white shadow rounded p-3 flex justify-between items-center border-r-4 ${
                  transaction.amount > 0 ? "border-green-500" : "border-red-500"
                }`}
              >
                <div className="flex-1">
                  <div className="font-medium">{transaction.text}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(transaction.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center">
                  <span className="font-semibold mr-3">
                    {transaction.amount > 0 ? "+" : ""}$
                    {transaction.amount.toFixed(2)}
                  </span>
                  <button
                    onClick={() => deleteTransaction(transaction.id)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xl font-bold mb-4 pb-2 border-b-2 border-gray-300">
            Add new transaction
          </h3>
          <form onSubmit={addTransaction}>
            <div className="mb-4">
              <label htmlFor="text" className="block text-sm font-medium mb-2">
                Text
              </label>
              <input
                type="text"
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text..."
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="amount"
                className="block text-sm font-medium mb-2"
              >
                Amount
                <br />
                <span className="text-xs font-normal text-gray-600">
                  (negative - expense, positive - income)
                </span>
              </label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount..."
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded transition-colors"
            >
              Add transaction
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
