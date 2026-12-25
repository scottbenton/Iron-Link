import { Ref } from "react";

import { ToastCard } from "../../components/Toast";
import type { ToastCardProps } from "../../components/Toast";
import { RollCard } from "../RollCard";
import type { RollCardAction, RollData } from "../RollCard";

/**
 * One card in the dock: a roll, or a notification (a toast's message, such
 * as "Progress marked"). They stack together, newest in front, as the
 * Toaster stacks them on wider screens.
 */
export type DockedItem =
  | {
      id: string;
      roll: RollData;
      /** The roll's buttons, such as Reroll and Burn Momentum. */
      actions?: RollCardAction[];
      /** Names the card's Dismiss, "Dismiss Face Danger". */
      dismissLabel?: string;
      /** RollCard's label over the title, and its summary's first words. */
      eyebrow?: string;
      summaryPrefix?: string;
      /** A practice roll's outline, as RollCard draws it. */
      practice?: boolean;
      toast?: undefined;
    }
  | {
      id: string;
      toast: Omit<ToastCardProps, "onDismiss" | "className">;
      roll?: undefined;
    };

/** The card for a docked item, with its own named Dismiss. */
export function DockedCard(props: {
  item: DockedItem;
  onDismiss: () => void;
  dismissButtonRef?: Ref<HTMLElement>;
  /** In the dock: raised, sliding in. */
  docked?: boolean;
  className?: string;
}) {
  const { item, onDismiss, dismissButtonRef, docked, className } = props;
  return item.roll ? (
    <RollCard
      roll={item.roll}
      actions={item.actions}
      eyebrow={item.eyebrow}
      summaryPrefix={item.summaryPrefix}
      practice={item.practice}
      dismissLabel={item.dismissLabel}
      dismissButtonRef={dismissButtonRef}
      elevated={docked}
      animateIn={docked}
      onDismiss={onDismiss}
      className={className}
    />
  ) : (
    <ToastCard
      {...item.toast}
      dismissButtonRef={dismissButtonRef}
      elevated={docked}
      onDismiss={onDismiss}
      className={className}
    />
  );
}
