import Image, { ImageOptions } from "@tiptap/extension-image";
import { ReactNodeViewRenderer } from "@tiptap/react";

import { Alignment, TextWrapping } from "./RichImageNodeAttributes";
import { RichImageNodeView } from "./RichImageNodeView";
import type { ImageStorage } from "./imageToDescribe";

export const ExtendedImageExtension = Image.extend<ImageOptions, ImageStorage>({
  draggable: false,
  addStorage() {
    return { describeSrc: null };
  },
  addAttributes() {
    return {
      textWrapping: {
        default: TextWrapping.BreakText,
      },
      src: {
        default: undefined,
      },
      width: {
        default: null,
      },
      alignment: {
        default: Alignment.Left,
      },
      // Written as the image's alt in HTML (game log messages, copies), so
      // it is read there too. HTML from before kept it as "alttext".
      altText: {
        default: undefined,
        parseHTML: (element) =>
          element.getAttribute("alt") ??
          element.getAttribute("alttext") ??
          undefined,
        renderHTML: (attributes) =>
          attributes.altText ? { alt: attributes.altText } : {},
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(RichImageNodeView);
  },
});
