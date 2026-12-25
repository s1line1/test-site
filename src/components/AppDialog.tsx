import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { UiCopy } from "@/content/types";
import { InlineText } from "./InlineText";

export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  ui,
  className = "",
  hideTitle = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  ui: UiCopy;
  className?: string;
  hideTitle?: boolean;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="app-dialog__overlay" />
        <Dialog.Content className={`app-dialog__content ${className}`}>
          <div className="app-dialog__head">
            <div>
              <Dialog.Title className={hideTitle ? "sr-only" : "app-dialog__title"}>{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="app-dialog__description">
                  <InlineText text={description} />
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close asChild>
              <button type="button" className="icon-button app-dialog__close" aria-label={ui.closeDialog}>
                <X size={20} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
