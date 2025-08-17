export class FeatureFlags {
  /**
   * Check if a feature flag is enabled
   * @param flag The feature flag name (will be prefixed with FEATURE_)
   * @returns true if the feature is enabled, false otherwise
   */
  static isEnabled(flag: string): boolean {
    const envVar = `FEATURE_${flag.toUpperCase()}`;
    return process.env[envVar] === 'true';
  }

  /**
   * Get the value of a feature flag
   * @param flag The feature flag name (will be prefixed with FEATURE_)
   * @param defaultValue Default value if the flag is not set
   * @returns The feature flag value or default value
   */
  static getValue(flag: string, defaultValue: string = ''): string {
    const envVar = `FEATURE_${flag.toUpperCase()}`;
    return process.env[envVar] || defaultValue;
  }

  /**
   * Get all available feature flags
   * @returns Object containing all feature flags and their values
   */
  static getAll(): Record<string, string> {
    const flags: Record<string, string> = {};

    Object.keys(process.env).forEach((key) => {
      if (key.startsWith('FEATURE_')) {
        const flagName = key.replace('FEATURE_', '').toLowerCase();
        flags[flagName] = process.env[key] || '';
      }
    });

    return flags;
  }
}

// Common feature flags used in the application
export const FEATURES = {
  WATERMARK: 'watermark',
  FACE_DETECTION: 'face_detection',
  AUTO_ORIENTATION: 'auto_orientation',
  METADATA_EXTRACTION: 'metadata_extraction',
  THUMBNAIL_GENERATION: 'thumbnail_generation',
  VIRUS_SCANNING: 'virus_scanning',
} as const;
