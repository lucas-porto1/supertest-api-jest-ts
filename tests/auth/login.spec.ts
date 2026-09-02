import { describe, expect, test } from '@jest/globals';
import Joi from 'joi';
import { getTestUser } from '../../config/environment.js';
import { postLogin } from '../../endpoints/auth/login.js';
import { createAuthPayload } from '../../test-data/requests/auth.payloads.js';
import { authErrorResponses } from '../../test-data/responses/expected/auth.responses.js';
import { loginResponseSchema } from '../../test-data/responses/schemas/auth.schemas.js';

describe('Login', () => {
  test('returns a token for valid credentials', async () => {
    const response = await postLogin(createAuthPayload(getTestUser()));

    expect(response.status).toBe(200);
    Joi.assert(response.body, loginResponseSchema);
  });

  test('rejects invalid credentials', async () => {
    const response = await postLogin(
      createAuthPayload({
        email: 'unknown.user@example.com',
        password: 'invalid-password',
      }),
    );

    expect(response.status).toBe(400);
    expect(response.body).toEqual(authErrorResponses.invalidCredentials);
  });

  test('requires an email', async () => {
    const { password } = getTestUser();
    const response = await postLogin(createAuthPayload({ password }));

    expect(response.status).toBe(400);
    expect(response.body).toEqual(authErrorResponses.missingEmail);
  });

  test('requires a password', async () => {
    const { email } = getTestUser();
    const response = await postLogin(createAuthPayload({ email }));

    expect(response.status).toBe(400);
    expect(response.body).toEqual(authErrorResponses.missingPassword);
  });
});
