import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { FileDropZone } from "ui/components/FileDropZone";
import { ImageSquareIcon } from "ui/icons";
import { EmptyState } from "ui/layout/EmptyState";

import { useIsTouchDevice } from "hooks/useIsTouchDevice";

export interface WorldIconUploadPanelProps {
  // Starts the upload with the dropped file, or with none to open the file
  // chooser.
  onUploadImage: (file?: File) => void;
  disabled?: boolean;
}

// A drop zone and an upload button for using a picture as an entry's icon.
export function WorldIconUploadPanel(props: WorldIconUploadPanelProps) {
  const { onUploadImage, disabled = false } = props;
  const { t } = useTranslation();
  const touch = useIsTouchDevice();
  return (
    <FileDropZone
      onFile={onUploadImage}
      disabled={disabled}
      css={{ height: "100%", minHeight: { base: "280px", sm: "0" } }}
    >
      <EmptyState
        size="sm"
        title={t("worlds.entries.upload-image-title", "Use an image")}
        message={
          touch
            ? t(
                "worlds.entries.upload-image-description-touch",
                "Upload a picture to use as this entry's icon. You choose which part shows next.",
              )
            : t(
                "worlds.entries.upload-image-description",
                "Drop a picture here or upload one to use as this entry's icon. You choose which part shows next.",
              )
        }
        action={
          <Button
            variant="primary"
            startIcon={<ImageSquareIcon />}
            disabled={disabled}
            onClick={() => onUploadImage()}
          >
            {t("worlds.entries.upload-image", "Upload image")}
          </Button>
        }
      />
    </FileDropZone>
  );
}
