import { useEffect, useState } from "react";

import {
  getLoadedCategoryIcons,
  loadCategoryIcons,
} from "../categories/categoryIcons";

/**
 * The Game Icons set, loaded on first use. `icons` is undefined until it
 * arrives; `error` is true if it could not be loaded.
 */
export function useCategoryIconSet() {
  const [icons, setIcons] = useState(getLoadedCategoryIcons);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (icons) return;
    let active = true;
    loadCategoryIcons()
      .then((loaded) => {
        if (active) setIcons(loaded);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [icons]);
  return { icons, error };
}
