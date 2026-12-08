import type { ComponentMeta } from "@/config/meta-types";

export const AUTH_COMPONENTS: ComponentMeta[] = [
  {
    name: "Auth Sign In",
    slug: "auth-sign-in",
    href: "/components/auth-sign-in",
    category: "Auth Client",
    description:
      "Prebuilt, theme-inheriting SignIn, ForgotPassword, ForgotPasswordSuccess, and UserButton components from @yuva-devlab/auth-client.",
    keywords: [
      "auth",
      "login",
      "sign in",
      "sso",
      "forgot password",
      "user button",
    ],
  },
  {
    name: "Auth Access States",
    slug: "auth-access-states",
    href: "/components/auth-access-states",
    category: "Auth Client",
    description:
      "Universal theme-inheriting AccessDeniedScreen (403) and AppUnavailableScreen (Maintenance / Kill-Switch) error views.",
    keywords: [
      "auth",
      "403",
      "access denied",
      "maintenance",
      "kill switch",
      "unavailable",
    ],
  },
  {
    name: "Permission Gate",
    slug: "permission-gate",
    href: "/components/permission-gate",
    category: "Auth Client",
    description:
      "Declarative RBAC boundary component and usePermissionCheck hook from @yuva-devlab/auth-client.",
    keywords: ["auth", "rbac", "permission", "role", "gate", "guard"],
  },
];
