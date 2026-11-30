/**
 * Nota de migración (no código de dominio):
 * `ChatRepositoryImpl` ya es independente del proveedor. Para migrar a Appwrite,
 * el contenedor solo debe inyectarle `AppwriteChatRealtimeDatasource`.
 * No se necesita una implementación de repositorio específica de Appwrite.
 */
export {};
