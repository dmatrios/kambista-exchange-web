import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { toFormSchema } from './form-schema';

describe('form schema', () => {
  it('preserves parsed values and transformations on submit', async () => {
    const schema = toFormSchema(z.object({ email: z.string().trim().email() }));
    expect(await schema.parse({ email: ' ana@example.test ' })).toEqual({
      value: { email: 'ana@example.test' },
      errors: [],
    });
  });

  it('groups field errors without exposing an invalid output value', async () => {
    const schema = toFormSchema(
      z.object({
        name: z.string().min(2, 'Escribe tu nombre.'),
        amount: z.string().regex(/^\d+$/, 'Usa números.').max(7, 'Máximo 7 dígitos.'),
      }),
    );
    const result = await schema.parse({ name: '', amount: 'abcdefgh' });
    expect(result.value).toBeUndefined();
    expect(result.errors).toEqual([
      { path: 'name', errors: ['Escribe tu nombre.'] },
      { path: 'amount', errors: ['Usa números.', 'Máximo 7 dígitos.'] },
    ]);
  });

  it('keeps the target field of cross-field and asynchronous validation', async () => {
    const schema = toFormSchema(
      z
        .object({ startDate: z.string(), endDate: z.string() })
        .superRefine(async (value, context) => {
          if (value.startDate > value.endDate)
            context.addIssue({
              code: 'custom',
              path: ['endDate'],
              message: 'Rango inválido.',
            });
        }),
    );
    expect(
      (await schema.parse({ startDate: '2026-11-27', endDate: '2026-11-01' })).errors,
    ).toEqual([{ path: 'endDate', errors: ['Rango inválido.'] }]);
  });
});
