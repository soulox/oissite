# Component Inventory – oissite

High-level inventory of UI components grouped by category.

## UI Primitives (shadcn/ui wrappers)
Located in `src/components/ui/`:
- accordion, alert, avatar, badge, button, card, checkbox, input, label, select, sheet, tabs, textarea, toast, toaster
- CookieConsentBanner, CookieSettings

## Layout
Located in `src/components/layout/`:
- Navigation, Footer

## Feature Modules
Located in `src/components/features/` (selected examples):
- About: AboutHero, AboutMission, AboutStats, AboutTeam, AboutValues
- Hosting: CloudHosting*, Hosting*, SharedHosting*, VPSHosting*
- Domains: DomainSearch*, DomainsHero, DomainServices, Transfer*
- Services: BackupService*, EmailService*, SSLService*, Services*
- Support: Support* (channels, forms, status)
- Legal: CookiePolicy*, Privacy*, Terms*
- Auth: Login*, Register*
- WHMCS: WhmcsClientPortal, Client*, InvoiceDetail, TicketDetail

## Order Flow
Located in `src/components/order/`:
- OrderWizard, OrderSummaryCard
- Steps: ConfigurationStep, CustomerInfoStep, ReviewStep

