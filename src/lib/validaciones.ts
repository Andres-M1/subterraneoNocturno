import { z } from "zod";

export const esquemaLogin = z.object({
  usuario: z.string().trim().min(1).max(100),
  // bcrypt ignora todo lo que pase de 72 bytes.
  clave: z
    .string()
    .min(1)
    .refine((clave) => Buffer.byteLength(clave) <= 72),
});
