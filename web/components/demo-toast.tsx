"use client";

import { startTransition, useEffect } from "react";
import { toast } from "sonner";

import { loginAsDemo } from "@/app/login/actions";

const TOAST_ID = "demo-account";

/** Offers the shared demo account in a toast until it's used or dismissed. */
export function DemoToast({ next = "" }: { next?: string }) {
  useEffect(() => {
    toast("A demo account is ready", {
      id: TOAST_ID,
      description: "Try the app without creating an account.",
      duration: Infinity,
      action: {
        label: "Try demo",
        onClick: (event) => {
          // Sonner closes the toast on click; keep it open to show the sign-in is running.
          event.preventDefault();
          toast.loading("Opening the demo…", { id: TOAST_ID, description: null, action: null, duration: Infinity });
          startTransition(async () => {
            const result = await loginAsDemo(next);
            if (result?.error) toast.error(result.error, { id: TOAST_ID, duration: 6000 });
          });
        },
      },
    });
    return () => {
      toast.dismiss(TOAST_ID);
    };
  }, [next]);

  return null;
}
