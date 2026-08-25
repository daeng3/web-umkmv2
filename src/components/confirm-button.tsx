"use client";

import * as React from "react";

/** A submit button that asks for confirmation before the form submits. */
export function ConfirmButton({
  children,
  className,
  confirmText = "Yakin ingin melanjutkan?",
}: {
  children: React.ReactNode;
  className?: string;
  confirmText?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
