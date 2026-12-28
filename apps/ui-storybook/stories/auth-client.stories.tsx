import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  AccessDeniedScreen,
  AppStatus,
  AppUnavailableScreen,
  DevLabAuthContext,
  ForgotPassword,
  ForgotPasswordSuccess,
  SignIn,
  UserButton,
} from "@yuva-devlab/auth-client";

const meta: Meta = {
  title: "Auth Client/Components",
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj;

export const SignInDefault: Story = {
  render: () => <SignIn apiBaseUrl="http://localhost:4000" showLegalFooter />,
};

export const SignInBranded: Story = {
  render: () => (
    <SignIn
      apiBaseUrl="http://localhost:4000"
      brand="fin-ai"
      showLegalFooter
      legalConfig={{ appName: "FinAI", version: "1.5.0" }}
    />
  ),
};

export const SignInSsoAppBadge: Story = {
  render: () => (
    <SignIn
      apiBaseUrl="http://localhost:4000"
      brand="fin-ai"
      showLegalFooter
      logo={
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
          }}
        >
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
        </div>
      }
      legalConfig={{ appName: "FinAI", version: "1.5.0" }}
    />
  ),
};

export const ForgotPasswordForm: Story = {
  render: () => (
    <ForgotPassword apiBaseUrl="http://localhost:4000" signInUrl="#sign-in" />
  ),
};

export const ForgotPasswordSent: Story = {
  render: () => <ForgotPasswordSuccess email="yuva.devlab@gmail.com" />,
};

export const AuthenticatedUserButton: Story = {
  render: () => (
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
        clientId: "ui-storybook",
        login: () => {},
        logout: () => {},
        refreshAppStatus: async () => {},
        redirectToLogin: () => {},
      }}
    >
      <UserButton />
    </DevLabAuthContext.Provider>
  ),
};

export const AccessDenied403: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <AccessDeniedScreen
      appName="DevLab AI Studio"
      userEmail="yuva6121@gmail.com"
      portalUrl="http://localhost:3000"
      onSwitchAccount={() => {}}
    />
  ),
};

export const AppMaintenance: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <AppUnavailableScreen status={AppStatus.MAINTENANCE} onRetry={() => {}} />
  ),
};

export const AppInactive: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <AppUnavailableScreen status={AppStatus.INACTIVE} onRetry={() => {}} />
  ),
};
