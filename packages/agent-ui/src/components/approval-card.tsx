/**
 * @file packages/agent-ui/src/components/approval-card.tsx
 * @description Action-bound HITL confirmation card supporting reason, risk level, affected resources, and inline parameter editing.
 * @module @yuva-devlab/agent-ui/components
 */

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import {
  Badge,
  Button,
  Confirmation,
  ConfirmationActions,
  ConfirmationContent,
  ConfirmationDescription,
  ConfirmationTitle,
} from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import { AgentApprovalState } from "../enums";
import type { AgentConfirmationState } from "../types";

export interface ApprovalCardProps {
  confirmation: AgentConfirmationState;
  allowParamEdit?: boolean;
  copy: AgentChatCopy;
  onResolve: (
    actionId: string,
    approved: boolean,
    editedParams?: Record<string, string | number | boolean>,
  ) => void;
}

/** Interactive HITL confirmation card bound to a specific actionId and version. */
export function ApprovalCard({
  confirmation,
  allowParamEdit = true,
  copy,
  onResolve,
}: ApprovalCardProps) {
  const [editing, setEditing] = useState(false);
  const [paramValues, setParamValues] = useState<
    Record<string, string | number | boolean>
  >(() => {
    const initial: Record<string, string | number | boolean> = {};
    for (const param of confirmation.editableParams ?? []) {
      initial[param.key] = param.value;
    }
    return initial;
  });

  const isPending = confirmation.state === AgentApprovalState.REQUESTED;
  const hasEditable = Boolean(
    allowParamEdit && confirmation.editableParams?.length,
  );

  return (
    <Confirmation variant="card" state={confirmation.state}>
      <ConfirmationContent>
        <div className="dl-agent-approval__head">
          <ConfirmationTitle>{confirmation.card.title}</ConfirmationTitle>
          <div className="dl-agent-approval__badges">
            {confirmation.riskLevel && (
              <Badge variant="outline">
                <ShieldAlert size={11} /> {copy.riskLabel}:{" "}
                {confirmation.riskLevel}
              </Badge>
            )}
            {confirmation.version !== undefined && (
              <Badge variant="secondary">v{confirmation.version}</Badge>
            )}
          </div>
        </div>

        {confirmation.reason && (
          <ConfirmationDescription>
            <strong>{copy.reasonLabel}:</strong> {confirmation.reason}
          </ConfirmationDescription>
        )}

        {confirmation.expectedOutcome && (
          <ConfirmationDescription>
            <strong>{copy.expectedOutcomeLabel}:</strong>{" "}
            {confirmation.expectedOutcome}
          </ConfirmationDescription>
        )}

        {confirmation.affectedResources &&
          confirmation.affectedResources.length > 0 && (
            <ConfirmationDescription>
              <strong>{copy.affectedLabel}:</strong>{" "}
              {confirmation.affectedResources.join(", ")}
            </ConfirmationDescription>
          )}

        {confirmation.card.rows && confirmation.card.rows.length > 0 && (
          <ConfirmationDescription>
            {confirmation.card.rows.map(([k, v]) => `${k}: ${v}`).join(" · ")}
          </ConfirmationDescription>
        )}

        {isPending && editing && hasEditable && (
          <div className="dl-agent-approval__editor">
            {confirmation.editableParams?.map((param) => (
              <label key={param.key} className="dl-agent-approval__field">
                <span>{param.label}</span>
                <input
                  type={param.type === "number" ? "number" : "text"}
                  value={String(paramValues[param.key] ?? "")}
                  onChange={(e) =>
                    setParamValues((prev) => ({
                      ...prev,
                      [param.key]:
                        param.type === "number"
                          ? Number(e.target.value)
                          : e.target.value,
                    }))
                  }
                />
              </label>
            ))}
          </div>
        )}
      </ConfirmationContent>

      <ConfirmationActions>
        {isPending ? (
          <>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                onResolve(
                  confirmation.actionId,
                  true,
                  editing ? paramValues : undefined,
                )
              }
            >
              {editing ? copy.approveWithEditsLabel : copy.approveLabel}
            </Button>
            {hasEditable && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setEditing((v) => !v)}
              >
                {copy.editParamsLabel}
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onResolve(confirmation.actionId, false)}
            >
              {copy.rejectLabel}
            </Button>
          </>
        ) : (
          <Badge
            variant={
              confirmation.state === AgentApprovalState.ACCEPTED
                ? "default"
                : "secondary"
            }
          >
            {confirmation.state === AgentApprovalState.ACCEPTED
              ? copy.approvedLabel
              : copy.rejectedLabel}
          </Badge>
        )}
      </ConfirmationActions>
    </Confirmation>
  );
}
