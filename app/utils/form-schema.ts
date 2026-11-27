import type { TypedSchema } from 'vee-validate';
import type { z } from 'zod';

// VeeValidate 4's published Zod adapter only supports Zod 3.
// Keep its public TypedSchema boundary while using the patched Zod 4 parser.
export function toFormSchema<T extends z.ZodType>(
  schema: T,
): TypedSchema<z.input<T>, z.output<T>> {
  return {
    __type: 'VVTypedSchema',
    async parse(values) {
      const result = await schema.safeParseAsync(values);
      if (result.success) return { value: result.data, errors: [] };
      const errors = new Map<string, string[]>();
      for (const issue of result.error.issues) {
        const path = issue.path.reduce<string>(
          (value, segment) =>
            typeof segment === 'number'
              ? `${value}[${segment}]`
              : value
                ? `${value}.${String(segment)}`
                : String(segment),
          '',
        );
        const messages = errors.get(path) ?? [];
        messages.push(issue.message);
        errors.set(path, messages);
      }
      return {
        errors: [...errors].map(([path, messages]) => ({ path, errors: messages })),
      };
    },
  };
}
