import * as React from "react";

/**
 * Props for the declarative conditional rendering component `<Show>`.
 */
export interface ShowProps<T> {
  /** Condition or nullable value gating whether `children` are rendered */
  when: T | undefined | null | false;
  /** Optional fallback content rendered when `when` is falsy */
  fallback?: React.ReactNode;
  /** Content or render callback receiving the narrowed truthy `when` value */
  children: React.ReactNode | ((value: NonNullable<T>) => React.ReactNode);
}

/**
 * Declarative conditional rendering component that replaces JSX ternaries.
 *
 * @example
 * ```tsx
 * <Show when={canWrite} fallback={<ReadOnlyNotice />}>
 *   <SaveButton />
 * </Show>
 * ```
 */
export function Show<T>({
  when,
  fallback = null,
  children,
}: ShowProps<T>): React.ReactNode {
  if (!when) {
    return fallback;
  }
  if (typeof children === "function") {
    return (children as (value: NonNullable<T>) => React.ReactNode)(
      when as NonNullable<T>,
    );
  }
  return children;
}
