import React from "react";
import { FEATURE_MATRIX } from "../../data/trialPackages";

export default function FeatureMatrixTable() {
  const renderCell = (value: boolean | string) => {
    if (typeof value === "string") {
      return (
        <span className="text-xs sm:text-sm font-semibold text-slate-800">
          {value}
        </span>
      );
    }
    if (value) {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">
          ✓
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-400 font-bold text-xs">
        ✕
      </span>
    );
  };

  return (
    <div className="max-w-5xl mx-auto mt-16">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Perbandingan Paket Komunitas vs Private Course
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Pilih sistem belajar yang paling nyaman untuk putra-putri Anda.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="py-4 px-6 text-sm font-bold text-slate-800">
                Fitur & Fasilitas
              </th>
              <th className="py-4 px-4 text-center text-sm font-bold text-slate-800">
                Komunitas Basic
              </th>
              <th className="py-4 px-4 text-center text-sm font-bold text-blue-700 bg-blue-50/50">
                Komunitas Premium
              </th>
              <th className="py-4 px-4 text-center text-sm font-bold text-slate-800">
                Private (Ke Rumah)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {FEATURE_MATRIX.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3.5 px-6 text-sm text-slate-700 font-medium">
                  {row.feature}
                </td>
                <td className="py-3.5 px-4 text-center">
                  {renderCell(row.komunitasBasic)}
                </td>
                <td className="py-3.5 px-4 text-center bg-blue-50/30">
                  {renderCell(row.komunitasPremium)}
                </td>
                <td className="py-3.5 px-4 text-center">
                  {renderCell(row.privateHome)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}