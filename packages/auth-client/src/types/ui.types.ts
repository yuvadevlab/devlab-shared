/**
 * @file packages/auth-client/src/types/ui.types.ts
 * @description Contract properties for pre-built authentication UI components.
 * @module @yuva-devlab/auth-client
 */

import type { CSSProperties, ReactNode } from "react";
import type { AuthUser } from "./auth-client.types";

/**
 * Enterprise legal compliance and copyright configuration for authentication views.
 */
export interface AuthLegalConfig {
  /** Optional application name (e.g., "DevLab Portal", "FinAI", "KnowledgeAI") */
  readonly appName?: string;
  /** Optional semver or build version tag (e.g., "v1.0.0") */
  readonly version?: string;
  /** Copyright holder company or organization name (defaults to "Yuva Devlab") */
  readonly companyName?: string;
  /** Whether to render compliance navigation links (Privacy, Terms, Security) */
  readonly showLinks?: boolean;
  /** Custom Terms of Service URL */
  readonly termsHref?: string;
  /** Custom Privacy Policy URL */
  readonly privacyHref?: string;
  /** Custom Security URL */
  readonly securityHref?: string;
}

/**
 * Common presentation, branding, and environment properties shared across all auth views.
 */
export interface BaseAuthFormProps {
  /** Optional base API URL */
  readonly apiBaseUrl?: string;
  /** Optional brand theme preset (e.g. "fin-ai", "orchestr-ai", "logs", "portal") */
  readonly brand?: string;
  /** Optional theme override */
  readonly theme?: string;
  /** Optional custom CSS class name for container styling */
  readonly className?: string;
  /** Optional inline styles applied to the auth page and card containers */
  readonly style?: CSSProperties;
  /** Optional logo node placed above the card title */
  readonly logo?: ReactNode;
  /** Optional icon node placed above the card title (alias for logo) */
  readonly icon?: ReactNode;
  /** Whether to render within a full-viewport vertically centered page shell */
  readonly fullPage?: boolean;
  /** Optional legal compliance configuration for fullPage auth shells */
  readonly legalConfig?: AuthLegalConfig;
  /** Optional custom legal footer node override */
  readonly legalFooter?: ReactNode;
  /** Whether to display the legal footer when fullPage is true (defaults to true) */
  readonly showLegalFooter?: boolean;
  /** Callback fired when authentication or request fails */
  readonly onError?: (error: Error) => void;
}

/**
 * Base properties for authentication forms that establish an active user session.
 */
export interface BaseAuthSessionProps extends BaseAuthFormProps {
  /** Callback fired upon successful authentication or registration */
  readonly onSuccess?: (user: AuthUser, token: string) => void;
  /** URL to navigate to upon successful completion */
  readonly redirectTo?: string;
}

/**
 * Properties for the pre-built SignIn authentication form component.
 */
export interface SignInProps extends BaseAuthSessionProps {
  /** URL for the forgot password navigation link */
  readonly forgotPasswordUrl?: string;
  /** Optional target application ID enforced during login (`allowedApps`) */
  readonly appId?: string;
}

/**
 * Properties for the pre-built ForgotPassword form component.
 */
export interface ForgotPasswordProps extends BaseAuthFormProps {
  /** Callback fired when password reset request succeeds */
  readonly onSuccess?: (email: string) => void;
  /** URL for the back to sign in link */
  readonly signInUrl?: string;
}
