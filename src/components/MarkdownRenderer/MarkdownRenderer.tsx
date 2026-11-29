import {
  Box,
  Link,
  Stack,
  SxProps,
  Theme,
  Typography,
  TypographyProps,
  useTheme,
} from "@mui/material";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { getDataswornItem } from "components/datasworn/DataswornDialog/useGetDataswornItem";
import { useDataswornLinkHandler } from "components/datasworn/useDataswornLinkHandler";

import { getOracleRollable } from "hooks/datasworn/useOracleRollable";

import { idMap } from "data/idMap";

import { OracleTableRenderer } from "./OracleTableRenderer";

const ignoredDataswornLinkTypes = ["atlas_entry"];

export interface MarkdownRendererProps {
  inlineParagraph?: boolean;
  markdown: string;
  inheritColor?: boolean;
  disableLinks?: boolean;
  // Web links open in a new tab, for text shown over the app (release notes).
  openLinksInNewTab?: boolean;
  typographyVariant?: TypographyProps["variant"];
  sx?: SxProps<Theme>;
}

export function MarkdownRenderer(props: MarkdownRendererProps) {
  const {
    inlineParagraph,
    markdown,
    inheritColor,
    disableLinks,
    openLinksInNewTab,
    typographyVariant,
    sx,
  } = props;

  const openDialog = useDataswornLinkHandler();

  const theme = useTheme();

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => {
          if (
            typeof children === "string" ||
            (Array.isArray(children) &&
              children.length > 0 &&
              typeof children[0] === "string")
          ) {
            const content =
              typeof children === "string" ? children : (children[0] as string);
            if (
              content.match(
                /^{{table:[^/]+(\/collections)?\/oracles\/[^}]+}}$/,
              ) ||
              content.match(/^{{table>[^}]+}}$/)
            ) {
              const id = content
                .replace("{{table:", "")
                .replace("}}", "")
                .replace("{{table>", "");
              const oracle = getOracleRollable(id);
              if (oracle) {
                return <OracleTableRenderer oracle={oracle} />;
              }
            }
            // Any paragraph that is only a table directive: {{table>id}},
            // {{table:id}}, or {{table_columns>id}}, which asks for every table
            // of the move it sits in. A move's tables are drawn by MoveOracles
            // after its text, so a directive with no table to show here, like
            // one pointing at a table a replacement move dropped, renders
            // nothing rather than its raw text.
            if (content.match(/^{{table(_columns)?[>:][^}]+}}$/)) {
              return null;
            }
          }
          return (
            <Typography
              variant={typographyVariant ?? "body2"}
              display={inlineParagraph ? "inline" : "block"}
              color={
                inheritColor
                  ? "inherit"
                  : inlineParagraph
                    ? "textSecondary"
                    : "textPrimary"
              }
              py={inlineParagraph ? 0 : 1}
              textAlign={"left"}
              whiteSpace={"pre-wrap"}
              sx={sx}
            >
              {children}
            </Typography>
          );
        },
        li: ({ children }) => (
          <Typography
            component={"li"}
            variant={typographyVariant ?? "body2"}
            color={
              inheritColor
                ? "inherit"
                : inlineParagraph
                  ? "textSecondary"
                  : "textPrimary"
            }
            sx={sx}
          >
            {children}
          </Typography>
        ),
        ul: ({ children }) => (
          <Stack spacing={1} component={"ul"} pl={1.5} mt={1} mb={0} sx={sx}>
            {children}
          </Stack>
        ),
        table: ({ children }) => (
          <Box
            component={"table"}
            mt={2}
            mb={1}
            border={1}
            borderColor={(theme) => theme.palette.divider}
            borderRadius={(theme) => `${theme.shape.borderRadius}px`}
            sx={[
              { borderCollapse: "collapse" },
              ...(Array.isArray(sx) ? sx : [sx]),
            ]}
          >
            {children}
          </Box>
        ),
        thead: ({ children }) => (
          <Box
            component={"thead"}
            // bgcolor={(theme) => theme.palette.background.paperInlayDarker}
            sx={sx}
          >
            {children}
          </Box>
        ),
        th: ({ children }) => (
          <Typography
            component={"th"}
            variant={typographyVariant ?? "body2"}
            textAlign={"left"}
            p={1}
            minWidth={"8ch"}
            sx={sx}
          >
            <b>{children}</b>
          </Typography>
        ),
        tr: ({ children }) => (
          <Box
            component={"tr"}
            sx={[
              {
                "&:nth-of-type(even)": {
                  // backgroundColor: theme.palette.background.paperInlay,
                },
              },
              ...(Array.isArray(sx) ? sx : [sx]),
            ]}
          >
            {children}
          </Box>
        ),
        td: ({ children }) => (
          <Typography
            component={"td"}
            px={1}
            py={0.5}
            variant={typographyVariant ?? "body2"}
            color={"textPrimary"}
            sx={sx}
          >
            {children}
          </Typography>
        ),
        a: (linkProps) => {
          if (disableLinks) {
            return <>{linkProps.children}</>;
          }

          const propertiesHref = linkProps.node?.properties?.href;

          const href = typeof propertiesHref === "string" ? propertiesHref : "";

          if (href.startsWith("datasworn:")) {
            const strippedHref = href.replace("datasworn:", "");
            // We have a datasworn id
            const id = idMap[strippedHref] ?? strippedHref;

            const item = getDataswornItem(id);

            if (
              item &&
              !ignoredDataswornLinkTypes.some((type) => href.includes(type))
            ) {
              return (
                <Link
                  component={"button"}
                  type={"button"}
                  sx={[
                    {
                      cursor: "pointer",
                      verticalAlign: "baseline",
                    },
                    ...(Array.isArray(sx) ? sx : [sx]),
                  ]}
                  color={
                    theme.palette.mode === "light" ? "info.dark" : "info.light"
                  }
                  onClick={() => openDialog(id)}
                >
                  {linkProps.children}
                </Link>
              );
            } else {
              // An item this page's rules don't have reads as plain text,
              // inline in its sentence.
              return <>{linkProps.children}</>;
            }
          }

          let url: URL | undefined = undefined;
          try {
            url = new URL(href);
          } catch {
            console.warn("Was not a url");
            // Empty - if url is undefined we will continue parsing
          }
          if (url) {
            return openLinksInNewTab ? (
              <a {...linkProps} target="_blank" rel="noopener noreferrer" />
            ) : (
              <a {...linkProps} />
            );
          } else {
            return <>{linkProps.children}</>;
          }
        },
      }}
      urlTransform={(url) => url}
    >
      {markdown}
    </ReactMarkdown>
  );
}
