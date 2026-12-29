export interface EntityRecord {
    id?: string | number;
    entity_name?: string;
    gst_number?: string;
    pan_number?: string;
    register_type?: string;
    entity_type?: string;
    email_id?: string | null;
    mobile?: string | null;
    status?: string;
    address?: string;
    company_id?: number | string;
    created_at?: string;
    updated_at?: string;
}

export interface EntityFilterOptions {
    query: string;
    registerType: string;
    entityType: string;
    getEntityTypeLabel?: (value?: string) => string;
}

/**
 * Filters entities dynamically by register type, entity type, and case-insensitive
 * search query matching entity name, GST number, or entity type (raw & label).
 */
export function filterEntities(
    entities: EntityRecord[] | undefined | null,
    options: EntityFilterOptions,
): EntityRecord[] {
    if (!Array.isArray(entities)) {
        return [];
    }

    const normalizedQuery = options.query.trim().toLowerCase();
    const selectedRegister = options.registerType;
    const selectedEntityType = options.entityType;

    return entities.filter((entity) => {
        const registerType = (entity.register_type || '').trim().toLowerCase();
        const rawEntityType = (entity.entity_type || '').trim().toLowerCase();

        // 1. Register Type filter
        let matchesRegister = true;
        if (selectedRegister === 'Trader') {
            matchesRegister = registerType === 'trader';
        } else if (selectedRegister === 'Broker') {
            matchesRegister = registerType === 'broker';
        } else if (selectedRegister === 'Both') {
            matchesRegister =
                registerType === 'both' || registerType === 'both trader and broker';
        }

        if (!matchesRegister) {
            return false;
        }

        // 2. Entity Type filter
        if (selectedEntityType !== 'all') {
            if (rawEntityType !== selectedEntityType.toLowerCase()) {
                return false;
            }
        }

        // 3. Case-insensitive search (entity_name, gst_number, entity_type)
        if (!normalizedQuery) {
            return true;
        }

        const entityName = (entity.entity_name || '').toLowerCase();
        const gstNumber = (entity.gst_number || '').toLowerCase();
        const entityTypeLabel = options.getEntityTypeLabel
            ? (options.getEntityTypeLabel(entity.entity_type) || '').toLowerCase()
            : '';

        return (
            entityName.includes(normalizedQuery) ||
            gstNumber.includes(normalizedQuery) ||
            rawEntityType.includes(normalizedQuery) ||
            entityTypeLabel.includes(normalizedQuery)
        );
    });
}
