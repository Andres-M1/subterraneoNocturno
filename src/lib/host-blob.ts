// Host público del store de Vercel Blob, a partir del token
// (forma: vercel_blob_rw_<idDelStore>_<secreto>). Lo usan el servidor,
// para validar URLs, y next.config, para las imágenes permitidas. Nunca expone el secreto.
export function hostDelStoreDeBlob(token: string | undefined) {
  const idDelStore = token?.split("_")[3];
  if (!idDelStore) return null;
  return `${idDelStore}.public.blob.vercel-storage.com`.toLowerCase();
}
