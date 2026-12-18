export declare const CURRENT_STORE_ADDRESS: string;
export declare const CURRENT_STORE_STATE: string;

export declare function isLegacyStoreAddress(value?: string | null): boolean;

export declare function normalizeLegacySiteContent(parsed: {
  address?: unknown;
  warehouseState?: unknown;
}): {
  address: string;
  warehouseState: string;
  changed: boolean;
};

export declare function migrateLegacySiteContentSetting(
  prisma: {
    storeSetting: {
      findUnique: (args: { where: { key: string } }) => Promise<{ valueJson: string } | null>;
      update: (args: { where: { key: string }; data: { valueJson: string } }) => Promise<unknown>;
    };
  },
  existingRow?: { valueJson: string } | null
): Promise<boolean>;
