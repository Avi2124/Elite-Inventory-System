export interface AuditLog {
    id: string;
    action: string;
    entity: string;
    entityId: string;
    description?: string;
    user?: {
        id: string;
        name: string;
        email: string;
        role?: string;
    };
    createdAt: string;
}