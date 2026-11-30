// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";

import { loadCredentials } from "../../src/helpers/credential-store";
import * as refreshLock from "../../src/helpers/refresh-lock";

// The lock itself is covered in refresh-lock.test.ts; here it only has to
// stay out of the real home directory.
let lockSpy: ReturnType<typeof spyOn<typeof refreshLock, "withRefreshLock">>;
beforeEach(() => {
  lockSpy = spyOn(refreshLock, "withRefreshLock").mockImplementation(
    async (task) => task()
  );
});
afterEach(() => {
  lockSpy.mockRestore();
});

// A token issued before platform sign-in is still honoured while no platform
// session is stored.
describe("loadCredentials with only a pre-platform token", () => {
  test("returns the token filed under the plugins host", async () => {
    // Answers per host: nothing for the platform session, a legacy record
    // for the plugins host. The host is only known from the request's stdin.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the stub keeps Bun.spawn's call shape
    const spawnSpy = spyOn(Bun, "spawn").mockImplementation(((
      _cmd: string[],
      opts?: { stdin?: unknown }
    ) => {
      const stdin = opts?.stdin;
      const request =
        stdin instanceof Blob ? stdin.text() : Promise.resolve("");
      const stdout = new ReadableStream<Uint8Array>({
        async start(controller) {
          if ((await request).includes("plugins.archgate.dev")) {
            controller.enqueue(
              new TextEncoder().encode(
                "username=octocat\npassword=ag_beta_legacy\n"
              )
            );
          }
          controller.close();
        },
      });
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      return {
        stdout,
        exited: request.then((text) =>
          text.includes("plugins.archgate.dev") ? 0 : 1
        ),
        kill: () => {
          // Nothing to kill: the stub settles on its own.
        },
      } as unknown as ReturnType<typeof Bun.spawn>;
    }) as unknown as typeof Bun.spawn);
    try {
      expect(await loadCredentials()).toEqual({
        token: "ag_beta_legacy",
        github_user: "octocat",
      });
    } finally {
      spawnSpy.mockRestore();
    }
  });
});
