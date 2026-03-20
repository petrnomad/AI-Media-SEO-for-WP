# CLAUDE.md - AI Media SEO for WordPress

## Project Overview

AI Media SEO is a WordPress plugin (v2.3.7) that automatically generates SEO-optimized image metadata (ALT text, captions, titles, keywords) using AI providers (OpenAI, Anthropic, Google). It supports multilingual sites via Polylang/WPML integration.

- **Plugin slug**: `ai-media-seo`
- **Namespace**: `AIMediaSEO\`
- **Text domain**: `ai-media-seo`
- **License**: GPL-3.0-or-later
- **Requires**: PHP 8.1+, WordPress 6.3+

## Repository Structure

```
ai-media-seo.php          # Main plugin bootstrap file (defines constants, autoloader, activation/deactivation hooks)
uninstall.php             # Cleanup on plugin uninstall
composer.json             # PHP dependencies (action-scheduler)
readme.txt                # WordPress.org plugin listing
README.md                 # GitHub readme
CONTRIBUTING.md           # Contribution guidelines
CHANGELOG.md              # Version history
SECURITY.md               # Security policy

includes/                 # PHP source (PSR-4 autoloaded under AIMediaSEO\)
├── Admin/                # WordPress admin UI integration
│   ├── AutoProcessor.php     # Auto-process images on upload
│   ├── MediaLibrary.php      # Media library column/UI enhancements
│   ├── PostContentUpdater.php # Sync ALT text to post content
│   └── Settings.php          # Settings page registration
├── Analyzer/             # Image analysis pipeline
│   ├── ContextBuilder.php    # Build context for AI prompts
│   ├── ImageAnalyzer.php     # Core analysis orchestrator
│   └── QualityValidator.php  # Validate AI output quality (scoring)
├── API/                  # REST API controllers (namespace: ai-media/v1)
│   ├── RestController.php        # Main controller (registers sub-controllers)
│   ├── ImageAnalysisController.php
│   ├── MetadataController.php
│   ├── JobsController.php
│   ├── SettingsController.php
│   ├── CostController.php
│   ├── MediaLibraryController.php
│   └── PlaygroundController.php
├── CLI/                  # WP-CLI commands (wp ai-media ...)
│   └── Commands.php
├── Core/                 # Plugin lifecycle
│   ├── Activator.php         # Activation: create tables, set defaults, schedule cron
│   ├── Deactivator.php       # Deactivation/uninstall cleanup
│   ├── Loader.php            # WordPress hook/filter registration helper
│   └── Plugin.php            # Main plugin class (wires everything together)
├── Database/             # Schema migrations
│   ├── DatabaseMigration.php     # Versioned migration runner
│   └── PerformanceMigration.php  # Performance-related schema changes
├── Multilingual/         # i18n/l10n integration
│   ├── LanguageDetector.php      # Detect active language plugin & current language
│   ├── LanguageFallback.php      # Language fallback chains
│   ├── PolylangIntegration.php   # Polylang support
│   └── WPMLIntegration.php       # WPML support
├── Pricing/              # Cost tracking & estimation
│   ├── CostCalculator.php        # Calculate per-request costs
│   ├── ModelsDevParser.php       # Parse models.dev API for pricing
│   ├── PricingSynchronizer.php   # Sync pricing from external sources
│   └── TokenEstimator.php        # Estimate token counts
├── Prompts/              # AI prompt generation
│   ├── PromptBuilder.php         # Base prompt builder
│   ├── StandardPromptBuilder.php # Standard prompt strategy
│   ├── AdvancedPromptBuilder.php # Advanced prompt with more context
│   └── MinimalPromptBuilder.php  # Minimal/fast prompt strategy
├── Providers/            # AI provider implementations
│   ├── ProviderInterface.php     # Contract all providers implement
│   ├── AbstractProvider.php      # Shared provider logic
│   ├── ProviderFactory.php       # Factory for creating providers
│   ├── AnthropicProvider.php     # Claude API integration
│   ├── GoogleProvider.php        # Gemini API integration
│   ├── OpenAIProvider.php        # GPT API integration
│   └── TierDetector.php          # Detect API tier/rate limits
├── Queue/                # Background processing
│   ├── BackgroundQueue.php       # Action Scheduler-based queue
│   ├── ProcessingSynchronizer.php # Prevent duplicate processing
│   └── RateLimiter.php           # API rate limiting
├── Storage/              # Data persistence
│   ├── AuditLogger.php           # Event logging to wp_ai_media_events
│   ├── BatchMetadataStore.php    # Bulk metadata operations
│   └── MetadataStore.php         # Single image metadata CRUD
└── Utilities/            # Helpers
    ├── AvifConverter.php         # AVIF to JPEG conversion for AI APIs
    ├── ImageDataHelper.php       # Image data extraction helpers
    └── ImageSizeHelper.php       # WordPress image size utilities

admin/                    # Admin assets (built React components)
├── build/                # Webpack build output (media-library, settings bundles)
└── media/                # Static media (SVGs)

assets/                   # Frontend assets
├── css/
│   └── admin.css             # Base admin styles
└── js/
    ├── admin.js              # Base admin JS
    └── src/                  # React JSX source files
        ├── dashboard.jsx     # Dashboard page component
        ├── dashboard.css
        ├── library.jsx       # Media library page component
        ├── library.css
        ├── queue.jsx         # Queue management page component
        ├── queue.css
        ├── settings.jsx      # Settings page component
        └── settings.css

vendor/                   # Composer dependencies (committed)
└── woocommerce/action-scheduler/  # Background job processing library
```

## Architecture & Key Patterns

### Plugin Bootstrap
1. `ai-media-seo.php` defines constants, loads autoloader, registers activation/deactivation hooks
2. `Plugin::__construct()` wires all subsystems: admin hooks, API routes, multilingual, cron, background queue, WP-CLI
3. `Loader` class manages WordPress `add_action`/`add_filter` registration

### Provider System
- All AI providers implement `ProviderInterface` (analyze, validate_config, estimate_cost, get_model_capabilities, test_connection)
- `AbstractProvider` provides shared logic (API calls, error handling)
- `ProviderFactory` creates the appropriate provider based on settings
- Supported: OpenAI (GPT-4o, GPT-4o-mini, GPT-4-turbo), Anthropic (Claude Sonnet, Haiku, Opus), Google (Gemini Flash, Pro)

### REST API
- Namespace: `ai-media/v1`
- `RestController` delegates to 7 sub-controllers
- All endpoints require `manage_options` or custom capabilities (`ai_media_manage_settings`, `ai_media_process_images`, `ai_media_approve_metadata`, `ai_media_view_logs`)

### Database
- Custom tables: `wp_ai_media_jobs` (processing jobs), `wp_ai_media_events` (audit log), `wp_ai_media_pricing` (model costs)
- Versioned migrations via `DatabaseMigration` (current DB version: 1.2.0)
- Uses `dbDelta()` for table creation

### Background Processing
- Uses WooCommerce Action Scheduler (via Composer)
- `BackgroundQueue` manages async image processing jobs
- `RateLimiter` prevents API rate limit violations
- `ProcessingSynchronizer` prevents duplicate processing of same image

### Post Meta Keys
- `_ai_media_status` — processing status (pending, processing, needs_review, approved, failed, skipped)
- `_ai_media_draft_alt` — AI-generated draft alt text
- `_ai_media_draft_title` — AI-generated draft title
- `_ai_media_draft_caption` — AI-generated draft caption

### WP Options
- `ai_media_seo_settings` — main plugin settings
- `ai_media_seo_providers` — API keys and provider configuration
- `ai_media_seo_quality_rules` — quality validation rules
- `ai_media_seo_db_version` — current database schema version

## Development Setup

1. **PHP 8.1+** and **Composer** required
2. **Node.js 18+** and **npm** required for frontend
3. `composer install` — install PHP dependencies
4. `npm install` — install JS dependencies
5. `npm run build` — build React admin interface (outputs to `admin/build/`)

## Coding Standards

### PHP
- **WordPress Coding Standards** (WPCS) — tabs for indentation, Yoda conditions, `snake_case` for functions/variables
- **PSR-4 autoloading** under `AIMediaSEO\` namespace mapped to `includes/`
- All classes use proper PHPDoc blocks with `@since`, `@param`, `@return` tags
- Security: escape all output (`esc_html`, `esc_attr`, etc.), use `$wpdb->prepare()` for SQL, use nonces for forms
- Direct file access prevention: all PHP files start with `if ( ! defined( 'WPINC' ) ) { die; }` or equivalent

### JavaScript
- **WordPress JavaScript Coding Standards**
- React JSX components in `assets/js/src/`
- Uses `wp-element`, `wp-components`, `wp-api-fetch`, `wp-i18n` WordPress packages
- Localized data available via `window.aiMediaSEO` object

### General Conventions
- Text domain: `ai-media-seo` for all translatable strings
- Use WordPress wrapper functions over PHP native ones (e.g., `gmdate()` not `date()`, `wp_delete_file()` not `unlink()`)
- WordPress Filesystem API (`WP_Filesystem`) for file operations
- Action Scheduler for background/async processing (not raw cron)

## Database Tables

| Table | Purpose |
|-------|---------|
| `{prefix}ai_media_jobs` | Tracks AI processing jobs per attachment |
| `{prefix}ai_media_events` | Audit log of all plugin events |
| `{prefix}ai_media_pricing` | Model pricing data (synced from external sources) |

## WP-CLI Commands

```bash
wp ai-media <subcommand>
```

Registered via `CLI\Commands` class.

## Cron Jobs

| Hook | Schedule | Purpose |
|------|----------|---------|
| `ai_media_cleanup_logs` | Weekly | Delete audit logs older than 90 days |
| `ai_media_seo_sync_pricing` | Daily (3 AM) | Sync model pricing from external sources |
| `ai_media_cleanup_temp_files` | Hourly | Clean up temporary AVIF conversion files |

## Custom Capabilities

| Capability | Roles | Purpose |
|-----------|-------|---------|
| `ai_media_manage_settings` | Administrator | Access plugin settings |
| `ai_media_process_images` | Administrator, Editor | Trigger AI processing |
| `ai_media_approve_metadata` | Administrator, Editor | Approve/reject AI suggestions |
| `ai_media_view_logs` | Administrator | View audit logs |

## WordPress Filters

| Filter | Purpose |
|--------|---------|
| `ai_media_detected_language` | Modify detected language for an attachment |
| `ai_media_fallback_chain` | Modify language fallback chain |

## Important Notes for AI Assistants

- **Vendor directory is committed** — `vendor/` is tracked in git (no `.gitignore` exclusion for it)
- **No test suite** — there are currently no automated tests in the repository
- **No linting config files** — no `.eslintrc`, `phpcs.xml`, or similar; follow WordPress standards manually
- **No `package.json`** — npm/webpack config is not present in the repo; built JS bundles are committed in `admin/build/`
- **React source** lives in `assets/js/src/*.jsx`; built output goes to `admin/build/`
- When modifying providers, always implement `ProviderInterface`
- When adding database changes, create a new versioned migration in `DatabaseMigration`
- Always use `gmdate()` instead of `date()` (WordPress.org review requirement)
- Always use `wp_delete_file()` instead of `unlink()`
- Always use `WP_Filesystem` for directory operations instead of native PHP functions
- Always escape exception messages in admin notices with `esc_html()`
