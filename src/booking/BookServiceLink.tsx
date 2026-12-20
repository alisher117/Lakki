"use client";

import type { ReactNode } from "react";
import { chooseService } from "./chosen-service";

/** A link to the booking form that preselects a service. */
export function BookServiceLink({ service, className, children }: { service: string; className?: string; children: ReactNode }) {
  return (
    <a href="#book" className={className} onClick={() => chooseService(service)}>
      {children}
    </a>
  );
}
