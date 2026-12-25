"use client";

import React from "react";
import {
  AppStatus,
  DevLabAuthContext,
  ForgotPassword,
  ForgotPasswordSuccess,
  SignIn,
  UserButton,
} from "@yuva-devlab/auth-client";
import {
  ComponentView,
  type ComponentVariant,
  type PropDefinition,
} from "@/components/component-view";

const VARIANTS: ComponentVariant[] = [
  {
    id: "sign-in",
    title: "SignIn (Default)",
    description:
      "Theme-adaptive enterprise sign-in card with legal compliance footer.",
    codeSnippet: `<SignIn apiBaseUrl="http://localhost:4000" showLegalFooter />`,
    preview: <SignIn apiBaseUrl="http://localhost:4000" showLegalFooter />,
  },
  {
    id: "sign-in-sso-badge",
    title: "SignIn (SSO App Badge)",
    description:
      "Portal SSO variant displaying the target application badge above the title.",
    codeSnippet: `<SignIn apiBaseUrl="http://localhost:4000" brand="fin-ai" logo={<SsoAppBadge appName="FinAI" />} showLegalFooter />`,
    preview: (
      <SignIn
        apiBaseUrl="http://localhost:4000"
        brand="fin-ai"
        showLegalFooter
        logo={
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "3px 10px",
              borderRadius: "9999px",
              fontSize: "12px",
              fontWeight: 500,
              border: "1px solid var(--border, #3f3f46)",
              backgroundColor: "var(--secondary, #27272a)",
              color: "var(--secondary-foreground, #fafafa)",
            }}
          >
            Single Sign-On for FinAI
          </span>
        }
      />
    ),
  },
  {
    id: "forgot-password",
    title: "ForgotPassword",
    description: "Self-service password reset request card.",
    codeSnippet: `<ForgotPassword apiBaseUrl="http://localhost:4000" signInUrl="/login" />`,
    preview: (
      <ForgotPassword apiBaseUrl="http://localhost:4000" signInUrl="#sign-in" />
    ),
  },
  {
    id: "forgot-password-success",
    title: "ForgotPasswordSuccess",
    description: "Confirmation state after sending a password reset link.",
    codeSnippet: `<ForgotPasswordSuccess email="yuva.devlab@gmail.com" />`,
    preview: <ForgotPasswordSuccess email="yuva.devlab@gmail.com" />,
  },
  {
    id: "user-button",
    title: "UserButton",
    description: "Authenticated user avatar pill with one-click sign out.",
    codeSnippet: `<DevLabAuthProvider appId="fin-ai"><UserButton /></DevLabAuthProvider>`,
    preview: (
      <DevLabAuthContext.Provider
        value={{
          token: "demo-token",
          user: {
            id: "u-1",
            email: "yuva.devlab@gmail.com",
            name: "Yuvaraj Pattabi",
            roles: ["super_admin"],
          },
          isAuthenticated: true,
          isLoading: false,
          appStatus: AppStatus.ACTIVE,
          authUrl: "http://localhost:3000",
          clientId: "ui-docs",
          login: () => {},
          logout: () => {},
          refreshAppStatus: async () => {},
          redirectToLogin: () => {},
        }}
      >
        <UserButton />
      </DevLabAuthContext.Provider>
    ),
  },
];

const PROPS: PropDefinition[] = [
  {
    name: "apiBaseUrl",
    type: "string",
    default: '""',
    description:
      "Base URL of the DevLab Portal API for authentication requests.",
  },
  {
    name: "brand",
    type: "string",
    description:
      "Optional brand preset identifier (e.g. 'fin-ai', 'ai-studio').",
  },
  {
    name: "showLegalFooter",
    type: "boolean",
    default: "false",
    description:
      "Renders the enterprise legal & compliance footer inside SignIn.",
  },
  {
    name: "onSuccess",
    type: "(user: AuthUser, token: string) => void",
    description: "Callback invoked after successful authentication.",
  },
];

export default function AuthSignInDoc() {
  return (
    <ComponentView
      title="Auth Sign In"
      description="Prebuilt SignIn, ForgotPassword, ForgotPasswordSuccess, and UserButton components exported by @yuva-devlab/auth-client."
      category="Auth Client"
      variants={VARIANTS}
      propsList={PROPS}
    />
  );
}
