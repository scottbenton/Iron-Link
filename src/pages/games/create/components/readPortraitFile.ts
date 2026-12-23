import { TFunction } from "i18next";
import { ChangeEvent } from "react";

import { toast } from "ui/components/Toast";

import {
  MAX_FILE_SIZE,
  MAX_FILE_SIZE_LABEL,
} from "repositories/storage.repository";

/**
 * The image chosen in a portrait file input, or undefined when none was
 * chosen or it is over the size limit (which shows a toast). Clears the
 * input so choosing the same file again still fires a change.
 */
export function readPortraitFile(
  event: ChangeEvent<HTMLInputElement>,
  t: TFunction,
): File | undefined {
  const chosen = event.currentTarget.files?.[0];
  event.currentTarget.value = "";
  if (!chosen) return undefined;
  if (chosen.size > MAX_FILE_SIZE) {
    toast.error(
      t(
        "character.portrait-upload.too-large",
        "File is too large. The max file size is {{size}}.",
        { size: MAX_FILE_SIZE_LABEL },
      ),
    );
    return undefined;
  }
  return chosen;
}
