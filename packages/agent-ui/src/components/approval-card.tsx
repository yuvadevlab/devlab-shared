/**
 * @file packages/agent-ui/src/components/approval-card.tsx
 * @description Action-bound HITL confirmation card with fintech receipt layout for single items and scannable list for bulk actions.
 * @module @yuva-devlab/agent-ui/components
 */

import { useState } from "react";
import { ChevronDown, ChevronRight, ShieldAlert } from "lucide-react";
import {
  Badge,
  Button,
  Confirmation,
  ConfirmationActions,
  ConfirmationContent,
  ConfirmationTitle,
} from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import { AgentApprovalState } from "../enums";
import type { AgentConfirmationState } from "../types";
import { parseApprovalRows } from "./approval-card.helpers";
import { BulkItemsList, SingleItemReceipt } from "./approval-card.sections";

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
  const [detailsOpen, setDetailsOpen] = useState(false);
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
  const parsed = parseApprovalRows(confirmation.card.rows);
  const hasMetadata = Boolean(
    confirmation.reason ||
    confirmation.expectedOutcome ||
    (confirmation.affectedResources &&
      confirmation.affectedResources.length > 0) ||
    confirmation.version !== undefined,
  );

  return (
    <Confirmation
      variant="card"
      state={confirmation.state}
      className="dl-agent-approval-card"
    >
      <ConfirmationContent>
        <div className="dl-agent-approval__head">
          <ConfirmationTitle>{confirmation.card.title}</ConfirmationTitle>
          {confirmation.riskLevel && (
            <Badge variant="outline">
              <ShieldAlert size={11} /> {copy.riskLabel}:{" "}
              {confirmation.riskLevel}
            </Badge>
          )}
        </div>

        {parsed.items.length > 0 &&
          (parsed.isBulk ? (
            <BulkItemsList
              count={parsed.count}
              total={parsed.total}
              items={parsed.items}
            />
          ) : (
            <SingleItemReceipt item={parsed.items[0]!} />
          ))}

        {hasMetadata && (
          <div className="dl-agent-approval__details-wrap">
            <button
              type="button"
              className="dl-agent-approval__details-toggle"
              onClick={() => setDetailsOpen((v) => !v)}
              aria-expanded={detailsOpen}
            >
              {detailsOpen ? (
                <ChevronDown size={13} />
              ) : (
                <ChevronRight size={13} />
              )}
              <span>Details</span>
            </button>
            {detailsOpen && (
              <div className="dl-agent-approval__details-panel">
                {confirmation.reason && (
                  <div>
                    <strong>{copy.reasonLabel}:</strong> {confirmation.reason}
                  </div>
                )}
                {confirmation.expectedOutcome && (
                  <div>
                    <strong>{copy.expectedOutcomeLabel}:</strong>{" "}
                    {confirmation.expectedOutcome}
                  </div>
                )}
                {confirmation.affectedResources &&
                  confirmation.affectedResources.length > 0 && (
                    <div>
                      <strong>{copy.affectedLabel}:</strong>{" "}
                      {confirmation.affectedResources.join(", ")}
                    </div>
                  )}
                {confirmation.version !== undefined && (
                  <div>
                    <strong>Version:</strong> v{confirmation.version}
                  </div>
                )}
              </div>
            )}
          </div>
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
            {hasEditable && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="dl-agent-approval__edit-btn"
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
