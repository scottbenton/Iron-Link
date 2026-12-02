import { useTranslation } from "react-i18next";

import { SearchField } from "ui/components/SearchField";

export interface WorldEntrySearchProps {
  categoryName: string;
  value: string;
  onChange: (value: string) => void;
}

// Filters a category's entries by name and subtitle.
export function WorldEntrySearch(props: WorldEntrySearchProps) {
  const { categoryName, value, onChange } = props;
  const { t } = useTranslation();
  const label = t("worlds.categories.filter", "Filter {{category}}", {
    category: categoryName,
  });
  return (
    <SearchField
      size="sm"
      label={label}
      placeholder={label}
      value={value}
      onValueChange={onChange}
      // A row of its own on phones, with the buttons wrapping below it.
      css={{ width: { base: "100%", sm: "240px" }, maxWidth: "100%" }}
    />
  );
}
