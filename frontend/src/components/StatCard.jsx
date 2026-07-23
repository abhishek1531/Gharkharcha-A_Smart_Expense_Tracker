import React from "react";

const StatCard = ({ label, value, icon: Icon, accent = "text-primary-600" }) => {
  return (
    <div className="card flex items-center gap-4">
      {Icon && (
        <div className={`w-11 h-11 rounded-lg bg-primary-50 dark:bg-primary-950 flex items-center justify-center ${accent}`}>
          <Icon size={20} />
        </div>
      )}
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-xl font-semibold text-gray-800 dark:text-gray-100">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
