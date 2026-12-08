/**
 * @file packages/agent-ui/src/stream-client.spec.ts
 * @description Unit tests for frame-paced SSE event dispatch.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentStreamEventType } from "@yuva-devlab/agent-protocol";
import { streamAgentGateway } from "./stream-client";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("streamAgentGateway", () => {
  it("coalesces token deltas per animation frame and flushes before completion", async () => {
    let frameCallback: FrameRequestCallback | undefined;
    const requestFrame = vi.fn((callback: FrameRequestCallback) => {
      frameCallback = callback;
      return 1;
    });
    const cancelFrame = vi.fn();
    vi.stubGlobal("requestAnimationFrame", requestFrame);
    vi.stubGlobal("cancelAnimationFrame", cancelFrame);

    let closeStream: (() => void) | undefined;
    let enqueueChunk: ((chunk: Uint8Array) => void) | undefined;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        closeStream = () => controller.close();
        enqueueChunk = (chunk) => controller.enqueue(chunk);
      },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, body }));

    const onEvent = vi.fn();
    const stream = streamAgentGateway({
      url: "/stream",
      headers: {},
      body: {},
      signal: new AbortController().signal,
      onEvent,
    });
    const encoder = new TextEncoder();
    enqueueChunk?.(
      encoder.encode(
        'data: {"type":"token","content":"A"}\n\n' +
          'data: {"type":"token","content":" smooth"}\n\n',
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onEvent).not.toHaveBeenCalled();
    expect(requestFrame).toHaveBeenCalledTimes(1);
    frameCallback?.(0);
    expect(onEvent).toHaveBeenCalledWith({
      type: AgentStreamEventType.TOKEN,
      content: "A smooth",
    });

    closeStream?.();
    await stream;
    expect(cancelFrame).not.toHaveBeenCalled();
  });
});
