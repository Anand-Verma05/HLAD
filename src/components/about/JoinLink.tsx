"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useAuth } from "@/src/context/AuthContext";

/** "Join HLAD" link: the sign-up page for visitors, their own profile for people already logged in. */
export function JoinLink(props: Omit<ComponentProps<typeof Link>, "href">) {
  const { user } = useAuth();
  return <Link {...props} href={user ? "/profile" : "/register"} />;
}
