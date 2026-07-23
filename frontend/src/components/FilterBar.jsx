import React from "react";
import { useTranslation } from "react-i18next";
import { FiSearch } from "react-icons/fi";
import { DEFAULT_CATEGORIES } from "../constants/categories";
import { translateCategory } from "../utils/translateOptions";

const FilterBar = ({ filters, onChange }) => {
  const { t } = useTranslation();

  const handleInput = (e) => {
    onChange({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      
      <div className="relative lg:col-span-2">
        <FiSearch
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
          size={18}
        />

        <input
          type="text"
          name="search"
          placeholder={t("filters.searchPlaceholder")}
          value={filters.search}
          onChange={handleInput}
          className="input-field !pl-12"
        />
      </div>

      <select
        name="category"
        value={filters.category}
        onChange={handleInput}
        className="input-field"
      >
        <option value="">{t("filters.allCategories")}</option>

        {DEFAULT_CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {translateCategory(t, cat)}
          </option>
        ))}
      </select>

      <input
        type="month"
        name="month"
        value={filters.month}
        onChange={handleInput}
        className="input-field"
      />

      <select
        name="sort"
        value={filters.sort}
        onChange={handleInput}
        className="input-field"
      >
        <option value="latest">{t("filters.sortLatest")}</option>
        <option value="oldest">{t("filters.sortOldest")}</option>
        <option value="highest">{t("filters.sortHighest")}</option>
        <option value="lowest">{t("filters.sortLowest")}</option>
      </select>

    </div>
  );
};

export default FilterBar;