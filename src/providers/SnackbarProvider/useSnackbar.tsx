import { toast } from "ui/components/Toast";

import { i18n } from "i18n/config";

import {
  ErrorNoun,
  ErrorReason,
  ErrorVerb,
  RepositoryError,
} from "repositories/errors/RepositoryErrors";

import { AnalyticsService } from "services/analytics.service";

// Long enough to reach with a screen reader; errors stay until dismissed.
const AUTO_HIDE_MS = 10000;

export interface SnackbarAction {
  /** The button's label, such as "Undo". */
  label: string;
  /** Runs on a press; the snackbar then closes. */
  onClick: () => void;
}

export interface SnackbarOptions {
  /** A button beside Dismiss, such as Undo. */
  action?: SnackbarAction;
  /**
   * What a screen reader hears in place of the message, for a message that
   * says less than the action did.
   */
  announcement?: string;
}

type SnackbarVariant = "info" | "success" | "warning" | "error";

function showSnackbar(
  variant: SnackbarVariant,
  message: string,
  options: SnackbarOptions = {},
) {
  // One toast per message: the same message again replaces the one already
  // open rather than stacking a copy. The library's Toaster reads it through
  // the app's live region.
  toast[variant](message, {
    id: `app-snackbar:${message}`,
    duration: variant === "error" ? undefined : AUTO_HIDE_MS,
    action: options.action,
    announcement: options.announcement,
    dismissLabel: i18n.t("common.dismiss-notification", "Dismiss notification"),
  });
}

export function createInfoSnackbar(message: string, options?: SnackbarOptions) {
  showSnackbar("info", message, options);
}

export function createSuccessSnackbar(
  message: string,
  options?: SnackbarOptions,
) {
  showSnackbar("success", message, options);
}

export function createWarningSnackbar(
  message: string,
  options?: SnackbarOptions,
) {
  showSnackbar("warning", message, options);
}

/**
 * An error stays until it is dismissed, so there is time to find it and read
 * it again.
 */
export function createErrorSnackbar(
  message: string,
  options?: SnackbarOptions,
) {
  showSnackbar("error", message, options);
}

export function parseRepositoryErrorAndGetText(error: RepositoryError) {
  if (error.reason === ErrorReason.InvalidParent) {
    return i18n.t(
      "errors.invalidParent",
      "That entry can't be placed there. Choose an entry in the same category that isn't the entry itself or one of its nested entries.",
    );
  }
  if (error.reason === ErrorReason.MapNotEmpty) {
    return i18n.t(
      "errors.mapNotEmpty",
      "The grid can only change while the map has no paint. Clear the map first.",
    );
  }
  const reason = getTranslatedReason(error.reason);
  const noun = getTranslatedNoun(error.noun, error.plural);
  const verb = getTranslatedVerb(error.verb);
  let errorMessage: string;

  if (reason) {
    errorMessage = i18n.t(
      "errors.parsed-error-message-with-reason",
      "{{reason}}: Failed to {{verb}} {{noun}}",
      {
        reason,
        verb,
        noun,
      },
    );
  } else {
    errorMessage = i18n.t(
      "errors.parsed-error-message",
      "Failed to {{verb}} {{noun}}",
      {
        verb,
        noun,
      },
    );
  }
  return errorMessage;
}

export function parseRepositoryErrorAndCreateSnackbar(error: unknown) {
  if (error instanceof Error) {
    AnalyticsService.logError(error);
  }
  if (error instanceof RepositoryError) {
    createErrorSnackbar(parseRepositoryErrorAndGetText(error));
  } else {
    createErrorSnackbar(i18n.t("errors.generic", "An error occurred"));
  }
}

// For a caught failure. A repository error showed its toast as it was built,
// so it needs nothing more; anything else gets the generic error toast.
export function reportCaughtError(error: unknown) {
  if (error instanceof RepositoryError) return;
  parseRepositoryErrorAndCreateSnackbar(error);
}

export function useSnackbar() {
  return {
    info: createInfoSnackbar,
    success: createSuccessSnackbar,
    warning: createWarningSnackbar,
    error: createErrorSnackbar,
  };
}

function getTranslatedReason(reason: ErrorReason): string | undefined {
  switch (reason) {
    case ErrorReason.NotFound:
      return i18n.t("errors.notFound", "Not found");
    case ErrorReason.NotAuthorized:
      return i18n.t("errors.unauthorized", "Unauthorized");
    case ErrorReason.Forbidden:
      return i18n.t("errors.forbidden", "Forbidden");
    case ErrorReason.BadRequest:
      return i18n.t("errors.badRequest", "Bad request");
    case ErrorReason.TimedOut:
      return i18n.t("errors.timedOut", "Timeout Reached");
    case ErrorReason.RateLimited:
      return i18n.t("errors.rateLimited", "Rate limited");
    case ErrorReason.ServerError:
      return i18n.t("errors.serverError", "Server Error");
    default:
      return undefined;
  }
}

function getTranslatedNoun(noun: ErrorNoun, plural: boolean): string {
  switch (noun) {
    case ErrorNoun.Asset:
      return plural
        ? i18n.t("errors.assets", "assets")
        : i18n.t("errors.asset", "asset");
    case ErrorNoun.Character:
      return plural
        ? i18n.t("errors.characters", "characters")
        : i18n.t("errors.character", "character");
    case ErrorNoun.Game:
      return plural
        ? i18n.t("errors.games", "games")
        : i18n.t("errors.game", "game");
    case ErrorNoun.GameLog:
      return plural
        ? i18n.t("errors.gameLogs", "logs")
        : i18n.t("errors.gameLog", "log");
    case ErrorNoun.GamePlayers:
      return plural
        ? i18n.t("errors.gamePlayers", "players")
        : i18n.t("errors.gamePlayer", "player");
    case ErrorNoun.NoteFolders:
      return plural
        ? i18n.t("errors.noteFolders", "folders")
        : i18n.t("errors.noteFolder", "folder");
    case ErrorNoun.Note:
      return plural
        ? i18n.t("errors.notes", "notes")
        : i18n.t("errors.note", "note");
    case ErrorNoun.SecondScreen:
      return i18n.t("errors.secondScreenSettings", "second screen settings");
    case ErrorNoun.Tracks:
      return plural
        ? i18n.t("errors.tracks", "tracks")
        : i18n.t("errors.track", "track");
    case ErrorNoun.User:
      return plural
        ? i18n.t("errors.users", "users")
        : i18n.t("errors.user", "user");
    case ErrorNoun.Image:
      return plural
        ? i18n.t("errors.images", "images")
        : i18n.t("errors.image", "image");
    case ErrorNoun.GameInviteKey:
      return plural
        ? i18n.t("errors.gameInviteKeys", "game invite keys")
        : i18n.t("errors.gameInviteKey", "game invite key");
    case ErrorNoun.World:
      return plural
        ? i18n.t("errors.worlds", "worlds")
        : i18n.t("errors.world", "world");
    case ErrorNoun.WorldPlayer:
      return plural
        ? i18n.t("errors.worldPlayers", "players")
        : i18n.t("errors.worldPlayer", "player");
    case ErrorNoun.WorldCategory:
      return plural
        ? i18n.t("errors.worldCategories", "categories")
        : i18n.t("errors.worldCategory", "category");
    case ErrorNoun.WorldEntry:
      return plural
        ? i18n.t("errors.worldEntries", "entries")
        : i18n.t("errors.worldEntry", "entry");
    case ErrorNoun.WorldFieldDefinition:
      return plural
        ? i18n.t("errors.worldFieldDefinitions", "fields")
        : i18n.t("errors.worldFieldDefinition", "field");
    case ErrorNoun.WorldEntryFieldValue:
      return plural
        ? i18n.t("errors.worldEntryFieldValues", "field values")
        : i18n.t("errors.worldEntryFieldValue", "field value");
    case ErrorNoun.Secrets:
      return i18n.t("errors.secrets", "secrets");
    case ErrorNoun.WorldMap:
      return plural
        ? i18n.t("errors.worldMaps", "maps")
        : i18n.t("errors.worldMap", "map");
    case ErrorNoun.WorldMapPin:
      return plural
        ? i18n.t("errors.worldMapPins", "pins")
        : i18n.t("errors.worldMapPin", "pin");
    case ErrorNoun.WorldMapIcon:
      return plural
        ? i18n.t("errors.worldMapIcons", "icons")
        : i18n.t("errors.worldMapIcon", "icon");
    case ErrorNoun.WorldEntryBond:
      return plural
        ? i18n.t("errors.worldEntryBonds", "bonds")
        : i18n.t("errors.worldEntryBond", "bond");
    case ErrorNoun.WorldTruth:
      return plural
        ? i18n.t("errors.worldTruths", "truths")
        : i18n.t("errors.worldTruth", "truth");
    case ErrorNoun.RoomKey:
      return plural
        ? i18n.t("errors.roomKeys", "room keys")
        : i18n.t("errors.roomKey", "room key");
    default: {
      // Every noun needs a case, or its errors read "Failed to read".
      const missing: never = noun;
      return missing;
    }
  }
}

function getTranslatedVerb(verb: ErrorVerb): string {
  switch (verb) {
    case ErrorVerb.Create:
      return i18n.t("errors.create", "create");
    case ErrorVerb.Read:
      return i18n.t("errors.read", "read");
    case ErrorVerb.Update:
      return i18n.t("errors.update", "update");
    case ErrorVerb.Delete:
      return i18n.t("errors.delete", "delete");
    case ErrorVerb.Upload:
      return i18n.t("errors.upload", "upload");
    default:
      return "";
  }
}
