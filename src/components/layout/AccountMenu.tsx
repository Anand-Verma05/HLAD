"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/src/context/AuthContext";
import { avatarUrl, initials } from "@/src/lib/api";
import { loginUrl } from "@/src/lib/next-path";
import { isAdminRole, ROLE_LABELS } from "@/lib/roles";
import { headerText as t } from "@/src/content/site";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";

const MotionLink = motion.create(Link);

/** Round photo, or initials on a soft primary tint when there is no photo. */
export function UserAvatar({ name, photo, size = 36 }: { name: string; photo?: string; size?: number }) {
  return photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={avatarUrl(photo, size * 2)}
      alt=""
      className="rounded-full object-cover ring-2 ring-primary/30"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden
      className="flex items-center justify-center rounded-full bg-primary/15 font-display font-medium text-primary ring-2 ring-primary/25"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials(name)}
    </span>
  );
}

export function useLogout() {
  const { logout } = useAuth();
  const router = useRouter();
  return async () => {
    await logout();
    toast.success(t.loggedOutToast);
    router.push("/");
    router.refresh();
  };
}

/** Header account area: "Login" + "Join Now" when logged out, an avatar menu when logged in. */
export function AccountMenu() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const handleLogout = useLogout();

  if (loading) return <div className="hidden h-12 w-28 animate-pulse rounded-lg bg-muted md:block" />;

  if (!user) {
    return (
      <>
        <Link
          href={loginUrl(pathname)}
          className="hidden font-display font-medium text-foreground transition-colors hover:text-primary md:block"
        >
          {t.login}
        </Link>
        {/* Ram's original CTA, unchanged apart from keeping the visitor's place */}
        <MotionLink
          href={loginUrl(pathname, "/register")}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="hidden md:flex items-center gap-2 bg-primary hover:bg-saffron-dark text-white px-6 py-3 rounded-lg font-display font-medium transition-all duration-300 shadow-md hover:shadow-lg"
        >
          {t.joinNow}
        </MotionLink>
      </>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="hidden items-center gap-2 rounded-lg py-1 pl-1 pr-3 transition-colors hover:bg-muted md:flex outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        aria-label={t.accountMenu}
      >
        <UserAvatar name={user.name} photo={user.photo} />
        <span className="max-w-[8rem] truncate font-display font-medium text-foreground">
          {user.name.split(" ")[0]}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-body">
          <div className="truncate text-sm font-semibold">{user.name}</div>
          <div className="truncate text-xs font-normal text-muted-foreground">{user.email}</div>
          <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
            {ROLE_LABELS[user.role].en}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile" className="cursor-pointer font-body">
            <UserRound className="h-4 w-4" /> {t.myProfile}
          </Link>
        </DropdownMenuItem>
        {isAdminRole(user.role) && (
          <DropdownMenuItem asChild>
            <Link href="/admin" className="cursor-pointer font-body">
              <ShieldCheck className="h-4 w-4" /> {t.adminPanel}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout} className="cursor-pointer font-body text-destructive focus:text-destructive">
          <LogOut className="h-4 w-4" /> {t.logOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
