import { createAuthClient } from "better-auth/react";

/**
 * Call the server authentication APIs on the client.
 */
export const { signIn, signUp, signOut, useSession } = createAuthClient();
